# Prabha Impex website

This is a standalone static website. The entry point is [index.html](index.html), with styles in [styles.css](styles.css) and [experience.css](experience.css). Interactive navigation, service tabs and scroll effects live in [app.js](app.js).

The navigation opens separate pages for About Us, Solutions, Services, Products, Vision & Mission, Accreditations and Contact. The home page provides a short overview.

Edit [site-source.html](site-source.html) to update shared content or navigation, then run `node build-pages.cjs` to regenerate the pages. The generated HTML can be hosted directly.

## Preview

From this directory, run

```powershell
python -m http.server 5174 --bind 127.0.0.1
```

Open http://127.0.0.1:5174/ in a browser. Any static hosting service can serve the files without a build step.

## Assets

The logo, manufacturer marks and equipment collage were cropped from the supplied Prabha Impex advertisement. The hero uses an original architectural illustration in [laboratory.svg](laboratory.svg). Service diagrams illustrate the relevant capabilities. The manufacturer marks are presented as marks appearing in the advertisement and do not assert formal partnerships.

The product catalogue uses model names and image crops from the six supplied catalogue screenshots. It supports category filtering, search, additional results and a model enquiry dialog. Contact links open the visitor's email or telephone application.

The site uses Google Fonts when available and falls back to system fonts offline.

See [REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md) for the reference mapping, motion details and verification limits.
