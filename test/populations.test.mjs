// Population taxonomy and the optional who-it-serves fields on resources.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SCHEMA, check } from "../scripts/lib.mjs";

const TAX = JSON.parse(readFileSync(new URL("../schema/populations.json", import.meta.url)));
const TAX_SCHEMA = JSON.parse(readFileSync(new URL("../schema/population.schema.json", import.meta.url)));
const good = JSON.parse(readFileSync(new URL("./fixtures/good.jsonl", import.meta.url), "utf8").split("\n")[0]);

test("taxonomy file matches its schema; ids stable; red is reserved, not a population color", () => {
  assert.deepEqual(check(TAX, TAX_SCHEMA), []);
  const ids = TAX.populations.map(p => p.id);
  for (const id of ["everyone", "men", "women", "seniors", "families", "youth", "veterans", "disability", "survivors", "lgbtq"]) assert.ok(ids.includes(id), id);
  assert.ok(!TAX.populations.some(p => p.color.toUpperCase() === TAX.reservedColors.emergency.toUpperCase()));
  for (const p of TAX.populations) assert.ok(p.name.es, `${p.id} has Spanish`);
});

test("resource: populations and requirements are optional and validated", () => {
  assert.deepEqual(check(good, SCHEMA), [], "records without the fields stay valid");
  const withPops = { ...good, populations: [{ id: "women", relationship: "restricted_to", age_min: 18, age_max: null, verification: "awaiting_verification", verified_on: null }],
    eligibility_requirements: [{ kind: "residency", text: "Douglas County residents", text_es: null, age_min: null, age_max: null, verification: "verified" }] };
  assert.deepEqual(check(withPops, SCHEMA), []);
  assert.ok(check({ ...good, populations: [{ id: "students", relationship: "designed_for", verification: "verified" }] }, SCHEMA).length);
  assert.ok(check({ ...good, populations: [{ id: "women", relationship: "designed_for", verification: "verified", verified_by: "x" }] }, SCHEMA).length, "no private fields");
});

test("resource schema is 1.2.0 (adds populations); places keep their own 1.1.0", async () => {
  const { SCHEMA_VERSION, PLACE_SCHEMA_VERSION, SCHEMA } = await import("../scripts/lib.mjs");
  assert.equal(SCHEMA_VERSION, "1.2.0");
  assert.equal(PLACE_SCHEMA_VERSION, "1.1.0");
  assert.ok(SCHEMA.properties.populations && SCHEMA.properties.eligibility_requirements);
});
