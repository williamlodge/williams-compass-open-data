import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { validateRecord, toFeature, fromFeature, placeToRow, placeFromRow, PLACE_COLUMNS, csvLine, parseCsv } from "../scripts/lib.mjs";
const good = JSON.parse(readFileSync(new URL("./fixtures/good.jsonl", import.meta.url), "utf8"));
const place = JSON.parse(readFileSync(new URL("./fixtures/place.json", import.meta.url), "utf8"));
const V = (o) => ({ ...good.verification, ...o });

test("verification status must match its dates", () => {
  assert.deepEqual(validateRecord(good), []);
  assert.match(validateRecord({ ...good, verification: V({ status: "person_checked" }) }).join(), /person_checked_on/);
  assert.match(validateRecord({ ...good, verification: V({ status: "automated_check" }) }).join(), /automated_checked_at/);
  assert.match(validateRecord({ ...good, verification: V({ status: "source_only", person_checked_on: "2026-12-01" }), last_checked: "2026-12-01" }).join(), /must be person_checked/);
  assert.deepEqual(validateRecord({ ...good, verification: V({ status: "person_checked", person_checked_on: "2026-12-01" }), last_checked: "2026-12-01" }), []);
  assert.deepEqual(validateRecord({ ...good, verification: V({ status: "provider_confirmed", person_checked_on: "2026-12-01", provider_confirmed_on: "2026-12-01" }), last_checked: "2026-12-01" }), []);
});
test("automated checks never count as a person check", () => {
  const r = { ...good, verification: V({ status: "automated_check", automated_checked_at: "2026-12-09T10:00:00Z", automated_result: "confirmed" }), last_checked: "2026-12-09" };
  assert.match(validateRecord(r).join(), /last_checked must equal/);
});
test("verification is required in schema 1.1.0", () => {
  const { verification, ...r } = good;
  assert.match(validateRecord(r).join(), /verification: required/);
});
test("county FIPS must belong to the record's state", () => {
  const r = { ...good, location: { ...good.location, county_fips: "48201" } };
  assert.match(validateRecord(r).join(), /not in CO/);
  assert.match(validateRecord({ ...place, county_fips: "48201" }).join(), /not in CO/);
});
test("a licensed place passes; places need an open licence and honest status", () => {
  assert.deepEqual(validateRecord(place), []);
  assert.match(validateRecord({ ...place, source: { ...place.source, licence: "City use constraints" } }).join(), /open licence/);
  assert.match(validateRecord({ ...place, verification: { status: "official_open_data", person_checked_on: "2026-12-01" } }).join(), /must be person_checked/);
  assert.match(validateRecord({ ...place, kind: "shelter" }).join(), /kind/);
});
test("GeoJSON features round-trip and geometry must match", () => {
  for (const r of [good, place]) { const [back, errs] = fromFeature(JSON.parse(JSON.stringify(toFeature(r)))); assert.deepEqual(errs, []); assert.deepEqual(back, r); }
  const f = toFeature(place); f.geometry.coordinates = [0, 0];
  assert.match(fromFeature(f)[1].join(), /geometry/);
  const conf = { ...good, location: null, location_withheld: true };
  assert.equal(toFeature(conf).geometry, null);
});
test("place CSV round-trips", () => {
  const [h, row] = parseCsv([csvLine(PLACE_COLUMNS), csvLine(placeToRow(place))].join("\n") + "\n");
  assert.deepEqual(placeFromRow(h, row), place);
});
test("validator CLI reads GeoJSON and place CSV", () => {
  const d = mkdtempSync(join(tmpdir(), "wcod-"));
  writeFileSync(join(d, "x.geojson"), JSON.stringify({ type: "FeatureCollection", features: [toFeature(good), toFeature(place)] }));
  writeFileSync(join(d, "p.csv"), [csvLine(PLACE_COLUMNS), csvLine(placeToRow(place))].join("\n") + "\n");
  const out = execFileSync(process.execPath, [new URL("../scripts/validate.mjs", import.meta.url).pathname, d], { encoding: "utf8" });
  assert.match(out, /3 record\(s\) in 2 file\(s\); 0 with problems/);
  writeFileSync(join(d, "bad.geojson"), JSON.stringify({ type: "FeatureCollection", features: [{ ...toFeature(place), geometry: { type: "Point", coordinates: [1, 1] } }] }));
  assert.throws(() => execFileSync(process.execPath, [new URL("../scripts/validate.mjs", import.meta.url).pathname, d], { stdio: "pipe" }));
});
