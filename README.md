# Manuel Madueno: personal website

A static website (HTML, CSS, JavaScript). There's nothing to install or build.

## Files

```
index.html      the page (all text content lives here)
css/styles.css  colors, fonts, layout
js/main.js      menu, dark/light toggle, airfoil drawing, copy-email button
favicon.svg     browser tab icon
images/         put your photos here
```

## View it locally

Double-click `index.html` to open it in your browser.

## Add photos

1. Copy the image into `images/`, for example `images/rocket-engine.jpg`.
2. In `index.html`, find the project or job and add:
   `<img src="images/rocket-engine.jpg" alt="Short description of the photo">`

## Put it online (free)

**Netlify Drop (easiest, about 1 minute):** go to https://app.netlify.com/drop and drag this whole folder onto the page. You get a link like `something.netlify.app`, and you can rename it in the site settings.

**GitHub Pages:**
1. Create a GitHub repository named `<your-username>.github.io`.
2. Upload every file in this folder to it, keeping the folder structure.
3. The site will be live at `https://<your-username>.github.io` within a few minutes.

Either option can use a custom domain later (for example `manuelmadueno.com`).
