#!/usr/bin/env node
// Builds _site/ for ken.rajnandan.com from site/, AGENTS.md and the repo's Markdown docs.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const REPO = 'https://github.com/rajnandan1/ken';
const SITE = 'https://ken.rajnandan.com';
const OUT = path.join(root, '_site');

const read = rel => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = html => unesc(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const slug = html => text(html).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const RESULTS_DIR = 'benchmarks/results';
const OFF_SITE_RESULTS = ['2026-08-26-maintenance-v1_1-verdict.md'];
const results = fs.readdirSync(path.join(root, RESULTS_DIR))
  .filter(f => f.endsWith('.md') && !OFF_SITE_RESULTS.includes(f))
  .sort()
  .reverse()
  .map(f => {
    const src = RESULTS_DIR + '/' + f;
    const h1 = (read(src).match(/^# (.+)$/m) || [])[1];
    if (!h1) throw new Error(src + ': no "# " title');
    return { src, name: f.slice(0, -3), date: f.slice(0, 10), title: h1.replace(/^\d{4}-\d{2}-\d{2}:\s*/, '') };
  });

const PAGES = new Map([
  ['README.md', '/'],
  ['PROVENANCE.md', '/provenance/'],
  ['docs/agent-portability.md', '/hosts/'],
  ['benchmarks/README.md', '/benchmarks/'],
  [RESULTS_DIR, '/benchmarks/#results'],
  ...results.map(r => [r.src, '/benchmarks/' + r.name + '/']),
]);

function linker(srcRel) {
  return href => {
    if (/^[a-z]+:/i.test(href) || href.startsWith('#')) return href;
    const [p, hash] = href.split('#');
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(srcRel), p)).replace(/\/$/, '');
    const anchor = hash ? '#' + hash : '';
    if (PAGES.has(target)) return PAGES.get(target) + anchor;
    const abs = path.join(root, target);
    if (!fs.existsSync(abs)) throw new Error(srcRel + ': broken link ' + href);
    return REPO + (fs.statSync(abs).isDirectory() ? '/tree/main/' : '/blob/main/') + target + anchor;
  };
}

function emphasis(s) {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*([^*\s](?:[^*]*[^*\s])?)\*(?![\w*])/g, '$1<em>$2</em>')
    .replace(/(^|[^\w])_([^_\s](?:[^_]*[^_\s])?)_(?!\w)/g, '$1<em>$2</em>');
}

function inline(src, link) {
  if (/!\[|\[\^/.test(src)) throw new Error('images and footnotes are not supported: ' + src);
  const tokens = [];
  const keep = html => '\u0000' + (tokens.push(html) - 1) + '\u0000';
  let s = src.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, _t, code) => keep('<code>' + esc(code.trim()) + '</code>'));
  s = esc(s);
  s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, (_, u) => keep('<a href="' + u + '">' + u + '</a>'));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => keep('<a href="' + esc(link(unesc(u))) + '">' + emphasis(t) + '</a>'));
  s = emphasis(s);
  while (s.includes('\u0000')) s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => tokens[n]);
  return s;
}

const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const interrupts = l => startsBlock(l) && !/^\s*</.test(l);
const startsBlock = l => /^#{1,6}\s|^\s*(`{3,}|~{3,})|^\s*>|^\||^\s*<|^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l) || ITEM.test(l);

function cells(row) {
  return row.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
}

function table(rows, link) {
  const rule = rows[1] ? cells(rows[1]) : [];
  if (!rule.length || !rule.every(c => /^:?-+:?$/.test(c))) throw new Error('table without an alignment row: ' + rows[0]);
  const head = cells(rows[0]);
  if (rule.length !== head.length) throw new Error('table alignment row has the wrong width: ' + rows[0]);
  const align = rule.map(c => (c.endsWith(':') ? (c.startsWith(':') ? ' class="c"' : ' class="r"') : ''));
  const row = (cs, tag) => '<tr>' + cs.map((c, k) => '<' + tag + align[k] + '>' + inline(c, link) + '</' + tag + '>').join('') + '</tr>';
  const body = rows.slice(2).map(r => {
    const cs = cells(r);
    if (cs.length !== head.length) throw new Error('table row has ' + cs.length + ' cells, header has ' + head.length + ': ' + r);
    return row(cs, 'td');
  });
  return '<div class="table"><table><thead>' + row(head, 'th') + '</thead><tbody>' + body.join('') + '</tbody></table></div>';
}

