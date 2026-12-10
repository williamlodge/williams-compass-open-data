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
