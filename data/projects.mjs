// THE canonical project list. One record per project; each figure is a list of claims, one per
// source, so every reference survives and disagreements are flagged by the build.
//
//   c(value, sourceKey, { note, est, basis })      one claim
//   stage claims add a date: st("Under Construction", "2026-10", "costar-sub")
//
// A project is split into `parts` (buildings or phases) because phases sit at different stages.
// Totals by stage are summed over parts, so a phased park is never double counted and never
// lumped into one stage. `entitlement: true` on a part marks zoning / master-plan capacity with no
// building yet: shown, but kept out of SF totals.
//
// Rules: never invent a figure (leave the claim list empty); an estimate carries est + basis;
// individuals' names never go in (business names only); no em-dashes.
// Merge duplicates into one record and list the other names in `aliases`. When two records look
// alike but are not the same project, name each other in `distinctFrom`.

const c = (v, src, x = {}) => ({ v, src, ...x });
const st = (v, d, src, x = {}) => ({ v, d, src, ...x });

export const projects = [
  // ---------------------------------------------------------------- NORTH: Titusville
  {
    id: "BRV-001", name: "Space Coast Innovation Park", aliases: ["SCIP", "Hines Titusville"],
    developer: [c("Hines / KEY Group", "hines-scip"), c("Hines", "costar-sub")],
    address: "1305-1325 Perimeter Rd (Grissom Pkwy at Perimeter Rd)", addresses: ["1305 Perimeter Rd", "1315 Perimeter Rd", "1325 Perimeter Rd", "7980 Grissom Pky"],
    parcels: ["23-35-04-00-7", "23-35-03-BB-*-225"], city: "Titusville", cityBasis: "Space Coast Regional Airport (TICO Airport Authority) land",
    type: "Spec Warehouse",
    acres: [c(450, "hines-scip", { note: "whole park" })],
    totalSf: [c(1000000, "ns13-scip", { note: "workspace at completion" }), c(2000000, "costar-news-scip", { note: "up to", measure: "capacity" })],
    parts: [
      { name: "Phase I, Bldg 1", address: "1325 Perimeter Rd", sf: [c(212240, "costar-sub")], stage: [st("Under Construction", "2026-10", "costar-sub"), st("Under Construction", "2026-09-17", "hines-scip")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-06", "costar-sub"), c("2027-07", "hines-scip")] },
      { name: "Phase I, Bldg 2", address: "1315 Perimeter Rd", sf: [c(206700, "costar-sub")], stage: [st("Under Construction", "2026-10", "costar-sub")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-06", "costar-sub"), c("2027-07", "hines-scip")] },
      { name: "Phase I, Bldg 3", address: "1305 Perimeter Rd", sf: [c(220100, "costar-sub")], stage: [st("Under Construction", "2026-10", "costar-sub")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-06", "costar-sub"), c("2027-07", "hines-scip")] },
      { name: "Phase II, Bldg 4", address: "7980 Grissom Pky", sf: [c(217560, "costar-sub")], stage: [st("Proposed", "2026-09-17", "hines-scip"), st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub"), c("2027-Q2", "hines-scip")], delivery: [c("2028-12", "costar-sub"), c("2028-Q3", "hines-scip")] },
      { name: "Phase II, Bldg 5", address: "7980 Grissom Pky", sf: [c(248160, "costar-sub")], stage: [st("Proposed", "2026-09-17", "hines-scip"), st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub"), c("2027-Q2", "hines-scip")], delivery: [c("2028-04", "costar-sub"), c("2028-Q3", "hines-scip")] },
      { name: "Phase III PID (master plan capacity)", entitlement: true, sf: [c(3542146, "ttv-scip3-preview", { note: "gross floor area cap in the pre-vote preview" }), c(3542146, "tv-cc-2026-10-13", { note: "max 0.23 FAR; 205.53 industrial ac; 148.06 ac conservation easement" })], stage: [st("Approved", "2026-10-13", "ttv-scip3"), st("Proposed", "2026-10-13", "tv-cc-2026-10-13", { note: "adoption hearing" }), st("Approved", "2026-10-15", "tv-soa-2026-10-15", { note: "Ords 33/34-2026 approved; 35-2026 (PID) approved with four staff conditions and the conservation easement" })], delivery: [] },
    ],
    notes: "Phase I sum 639,040 SF (CoStar) vs 'more than 639,000' (Hines) and ~640,000 (OBJ): consistent. Phase II sum 465,720 SF matches Hines 'nearly 466,000'. CoStar lists Phase II at 7980 Grissom Pky, the same address Talk of Titusville gives for Blue Origin's Titusville site (BRV-008); checked 11/2026: separate sites. 7980 Grissom Pky is the 67.33 ac former Eckler's parcel (23 3510-01-1) that Blue Origin's CUP covers, with less than 10% coverage at full build-out; Phase II (466k SF on ~50 ac, between Challenger Rd and Grissom Pky) cannot fit there, so the listings borrowed the nearest street address. Phase III: Ordinances 33/34/35-2026, 353.55 ac, industrial area ~206 ac. Demand: Space Florida's 'Project Horseshoe' (undisclosed, venture-backed space infrastructure company; up to $200M of bond-financed facilities plus $30M equipment) is evaluating Phases 1 and 2 (ft-horseshoe, 9/16/2026); still unnamed in Space Florida's 11/23/2026 packet. Brevard BCC heard the Enterprise Park easement vacation (7.46 ac, east of Grissom, south of Perimeter Rd) for the park on 11/10/2026.",
    distinctFrom: ["BRV-008"],
  },
  {
    id: "BRV-002", name: "NASA Causeway Logistics Center", aliases: ["Causeway Logistics Center", "Stotan Titusville"],
    developer: [c("Stotan Industrial / CrossHarbor Capital", "rebiz-stotan"), c("Stotan Industrial (developer); North American Properties (owner of record per CoStar)", "costar-sub")],
    address: "6280 Riverfront Center Blvd (US-1 at Vectorspace Blvd)", addresses: ["6280 Riverfront Center Blvd"],
    city: "Titusville", cityBasis: "listings say Titusville; city limits not confirmed",
    type: "Spec Warehouse",
    acres: [c(28.63, "connectcre-stotan")],
    totalSf: [c(306980, "rebiz-stotan"), c(307000, "costar-news-stotan"), c(309000, "lbr-q3")],
    parts: [
      { name: "Building A", sf: [c(215460, "costar-sub")], stage: [st("Under Construction", "2026-06", "costar-sub"), st("Under Construction", "2026-09", "lbr-q3", { note: "site work begun" })], start: [c("2026-06", "costar-sub")], delivery: [c("2027-04", "costar-sub"), c("2027-Q2", "connectcre-stotan")] },
      { name: "Building B", sf: [c(91520, "costar-sub")], stage: [st("Under Construction", "2026-06", "costar-sub")], start: [c("2026-06", "costar-sub")], delivery: [c("2027-04", "costar-sub"), c("2027-Q2", "connectcre-stotan")] },
    ],
    notes: "$26.5M construction loan (Byline Bank, 6/2026). A separate 51,010 SF building at the same street address delivered Nov 2026 (BRV-009).",
    distinctFrom: ["BRV-009"],
  },
  {
    id: "BRV-003", name: "Launch Commerce Center", aliases: ["84 Golden Knights Blvd"],
    developer: [c("InLight Real Estate Partners / DiGeronimo Companies", "inlight-lcc"), c("InLight", "lbr-q3")],
    address: "84 Golden Knights Blvd", parcels: ["23 3501-01-*-22"], city: "Titusville",
    type: "Spec Warehouse",
    acres: [c(10, "inlight-lcc")],
    parts: [
      { name: "Building 1", sf: [c(137000, "inlight-lcc"), c(137000, "lbr-q3"), c(175000, "costar-sub", { reconciled: "CoStar's record; the developer and LBR both say 137,000, and CoStar's under-construction total reconciles once this is corrected" })], stage: [st("Under Construction", "2026-07-09", "inlight-lcc"), st("Under Construction", "2026-07", "costar-sub"), st("Under Construction", "2026-08-21", "fdep-cgd", { note: "dewatering permit FLR20JN22 'Golden Knights Warehouse' on the 10 ac parcel" })], start: [c("2026-07", "costar-sub")], delivery: [c("2027-Q2", "inlight-lcc"), c("2027-07", "costar-sub")] },
    ],
    notes: "Matched on address: CoStar's unnamed 175,000 SF building at 84 Golden Knights Blvd is this project. Developer and LBR say 137,000 SF; preferred value is the developer's.",
  },
  {
    id: "BRV-004", name: "NAP Commerce Park (Shepard Dr)", aliases: ["Shepard Dr. warehouse"],
    developer: [c("North American Properties", "costar-sub")],
    address: "Shepard Dr", city: "Titusville",
    type: "Spec Warehouse",
    parts: [
      { name: "Building", sf: [c(101908, "costar-sub"), c(100800, "matthews-q2-25")], stage: [st("Delivered", "2026-04", "costar-sub")], start: [c("2025-11", "costar-sub")], delivery: [c("2026-04", "costar-sub"), c("2026-Q1", "matthews-q2-25")] },
    ],
  },
  {
    id: "BRV-005", name: "Lockheed Martin D5LE2 Production Facility",
    developer: [c("Lockheed Martin", "lmt-d5")], address: "1103 John Glenn Blvd", addresses: ["Lockheed Martin Titusville campus"], parcels: ["22 3533-00-760"], city: "Titusville",
    type: "Aerospace",
    parts: [
      { name: "Production facility", sf: [c(225000, "lmt-d5"), c(225000, "defnews-2026-09")], stage: [st("Under Construction", "2025-01-31", "lmt-d5"), st("Under Construction", "2025-03-14", "fdep-cgd", { note: "dewatering permit FLR20IA49 'LMC - Florida Production Facility', 5+ ac, on a 14.25 ac parcel" }), st("Under Construction", "2026-09-19", "defnews-2026-09", { note: "'projected to become operational in 2027'" })], delivery: [c("2027", "lmt-d5"), c("2027", "defnews-2026-09")] },
    ],
    notes: "Owner-user defense manufacturing; about 300 jobs. Captive, not leasable supply.",
  },
  {
    id: "BRV-006", name: "Amazon Project Satellite (Titusville)",
    developer: [c("Amazon", "ttv-amazon-tix"), c("Amazon.com Services LLC", "brevard-gis", { role: "owner of record", note: "county GIS parcel layer, 12/2/2026; building value $0 on the 1/1/2026 roll" })], address: "Horizon Dr", addresses: ["6695 Washington Ave"], parcels: ["23 3501-25-I"], city: "Titusville",
    type: "Build-to-Suit",
    acres: [c(24, "ttv-amazon-tix-2", { note: "warehouse portion of the 45 ac Horizon Dr site" }), c(24.66, "brevard-gis", { note: "parcel 23 3501-25-I (vacant industrial land) under the 'Project Satellite' dewatering permit" })],
    parts: [
      { name: "Warehouse", sf: [c(112372, "ttv-amazon-tix-2")], stage: [st("Proposed", "2026-03-23", "ttv-amazon-tix", { note: "plans filed with the water district" }), st("Under Construction", "2026-09-19", "fdep-cgd", { note: "FDEP construction dewatering permit FLR20JP32 'Project Satellite', 5+ ac, issued 9/19/2026 on the 24.66 ac parcel: site work under way" })], delivery: [] },
    ],
    notes: "Horizon Dr, Titusville; land bought for $6.1M Dec 2025. Plans (112,372 SF on 24 of 45 ac) filed with SJRWMD per Talk of Titusville, read in full 12/1/2026; the article says a formal site plan is still to come and Amazon has not confirmed the use (the name and location point to Amazon Leo, not a delivery station). Not in the SJRWMD map-layer pull. No site-plan approval or building permit found yet.",
  },
  {
    id: "BRV-008", name: "Blue Origin Titusville Manufacturing Facility",
    developer: [c("Blue Origin", "ttv-bo-tix")], address: "7980 Grissom Pky", city: "Titusville",
    type: "Aerospace",
    acres: [c(67.33, "ttv-bo-tix")],
    parts: [
      { name: "Phase II building", sf: [c(50000, "ttv-bo-tix")], stage: [st("Approved", "2025-09-26", "ttv-bo-tix", { note: "P&Z preliminary approval" }), st("Approved", "2025-09-23", "tv-cc-2025-09-23", { note: "CUP 8-2025 approved by council" }), st("Approved", "2026-08-27", "hjkc-bo-tix", { note: "existing building in use, 'slated for future expansion'; no construction start reported" })], delivery: [] },
      { name: "Phase III building", sf: [c(142000, "ttv-bo-tix"), c(142000, "tv-cc-2025-09-23")], stage: [st("Approved", "2025-09-23", "tv-cc-2025-09-23")], delivery: [] },
    ],
    notes: "Phase I is light manufacturing in the existing 180,000 SF former Eckler's building (not new supply). 100 employees. Construction status of Phases II and III not confirmed.",
    distinctFrom: ["BRV-001"],
  },
  {
    id: "BRV-009", name: "Draper Titusville Test Facility", aliases: ["6280 Riverfront Center Blvd (51k SF)"],
    developer: [c("Draper", "costar-sub"), c("Draper", "scc-draper")], address: "6280 Riverfront Center Blvd", city: "Titusville", cityBasis: "same street as BRV-002",
    type: "Build-to-Suit", typeBasis: "Draper's own missile-guidance test facility",
    parts: [{ name: "Building", sf: [c(51010, "costar-sub"), c(51010, "scc-draper")], stage: [st("Delivered", "2026-11", "costar-sub"), st("Delivered", "2026-11-17", "scc-draper", { note: "opened" })], start: [c("2024-07", "costar-sub")], delivery: [c("2026-11", "costar-sub")] }],
    distinctFrom: ["BRV-002"],
  },

  // ---------------------------------------------------------------- CENTRAL: Cocoa, Rockledge
  {
    id: "BRV-020", name: "Space Coast Business Park", aliases: ["Smith Development Cocoa", "Grissom Pkwy / Al Kleinfeldt Way"],
    developer: [c("Smith Development", "yahoo-scbp")],
    address: "Grissom Pkwy at Al Kleinfeldt Way", addresses: ["3925 Al Kleinfeldt Way", "3951 Grissom Pky", "3950 Grissom Pky", "3901 Grissom Pky", "3902 Grissom Pky"],
    city: "Cocoa", type: "Spec Warehouse",
    acres: [c(46.5, "yahoo-scbp")],
    totalSf: [c(728188, "costar-sub", { note: "sum of 5 proposed buildings" }), c(720000, "yahoo-scbp", { note: "about" }), c(593076, "jll-scbp", { note: "leasing brochure: 129,928 / 165,510 / 220,482 / 38,578 / 38,578 SF; differs from CoStar's 728,188", superseded: "marketing snapshot (PDF created 3/18/2026); CoStar's building-level records of 11/30/2026 (728,188) are newer and from an equal or better source, and Florida Today (10/2026, about 720,000) agrees with them" })],
    parts: [
      { name: "Bldg 3", address: "3925 Al Kleinfeldt Way", sf: [c(265800, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 2", address: "3951 Grissom Pky", sf: [c(197160, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 1", address: "3950 Grissom Pky", sf: [c(150048, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 4", address: "3901 Grissom Pky", sf: [c(57590, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 5", address: "3902 Grissom Pky", sf: [c(57590, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
    ],
    notes: "Matched: CoStar's five unnamed proposed buildings on Grissom Pky / Al Kleinfeldt Way sum to 728,188 SF, the exact total listings give for Smith Development's Space Coast Business Park. Groundbreaking planned Q1 2027; first buildings from Q4 2027 per Oct 2026 report. Cocoa Ordinance 01-2026 (45.26 ac annexation, east of Grissom Pkwy north of Oxbow Cir) went to council 4/28/2026 (cocoa-nf-2026-04); a meeting summary reports the annexation, Industrial land use and M-2 zoning adopted unanimously. That is zoning, not a site plan, so the buildings stay Proposed. Not mapped: 3925 Al Kleinfeldt Way is not in county parcel data yet (an earlier pin landed on a house lot on Alachua Ave, Titusville). Checked 11/2026 against 3955 Grissom Pky (BRV-027): a neighbour with a different developer and a delivered 10k SF building, not part of this park.",
    distinctFrom: ["BRV-001", "BRV-021", "BRV-027"],
  },
  {
    id: "BRV-021", name: "Grissom Pkwy 48k Warehouse (Sims Crane)",
    developer: [c("Sims Crane & Equipment Co", "costar-sub")], address: "Grissom Pky", city: "Cocoa",
    type: "Build-to-Suit", acres: [c(4.35, "jll-sunpark")],
    parts: [{ name: "Building", sf: [c(48100, "costar-sub"), c(48100, "jll-sunpark")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-03", "costar-sub")], delivery: [c("2027-12", "costar-sub"), c("2027-Q4", "jll-sunpark")] }],
    notes: "Matched on SF and street: JLL's 48,100 SF Grissom Pkwy listing and CoStar's Sims Crane record.",
  },
  {
    id: "BRV-022", name: "Diamondback Industrial Complex", aliases: ["DBI", "Diamondback Firearms"],
    developer: [c("Diamondback Firearms", "costar-sub"), c("BTGM, LLC (ERP applicant)", "sjrwmd-erp", { role: "permit applicant" })],
    address: "3445 Grissom Pky", city: "Cocoa", type: "Manufacturing",
    acres: [c(29.25, "sjrwmd-erp")],
    parts: [
      { name: "DBI building", sf: [c(180000, "costar-sub")], stage: [st("Delivered", "2025-01", "costar-sub")], start: [c("2023-01", "costar-sub")], delivery: [c("2025-01", "costar-sub")] },
      { name: "Pending ERP modification (108896-5)", sf: [], stage: [st("Proposed", "2026-11-30", "sjrwmd-erp", { note: "ERP Individual, pending" })], delivery: [] },
    ],
    links: ["https://permitting.sjrwmd.com/ep/#/prmtInfo?offclId=108896&seqNo=5"],
    notes: "Pending ERP may be an expansion or a modification of the built site; SF unknown.",
  },
  {
    id: "BRV-023", name: "Oxbow Circle Industrial (Grissom Ridge)", aliases: ["Grissom Ridge Commerce Park"],
    developer: [c("Grissom Work Bays & Storage", "costar-sub")],
    address: "Oxbow Cir", addresses: ["3092 Oxbow Cir", "3081 Oxbow Cir", "3051 Oxbow Cir"], city: "Cocoa",
    type: "Flex",
    parts: [
      { name: "3092 Oxbow Cir", sf: [c(38000, "costar-sub"), c(38000, "lbr-q3")], stage: [st("Delivered", "2026-06", "costar-sub")], delivery: [c("2026-06", "costar-sub")] },
      { name: "3081 Oxbow Cir (Grissom Ridge Commerce Park)", sf: [c(20952, "costar-sub")], stage: [st("Delivered", "2025-07", "costar-sub")], delivery: [c("2025-07", "costar-sub")] },
      { name: "3051 Oxbow Cir", sf: [c(21000, "costar-sub")], stage: [st("Delivered", "2025-07", "costar-sub")], delivery: [c("2025-07", "costar-sub")] },
    ],
    notes: "3092 Oxbow Cir: Relativity Space leased 38,000 SF (Aug 2026, LBR).",
    distinctFrom: ["BRV-027"],
  },
  {
    id: "BRV-024", name: "Ideal Business Center",
    developer: [c("Ideal Business Center", "costar-sub")], address: "3500 US Hwy 1", city: "Cocoa",
    type: "Flex",
    parts: [{ name: "Campus (1 two-story bldg + 15 detached units)", sf: [c(45520, "costar-sub"), c(45520, "listing-ideal")], stage: [st("Under Construction", "2023-01", "costar-sub")], delivery: [c("2027-01", "costar-sub"), c("2026-Q4", "listing-ideal")] }],
    notes: "Not mapped: the only 3500 US-1 parcel in county data is a 2.44 ac retail store in unincorporated Brevard, which does not fit a 16-building campus (an earlier pin landed on a house on Nicklaus Dr, Titusville). City is CoStar's and listings' 'Cocoa'; not confirmed against city limits.",
  },
  {
    id: "BRV-025", name: "Eyster Commons Industrial Park", aliases: ["Dr. Joe Lee Smith Dr buildings 2-8"],
    developer: [c("Brevard Construction Co", "costar-sub")],
    address: "Dr. Joe Lee Smith Dr", addresses: ["200 Dr. Joe Lee Smith Dr", "300 Dr. Joe Lee Smith Dr", "400 Dr. Joe Lee Smith Dr", "500 Dr. Joe Lee Smith Dr", "600 Dr. Joe Lee Smith Dr", "700 Dr. Joe Lee Smith Dr", "800 Dr. Joe Lee Smith Dr"],
    city: "Rockledge", type: "Flex",
    totalSf: [c(125388, "costar-sub", { note: "CoStar park record" }), c(93632, "costar-sub", { note: "sum of CoStar's separate Bldg 2-8 records (7 x 13,376)", reconciled: "CoStar lists the park and its Buildings 2-8 separately (a double count); counted once at the park figure" })],
    parts: [{ name: "Park (8 small-bay condo buildings)", sf: [c(125388, "costar-sub")], stage: [st("Under Construction", "2025-04-16", "fdep-noi", { note: "construction NOI FLR10XP16, 5+ ac" }), st("Under Construction", "2025-07", "costar-sub"), st("Under Construction", "2026-10", "listing-eyster")], start: [c("2025-07", "costar-sub")], delivery: [c("2027-01", "costar-sub"), c("2027-01", "listing-eyster")] }],
    notes: "DOUBLE COUNT IN COSTAR: CoStar lists the 125,388 SF park and also Buildings 2-8 (13,376 SF each, 93,632 SF) as separate under-construction records. Counted once here, at the park figure.",
  },
  {
    id: "BRV-026", name: "1006 Viera Blvd Flex",
    developer: [c("SWTP Enterprises LLC (owner); W+J Construction", "costar-sub")], address: "1006 Viera Blvd", city: "Rockledge",
    type: "Flex",
    parts: [{ name: "Building", sf: [c(13778, "costar-sub")], stage: [st("Delivered", "2026-09", "costar-sub")], delivery: [c("2026-09", "costar-sub")] }],
  },
  {
    id: "BRV-027", name: "Grissom Pky Small Industrial (3955 and 3250)",
    developer: [c("Kroeger & Co. Commercial Real Estate (3955); Air Products (3250)", "costar-sub")],
    address: "Grissom Pky", addresses: ["3955 Grissom Pky", "3250 Grissom Pky"], city: "Cocoa", type: "Flex",
    parts: [
      { name: "3955 Grissom Pky", sf: [c(10000, "costar-sub")], stage: [st("Delivered", "2026-08", "costar-sub")], delivery: [c("2026-08", "costar-sub")] },
      { name: "3250 Grissom Pky (Air Products)", type: "Build-to-Suit", sf: [c(10000, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2026-12", "costar-sub")], delivery: [c("2028-09", "costar-sub")] },
    ],
  },
  {
    id: "BRV-028", name: "Cocoa 11 Truck, Boat, RV and Equipment Storage",
    developer: [c("Rocky Water Cocoa, LLC (ERP applicant)", "sjrwmd-erp")], address: "Cocoa", city: "Cocoa", cityBasis: "project name",
    type: "IOS", acres: [c(11.36, "sjrwmd-erp")],
    parts: [{ name: "Storage yard", sf: [], stage: [st("Proposed", "2026-11-30", "sjrwmd-erp", { note: "ERP 197207-2 pending" })], delivery: [] }],
    links: ["https://permitting.sjrwmd.com/ep/#/prmtInfo?offclId=197207&seqNo=2"],
    notes: "Outdoor storage: land, little or no building SF.",
  },

  // ---------------------------------------------------------------- SOUTH: Melbourne
  {
    id: "BRV-040", name: "Harbour Logistics Center",
    developer: [c("Tres III LLC / Harbour Logistics", "costar-sub")],
    address: "N John Rodes Blvd", city: "Melbourne", type: "Build-to-Suit",
    acres: [c(46, "ft-harbour")],
    totalSf: [c(530000, "ft-harbour")],
    parts: [
      { name: "Bldg 1 (Coastal Mechanical Services HQ, pre-leased)", type: "Build-to-Suit", sf: [c(154000, "costar-sub"), c(154000, "gs-coastal"), c(154000, "lbr-q3")], stage: [st("Approved", "2025-05", "ft-harbour"), st("Under Construction", "2026-08", "costar-sub")], start: [c("2026-08", "costar-sub")], delivery: [c("2027-04", "costar-sub")] },
      { name: "Bldg 2 (Extant Aerospace manufacturing)", type: "Aerospace", sf: [c(376000, "costar-sub"), c(376000, "scd-extant")], stage: [st("Under Construction", "2026-07", "scd-extant"), st("Under Construction", "2026-08", "costar-sub")], start: [c("2026-08", "costar-sub")], delivery: [c("2027-04", "costar-sub")] },
    ],
    notes: "Both buildings are committed to users, so neither adds leasable spec space. The C&W brochure showed Q1 2026 delivery for Bldg 1 (stale; not used). Extant plans a further ~120,000 SF expansion (not counted; no stage evidence).",
  },
  {
    id: "BRV-041", name: "TruLogics Distribution Center", aliases: ["Melbourne Distribution Center", "Opportunity Drive"],
    developer: [c("Trusot Development", "costar-sub"), c("Trusot Development", "costar-news-trusot"), c("Smith Development", "lbr-q3", { note: "LBR names Smith Development; no other source does. The parcel's owner of record is SDH Melbourne BP LLC (county GIS, 12/2/2026), which no public source ties to either firm; ask LBR" })],
    address: "Opportunity Dr at North Dr", addresses: ["4035 Opportunity Dr"], parcels: ["27 3626-00-2"], city: "Melbourne", type: "Spec Warehouse",
    acres: [c(40, "trulogics-flyer"), c(40, "brevard-gis", { note: "parcel 27 3626-00-2, DOR 4000 vacant industrial; owner of record SDH Melbourne BP LLC" })],
    totalSf: [c(583440, "trulogics-flyer"), c(583440, "costar-sub", { note: "sum of 3 buildings" })],
    parts: [
      { name: "Bldg 1", sf: [c(194480, "costar-sub"), c(194000, "lbr-q3")], stage: [st("Under Construction", "2026-06", "costar-sub"), st("Under Construction", "2026-06", "costar-news-trusot")], start: [c("2026-06", "costar-sub")], delivery: [c("2027-03", "costar-sub"), c("2027-Q1", "lbr-q3"), c("2027-Q1", "trulogics-flyer"), c("mid-2027", "costar-news-trusot")] },
      { name: "Bldg 2", sf: [c(194480, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-09", "costar-sub")], delivery: [c("2028-02", "costar-sub")] },
      { name: "Bldg 3", sf: [c(194480, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-09", "costar-sub")], delivery: [c("2028-02", "costar-sub")] },
    ],
    notes: "Matched: LBR's 'Melbourne Distribution Center, Smith Development, 194k SF, delivery Q1 2027' is the same building as CoStar's Trusot Bldg 1 on Opportunity Dr (same SF, same timing). Developer conflict flagged. $22.3M construction loan (Grupo Trusot). First spec industrial on the Space Coast in a decade per CoStar News.",
  },
  {
    id: "BRV-042", name: "Digital Light Drive Warehouse", aliases: ["Digital Light Crossings (Build-to-Suit)"],
    developer: [c("Charter School Properties Inc. (owner of record)", "costar-sub", { superseded: "prior owner; the county parcel layer (12/2/2026) shows both site parcels owned by Twenty Rockets Asset Trust and no parcels for Charter School Properties" }), c("Twenty Rockets Asset Trust (owner / applicant)", "mel-pz-2026-11-19"), c("Twenty Rockets Asset Trust Series 2026-2 (owner of record)", "brevard-gis", { note: "parcels 27 3623-77-B-32 (8.35 ac) and 27 3623-76-B-A (5.89 ac), both vacant industrial land" })], address: "Digital Light Dr (north side)", parcels: ["27 3623-77-B-32", "27 3623-76-B-A"], city: "Melbourne",
    type: "Spec Warehouse", typeBasis: "PLAN2026-0009 is two warehouse buildings with no named user",
    acres: [c(14.23, "mel-pz-2026-11-19")],
    parts: [{ name: "Two warehouse buildings", sf: [c(150000, "costar-sub", { superseded: "listing figure for a build-to-suit; replaced by the 11/2026 site plan PLAN2026-0009" }), c(150000, "listing-digital", { note: "up to", superseded: "listing figure; replaced by PLAN2026-0009" }), c(209952, "mel-pz-2026-11-19", { note: "two single-story buildings of 104,976 SF each" })], stage: [st("Proposed", "2026-11-30", "costar-sub"), st("Proposed", "2026-11-19", "mel-pz-2026-11-19", { note: "site plan PLAN2026-0009 heard by P&Z, staff recommend approval with conditions; vote not yet posted" })], start: [c("2027-07", "costar-sub")], delivery: [c("2028-03", "costar-sub")] }],
    notes: "Site history (staff report): a 2020 site plan for 117,025 SF (Digital Light Drive Crossings) stalled after clearing and expired; a 2024 plan for a 55,555 SF HVAC assembly plant plus boat/RV storage was withdrawn. The 11/2026 plan is two 104,976 SF warehouses on 14.23 ac zoned M-1.",
  },
  {
    id: "BRV-043", name: "Dassault Falcon Jet MRO Facility",
    developer: [c("Dassault Falcon Jet", "dassault-pr")], address: "Melbourne Orlando International Airport", city: "Melbourne",
    type: "Aerospace",
    parts: [{ name: "MRO hangar and shops", sf: [c(200000, "avweek-dassault")], stage: [st("Delivered", "2025-10-14", "dassault-pr")], delivery: [c("2025-10", "dassault-pr")] }],
    notes: "SF varies by source: 175,000 (2023 coverage), 200,000 (Aviation Week), 228,568 MRO + 52,222 paint hangar (site plan), ~250,000 (Investment Monitor). Captive.",
  },
  {
    id: "BRV-044", name: "Northrop Grumman Engineering Facility", aliases: ["Project Daisy", "Building 250"],
    developer: [c("Northrop Grumman", "defpost-northrop")], address: "Northrop Grumman Melbourne campus at MLB", city: "Melbourne",
    type: "Office/R&D", excluded: "Office / engineering building, not industrial space",
    parts: [{ name: "Engineering building (Building 250)", sf: [c(300000, "defpost-northrop"), c(300000, "lbr-q3")], stage: [st("Delivered", "2026-08", "defpost-northrop")], delivery: [c("2026-08", "defpost-northrop")] }],
    notes: "MERGED: 'Project Daisy' at MLB is this building. Site plan: 303,600 SF office plus 17,000 SF high bay on a 15.3 ac lease option (city approval ~11/12/2024, per press summaries found by the Space Florida research pass). Office, so excluded from industrial totals.",
  },
  {
    id: "BRV-046", name: "Project Sky (MLB ground lease)",
    developer: [c("Undisclosed aeronautical company; Melbourne Airport Authority (lessor)", "scc-sky")], address: "NW side of MLB, north of General Aviation Dr", city: "Melbourne",
    type: "Aerospace", acres: [c(30, "scc-sky")],
    parts: [{ name: "Ground lease", entitlement: true, sf: [], stage: [st("Approved", "2026-09-23", "scc-sky", { note: "39-year lease approved" })], delivery: [] }],
    distinctFrom: ["BRV-047"],
  },
  {
    id: "BRV-047", name: "Project Autobahn (MLB)",
    developer: [c("Undisclosed aerospace / defense company; Melbourne Airport Authority (lessor)", "flying-autobahn")], address: "176-ac MLB parcel", city: "Melbourne",
    type: "Aerospace", acres: [c(176.36, "flying-autobahn")],
    parts: [{ name: "Lease options", entitlement: true, sf: [], stage: [st("Proposed", "2026-02", "flying-autobahn", { note: "lease options only" })], delivery: [] }],
  },
  {
    id: "BRV-048", name: "Melbourne Small Industrial (Atlantis Rd, Sonny Dale Dr, Aurora Rd)",
    developer: [], address: "Melbourne", addresses: ["676 Atlantis Rd", "672 Atlantis Rd", "6940 Sonny Dale Dr", "2324 Aurora Rd"], city: "Melbourne", type: "Flex",
    parts: [
      { name: "676 Atlantis Rd", sf: [c(14000, "costar-sub")], stage: [st("Delivered", "2026-07", "costar-sub")], delivery: [c("2026-07", "costar-sub")] },
      { name: "672 Atlantis Rd", sf: [c(16000, "costar-sub")], stage: [st("Delivered", "2025-01", "costar-sub")], delivery: [c("2025-01", "costar-sub")] },
      { name: "6940 Sonny Dale Dr", sf: [c(6000, "costar-sub")], stage: [st("Delivered", "2026-03", "costar-sub")], delivery: [c("2026-03", "costar-sub")] },
      { name: "2324 Aurora Rd", sf: [c(20000, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2026-11", "costar-sub")], delivery: [c("2027-11", "costar-sub")] },
    ],
    notes: "Grouped small buildings; each part is its own CoStar record. 2324 Aurora Rd owner is an individual (not recorded).",
  },

  // ---------------------------------------------------------------- SOUTH: West Melbourne
  {
    id: "BRV-060", name: "Amazon Project Zeppelin",
    developer: [c("Amazon", "scd-zeppelin")], address: "West of I-95 near US 192 / St. Johns Heritage Pkwy", city: "West Melbourne",
    type: "Build-to-Suit",
    acres: [c(117, "scd-zeppelin", { note: "city records" })],
    totalSf: [c(2261088, "wm-projlist-2026-10", { note: "city project list: industrial warehouse SF for the Gateway master plan, plus 55,250 SF commercial" })],
    parts: [{ name: "Fulfillment building", sf: [c(652000, "scd-zeppelin", { superseded: "pre-amendment plan; the 12/16/2025 amended master plan widened the footprint (wm-cc-2025-12-16)" }), c(1200000, "wfit-zeppelin", { note: "about, 60 ft tall" }), c(1200000, "ft-zeppelin-2026-05", { note: "per search summary; 82.4 ac Amazon site, 739 car / 401 truck spaces" }), c(1200000, "s321-zeppelin", { note: "'1.2-million-square-foot first-mile distribution center'" })], stage: [st("Proposed", "2025-05-14", "scd-zeppelin"), st("Approved", "2025-12-17", "cp-zeppelin", { note: "amended master plan, 6-1" }), st("Approved", "2026-08-12", "wm-pz-2026-08-12", { note: "site plan submitted" })], delivery: [] }],
    notes: "About 1,000 jobs. SF conflict: 652k (2025) vs ~1.2M (May 2026 coverage of the expanded footprint). The 652k figure predates the 12/16/2025 amended master plan: per the council minutes (wm-cc-2025-12-16) Amazon lowered the roof (55 ft at its highest), dropped the multi-height design for a typical single-level warehouse and widened the footprint; Acquest keeps ~14 ac / ~55,000 SF of commercial on US 192. The minutes give no building SF; the 652k claims are marked superseded and the ~1.2M press figure is shown until the submitted site plan (8/2026) confirms SF. No construction start found. Captive (Amazon-occupied), but the largest single South Brevard project; it competes for labor, trucks and land near John Rodes / I-95.",
  },
  {
    id: "BRV-061", name: "West Melbourne Business Center", aliases: ["U.S. 192 Business Center", "205 Coastal Ln"],
    developer: [c("West Melbourne Business Center, LLC", "sjrwmd-erp", { role: "permit applicant" }), c("GPK Property Management / Avid Asset Management", "costar-sub")],
    address: "205 Coastal Ln", city: "West Melbourne", type: "Flex",
    acres: [c(16.45, "sjrwmd-erp"), c(16.44, "wm-boa-2025-10-23")],
    parts: [
      { name: "Building 1", sf: [c(33024, "costar-sub")], stage: [st("Delivered", "2026-03", "costar-sub")], delivery: [c("2026-03", "costar-sub")] },
      { name: "Building 2", sf: [c(23424, "costar-sub")], stage: [st("Delivered", "2026-01", "costar-sub")], delivery: [c("2026-01", "costar-sub")] },
      { name: "Buildings 3 and 4", sf: [c(49320, "wm-boa-2025-10-23", { est: true, basis: "applicant's 4-building total 105,768 SF less delivered Bldgs 1-2 (56,448 SF)" }), c(51720, "wm-projlist-2026-10", { est: true, basis: "city project list total 108,168 SF less delivered Bldgs 1-2 (56,448 SF)" })], stage: [st("Proposed", "2026-11-30", "sjrwmd-erp", { note: "ERP 100953-3 pending" }), st("Approved", "2025-10-23", "wm-boa-2025-10-23", { note: "CUP-2025-03 approved 6-0; final plat to council 2/3/2026" })], delivery: [] },
    ],
    totalSf: [c(105768, "wm-boa-2025-10-23", { note: "4 buildings, applicant letter" }), c(108168, "wm-projlist-2026-10", { note: "4 buildings, city project list" })],
    links: ["https://permitting.sjrwmd.com/ep/#/prmtInfo?offclId=100953&seqNo=3"],
    notes: "Matched on applicant and address: SJRWMD's 'U.S. 192 Business Center', CoStar's two delivered buildings at 205 Coastal Ln, and West Melbourne CUP-2025-03 (G.T. Kelly General Contractors) are one 4-building park on 16.44 ac (M-1). Bldgs 3-4 SF is derived from the stated park total, so it is marked as an estimate.",
  },

  // ---------------------------------------------------------------- SOUTH: Palm Bay, Malabar
  {
    id: "BRV-080", name: "L3Harris Satellite Integration and Test Facility (Building 31)",
    developer: [c("L3Harris", "l3h-2025-08")], address: "L3Harris Palm Bay campus", city: "Palm Bay", type: "Aerospace",
    parts: [{ name: "Building 31", sf: [c(94000, "l3h-2025-08")], stage: [st("Delivered", "2025-08-21", "l3h-2025-08")], delivery: [c("2025-08", "l3h-2025-08")] }],
    notes: "$100M. CoStar shows a separate 50,000 SF L3Harris building at 2400 Palm Bay Rd NE delivered Mar 2025 (BRV-082).",
    distinctFrom: ["BRV-082"],
  },
  {
    id: "BRV-081", name: "L3Harris Advanced Microelectronics Facility",
    developer: [c("L3Harris", "l3h-2024-12")], address: "L3Harris Palm Bay campus", city: "Palm Bay", type: "Aerospace",
    parts: [{ name: "Cleanroom facility", sf: [c(98000, "l3h-2024-12")], stage: [st("Approved", "2024-12", "l3h-2024-12"), st("Under Construction", "2026-09", "l3h-factsheet")], delivery: [] }],
    distinctFrom: ["BRV-080", "BRV-082"],
  },
  {
    id: "BRV-082", name: "2400 Palm Bay Rd NE (L3Harris)",
    developer: [c("L3Harris Technologies", "costar-sub")], address: "2400 Palm Bay Rd NE", city: "Palm Bay", type: "Aerospace",
    parts: [{ name: "Building", sf: [c(50000, "costar-sub")], stage: [st("Delivered", "2025-03", "costar-sub")], start: [c("2024-01", "costar-sub")], delivery: [c("2025-03", "costar-sub")] }],
    distinctFrom: ["BRV-080"],
  },
  {
    id: "BRV-083", name: "Foundation Commerce Center",
    developer: [c("American Network Commercial, Inc.", "costar-sub")], address: "1540 Foundation Park Blvd SE", addresses: ["1520 Foundation Pkwy", "1524 Foundation Park Blvd"], parcels: ["29 3709-00-23"], city: "Palm Bay",
    type: "Flex", acres: [c(21.5, "listing-foundation"), c(21.1957, "listing-foundation")],
    parts: [
      { name: "Phase I", sf: [c(43001, "costar-sub"), c(43001, "listing-foundation")], stage: [st("Under Construction", "2026-01-30", "fdep-cgd", { note: "dewatering permit FLR20IY07 'Foundation Industrial Complex' on the 21.12 ac parcel (site work)" }), st("Under Construction", "2026-10", "costar-sub")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-03", "costar-sub")] },
      { name: "Phase II (BTS 50,000 to 250,000 SF)", entitlement: true, sf: [], stage: [st("Proposed", "2026-10-01", "listing-foundation")], delivery: [] },
    ],
  },
  {
    id: "BRV-084", name: "Palm Bay Flex Business Park",
    developer: [], address: "1411 Clearmont St NE", addresses: ["1421 Clearmont St NE"], city: "Palm Bay", type: "Flex",
    parts: [{ name: "16 flex condo units", sf: [c(28800, "costar-sub"), c(28800, "listing-pbflex")], stage: [st("Under Construction", "2026-04", "costar-sub")], start: [c("2026-04", "costar-sub")], delivery: [c("2027-01", "costar-sub"), c("2026-11", "listing-pbflex")] }],
  },
  {
    id: "BRV-085", name: "1922 Palm Bay Rd NE",
    developer: [], address: "1922 Palm Bay Rd NE", city: "Palm Bay", type: "Flex",
    parts: [{ name: "Building", sf: [c(10000, "costar-sub")], stage: [st("Delivered", "2026-10", "costar-sub")], delivery: [c("2026-10", "costar-sub")] }],
    distinctFrom: ["BRV-082"],
  },
  {
    id: "BRV-111", name: "2161 Franklin Dr NE (SEI Industrial Park)", aliases: ["SEI Industrial", "2165 Franklin Dr NE"],
    developer: [], address: "2161 Franklin Dr NE", addresses: ["2165 Franklin Dr NE"], city: "Palm Bay", type: "Flex", typeBasis: "multi-tenant warehouse leased in 1,750 SF units",
    acres: [c(1.61, "listing-2161-franklin")],
    parts: [{ name: "Building", sf: [c(12250, "listing-2161-franklin")], stage: [st("Delivered", "2024", "listing-2161-franklin", { note: "listings say completed 2024; month not stated" })], delivery: [c("2024", "listing-2161-franklin")] }],
    notes: "Found 12/1/2026 while checking CoStar's 2024 deliveries, which the tracker was missing. Listing sites only (some show it as 2165 Franklin Dr NE); not checked against BCPAO or CoStar. Port Malabar Industrial Park area.",
  },
  {
    id: "BRV-086", name: "Emerald Lakes Phase II Logistics Entitlement",
    developer: [c("DRP Solaris FL 2, LLC (Lennar entity)", "pb-emerald")], address: "St. Johns Heritage Pkwy at I-95", city: "Palm Bay",
    type: "Spec Warehouse", acres: [c(829.27, "pb-emerald", { note: "whole Phase II, mixed use" })],
    parts: [{ name: "Logistics uses (no SF stated)", entitlement: true, sf: [], stage: [st("Approved", "2026-09-03", "pb-emerald", { note: "FD25-00002; confirm logistics language passed" })], delivery: [] }],
    notes: "Entitlement for warehousing, IOS and truck terminals near I-95 / Heritage Pkwy (Emerald Lakes West, west of I-95). Not counted in SF. Checked 12/2026: 'Emerald Lakes East Phase I' (FD26-00001, Excess Land Investment LLC, ~251 ac east of I-95; P&Z 10/7/2026, council 10/15/2026) is separate land in the same PUD and mostly commercial, office, research and hotel (1,106,700 SF nonresidential, 652 units); no warehouse share stated, so it is not tracked (pb-pz-2026-10-07, palmbayer-2026-10-07).",
  },
  {
    id: "BRV-087", name: "Adelon Flex Space at Malabar",
    developer: [c("Babcock and Malabar LLC (ERP applicant)", "sjrwmd-erp")], address: "Babcock St at Malabar Rd area", city: "Palm Bay", cityBasis: "applicant name points to Babcock St / Malabar Rd; verify jurisdiction (Palm Bay vs Malabar)",
    type: "Flex", acres: [c(31.43, "sjrwmd-erp")],
    parts: [{ name: "Flex campus", sf: [], stage: [st("Proposed", "2026-11-30", "sjrwmd-erp", { note: "ERP 127414-3 pending" })], delivery: [] }],
    links: ["https://permitting.sjrwmd.com/ep/#/prmtInfo?offclId=127414&seqNo=3"],
    notes: "Found only in SJRWMD; not in CoStar. 31 ac of flex is material for South Brevard; SF unknown.",
  },

  // ---------------------------------------------------------------- SPACEPORT (federal / Space Florida land)
  {
    id: "BRV-100", name: "Blue Origin Project Horizon",
    developer: [c("Blue Origin (Space Florida co-applicant)", "spacefl-horizon")], address: "Exploration Park / Rocket Park, Merritt Island", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Upper-stage factory", sf: [c(800000, "jmco-horizon", { superseded: "round figure from the early 2026 permit filings; Space Florida's 5/20/2026 announcement states 830,000" }), c(830000, "spacefl-horizon", { note: "'an estimated 830,000-square-foot' facility (the developer's estimate)" }), c(800000, "ttv-horizon", { superseded: "round figure from the early 2026 permit filings; Space Florida's 5/20/2026 announcement states 830,000" })], stage: [st("Proposed", "2026-02-24", "ttv-horizon", { note: "permits filed with SJRWMD" }), st("Permitted", "2026-03-26", "jmco-horizon", { note: "SJRWMD permit reported in trade press" }), st("Under Construction", "2026-03-06", "ns13-horizon", { note: "stormwater site work under way on the southern part of the campus" }), st("Under Construction", "2026-09", "nsf-cape-2026-09", { note: "building at foundation stage, footprint visible (search summary only)" })], delivery: [] }],
    notes: "$600M, 500 jobs; 31 ac south of 8082 Space Commerce Way (Exploration Park). Space Florida approved up to $24.2M SIP (6/2/2026). No groundbreaking announced, but site work began 3/2026 and the building was at foundation stage by 9/2026. An FDEP 5+ ac construction NOI for 'blue origin, llc' was issued 7/30/2026 (site not confirmed as Horizon). FDEP dewatering permits 'Blue Origin' (8/10/2026) and 'Blue Origin GS1' (10/3/2026) sit on the 139 ac campus parcel at 8082 Space Commerce Way; also not confirmed as Horizon.",
    distinctFrom: ["BRV-101"],
  },
  {
    id: "BRV-101", name: "Blue Origin Payload Processing Facility",
    developer: [c("Blue Origin", "ns13-bo-ppf")], address: "Cape Canaveral Space Force Station, Space Launch Complex 18", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Facility", sf: [c(120000, "ns13-bo-ppf", { superseded: "groundbreaking press figure; the Space Florida board packet of 9/10/2026 states 125,000" }), c(125000, "spacefl-bod-2026-09", { note: "140 ft tall; $2.5M SIP" }), c(120000, "wftv-ppf-2026-09", { superseded: "groundbreaking press figure; the Space Florida board packet of 9/10/2026 states 125,000" })], stage: [st("Under Construction", "2026-08-31", "ns13-bo-ppf"), st("Under Construction", "2026-08-31", "ns13-ppf-2026-08", { note: "groundbreaking" })], delivery: [c("2027-12", "ns13-bo-ppf"), c("early 2028", "ns13-bo-ppf", { note: "WFTV" }), c("2027-12", "ns13-ppf-2026-08", { note: "'expected to be completed by December 2027'" }), c("early 2028", "wftv-ppf-2026-09", { note: "'expects the new facility to open in early 2028'" })] }],
    notes: "At Space Launch Complex 18 (Spectrum News 13 and Aviation Week); WFTV's 'Launch Complex 36' is Blue Origin's New Glenn pad. Cost reported as $80M and $160M. Space Florida's materials describe a 125,000 SF, 140 ft building; press says 120,000 SF.",
  },
  {
    id: "BRV-102", name: "All Points Spaceport Logistics and Spacecraft Processing Centers",
    developer: [c("All Points Logistics", "allpoints-pr")], address: "KSC, south of the VAB near Schwartz Rd", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", acres: [c(64, "allpoints-pr")],
    parts: [
      { name: "Spaceport Logistics Center", type: "Spec Warehouse", sf: [c(266000, "allpoints-pr"), c(266000, "allpoints-2026-04"), c(266000, "expeditors-2026-11")], stage: [st("Approved", "2026-04-15", "allpoints-pr", { note: "NASA enhanced use lease signed" }), st("Approved", "2026-04-16", "allpoints-2026-04"), st("Approved", "2026-11-18", "expeditors-2026-11", { note: "still described as planned" })], delivery: [c("2027-12", "allpoints-pr"), c("end of 2027", "allpoints-2026-04"), c("end of 2027", "expeditors-2026-11")] },
      { name: "Spacecraft Processing Center", sf: [c(275000, "allpoints-pr", { superseded: "April 2026 figure; the Expeditors / All Points release of 11/18/2026 gives 260,000" }), c(275000, "allpoints-2026-04", { superseded: "April 2026 figure; the Expeditors / All Points release of 11/18/2026 gives 260,000" }), c(260000, "expeditors-2026-11", { note: "'adjacent 260,000-square-foot Spacecraft Processing Center'" })], stage: [st("Approved", "2026-04-15", "allpoints-pr"), st("Approved", "2026-04-16", "allpoints-2026-04"), st("Approved", "2026-11-18", "expeditors-2026-11")], delivery: [] },
    ],
    notes: "Multi-user, privately financed; the logistics center is the closest thing to spec space on federal land. All Points (4/2026) planned to begin construction in 2026; Expeditors' 11/18/2026 release (partner in the logistics center) still describes both as planned, on 65 ac, and gives the processing center as 260,000 SF.",
  },
  {
    id: "BRV-103", name: "SpaceX Gigabay (Florida)",
    developer: [c("SpaceX", "se-gigabay")], address: "KSC, Roberts Rd area", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Gigabay", sf: [c(815000, "se-gigabay"), c(815000, "tmw-gigabay", { note: "'more than 815,000 square feet of workspace across multiple levels'" })], stage: [st("Under Construction", "2025-01-31", "se-gigabay"), st("Under Construction", "2026-05-09", "ft-gigabay-2026-05", { note: "still rising; 380 ft tall" }), st("Under Construction", "2026-11-28", "tmw-gigabay", { note: "exterior nearly complete, interior fit-out under way" })], delivery: [c("2026-08", "se-gigabay", { note: "FAA documents" }), c("end of 2026", "se-gigabay"), c("end of 2026", "sec-spacex-s1a", { note: "'by late 2026'" }), c("2026-12", "tmw-gigabay", { note: "the page's own estimate" }), c("2026-08", "ft-gigabay-2026-05", { note: "construction expected to last until August 2026" })] }],
    notes: "No source confirms completion as of 12/1/2026. SpaceX's June 2026 S-1/A targets late 2026; a contractor project page (11/2026) has the exterior nearly complete and interior fit-out under way. A Florida Tech professor quoted in May 2026 called a 2026 Florida Starship debut increasingly uncertain.",
    distinctFrom: ["BRV-104"],
  },
  {
    id: "BRV-104", name: "SpaceX Florida Starfactory",
    developer: [c("SpaceX", "nsf-starfactory")], address: "KSC", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", excluded: "Press report only: no rezoning, site plan, ERP or permit found, so it does not meet the Proposed stage. Re-add when a filing appears.",
    parts: [{ name: "Factory", sf: [c(1500000, "nsf-starfactory", { note: "one report" })], stage: [st("Proposed", "2025-04", "nsf-starfactory")], delivery: [] }],
    notes: "Single source: the 1.5M SF figure is one April 2025 NASASpaceflight report (planned, about 50% larger than the Starbase Starfactory). Rechecked 11/2026: no permit, ERP, NOI or report of construction found for the building itself; the active work at Roberts Rd is the Gigabay (BRV-103). NASA's preliminary draft EA (10/13/2026) covers ~400 ac of new SpaceX campus around Roberts Rd (manufacturing, warehouses, payload processing, a test stand; ~3,300 workers by 2045) and is not yet approved (wesh-spacex-ea). Treat SF and timing as low confidence.",
  },
  {
    id: "BRV-105", name: "Amazon Leo (Kuiper) Support Facility",
    developer: [c("Amazon", "amazon-kuiper")], address: "Launch and Landing Facility, KSC", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Secondary support facility", sf: [c(42000, "amazon-kuiper"), c(42000, "fcc-leo-2026-01", { note: "'a 42,000 square-foot secondary support site'" })], stage: [st("Under Construction", "2024-08", "amazon-kuiper"), st("Under Construction", "2025-02-06", "fdep-noi", { note: "construction NOI 'Project Kuiper SPOC', 5+ ac" }), st("Under Construction", "2025-07-24", "amazon-kuiper-2025-07"), st("Delivered", "2026-01-30", "fcc-leo-2026-01", { note: "FCC filing says Amazon 'has also added' the site; finished between 7/2025 and 1/2026, exact date not stated" })], delivery: [c("2025-Q1", "amazon-kuiper", { superseded: "planned date; Amazon reported the site still under construction 7/24/2025 and the FCC filing of 1/30/2026 reports it added" })] }],
    notes: "Built: under construction 7/2025 (Amazon); described as added by Amazon's 1/30/2026 FCC filing. The delivered date is the filing date, an upper bound.",
  },
  {
    id: "BRV-106", name: "Relativity Space Terran R Expansion (KSC tract)", aliases: ["Project Forge (KSC factory site)"],
    developer: [c("Relativity Space (Space Florida sublease)", "spacefl-relativity")], address: "KSC, NE end of former shuttle landing facility", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", acres: [c(239, "yahoo-relativity")],
    parts: [{ name: "Manufacturing, payload processing and test", entitlement: true, sf: [], stage: [st("Proposed", "2026-07-21", "spacefl-relativity"), st("Approved", "2026-12-10", "ft-relativity-2026-12", { note: "Space Florida board voted unanimously to complete negotiations and enter a 30-year sublease (with renewals) of about 239 ac; preconstruction environmental permitting in final stages" }), st("Approved", "2026-12-10", "sfn-relativity-2026-12", { note: "sublease approved; site 'working under the working name Project Forge'" })], delivery: [] }],
    notes: "$565M initial phase, 590 jobs. Terran R factory northeast of the former Shuttle Landing Facility. Spaceflight Now (12/11/2026) calls the 239 ac site 'Project Forge', the name also on the 9/2026 FDOT / Space Florida funding agreements (BRV-110). No building SF published; the 12/10/2026 board packet was not posted as of 12/11. Stays on the watch list until a building size and a filing appear.",
  },
  {
    id: "BRV-107", name: "Project Beep (Exploration Park)",
    developer: [c("Undisclosed aerospace company", "yahoo-beep")], address: "Exploration Park, Merritt Island", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", acres: [c(25, "yahoo-beep")],
    parts: [{ name: "Campus", entitlement: true, sf: [], stage: [st("Approved", "2025-05-28", "spacefl-ic-2025-03", { note: "board authorized 30-year lease; tenant builds; no SF disclosed" })], delivery: [] }],
  },

  {
    id: "BRV-108", name: "CesiumAstro Melbourne Facility",
    developer: [c("CesiumAstro", "edc-cesium")], address: "Melbourne (site not disclosed)", city: "Melbourne",
    type: "Aerospace", excluded: "Announced only: no site, SF or filing yet, and not stated whether the building is new or leased. Add to the totals when a site plan or lease appears.",
    parts: [{ name: "Engineering and manufacturing facility", sf: [], stage: [st("Proposed", "2026-10-15", "edc-cesium", { note: "announced by the EDC: $25M, 100 jobs" })], delivery: [] }],
  },

  {
    id: "BRV-109", name: "Panorama Melbourne Industrial Park",
    developer: [c("ETC SPE, LLC (owner)", "mel-pz-2026-11-19")], address: "W Eau Gallie Blvd, south side, between N John Rodes Blvd and Sarno Rd", city: "Melbourne",
    type: "Spec Warehouse", typeBasis: "four industrial buildings with no named user",
    acres: [c(34.81, "mel-pz-2026-11-19"), c(34.81, "scc-panorama")],
    parts: [{ name: "Four industrial buildings", sf: [c(450920, "mel-pz-2026-11-19", { note: "four single-story buildings" }), c(450920, "scc-panorama")], stage: [st("Proposed", "2026-11-19", "mel-pz-2026-11-19", { note: "rezoning MAP2026-0012 (4.62 ac C-P to M-1) and site plan PLAN2026-0010 heard by P&Z; staff recommend approval; vote not yet posted" })], delivery: [] }],
    notes: "Tax accounts 2703355 and 2703375. Directly north of Harbour Logistics Center (BRV-040), which the staff report lists as the property to the south, so a separate site. Not in CoStar. Found through the Melbourne P&Z packet.",
    distinctFrom: ["BRV-040"],
  },
  {
    id: "BRV-110", name: "Relativity Space Project Forge Phase 1",
    developer: [c("Relativity Space", "spacefl-bod-2026-09")], address: "Cape Canaveral Space Force Station and KSC", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", excluded: "Funding agreements only: no SF or site plan. Add to the totals when a building size or permit appears.",
    parts: [{ name: "Payload processing facility (CCSFS) and upper-stage test facility (KSC)", sf: [], stage: [st("Approved", "2026-09-10", "spacefl-bod-2026-09", { note: "FDOT / Space Florida agreements up to $26M approved, including LC-16 improvements" })], delivery: [] }],
    notes: "The Project Forge name now also covers the 239 ac KSC factory site (BRV-106, Spaceflight Now 12/11/2026); this record keeps the 9/2026 funding agreements for the CCSFS payload processing facility and the KSC upper-stage test stand (right of entry and federal environmental approval per Spaceflight Now), so the two stay separate. Confirm when site plans appear.",
    distinctFrom: ["BRV-106"],
  },

  // ---------------------------------------------------------------- Found through FDEP construction NOIs (placed with county GIS)
  {
    id: "BRV-049", name: "Cranes Creek Commerce",
    developer: [c("EastGroup Properties", "eastgroup-q3-2026"), c("EastGroup Properties", "scc-2026-09")], address: "600 John Rodes Blvd", parcels: ["27 3623-00-516"], city: "Melbourne", cityBasis: "county GIS city limits at the NOI location",
    type: "Spec Warehouse", typeBasis: "EastGroup develops multi-tenant shallow-bay industrial; building plan not seen",
    acres: [c(7.36, "brevard-gis", { note: "parcel; DOR 4000 vacant industrial land" }), c(7.5, "eastgroup-q3-2026"), c(7.36, "scc-2026-09")],
    parts: [{ name: "Building", sf: [c(69000, "eastgroup-q3-2026", { note: "'expected to accommodate the future development of a 69,000 square foot building'" })], stage: [st("Under Construction", "2026-11-09", "fdep-noi", { note: "construction NOI FLR10YW29, 5+ ac disturbed" })], delivery: [] }],
    notes: "MATCHED: EastGroup's 'Crane Creek Commerce Center Land' (7.5 ac, Melbourne, bought 9/2026) is this NOI site; a local CRE blog places EastGroup's purchase at 7.36 ac, 600 N John Rodes Blvd (same parcel and acreage). EastGroup lists no construction start; the NOI shows site work permitted. Not in CoStar's list.",
  },
  {
    id: "BRV-050", name: "Titan Melbourne Aggregate Distribution Plant",
    developer: [c("Titan", "fdep-noi")], address: "2575 Avocado Ave", parcels: ["27 3708-00-757"], city: "Melbourne", cityBasis: "county GIS",
    type: "IOS", acres: [c(14.39, "brevard-gis", { note: "parcel; DOR 4710 concrete / asphalt plant" })],
    parts: [{ name: "Aggregate yard and plant", sf: [], stage: [st("Under Construction", "2026-02-07", "fdep-noi", { note: "construction NOI FLR10YF98, 5+ ac" })], delivery: [] }],
    notes: "Heavy industrial yard; adds little or no building SF. Captive.",
  },
  {
    id: "BRV-115", name: "ETA Space Titusville Facility", aliases: ["Eta Space"],
    developer: [c("ETA Space, Inc.", "bc-scp-eta-2026-01")], address: "Spaceport Commerce Park (Shepard Dr / Armstrong Dr)", parcels: ["23 3503-NN-E"], city: "Titusville",
    type: "Aerospace", acres: [c(2, "bc-scp-eta-2026-01", { note: "about 2 ac, southern part of parcel 23-35-03-NN-E" })],
    parts: [
      { name: "Lab, testing and fabrication building", sf: [c(6000, "bc-scp-eta-2026-01")], stage: [st("Proposed", "2026-01-13", "bc-scp-eta-2026-01", { note: "county approved the land sale for this plan; no site plan or permit found yet" })], delivery: [] },
    ],
    notes: "Found 12/2/2026 through the agenda importer. The plan also has a separate 4,000 SF office building, left out as non-industrial. Moving from a shared 15,000 SF space in Rockledge; 17 to 23 new jobs. Parcel still county-owned on 12/2/2026 (sale not closed or not yet recorded). Built for a user.",
    distinctFrom: ["BRV-004", "BRV-116", "BRV-117"],
  },
  {
    id: "BRV-116", name: "Milton J. Wood Fire Protection Titusville Facility", aliases: ["MJW Consolidated expansion"],
    developer: [c("Milton J. Wood Fire Protection, Inc.", "bc-scp-mjw-2025-09")], address: "Spaceport Commerce Park (Shepard Dr / Armstrong Dr)", parcels: ["23 3503-NN-C.2"], city: "Titusville",
    type: "Manufacturing", typeBasis: "pipe fabrication and fire-protection contractor shop",
    acres: [c(3, "bc-scp-mjw-2025-09", { note: "about 3 ac, northwest part of parcel 23-35-03-NN-C" }), c(3, "brevard-gis", { note: "parcel 23 3503-NN-C.2, vacant industrial, now owned by the buyer" })],
    parts: [{ name: "Fabrication building", sf: [c(25000, "bc-scp-mjw-2025-09", { note: "adopted resolution: 'manufacturing facility measuring 25,000 sq. ft.'" }), c(20600, "bc-scp-mjw-2025-09", { note: "the same packet's economic impact analysis: 20,600 SF" })], stage: [st("Proposed", "2025-09-16", "bc-scp-mjw-2025-09", { note: "county approved the land sale; the buyer owns the parcel (county GIS, 12/2/2026); no site plan or permit found yet" })], delivery: [] }],
    notes: "Found 12/2/2026 through the agenda importer. Impact analysis timeline: construction 2025 to 2026, budget about $3.6M, 39 to 44 new jobs; no construction permit found as of 12/2/2026. Built for a user.",
    distinctFrom: ["BRV-004", "BRV-115", "BRV-117"],
  },
  {
    id: "BRV-117", name: "DENEC Solutions Titusville Plant",
    developer: [c("DENEC Solutions", "bc-scp-denec-2026-05")], address: "Spaceport Commerce Park (Shepard Dr / Armstrong Dr)", parcels: ["23 3503-NN-C"], city: "Titusville",
    type: "Manufacturing", acres: [c(3, "bc-scp-denec-2026-05", { note: "about 3 ac, southeast part of parcel 23-35-03-NN-C" })],
    parts: [{ name: "Manufacturing plant", sf: [c(15000, "bc-scp-denec-2026-05", { note: "approximately" })], stage: [st("Proposed", "2026-05-05", "bc-scp-denec-2026-05", { note: "county approved the land sale for this plan; no site plan or permit found yet" })], delivery: [] }],
    notes: "Found 12/2/2026 through the agenda importer. Moving from a small Titusville facility; about 4 new jobs, budget about $3M. Parcel still county-owned on 12/2/2026. Built for a user.",
    distinctFrom: ["BRV-004", "BRV-115", "BRV-116"],
  },
  {
    id: "BRV-118", name: "Sandman Outdoor Storage (US 1)",
    developer: [c("Sandman Outdoor Storage", "bc-legistar-26z00021")], address: "West side of US Highway 1, about 264 ft south of McCullough Rd", city: "Unincorporated Brevard", area: "North",
    type: "IOS", typeBasis: "outdoor RV and boat storage", acres: [c(1.48, "bc-legistar-26z00021")],
    parts: [{ name: "Outdoor storage yard", sf: [], stage: [st("Approved", "2026-08-06", "bc-legistar-26z00021", { note: "rezoning BU-1 to BU-2 approved by the BOCC; no concept plan" })], delivery: [] }],
    notes: "Found 12/2/2026 through the agenda importer. North submarket: County Commission District 1, per the staff comments. A small yard like Lansing St RV storage (BRV-052); adds no building SF.",
  },
  {
    id: "BRV-112", name: "Titan Titusville Aggregate Yard",
    developer: [c("Titan", "fdep-cgd"), c("Florida East Coast Railway LLC", "brevard-gis", { role: "owner of record", note: "county GIS parcel layer, 12/2/2026; rail-served site, so likely leased to the operator; building value $0 on the 1/1/2026 roll" })], address: "7600 US Highway 1", parcels: ["23 3512-04-1-50"], city: "Titusville", cityBasis: "county GIS",
    type: "IOS", acres: [c(14.34, "brevard-gis", { note: "parcel; vacant industrial land" })],
    parts: [{ name: "Aggregate yard", sf: [], stage: [st("Under Construction", "2026-08-23", "fdep-cgd", { note: "dewatering permit FLR20JN41 'TITAN - TITUSVILLE', 1-5 ac" })], delivery: [] }],
    notes: "Found 12/2/2026 in FDEP dewatering permits. Same operator as the Melbourne aggregate plant (BRV-050); use and size not stated. Heavy industrial yard; adds little or no building SF. Captive.",
    distinctFrom: ["BRV-050"],
  },
  {
    id: "BRV-113", name: "Smyrna Ready Mix Cocoa Plant",
    developer: [c("Smyrna Ready Mix", "fdep-cgd"), c("Hollingshead Land LLC", "brevard-gis", { role: "owner of record", note: "county GIS parcel layer, 12/2/2026; building value $0 on the 1/1/2026 roll" })], address: "3520 Grissom Pkwy", parcels: ["24 3512-00-510"], city: "Cocoa", cityBasis: "county GIS",
    type: "IOS", typeBasis: "concrete batch plant", acres: [c(10.47, "brevard-gis", { note: "parcel; vacant industrial land at the permit" })],
    parts: [{ name: "Concrete plant", sf: [], stage: [st("Under Construction", "2025-03-30", "fdep-cgd", { note: "dewatering permit FLR20IC01 'Smyrna Ready Mix Facility', 5+ ac" })], delivery: [] }],
    notes: "Found 12/2/2026 in FDEP dewatering permits; may be finished by now (check). Process plant; little building SF. Captive. Checked against the other Grissom Pkwy records: a different parcel from 3600 Grissom (BRV-031), Diamondback (3445) and Sims Crane.",
    distinctFrom: ["BRV-031", "BRV-022", "BRV-021", "BRV-020", "BRV-023", "BRV-027"],
  },
  {
    id: "BRV-114", name: "Sunbelt Rentals Melbourne Yard",
    developer: [c("Sunbelt Rentals", "fdep-cgd"), c("Agree SB LLC", "brevard-gis", { role: "owner of record", note: "county GIS parcel layer, 12/2/2026; a net-lease ownership entity, consistent with a build-to-suit leased to Sunbelt; building value $0 on the 1/1/2026 roll" })], address: "4320 Dow Rd", parcels: ["27 3626-00-255"], city: "Melbourne", cityBasis: "county GIS",
    type: "IOS", typeBasis: "equipment rental yard", acres: [c(5.26, "brevard-gis", { note: "parcel; vacant industrial land at the permit" })],
    parts: [{ name: "Equipment rental yard", sf: [], stage: [st("Under Construction", "2025-03-07", "fdep-cgd", { note: "dewatering permit FLR20HZ94 'Sunbelt Rentals', 5+ ac" })], delivery: [] }],
    notes: "Found 12/2/2026 in FDEP dewatering permits; may be open by now (check). Yard with a small shop; captive.",
  },
  {
    id: "BRV-051", name: "EquipmentShare Titusville",
    developer: [c("EquipmentShare", "fdep-noi")], address: "Titusville", addresses: ["Golden Knights Blvd at Tico Rd"], parcels: ["23 3502-01-*-90", "23-35-02-01-*-77"], city: "Titusville", cityBasis: "county GIS",
    type: "IOS", acres: [c(3.25, "brevard-gis", { note: "parcel at the NOI point", measure: "one parcel" }), c(9.18, "tv-cc-2025-10-28", { note: "annexed site, parcels 23-35-02-01-*-90 and -77" })],
    totalSf: [c(399880, "tv-cc-2025-10-28", { note: "buildout potential of the 9.18 ac annexation (capacity, not a plan)" })],
    parts: [{ name: "Equipment rental yard", sf: [], stage: [st("Approved", "2025-10-28", "tv-cc-2025-10-28", { note: "SSA 6-2025 annexation and M-2 (Ords 32-34-2025)" }), st("Under Construction", "2026-05-30", "fdep-noi", { note: "construction NOI FLR10YM88, 5+ ac" })], delivery: [] }],
    notes: "MERGED: the 9.18 ac Golden Knights Blvd annexation (south of Golden Knights, east of Tico Rd) is this site; the applicant was courting a construction-equipment tenant. Equipment yard with a small shop (typical); SF unknown. Captive.",
  },
  {
    id: "BRV-088", name: "Tibbetts Truss Plant",
    developer: [c("Tibbetts", "fdep-noi")], address: "2780 Kirby Cir", parcels: ["28 3714-77-2"], city: "Palm Bay", cityBasis: "county GIS",
    type: "Manufacturing", acres: [c(9.48, "brevard-gis", { note: "parcel" })],
    parts: [{ name: "Truss manufacturing plant", sf: [], stage: [st("Under Construction", "2025-01-30", "fdep-noi", { note: "construction NOI FLR10XJ89, 5+ ac" })], delivery: [] }],
    notes: "NOI from Jan 2025; job postings in 2025 suggest the plant is operating. The company lists the truss plant at 2820 Kirby Cir (record uses the NOI parcel at 2780); check whether they are the same site. Owner-user manufacturing; SF unknown.",
  },

  // ---------------------------------------------------------------- Found through planning board agendas (read from packets / minutes)
  {
    id: "BRV-062", name: "Heritage Gateway (BJ Lane)", aliases: ["BJ Lane annexation for industrial warehouse"],
    developer: [c("Acquest Development Company (agent); Field & Huntress LLC and Left Lane Melbourne LLC (owners)", "wm-cc-2026-12-01")],
    address: "West of St. Johns Heritage Pkwy, ~0.27 mi north of US 192 (former BJ Lane)", parcels: ["28-36-03-00-258", "28-36-03-00-260", "28-36-03-00-255", "28-36-03-00-259", "28-36-03-00-257", "28-36-03-00-251"],
    city: "West Melbourne", cityBasis: "annexation into West Melbourne pending (Ord. 2026-08)",
    type: "Spec Warehouse", acres: [c(29.87, "wm-cc-2026-12-01")],
    parts: [{ name: "Warehouse / distribution building", sf: [c(245700, "wm-cc-2026-12-01")], stage: [st("Proposed", "2026-10-20", "wm-cc-2026-12-01", { note: "council told staff to proceed; annexation 1st reading and draft DA on 12/1/2026; land use to IND and M-1 zoning to be set for December" })], delivery: [] }],
    notes: "Draft development agreement caps the site at one building and bars data centers, apartments, truck terminals and recycling; right-in / right-out access from Heritage Pkwy. Same developer as Amazon Project Zeppelin next door. User not named, so treated as spec. Directly relevant to US 192 / I-95 sites.",
    distinctFrom: ["BRV-060"],
  },
  {
    id: "BRV-063", name: "9075 Ellis Rd Warehouse and Freight Yard",
    developer: [], address: "9075 Ellis Rd", city: "West Melbourne",
    type: "IOS", acres: [c(9.4, "wm-boa-2025-10-23")],
    parts: [{ name: "Warehouse / storage buildings and freight parking", sf: [c(44800, "wm-projlist-2026-10", { note: "storage; plus 99,650 SF freight parking (yard, not building)" })], stage: [st("Approved", "2025-06-03", "wm-boa-2025-10-23", { note: "final site plan approved 6/3/2025; SJRWMD permit 9/12/2025; CUP extended to 8/24/2027" })], delivery: [] }],
    notes: "Owner is an individual (not recorded). Warehousing, office, motor freight terminal parking and contractor storage yard. Close to the John Rodes / I-95 area.",
  },
  {
    id: "BRV-030", name: "Cirrus Properties Flex Warehouse",
    developer: [c("Cirrus Properties LLC", "bc-legistar-cirrus")], address: "3125 Aspinwall Ave", addresses: ["3115 Aspinwall Ave", "6550 2nd St", "6580 2nd St"],
    city: "Unincorporated Brevard", area: "Central", type: "Flex", acres: [c(2.4, "bc-legistar-cirrus")],
    parts: [{ name: "Flex warehouse", sf: [c(18000, "bc-legistar-cirrus")], stage: [st("Proposed", "2026-09-14", "bc-legistar-cirrus", { note: "26Z00011 BDP amendment, P&Z recommended approval; site plan 25SP00016; BCC 10/1/2026 outcome not posted" })], delivery: [] }],
    notes: "Flooring company with trade subcontractors; Rockledge area (unincorporated).",
  },
  {
    id: "BRV-031", name: "3600 Grissom Pkwy Industrial Rezoning (40 ac)",
    developer: [], address: "3600 Grissom Pkwy", city: "Cocoa", type: "Spec Warehouse", typeBasis: "industrial land use, no plan",
    acres: [c(40, "cocoa-pz-2026")],
    parts: [{ name: "Land use to Industrial, zoning to M-2", entitlement: true, sf: [], stage: [st("Proposed", "2026-07-01", "cocoa-pz-2026", { note: "Ords 05/06-2026; P&Z postponed 7/1, 8/5, 9/2/2026; not rescheduled" })], delivery: [] }],
    notes: "West of Grissom Pkwy, south of Angelica St, north of SR 528; near Space Coast Business Park but a separate site and case. No building plan filed.",
    distinctFrom: ["BRV-020"],
  },
  {
    id: "BRV-032", name: "Linde Air Separation Plant Expansion (Mims)",
    developer: [c("Linde Inc.", "bc-legistar-linde")], address: "Hammock Rd, 150 ft north of Wiley Ave, Mims", parcels: ["21-35-09-00-511"],
    city: "Unincorporated Brevard", area: "North", type: "Manufacturing", acres: [c(10.46, "bc-legistar-linde", { note: "of a 26 ac site" })],
    parts: [{ name: "Plant expansion (cryogenic cold box)", sf: [], stage: [st("Approved", "2025-07-17", "bc-legistar-linde", { note: "25Z00017 CUP approved by BCC; wetland determination 10/28/2025" }), st("Approved", "2026-02-10", "bc-legistar-linde-2026-02", { note: "county laydown-site agreement for the plant on the 2/10/2026 agenda" }), st("Under Construction", "2026-02-19", "fdep-cgd-linde", { note: "FDEP construction dewatering permits issued 2/19 and 2/21/2026 at the plant site" })], delivery: [c("2027-Q1", "linde-2025-07", { note: "'expected to start up in the first quarter of 2027'" })] }],
    notes: "Industrial gases for launch (support letters from SpaceX, Nucor, CMC). Process plant; little building SF. Captive.",
  },
  {
    id: "BRV-033", name: "222 Yellow Place Industrial Park Annexation",
    developer: [c("HAP Florida I, LLC", "rock-cc-2026")], address: "222 Yellow Place", parcels: ["25-36-23-00-572"], city: "Rockledge",
    type: "Flex", typeBasis: "IP zoning, no use stated", acres: [c(3.61, "rock-cc-2026")],
    parts: [{ name: "Annexation with Industrial Park zoning", entitlement: true, sf: [], stage: [st("Proposed", "2026-07-07", "rock-cc-2026", { note: "Ords 1958-1960-2026; 2nd reading 10/21/2026, outcome not confirmed" }), st("Proposed", "2026-10-21", "rock-cc-2026-10-21", { note: "annexation (Ord. 1958-2026) adopted 7-0; the land-use and Industrial Park zoning ordinances (1959, 1960) were not on the 10/21 or 11/4 agendas" })], delivery: [] }],
  },
  {
    id: "BRV-052", name: "Lansing St Outdoor RV Storage",
    developer: [c("Laws Hall Partnership LLP (owner)", "mel-cc-2026-01-13")], address: "Lansing St, east of N Wickham Rd", city: "Melbourne",
    type: "IOS", acres: [c(6.25, "mel-cc-2026-01-13")],
    parts: [{ name: "Outdoor storage yard", sf: [], stage: [st("Approved", "2026-01-13", "mel-cc-2026-01-13", { note: "Ords 2025-53/54 adopted; site plan PLAN2024-0019" })], delivery: [] }],
    notes: "Rezoned C-2 to M-1. Yard, no building SF.",
  },
];
