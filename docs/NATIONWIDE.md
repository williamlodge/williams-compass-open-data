# Nationwide structure

The data is organized so any US state can join without changing the format. Colorado is the first state with data.

## Identifiers
- Resource listing: `wc-<state>-<number>`, for example `wc-co-101052`, `wc-tx-…`. Lower-case two-letter state code; the number is never reused.
- Place: `wc-place-<dataset>-<publisher key>`.
- Organization: `wc-org-<number>`.
- `state` is the two-letter USPS code; all 50 states, DC and Puerto Rico are accepted.
- `county_fips` is the 5-digit Census code and must begin with the state's own FIPS code (validated): Colorado `08…`, Texas `48…`.

## Folders
```
data/
  <ST>/                         one folder per state, e.g. data/CO, data/NM
    <ST>.geojson .json .jsonl .csv      every listing in the state
    county/<county-slug>.jsonl .csv     listings with an address in that county
    municipality/<city-slug>.jsonl .csv listings with an address in that city
    area-wide.jsonl .csv                statewide, online and phone services, and confidential places
    places/<st>-places.geojson .json .csv   public places from open government data
  places-manifest.json
releases/<version>/manifest.json, changelog.jsonl
contributions/<ST>/…                    suggestions waiting for review (not released data)
```
Slugs are lower case ASCII with hyphens (`El Paso` becomes `el-paso`).

## Adding a new state
1. Contributions for the state go under `contributions/<ST>/` (see [`CONTRIBUTING.md`](../CONTRIBUTING.md)). They validate today; nothing extra is needed.
2. Before the state's first release, a maintainer adds its county list to `scripts/geo.mjs` (as `CO_COUNTY_FIPS` is for Colorado) so county names are checked.
3. Open government datasets for places are added one by one after the licence check in [`PLACES.md`](PLACES.md).
4. The state appears in the next MINOR release, with its own counts in the manifest.

## Coverage today
| State | Listings | Places | Notes |
|---|---|---|---|
| Colorado | 972 (61 of 64 counties; release pending licence decision) | 382 (Boulder and Denver) | Live in the Williams Compass app |
| Other states | 0 | 0 | Contributions welcome; nothing outside Colorado is live yet |
