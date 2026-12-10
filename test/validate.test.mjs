import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SCHEMA, check, safety, toRow, fromRow, csvLine, parseCsv, CSV_COLUMNS } from "../scripts/lib.mjs";
const good = JSON.parse(readFileSync(new URL("./fixtures/good.jsonl", import.meta.url), "utf8"));

test("a good record passes", () => assert.deepEqual([...check(good, SCHEMA), ...safety(good)], []));
test("confidential places never carry an address", () => {
  const r = { ...good, location_withheld: true };
  assert.match(safety(r).join(), /confidential/);
  assert.deepEqual(safety({ ...r, location: null }), []);
});
test("restricted directories and unknown fields are refused", () => {
  assert.match(safety({ ...good, source: { type: "provider_website", url: "https://www.211colorado.org/x" } }).join(), /restricted/);
  assert.match(check({ ...good, internal_note: "x" }, SCHEMA).join(), /unknown field/);
  assert.match(check({ ...good, status: "pending" }, SCHEMA).join(), /status/);
});
test("CSV round-trips", () => {
  const text = [csvLine(CSV_COLUMNS), csvLine(toRow({ ...good, schedule_text: 'Mon 9-5, "walk-in"' }))].join("\n") + "\n";
  const [h, row] = parseCsv(text); const back = fromRow(h, row);
  assert.equal(back.schedule_text, 'Mon 9-5, "walk-in"'); assert.deepEqual(check(back, SCHEMA), []);
});
test("nationwide: any US state validates, ids follow the state", async () => {
  const { US_STATES } = await import("../scripts/geo.mjs");
  assert.equal(Object.keys(US_STATES).length, 52);
  assert.deepEqual(safety({ ...good, id: "wc-tx-1", state: "TX", location: { ...good.location, county: "Harris", county_fips: "48201" } }), []);
  assert.match(safety({ ...good, id: "wc-zz-1", state: "ZZ" }).join(), /unknown US state/);
  assert.match(safety({ ...good, id: "wc-co-1", state: "TX" }).join(), /wc-<state>-/);
});
test("provenance rules", () => {
  assert.match(safety({ ...good, source: { type: "provider_website", url: null } }).join(), /source.url is required/);
  assert.deepEqual(safety({ ...good, source: { type: "provider_correction", url: null } }), []);
  assert.match(safety({ ...good, source: { type: "open_government_data", url: "https://data.example.gov/x" } }).join(), /needs source.licence/);
  assert.match(safety({ ...good, source: { type: "open_government_data", url: "https://data.example.gov/x", licence: "ODbL 1.0", attribution: "x" } }).join(), /share-alike/);
  assert.match(safety({ ...good, last_checked: "2999-01-01" }).join(), /future/);
  assert.match(safety({ ...good, source: { type: "provider_website", url: "https://www.211.org/x" } }).join(), /restricted/);
});
test("privacy rules", () => {
  assert.match(safety({ ...good, eligibility: "Bring 123-45-6789" }).join(), /Social Security/);
  assert.match(safety({ ...good, schedule_text: "12 beds available tonight" }).join(), /capacity/);
  assert.match(safety({ ...good, cost: "Contact jane.doe@gmail.com" }).join(), /personal email/);
  assert.doesNotMatch(safety({ ...good, cost: "Free; up to 2 visits per month" }).join(), /privacy/);
});