function list(lines, start, link) {
  const indent = lines[start].match(/^\s*/)[0].length;
  const ordered = /^\s*\d/.test(lines[start]);
  const items = [];
  let loose = false;
  let i = start;
  while (i < lines.length) {
    const l = lines[i];
    const m = l.match(ITEM);
    if (m && m[1].length === indent) {
      items.push({ col: l.length - m[3].length, lines: [m[3]] });
      i++;
      continue;
    }
    const item = items[items.length - 1];
    if (!l.trim()) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      const n = lines[j];
      const lead = n === undefined ? -1 : n.match(/^\s*/)[0].length;
      if (lead > indent || (lead === indent && ITEM.test(n))) {
        loose = true;
        item.lines.push('');
        i++;
        continue;
      }
      break;
    }
    const lead = l.match(/^\s*/)[0].length;
    if (lead > indent) item.lines.push(l.slice(Math.min(lead, item.col)));
    else if (interrupts(l)) break;
    else item.lines.push(l.trim());
    i++;
  }
  const tag = ordered ? 'ol' : 'ul';
  const lis = items.map(it => {
    const inner = blocks(it.lines, link);
    return '<li>' + (loose ? inner : inner.replace(/^<p>([\s\S]*?)<\/p>/, '$1')) + '</li>';
  });
  return ['<' + tag + '>' + lis.join('') + '</' + tag + '>', i];
}

