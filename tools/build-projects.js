/* Builds one page per project: projects/<id>.html
   Content: PORTFOLIO_DATA in index.html, extended by tools/project-pages.js.
   Run from the repository root: node tools/build-projects.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'projects');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const start = html.indexOf('var PORTFOLIO_DATA = {'), end = html.indexOf('\n  };', start) + 4;
const ctx = {}; vm.createContext(ctx); vm.runInContext(html.slice(start, end).replace('var PORTFOLIO_DATA', 'this.D'), ctx);
const D = ctx.D, EXTRA = require('./project-pages.js');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const where = p => p.featured && p.featured.charAt(0) === '#' ? p.featured : '#windtunnel';
const fig = f => `<figure class="${f.photo ? 'photo' : 'chart'}${f.tall ? ' tall' : ''}"><img src="../images/${f.src}" alt="${esc(f.alt || f.caption || '')}" loading="lazy">${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''}</figure>`;
const table = t => `<div class="tbl">${t.caption ? `<p class="tcap">${esc(t.caption)}</p>` : ''}<table><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const figs = list => !list || !list.length ? '' : `<div class="figs n${Math.min(list.length, 2)}">${list.map(fig).join('')}</div>`;

// default sections from the site data: problem / approach / results with their figures
function defaults(p) {
  const h = p.headings || ['The problem', 'What I did', 'Results'], keys = ['problem', 'analysis', 'results'];
  const all = (p.gallery || []).slice();
  if (p.image) all.unshift({ src: p.image, alt: p.imageAlt, caption: p.imageCaption || p.imageAlt, photo: p.photo, tall: p.imageTall, at: p.imageAt || 'problem' });
  return keys.map((k, j) => ({ h: h[j], p: [p[k]], figs: all.filter(f => (f.at || 'problem') === k || (j === 0 && f.at === 'lead')) }));
}

const list = D.projects;
const css = fs.readFileSync(path.join(__dirname, 'project.css'), 'utf8');
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'project.css'), css);
list.forEach((p, i) => {
  const x = EXTRA[p.id] || {}, prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
  const sections = (x.sections || defaults(p)).map((s, j) => `
      <section>
        <h2><span>${String(j + 1).padStart(2, '0')}</span>${esc(s.h)}</h2>
        ${(s.p || []).map(t => `<p>${esc(t)}</p>`).join('\n        ')}
        ${s.list ? `<ul>${s.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${figs(s.figs)}
        ${s.table ? table(s.table) : ''}
      </section>`).join('');
  const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)} | Manuel Madueno Pita</title>
  <meta name="description" content="${esc(p.summary)}">
  <meta name="author" content="Manuel Madueno Pita">
  <meta name="theme-color" content="#08090C">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
  <link rel="stylesheet" href="project.css">
</head>
<body>
  <header class="top">
    <a class="brand" href="../index.html"><span>MM</span>Manuel Madueno Pita</a>
    <a class="back" href="../index.html${where(p)}"><span aria-hidden="true">←</span> Back to the portfolio</a>
  </header>
  <main>
    <article>
      <div class="intro">
        <p class="kicker">${esc(p.code)} · ${esc(p.label)} · ${esc(p.status)}</p>
        <h1>${esc(p.title)}</h1>
        <p class="lead">${esc(p.summary)}</p>
        <dl class="facts">
          ${x.role ? `<div><dt>Role</dt><dd>${esc(x.role)}</dd></div>` : ''}
          ${x.team ? `<div><dt>Team</dt><dd>${esc(x.team)}</dd></div>` : ''}
          <div><dt>Context</dt><dd>${esc(p.label)}</dd></div>
          <div><dt>Tools</dt><dd>${p.tools.map(esc).join(' · ')}</dd></div>
        </dl>
        <dl class="nums">${p.specs.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      </div>${sections}
    </article>
    <nav class="pager" aria-label="More projects">
      <a href="${prev.id}.html"><small>← Previous</small>${esc(prev.title)}</a>
      ${p.featured && p.featured.charAt(0) === '#' ? `<a class="mid" href="../index.html${p.featured}"><small>3D scene</small>See it in 3D →</a>` : `<a class="mid" href="../index.html#windtunnel"><small>Portfolio</small>All projects →</a>`}
      <a class="nx" href="${next.id}.html"><small>Next →</small>${esc(next.title)}</a>
    </nav>
  </main>
  <footer><span>© ${new Date().getFullYear()} Manuel Madueno Pita</span><a href="../Manuel_Madueno_Pita_Resume.pdf" target="_blank" rel="noopener">Resume (PDF)</a><a href="mailto:${esc(D.email)}">${esc(D.email)}</a></footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, p.id + '.html'), page);
});
console.log('built', list.length, 'pages:', list.map(p => p.id).join(', '));
