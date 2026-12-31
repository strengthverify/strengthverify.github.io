# StrengthVerify | Hand and wrist rehabilitation robotics

[Explore StrengthVerify](https://strengthverify.github.io/) · [Install on a phone](https://strengthverify.github.io/#install)

StrengthVerify is a research project in Reutlingen, Germany. It explores how a rehabilitation glove could distinguish a person's own mechanical work from robotic assistance.

The interactive website includes a 3D arm and hand model, force and movement simulations, and descriptions of the proposed validation work. These are concept demonstrations. Clinical performance has yet to be established.

## Viewing the site

Use the language switch for English or German. On WebGL 2 devices, the expand button opens the full arm model on browsers that support fullscreen. Other devices receive a static illustration. The offline page provides a way to retry after reconnecting.

The local contact demo does not submit data. Use fictional examples only. The original hosted test form is a separate service.

## Building the site

The React and TypeScript project is in [source](source/). GitHub Pages serves the production build at the repository root. Use Node.js 22.13 or a compatible newer release.

```sh
cd source
npm ci --ignore-scripts
npm audit
npm run build
node verify.mjs
```

Preview the generated files with a local static server from the source directory.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Check the menu, language change, install dialog and offline fallback in WebKit and Chromium. Check fullscreen at 1920 × 1080 with WebGL enabled. For publication, copy the contents of the verified dist directory to the repository root and commit the source and build together. Preserve .nojekyll and the repository configuration. Never include credentials or patient information.
