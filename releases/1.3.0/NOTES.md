# Williams Compass Open Data 1.3.0 (2026-12-10)

## New: who each listing serves
Two optional fields, described in [docs/POPULATIONS.md](../../docs/POPULATIONS.md), with the taxonomy in `schema/populations.json`:

- `populations` on 727 listings: each entry is a group id (for example `everyone`, `women`, `youth`, `families`, `veterans`, `lgbtq`) and a relationship. The relationship is one of `open_to_everyone`, `designed_for`, `restricted_to` or `welcoming`. Entries can have an age range.
- `eligibility_requirements` on 316 listings: short factual requirements by kind (residency, documents, appointment, referral, age, income, enrollment, other), in English and Spanish.
- **None is verified by a person yet.** Every entry carries `verification: "awaiting_verification"`.
- The other 245 listings say nothing about who they serve, so the field is empty. **Read an empty field as "not listed", never as "open to everyone".**
- These fields come from the same public data the Williams Compass API serves. Evidence excerpts, reviewer notes and identities, and pending proposals are not included.

## Unchanged
972 listings under CC BY 4.0. The 22 confidential locations still have no address or coordinates. 382 public places. Schema 1.1.0; both new fields are optional, so existing readers keep working.

`releases/1.3.0/changelog.jsonl` has 870 `updated` entries against 1.2.0. Every one changes only `populations` and/or `eligibility_requirements`. `releases/1.3.0/manifest.json` lists every file with its SHA-256.
