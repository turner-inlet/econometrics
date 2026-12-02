import { test } from "node:test";
import assert from "node:assert/strict";
import { scrub, keep } from "../importers/agendas.mjs";

test("agenda items keep business names and drop individuals", () => {
  assert.equal(scrub("Jane Q Public and John Doe are requesting a zoning classification change from PIP to BU-1 (26Z00037)"), "Applicants are requesting a zoning classification change from PIP to BU-1 (26Z00037)");
  assert.equal(scrub("Acme Outdoor Storage (Jane Public) requests a change in zoning classification from BU-1 to BU-2. (26Z00021)"), "Acme Outdoor Storage requests a change in zoning classification from BU-1 to BU-2. (26Z00021)");
  const t = scrub("Rezoning Amendment Request (MAP2026-0012) Example Industrial Park: (Public Hearing) [Applicant/Representative: Pat Smith, PE, Example Engineers, Inc.] [Property Owner: Lee Jones, Example SPE, LLC.] [Owner: Chris Brown]");
  assert.match(t, /^Rezoning Amendment Request \(MAP2026-0012\) Example Industrial Park/);
  assert.match(t, /Example Engineers, Inc\./); assert.match(t, /Example SPE, LLC\./);
  assert.doesNotMatch(t, /Pat Smith|Lee Jones|Chris Brown/);
});

test("agenda filter: industrial land-use actions only", () => {
  assert.equal(keep("Site Plan Approval Request (PLAN2026-0009) Example Warehouse: two warehouse buildings, zoned M-1"), true);
  assert.equal(keep("Purchase of 14 mobile radios for new patrol vehicles"), false);
  assert.equal(keep("Conditional Use permit to allow beer and wine in an M-1 zoning district"), false);
  assert.equal(keep("Rezoning from RU-1 to RU-2 for a single-family subdivision"), false);
});
