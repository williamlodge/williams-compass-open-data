# Who it serves (populations)

Optional fields on each resource that say **who the service is for**. Taxonomy: [`schema/populations.json`](../schema/populations.json) (schema: [`schema/population.schema.json`](../schema/population.schema.json)). Taxonomy version 1.0.0.

## Rules for anyone using this data
- **A missing or empty `populations` list means "not listed". It never means "open to everyone".** Only `{"id": "everyone", "relationship": "open_to_everyone"}` means that.
- **Show words, not only colors.** The colors in the taxonomy are display hints (each has at least 4.5:1 contrast against white). Always show the label too. Red is reserved for emergencies and is not a population color.
- `verification: "awaiting_verification"` comes from the provider's own words; no person has checked it yet. Show it as "not confirmed yet". `verified` means a person confirmed it and recorded the method and date. `disputed` means the sources disagree: tell people to call first.
- Nothing here is inferred from a service's name, category or description.
- Don't ask people which group they belong to, and don't log or profile what they filter on.

## Fields
| Field | Type | Notes |
|---|---|---|
| `populations[]` | object | `id` (taxonomy id), `relationship`, `age_min`, `age_max`, `verification`, `verified_on` (date or null). |
| `eligibility_requirements[]` | object | `kind` (`age`, `residency`, `income`, `appointment`, `referral`, `documents`, `enrollment`, `other`), `text` (the provider's words), `text_es`, `age_min`, `age_max`, `verification`. |

## Relationships
| relationship | Meaning |
|---|---|
| `open_to_everyone` | Anyone can use it (only with id `everyone`). |
| `designed_for` | Made for this group; others are not stated as excluded. |
| `restricted_to` | Only this group. |
| `welcoming` | Open to all, and explicitly welcoming or affirming to this group. |

## Ids
`everyone`, `men`, `women`, `families`, `youth`, `seniors`, `veterans`, `disability`, `survivors`, `lgbtq`, plus secondary `immigrants` and `native`. Ids are stable; new ones are only ever added.

## Not released
Who verified a row, internal notes, source excerpts, change proposals and the audit history stay private. Confidential (for example domestic-violence) locations never have an address or coordinates, with or without population data.

## API
`GET /api/public/v1/populations` returns the taxonomy with published counts. `GET /resources?population=women,families&includeEveryone=true` filters (any-of). See [`API.md`](API.md) and [`../api/openapi.yaml`](../api/openapi.yaml).
