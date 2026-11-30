import { test } from "node:test";
import assert from "node:assert/strict";
import { preferred, conflicts, quarterOf } from "../lib/model.mjs";
import { normAddress, matchRecord, likelyDuplicates } from "../lib/match.mjs";
import { validate, resolve, pivot } from "../lib/resolve.mjs";
import { isIndustrial, businessOnly, parseCsv } from "../importers/common.mjs";
import { projects } from "../data/projects.mjs";
import { sources } from "../data/sources.mjs";
import { benchmarks } from "../data/benchmarks.mjs";
import { gaps } from "../data/gaps.mjs";

const S = { dev: { kind: "developer", asOf: "2026-07-01" }, cs: { kind: "costar", asOf: "2026-11-30" }, pr: { kind: "press", asOf: "2026-12-01" } };

test("preferred claim: better tier beats later date; estimates lose", () => {
  assert.equal(preferred([{ v: 175000, src: "cs" }, { v: 137000, src: "dev" }], S).v, 137000);
  assert.equal(preferred([{ v: 1, src: "dev", est: true, basis: "x" }, { v: 2, src: "pr" }], S).v, 2);
});

test("conflicts: numbers beyond 3%, dates 2+ quarters apart, names with no shared word", () => {
  assert.equal(conflicts([{ v: 100800, src: "a" }, { v: 101908, src: "b" }]).length, 0);
  assert.equal(conflicts([{ v: 137000, src: "a" }, { v: 175000, src: "b" }]).length, 1);
  assert.equal(conflicts([{ v: "2027-03", src: "a" }, { v: "2027-Q1", src: "b" }]).length, 0);
  assert.equal(conflicts([{ v: "2027-03", src: "a" }, { v: "2028-Q1", src: "b" }]).length, 1);
  assert.equal(conflicts([{ v: "Hines / KEY Group", src: "a" }, { v: "Hines", src: "b" }]).length, 0);
  assert.equal(conflicts([{ v: "Trusot Development", src: "a" }, { v: "Smith Development", src: "b" }]).length, 1);
  assert.deepEqual(quarterOf("mid-2027"), { q: 2027 * 4 + 1.5 });
});

test("address normalization and matching", () => {
  assert.equal(normAddress("3445 Grissom Parkway"), normAddress("3445 Grissom Pky"));
  assert.equal(normAddress("200 Dr. Joe Lee Smith Dr"), normAddress("200 Doctor Joe Lee Smith Drive"));
  assert.equal(matchRecord({ address: "84 Golden Knights Blvd" }, { address: "84 Golden Knights Boulevard" }), "address");
  assert.equal(matchRecord({ parcels: ["24-37-09-00-1"] }, { parcels: ["24 37 09 00 1"] }), "parcel");
});

test("data validates and has no unresolved duplicates", () => {
  assert.deepEqual(validate({ projects, sources, benchmarks, gaps }), []);
  assert.deepEqual(likelyDuplicates(projects), []);
});

test("phases are counted per stage, entitlements never add SF", () => {
  const { rows } = resolve({ projects, sources, asOf: "2026-11-30" });
  const scip = rows.find(r => r.id === "BRV-001");
  const uc = scip.parts.filter(p => p.stage === "Under Construction").reduce((t, p) => t + p.sf, 0);
  assert.equal(uc, 639040);
  const byCity = pivot(rows, r => r.city);
  const tix = byCity.get("Titusville");
  assert.ok(tix.Approved.sf < 1000000, "Phase III 3.54M SF entitlement must not be in Approved SF");
});

test("Eyster Commons is counted once", () => {
  const { rows } = resolve({ projects, sources, asOf: "2026-11-30" });
  const e = rows.find(r => r.id === "BRV-025");
  assert.equal(e.sf, 125388);
});

test("importer filters: industrial names and business-only applicants", () => {
  assert.ok(isIndustrial("Adelon Flex Space at Malabar"));
  assert.ok(isIndustrial("Cocoa 11 Truck, Boat, RV, & Equipment Parking & Storage"));
  assert.ok(!isIndustrial("TRG Self Storage - Titusville"));
  assert.ok(!isIndustrial("City of Satellite Beach - South Basin Stormwater Improvements"));
  assert.equal(businessOnly("Babcock and Malabar LLC"), "Babcock and Malabar LLC");
  assert.equal(businessOnly("Jane Q Public"), null);
  assert.deepEqual(parseCsv('a,b\n1,"x, y"\n'), [{ a: "1", b: "x, y" }]);
});
