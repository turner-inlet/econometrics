import { test } from "node:test";
import assert from "node:assert/strict";
import { preferred, conflicts, quarterOf, sourceConfidence } from "../lib/model.mjs";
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

test("now follows asOf: past dates move to the as-of quarter and are flagged overdue", () => {
  const src = { d: { kind: "developer", asOf: "2026-01-01" } };
  const p = [{ id: "T-1", name: "T", city: "Melbourne", type: "Spec Warehouse",
    parts: [{ name: "A", sf: [{ v: 1, src: "d" }], stage: [{ v: "Under Construction", d: "2026-01", src: "d" }], delivery: [{ v: "2027-02", src: "d" }] }] }];
  const at = asOf => resolve({ projects: p, sources: src, asOf }).rows[0].allParts[0];
  assert.equal(at("2026-11-30").q, "2027-Q1");
  assert.equal(at("2026-11-30").qOverdue, false);
  assert.equal(at("2027-08-31").q, "2027-Q3");
  assert.equal(at("2027-08-31").qOverdue, true);
  assert.equal(at("2027-08-31").fwdYear, 2027);
});

test("superseded claims stay on the record but lose, and do not count as conflicts", () => {
  const cl = [{ v: 652000, src: "dev", superseded: "old plan" }, { v: 1200000, src: "pr" }];
  assert.equal(preferred(cl, S).v, 1200000);
  assert.equal(conflicts(cl).length, 0);
  assert.equal(preferred([{ v: 5, src: "dev", superseded: "x" }], S), null);
});

test("confidence: thin sourcing is Low, a read public record is High", () => {
  const src = { pr: { kind: "press", access: "snippet" }, pr2: { kind: "press", access: "snippet" }, cs: { kind: "costar", access: "upload" }, ag: { kind: "agenda", access: "full" } };
  assert.equal(sourceConfidence(["pr"], src), "Low");
  assert.equal(sourceConfidence(["pr", "pr2"], src), "Medium");
  assert.equal(sourceConfidence(["cs"], src), "Medium");
  assert.equal(sourceConfidence(["cs", "pr"], src), "High");
  assert.equal(sourceConfidence(["ag"], src), "High");
  const { rows } = resolve({ projects, sources, asOf: "2026-11-30" });
  assert.equal(rows.find(r => r.id === "BRV-104").confidence, "Low");
  assert.equal(rows.find(r => r.id === "BRV-104").stale, false, "excluded projects are not flagged");
  const quiet = { id: "T-2", name: "Q", city: "Melbourne", type: "Flex", parts: [{ name: "A", sf: [{ v: 1, src: "old" }], stage: [{ v: "Approved", d: "2025-01", src: "old" }], delivery: [] }] };
  const qs = { old: { kind: "press", asOf: "2025-01-15", access: "snippet" } };
  assert.equal(resolve({ projects: [quiet], sources: qs, asOf: "2026-11-30" }).rows[0].stale, true, "no source in 12 months");
  assert.equal(resolve({ projects: [quiet], sources: qs, asOf: "2025-06-30" }).rows[0].stale, false);
});

test("county address lookup needs every street word, not just the first", async () => {
  const { streetMatcher } = await import("../importers/brevard-gis.mjs");
  const al = streetMatcher("Al Kleinfeldt");
  assert.equal(al.word, "KLEINFELDT");
  assert.equal(al.ok("ALACHUA"), false);
  assert.equal(al.ok("AL KLEINFELDT"), true);
  assert.equal(streetMatcher("US Hwy 1").ok("NICKLAUS"), false);
  assert.equal(streetMatcher("Grissom").ok("GRISSOM"), true);
});

test("one register: each project says whether CoStar lists it and why it is not in the totals", () => {
  const { rows } = resolve({ projects, sources, asOf: "2026-11-30" });
  const by = id => rows.find(r => r.id === id);
  assert.equal(by("BRV-041").costar, "Listed");
  assert.equal(by("BRV-060").costar, "Not listed");
  assert.match(by("BRV-104").notInTotals, /Press report only/);
  assert.match(by("BRV-046").notInTotals, /Entitlement/);
  assert.equal(by("BRV-001").notInTotals, null, "a project with real buildings stays in the totals even with an entitlement phase");
});

test("conflicts: only like with like (role, measure); reconciled claims are explained, not open", () => {
  assert.equal(conflicts([{ v: "Diamondback Firearms", src: "a" }, { v: "BTGM, LLC", src: "b", role: "permit applicant" }]).length, 0);
  assert.equal(conflicts([{ v: 1000000, src: "a" }, { v: 2000000, src: "b", measure: "capacity" }]).length, 0);
  assert.equal(conflicts([{ v: 137000, src: "a" }, { v: 175000, src: "b", reconciled: "explained" }]).length, 0);
  assert.equal(conflicts([{ v: 137000, src: "a", role: "x" }, { v: 175000, src: "b", role: "x" }]).length, 1);
});

test("a superseded claim never wins, even alone", () => {
  assert.equal(preferred([{ v: "2025-Q1", src: "x", superseded: "planned date" }], {}), null);
});
