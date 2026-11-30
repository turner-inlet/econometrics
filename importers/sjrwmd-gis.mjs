// SJRWMD ERP Boundaries layer (public ArcGIS MapServer). Pulls every Brevard ERP, keeps the
// industrial ones that are pending or decided since `since`, and writes data/erp-leads.json.
// Limits: decided permits are digitized late (few after 2023), so pair it with a ePermitting
// export (importers/sjrwmd-export.mjs) for the latest issuances.
import { getJson, isIndustrial, businessOnly } from "./common.mjs";

export const LAYER = "https://permitting.sjrwmd.com/arcgis02/rest/services/SVC/prmtbnd/MapServer/0/query";
const FIELDS = "OFFCL_PRMT_ID,SEQ_NO,COUNTY,PRMT_PROJ_NM,PRMT_DECISION_DT,PRMT_STTS,RULE_TYPE_DESC,PROJ_ACRES,APPLICANT,LINK";

export function fetchBrevard() {
  const out = [];
  for (let offset = 0; ; offset += 2000) {
    const j = getJson(LAYER, { where: "COUNTY LIKE '%Brevard%'", outFields: FIELDS, returnGeometry: "false", orderByFields: "OBJECTID", resultOffset: offset, resultRecordCount: 2000, f: "json" });
    if (j.error) throw new Error(`SJRWMD: ${JSON.stringify(j.error)}`);
    const rows = (j.features ?? []).map(f => f.attributes);
    out.push(...rows);
    if (rows.length < 2000) break;
  }
  return out;
}

// Industrial leads: pending, or decided on/after `since`. Latest sequence per permit.
export function toLeads(all, since) {
  const cut = Date.parse(since);
  const latest = new Map();
  for (const r of all) {
    const k = r.OFFCL_PRMT_ID;
    if (!latest.has(k) || r.SEQ_NO > latest.get(k).SEQ_NO) latest.set(k, r);
  }
  return [...latest.values()]
    .filter(r => isIndustrial(r.PRMT_PROJ_NM) && r.PRMT_STTS !== "Never Issued" && (r.PRMT_STTS === "Pending" || (r.PRMT_DECISION_DT ?? 0) >= cut))
    .map(r => ({
      permit: `${r.OFFCL_PRMT_ID}-${r.SEQ_NO}`,
      name: (r.PRMT_PROJ_NM ?? "").trim(),
      status: r.PRMT_STTS,
      rule: r.RULE_TYPE_DESC ?? null,
      decision: r.PRMT_DECISION_DT ? new Date(r.PRMT_DECISION_DT).toISOString().slice(0, 10) : null,
      acres: r.PROJ_ACRES ?? null,
      applicant: businessOnly(r.APPLICANT),
      link: r.LINK || `https://permitting.sjrwmd.com/ep/#/prmtInfo?offclId=${r.OFFCL_PRMT_ID}&seqNo=${r.SEQ_NO}`,
    }))
    .sort((a, b) => (b.acres ?? 0) - (a.acres ?? 0));
}
