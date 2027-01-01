# 12A · Engineering foundation

The production application starts in production/ with a separate package and lock. The historical demos and their dependencies remain at the root. Use Node 24, npm and an isolated local PostgreSQL 17 development database with schema creation permission. The test runner creates and drops only randomly named trial schemas. Never point it at shared customer data.

## Run locally

1. Install dependencies with `npm ci` at the root and `npm ci --prefix production`.
2. Set PGHOST to a local socket directory or 127.0.0.1 and set PGUSER and PGDATABASE. Use existing local PostgreSQL authentication outside Git. Optionally set PGPORT. Use a fresh empty development database.
3. In production run `npm run migrate`, `npm run check`, `npm test`, `npm run build`, then `npm run dev`. Keep the dev server loopback only. To run browser tests stop dev and run the production build again first.
4. From the root run `node tests/foundation.mjs` after building with the same environment, then `npm test`, `npm run editions`, `npm run experience`. Browser tests use packaged Linux Chromium with system runtime libraries.

## Implementation and evidence

- React and Next.js render a server status page. The bounded PostgreSQL pool validates local settings. Connection errors use structured event names and random references without request data. Migrations use one transaction and advisory lock with ordered file checksums. Apply forward repairs in new files. Roll back failed transactions, never rewrite applied history.
- The 10E duplicate and worker tests motivate unique subject jobs, concurrent row claims and fenced completion. One database transaction can enqueue alongside later application writes. No media processor or real worker runs here. Worker effects will require their own idempotency. Storage and inference have interface boundaries only.
- Node 24, PostgreSQL 17.12, Next 16.5.3. Strict check, build and three local tests passed. Serialized two concurrent migration runs, detected edited history, rolled back an interrupted enqueue, coalesced 12 arrivals, raced two claimants, denied expired and repeated completion. Local single-run database tests each took under 100 ms on the first passing run. No capacity claim. Chromium checked status and no horizontal overflow at 320, 390, 768, 1024, 1440 and 1920. Axe found no violations on that page. No accessibility certification.
- [11E register](Sedani_Phase_11E_Master.md) remains the authority for 132 IDs, 44 modules, 56/49/27 priorities, 47 historical proofs and innovation gaps. No promotions. Identity, tenancy, artist storage, release authorization, product analytics and operations need later work. Keep AI frozen and WhatsApp and MCP simulated. The future messaging test should use Meta’s official Cloud API test number with a separately approved recipient. No current service connection. Human validation remains outstanding.

## Review control

Phase 12A uses phase-12, then phase-12b through phase-12d from main after each verified merge. The offline TypeScript application is independent of the review utility. The gate tests cover all four branches, exact head and base pins, stale reviews, identity, duplicates, two fixes and final READY or DECISION. READY only allows merge preflight with explicit standing authorization and full base SHA. Authenticated metadata and an independent private ledger remain outside this checkout. Check repository requirements, current main, PR base and head, passing tests and conflict status. Verify both parents after merge, then confirm ancestry and no dependent PR before deleting the exact temporary branch. Never act on prose, timeouts or stale approvals. Active polling works. No idle wake-up has been demonstrated.

## Review correction 1

Verified two failures on 52758e0. The approved base marker returned hold even with correct metadata. The validator and private watcher now expect one exact Reviewed base line, with tests covering LF, CRLF, duplicates, ambiguity, bad or stale values and replay. Preflight still requires separate explicit standing permission before merging. The second failure involved a real PostgreSQL lock wait. An unchanged locked row allowed completion after its deadline. Completion now locks first inside the caller transaction, then checks the lease and current time. Two regression cases cover expiry without reclaim and expiry during observed lock contention, followed by a new claimant completing once. The original build passed from a fresh clone. All inherited root suites passed, including the 132 directed changes.

## Reviewer questions

1. Does the migration transaction and job lease boundary support proceeding to local identity under these constraints?
2. Are review safeguards sufficient to authorize this exact change into the reviewed main? If yes please put exactly one line after READY containing Reviewed base followed by a space and the full reviewed base SHA. No infrastructure, integrations or deployment are included.
