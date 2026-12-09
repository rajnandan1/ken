#!/usr/bin/env node
// Smoke test for the OpenCode adapter: the plugin's hooks behave against the
// real (structural) OpenCode hook shapes. No live OpenCode needed.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

// Point the plugin's mode-flag at a temp config home BEFORE it loads — the
// plugin resolves its state path once at load (as it does under a real OpenCode
// process, where XDG_CONFIG_HOME is already set). The dynamic import below runs
// after this assignment, so the ordering holds.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ken-opencode-'));
process.env.XDG_CONFIG_HOME = tmp;
process.env.CLAUDE_CONFIG_DIR = path.join(tmp, 'claude'); // isolate state dir from the dev machine
delete process.env.KEN_DEFAULT_MODE;
const statePath = path.join(tmp, 'opencode', '.ken-active');

let plugin, loadPlugin, parseCommandFile, parseSkillFile;
test.before(async () => {
  const url = pathToFileURL(path.join(__dirname, '..', '.opencode', 'plugins', 'ken.mjs'));
  const mod = await import(url);
  plugin = mod.default;
  loadPlugin = plugin.server;
  // The frontmatter parser used to be exported from the plugin module itself.
  // OpenCode's legacy loader treats every exported function as a plugin and
  // tried to invoke it with the plugin context object, which crashed. The
  // parser now lives in its own .cjs sibling; require it directly.
  const fm = require(path.join(__dirname, '..', '.opencode', 'plugins', 'ken-frontmatter.cjs'));
  parseCommandFile = fm.parseCommandFile;
  parseSkillFile = fm.parseSkillFile;
});

function makeV2Ctx() {
  const skills = [];
  const commands = new Map();
  const hooks = new Map();
  const prompts = [];
  return {
    skills,
    commands,
    hooks,
    prompts,
    ctx: {
      skill: {
        transform: async (fn) => fn({ add: (s) => skills.push(s) }),
      },
      command: {
        transform: async (fn) => fn({ add: (c) => commands.set(c.name, c) }),
      },
      session: {
        hook: async (name, fn) => hooks.set(name, fn),
        prompt: async (input) => prompts.push(input),
      },
    },
  };
}

test('default export satisfies the OpenCode V2 plugin contract', () => {
  assert.equal(typeof plugin, 'object');
  assert.equal(plugin.id, 'ken');
  assert.equal(typeof plugin.setup, 'function');
  assert.equal(typeof plugin.server, 'function');
});

test('V2 setup registers all skills, commands, and context/compaction hooks', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const harness = makeV2Ctx();
  await plugin.setup(harness.ctx);

  const skillIds = harness.skills.map((s) => s.id).sort();
  assert.deepEqual(skillIds, ['ken', 'ken-audit', 'ken-debt', 'ken-gain', 'ken-help', 'ken-review']);
  for (const skill of harness.skills) {
    assert.ok(skill.name, `missing name on ${skill.id}`);
    assert.ok(skill.description && skill.description.trim(), `missing description on ${skill.id}`);
    assert.ok(skill.content && skill.content.trim(), `missing content on ${skill.id}`);
  }

  assert.deepEqual([...harness.commands.keys()].sort(), skillIds);
  assert.equal(typeof harness.hooks.get('context'), 'function');
  assert.equal(typeof harness.hooks.get('compaction'), 'function');

  for (const hookName of ['context', 'compaction']) {
    const event = { system: [] };
    harness.hooks.get(hookName)(event);
    assert.equal(event.system.length, 1);
    assert.equal(event.system[0].type, 'text');
    assert.match(event.system[0].text, /KEN MODE ACTIVE — level: full/);
  }
});

test('V2 /ken command persists mode, forwards prompt, and strips mentions', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const harness = makeV2Ctx();
  await plugin.setup(harness.ctx);

  await harness.commands.get('ken').execute({
    sessionID: 'ses_1',
    delivery: 'steer',
    prompt: {
      text: 'ultra',
      files: [{ uri: 'file:///a', mention: { start: 0, end: 2 } }],
      agents: [{ name: 'build', mention: { start: 0, end: 2 } }],
      skills: [{ id: 'ken', mention: { start: 0, end: 2 } }],
    },
  });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'ultra');
  assert.equal(harness.prompts.length, 1);
  assert.match(harness.prompts[0].text, /Switch to ken ultra mode/);
  assert.deepEqual(harness.prompts[0].files, [{ uri: 'file:///a' }]);
  assert.deepEqual(harness.prompts[0].agents, [{ name: 'build' }]);
  assert.deepEqual(harness.prompts[0].skills, [{ id: 'ken' }]);

  const event = { system: [] };
  harness.hooks.get('context')(event);
  assert.match(event.system[0].text, /KEN MODE ACTIVE — level: ultra/);

  // Unsupported argument leaves the current mode intact.
  await harness.commands.get('ken').execute({
    sessionID: 'ses_1',
    delivery: 'steer',
    prompt: { text: 'status' },
  });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'ultra');

  // Non-/ken command appends arguments without touching mode.
  await harness.commands.get('ken-review').execute({
    sessionID: 'ses_1',
    delivery: 'steer',
    prompt: { text: 'src/index.js' },
  });
  assert.match(harness.prompts[harness.prompts.length - 1].text, /\n\nsrc\/index\.js$/);
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'ultra');

  // /ken off suppresses system injection on both context and compaction.
  await harness.commands.get('ken').execute({
    sessionID: 'ses_1',
    delivery: 'steer',
    prompt: { text: 'off' },
  });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'off');
  const offEvent = { system: [] };
  harness.hooks.get('context')(offEvent);
  harness.hooks.get('compaction')(offEvent);
  assert.deepEqual(offEvent.system, []);
});

