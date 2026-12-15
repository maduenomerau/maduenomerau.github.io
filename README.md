# Manuel Madueno Pita: personal website

A single-page site: everything (content, styles and scripts) lives in `index.html`. There's nothing to install or build.

## Files

```
index.html    the whole page: content, styles, project data and the 3D scene
favicon.svg   browser tab icon
images/       figures and photos used on the page
```

## Edit it

- **Colors and fonts:** the `:root` block at the top of the `<style>` section. The 3D scene reads the same colors.
- **Projects:** the `PROJECTS` list in the first `<script>`. Each entry has a title, label, summary, tags, an optional image, three key numbers, and the challenge / approach / outcome text shown in the details drawer.
- **Contact links:** the `CONFIG` object in the same script (leave a value empty to hide it).
- **3D scene:** the `<script type="module">` at the bottom. It loads three.js from a CDN; without WebGL the page falls back to a static backdrop.

## View it locally

The 3D scene needs a local web server (opening the file directly works for the content, but browsers block the 3D modules). From this folder, any static server works.

## Put it online

The site is hosted on GitHub Pages from the `main` branch of this repository.

## Resume

`Manuel_Madueno_Pita_Resume.pdf` is printed from `resume-src/resume.html` (Letter, no margins, Carlito, which has the same metrics as Calibri). `Manuel_Madueno_Resume.pdf` is the same file under the old name, so links already shared keep working.
