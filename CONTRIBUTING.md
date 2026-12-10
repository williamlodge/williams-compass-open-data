# Contributing

Thank you for helping people find help. Contributions are welcome from **any US state**. Every contribution is checked by a person before it reaches a release.

## Organizations and service providers
You run or work for a service (a food pantry, shelter, clinic, legal aid office, transit help desk …), anywhere in the US.
- **Correct or confirm your listing:** open an issue with the *Provider correction* form, or use "Suggest a change" on the listing at <https://williamscompass.com/>. We confirm using the contact details your organization publishes (never only the details in the issue) before changing anything.
- **Add your services:** use the *New resource* form, one service per issue, or send a file (below).
- **Share a feed:** if you keep your services in HSDS JSON, CSV or a public API, use the *Provider feed* form with the feed URL and its licence. See [`docs/FEEDS.md`](docs/FEEDS.md).
- Never send client information or the address of a confidential place.

## Community members
- **Report a problem** (closed, moved, wrong hours): use the *Listing problem* form and link to the page that shows it.
- **Suggest a missing resource:** use the *New resource* form.

## Developers and data contributors
1. Fork the repository and add a file under `contributions/<ST>/` (your state's two-letter code), in JSONL, JSON, CSV or GeoJSON, following [`schema/resource.schema.json`](schema/resource.schema.json) (see [`docs/SCHEMA.md`](docs/SCHEMA.md)). Use `id` values like `wc-tx-0`, `wc-tx-1` (reviewers assign the real ids). Set `verification.status` to `source_only` and leave the check dates `null`.
2. Validate locally: `node scripts/validate.mjs contributions/<ST>/your-file.jsonl` (Node.js 21+, no install).
3. Open a pull request. The template asks where the facts come from and confirms the rules below. CI runs the tests and the validator.
- Code, schema, validator and documentation improvements are welcome too. Schema changes need an issue first: they affect every reader.
- To use the data in your own app, see [`docs/API.md`](docs/API.md) and [`ATTRIBUTION.md`](ATTRIBUTION.md).

## Rules for data contributions
- Use facts from the provider's own page or an official government source, and give that URL in `source.url`.
- Do not copy from directories whose terms restrict reuse (211 sites, food bank locators, Yelp, Facebook or commercial directories). A page being public is not permission to reuse it. Those can be leads: find the provider's own page instead.
- Open government data must carry its licence (`source.licence`) and attribution, and the licence must allow redistribution.
- Never submit the address of a confidential place (for example a domestic-violence shelter), live bed counts, personal information about clients, or anything you would not want public.
- Do not write "verified", and do not set `person_checked` or `provider_confirmed`. Only reviewers record checks.
- Pull requests never edit files under `data/` or `releases/` directly. Releases are generated from the reviewed database.

## Standards for code
- Node.js 21+, ES modules, no runtime dependencies for validation.
- `node --test test/*.test.mjs` and `node scripts/validate.mjs` must pass.
- Keep the validator strict: a rule that protects people (privacy, confidential locations, honest verification) is never relaxed to make a file pass.

## What happens next
Your issue or file becomes a correction request in our review queue. A reviewer checks it against the source, and you can follow the result on the issue or pull request. Accepted changes appear in the next release's change log. Questions: hello@williamscompass.com.

By contributing you agree that your contribution may be published under the licences in [`DATA_LICENSE.md`](DATA_LICENSE.md) (data) and [`LICENSE`](LICENSE) (code and docs).
