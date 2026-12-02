// FDEP NPDES stormwater construction NOIs (Construction Generic Permit, sites of 1 acre or more,
// and Construction Generic Dewatering, which means excavation has started)
// from FDEP's public ArcGIS layer. A NOI is filed before land disturbance, so a new NOI is
// evidence that site work has started. Limits: the public layer returns only active coverages and
// at most ~200 Brevard records, so it is a partial feed; request the full list for completeness.
import { getJson, isIndustrial } from "./common.mjs";
import { dms } from "./brevard-gis.mjs";

export const LAYER = "https://ca.dep.state.fl.us/arcgis/rest/services/OpenData/WAFR/MapServer/0/query";

export function fetchBrevardNois() {
  const out = [];
  for (let offset = 0; ; offset += 200) {
    const j = getJson(LAYER, {
      where: "UPPER(COUNTY_NAME) LIKE '%BREVARD%' AND FACILITY_TYPE_CODE IN ('CGP','CGD')",
      outFields: "FACILITY_ID,FACILITY_NAME,ISSUE_DATE,FACILITY_STATUS,FACILITY_TYPE_CODE,PERMIT_TYPE,LAT_DD,LAT_MM,LAT_SS,LONG_DD,LONG_MM,LONG_SS",
      returnGeometry: "false", orderByFields: "OBJECTID", resultOffset: offset, resultRecordCount: 200, f: "json",
    });
    if (j.error) throw new Error(`FDEP: ${JSON.stringify(j.error)}`);
    const rows = (j.features ?? []).map(f => f.attributes);
    out.push(...rows);
    if (rows.length < 200) break;
  }
  return out;
}

// keep(r) decides which records to return; by default an industrial-sounding name.
export function toNoiLeads(all, since, keep = r => isIndustrial(r.FACILITY_NAME)) {
  const cut = Date.parse(since);
  return all.filter(r => (r.ISSUE_DATE ?? 0) >= cut && keep(r))
    .map(r => ({
      noi: r.FACILITY_ID, name: (r.FACILITY_NAME ?? "").trim(),
      kind: r.FACILITY_TYPE_CODE === "CGD" ? "dewatering" : "stormwater NOI",
      issued: new Date(r.ISSUE_DATE).toISOString().slice(0, 10),
      size: /Large/.test(r.PERMIT_TYPE) ? "5+ ac" : "1-5 ac",
      lat: +dms(r.LAT_DD, r.LAT_MM, r.LAT_SS).toFixed(5), lon: -dms(r.LONG_DD, r.LONG_MM, r.LONG_SS).toFixed(5),
    }))
    .sort((a, b) => b.issued.localeCompare(a.issued));
}
