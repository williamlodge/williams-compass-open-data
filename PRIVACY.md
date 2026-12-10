# Privacy protections

Open data here describes **services**, never the **people** who use or run them.

## Never in a release
- Anything about people who use services: names, contact details, case notes, visits, searches, or anything a person typed into the app.
- Contributors' contact details. A contribution's email address (given only to get a reply) stays in the review system and is deleted once the contribution is closed.
- Reviewer names, internal notes, confidence scores, evidence excerpts, intake or exchange data, credentials or any operational table. `scripts/export.mjs` only SELECTs a fixed list of public columns on a read-only connection.
- **Confidential locations** (for example domestic-violence shelters): the listing may appear with a phone line, but never an address or coordinates (`location_withheld: true`). The validator refuses any record that breaks this.
- Live bed or space counts: they change hourly and can put people at risk if wrong.
- Staff names and personal email addresses. Only organizational contact points belong in a record (generic mailboxes such as `info@` on the organization's domain). The validator refuses free-mail personal addresses and anything that looks like an ID number.

## Contributing safely
GitHub issues and pull requests are **public**. Do not put your own or anyone else's personal information in them. If you are reporting about a confidential location, do **not** use GitHub: use the private form at https://williamscompass.com/ instead.

## Takedown
A provider can ask for a listing or detail to be corrected or removed at any time, through the contribution form or a provider-correction issue. A confirmed removal is applied in the next release and recorded in that release's change log.

## Enforcement
- `scripts/lib.mjs` `privacy()` and `safety()` run on every record in CI and before every release.
- A release needs a named human approver and the recorded data-licence decision (`releases/LICENCE_DECISION.json`). Without both, `scripts/export.mjs` refuses.
