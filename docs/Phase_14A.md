# Phase 14A · Template discovery and Pixel Field

Base [75934b4](https://github.com/Vraj3005/Artist-s-Website-Creator/commit/75934b47c9b7d5e461e95be62049183898b75b72) on main. The review PR records the exact head. Independent review only. Merge, cleanup and further PRs are on hold.

## Try the connected journey

1. In Print Lab open all 12 references and start with Pixel Field. Enter an isolated guest workspace or use the local operator flow. Use a fictional artist name and the Illustrator starting point with five synthetic pieces.
2. Open Templates, choose Compare layouts, try Phone and switch A/B on a small screen. Review Folio No. 1, reject and check the revision. Return through Templates → Recent and accept Folio into the draft.
3. Click Citron in Site. Change its caption to Sunlit and position to 1, select Fill frame and move horizontal focus right. Review the result before accepting. The source in Work remains Citron.
4. In Templates preview Pixel Field and accept. Reload Preview. Open the first print with Enter, use the arrow keys and close with Escape. The caption, order and focus persist. No release is created. Site also accepts the local instruction “Use Pixel Field”.

[Catalog](14a/catalog.jpg) · [Compare](14a/compare.jpg) · [Phone](14a/phone.jpg) · [Inspector](14a/inspector.jpg) · [Index](14a/pixel.jpg) · [Mobile index](14a/small.jpg) · [Detail](14a/detail.jpg)

## Scope and implementation

- The version registry maps stable references to metadata, assets, controls and layout keys. The original persisted layout strings still identify their version-one renderers. Reference numbers survive reordering. Eight concepts show static samples and start on Quiet Wall if chosen as onboarding references. Four designs render existing content. Artist type and color remain in effect. Sample colors are starting defaults.
- Comparison fits the 1100, 768 or 375 CSS pixel sheet to available space. Cards bound their previews to two sections and six visible placements per section on the first page. Open the full layout for all pages. Favorites and recents store version keys in the current tab per workspace. Unsubmitted inspector fields stay in memory and are lost on reload.
- Five original procedural prints have 400 and 900 pixel versions. Rebuild with node production/art/prints.cjs from the root. Migration 008 extends the asset check in one transaction without rewriting existing originals. One reviewed framing operation changes only the placement. A release still requires explicit confirmation.
- The app uses the existing local identity, PostgreSQL and private test releases. No live services, public deployment or new production claims. The 132-feature and 47-proof baselines and historical studies remain unchanged.

## Local evidence

Using the isolated databases and Node 24 setup in README, run npm run migrate, npm run check, npm test and npm run build in production/. From the root run node tests/review.mjs, node tests/connected.mjs, TEMPLATE_TEST=1 node tests/connected.mjs and node tests/foundation.mjs serially. Optionally set SHOTS to an existing capture directory. Use synthetic local fixtures only.

- 24/24 production tests passed, including 12 directed layout changes with returns, catalog reversal, repeat placements, replay, historical release independence, recovery and withdrawal. Typecheck, optimized build, review gate, Print Lab, setup, guest isolation, connected and two-tab foundation tests passed.
- Chromium passed the journey above including draft-only rejection, preview cancellation, retaining unsent framing controls through exploration, return focus and scroll, keyboard detail browsing and filters. Comparison and Pixel Field had no document overflow at 320, 390, 768, 1024, 1440 and 1920 pixels. Axe initially found duplicate page navigation labels in comparison. Layout-specific labels fixed it. After reinjecting the scanner following reload, the tested catalog, 390 and 1440 comparison and Pixel preview had no reported violations.
- A local first-canvas sample recorded 115 ms and 92,315 bytes received. This is a separate starter screen on loopback, not a template benchmark. Physical devices, assistive technology, large portfolios, human usability and real-world performance remain unverified. Twelve editable templates, 36 looks, advanced controls and full 132-switch coverage remain later work.

## Reviewer questions

Please check stable reference mapping, pending input preservation, exact placement scope, release privacy and comparison accuracy. Review only Phase 14A. A READY response does not grant merge authority.

## PR 12 · First correction

Reproduced both failures on 9e48fb1. A return from comparison reset Citron's title, alt and credit to the original values. In the same browser Folio displayed Newsreader while Pixel Field displayed system-ui under an explicit Serif choice.

The editor now tracks pending original fields by artwork ID independently of placement fields. Only matching accepted submissions clear the submitted values. Workspace changes remount the editor, and session locks and withdrawal remove inaccessible edits. Unsubmitted fields still expire on reload. Explicit type rules now follow all template defaults.

The expanded local Chromium journey edits two originals and one caption, cancels comparison, accepts layout and font changes, rejects metadata, checks a separate private test release, drops the metadata acceptance reply and retries. The retry returns r8. Only the accepted original appears with updated details after reload. The font test checks both comparison panes, the proposed change, applied layouts, return and reload across Serif, Sans and Inherited. An initial test queried the proposal before arrival and a second assertion incorrectly expected already accepted text to stay hidden. The final test waits for review and checks saved and pending text separately.

Local reruns passed 24/24 production tests, typecheck, build, template journey, connected workspace, review safeguards and foundation tests including cross-tab withdrawal and sign-out. No production or human validation is implied.
