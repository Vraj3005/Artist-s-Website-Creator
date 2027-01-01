# 12C · Portfolio persistence

Run [12A setup](Phase_12A.md) and [local sign-in](Phase_12B.md), including npm run migrate for steps 003 and 004. This milestone adds server modules only. The editor connection is gated on 12D review progression.

## Implementation

- One portfolio per workspace for this slice. Owner transactions serialize edits and check the expected head. Strict commands cover identity, biography, color style, artwork metadata and private media references, collection membership, pages, sections, placement-local crops and permanent rights withdrawal. Only three synthetic media labels are allowed. No media bytes or file paths are accepted. Distinct records represent distinct originals.
- Revision identity is tenant plus sequence number. A repeated operation UUID returns the same revision when the normalized request matches. Conflicting reuse fails. Versions are immutable rows referencing shared profile, artwork, group and page fragments. Ordered reference lists preserve position. The validator checks IDs and artwork references before appending. Triggers seal parts, forbid head rollback and protect source records. History reads are owner-only, carry the current withdrawal list separately and are not visitor responses. Subsequent release code must enforce that list independently.
- No external API permits replacement documents. Internal append helpers trust their caller to use the locked transaction. Data model limits in src/model.ts are guardrails for synthetic testing, not new plan entitlements. Avoid a production retention commitment until erasure, moderation and backup recovery are designed.

## Evidence and limits

Twelve local tests passed with real PostgreSQL. One ten-revision trace retained 11 distinct fragments including the initial page and profile. Two collections used one work with independent placement crops. Tests checked historical content, withdrawal, rejected fragment mutation and late insert, invalid head, invalid placement, denied foreign reads and writes, duplicate operations, altered replay, and two simultaneous edits with one success. Node type check, Next build, review assertions and six-width sign-in/browser regression passed. Full 11E suites previously passed under 12A. This does not benchmark large portfolios. Each save still validates a bounded document and writes its fragment references and command. No production throughput, cross-region replication, rights service, RLS or real media claims.

[Original feature and proof registers](Sedani_Phase_11E_Master.md) remain unchanged. Local evidence informs 05a, 05b, 06b, 09a, 09b, 11a, 12a and 41b without promoting any full feature.

## Reviewer questions

Do the current revision, idempotency, ownership and media boundaries support connecting the editor and immutable test publication? Identify any blocking failures. Explicit standing merge approval requires READY and one matching Reviewed base line.