test('parseSkillFile reads inline and block-scalar frontmatter, LF and CRLF', () => {
  const folded = path.join(tmp, 'skill-folded.md');
  fs.writeFileSync(
    folded,
    '---\r\nname: demo\r\ndescription: >\r\n  line one\r\n  line two\r\nlicense: MIT\r\n---\r\n\r\nbody text\r\n',
  );
  assert.deepEqual(parseSkillFile(folded), {
    name: 'demo',
    description: 'line one line two\n',
    body: '\r\nbody text\r\n',
  });

  const literal = path.join(tmp, 'skill-literal.md');
  fs.writeFileSync(literal, '---\nname: demo2\ndescription: |-\n  first\n  second\n---\nbody\n');
  assert.deepEqual(parseSkillFile(literal), {
    name: 'demo2',
    description: 'first\nsecond',
    body: 'body\n',
  });
});

function transform(hooks) {
  const output = { system: [] };
  return hooks['experimental.chat.system.transform']({ model: {} }, output).then(() => output.system);
}

test('system.transform injects the ruleset at the default mode (full)', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const hooks = await loadPlugin({});
  const system = await transform(hooks);
  assert.equal(system.length, 1);
  assert.match(system[0], /KEN MODE ACTIVE — level: full/);
  assert.match(system[0], /systems programmer/);
});

test('command.execute.before persists /ken ultra, transform follows it', async () => {
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'ken', arguments: 'ultra', sessionID: 's' });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'ultra');
  const system = await transform(hooks);
  assert.match(system[0], /KEN MODE ACTIVE — level: ultra/);
});

test('/ken off persists off and transform injects nothing', async () => {
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'ken', arguments: 'off', sessionID: 's' });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'off');
  const system = await transform(hooks);
  assert.deepEqual(system, []);
});

test('system.transform merges into existing system entry (Qwen compat, #296)', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const hooks = await loadPlugin({});
  const output = { system: ['You are a helpful assistant.'] };
  await hooks['experimental.chat.system.transform']({ model: {} }, output);
  assert.equal(output.system.length, 1, 'must not add a second system entry');
  assert.match(output.system[0], /You are a helpful assistant/);
  assert.match(output.system[0], /KEN MODE ACTIVE/);
});

test('unsupported /ken arguments do not reset the current mode', async () => {
  const hooks = await loadPlugin({});
  fs.writeFileSync(statePath, 'ultra');
  await hooks['command.execute.before']({ command: 'ken', arguments: 'status', sessionID: 's' });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'ultra');
});

test('unrelated commands do not touch the flag', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'commit', arguments: 'x', sessionID: 's' });
  assert.equal(fs.existsSync(statePath), false);
});

test('parseCommandFile reads frontmatter description + body, LF and CRLF', () => {
  const lf = path.join(tmp, 'cmd-lf.md');
  fs.writeFileSync(lf, '---\ndescription: do a thing\n---\n\nthe template body\n');
  assert.deepEqual(parseCommandFile(lf), { description: 'do a thing', template: 'the template body' });

  // Windows checkouts (autocrlf) deliver CRLF — the parser must still match.
  const crlf = path.join(tmp, 'cmd-crlf.md');
  fs.writeFileSync(crlf, '---\r\ndescription: do a thing\r\n---\r\n\r\nthe template body\r\n');
  assert.deepEqual(parseCommandFile(crlf), { description: 'do a thing', template: 'the template body' });
});

test('parseCommandFile returns null when there is no frontmatter', () => {
  const bare = path.join(tmp, 'cmd-bare.md');
  fs.writeFileSync(bare, 'no frontmatter here\n');
  assert.equal(parseCommandFile(bare), null);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
