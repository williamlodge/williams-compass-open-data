# Resource schema 1.2.0

Places (parks, playgrounds, pools …) have their own schema: see [`PLACES.md`](PLACES.md).

One record is one service at one place, or one area-wide service. The JSON Schema in `schema/resource.schema.json` is the authority; this page explains it.

| Field | Type | Notes |
|---|---|---|
| `id` | string | `wc-<state>-<number>`, stable and never reused. |
| `schema_version` | `"1.2.0"` | 1.2.0 added the optional `populations` and `eligibility_requirements` (see [`POPULATIONS.md`](POPULATIONS.md)). 1.1.0 added `verification` (required). A 1.1.0 record becomes valid 1.2.0 by changing only this value. Places keep their own schema, still 1.1.0. |
| `name` | string | The service, as the provider names it. |
| `organization` | object | `id`, `name`, `website`. |
| `categories` | string[] | Category slugs; the first is primary (list below). |
| `service_types` | string[] | Finer types such as `pantry`, `meal`, `emergency_shelter`, `day_center`. |
| `phone` / `phone_display` | string | E.164 (`+13035551212`) and the provider's own formatting. |
| `url` | string | The provider's page for this service. |
| `location` | object or null | `address`, `city`, `zip`, `county`, `county_fips`, `lat`, `lng`, `geocode_source`. Null for area-wide or online services and for confidential places. |
| `location_withheld` | boolean | True for confidential places (for example domestic-violence shelters). No address or coordinates are ever released for them. |
| `state` | string | Two-letter code. |
| `coverage` | object or null | `level` (site, city, county, region, state, national), `areas`, `note`. |
| `delivery_methods` | string[] | `in_person`, `online`, `phone`, `mobile`, `home_delivery`, `remote_consultation`. |
| `schedule_text` | string | Hours as the provider states them. When service times (for example meal times) differ from building hours, the text says which is which. |
| `eligibility`, `cost` | string | As the provider states them. |
| `languages` | string[] | |
| `status` | `"active"` | Only active, published listings are released. Removals appear in the change log. |
| `last_checked` | date or null | When a **person** last confirmed the listing. Automated page checks do not count. |
| `verification` | object | `status` (`person_checked`, `provider_confirmed`, `automated_check`, `source_only`), `person_checked_on`, `provider_confirmed_on`, `automated_checked_at`, `automated_result` (`confirmed`, `changed`, `unreachable`). See [`VERIFICATION.md`](VERIFICATION.md). |
| `source` | object | `url`, `type` (provider_website, government_website, open_government_data, provider_feed, provider_correction), `licence`, `attribution`, `fetched_at`. |
| `updated_at` | date-time | Last change to the record. |
| `populations` | object[] (optional) | Who it serves: `id`, `relationship`, ages, `verification`, `verified_on`. Missing or empty means **not listed**, never open to everyone. See [`POPULATIONS.md`](POPULATIONS.md). |
| `eligibility_requirements` | object[] (optional) | Other rules in the provider's words: `kind`, `text`, `text_es`, ages, `verification`. |

## CSV
Each CSV has a header row with these columns, in this order:
`id, schema_version, name, organization_name, organization_website, categories, service_types, phone, phone_display, url, address, city, zip, county, county_fips, lat, lng, location_withheld, state, coverage_level, coverage_areas, coverage_note, delivery_methods, schedule_text, eligibility, cost, languages, status, last_checked, verification_status, provider_confirmed_on, automated_checked_at, automated_result, source_url, source_type, source_licence, source_attribution, source_fetched_at, updated_at`

List fields are joined with `;`. The encoding is UTF-8, and quoting follows RFC 4180.

## GeoJSON
`<ST>.geojson` is a FeatureCollection. Each Feature's `properties` is the full record and its `geometry` is a Point at `[lng, lat]`, or `null` for area-wide services and confidential places.

## Category slugs
food-meals, housing-shelter, weather-emergency, health-mental-health, mental-health, benefits-financial-help, work-income, training-education, transportation, family-childcare, legal-help-documents, identification-documents, disability-services, senior-services, hygiene-laundry, clothing-everyday-needs, mail-storage-access, technology-connectivity, community-recreation, recreation.

## What is never in the data
Descriptions copied from provider pages, evidence quotes, internal flags and confidence scores, reviewer identities, unpublished or pending records, and the address or coordinates of a confidential place.
