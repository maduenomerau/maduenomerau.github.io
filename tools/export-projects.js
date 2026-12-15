const fs = require('fs'), path = require('path'), vm = require('vm');
// usage: node tools/export-projects.js <path to the Obsidian vault folder "Portfolio Manuel">
const SITE = path.join(__dirname, '..'), V = process.argv[2] || path.join(SITE, '..', 'Portfolio Manuel');
const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
const src = html.slice(html.indexOf('var PORTFOLIO_DATA = {'), html.indexOf('};', html.indexOf('var PORTFOLIO_DATA = {')) + 2);
const ctx = {}; vm.createContext(ctx); vm.runInContext(src.replace('var PORTFOLIO_DATA', 'this.D'), ctx); const D = ctx.D;
const root = path.join(V, '05 Proyectos de la uni'), att = path.join(V, 'Adjuntos');
fs.rmSync(path.join(V, '05 Proyectos'), { recursive: true, force: true });
const kind = p => p.id === 'fuelcell' ? 'Prácticas' : /^(AE|EGR|PS|EE|COM) /.test(p.label) ? 'Asignaturas' : 'Laboratorios y equipos';
let dir = root;
fs.rmSync(root, { recursive: true, force: true }); for (const k of ['Asignaturas', 'Laboratorios y equipos', 'Prácticas']) fs.mkdirSync(path.join(root, k), { recursive: true }); fs.mkdirSync(att, { recursive: true });
const groupName = { main: 'Escena 3D', tunnel: 'Túnel de viento', more: 'Más proyectos' };
const anchor = { turbine: '#turbine', fuelcell: '#fuelcell', ramjet: '#ramjet' };
const sceneOf = { turbine: D.scenes.turbine, fuelcell: D.scenes.fuelcell, ramjet: D.scenes.ramjet };
const safe = t => t.replace(/[\\/:*?"<>|#^[\]]/g, '').replace(/\s+/g, ' ').trim();
const copy = f => { if (f && fs.existsSync(path.join(SITE, 'images', f))) fs.copyFileSync(path.join(SITE, 'images', f), path.join(att, f)); return f; };
const index = [];
for (const p of D.projects) {
  dir = path.join(root, kind(p)); const name = `${p.code} ${safe(p.title)}`, h = p.headings || ['Problem', 'Architecture & analysis', 'Validation & results'];
  const sc = sceneOf[p.id];
  const imgs = [];
  if (p.image) imgs.push({ src: copy(p.image), caption: p.imageAlt || '' });
  (p.gallery || []).forEach(g => imgs.push({ src: copy(g.src), caption: g.caption || g.alt }));
  const md = [
    '---',
    `code: ${p.code}`, `tipo: ${kind(p)}`, `curso: "${p.label.split(' · ')[0]}"`, `grupo: ${groupName[p.group]}`, `estado: ${p.status}`, `contexto: "${p.label}"`,
    `herramientas: [${p.tools.map(t => `"${t}"`).join(', ')}]`,
    `web: "https://maduenomerau.github.io/${anchor[p.id] || '#windtunnel'}"`,
    `tags: [proyecto, ${p.group === 'tunnel' ? 'tunel-de-viento' : p.group === 'main' ? 'escena-3d' : 'mas-proyectos'}]`,
    '---', '',
    `# ${p.title}`, '', `Volver a [[Proyectos de la uni (índice)]] · [[00 Inicio]]`, '',
    `> ${p.summary}`, '',
    '## Cifras clave', '', '| Dato | Valor |', '|---|---|', ...p.specs.map(([a, b]) => `| ${a} | ${b} |`), '',
    ...(sc ? ['## Tarjeta de la escena 3D', '', `**${sc.title}** — ${sc.line}`, '', ...(sc.brief || []).map(([a, b]) => `- **${a}:** ${b}`), ...(sc.note ? ['', `_${sc.note}_`] : []), ''] : []),
    `## ${h[0]}`, '', p.problem, '', `## ${h[1]}`, '', p.analysis, '', `## ${h[2]}`, '', p.results, '',
    `## Herramientas`, '', p.tools.map(t => `\`${t}\``).join(' · '), '',
    ...(imgs.length ? ['## Imágenes', '', ...imgs.flatMap(i => [`![[${i.src}]]`, `_${i.caption}_`, ''])] : []),
  ].join('\n');
  fs.writeFileSync(path.join(dir, name + '.md'), md);
  index.push([kind(p), `| ${p.code} | [[${name}\\|${p.title}]] | ${p.label} | ${p.specs[0][0]}: ${p.specs[0][1]} |`]);
}
// research, class projects, lab photos
const R = D.research;
fs.writeFileSync(path.join(root, 'Laboratorios y equipos', 'R-01 Investigación amoníaco.md'), ['---', 'code: R-01', 'grupo: Investigación', `contexto: "${R.tag}"`, 'tags: [proyecto, investigacion]', '---', '', `# ${R.title}`, '', 'Volver a [[Proyectos de la uni (índice)]]', '', `\`${R.eq}\` — ${R.note}`, '', R.text, ''].join('\n'));
index.push(['Laboratorios y equipos', `| R-01 | [[R-01 Investigación amoníaco\\|${R.title}]] | ${R.tag} | ${R.eq} |`]);
fs.writeFileSync(path.join(root, 'Asignaturas', 'C-00 Proyectos de clase.md'), ['---', 'tags: [proyecto, clase]', '---', '', '# Proyectos de clase (More from my classes)', '', 'Volver a [[Proyectos de la uni (índice)]]', '',
  ...D.more.flatMap(m => [`### ${m[0]}`, m[1], ...(m[2] ? [`![[${copy(m[2])}]]`] : []), ''])].join('\n'));
index.push(['Asignaturas', `| — | [[C-00 Proyectos de clase\\|Trabajos de clase]] | ${D.more.length} trabajos (EGR, PS, EE, COM) | — |`]);
fs.writeFileSync(path.join(root, 'Laboratorios y equipos', 'L-00 Fotos del laboratorio.md'), ['# Fotos del laboratorio (túnel de viento)', '', 'Volver a [[Proyectos de la uni (índice)]]', '', ...(D.lab || []).flatMap(l => [`![[${copy(l.src)}]]`, `_${l.caption}_`, ''])].join('\n'));
fs.writeFileSync(path.join(root, 'Proyectos de la uni (índice).md'), ['# Proyectos de la uni (índice)', '', 'Volver a [[00 Inicio]] · generado desde la web (PORTFOLIO_DATA)', '',
  ...['Asignaturas', 'Laboratorios y equipos', 'Prácticas'].flatMap(k => [`## ${k}`, '', '| Código | Proyecto | Contexto | Dato clave |', '|---|---|---|---|', ...index.filter(i => i[0] === k).map(i => i[1]), '']),
  '- [[L-00 Fotos del laboratorio]]', '',
  '> Fotos pendientes de colocar: boceto de SolidWorks (¿qué proyecto?). Pedidas: turbina (más CFX), MTU (si el NDA lo permite), ramjet, motor cohete.'].join('\n'));
console.log('notes', ['Asignaturas', 'Laboratorios y equipos', 'Prácticas'].map(k => k + ': ' + fs.readdirSync(path.join(root, k)).length).join(', '), 'images', fs.readdirSync(att).length);
