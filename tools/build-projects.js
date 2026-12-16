/* Builds one page per project: projects/<id>.html
   Data: PORTFOLIO_DATA in index.html (title, label, tools, specs, summary)
   Content: tools/project-pages.js (role, key metric, sections 1-5)
   Run from the repository root: node tools/build-projects.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'projects');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const start = html.indexOf('var PORTFOLIO_DATA = {'), end = html.indexOf('\n  };', start) + 4;
const ctx = {}; vm.createContext(ctx); vm.runInContext(html.slice(start, end).replace('var PORTFOLIO_DATA', 'this.D'), ctx);
const D = ctx.D, PAGES = require('./project-pages.js');

const escA = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Greek symbols keep their case inside uppercase labels (η must not turn into Η)
const esc = s => escA(s).replace(/[α-ω]+/g, m => `<span class="gk">${m}</span>`);
const SITE = 'https://maduenomerau.github.io';
const TITLES = { s1: 'Problem & design requirements', s2: 'Method & engineering decisions', s3: 'Analysis, simulation & validation', s4: 'Fabrication & prototyping', s5: 'Conclusions & next steps' };
const SHORT = { s1: 'Problem', s2: 'Method', s3: 'Analysis & validation', s4: 'Fabrication', s5: 'Conclusions' };

for (const [id, x] of Object.entries(PAGES)) for (const f of collectFigs(x)) {
  if (!fs.existsSync(path.join(ROOT, 'images', f.src))) throw new Error(`${id}: missing image ${f.src}`);
}
function collectFigs(x) {
  const out = []; if (x.hero) out.push(x.hero);
  for (const k of ['s1', 's2', 's3', 's4']) for (const b of x[k] || []) if (typeof b === 'object') { if (b.fig) out.push(b.fig); if (b.figs) out.push(...b.figs); }
  for (const b of (x.s5 && x.s5.after) || []) if (b.fig) out.push(b.fig);
  return out;
}

// ---------- image sizes: a figure is never shown wider than its file, so nothing gets upscaled ----------
function dims(src) {
  const b = fs.readFileSync(path.join(ROOT, 'images', src));
  if (/\.svg$/.test(src)) { const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(b.toString()); return [+m[1], +m[2]]; }
  if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length;) {             // JPEG: walk the markers to the frame header
    const mk = b[i + 1], len = b.readUInt16BE(i + 2);
    if (mk >= 0xC0 && mk <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(mk)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  throw new Error('no size for ' + src);
}
// width a figure really takes when it is capped both by its file width and by a maximum height
const shown = (src, maxh) => { const [w, h] = dims(src); return Math.round(Math.min(w, maxh * w / h)); };
const fig = (f, cls = '') => {
  const kind = f.photo ? 'photo' : (/\.svg$/.test(f.src) ? 'chart svg' : 'chart');
  const [w, h] = dims(f.src);
  return `<figure class="${kind}${f.tall ? ' tall' : ''}${f.crop ? ' crop' : ''}${cls ? ' ' + cls : ''}" style="--w:${w}px;--ar:${f.crop ? '1.3333' : (w / h).toFixed(4)}"><img src="../images/${f.src}" width="${w}" height="${h}" alt="${escA(f.alt || f.caption || '')}" loading="lazy" decoding="async">${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''}</figure>`;
};
const table = t => `<div class="tbl">${t.caption ? `<p class="tcap">${esc(t.caption)}</p>` : ''}<table><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const paras = list => list.map(t => `<p>${esc(t)}</p>`).join('');
let splitCount = 0;
// Layout pass. Text beside a figure only works when the text is long; short ones are recomposed:
//  - consecutive short text+figure blocks become cards side by side (figure on top, text below)
//  - a short text+figure next to a narrow table or the validation box sits beside it, half and half
//  - consecutive plain paragraphs become one block, in two columns when long enough to fill them
const SHORT_TEXT = 520;
const isShort = b => b && b.split && b.fig && b.split.join(' ').length < SHORT_TEXT;
const pairable = b => b && ((b.table && b.table.head.length <= 4) || b.check);
const group = list => {
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    if (typeof b === 'string') { const last = out[out.length - 1]; if (last && last.prose) last.prose.push(b); else out.push({ prose: [b] }); continue; }
    if (isShort(b)) {
      if (isShort(list[i + 1])) { const cards = [b]; while (isShort(list[i + 1]) && cards.length < 3) cards.push(list[++i]); out.push({ cards }); continue; }
      // beside a table or the validation box: the figure on one side, the table with the text on the other
      if (pairable(list[i + 1])) { out.push({ pair: { fig: b.fig, text: b.split, other: list[++i], figFirst: true } }); continue; }
      const prev = out[out.length - 1];
      if (pairable(prev) && !prev.pair) { out.pop(); out.push({ pair: { fig: b.fig, text: b.split, other: prev, figFirst: false } }); continue; }
      // next to a row of figures: join the row, the text runs above it in two columns
      const nx = list[i + 1];
      if (nx && nx.figs && nx.figs.length <= 3) { out.push({ prose: b.split.slice() }); out.push({ figs: [b.fig, ...nx.figs] }); i++; continue; }
    }
    out.push(b);
  }
  return out;
};
const card = b => `<div class="card">${fig(b.fig.tall ? Object.assign({}, b.fig, { tall: false, crop: true }) : b.fig)}<div class="card-t">${paras(b.split)}</div></div>`;
function block(b) {
  if (typeof b === 'string') return `<p>${esc(b)}</p>`;
  if (b.lead) return `<p class="lede">${esc(b.lead)}</p>`;
  if (b.split && !b.fig) return paras(b.split);
  if (b.split) {
    // the figure beside a text is only as tall as the text needs: short text, small figure
    const flip = b.flip != null ? b.flip : (splitCount++ % 2 === 1);
    const chars = b.split.join(' ').length, short = chars < SHORT_TEXT;
    const maxh = short ? 420 : (b.fig.tall ? 560 : 520);
    const f = short && b.fig.tall ? Object.assign({}, b.fig, { tall: false, crop: true }) : b.fig;   // short text: tall photos are cropped landscape
    const fw = f.crop ? Math.min(dims(f.src)[0], Math.round(maxh * 4 / 3)) : shown(f.src, maxh);
    return `<div class="split${flip ? ' flip' : ''}${short ? ' short' : ''}" style="--fw:${fw}px;--smaxh:${maxh}px"><div class="split-t">${paras(b.split)}</div>${fig(f)}</div>`;
  }
  if (b.cards) return `<div class="cards-row n${b.cards.length}">${b.cards.map(card).join('')}</div>`;
  if (b.card) return card(b.card);
  if (b.pair) { const f = `<div>${fig(b.pair.fig)}</div>`, o = `<div class="pair-o">${block(b.pair.other)}<div class="card-t">${paras(b.pair.text)}</div></div>`; return `<div class="pair">${b.pair.figFirst ? f + o : o + f}</div>`; }
  if (b.prose) return `<div class="prose${b.prose.join(' ').length > 420 ? ' cols' : ''}">${paras(b.prose)}</div>`;
  if (b.figs) { const n = b.figs.length; return `<div class="figs n${n === 4 ? 2 : Math.min(n, 5)}">${b.figs.map(f => fig(f)).join('')}</div>`; }
  if (b.h) return `<h3 class="sub">${esc(b.h)}</h3>`;
  if (b.fig) return `<div class="figs n1${b.wide ? ' wide' : ''}">${fig(b.fig)}</div>`;
  if (b.table) return table(b.table);
  if (b.req) return `<div class="req"><p class="tcap">Design requirements</p><table><thead><tr><th scope="col">Requirement</th><th scope="col">Target / limit</th><th scope="col">Why it matters</th></tr></thead><tbody>${b.req.map(([a, v, w]) => `<tr><th scope="row">${esc(a)}</th><td class="v">${esc(v)}</td><td>${esc(w)}</td></tr>`).join('')}</tbody></table></div>`;
  if (b.decide) return `<ol class="decide${b.decide.length % 3 ? ' c2' : ''}">${b.decide.map(([t, c, w], i) => `<li><span class="d-n">${String(i + 1).padStart(2, '0')}</span><p class="d-t">${esc(t)}</p><p class="d-c">${esc(c)}</p><p class="d-w">${esc(w)}</p></li>`).join('')}</ol>`;
  if (b.bc) return `<aside class="bc"><p class="bc-h">${esc(b.title || 'Boundary conditions')}</p><dl>${b.bc.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></aside>`;
  if (b.check) return `<aside class="check"><p class="check-h">${esc(b.title || 'How I validated it')}</p><ul>${b.check.map(t => `<li>${esc(t)}</li>`).join('')}</ul></aside>`;
  if (b.stats) return `<dl class="stats">${b.stats.map(([v, l]) => `<div><dd>${esc(v)}</dd><dt>${esc(l)}</dt></div>`).join('')}</dl>`;
  if (b.list) return `<ul class="list">${b.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  if (b.note) return `<p class="note">${esc(b.note)}</p>`;
  throw new Error('unknown block ' + JSON.stringify(b).slice(0, 80));
}
function conclusions(c) {
  const labels = c.labels || ['What worked', 'What fell short', 'Next iteration'];
  const cards = [['ok', c.worked], ['short', c.short], ['next', c.next]].map(([k, l], i) => (l && l.length) ? `<div class="cc ${k}"><p class="cc-h">${esc(labels[i])}</p><ul>${l.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '').join('');
  return `<div class="cards">${cards}</div>${(c.after || []).map(block).join('')}`;
}

// ---------- pages ----------
const list = D.projects;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'project.css'), fs.readFileSync(path.join(__dirname, 'project.css'), 'utf8'));
const scene = p => p.featured && p.featured.charAt(0) === '#' ? p.featured : null;

list.forEach((p, i) => {
  const x = PAGES[p.id];
  if (!x) throw new Error('no page content for ' + p.id);
  splitCount = 0;
  const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
  const keys = ['s1', 's2', 's3', 's4', 's5'].filter(k => x[k]);
  const sections = keys.map((k, j) => `
      <section class="sec${j % 2 ? ' alt' : ''}${k === 's5' ? ' end' : ''}" id="${k}" aria-labelledby="${k}-h">
        <header class="sec-h"><span class="num" aria-hidden="true">${String(j + 1).padStart(2, '0')}</span><div><p class="sec-k">Part ${j + 1} of ${keys.length}</p><h2 id="${k}-h">${TITLES[k]}</h2></div></header>
        <div class="sec-b">
        ${k === 's5' ? conclusions(x.s5) : group(x[k]).map(block).join('\n        ')}
        </div>
      </section>`).join('');
  const tools = x.tools || p.tools;
  const heroImg = x.hero ? `../images/${x.hero.src}` : null;
  const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escA(p.title)} | Manuel Madueno Pita</title>
  <meta name="description" content="${escA(p.summary)}">
  <meta name="author" content="Manuel Madueno Pita">
  <meta name="theme-color" content="#08090C">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escA(p.title)} | Manuel Madueno Pita">
  <meta property="og:description" content="${escA(p.summary)}">
  <meta property="og:url" content="${SITE}/projects/${p.id}.html">${x.hero ? `\n  <meta property="og:image" content="${SITE}/images/${x.hero.src}">` : ''}
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
  <link rel="stylesheet" href="project.css">
</head>
<body>
  <a class="skip" href="#s1">Skip to the write-up</a>
  <header class="top">
    <a class="brand" href="../index.html"><span>MM</span>Manuel Madueno Pita</a>
    <a class="back" href="../index.html${scene(p) || '#windtunnel'}"><span aria-hidden="true">←</span> Back to the portfolio</a>
  </header>
  <main>
    <header class="head${x.hero ? ' has-hero' : ''}"${x.hero ? ` style="--fw:${shown(x.hero.src, 540)}px"` : ''}>
      <div class="head-t">
        <p class="kicker"><span>${esc(p.code)}</span>${esc(p.label)}<em>${esc(p.status)}</em></p>
        <h1>${esc(p.title)}</h1>
        <p class="sum">${esc(p.summary)}</p>
      </div>
      ${x.hero ? fig(x.hero, 'hero-fig') : ''}
    </header>
    <section class="sheet" aria-label="Spec sheet">
      <div class="metric"><p class="lab">Key metric</p><p class="m-v">${esc(x.metric[0])}</p><p class="m-d">${esc(x.metric[1])}</p></div>
      <div><p class="lab">Role</p><p class="sheet-v">${esc(x.role)}</p></div>
      <div><p class="lab">Tools</p><ul class="chips">${tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <div><p class="lab">${x.team ? 'Team' : 'Context'}</p><p class="sheet-v">${esc(x.team || p.label)}</p></div>
    </section>
    <nav class="toc" aria-label="Sections">
      <ol>${keys.map((k, j) => `<li><a href="#${k}"><span>${String(j + 1).padStart(2, '0')}</span>${SHORT[k]}</a></li>`).join('')}</ol>
    </nav>
    <article>${sections}
    </article>
    <nav class="pager" aria-label="More projects">
      <a href="${prev.id}.html"><small>← Previous</small>${esc(prev.title)}</a>
      ${scene(p) ? `<a class="mid" href="../index.html${scene(p)}"><small>3D scene</small>See it in 3D</a>` : `<a class="mid" href="../index.html#windtunnel"><small>Portfolio</small>All projects</a>`}
      <a class="nx" href="${next.id}.html"><small>Next →</small>${esc(next.title)}</a>
    </nav>
  </main>
  <footer><span>© ${new Date().getFullYear()} Manuel Madueno Pita</span><a href="../Manuel_Madueno_Pita_Resume.pdf" target="_blank" rel="noopener">Resume (PDF)</a><a href="mailto:${esc(D.email)}">${esc(D.email)}</a></footer>
  <script>
    // highlight the section being read in the section bar
    (function () {
      var links = {}; document.querySelectorAll('.toc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
      if (!('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { for (var k in links) links[k].removeAttribute('aria-current'); links[e.target.id].setAttribute('aria-current', 'true'); } }); }, { rootMargin: '-35% 0px -60% 0px' });
      document.querySelectorAll('.sec').forEach(function (s) { io.observe(s); });
    })();
  </script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, p.id + '.html'), page);
});
console.log('built', list.length, 'pages:', list.map(p => p.id).join(', '));
