#!/usr/bin/env node
// Validate open-data files (.json, .jsonl, .csv, .geojson) against the schemas in schema/ plus the safety, provenance and verification rules.
//   node scripts/validate.mjs [files or folders...]     (default: data/ and contributions/)
// Resource records use schema/resource.schema.json; place records (id wc-place-...) use schema/place.schema.json.
// Exit code 1 if any record fails. Runs in CI on every pull request and before every release.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { validateRecord, parseCsv, fromRow, placeFromRow, fromFeature } from "./lib.mjs";

const walk = p => statSync(p).isDirectory() ? readdirSync(p).flatMap(f => walk(join(p, f))) : [p];
const targets = (process.argv.slice(2).length ? process.argv.slice(2) : ["data", "contributions"]).filter(existsSync).flatMap(walk)
  .filter(f => /\.(jsonl?|csv|geojson)$/.test(f) && !/manifest|changelog|package/.test(f));
let bad = 0, total = 0;
for (const f of targets) {
  const text = readFileSync(f, "utf8"); let recs;
  try {
    if (f.endsWith(".jsonl")) recs = text.split("\n").filter(l => l.trim()).map((l, i) => [i + 1, JSON.parse(l), []]);
    else if (f.endsWith(".geojson")) {
      const j = JSON.parse(text);
      if (j.type !== "FeatureCollection" || !Array.isArray(j.features)) throw new Error("not a GeoJSON FeatureCollection");
      recs = j.features.map((x, i) => [i + 1, ...fromFeature(x)]);
    } else if (f.endsWith(".json")) { const j = JSON.parse(text); recs = (Array.isArray(j) ? j : [j]).map((r, i) => [i + 1, r, []]); }
    else {
      const [h, ...rows] = parseCsv(text); const place = h.includes("kind") && h.includes("source_dataset_id");
      recs = rows.map((c, i) => [i + 2, place ? placeFromRow(h, c) : fromRow(h, c), []]);
    }
  } catch (e) { console.error(`${f}: cannot parse (${e.message})`); bad++; continue; }
  const ids = new Set();
  for (const [line, r, pre] of recs) {
    total++;
    const errs = [...pre, ...validateRecord(r)];
    if (r.id) { if (ids.has(r.id)) errs.push(`duplicate id ${r.id}`); ids.add(r.id); }
    if (errs.length) { bad++; console.error(`${f}:${line} ${r.id || ""}\n  - ${errs.slice(0, 12).join("\n  - ")}`); }
  }
}
console.log(`${total} record(s) in ${targets.length} file(s); ${bad} with problems`);
process.exit(bad ? 1 : 0);
