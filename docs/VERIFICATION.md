# Verification status

Every record says how far it has been checked, so people and apps never mistake research for confirmation.

## Resource listings (`verification` object)

| `status` | Set when | Dates filled |
|---|---|---|
| `provider_confirmed` | Confirmed with the provider: a person contacted them (phone, email or in person) using the provider's published contact details, or the provider submitted the details itself | `provider_confirmed_on` (and `person_checked_on` when a person made the contact) |
| `person_checked` | A person re-read the provider's or agency's official page, or visited, and confirmed the details. Not confirmed with the provider | `person_checked_on` (also copied to `last_checked`) |
| `automated_check` | A program re-read the official source page. `automated_result` says whether the page still matched (`confirmed`), changed (`changed`, a person must review), or could not be read (`unreachable`) | `automated_checked_at` |
| `source_only` | Taken from the provider's or a government web page; nobody has checked it since | none |

The strongest status wins: provider confirmation, then a person check, then an automated check. These match the API's `verificationState` values `provider_confirmed`, `official_source_checked`, `automated_source_validation` and `imported_awaiting_review`.

Rules enforced by `scripts/validate.mjs`:
- the status must match its date (`person_checked` without `person_checked_on` fails, and so on);
- a recorded person check means the status must be `person_checked` (unless a later provider confirmation exists);
- `last_checked` must equal `verification.person_checked_on`: automated checks never count as a check by a person;
- no record may describe itself as "verified" in free text.

## Places (`verification` object in `schema/place.schema.json`)

| `status` | Meaning |
|---|---|
| `official_open_data` | The location comes from the government's own dataset. Nobody has checked it in person. Opening hours and conditions are not part of the data |
| `person_checked` | A person confirmed the place on `person_checked_on` |

## For apps using this data

Show the status in words people understand, for example "Checked by a person on 3 Jan 2027", "Checked automatically against the provider's website", or "From the provider's website, not yet checked". Keep "call before you go" near hours and addresses.
