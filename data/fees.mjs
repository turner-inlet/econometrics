// Impact fees on new industrial / warehouse space by jurisdiction (reference for underwriting).
// Most rows come from the impactfees.org aggregator because the county and several city sites
// refuse automated clients; verify against the adopted resolution before relying on a figure.
// rate is per 1,000 SF unless unit says otherwise.

export const feeSources = {
  "brevard-code": { t: "Brevard County Code Ch. 62 Art. V (impact fees), via Zoneomics mirror; read in full", u: "https://www.zoneomics.com/code/brevard-county-unincorporated-FL/chapter_5" },
  "impactfees-org": { t: "impactfees.org Brevard County and city pages (aggregator; page summaries)", u: "https://impactfees.org/florida-impact-fees/brevard-county" },
  "titusville-fees": { t: "City of Titusville, Impact Fees page", u: "https://titusville.com/1025/Impact-Fees" },
  "lowndes-2026": { t: "Lowndes: Brevard County impact fees could rise over 45% (7/27/2026)", u: "https://www.lowndes-law.com/newsroom/insights/brevard-county-impact-fees-could-rise-over-45-across-all-development" },
};

export const fees = [
  { j: "Unincorporated Brevard (county fees, also collected in some cities)", fee: "Transportation, fire/rescue, EMS, correctional", use: "All industrial (NAICS 21-23, 31-33, 48-49)", rate: "Exempt ($0)", eff: "since 1995 (Ords. 95-22, 95-24)", src: "brevard-code", note: "Exemption must be claimed at building permit. Codified warehouse transportation rate would be $2,223/1,000 SF if not exempt." },
  { j: "Brevard County (countywide)", fee: "Solid waste", use: "Warehouse over 15,000 SF", rate: "Project-specific volume determination; minimum $467.20", eff: "current", src: "impactfees-org", note: "" },
  { j: "Brevard County", fee: "Pending update", use: "All", rate: "+47% to +50% proposed; not adopted as of 10/14/2026", eff: "earliest 1/1/2027, 4-year phase-in", src: "lowndes-2026", note: "Industrial stays exempt unless the board removes the exemption." },
  { j: "Palm Bay", fee: "Transportation", use: "Warehousing", rate: "$1,308", eff: "1/1/2026", src: "impactfees-org", note: "Res. 2025-33. Light industrial $3,722; heavy industrial $888; mini-warehouse $762." },
  { j: "Palm Bay", fee: "Fire / police", use: "Industrial / warehouse", rate: "about $0.11/SF and $0.06/SF (rounded)", eff: "1/1/2026", src: "impactfees-org", note: "Exact rates in Res. 2025-33 Exhibit A (site refuses automated clients)." },
  { j: "Melbourne", fee: "Transportation", use: "General industrial", rate: "$2,187", eff: "7/1/2012", src: "impactfees-org", note: "Ord. 2012-23." },
  { j: "Melbourne", fee: "Public facilities (police, fire, admin)", use: "Industrial", rate: "$76", eff: "", src: "impactfees-org", note: "" },
  { j: "West Melbourne", fee: "City impact fees", use: "All", rate: "None levied", eff: "", src: "impactfees-org", note: "Ord. 2025-24 (10/2025) authorizes future city fees; rate study pending. County fire/rescue is collected here but industrial is exempt." },
  { j: "Titusville", fee: "Combined city fee (police, fire, city hall, public works)", use: "All non-residential", rate: "$0.46/SF (to $0.475 on 10/1/2027, $0.49 on 10/1/2028)", eff: "10/1/2026", src: "impactfees-org", note: "Not confirmed in the city code (municode refuses automated clients)." },
  { j: "Cocoa", fee: "City impact fees", use: "All", rate: "None levied", eff: "", src: "impactfees-org", note: "Utility connection charges apply per ERC." },
  { j: "Rockledge", fee: "Sanitation", use: "New non-residential", rate: "$0.50/SF", eff: "10/2019", src: "impactfees-org", note: "Ord. 1755-2019." },
];
