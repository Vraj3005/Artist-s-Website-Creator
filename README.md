# Sedani · Artist website studies

[Phase 14A · Template journey, screenshots and checks](docs/Phase_14A.md)

## Artist studio · Phase 13

[Print Lab](docs/Phase_13A.md) → [Setup](docs/Phase_13B.md) → [Workspace](docs/Phase_13C.md) → [Templates and recovery](docs/Phase_13D.md)

Use Node 24 and an isolated local PostgreSQL database. Run `npm ci` in both the root and production/. Follow the 12A configuration and 12B local sign-in instructions below. Run `npm run migrate` and `npm run dev` in production/. Begin at / and use /access for local entry. Use only synthetic names, texts and the included sample artworks.

For verification run `npm run check`, `npm test` and `npm run build` in production/. From the root run `node tests/review.mjs`, `node tests/connected.mjs` and `node tests/foundation.mjs` serially. For landing tests start the built app with local login enabled on loopback port 8189 and run `PRESS_PORT=8189 node tests/press.mjs` from the root. The guest preview has a separate restricted configuration. Never expose local operator login.

[Connected canvas instructions](docs/Phase_12D.md)

[Local sign-in instructions](docs/Phase_12B.md)

[Production foundation and setup](docs/Phase_12A.md) · The code in production/ has its own manifest. Historical studies below remain separate.

**[Phase 11E · Connected study](docs/Sedani_Phase_11E_Master.md)** · Node 24 on Linux. Run `npm ci`, `npm run build`, `npm test`, `npm run editions`, then `npm run experience`. Run `npm run study` and open the root on port 8037 in a clean profile. Only use synthetic files. Reset via the studio menu. Clear site data to remove uploads.

**[Phase 11D · Artist editions](docs/Sedani_Phase_11D_Master.md)** — npm ci, npm run build, npm test, npm run editions. Run node serve.mjs 8035 editions and open the root on that port. See tests/plates.mjs for the original synthetic assets.

**Prior review · Phase 11C** — [Connected workspace guide](docs/11C.md). Use the setup below and open http://127.0.0.1:8031/apps/product/ for the new application. The root retains the 11B comparison. Use only synthetic files. The 11C session retains local data after refresh. Clear site data to remove browser copies.

The root Phase 11B build is preserved. Compare three ways to work with the same synthetic portfolio. All sign-in, publishing, assistant, analytics, account roles and messaging are scripted. No real authentication, inference, remote services or customer data. Use only fictional fixtures. The 11B draft resets on refresh, while theme and preference text remain in the browser.

## Review locally
Use Node 24 and npm on Linux x86-64 with Chromium system libraries (NSS, X11 and font support). Run from this folder.

```sh
npm ci
npm run build
npm test
npm start
```

Visit http://127.0.0.1:8031/ and select a workspace. Try the command “Make the background darker”, compare the proposal, apply, and open Review. Use the menu or Ctrl/Command + K to reach the component library, integrations and staff specimen. Use Escape to dismiss a dialog. Stop with Ctrl+C. Use another port with `node serve.mjs 8040`.

Tests start a separate loopback server. Set CAPTURE=1 to refresh screenshots and docs/results.json, which changes tracked evidence. No hosted assets are required after installation. The included Chromium binary targets Linux. Use an equivalent locally installed browser with a test-launcher adjustment on other platforms.

## Source map
- [Review report and component guide](docs/Phase11B.md)
- [Project status](PROJECT_STATUS.md)
- [Earlier prototype](prototypes/phase-11a2/README.md) is standalone. Its separate build and tests run from its own directory.
- apps/studio contains the interaction specimens. packages contains locally shared UI, generated icon subset and theme tokens. build.mjs compiles tokens, selects icons and makes derivatives of the prior synthetic art. 11C imports the 11B primitives and tokens. The marketing archive remains standalone.
- Fictional visual assets are provided for design review only. No commercial asset rights are granted here. Lucide license in packages/icons. Inter, Newsreader, Plex Mono, Anton and Three.js licenses alongside the archived site.
