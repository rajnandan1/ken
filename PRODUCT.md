# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain static HTML and CSS in `site/`, with no npm dependencies. GitHub Pages serves it at `ken.rajnandan.com`, published by `.github/workflows/pages.yml`. During that workflow, `scripts/build-site.js` (Node, no dependencies) fills the landing page's loop and rules from `AGENTS.md` and converts PROVENANCE.md, docs/agent-portability.md, benchmarks/README.md and benchmarks/results/*.md into pages, so the site cannot drift from those files. The generated `_site/` is not committed.

## Users

Developers who use AI coding agents: Claude Code, Codex, Cursor, Windsurf, Cline, Copilot, Gemini CLI, OpenCode, pi, Hermes, Qoder, Kiro, Grok, Devin, and any agent that reads `AGENTS.md`. The main job on the site is to install ken on their agent. Many of the same visitors doubt that prompt rules change agent behavior, so they check the evidence before they install.

## Product Purpose

ken is a ruleset and plugin that puts Ken Thompson's systems discipline inside an AI coding agent: think first, steal proven ideas, build bottom-up, use brute force until measurement proves it wrong, try it, and rewrite a unit on its third patch instead of patching it a fourth time. Success for the site: a visitor installs ken on their host. The evidence (benchmark results and PROVENANCE.md) is the proof that earns the install.

## Positioning

- Every rule traces to a source. PROVENANCE.md rates the quote behind each rule as PRIMARY (Thompson's own words, verified), WITNESS (a colleague's first-hand account), or ATTRIBUTED (credited to Thompson, no primary source located). Two rules say openly that they adapt other sources: the one-way-door rule (Jeff Bezos, 2015 shareholder letter) and the speculative-hardening rule (another coding agent's instruction file).
- The benchmarks count behavior, not lines of code: rewrite, reuse, root cause, vouch, runnable check, trusted base, one-way doors, interface.
- The results publish the misses and the reverted changes next to the wins, with each verdict rule committed before its test ran.

## Operating Context

- Install on Claude Code: `/plugin marketplace add rajnandan1/ken`, then `/plugin install ken@ken`. Other hosts follow docs/agent-portability.md; MCP-only hosts use ken-mcp/.
- Node.js on the PATH runs the lifecycle hooks; without it the skills still work, but the rules load only after `/ken`.
- Levels: `/ken lite`, `/ken` (full, the default), `/ken ultra`. `/ken default <level>`, `KEN_DEFAULT_MODE`, and `~/.config/ken/config.json` keep a level. `stop ken` or `/ken off` turns it off.
- Commands: `/ken`, `/ken-review`, `/ken-audit`, `/ken-debt`, `/ken-gain`, `/ken-help`.
- In code, ken marks a deliberate brute-force ceiling with a `ken:` comment.

## Capabilities and Constraints

- The site has a landing page plus docs pages made from PROVENANCE.md, benchmarks/results/*.md, and docs/agent-portability.md. The round `2026-08-26-maintenance-v1_1-verdict.md` stays off the site (user decision, 2026-12-01).
- The rule text has canonical copies checked by scripts/check-rule-copies.js; the site quotes rule wording from AGENTS.md or skills/ken/SKILL.md and never paraphrases a rule.
- The version (1.5.1 at the time of writing) lives in eight manifests checked by scripts/check-versions.js; the site must not hard-code a version that can go stale.
- Domain: `ken.rajnandan.com`. The apex `rajnandan.com` already runs on GitHub Pages (DNS at Namecheap, `registrar-servers.com`). The `ken` subdomain has no DNS record yet.

## Brand Commitments

- The name is `ken`, lowercase.
- Tagline: "Try it, and if it doesn't work, throw it out and do it again."
- Logo: the site keeps the pixel `k` from `assets/logo.svg` and `assets/logo-dark.svg` in its current shape (user confirmed). Its colors (`#2b3137` on `#f7f2ef`, `#f7f2ef` on `#181b1f`) are not binding on the rest of the site.
- Palette: the Sage ramp the user supplied on 2026-12-01 (50 `#EBFDE8`, 100 `#DEF2DB`, 200 `#CADFC6`, 300 `#AEC5AB`, 400 `#90AA8D`, 500 `#6E8A6A`, 600 `#5B7457`, 700 `#445941`, 800 `#2E402C`, 900 `#1A2818`). Red stays only for judgments (blunder, mistake, REVERT).
- Never use Thompson as a mascot: no portrait, face, or likeness, and no quote used as decoration instead of sourced evidence (user confirmed).
- Credit: the plugin architecture and benchmark harness derive from ponytail (https://github.com/DietrichGebert/ponytail) by Dietrich Gebert, MIT. License MIT, © Raj Nandan Sharma.
- Existing announcement post: https://rajnandan.com/posts/introducing-ken/.

## Evidence on Hand

- README benchmark example, run `20260826-203814`: the haiku model, 3 runs with ken and 3 without, the same thrice-patched `parse_duration` and the same ticket. ken rewrote 6 of 6 planted-rot functions; the runs without ken rewrote 0 of 6. Both arms had a median survival score of 8/9: in the median run, 8 of the 9 earlier tickets still passed their tests. In the same runs ken patched only the named call site of a shared-helper bug in all 3 runs (a miss). The before and after code is in README.md.
- benchmarks/results/: 11 dated result files from 2026-08-26 to 2026-11-07, including REVERT verdicts.
- PROVENANCE.md: the source table and a rating per rule.
- Absent, and not to be invented: testimonials, user counts, install or download numbers, company logos, and any benchmark number that is not in benchmarks/results/ or README.md.

## Product Principles

1. Prove, don't claim: every number on the site comes from README.md or a file in benchmarks/results/.
2. Show the misses with the wins.
3. Quote, don't paraphrase: rule text and Thompson quotes appear verbatim, with their rating.
4. Say plainly how good ken is. The user wants the strength stated, not hidden; the measured results carry the claim.
5. The site follows ken: smallest thing that works, no dependency nobody can vouch for.
