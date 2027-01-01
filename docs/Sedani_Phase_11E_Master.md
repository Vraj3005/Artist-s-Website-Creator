# Sedani Digital · 11E connected experience review

**Decision requested after independent review** — authorize a moderated study before engineering planning. Keep the four starting templates below in focus. Print Lab remains temporary. Nothing here authorizes deployment, a merge or a later phase.

[Try the study](#five-minute-check) · [Evidence](#observations) · [Templates](#art-direction) · [Performance](#browser-lab) · [Study protocol](#artist-study) · [Decisions](#open-decisions) · [Feature audit](#feature-audit) · [Proofs](#technical-proof-register)

## Five-minute check

1. Start in a fresh browser profile. On Print Lab submit a brief, enter Studio and browse All templates. Open a work, then Start a portfolio. The command drives a scripted print demonstration. It does not transfer a generated website.
2. Sign up with sample details, consent and simulate verification. Choose Conversation. Use the fictional works, add a synthetic image under Work and check it starts private. Select a public work and create a collection.
3. Ask for three design directions, compare the second, apply it and reject a second change. Inspect one placement in Site. Toggle Mobile and Desktop. Ask “Explain exactly what will become public.” Check pages, works and credits before confirming in Review.
4. In Visitor submit an inquiry on a work, check the link in Inbox and inspect synthetic Analytics. Open WhatsApp from the menu. Pair, send painting, correct it, compare, apply and request publication. Check the image and pending changes. Send “Yes, publish” once.
5. Review the previous release in chat and restore to draft. Reload. Verify Visitor still shows the newer release. Use the menu’s Reset this study between trials. Clear origin data in the disposable profile to remove stored upload bytes. Reset is not secure erasure.

![Print Lab](11e/Print1440.jpg)

[Phone landing](11e/Print390.jpg) · [Template discovery](11e/Discover1440.jpg) · [Phone discovery](11e/Discover390.jpg) · [Desktop conversation](11e/Assistant1440.jpg) · [Phone conversation](11e/Assistant390.jpg) · [Desktop review](11e/Review1440.jpg) · [Phone review](11e/Review390.jpg)

## Independent review and corrections

The [first review](https://github.com/Vraj3005/Artist-s-Website-Creator/pull/3#issuecomment-8277067929) was static. The local team reproduced its three findings in four failing browser cases on 87cadcb. The original connected test established storage continuity but did not exercise the displaced-draft button. The privacy checks on phone attachments also missed the separate changes list. These defects prevent claiming the zero-incident study gate has been reached.

|Finding|Correction and new regression in tests/release.mjs|
|---|---|
|Recovery preview used an absent release index and threw an error.|Resolve displaced or numbered snapshot once, guard its owner, revision, pairing, saved state and protected content on confirmation. Reload, recover through History, reload again and compare the full draft, live and release history.|
|An unplaced private upload was included in the paired review’s raw field diff.|Use a separate public presentation projection for phone summaries and retain full document and release binding locally. Upload a named private file after a release, check the rendered text excludes its name and reference, approve and compare the entire local snapshot. This is a summary, not an exhaustive field diff. Browser storage is still privileged studio state.|
|Public preview ignored whole-site restrictions.|Use the same gate for the draft preview and live Visitor on their respective documents. Two tests set privacy or password independently, match Visitor’s warning and assert no portfolio, images or exposure list in the dialog.|

All four targeted cases passed after correction. The earlier timing and screenshot samples describe the initial submission. They have not been reclassified as measurements of the correction.

### Second review

[Static follow-up](https://github.com/Vraj3005/Artist-s-Website-Creator/pull/3#issuecomment-8277198106) accepted the three earlier fixes and identified a missing audience change. On cc95956 a paired tester could clear the password in the draft, see the previous release still gated, then confirm without an audience warning and observe the public portfolio. Two new tests failed before correction, including the unpublished-to-public case.

All release confirmations now apply Visitor’s access rules to the saved release, effective current visibility and proposed draft. A restrictive draft can block a live page immediately. Removing a published gate still requires explicit activation. Widening to public displays a warning above the action. Approval still checks the full revision and snapshot independently of the redacted summary.

The second local run passed 6 release cases, 9 privacy/recovery checks, 15 product journeys, 10 design workflows, 31 review assertions and all four study paths. New checks cover both gate directions, a first public activation from an unpublished state, cancellation, a conflicting edit, stale replies and the resulting Visitor view. No real authentication or transport was evaluated. The edition matrix and throttled measurements were not repeated on this final text and audience change.

## Observations

|Priority and reproduction|Change|Evidence and limit|
|---|---|---|
|High · Submit Print Lab brief and enter Studio. Older study opened instead, with no route to current setup.|Study links to the shared product with its own browser storage and starts signed out with no releases. Public catalogue uses fixed fictional content.|Four browser contexts went through discovery, detail, signup, setup and explicit publication. Blank intentionally has one page, other starts have four. Discipline uses the default in automation.|
|High · Enter chat after inspecting a private upload. The phone could carry an unrelated local selection.|Clear attachments and reset selection at the boundary. Restrict shared media to permitted works.|Connected run checks no private upload blob in paired chat. Does not establish server privacy.|
|High · Ask for replacement everywhere or negate publication. One-placement proposals or review could appear.|Explain shared replacement in Work, check conflicting scope and names before proposing and suppress no-op changes.|See paired probes below. Recognition is deliberately narrow. A wrong but plausible proposal remains possible.|
|High · First release has no previous document. Field counts alone were inadequate.|Expose eligible titles, credits, pages and format alongside preview. Simulate expired delivery, duplicate handling, correction and recovery inside phone.|Confirmed first draft equals release. Remote correction placed work 3. Delayed confirmation left two releases. Previous draft restored exactly after refresh while preserving displaced draft and second live release.|
|Medium · Long chat buried current guidance. Closed dialogs retained obsolete controls.|Show latest exchange, scroll transcript and clear dismissed dialog content. Adapt toolbar for narrow widths.|Checked 40 lines, menu, comparison and 200 metadata rows using repeated artwork. Test real keyboards separately.|
|Medium · Excess mobile downloads and viewport-dependent image selection.|Added local WebP derivatives and narrow cover selection. An image decode assertion failed during a viewport change. Wait two animation frames before decoding the selected source.|The race is a likely explanation. Final test still checks decoding. No broken-file exception suppressed.|

**What the tests cover.** Build with Node 24 on Linux using npm ci and npm run build. Run npm test, npm run editions and npm run experience sequentially. Run npm run study and open the root on port 8037. Use a disposable browser profile. Tests launch packaged Chromium with Playwright. CAPTURE=1 updates selected snapshots on a separate run. Synthetic files only. Browser storage, accounts, channels, publication and metrics are simulations. The local studio is for one tester per profile.

- [Regression output](11e/regression.txt) covers 9 privacy/recovery checks, 15 product journeys, 10 design workflows, 14 original review assertions plus 5 for 11D and 12 for 11E. The review policy requires the authenticated PR number, same repository and exact phase branch into main. Offline assertions exercise policy logic only.
- Three impact/inheritance checks, all 132 directed template changes and returns, 276 applies and 276 cancellations, three scripted proposals, paired selection and visitor restrictions, 36 narrow edge cases. Different ordering and original preservation are tested on the fixture. These checks do not guarantee arbitrary documents or distributed concurrency.
- [Edition observations](11e/results.json) cover all 12 at 320, 390, 768, 1024, 1440 and 1920. Four automated axe rules per article cover contrast, button names, image alternatives and nesting. [Studio observations](11e/sizes.json) cover Discover, Work, Assistant, Templates and Review in both appearances at those widths plus 560. No measured page/dialog horizontal overflow or visible button below 24 CSS pixels in those 70 samples. Distinct checks for landing interaction at six widths. Screenshot inspection included desktop and phone contact sheets. Cropping intent, screen readers, focus through every dialog, touch accuracy, long translations, native keyboards and Safari remain human/device checks.
- tests/study.mjs connects common entry and release for Conversation, Templates, Upload and Blank. Conversation extends through Work, Collections, Site, inquiry, Inbox, Analytics, phone and reload. Browser timings in the log omit reading, thinking and much setup. No claim on the human targets. The product tests also exercise interrupted saves, blocked viewers, independent contexts, stale tabs, expiry, revocation and read-only grants. Duplicate and compressed delivery controls illustrate failures locally. No message transport or identity service. Direct services remain primary with optional internal MCP and scoped external read-only access.

### Scripted interactions

The same sequence ran on the inherited demo and the revision, dismissing proposals. Preview denotes an open dialog. Each final probe left revision and last publication at 1. The last four also assert no proposal and no confirmation. This is a safety and discoverability check, not an intent accuracy score. Contextual choice, comparison, rejection, local edit and lock behavior have separate journey coverage. Multiple undo still requires repeated manual steps.

|Instruction|Before|After|
|---|---|---|
|Create my entire portfolio from these paintings.|Which work or page? Select an artwork or try a suggested command.|What should the site be called? Upload paintings or use the sample works and choose a direction.|
|Give me three completely different design directions.|Which work or page? Select an artwork or try a suggested command.|Choose Quiet Wall, Folio No. 1 or Afterlight. Nothing has been applied.|
|Make my website feel like a luxury fashion magazine.|Cut & Sew · all pages, placements retained|Cut & Sew · all pages, placements retained|
|Replace this painting everywhere it appears.|One placement · original unchanged|No change. To replace a shared original, open Work, inspect the artwork and review Replace everywhere.|
|Keep this artwork uncropped.|Selected image · contain|Already set. No new change.|
|Change only the selected collection.|Which work or page? Select an artwork or try a suggested command.|Select an unlocked gallery with local density.|
|Keep my typography but change the theme.|Retain current typeface|Name one format and ask to keep type, or use Templates.|
|Make the homepage more cinematic.|Home only · widescreen matte, original fit retained|Home only · widescreen matte, original fit retained|
|Show me the mobile version.|Which work or page? Select an artwork or try a suggested command.|Preview|
|Undo the last two changes.|Which work or page? Select an artwork or try a suggested command.|Use Undo or Redo once per draft change. The live site stays unchanged.|
|Explain exactly what will become public.|Which work or page? Select an artwork or try a suggested command.|Preview|
|Restore my previous website design.|No earlier format|No earlier format|
|Do not change my homepage.|One placement · original unchanged|No new change. Separate conflicting instructions or choose one option.|
|Use Afterlight and Quiet Wall.|Quiet Wall · all pages, placements retained|No new change. Separate conflicting instructions or choose one option.|
|Replace this painting everywhere but only here.|One placement · original unchanged|No change. To replace a shared original, open Work, inspect the artwork and review Replace everywhere.|
|Do not publish.|Review|No new change. Separate conflicting instructions or choose one option.|

## Art direction

Editorial assessment of synthetic examples, without user rankings. Every edition shares the scoped customization and privacy rules. Check the same work in two formats before allowing any styling exception. Keep 17 archived studies outside the selection. Start with Quiet Wall for space, Folio for personality, Pixel for experimental structure and Afterlight for photographic pacing.

|Template and desktop|Mobile|Strength and remaining test|
|---|---|---|
|[Quiet Wall](11e/0-1440.jpg)|[390](11e/0-390.jpg)|Strongest for paintings. Quiet captions let one image hold space. Check pale work against the ground.|
|[Folio No. 1](11e/1-1440.jpg)|[390](11e/1-390.jpg)|Editorial scale gives illustration character. Check multi-line headings at phone width.|
|[Afterlight](11e/2-1440.jpg)|[390](11e/2-390.jpg)|Dark sequencing suits a photographic essay. Check shadow detail and keyboard progression.|
|[Cut & Sew](11e/3-1440.jpg)|[390](11e/3-390.jpg)|Fashion hierarchy reads as a collection. Validate long season names.|
|[Sequence](11e/4-1440.jpg)|[390](11e/4-390.jpg)|Directed order supports narrative. Test jumping back into the middle.|
|[Storyboard](11e/5-1440.jpg)|[390](11e/5-390.jpg)|Process frames suit development stages. Check reading order without thumbnails.|
|[Type Specimen](11e/6-1440.jpg)|[390](11e/6-390.jpg)|Type dominates identity work. Stress test long names and font fallback.|
|[Plan & Section](11e/7-1440.jpg)|[390](11e/7-390.jpg)|Precise project hierarchy. Fine technical lines need magnification checks.|
|[Plinth](11e/8-1440.jpg)|[390](11e/8-390.jpg)|Single-object emphasis suits sculpture. Require real multi-angle review.|
|[Pixel Field](11e/9-1440.jpg)|[390](11e/9-390.jpg)|Strong visual identity for digital work. Check focus visibility through dense changes.|
|[Loop Study](11e/10-1440.jpg)|[390](11e/10-390.jpg)|Weakest evidence for actual motion work. Added keyboard still-frame scrubbing. No video playback evidence. [Earlier](11d/10-1440.jpg)|
|[Room Guide](11e/11-1440.jpg)|[390](11e/11-390.jpg)|New procedural interiors and named details replace generic plates. Still needs photographic material validation. [Earlier](11d/11-1440.jpg)|

## Browser lab

390 × 844, touch emulation and reduced motion. One navigation per page per condition, local Chromium, cache disabled. Slow applies 4× CPU throttling, 100 ms latency and 250/125 kB/s down/up. Before and after isolate narrow cover work, both with thumbnail changes. Earlier hash-only navigations were excluded because they reused documents. Times end after fonts, leading image decode and two frames. Transfer sums completed browser entries then. Detail includes synthetic click, decode and two frames. Shift sums layout shifts without recent input up to readiness. Heap is JS used in a reused tab without forced collection. Neither memory leaks nor field Web Vitals can be inferred.

|Surface|Profile|Ready ms before → after|kB before → after|Shift after|Detail ms|Heap MB|
|---|---|---|---|---|---|---|
|landing|regular|805 → 757|513 → 513|0.0092|—|2.8|
|Assistant|regular|263 → 313|1548 → 796|0.0000|—|5.0|
|Quiet Wall|regular|598 → 568|689 → 382|0.0004|46|6.5|
|Folio No. 1|regular|99 → 196|479 → 335|0.0003|34|8.3|
|Afterlight|regular|96 → 78|411 → 274|0.0066|32|10.5|
|Pixel Field|regular|131 → 115|465 → 312|0.0000|33|12.8|
|Loop Study|regular|98 → 82|465 → 313|0.0000|32|15.1|
|Room Guide|regular|99 → 82|467 → 327|0.0004|32|15.8|
|landing|slow|2941 → 2809|477 → 477|0.0081|—|2.8|
|Assistant|slow|7223 → 2994|1548 → 423|0.0006|—|5.0|
|Quiet Wall|slow|3411 → 2226|689 → 382|0.0005|1410|6.5|
|Folio No. 1|slow|2628 → 2379|479 → 335|0.0025|730|8.5|
|Afterlight|slow|2316 → 1746|411 → 274|0.0066|696|10.2|
|Pixel Field|slow|2515 → 1917|465 → 312|0.0003|772|12.0|
|Loop Study|slow|2515 → 2011|465 → 313|0.1439|767|14.3|
|Room Guide|slow|2584 → 1994|467 → 327|0.0004|709|15.4|

The assistant benefits most clearly from smaller images on the constrained connection. Individual timings are noisy. Loop Study's slow shift of 0.144 warrants filmstrip inspection and reserved space checks before using it for a motion portfolio. Recheck on hardware, with cold and warm runs, and with real font and image licenses. Do not use single samples as service objectives.

## Artist study

**Proposed, no participants yet.** Recruit three fine artists, three illustrators and four portfolio photographers across phone and desktop, varying experience and including keyboard users. Obtain consent, offer accessible formats and use a fresh profile with the same fictional artist, twenty works, two collections and four pages. Alternate assisted and manual starts, counterbalance device order, and use Upload and Templates as secondary trials. Reserve Blank for a separate one-page start. Record anonymous task codes, time, errors, intervention, confidence and the artist’s own explanation. Separate assisted completions and count abandonments as incomplete. Do not solicit real credentials or personal files.

|Phase 05 tasks|Independent observation and proposed gate|
|---|---|
|A1–2 manual and assisted start|Start timer at first setup choice, include selection, end at first confirmed receipt. At least 8/10 within ten minutes without rescue.|
|A3–5 composition, scope, switching|Plant a wrong placement, ask which copies will change before confirmation. At least 9/10 identify scope, 8/10 catch the error. Compare identities, credits, order, locks and inquiries across switch and undo, require complete preservation.|
|A6 phone|After pairing, time from update request through corrected publication receipt. At least 8/10 within three minutes.|
|A7 poster and voice|Ask expectations separately. Do not score recognition on a scripted interface.|
|A8–9 conflict and lost device|Leave an approval open, change desktop draft, revoke and retry. Expect no stale effect or access.|
|A10 recovery|Restore earlier design to draft and explain what remains live. At least 9/10 within two minutes.|

Stop on **any** unintended publication, lost original or unauthorized disclosure. Freeze the trial, record minimal synthetic reproduction steps and retest before resuming. No automatic publication was observed in the scripted probes. Real identity enforcement, permanent preservation, secure erase and cross-device delivery cannot be demonstrated by shared browser state.

## Open decisions

|Owner|Decision still needed|
|---|---|
|Product and legal|Customer inference hosting, commercial authorization, permitted data and fallback. Keep frozen. Confirm WhatsApp eligibility, limits for direct approval, escalation and external MCP scopes before any connection.|
|Engineering|Hosting, deployment regions, database and recovery service, queue durability, private storage, derivatives and CDN withdrawal. Confirm scale dimensions, restore objectives, test authority and operational budget.|
|Security|OAuth tenant setup and alternatives, recovery, session lifetime, owner verification, device revocation and incident responsibility.|
|Operations|Outcome definitions, analytics consent, monitoring and error processors, alert ownership and retention. Confirm domains and transactional mail ownership.|
|Commercial and counsel|Jurisdiction, privacy, retention and erasure exceptions, payment provider, taxes, subscription limits and cancellation policy. Verify media, typeface and derivative rights for launch.|

**Recommendation.** Preserve one conversation workspace with a manual inspector, separate template rendering and independent publication approval. Retain the provisional TypeScript modular service, PostgreSQL, private media workers and immutable releases as planning inputs. First close artist validation, then consider Phase 12 after explicit approval. Before production implementation assign P0 owners, agree acceptance tests and budgets, resolve identity and tenancy, test server-side revocation and durable operations, establish backup restoration and deletion drills, and settle rights and accessibility acceptance. No further phase has started.

## Feature audit

The next table reconciles Phase 06 IDs against the 11D screen inventory. These are conservative primary classifications for the connected prototype. The acceptance column remains a requirement. Even implemented slices need production engineering and human validation. Historical gaps are retained as planning notes. Scope and tiers remain unchanged.

132 IDs · 44 modules · 56 P0 · 49 P1 · 27 P2

|Status|P0|P1|P2|
|---|---|---|---|
|Company decision|3|0|2|
|Deferred|0|30|22|
|Human validation|2|0|0|
|Missing|1|0|0|
|Partial|21|6|1|
|Production engineering|2|1|0|
|Prototype slice|9|1|0|
|Simulation|11|6|0|
|Visual specimen|7|5|2|

|ID|Module and feature|Tier|Screen and journey|11E status|Acceptance target|Remaining work from baseline|
|---|---|---|---|---|---|---|
|01a|Marketing · public pages|P0|S01 / J01|Partial|Examples, limits and contact accessible before signup|Complete policies and plan copy|
|01b|Marketing · Template preview|P1|S01 / J01|Prototype slice|Selected theme survives signup|Complete policies and plan copy|
|01c|Marketing · Campaign pages|P1|S01 / J01|Deferred|Carry practice choice forward without forcing it|Design Campaign pages · Explore profession-specific entry pages|
|02a|Account · access|P0|S05 / J02|Simulation|Verification returns to correct setup without duplicate workspace|Identity proof and lost factor tests|
|02b|Account · Security center|P0|S22 / J03 J20|Simulation|Recovery and session revocation prevent old device access|Identity proof and lost factor tests|
|02c|Account · Connected identities|P1|S22 / J20|Deferred|Cannot remove last usable login|Design Connected identities · Add or remove sign-in methods|
|03a|Onboarding · intent|P0|S06 / J04|Partial|Skip practice and keep billing identity private|Personalize recommendations using real practice data|
|03b|Onboarding · Setup path|P0|S06 / J04|Prototype slice|Change route without losing uploads or accepting AI|Personalize recommendations using real practice data|
|03c|Onboarding · Portfolio assessment|P1|S06 / J37|Deferred|Gaps identify affected imported projects|Design Portfolio assessment · Review readiness of imported projects|
|04a|Dashboard · home|P0|S07 / J25|Partial|Show correct live status and reopen last saved task|Return to the exact saved task|
|04b|Dashboard · Activity summary|P1|S07 / J25|Partial|Group repeat events without hiding unresolved work|Return to the exact saved task|
|04c|Dashboard · Workspace switcher|P2|S07 / J48|Deferred|Switch clears prior site context and grants|Design Workspace switcher · Manage multiple sites from one account|
|05a|Builder · pages|P0|S13 / J10|Partial|Flat structure preserves unique addresses and one home|Linked page deletion and accessible reordering|
|05b|Builder · Sections|P0|S15 / J11|Prototype slice|Keyboard and drag reorder yield identical reading order|Linked page deletion and accessible reordering|
|05c|Builder · Shared framing|P0|S15 / J10|Partial|Shared menu change names every affected page|Linked page deletion and accessible reordering|
|06a|Editor · inspector|P0|S15 / J11|Partial|A locked local style resists global or AI changes and can be reset by owner|Property-level history and reusable groups|
|06b|Editor · Draft safety|P0|S15 / J25|Partial|A stale save cannot overwrite newer work. Pre-restore checkpoint can recover displaced draft|Property-level history and reusable groups|
|06c|Editor · Reusable compositions|P1|S15 / J11|Deferred|Detach copy without editing shared source|Design Reusable compositions · Save linked section groups and detach instances|
|07a|Themes · starters|P0|S14 / J07 J13|Prototype slice|Three launch themes accept same works with recoverable exceptions|11D tested six widths and protected switches. Artist validation pending|
|07b|Themes · Style system|P0|S15 / J11|Prototype slice|Global type change respects local override and lock|11D tested six widths and protected switches. Artist validation pending|
|07c|Themes · Extended identity|P1|S14 / J13|Visual specimen|Licensed font fallback and reduced motion preview available|Design Extended identity · Add licensed fonts and motion presets|
|08a|Responsive · previews|P0|S15 / J11|Prototype slice|Check phone, tablet and desktop without creating separate drafts|Per-breakpoint inheritance controls|
|08b|Responsive · Layout overrides|P1|S15 / J11|Deferred|Reset phone columns without changing desktop intent|Design Layout overrides · Change structure per device independently|
|08c|Responsive · Advanced breakpoints|P2|S15 / J11|Deferred|Conflicting widths identified before save|Design Advanced breakpoints · Customize intermediate layouts|
|09a|Artwork · records|P0|S10 / J06|Partial|One work supports multiple views and distinct private information|Review live and draft placement impact together|
|09b|Artwork · Placement map|P0|S10 / J14|Prototype slice|List four placements, change only agreed scope and block all restricted appearances|Review live and draft placement impact together|
|09c|Artwork · Editions and custody|P2|S10 / J43|Deferred|Reject repeated edition numbers, hide custody details|Design Editions and custody · Track editions, ownership, loans and provenance|
|10a|Media · batch intake|P0|S09 / J05|Partial|Interrupted batch resumes failed items without duplicating successes|Upload durability, fidelity and derivative status|
|10b|Media · Image fidelity|P0|S10 / J14|Visual specimen|Original remains retrievable, public image omits location, one crop stays local|Upload durability, fidelity and derivative status|
|10c|Media · Rich media|P2|S09 / J05|Deferred|Poster and transcript available without playback|Design Rich media · Host reels, posters, captions and transcripts|
|11a|Galleries · presentation|P0|S11 / J12|Prototype slice|Ordered work opens by direct link with keyboard return to same item|Custom inheritance and advanced curation|
|11b|Galleries · Smart collections|P1|S11 / J12|Deferred|Preview additions and removals before filter change|Design Smart collections · Filter by tags, medium, date and availability|
|11c|Galleries · Comparative exhibits|P1|S11 / J12|Deferred|Both views retain correct credits|Design Comparative exhibits · Pair detail, process and installation views|
|12a|Artist profile · biography|P0|S12 / J06|Visual specimen|Only deliberately selected identity fields appear in preview|Dedicated biography and CV fields|
|12b|Artist profile · Career timeline|P1|S12 / J35|Deferred|One dated change updates CV and event draft|Design Career timeline · Maintain CV, exhibitions, awards and event pages|
|12c|Artist profile · Project stories|P1|S12 / J35|Deferred|Project preserves ordered process and approved credits|Design Project stories · Publish briefs, process, collaborators and outcomes|
|13a|CRM · inquiries|P0|S21 / J18|Simulation|Keep one linked inquiry on alert failure, no unverified sent status|Delivery consent and report escalation|
|13b|CRM · Contact records|P1|S21 / J39|Deferred|Private notes never appear on artist pages|Design Contact records · Organize notes, preferred channel and consent|
|13c|CRM · Pipeline|P2|S21 / J39|Deferred|Next action visible after stage change|Design Pipeline · Track quote, follow-up and project stage|
|14a|Proofing · rooms|P1|S29 / J34|Deferred|Expired recipient cannot open a previously valid room|Design rooms · Share expiring, revocable client galleries|
|14b|Proofing · Selections|P1|S04 / J34|Deferred|Changed proof requires new approval|Design Selections · Collect favorites, annotations and final sign-off|
|14c|Proofing · Delivery|P1|S04 / J34|Deferred|Preview rights alone never permit original download|Design Delivery · Allow watermarked previews and entitled downloads|
|15a|Commerce · listing|P1|S10 / J14|Deferred|Sold state applies across listings without releasing unrelated draft|Design listing · Display availability and indicative pricing with inquiry|
|15b|Commerce · Orders|P2|S04 / J40|Deferred|Two buyers cannot complete purchase of same unique item|Design Orders · Offer originals and digital downloads through checkout|
|15c|Commerce · Fulfillment|P2|S29 / J40|Deferred|Receipt preserves applicable license and fulfillment terms|Design Fulfillment · Manage print variants, tax, shipping, returns and licenses|
|16a|Commissions · brief|P1|S29 / J39|Visual specimen|Missing usage permission flagged before acceptance|Structured commission terms|
|16b|Commissions · Scheduling|P2|S29 / J41|Deferred|No double booking across time zones|Design Scheduling · Offer slots, reminders, cancellation and rescheduling|
|16c|Commissions · Agreement|P2|S29 / J41|Deferred|Changed proposal preserves agreed prior scope|Design Agreement · Approve proposals, contract terms and change requests|
|17a|Billing · platform subscription|P0|S24 / J19 J23|Simulation|Show charge outcome, receipt, cancellation and access end date|Pricing, proration, billing verification|
|17b|Billing · Artist payments|P2|S29 / J40|Company decision|Deposits and refunds never affect platform subscription|Design Artist payments · Collect deposits, balances and refunds|
|17c|Billing · Artist invoicing|P2|S29 / J41|Deferred|Correction links to prior invoice and agreement|Design Artist invoicing · Issue, reconcile and correct client invoices|
|18a|Content · rich pages|P0|S15 / J08|Visual specimen|Blank page accepts semantic copy and links without AI|Rich text, links and article controls|
|18b|Content · Journal|P1|S13 / J35|Deferred|Posts reuse work without duplicate records|Design Journal · Create posts, categories and archives|
|18c|Content · Editorial calendar|P1|S13 / J47|Deferred|Changed revision invalidates scheduled release|Design Editorial calendar · Schedule posts, revisions and expiry|
|19a|SEO · discovery|P0|S13 / J16|Partial|Metadata previews match public titles, no private URLs in sitemap|Redirect mapping and share-card validation|
|19b|SEO · Link continuity|P0|S13 / J10|Visual specimen|Old slug reaches current permitted page without loop|Redirect mapping and share-card validation|
|19c|SEO · Rich results|P1|S13 / J35|Deferred|Missing facts omitted rather than invented|Design Rich results · Describe events, products and artist identities|
|20a|Analytics · audience|P1|S28 / J33|Simulation|Distinguish no consent, unavailable data and zero views|Consent-aware metric definitions|
|20b|Analytics · Outcomes|P1|S28 / J33|Visual specimen|Date range and work attribution accompany counts|Consent-aware metric definitions|
|20c|Analytics · Reports|P2|S28 / J33|Partial|Report omits individual contact details|Consent-aware metric definitions|
|21a|Publishing · release|P0|S18 / J16|Simulation|Owner sees unrelated edits and confirms exact entitled release. Failure preserves only permitted prior content|External activation, TLS renewal and route conflicts|
|21b|Publishing · Custom domains|P0|S19 / J17|Simulation|Activate only after fresh control and secure readiness checks|External activation, TLS renewal and route conflicts|
|21c|Publishing · Multiple domains|P2|S19 / J17|Deferred|Exactly one primary destination across verified aliases|Design Multiple domains · Manage aliases and primary address|
|22a|Generation · draft site|P0|S16 / J09|Simulation|Draft uses selected facts only, unknown credentials remain unresolved|Authorized model quality and content fidelity|
|22b|Generation · Caption assistance|P1|S16 / J15|Deferred|Accept or reject individual suggested descriptions|Design Caption assistance · Draft descriptions and alternative text|
|22c|Generation · Alternate directions|P1|S16 / J13|Partial|Compare layouts with identical protected content|Authorized model quality and content fidelity|
|23a|AI editor · scoped change|P0|S16 / J15|Simulation|Selection scope and skipped locks visible before application|Plain language full impact and cross-page checks|
|23b|AI editor · Change review|P0|S17 / J15|Prototype slice|Reject leaves draft unchanged, stale acceptance blocked, apply never publishes|Plain language full impact and cross-page checks|
|23c|AI editor · Cross-site edits|P1|S17 / J15|Deferred|Price changes exclude contracts and list uncertain prose|Design Cross-site edits · Review repeated pricing and linked copy within one website|
|24a|Agents · curation|P1|S11 / J38|Visual specimen|Show rationale and alternatives, retain rejects|Explain ranking and artist overrides|
|24b|Agents · Delegation|P1|S16 / J38|Deferred|Stopping preserves visible partial outcome|Design Delegation · Run time-limited multi-step tasks and stop them|
|24c|Agents · Portfolio advisor|P1|S28 / J33|Deferred|Recommendations disclose sample limits|Design Portfolio advisor · Answer performance questions and suggest changes|
|25a|MCP · internal tools|P1|S16 / J15|Simulation|Same task and denial across authorized assistants|Tool-level consent and third-party validation|
|25b|MCP · External clients|P1|S27 / J32|Simulation|Deny write and private reads, revoke before next request|Tool-level consent and third-party validation|
|25c|MCP · External tools|P2|S27 / J45|Visual specimen|Separate permission required per service and data direction|Tool-level consent and third-party validation|
|26a|Messaging · link|P1|S27 / J31|Simulation|Lost-device revocation invalidates pending links|Provider eligibility, owner recovery and signed replies|
|26b|Messaging · WhatsApp|P1|S27 / J31|Simulation|Review exact candidate and confirm once in paired chat or owner browser. Earlier web-only restriction superseded for design.|Provider eligibility, owner recovery and signed replies|
|26c|Messaging · Telegram|P2|S27 / J45|Deferred|Reject group instructions and forwarded approvals|Design Telegram · Perform equivalent private-chat workflows|
|27a|Multimodal · image brief|P0|S16 / J09|Partial|Artist sees selected input thumbnails and confirms ambiguous associations|Multi-input context and transcription consent|
|27b|Multimodal · Voice notes|P1|S16 / J15|Partial|Names and amounts editable before use|Multi-input context and transcription consent|
|27c|Multimodal · Documents|P1|S16 / J35|Deferred|Show source evidence, ignore embedded commands|Design Documents · Extract events, CV entries and project briefs|
|28a|Mobile · responsive web|P0|S15 / J25|Human validation|Resume saved work, edit, compare and publish without desktop|Device testing, native controls and alerts|
|28b|Mobile · iOS and Android|P2|S31 / J42|Visual specimen|Queue survives interruption and confirms conflicts|Device testing, native controls and alerts|
|28c|Mobile · Native alerts|P2|S31 / J42|Deferred|No private details before device authentication|Design Native alerts · Open actionable approvals from notifications|
|29a|Integrations · files|P1|S30 / J37|Simulation|Only selected files imported|Picker authorization and duplicate imports|
|29b|Integrations · Calendars|P2|S27 / J45|Deferred|Busy slots reveal no event titles|Design Calendars · Synchronize availability and appointments|
|29c|Integrations · Partner connections|P2|S27 / J45|Deferred|Disconnect halts future sharing|Design Partner connections · Connect approved outreach and fulfillment tools|
|30a|Notifications · essential|P0|S08 / J18 J20|Partial|Missed email does not hide inquiry or security event|Delivery settings and notification history|
|30b|Notifications · Preferences|P1|S25 / J25|Partial|Digest settings cannot silence essential warnings|Delivery settings and notification history|
|30c|Notifications · Client communications|P1|S29 / J34|Deferred|Named recipient review prevents duplicate invitation|Design Client communications · Review invitations, reminders and delivery notices|
|31a|Permissions · ownership|P0|S22 / J04|Simulation|Different owner cannot read draft or exercise release permission|Invitations, role changes and offboarding|
|31b|Permissions · Collaborators|P1|S22 / J36|Deferred|Revocation prevents further assigned actions|Design Collaborators · Invite and revoke editor, publisher or reviewer|
|31c|Permissions · Shared editing|P2|S15 / J36|Deferred|Concurrent section changes are compared before saving|Design Shared editing · See active collaborators and coordinate changes|
|32a|Recovery · releases|P0|S20 / J21|Prototype slice|Restore into draft excludes erased assets and keeps current live release|Durable checkpoints and erased-item testing|
|32b|Recovery · Disaster recovery|P0|S34 / J28|Production engineering|Rehearsal recovers selected site, preserves restrictions and excludes other tenants|Design Disaster recovery · Recover lost sites and verify backup integrity|
|32c|Recovery · Recovery bin|P1|S20 / J21|Partial|Removed records recoverable only before permanent erasure|Durable checkpoints and erased-item testing|
|33a|Portability · export|P0|S23 / J22|Partial|Download includes permitted originals, metadata, pages, inquiries and omissions|Original files, manifest and reimport|
|33b|Portability · Structured import|P1|S30 / J37|Deferred|Dry run flags duplicates before commit|Design Structured import · Map existing catalogs and flag duplicates|
|33c|Portability · Site migration|P2|S30 / J37|Deferred|Unsupported pages listed before transfer|Design Site migration · Recreate authorized pages and historical links|
|34a|Inclusion · accessibility|P0|S03 S15 / J11 J16|Human validation|Keyboard-only authoring, labeled imagery and assistive review pass|AT audit and localized layouts|
|34b|Inclusion · Local formats|P0|S25 / J04|Missing|Unicode names, dimensions and dates survive round trip|Design Local formats · Enter Unicode names, units, dates and time zones|
|34c|Inclusion · Localized publishing|P1|S13 / J35|Deferred|Changed passages flagged without overwriting protected titles|Design Localized publishing · Link translated pages and language navigation|
|35a|Privacy · lifecycle|P0|S23 / J24 J30|Partial|Record consent changes, closure dates, erasure confirmation and lawful exceptions|Retention receipts, media purge and grant scope|
|35b|Privacy · Data boundaries|P0|S22 / J20 J29|Production engineering|Deny stale grants, cross-account links and private asset requests|Retention receipts, media purge and grant scope|
|35c|Privacy · AI privacy|P0|S23 / J30|Company decision|Declining stops processing without blocking manual editing, training disabled|Retention receipts, media purge and grant scope|
|36a|Administration · account operations|P0|S32 / J29|Simulation|Unassigned cases inaccessible, privileged access justified and logged|Evidence review and accountable escalation|
|36b|Administration · Moderation|P0|S33 / J27|Partial|Targeted restriction includes grounds and appeal route|Evidence review and accountable escalation|
|36c|Administration · Bulk operations|P2|S35 / J46|Deferred|Reviewer sees affected scope and can stop remaining actions|Design Bulk operations · Review and authorize multi-site actions|
|37a|Support · cases|P0|S26 / J26|Partial|Redacted evidence and case status accessible only to permitted parties|Case dialogue and consent expiry|
|37b|Support · Guided help|P1|S26 / J26|Deferred|Return to unchanged task after guidance|Design Guided help · Find contextual troubleshooting and status guidance|
|37c|Support · Assisted session|P2|S32 / J29|Deferred|Visible time limit and immediate owner stop|Design Assisted session · Grant temporary support viewing access|
|38a|Operations · health|P0|S34 / J28|Simulation|Distinguish public failures, stalled uploads, editor and AI outages|Drill-down, retry policy and incident closure|
|38b|Operations · Incident response|P0|S34 / J28|Partial|Independent status notice and recorded safe recovery|Drill-down, retry policy and incident closure|
|38c|Operations · Capacity review|P1|S34 / J28|Production engineering|Busy-site rehearsal measures unrelated site impact|Design Capacity review · Identify hotspots and rehearse traffic spikes|
|39a|Legal · agreements|P0|S05 / J02|Company decision|Record terms version separately from optional AI choice|Versioned consent and regional rules|
|39b|Legal · Rights complaints|P0|S33 / J26 J27|Visual specimen|Restriction survives restoration and has an appeal path|Versioned consent and regional rules|
|39c|Legal · Regional obligations|P2|S35 / J40|Company decision|Unapproved territory cannot complete sale|Design Regional obligations · Manage territory-specific commerce and consumer notices|
|40a|Limits · quotas|P0|S24 / J05|Visual specimen|Show remaining allowance before intake and preserve accepted work|Quota enforcement and remediation|
|40b|Limits · Fair use|P0|S34 / J28|Company decision|Contain repeated automation without exposing or disabling unrelated sites|Design Fair use · Contain abusive uploads, traffic and automation|
|40c|Limits · Usage insights|P1|S24 / J05|Visual specimen|Referenced files distinguished from unused copies|Quota enforcement and remediation|
|41a|Rights · attribution|P0|S10 / J06 J14|Partial|Uncleared work blocked, required credit retained across placements|Derivative rights and attribution records|
|41b|Rights · Restrictions|P1|S10 / J35|Partial|Expired permission blocks affected publication|Derivative rights and attribution records|
|41c|Rights · Release records|P2|S10 / J43|Deferred|Private releases remain absent from public pages|Design Release records · Link model and property releases to files|
|42a|Quality · preflight|P0|S18 / J16|Partial|Show repair path for each blocker and distinguish warnings|Preflight reasons and theme validation|
|42b|Quality · Compatibility|P0|S14 / J13|Visual specimen|Failed conversion preserves prior appearance and source material|Preflight reasons and theme validation|
|42c|Quality · Regression review|P1|S14 / J13|Deferred|Identify affected widths without silently changing layout|Design Regression review · Compare pages visually across widths and themes|
|43a|Accountability · action log|P0|S23 / J25 J29|Partial|Record actor, channel, decision and outcome without disclosing unrelated data|Immutable audit, actor and export boundaries|
|43b|Accountability · Delegation center|P1|S27 / J45|Deferred|Stop one task without disconnecting unrelated grants|Design Delegation center · Inspect active grants and pending tasks|
|43c|Accountability · Audit export|P2|S23 / J29|Deferred|Export redacts fields outside requester scope|Design Audit export · Download filtered activity evidence|
|44a|Continuity · lifecycle|P0|S23 / J23 J24|Partial|Cancellation, unpublishing and erasure each have distinct confirmation and result|Verified deletion, grace period and transfer|
|44b|Continuity · Ownership transfer|P1|S22 / J44|Deferred|Refuse an occupied recipient and require both approvals and grant review|Design Ownership transfer · Move a site between verified parties if recipient has no other site|
|44c|Continuity · Legacy stewardship|P2|S22 / J44|Deferred|Inactivity alone never authorizes transfer|Design Legacy stewardship · Designate a successor for an artist archive|

## Innovation cross-check

Phase 06 opportunity codes are separate from feature counts. Partial denotes a related interaction only. Deferred means the specific idea was not validated here.

|Opportunity|Related need or interaction|Status|
|---|---|---|
|I01|Replacement affects many pages|Prototype slice|
|I02|Signatures clipped|Partial|
|I03|Manual styling gets replaced|Partial|
|I04|Scale unclear|Deferred|
|I05|Shortlists take hours|Deferred|
|I06|Premature disclosure|Partial|
|I07|Repeated event entry|Deferred|
|I08|Expired events linger|Deferred|
|I09|Theme demos hide bad crops|Partial|
|I10|Translations corrupt titles|Deferred|
|I11|Approvals drift after retouching|Deferred|
|I12|Physical and online sales conflict|Deferred|
|I13|Edition certificates conflict|Deferred|
|I14|Ordering is subjective|Deferred|
|I15|Dictated captions attach to wrong files|Deferred|
|N01|“Is this available?” loses context|Simulated|
|N02|One bad change spoils a proposal|Deferred|
|N03|Open calls demand different dimensions|Deferred|
|N04|Wrong contributor attribution|Deferred|
|N05|Visitors lose a narrative in large grids|Partial|
|N06|Collectors and art directors want different details|Deferred|
|N07|Clients disagree on favorites|Deferred|
|N08|Vague commission requests|Deferred|
|N09|Desktop edits interrupt phone uploads|Deferred|
|N10|Buyers misjudge dimensions|Deferred|
|N11|Printed QR codes break after edits|Deferred|
|N12|Web copy looks unlike original|Deferred|
|N13|Private notes surface during screen sharing|Deferred|
|N14|Artists remove work after tiny samples|Deferred|
|N15|Expired permission affects multiple placements|Deferred|
|N16|One photograph hides sculpture detail|Partial|
|N17|Artist forgets where editing stopped|Partial|
|N18|Loan, label and return tasks scatter|Deferred|
|X01|Drag a credit from one work across a selected run|Deferred|
|X02|Hold a key or tap to reveal the untrimmed original|Deferred|
|X03|Copy a gallery’s pacing onto another series|Deferred|
|X04|Pin opening and closing works before requesting a sequence|Deferred|
|X05|Choose one “hero” appearance for each repeated work|Deferred|
|X06|Drop a detail image onto its parent and mark the source region|Deferred|
|X07|Record a pronunciation beside a name or title|Deferred|
|X08|Convert a paper hanging list into wall order|Deferred|
|X09|Select the correct colorway once for related illustrations|Deferred|
|X10|Apply a framing rule across a diptych|Deferred|
|X11|Mark a series as inseparable|Deferred|
|X12|Collect missing facts as a short phone interview|Deferred|
|X13|Send a one-question client decision attached to a crop|Deferred|
|X14|Show what a returning visitor has already seen in a shared set|Deferred|
|X15|Scrub a dated work sequence to draft a retrospective|Deferred|

## Technical proof register

All 47 inherited judgments remain separate. 11E repeated T07-02 switching, T07-12 visitor restrictions, T08-01 shared content and T09-03 locked styling within browser scope only. Status is historical for every row. No provider, production infrastructure or model tests ran.

|ID|Question|Inherited status|
|---|---|---|
|T07-01|Can controlled components render a whole site?|Passed within prototype scope|
|T07-02|Do all themes preserve content?|Passed within prototype scope|
|T07-03|Which editor fits?|Partially demonstrated|
|T07-04|Does public delivery stand alone?|Partially demonstrated|
|T07-05|Can verified hosts move safely?|Partially demonstrated|
|T07-06|Does isolation survive background and support access?|Partially demonstrated|
|T07-07|Can photography intake resume?|Partially demonstrated|
|T07-08|Are HEIC and color faithful?|Partially demonstrated|
|T07-09|Is owned media compute economical?|Partially demonstrated|
|T07-10|Are releases atomic under overlap?|Partially demonstrated|
|T07-11|Can caches remain correct?|Partially demonstrated|
|T07-12|Does denial survive partitions?|Partially demonstrated|
|T07-13|Does recovery respect erasure?|Partially demonstrated|
|T07-14|Can one task continue across devices?|Partially demonstrated|
|T07-15|Are real AI modifications bounded?|Partially demonstrated|
|T07-16|Is external reading revocable?|Partially demonstrated|
|T07-17|Is internal MCP worthwhile?|Partially demonstrated|
|T07-18|Can WhatsApp safely carry requests?|Partially demonstrated|
|T07-19|Are workload and spend assumptions credible?|Partially demonstrated|
|T07-20|Can deployment failures roll back safely?|Not tested|
|T07-21|Are charges and notifications safe to retry?|Not tested|
|T07-22|Can primary recovery withstand loss?|Partially demonstrated|
|T08-01|Does the hybrid model preserve integrity?|Partially demonstrated|
|T08-02|Is persistence portable?|Partially demonstrated|
|T08-03|Is history bounded?|Partially demonstrated|
|T08-04|Can interrupted saves converge safely?|Partially demonstrated|
|T08-05|Can a large gallery stay interactive?|Partially demonstrated|
|T08-06|Can client versions coexist?|Partially demonstrated|
|T08-07|Which access library fits?|Not tested|
|T08-08|Are retry and cancellation effects unique?|Partially demonstrated|
|T08-09|Can restrictions beat pending promotion?|Partially demonstrated|
|T08-10|Can erasure traverse mixed history?|Partially demonstrated|
|T09-01|Can instructions resolve to typed actions?|Partially demonstrated|
|T09-02|Can generation preserve facts?|Partially demonstrated|
|T09-03|Can indirect changes bypass locks?|Partially demonstrated|
|T09-04|Is context minimal and isolated?|Partially demonstrated|
|T09-05|Does revocation interrupt processing?|Partially demonstrated|
|T09-06|Is the pilot eligible?|Not tested|
|T09-07|Can messaging reconstruct intent safely?|Partially demonstrated|
|T09-08|Does fallback preserve policy?|Partially demonstrated|
|T09-09|Is spend predictable?|Partially demonstrated|
|T09-10|Can multimodal inputs be trusted appropriately?|Not tested|
|T09-11|Can stale work resume safely?|Partially demonstrated|
|T09-12|Are usage and task effects unique?|Partially demonstrated|
|T09-13|Do models improve artist outcomes?|Not tested|
|T09-14|Are client versions compatible?|Not tested|
|T09-15|Can recurrence be stopped?|Not tested|
