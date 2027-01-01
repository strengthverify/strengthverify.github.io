# StrengthVerify | Hand and wrist rehabilitation robotics

[Explore StrengthVerify](https://strengthverify.github.io/) · [Install on a phone](https://strengthverify.github.io/#install)

StrengthVerify is a research project in Reutlingen, Germany. It explores how a rehabilitation glove could distinguish a person's own mechanical work from robotic assistance.

The interactive website includes a 3D arm and hand model, force and movement simulations, and descriptions of the proposed validation work. These are concept demonstrations. Clinical performance has yet to be established.

## Viewing the site

Use the language switch for English or German. On WebGL 2 devices, the expand button opens the full arm model on browsers that support fullscreen. Other devices receive a static illustration. The offline page provides a way to retry after reconnecting.

The homepage accepts business enquiries through a write-only Supabase function. Review web-v1 entries in sv_live.enquiries in strengthverify-staging. A separate hourly ChatGPT task checks for new consented requests and forwards them to strengthverifyinfo@gmail.com. Review the protected inbox if forwarding is delayed. Email copies require separate retention management. The PDF is a public download. For QA, use synthetic data only.

## Building the site

The React and TypeScript project is in [source](source/). GitHub Pages serves the production build at the repository root. Use Node.js 22.13 or a compatible newer release.

```sh
cd source
npm ci --ignore-scripts
npm audit
npm run check
```

The check command runs the rendering tests, builds the site and verifies the generated HTML, local assets, policy, sitemap and manifest. Edit [modelScale.mjs](source/app/modelScale.mjs) to tune the rendering limits. Featured desktop models can use up to 3840 × 2160 pixels. Mobile layouts and secondary scenes have lower limits. Actual dimensions depend on the canvas size and display density.

Preview the generated files with a local static server from the source directory.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Check the menu, language change, install dialog and offline fallback in WebKit and Chromium. Check fullscreen at 1920 × 1080 with WebGL enabled. For publication, copy the contents of the verified dist directory to the repository root and commit the source and build together. Preserve .nojekyll and the repository configuration. Never include credentials or patient information.


### Website operations

Use /inbox.html with the designated verified operator account and a TOTP authenticator. Sign-in requires a Supabase Auth user. Do not send passwords, TOTP seeds or one-time codes by email or chat. The operator session is in memory only. Scheduled event retries use 2, 4, 8, 16 and 32 minute waits before marking a job dead. The inbox can requeue dead events. Internal webhook delivery does not send mail.

The live schema shares a Supabase instance with staging. Review failed jobs, pending events and last snapshot time in the inbox. The daily encrypted snapshot is checked inside the same database. An independent recovery copy needs separate verification. Honour deletion and expiry when restoring records.
