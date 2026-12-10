#!/usr/bin/env node
// Validate resource files (.json, .jsonl, .csv) against schema/resource.schema.json plus the safety rules.
//   node scripts/validate.mjs [files or folders...]     (default: data/ and contributions/)
// Exit code 1 if any record fails. Runs in CI on every pull request.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { SCHEMA, check, safety, parseCsv, fromRow } from "./lib.mjs";

const walk = p => statSync(p).isDirectory() ? readdirSync(p).flatMap(f => walk(join(p, f))) : [p];
const targets = (process.argv.slice(2).length ? process.argv.slice(2) : ["data", "contributions"]).filter(existsSync).flatMap(walk).filter(f => /\.(jsonl?|csv)$/.test(f) && !/manifest|changelog/.test(f));
let bad = 0, total = 0; const ids = new Map();
for (const f of targets) {
  const text = readFileSync(f, "utf8"); let recs;
  try {
    if (f.endsWith(".jsonl")) recs = text.split("\n").filter(l => l.trim()).map((l, i) => [i + 1, JSON.parse(l)]);
    else if (f.endsWith(".json")) { const j = JSON.parse(text); recs = (Array.isArray(j) ? j : [j]).map((r, i) => [i + 1, r]); }
    else { const [h, ...rows] = parseCsv(text); recs = rows.map((c, i) => [i + 2, fromRow(h, c)]); }
  } catch (e) { console.error(`${f}: cannot parse (${e.message})`); bad++; continue; }
  for (const [line, r] of recs) {
    total++;
    const errs = [...check(r, SCHEMA), ...safety(r)];
    if (!f.endsWith(".csv") && r.id) { const k = f + "|" + r.id; if (ids.has(k)) errs.push(`duplicate id ${r.id}`); ids.set(k, 1); }
    if (errs.length) { bad++; console.error(`${f}:${line} ${r.id || ""}\n  - ${errs.slice(0, 12).join("\n  - ")}`); }
  }
}
console.log(`${total} record(s) in ${targets.length} file(s); ${bad} with problems`);
process.exit(bad ? 1 : 0);
