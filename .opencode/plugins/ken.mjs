// ken — OpenCode plugin.
//
// Injects the ken ruleset into every chat's system prompt at the active
// intensity, persists /ken mode switches, and registers slash commands so
// they work when the package is installed from npm. Reuses the shared
// instruction builder so Claude Code, Codex, pi, and OpenCode all read one
// source of truth.
//
// OpenCode loads this as a server plugin — add it to your opencode.json:
//   { "plugins": ["@rajnandan1/ken"] }
//
// One default export serves both plugin APIs: V2 reads `id` + `setup`, V1 calls
// `server()`.

import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The shared instruction builder is CommonJS; bridge to it from this ES module.
const require = createRequire(import.meta.url);
const { getKenInstructions } = require('../../hooks/ken-instructions');
const { getDefaultMode, normalizePersistedMode } = require('../../hooks/ken-config');
const { parseCommandFile, parseSkillFile } = require('./ken-frontmatter.cjs');

// OpenCode has no flag-file convention of its own; keep mode beside its config.
const statePath = path.join(
  process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'),
  'opencode',
  '.ken-active',
);

function readMode() {
  try {
    return normalizePersistedMode(fs.readFileSync(statePath, 'utf8').trim()) || getDefaultMode();
  } catch (e) {
    return getDefaultMode();
  }
}

function writeMode(mode) {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, mode);
}

// `off` is persisted like any mode; the hook reads it and stays silent.
// An unrecognized argument leaves the current level untouched.
function persistMode(args) {
  const wanted = String(args == null ? '' : args).trim();
  const mode = wanted ? normalizePersistedMode(wanted) : getDefaultMode();
  if (!mode) return null;
  writeMode(mode);
  return mode;
}

function readCommands() {
  const commandDir = path.join(__dirname, '..', 'command');
  try {
    return fs.readdirSync(commandDir)
      .filter((file) => file.endsWith('.md'))
      .map((file) => {
        const parsed = parseCommandFile(path.join(commandDir, file));
        return parsed && { name: path.basename(file, '.md'), ...parsed };
      })
      .filter(Boolean);
  } catch (e) {
    return [];
  }
}

function readSkills() {
  const skillsDir = path.resolve(__dirname, '../../skills');
  try {
    return fs.readdirSync(skillsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => {
        const file = path.join(skillsDir, entry.name, 'SKILL.md');
        if (!fs.existsSync(file)) return null;
        const parsed = parseSkillFile(file);
        return parsed && {
          id: entry.name,
          name: parsed.name || entry.name,
          description: parsed.description,
          path: file,
          content: parsed.body,
        };
      })
      .filter(Boolean);
  } catch (e) {
    return [];
  }
}

// Templates without $ARGUMENTS would drop what the user typed after the
// command (/ken-review src/foo.js), so append it instead.
function withArguments(template, input) {
  const text = String(input == null ? '' : input);
  if (template.includes('$ARGUMENTS')) return template.replaceAll('$ARGUMENTS', text);
  return text.trim() ? template + '\n\n' + text.trim() : template;
}

export default {
  id: 'ken',

  async setup(ctx) {
    const commands = readCommands();
    const skills = readSkills();

    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill);
    });

    await ctx.command.transform((editor) => {
      for (const command of commands) {
        editor.add({
          name: command.name,
          description: command.description,
          execute: async ({ sessionID, prompt, delivery }) => {
            if (command.name === 'ken') {
              const mode = persistMode(prompt?.text);
              if (mode) console.log('ken ' + mode);
            }
            const withoutMentions = (items) => items?.map(({ mention, ...item }) => item);
            await ctx.session.prompt({
              ...prompt,
              sessionID,
              text: withArguments(command.template, prompt?.text),
              files: withoutMentions(prompt?.files),
              agents: withoutMentions(prompt?.agents),
              skills: withoutMentions(prompt?.skills),
              delivery,
            });
          },
        });
      }
    });

    // Append the ruleset to the system prompt on every model turn and summary
    // compaction so compaction keeps the ruleset and provider prompt cache.
    const addRuleset = (event) => {
      const mode = readMode();
      if (mode === 'off') return;
      event.system.push({ type: 'text', text: getKenInstructions(mode) });
    };
    await ctx.session.hook('context', addRuleset);
    await ctx.session.hook('compaction', addRuleset);
  },

  // OpenCode V1 (1.18.29+): same three behaviors on the V1 hook names.
  async server({ client } = {}) {
    const log = (level, message) => {
      try { client && client.app && client.app.log({ body: { service: 'ken', level, message } }); } catch (e) {}
    };

    const kenSkillsDir = path.resolve(__dirname, '../../skills');

    return {
      // Register slash commands + skills directory.
      config: async (config) => {
        if (!config.command) config.command = {};
        for (const command of readCommands()) {
          config.command[command.name] = { description: command.description, template: command.template };
        }

        config.skills = config.skills || {};
        config.skills.paths = config.skills.paths || [];
        if (!config.skills.paths.includes(kenSkillsDir)) {
          config.skills.paths.push(kenSkillsDir);
        }
      },

      // Append the ruleset to the system prompt every turn.
      'experimental.chat.system.transform': async (_input, output) => {
        const mode = readMode();
        if (mode === 'off') return;
        const instructions = getKenInstructions(mode);
        if (output.system.length > 0) {
          output.system[output.system.length - 1] += '\n\n' + instructions;
        } else {
          output.system.push(instructions);
        }
      },

      // Persist `/ken <level>` so the next turn's injection follows it.
      // ken: mode applies from the next message under V1, not the current one —
      // the transform reads the flag the command writes. Switch to an in-memory
      // store if same-turn switching ever matters.
      'command.execute.before': async (input) => {
        if (!input || input.command !== 'ken') return;
        const mode = persistMode(input.arguments);
        if (mode) log('info', 'ken ' + mode);
      },
    };
  },
};
