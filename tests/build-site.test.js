const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { md, build, OFF_SITE_RESULTS } = require('../scripts/build-site');

test('table cells keep escaped pipes inside code', () => {
  const html = md('| Host | Matcher |\n| --- | --- |\n| Qoder | `task\\|Task` |');
  assert.match(html, /<td><code>task\|Task<\/code><\/td>/);
});

test('a code span may wrap across paragraph lines and is escaped', () => {
  const html = md('say `ken: speculative: <failure mode>;\n<cost>` and wait');
  assert.match(html, /<code>ken: speculative: &lt;failure mode&gt;; &lt;cost&gt;<\/code>/);
});

test('repo links become site pages or GitHub URLs', () => {
  assert.match(md('[r](results/)', 'benchmarks/README.md'), /href="\/benchmarks\/#results"/);
  assert.match(md('[a](agentic/)', 'benchmarks/README.md'), /href="https:\/\/github.com\/rajnandan1\/ken\/tree\/main\/benchmarks\/agentic"/);
  assert.match(md('[p](PROVENANCE.md)'), /href="\/provenance\/"/);
});

test('unsupported Markdown fails loudly', () => {
  assert.throws(() => md('<div>raw</div>'), /raw HTML/);
  assert.throws(() => md('![logo](assets/logo.svg)'), /images/);
  assert.throws(() => md('```mermaid\nflowchart LR\n```'), /mermaid/);
  assert.throws(() => md('[gone](no-such-file.md)'), /broken link/);
  assert.throws(() => md('| a | b |\n| --- | --- |\n| one |'), /cells/);
  assert.throws(() => md('```python linenums\nx = 1\n```'), /unsupported block/);
});

test('the build renders every page and fills every landing marker', () => {
  const urls = build();
  for (const url of ['/', '/provenance/', '/hosts/', '/benchmarks/', '/404.html']) assert.ok(urls.includes(url), url);
  const results = fs.readdirSync(path.join(__dirname, '..', 'benchmarks', 'results')).filter(f => f.endsWith('.md') && !OFF_SITE_RESULTS.includes(f));
  assert.strictEqual(urls.filter(u => /^\/benchmarks\/.+\/$/.test(u)).length, results.length);
  for (const f of OFF_SITE_RESULTS) assert.ok(!urls.includes('/benchmarks/' + f.slice(0, -3) + '/'), f);
  const index = fs.readFileSync(path.join(__dirname, '..', '_site', 'index.html'), 'utf8');
  assert.doesNotMatch(index, /<!-- build:/);
  assert.strictEqual((index.match(/<li><span><strong>/g) || []).length, 6);
  const provenance = fs.readFileSync(path.join(__dirname, '..', '_site', 'provenance', 'index.html'), 'utf8');
  assert.match(provenance, /<link rel="canonical" href="https:\/\/ken\.rajnandan\.com\/provenance\/">/);
  for (const html of [index, provenance]) assert.match(html, /<meta property="og:image" content="https:\/\/ken\.rajnandan\.com\/og\.png">/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', '_site', 'og.png')));
});