// ken: Markdown subset the docs use; anything else throws. Extend when a doc needs more.
function blocks(lines, link) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }
    if ((m = line.match(/^(#{1,6})\s+(.*?)\s*$/))) {
      const h = inline(m[2], link);
      out.push('<h' + m[1].length + ' id="' + slug(h) + '">' + h + '</h' + m[1].length + '>');
      i++;
    } else if ((m = line.match(/^\s*(`{3,}|~{3,})\s*([\w-]*)\s*$/))) {
      if (m[2] === 'mermaid') throw new Error('mermaid blocks are not supported');
      const body = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(m[1])) body.push(lines[i++]);
      if (i === lines.length) throw new Error('unclosed code fence');
      i++;
      out.push('<pre><code>' + esc(body.join('\n')) + '</code></pre>');
    } else if (/^\s*>/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push('<blockquote>' + blocks(body, link) + '</blockquote>');
    } else if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      out.push(table(rows, link));
    } else if (ITEM.test(line)) {
      const [html, next] = list(lines, i, link);
      out.push(html);
      i = next;
    } else if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      out.push('<hr>');
      i++;
    } else if (/^\s*</.test(line)) {
      throw new Error('raw HTML is not supported: ' + line);
    } else {
      const para = [];
      if (startsBlock(line)) throw new Error('unsupported block: ' + line);
      while (i < lines.length && lines[i].trim() && (!para.length || !interrupts(lines[i])) && (para.length || !startsBlock(lines[i]))) {
        if (/^\s*=+\s*$/.test(lines[i])) throw new Error('setext headings are not supported: ' + para.join(' '));
        para.push(lines[i++].trim());
      }
      out.push('<p>' + inline(para.join(' '), link) + '</p>');
    }
  }
  return out.join('\n');
}

const md = (src, srcRel = 'README.md') => blocks(src.split('\n'), linker(srcRel));

const LOGO = '<svg class="logo" viewBox="0 0 256 256" aria-hidden="true"><rect width="256" height="256" rx="16"/><path d="M58 38H98V138H118V118H138V98H158V78H198V98H178V118H158V138H138V158H158V178H178V198H198V218H158V198H138V178H118V158H98V218H58Z"/></svg>';

const NAV = [
  ['/#game', 'The game'],
  ['/#rules', 'Rules'],
  ['/provenance/', 'Provenance'],
  ['/benchmarks/', 'Benchmarks'],
  ['/hosts/', 'Hosts'],
  [REPO, 'GitHub'],
];

function header(current) {
  const links = NAV.map(([href, label]) => '<a href="' + href + '"' + (href === current ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
  return '<header class="strip"><a class="brand" href="/">' + LOGO + '<span>ken</span></a><nav aria-label="Site">' + links + '</nav><a class="strip-install" href="/#install">Install</a></header>';
}

const FOOTER = '<footer class="foot"><div class="foot-in"><p class="foot-line">' + LOGO +
  '<span>Try it, and if it doesn’t work, throw it out and do it again.</span></p>' +
  '<p>ken’s plugin architecture and benchmark harness are derived from <a href="https://github.com/DietrichGebert/ponytail">ponytail</a> by Dietrich Gebert (MIT). MIT © Raj Nandan Sharma.</p>' +
  '<p><a href="' + REPO + '">Source on GitHub</a> <a href="' + REPO + '/issues">Issues</a> <a href="https://rajnandan.com/posts/introducing-ken/">The announcement post</a></p></div></footer>';

function head(title, description, url) {
  const share = url
    ? '<link rel="canonical" href="' + SITE + url + '">\n<meta property="og:url" content="' + SITE + url + '">\n'
    : '';
  return '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(description) + '">\n' + share +
    '<meta property="og:type" content="website">\n<meta property="og:site_name" content="ken">\n' +
    '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(description) + '">\n' +
    '<meta property="og:image" content="' + SITE + '/og.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n<meta name="theme-color" content="#445941">\n' +
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n' +
    '<link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="/style.css">';
}

function page({ title, description, body, current, url, after = '' }) {
  return '<!doctype html>\n<html lang="en">\n<head>\n' + head(title + ' · ken', description, url) + '\n</head>\n<body class="doc">\n' + header(current) +
    '\n<main class="doc-main">\n<article class="prose">\n' + body + '\n</article>' + after + '</main>\n' + FOOTER + '\n</body>\n</html>\n';
}

function verdicts(html) {
  return html.replace(/\bKEEP\b/g, '<span class="v-keep">KEEP</span>').replace(/\bREVERT\b/g, '<span class="v-revert">REVERT</span>');
}

function resultsTable() {
  const rows = results.map(r => '<tr><td class="date">' + r.date + '</td><td><a href="/benchmarks/' + r.name + '/">' + verdicts(inline(r.title, linker(r.src))) + '</a></td></tr>');
  return '<div class="table"><table class="results"><thead><tr><th>Date</th><th>Round and verdict</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
}

function docPage(src, url, current, after) {
  const body = md(read(src), src);
  const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!h1) throw new Error(src + ': no "# " title');
  const first = body.match(/<p>([\s\S]*?)<\/p>/);
  const description = first ? text(first[1]).slice(0, 157) + (text(first[1]).length > 157 ? '...' : '') : text(h1[1]);
  return { url, html: page({ title: text(h1[1]), description, body: verdicts(body), current, url, after }) };
}

function landing() {
  const agents = read('AGENTS.md');
  const loopSrc = agents.split('run the loop in order:')[1].split('\nRules:')[0];
  const loop = loopSrc.trim().split('\n').map(l => l.match(/^\d+\.\s+(.*)$/));
  if (loop.length !== 6 || loop.some(m => !m)) throw new Error('AGENTS.md: expected the six-step loop');
  const rulesSrc = agents.split('\nRules:\n')[1].split('\n\nNot brute-force about:')[0];
  const rules = rulesSrc.trim().split('\n').map(l => l.match(/^- (.*)$/));
  if (rules.length < 8 || rules.some(m => !m)) throw new Error('AGENTS.md: expected the rules list');
  const limits = 'Not brute-force about: ' + agents.split('\n\nNot brute-force about:')[1].trim();
  const lead = s => {
    let inCode = false;
    let k = 0;
    for (; k < s.length; k++) {
      if (s[k] === '`') inCode = !inCode;
      else if (!inCode && ':.'.includes(s[k]) && (k + 1 === s.length || s[k + 1] === ' ')) break;
    }
    const link = linker('AGENTS.md');
    return '<strong>' + inline(s.slice(0, k + 1), link) + '</strong>' + inline(s.slice(k + 1), link);
  };
  const fill = {
    header: header('/'),
    footer: FOOTER,
    loop: '<ol class="loop">' + loop.map(m => '<li><span>' + lead(m[1]) + '</span></li>').join('') + '</ol>',
    rules: '<ul class="rules">' + rules.map(m => '<li>' + lead(m[1]) + '</li>').join('') + '</ul>',
    limits: '<p class="limits">' + lead(limits) + '</p>',
    results: resultsTable(),
  };
  let html = read('site/index.html');
  for (const [key, value] of Object.entries(fill)) {
    const marker = '<!-- build:' + key + ' -->';
    if (!html.includes(marker)) throw new Error('site/index.html: missing ' + marker);
    html = html.replace(marker, () => value);
  }
  const left = html.match(/<!-- build:\w+ -->/);
  if (left) throw new Error('site/index.html: unknown marker ' + left[0]);
  for (const m of html.matchAll(/<(\w+)[^>]*data-verbatim="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
    const source = read(m[2]).replace(/\*\*|`/g, '').replace(/\s+/g, ' ');
    if (!source.includes(text(m[3]))) throw new Error('site/index.html: text marked data-verbatim is not in ' + m[2] + ': ' + text(m[3]));
  }
  return html;
}

function build() {
  const pages = [{ url: '/', html: landing() }];
  pages.push(docPage('PROVENANCE.md', '/provenance/', '/provenance/'));
  pages.push(docPage('docs/agent-portability.md', '/hosts/', '/hosts/'));
  pages.push(docPage('benchmarks/README.md', '/benchmarks/', '/benchmarks/',
    '<section class="prose" aria-labelledby="results"><h2 id="results">Results</h2><p>Every round, newest first. The verdict rounds pre-registered their keep-or-revert rule before the test ran.</p>' + resultsTable() + '</section>'));
  results.forEach((r, k) => {
    const near = [[results[k + 1], 'Older'], [results[k - 1], 'Newer']].filter(([x]) => x)
      .map(([x, label]) => '<a href="/benchmarks/' + x.name + '/"><span>' + label + '</span>' + inline(x.title, linker(x.src)) + '</a>').join('');
    pages.push(docPage(r.src, '/benchmarks/' + r.name + '/', '/benchmarks/', '<nav class="pager" aria-label="Other rounds">' + near + '</nav><p class="all-rounds"><a href="/benchmarks/#results">All rounds</a></p>'));
  });
  pages.push({ url: '/404.html', html: page({ title: 'No such page', description: 'This page does not exist.', current: null,
    body: '<h1 id="no-such-page">No such page</h1><p>Nothing lives at this address. Try <a href="/">the landing page</a>, <a href="/benchmarks/">the benchmarks</a>, or <a href="/provenance/">the provenance table</a>.</p>' }) });

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'site'), OUT, { recursive: true, filter: src => path.basename(src) !== 'index.html' });
  for (const p of pages) {
    const file = path.join(OUT, p.url.endsWith('/') ? p.url + 'index.html' : p.url);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, p.html);
  }
  return pages.map(p => p.url);
}

module.exports = { md, build, OFF_SITE_RESULTS };

if (require.main === module) {
  const urls = build();
  console.log('built ' + urls.length + ' pages into _site/');
}
