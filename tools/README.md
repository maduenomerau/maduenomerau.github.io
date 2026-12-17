# Tools (not part of the website)

- `aircraft-models.html` — standalone Three.js viewer: A350-900, Trent XWB-class turbofan (cutaway), an invented regional turboprop with Flying Fuel Cell pods, the modified T-34C from the AE 413 DATCOM input, and a 2,200 lbf regeneratively cooled engine. Open it in a browser (needs internet for the three.js CDN).
- `export-projects.js` — writes every project from `index.html` (PORTFOLIO_DATA) into the Obsidian vault as notes under `05 Proyectos de la uni`, with images copied to `Adjuntos`. Run: `node tools/export-projects.js "C:/path/to/Portfolio Manuel"`.
- The resume source is in `../resume-src/resume.html`.
- `build-projects.js` — builds one page per project in `../projects/` (`<id>.html` + `project.css`). Titles, tools and summaries come from PORTFOLIO_DATA in `index.html`; the write-up comes from `project-pages.js`, one entry per project in five parts: problem & requirements, method & decisions, analysis & validation (boundary conditions, how it was checked), fabrication (only where it applies), conclusions. Style: `project.css`. Run from the repository root: `node tools/build-projects.js`.
- `bar_charts.py` — small SVG bar charts in `../images/charts/` (MTU mass/stiffness, T-34C Clβ comparison, FSAE drag). Run: `python3 tools/bar_charts.py`.
- `more_charts.py` — explanatory SVG figures in `../images/charts/` (ramjet thrust build-up, NACA 1408/0008 shapes, boundary-layer growth vs. Blasius, manometer reading, NACA 4412 lift slope, SWT choked-throat check). Run: `python3 tools/more_charts.py`.
- `t34c_charts.py` — T-34C figures read straight from the AE 413 DATCOM output (polar, L/D, lift build-up, aileron roll control and roll rate, flaps, elevator). The output file is coursework and is not stored here. Run: `python3 tools/t34c_charts.py path/to/T34C_Output_Data.out`.
- `../images/ramjet/` — Fluent contours and MATLAB plots extracted from the AE 403 report (white margins trimmed).
