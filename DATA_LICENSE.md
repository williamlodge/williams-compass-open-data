# Data licences

Different parts of the data have different licences. Each record carries its own in `source.licence` and `source.attribution`.

## Public places (`data/<STATE>/places/`): published

These records are republished from official open-government datasets under each publisher's own licence. Williams Compass adds no further restriction.

| Dataset ids | Publisher | Licence | Attribution to give |
|---|---|---|---|
| `boulder_parks`, `boulder_playgrounds` | City of Boulder (Open Data) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain dedication) | Not required. Courtesy: "Source: City of Boulder Open Data (CC0 1.0)." |
| `denver_dog_parks`, `denver_playgrounds`, `denver_pools`, `denver_splash_pads` | City and County of Denver (Open Data Catalog) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | **Required:** "Source: City and County of Denver Open Data." |

The City and County of Denver also states that its data is provided as-is, with no warranty, and is not for engineering purposes. That note is kept in each record's `source.terms_note`.

Datasets shared only under "use constraints" without an open licence are **not** published here, even though the Williams Compass map shows them. These include Denver's libraries, recreation centers, parks, park restrooms, trails and landmarks layers.

## Community resource listings (`data/<STATE>/<ST>.*`): decision pending

The listings are built and validated (972 Colorado listings at the 2026-12-10 build) but not yet released. The project owner must first choose the licence for the compiled dataset; the release tooling refuses to publish until `releases/LICENCE_DECISION.json` records that decision and a named approver. The proposal is **CC BY 4.0** for the compilation, with each record keeping its own `source` attribution. Until then, use the free [public API](docs/API.md).

Rules that apply whatever licence is chosen:
- Each record names its source (`source.url`, `source.type`) and its verification status (`verification`).
- Facts (names, addresses, phone numbers, hours, eligibility) are taken from provider pages and government sources. Long descriptive text copied from provider pages is **not** included.
- Records from third-party open datasets carry that dataset's licence in `source.licence`. Share-alike sources (for example ODbL) stay out of the main dataset unless the chosen licence is compatible.
- Restricted directories (211, food bank locators, commercial directories) are never a source.

## Code, schemas and documentation

MIT. See [`LICENSE`](LICENSE).
