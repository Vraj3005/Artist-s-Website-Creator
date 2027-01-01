# Sedani · Phase 11B · Product identity and component review

## Decision brief

**Recommend B, Intelligent Canvas**, with A’s explicit inspector during precision edits. Keep C’s tactile response for a single meaningful control such as choosing the cover. B puts the site and the command in the same line of sight, has the smallest observed home payload and leaves the left edge free. It needs a stronger way to discover secondary tools on small screens. Select A instead if a persistent hierarchy matters most. C makes a distinctive presentation station but spends space on the frame.

One application is under consideration. A, B and C share a single synthetic draft, component set and operation handlers. Print Lab remains a provisional marketing reference. Noir Broadcast and In Motion remain accessible in the earlier prototype. Automatic rotation stays retired. Decisions requested are the preferred shell, provisional symbol and palette, and whether the mobile preview should precede the conversation. No name or design is final.

[Comparison](#comparison) · [Identity](#identity) · [Foundations](#foundations) · [Component guide](#component-guide) · [Workflows](#workflows) · [Evidence](#evidence) · [Handoff](#handoff)

## Comparison

Open the root, choose a workspace, then use its A/B/C selector on any screen. Enter a request, compare the proposal, apply it and review the draft. On mobile use the menu for supplementary surfaces. Ctrl or Command + K opens destinations. Reload resets the draft. Each route is also addressable as a fragment, for example `#B/Editor`.

|Review layout|Dashboard|Conversation|Editor|Library|Templates|Release|Mobile|Dark|
|---|---|---|---|---|---|---|---|---|
|A Precision Studio|[Home](AHome.jpg)|[Assistant](AAssistant.jpg)|[Edit](AEditor.jpg)|[Work](AArtwork.jpg)|[Themes](ATemplates.jpg)|[Review](AReview.jpg)|[Phone](AMobile.jpg)|[Night](ADark.jpg)|
|B Intelligent Canvas|[Home](BHome.jpg)|[Assistant](BAssistant.jpg)|[Edit](BEditor.jpg)|[Work](BArtwork.jpg)|[Themes](BTemplates.jpg)|[Review](BReview.jpg)|[Phone](BMobile.jpg)|[Night](BDark.jpg)|
|C Creative Desktop|[Home](CHome.jpg)|[Assistant](CAssistant.jpg)|[Edit](CEditor.jpg)|[Work](CArtwork.jpg)|[Themes](CTemplates.jpg)|[Review](CReview.jpg)|[Phone](CMobile.jpg)|[Night](CDark.jpg)|

|Criterion|A|B|C|
|---|---|---|---|
|First-time orientation|Named rail and welcome notes|Visible actions above the proof|Icon rail needs learning|
|Conversation|Available below the document|Sticky entry, conversational split and preview first on mobile|Physical input deck|
|Artwork|Notes reduce available width|Large quiet field|Instrument frame adds contrast and weight|
|Precision|Fastest visual route to tools by inspection|Temporary inspector after selection|Cover controls always visible at home|
|Small screens|Loses notes|Most direct path to the image|Deck occupies a second row|
|Maintenance and access|Familiar navigation|Shared primitives with few overrides|More contrast and dimensional states to maintain|

These are design judgments. No usability participants or task-time comparisons were involved.

## Identity

Use **Sedani** as a temporary signature. The symbol uses two offset cuts from a sheet, with a diagonal negative space that recalls an S. Keep one quarter of the mark’s width clear. Use the standalone square at small sizes. Revisit silhouette and naming with the team before commercial clearance. No trademark claim.

- Personality is an attentive studio assistant. Describe the action, location, number of uses and next decision in everyday language. “Home cover only. Your original stays in Artwork.” Reserve “published” for a receipt. Use “Try again” with a reason and an unchanged-state explanation after failure.
- Use generous neutral margins, a single saturated action, finely spaced metadata and unfiltered art. Ivory and ink belong to the example artist page. Pine and lime belong to the tool. The dark treatment reduces glare with charcoal layers, pale captions and lighter signals.
- Newsreader introduces work. Inter carries decisions, input and navigation. IBM Plex Mono is limited to short identifiers. Use sentence case for commands. A 1.5 body line height and short labels keep the command readable.
- Lucide line icons pair with words when space permits. A mark, contact sheet or annotated example replaces decorative illustration. Keep framing and object motion out of routine editing.
- Preserve ratios with contain by default. Show a crop only after an explicit fit choice. Proof images may have encoding differences. Inspect the original file before judging color. The sample collection includes light and dark studies, colorful geometry, landscapes and a monochrome photographic reference in Identity. No calibrated color assessment.

## Foundations

Source of truth is packages/tokens/system.json. Build transforms primitive values, semantic light/dark pairs and component aliases into packages/tokens/theme.css. Example path is pine → brand → primary. Runtime changes only the application root. The document model carries a separate ink, paper, typeface and layout. Some experimental layout measurements, media queries and direction-specific materials remain literal CSS. Do not ship those overrides as three independent skins.

|Family|Contract|
|---|---|
|Primitives|White to near black n0–n9, pine #124D3C and lime #D9FF79. Space 4, 8, 12, 16, 20, 24, 32, 48, 64 px. Radii 6, 12, 24 px. Stroke 1 px and focus 3 px.|
|Semantics|Background, panel, raised surface, edge, text, supporting text, selection, focus, success, warning, error, info, directional shadow. Pair text with all state colors.|
|Component|Primary, secondary, disabled, draft, live, pending, offline, restricted, command width 660 px, icon 18 px with 24 px option, touch target 44 px goal, overlay and toast levels.|
|Type|Display 44–120, heading 30–56, section 22, body and messages 15, supporting 13, labels and metadata 12, captions 11 px. Larger editor titles use their own scale.|
|Composition|12-column planning grid. Actual layouts use intrinsic grid cells, split panes and flex. Max workspace 1560 px. Fluid margins and 24 px gutters. At 1150 labels condense, 990 moves navigation down and stacks panes, 640 reduces peripheral controls. Maintain independent scroll access to every decision.|

## Component guide

Open Library for live examples. Native elements carry keyboard and form semantics. The small ES module catalog avoids a second application runtime. A separate workshop such as Storybook becomes useful when many contributors require isolated stories, visual diffs and fixture controls. This build keeps named exports and a selected SVG subset. It does not demonstrate production tree shaking or native components.

|Surface|Implementation and state contract|
|---|---|
|Actions|btn(action,label,icon,variant,compact) and icon(action,label,glyph,variant) emit named buttons. data-act routes to one dispatcher. Use solid for commitment, danger for removal and active for selection. Test split actions, toggle, menu, pressed movement, disabled and busy examples.|
|Inputs|field(label,control) wraps native controls. select(key,choices,current,label) dispatches via data-key. Inputs includes search, text, textarea, datalist, multi-select, radio, check, switch, range, color, number, date, files, readonly, disabled and required error examples. Drop uses the native picker as an alternative.|
|Navigation|Use the route menu, rail collapse, bottom bar, breadcrumbs, back, chooser, library sections, contextual actions and page counter. Palette is a destination chooser. Section buttons do not implement a full ARIA tabs pattern.|
|Feedback|Use native modal and Escape, drawer, native title hints, popover, notification sample, live status, progress, skeleton and explicit empty, error, retry and offline specimens. A toast must never be the only record of release.|
|Data|row and grid arrange controls, card(title,body) groups related information, tag(text,state) adds status text. Avatar substitute is a studio mark. Table sort, activity, chart values, filters and contact sheets use synthetic data.|
|Composition|The shared primitives accept trusted HTML fragments in layout helpers. Escape user text. Use typed view models and reviewed output handling before production. The lab uses a single in-memory dispatcher and HTML replacement. Separate feature controllers and preserve focus across updates before scaling.|

Most examples are interactive. Some demonstrate a single state or native control only. No exhaustive component-by-state conformance claim. Use native hover, focus and pressed behavior where meaningful. A disabled control should retain an accessible reason. An empty result should provide a route back. A pending task needs a cancel or safe retry path. Success must identify the changed scope.

### Interaction timing

Use 120 ms for presses and changes of emphasis, 220 ms eased entry for dialogs, artwork inspection, drawer changes, comparison and width shifts. A drag highlights its target with a static alternative. Upload uses native progress, voice is a recording rehearsal, and a 480 ms scripted task simulates streaming text. Receipt, interruption, error and rejection use explicit status rather than decorative animation. Page navigation is immediate. Reduced motion suppresses transitions and animation. Optional lift, spotlight and reveal previews have intensity, mobile suppression and reset. No 3D runtime in the workspace.

## Workflows

1. **Conversation.** Enter “Make the background darker” at Home. Compare, try an alternative, reject or apply. Switch to manual editing and return. Open a work to change context or choose a page, gallery or collection from the selector. Try an unknown request, attach several samples, rehearse voice, interrupt, retry, cancel, undo and redo. The large dialog shows a transcript and command entry. Browser-local preference text is illustrative and never sent to a model. Context labels and example commands cover bounded mappings only. No natural-language inference or general scope understanding.
2. **Editor.** Choose Title, Cover or Gallery on Home. Edit alignment, cover size, crop X/Y, fit and replacement. Gallery items exchange via drag or cyclic forward movement. Select preview width and zoom. Global font, paper, ink, gap and type lock remain separate from cover changes. About and Contact are page specimens. The section chooser appends a heading sample. History is session-only. No free-form page construction or persistent save.
3. **Artwork.** Choose either collection, switch list/grid, inspect the work and open its original. Editing its name represents a shared change. Use on Home replaces only that placement. Shared replacement identifies draft usages and proposes another media reference without deleting the original. Sample version inspection is limited to current versus original. Rights labels are illustrative. Batch intake checks file type and name/size collisions locally. It never stores file bytes. It cannot validate file integrity, quotas or actual duplicates.
4. **Template discovery.** Search and combine profession, layout, category, color, favorites and recent filters. Compare two formats, change viewport, cancel or apply, then undo. The 12 templates preserve Quiet Wall, Folio No. 1, Afterlight, Cut & Sew, Sequence, Storyboard, Type Specimen, Plan & Section, Plinth, Pixel Field, Loop Study and Room Guide. The earlier standalone renderers remain intact. Here the artist appears in abbreviated homepage compositions. Dark styles retain custom palette settings underneath. Static and optional motion labels indicate expected behavior, not performance scores. All 17 Working Objects remain archived separately. No industrial object is promoted to a launch requirement.
5. **Release.** Review shows the full draft against simulated live content plus a field-level alternative. Confirm the reviewed version within two minutes. Session undo changes only the draft. A future implementation needs stable human-readable summaries of large diffs and authoritative server enforcement.
6. **Remote.** Open WhatsApp → verify the sample phone → Send painting → Correct cover → Apply to draft → Review release → “Yes, publish”. The extra apply step distinguishes private changes from publication. Check receipt, repeat, expire, unlink or revoke from Account. Simulations bind a current revision, draft snapshot, owner role, active pairing and channel. Screen navigation cancels review. This single-tab demo cannot establish identity or prevent distributed replay.
7. **Connections.** Grant only the published title for 60 seconds. Read it, revoke, then repeat. Internal operations can run directly with optional MCP context. External writes and proposal submission are unavailable. Third-party folder selection uses samples. No external assistant, messaging provider or authentication connection.
8. **Insights.** Artist values compare visits, views, engagement, inquiries, loading, storage, source, device and collection activity. Operations is a separate, static staff specimen with service health, errors, failed jobs, publication, messages, integrations, storage, latency, support, account restrictions, audit, limits and alerts. It grants no staff actions. In production a distinct staff entry and independent authorization must prevent artist access to operational data.

## Evidence

Local Linux Chromium 158.0.8127.0 with touch emulation and reduced motion. Run npm ci, npm run build and npm test under Node 24. Recorded samples in docs/results.json. Tests start a loopback server. Use CAPTURE=1 to regenerate images and measurements.

|Check|Observed outcome|Interpretation|
|---|---|---|
|Layout|157 checks without document overflow|108 from three directions × six core views × 320, 390, 768, 1024, 1440 and 1920 px. Another 42 cover seven B destinations. Seven library sections tested at 320. Does not rule out local clipping.|
|Accessibility|30 axe scans without reported violations in selected rules after correction|Home in all directions and twelve additional B screens, both light and dark at 1440. First run flagged two muted C labels. Darkened supporting text in the warm light shell.|
|Functional|10 grouped browser paths completed|Theme persistence and portfolio independence, keyboard editing with lock, comparison and Escape, remote approvals, reader denial, viewer denial, retry, revision and device revocation, intake metadata and landscape keyboard navigation.|
|Rotation and text|844 × 390 emulation with 144-character title had no document overflow|No physical keyboard, device or operating-system rotation behavior established.|

|Home|Earlier MB|Revised MB|Revised elapsed ms|
|---|---:|---:|---:|
|A|2.913|1.201|93.2|
|B|2.563|1.158|93.5|
|C|2.563|1.189|96.4|

One 1440 × 960 reload per direction in a shared browser session. Sum of decoded response body sizes, including HTML, before user interaction. Time from navigation until test inspection after fonts and visible images decode. Includes automation overhead, excludes remote network and field latency. Full-size strip images became 520 px maximum WebP proofs while the lead photograph and original inspection retain JPEGs. B saved about 55% of this measured byte total. These times are too close and too sparse to rank responsiveness. No general claim for large libraries, slow networks or device GPUs.

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Checked selected axe tags wcag2a, wcag2aa, wcag21aa, wcag22aa and discrete interactions. Text alternatives, native labels, focus rings, form errors, Escape, revision summaries and non-drag controls are present. Verify screen reader order, 200–400% zoom, focus return after rerenders, dialog announcements, accessible names in context, user-chosen color pairs, target spacing, motion and mobile keyboard occlusion with actual users. Automated findings do not certify compliance. Firefox, Safari, native apps, offline persistence, large inventories and throttled operation remain open.

## Handoff

Adopt one shell only after review. Use shared spacing, semantic state and action language across painters, illustrators, photography, fashion, graphic, digital, sculptural, architectural, interior, animation, motion and rendered 3D portfolios. Preserve future specialized tools without changing scope. Keep marketing independently replaceable and isolate artist output from application styles. The lab has no production runtime, provider or release service. Full workflow design and template usability remain later decisions.
