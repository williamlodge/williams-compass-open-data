# Provenance requirements

Every released record must answer three questions: **where did each fact come from, under what terms, and when did a person last check it?** The validator (`scripts/validate.mjs`, run in CI on every pull request) refuses records that cannot answer them.

## Required for every record
| Field | Rule |
|---|---|
| `source.type` | One of `provider_website`, `government_website`, `open_government_data`, `provider_feed`, `provider_correction`. |
| `source.url` | Required, except for a `provider_correction`, where the provider itself is the source and the correction is kept in our review records. |
| `source.licence` + `source.attribution` | Required for `open_government_data` (for example `CC0 1.0`, City of Boulder Open Data; `CC BY 3.0`, Denver Open Data). A licensed source always carries its attribution, even where the licence does not require it. |
| `source.fetched_at` | When we read the source. Never in the future. |
| `last_checked` | The date a **person** last confirmed the listing. `null` means nobody has confirmed it since import; we never fill this in automatically. |
| `id` | `wc-<state>-<number>`. Stable, never reused; the state must be a real US state, DC or PR. |

## Sources we accept
1. The provider's own website or published feed.
2. Government websites and records.
3. Open government datasets under an open licence (CC0, CC BY, public domain). Share-alike licences (CC BY-SA, ODbL) stay out until the data-licence decision says they are compatible.
4. Corrections from the provider, checked by a person against the provider before release.

## Sources we never use for released facts
211 directories, food bank locators, findhelp / Aunt Bertha, Yelp, shelter directory sites, and any page whose terms restrict reuse. They may help someone find a provider's name; every fact must then come from the provider or an official source. **A page being publicly reachable, or allowed by robots.txt, is not a licence to reuse it.**

## What the words mean
- **Researched:** an agent or person read the official source. It is not verification.
- **Confirmed by the provider:** the organization confirmed the detail through its own account, phone or email. It is shown with the date.
- **Checked by a person:** a reviewer opened the source or called. This is the only thing that sets `last_checked`.
- We never publish "verified by Williams Compass" as a blanket claim; the validator refuses that wording.

## Chain of custody
The database keeps append-only field-level evidence (source URL, excerpt, method, who, when) and every review decision. Releases carry only the summary above. The evidence stays in the operational database and is available on request for a specific record.
