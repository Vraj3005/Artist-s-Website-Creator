# Phase 13B · First portfolio

Print Lab passes a private note and optional reference to the three-step studio setup. Use a local development code, choose Start or resume, save after entering a fictional name and return. Choose Sample for three prints, review and explicitly create the private draft. Other paths keep the canvas empty. Manual opens the inspector. Conversation supports the existing limited commands. Afterlight starts dark. The remaining template selections are references until renderer integration.

Production uses the existing owner transaction and immutable review mechanism. Migration 006 adds versioned setup data. Saving new setup values rejects outstanding initial proposals to prevent stale acceptance. Once a draft exists, setup is read-only. No publication happens on onboarding.

## Evidence

Run the production migration, check, test and build scripts with isolated local PostgreSQL. Run node tests/review.mjs, node tests/foundation.mjs and node tests/setup.mjs from root. The owner test covers cross-owner denial, concurrent saves, superseded review, acceptance, readback, sign-out and live independence. The browser journey checks six widths, mobile input, handoff, resume and sample persistence.

[Desktop](13/setup1440.jpg) · [Mobile](13/setup390.jpg)

## Limits and reviewer questions

No real OAuth, email registration or uploads. The isolated preview uses an explicit pinned origin, separate database, secure guest cookie and capped disposable workspaces. No existing account can be selected by a guest. Local operator-issued codes remain disabled on that preview. Production registration, cleanup, quotas and human usability findings remain outstanding.

Please review the guest boundary and interrupted setup behavior. If authorized, use the exact reviewed base on line three and Standing merge authorized for Phase 13B on line four.
Local result · 20/20 production tests, review gate, typecheck, build and both browser journeys passed. One parallel browser run timed out waiting for load after navigation. Serial rerun passed with the original timeout. Unverified on physical devices.

## Correction one

Both findings reproduced on the original build. Guest B's form showed the earlier synthetic note after cross-tab logout, and the biography remained editable while saving. Setup now disables its fieldset through the request and unlocks after failure. The owner review and resume use the last saved input.

Migration 007 holds anonymous starts for five minutes. The tab carries an opaque flow ID only. An HTTP-only browser key, the creating tab's flow ID and a successful session are required. The record is deleted on consumption, and existing setups take precedence. A signed-in start opens account access without importing a new note. Expired records are ineligible and cleaned on the next anonymous start. This local design still needs scheduled retention cleanup and production admission controls.

Run tests/setup.mjs with GUEST_TEST=1 and a disposable sedani_preview database after migrations to exercise the HTTPS guest simulation via loopback interception. For tests/press.mjs set PRESS_PORT to a loopback production build with local login enabled and run the test with the same PostgreSQL settings. The test inspects the stored synthetic payload. No real guest identities or live services are involved.
After correction, 20/20 production tests, typecheck, build, review, guest switch and owner denial, delayed failure and success, landing, setup and foundation passed locally. The HTTPS harness checks denial via a manual redirect to avoid following redirects outside its loopback interception.

## Correction two

Reproduced loss of the alpine brief after an invalid code followed by a valid code. The retry now retains the same anonymous flow and waits for the tab identifier before enabling entry. An expired, missing or mismatched handoff stops before login and offers a restart. Consumption checks both identifiers and expiry atomically inside the owner transaction. Logout explicitly invalidates pending browser state. Existing setup takes precedence.

The browser regression now expires one synthetic note, supersedes another in a second tab, and verifies that neither the stale attempt nor an invalid code changes the newer record's expiry. It then checks exact brief and Afterlight restoration, record removal, saved biography and refusal of replay. Isolated guest, 20 database/domain tests, typecheck and build passed. Local guest accounts remain disposable. No external identity provider was tested.
Review gate, landing, setup and two-tab foundation browser regressions passed on the corrected build.
