# Contributing

Thank you for helping people find help. Every contribution is checked by a person before it reaches a release.

## Ways to contribute
1. **Provider correction.** You run or work for a service and something is wrong or missing: open an issue with the *Provider correction* form. We confirm it using contact details the provider publishes (never only the details in the issue) before changing anything.
2. **Report a problem.** A listing is closed, has moved, or has the wrong hours: use the *Listing problem* form. Link to the page that shows it.
3. **Suggest a new resource.** Use the *New resource* form, or send a pull request adding a JSONL file under `contributions/` in the schema format (`node scripts/validate.mjs contributions/your-file.jsonl` must pass).
4. **Code and docs.** Pull requests are welcome; CI runs the validator and tests.

## Rules for data contributions
- Use facts from the provider's own page or an official government source, and give that URL.
- Do not copy from directories whose terms restrict reuse (211 sites, food bank locators, Yelp, Facebook or commercial directories). A page being public is not permission to reuse it.
- Never submit the address of a confidential place (for example a domestic-violence shelter), personal information about clients, or anything you would not want public.
- Do not write "verified". Only our reviewers record checks.
- Pull requests never edit files under `data/` directly. Releases are generated from the reviewed database.

## What happens next
Your issue or file becomes a correction request in our review queue. A reviewer checks it against the source, and you can follow the result on the issue. Accepted changes appear in the next release's change log.
