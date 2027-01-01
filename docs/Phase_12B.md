# 12B · Local identity and ownership

Start with [12A setup](Phase_12A.md), migrate again and use synthetic aliases only. In production/ set SEDANI_LOCAL_LOGIN=enabled in your local shell for both commands. Run npm run issue -- iris and npm run dev on loopback. Use the ignored .local-code file once in the local form and remove it before reissuing. Do not send or commit it. Browser tests provision a fresh synthetic alias in the configured local development database and retain that fixture. Keep the local database dedicated to these tests.

## Implementation and evidence

- PostgreSQL owns account, issuer plus subject, workspace owner, optional reader grant and session records. Google is only a reserved issuer. No email-based linking. A local operator can issue a five-minute one-use code for a synthetic alias. A random eight-hour session is stored as a digest and carried in a strict HttpOnly cookie. Server actions require matching loopback HTTP origin. Logout revokes the server row. Disabling local login prevents normal session resolution.
- The workspace list scopes its query by the signed-in actor. Trusted modules use scoped transactions for new operations. The authenticated account, workspace, reader grant and session are checked in the database. Writes require ownership. Session expiry is checked again before completion. This is application-level enforcement, without database row security. Query authors still must bind every operation to the returned workspace.
- Strict type check, Next build, 7 PostgreSQL/configuration tests and review gate tests passed. Two concurrent logins yielded one session. Another artist could neither list the workspace without a grant nor rename it with a read grant. Revocation, account disablement, session expiry, code expiry, feature switch and logout were checked. Chromium ran the six-width and axe sign-in checks then exercised entry, rename, reload, logout and rejection of a spent code. Inherited 11E suites passed in 12A and were unchanged here.
- Limits include local trust in the operator and browser, no transport security for loopback HTTP, no production secrets, remote account recovery, OAuth verification, rate limits, access logs, session cleanup jobs, permission UI, distributed race tests or deployment. No user validation. No production claims. [Inventory and proofs](Sedani_Phase_11E_Master.md) remain unchanged. This adds local evidence for 02a, 02b and 31a only.

## Reviewer questions

Does the local-only ownership boundary support proceeding to synthetic artist persistence? Is there any blocking permission or session regression? For explicit standing approval include exactly one Reviewed base line with the full base SHA after READY.

## First review correction

On 207b8c9 a granted reader's trusted callback could commit a write, even though the browser action was protected. The CLI also committed an artist on failed file creation. Both reproductions failed their intended assertions. Reader queries now return typed data only. The owner callback checks ownership inside the transaction. Local delivery reserves an exclusive destination, writes and syncs before commit, and checks file identity before cleanup. This assumes an operator-controlled directory. A filesystem and PostgreSQL do not share crash atomicity. A crash may require removing a leftover file and reissuing. Ten tests passed including granted reads, denied writes, revocation, existing file, interrupted write, replacement preservation and retry. Strict checks, Next build, review assertions and browser checks passed.
