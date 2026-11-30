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
    city: "Titusville", cityBasis: "Space Coast Regional Airport (TICO Airport Authority) land",
    type: "Spec Warehouse",
    acres: [c(450, "hines-scip", { note: "whole park" })],
    totalSf: [c(1000000, "ns13-scip", { note: "workspace at completion" }), c(2000000, "costar-news-scip", { note: "up to" })],
    parts: [
      { name: "Phase I, Bldg 1", address: "1325 Perimeter Rd", sf: [c(212240, "costar-sub")], stage: [st("Under Construction", "2026-10", "costar-sub"), st("Under Construction", "2026-09-17", "hines-scip")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-06", "costar-sub"), c("2027-07", "hines-scip")] },
      { name: "Phase I, Bldg 2", address: "1315 Perimeter Rd", sf: [c(206700, "costar-sub")], stage: [st("Under Construction", "2026-10", "costar-sub")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-06", "costar-sub")] },
      { name: "Phase I, Bldg 3", address: "1305 Perimeter Rd", sf: [c(220100, "costar-sub")], stage: [st("Under Construction", "2026-10", "costar-sub")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-06", "costar-sub")] },
      { name: "Phase II, Bldg 4", address: "7980 Grissom Pky", sf: [c(217560, "costar-sub")], stage: [st("Proposed", "2026-09-17", "hines-scip"), st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub"), c("2027-Q2", "hines-scip")], delivery: [c("2028-12", "costar-sub"), c("2028-Q3", "hines-scip")] },
      { name: "Phase II, Bldg 5", address: "7980 Grissom Pky", sf: [c(248160, "costar-sub")], stage: [st("Proposed", "2026-09-17", "hines-scip"), st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub"), c("2027-Q2", "hines-scip")], delivery: [c("2028-04", "costar-sub"), c("2028-Q3", "hines-scip")] },
      { name: "Phase III PID (master plan capacity)", entitlement: true, sf: [c(3542146, "ttv-scip3-preview", { note: "gross floor area cap in the pre-vote preview; adopted cap not confirmed" })], stage: [st("Approved", "2026-10-13", "ttv-scip3")], delivery: [] },
    ],
    notes: "Phase I sum 639,040 SF (CoStar) vs 'more than 639,000' (Hines) and ~640,000 (OBJ): consistent. Phase II sum 465,720 SF matches Hines 'nearly 466,000'. CoStar lists Phase II at 7980 Grissom Pky, the same address Talk of Titusville gives for Blue Origin's Titusville site (BRV-008); verify with BCPAO. Phase III: Ordinances 33/34/35-2026, 353.55 ac, industrial area ~206 ac.",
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
    address: "84 Golden Knights Blvd", city: "Titusville",
    type: "Spec Warehouse",
    acres: [c(10, "inlight-lcc")],
    parts: [
      { name: "Building 1", sf: [c(137000, "inlight-lcc"), c(137000, "lbr-q3"), c(175000, "costar-sub")], stage: [st("Under Construction", "2026-07-09", "inlight-lcc"), st("Under Construction", "2026-07", "costar-sub")], start: [c("2026-07", "costar-sub")], delivery: [c("2027-Q2", "inlight-lcc"), c("2027-07", "costar-sub")] },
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
    developer: [c("Lockheed Martin", "lmt-d5")], address: "Lockheed Martin Titusville campus", city: "Titusville",
    type: "Aerospace",
    parts: [
      { name: "Production facility", sf: [c(225000, "lmt-d5"), c(225000, "madison-supp")], stage: [st("Under Construction", "2025-01-31", "lmt-d5")], delivery: [c("2027", "lmt-d5")] },
    ],
    notes: "Owner-user defense manufacturing; about 300 jobs. Captive, not leasable supply.",
  },
  {
    id: "BRV-006", name: "Amazon Project Satellite (Titusville)",
    developer: [c("Amazon", "ttv-amazon-tix"), c("Amazon", "madison-supp")], address: "Horizon Dr", city: "Titusville",
    type: "Build-to-Suit",
    acres: [c(45, "madison-supp", { note: "site bought" }), c(24, "ttv-amazon-tix-2", { note: "warehouse portion of the 45 ac Horizon Dr site" })],
    parts: [
      { name: "Warehouse", sf: [c(112372, "ttv-amazon-tix-2")], stage: [st("Proposed", "2026-03-23", "ttv-amazon-tix", { note: "plans filed with the water district" })], delivery: [] },
    ],
    notes: "Horizon Dr, Titusville; land bought for $6.1M Dec 2025. No site-plan approval or building permit found yet.",
  },
  {
    id: "BRV-008", name: "Blue Origin Titusville Manufacturing Facility",
    developer: [c("Blue Origin", "ttv-bo-tix")], address: "7980 Grissom Pky", city: "Titusville",
    type: "Aerospace",
    acres: [c(67.33, "ttv-bo-tix")],
    parts: [
      { name: "Phase II building", sf: [c(50000, "ttv-bo-tix")], stage: [st("Approved", "2025-09-26", "ttv-bo-tix", { note: "P&Z preliminary approval" })], delivery: [] },
      { name: "Phase III building", sf: [c(142000, "ttv-bo-tix")], stage: [st("Approved", "2025-09-26", "ttv-bo-tix")], delivery: [] },
    ],
    notes: "Phase I is interior renovation of an existing building (not new supply). Construction status not confirmed.",
    distinctFrom: ["BRV-001"],
  },
  {
    id: "BRV-009", name: "6280 Riverfront Center Blvd (51k SF)",
    developer: [c("Draper", "costar-sub")], address: "6280 Riverfront Center Blvd", city: "Titusville", cityBasis: "same street as BRV-002",
    type: "Spec Warehouse",
    parts: [{ name: "Building", sf: [c(51010, "costar-sub")], stage: [st("Delivered", "2026-11", "costar-sub")], start: [c("2024-07", "costar-sub")], delivery: [c("2026-11", "costar-sub")] }],
    distinctFrom: ["BRV-002"],
  },

  // ---------------------------------------------------------------- CENTRAL: Cocoa, Rockledge
  {
    id: "BRV-020", name: "Space Coast Business Park", aliases: ["Smith Development Cocoa", "Grissom Pkwy / Al Kleinfeldt Way"],
    developer: [c("Smith Development", "yahoo-scbp")],
    address: "Grissom Pkwy at Al Kleinfeldt Way", addresses: ["3925 Al Kleinfeldt Way", "3951 Grissom Pky", "3950 Grissom Pky", "3901 Grissom Pky", "3902 Grissom Pky"],
    city: "Cocoa", type: "Spec Warehouse",
    acres: [c(46.5, "yahoo-scbp")],
    totalSf: [c(728188, "costar-sub", { note: "sum of 5 proposed buildings" }), c(720000, "yahoo-scbp", { note: "about" })],
    parts: [
      { name: "Bldg 3", address: "3925 Al Kleinfeldt Way", sf: [c(265800, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 2", address: "3951 Grissom Pky", sf: [c(197160, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 1", address: "3950 Grissom Pky", sf: [c(150048, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 4", address: "3901 Grissom Pky", sf: [c(57590, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
      { name: "Bldg 5", address: "3902 Grissom Pky", sf: [c(57590, "costar-sub")], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-01", "costar-sub")], delivery: [c("2028-03", "costar-sub")] },
    ],
    notes: "Matched: CoStar's five unnamed proposed buildings on Grissom Pky / Al Kleinfeldt Way sum to 728,188 SF, the exact total listings give for Smith Development's Space Coast Business Park. Groundbreaking planned Q1 2027; first buildings from Q4 2027 per Oct 2026 report. Cocoa Ordinances 01/02-2026 (45.26 ac annexation) passed first reading 4/14/2026; final adoption not confirmed.",
    distinctFrom: ["BRV-001", "BRV-021"],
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
    developer: [c("Diamondback Firearms", "costar-sub"), c("BTGM, LLC (ERP applicant)", "sjrwmd-erp")],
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
  },
  {
    id: "BRV-024", name: "Ideal Business Center",
    developer: [c("Ideal Business Center", "costar-sub")], address: "3500 US Hwy 1", city: "Cocoa",
    type: "Flex",
    parts: [{ name: "Campus (1 two-story bldg + 15 detached units)", sf: [c(45520, "costar-sub"), c(45520, "listing-ideal")], stage: [st("Under Construction", "2023-01", "costar-sub")], delivery: [c("2027-01", "costar-sub"), c("2026-Q4", "listing-ideal")] }],
  },
  {
    id: "BRV-025", name: "Eyster Commons Industrial Park", aliases: ["Dr. Joe Lee Smith Dr buildings 2-8"],
    developer: [c("Brevard Construction Co", "costar-sub")],
    address: "Dr. Joe Lee Smith Dr", addresses: ["200 Dr. Joe Lee Smith Dr", "300 Dr. Joe Lee Smith Dr", "400 Dr. Joe Lee Smith Dr", "500 Dr. Joe Lee Smith Dr", "600 Dr. Joe Lee Smith Dr", "700 Dr. Joe Lee Smith Dr", "800 Dr. Joe Lee Smith Dr"],
    city: "Rockledge", type: "Flex",
    totalSf: [c(125388, "costar-sub", { note: "CoStar park record" }), c(93632, "costar-sub", { note: "sum of CoStar's separate Bldg 2-8 records (7 x 13,376)" })],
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
    developer: [c("Trusot Development", "costar-sub"), c("Trusot Development", "costar-news-trusot"), c("Smith Development", "lbr-q3", { note: "LBR names Smith Development; no other source does" })],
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
    id: "BRV-042", name: "Digital Light Crossings (Build-to-Suit)",
    developer: [c("Charter School Properties Inc. (owner of record)", "costar-sub")], address: "Digital Light Dr", city: "Melbourne",
    type: "Build-to-Suit",
    parts: [{ name: "BTS building", sf: [c(150000, "costar-sub"), c(150000, "listing-digital", { note: "up to" })], stage: [st("Proposed", "2026-11-30", "costar-sub")], start: [c("2027-07", "costar-sub")], delivery: [c("2028-03", "costar-sub")] }],
    notes: "Owner name suggests a school landlord; listings market an industrial BTS up to 150k SF with site plan in process. Verify use.",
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
    parts: [{ name: "Engineering building (Building 250)", sf: [c(300000, "defpost-northrop"), c(300000, "lbr-q3"), c(335000, "madison-supp", { note: "as 'Project Daisy'" })], stage: [st("Approved", "2024-11", "madison-supp", { note: "as 'Project Daisy'" }), st("Delivered", "2026-08", "defpost-northrop")], delivery: [c("2026-08", "defpost-northrop")] }],
    notes: "MERGED: 'Project Daisy' (335,000 SF approved at MLB 11/2024, Madison supplement) is this building. Site plan: 303,600 SF office plus 17,000 SF high bay on a 15.3 ac lease option (city approval ~11/12/2024, per press summaries found by the Space Florida research pass). Office, so excluded from industrial totals.",
  },
  {
    id: "BRV-046", name: "Project Sky (MLB ground lease)",
    developer: [c("Undisclosed aeronautical company; Melbourne Airport Authority (lessor)", "scc-sky")], address: "NW side of MLB, north of General Aviation Dr", city: "Melbourne",
    type: "Aerospace", acres: [c(30, "scc-sky")],
    parts: [{ name: "Ground lease", entitlement: true, sf: [], stage: [st("Approved", "2026-09-23", "scc-sky", { note: "39-year lease approved" })], delivery: [] }],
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
    acres: [c(117, "scd-zeppelin", { note: "city records" }), c(90, "madison-supp", { note: "acres bought" })],
    parts: [{ name: "Fulfillment building", sf: [c(652000, "scd-zeppelin"), c(652060, "madison-supp"), c(1200000, "wfit-zeppelin", { note: "about, 60 ft tall" })], stage: [st("Proposed", "2025-05-14", "scd-zeppelin"), st("Approved", "2025-12-17", "cp-zeppelin", { note: "amended master plan, 6-1" })], delivery: [] }],
    notes: "About 1,000 jobs. SF conflict: 652k (2025) vs ~1.2M (May 2026 coverage of the expanded footprint). No construction start found. Captive (Amazon-occupied), but the largest single South Brevard project; it competes for labor, trucks and land near John Rodes / I-95.",
  },
  {
    id: "BRV-061", name: "West Melbourne Business Center", aliases: ["U.S. 192 Business Center", "205 Coastal Ln"],
    developer: [c("West Melbourne Business Center, LLC", "sjrwmd-erp"), c("GPK Property Management / Avid Asset Management", "costar-sub")],
    address: "205 Coastal Ln", city: "West Melbourne", type: "Flex",
    acres: [c(16.45, "sjrwmd-erp")],
    parts: [
      { name: "Building 1", sf: [c(33024, "costar-sub")], stage: [st("Delivered", "2026-03", "costar-sub")], delivery: [c("2026-03", "costar-sub")] },
      { name: "Building 2", sf: [c(23424, "costar-sub")], stage: [st("Delivered", "2026-01", "costar-sub")], delivery: [c("2026-01", "costar-sub")] },
      { name: "Pending ERP (100953-3)", sf: [], stage: [st("Proposed", "2026-11-30", "sjrwmd-erp", { note: "ERP Individual, pending" })], delivery: [] },
    ],
    links: ["https://permitting.sjrwmd.com/ep/#/prmtInfo?offclId=100953&seqNo=3"],
    notes: "Matched on applicant: SJRWMD's 'U.S. 192 Business Center' (applicant West Melbourne Business Center, LLC) and CoStar's two delivered buildings at 205 Coastal Ln (owner West Melbourne Business Center LLC). Pending ERP likely a later phase; SF unknown.",
  },

  // ---------------------------------------------------------------- SOUTH: Palm Bay, Malabar
  {
    id: "BRV-080", name: "L3Harris Satellite Integration and Test Facility (Building 31)",
    developer: [c("L3Harris", "l3h-2025-08")], address: "L3Harris Palm Bay campus", city: "Palm Bay", type: "Aerospace",
    parts: [{ name: "Building 31", sf: [c(94000, "l3h-2025-08"), c(93000, "madison-supp", { note: "earlier reports" })], stage: [st("Delivered", "2025-08-21", "l3h-2025-08")], delivery: [c("2025-08", "l3h-2025-08")] }],
    notes: "$100M. CoStar shows a separate 50,000 SF L3Harris building at 2400 Palm Bay Rd NE delivered Mar 2025 (BRV-082).",
    distinctFrom: ["BRV-082"],
  },
  {
    id: "BRV-081", name: "L3Harris Advanced Microelectronics Facility",
    developer: [c("L3Harris", "l3h-2024-12")], address: "L3Harris Palm Bay campus", city: "Palm Bay", type: "Aerospace",
    parts: [{ name: "Cleanroom facility", sf: [c(98000, "l3h-2024-12")], stage: [st("Approved", "2024-12", "l3h-2024-12"), st("Under Construction", "2026-09", "l3h-factsheet")], delivery: [] }],
    distinctFrom: ["BRV-080"],
  },
  {
    id: "BRV-082", name: "2400 Palm Bay Rd NE (L3Harris)",
    developer: [c("L3Harris Technologies", "costar-sub")], address: "2400 Palm Bay Rd NE", city: "Palm Bay", type: "Aerospace",
    parts: [{ name: "Building", sf: [c(50000, "costar-sub")], stage: [st("Delivered", "2025-03", "costar-sub")], start: [c("2024-01", "costar-sub")], delivery: [c("2025-03", "costar-sub")] }],
    distinctFrom: ["BRV-080"],
  },
  {
    id: "BRV-083", name: "Foundation Commerce Center",
    developer: [c("American Network Commercial, Inc.", "costar-sub")], address: "1540 Foundation Park Blvd SE", addresses: ["1520 Foundation Pkwy"], city: "Palm Bay",
    type: "Flex", acres: [c(21.5, "listing-foundation"), c(21.1957, "listing-foundation")],
    parts: [
      { name: "Phase I", sf: [c(43001, "costar-sub"), c(43001, "listing-foundation")], stage: [st("Under Construction", "2026-10", "costar-sub")], start: [c("2026-10", "costar-sub")], delivery: [c("2027-03", "costar-sub")] },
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
    id: "BRV-086", name: "Emerald Lakes Phase II Logistics Entitlement",
    developer: [c("DRP Solaris FL 2, LLC (Lennar entity)", "pb-emerald")], address: "St. Johns Heritage Pkwy at I-95", city: "Palm Bay",
    type: "Spec Warehouse", acres: [c(829.27, "pb-emerald", { note: "whole Phase II, mixed use" })],
    parts: [{ name: "Logistics uses (no SF stated)", entitlement: true, sf: [], stage: [st("Approved", "2026-09-03", "pb-emerald", { note: "FD25-00002; confirm logistics language passed" })], delivery: [] }],
    notes: "Entitlement for warehousing, IOS and truck terminals near I-95 / Heritage Pkwy. Not counted in SF.",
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
    parts: [{ name: "Upper-stage factory", sf: [c(800000, "jmco-horizon"), c(830000, "spacefl-horizon"), c(800000, "madison-supp")], stage: [st("Proposed", "2025-03", "madison-supp"), st("Permitted", "2026-03-26", "jmco-horizon", { note: "SJRWMD permit reported in trade press" })], delivery: [] }],
    notes: "$600M, 500 jobs; 31 ac south of 8082 Space Commerce Way (Exploration Park). Space Florida approved up to $24.2M SIP (6/2/2026). Construction start not confirmed; an FDEP 5+ ac construction NOI for 'blue origin, llc' was issued 7/30/2026 (site not confirmed as Horizon).",
  },
  {
    id: "BRV-101", name: "Blue Origin Payload Processing Facility",
    developer: [c("Blue Origin", "ns13-bo-ppf")], address: "Cape Canaveral Space Force Station (LC-18 or LC-36)", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Facility", sf: [c(120000, "ns13-bo-ppf"), c(125000, "spacefl-bod-2026-09", { note: "140 ft tall; $2.5M SIP" })], stage: [st("Under Construction", "2026-08-31", "ns13-bo-ppf")], delivery: [c("2027-12", "ns13-bo-ppf"), c("early 2028", "ns13-bo-ppf", { note: "WFTV" })] }],
  },
  {
    id: "BRV-102", name: "All Points Spaceport Logistics and Spacecraft Processing Centers",
    developer: [c("All Points Logistics", "allpoints-pr")], address: "KSC, south of the VAB near Schwartz Rd", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", acres: [c(64, "allpoints-pr")],
    parts: [
      { name: "Spaceport Logistics Center", type: "Spec Warehouse", sf: [c(266000, "allpoints-pr")], stage: [st("Approved", "2026-04-15", "allpoints-pr", { note: "NASA enhanced use lease signed" })], delivery: [c("2027-12", "allpoints-pr")] },
      { name: "Spacecraft Processing Center", sf: [c(275000, "allpoints-pr")], stage: [st("Approved", "2026-04-15", "allpoints-pr")], delivery: [] },
    ],
    notes: "Multi-user, privately financed; the logistics center is the closest thing to spec space on federal land.",
  },
  {
    id: "BRV-103", name: "SpaceX Gigabay (Florida)",
    developer: [c("SpaceX", "se-gigabay")], address: "KSC, Roberts Rd area", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Gigabay", sf: [c(815000, "se-gigabay")], stage: [st("Under Construction", "2025-01-31", "se-gigabay")], delivery: [c("2026-08", "se-gigabay", { note: "FAA documents" }), c("end of 2026", "se-gigabay")] }],
    notes: "No 2026 source confirms completion.",
  },
  {
    id: "BRV-104", name: "SpaceX Florida Starfactory",
    developer: [c("SpaceX", "nsf-starfactory")], address: "KSC", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Factory", sf: [c(1500000, "nsf-starfactory", { note: "one report" })], stage: [st("Proposed", "2025-04", "nsf-starfactory")], delivery: [] }],
  },
  {
    id: "BRV-105", name: "Amazon Leo (Kuiper) Support Facility",
    developer: [c("Amazon", "amazon-kuiper")], address: "Launch and Landing Facility, KSC", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace",
    parts: [{ name: "Secondary support facility", sf: [c(42000, "amazon-kuiper")], stage: [st("Under Construction", "2024-08", "amazon-kuiper"), st("Under Construction", "2025-02-06", "fdep-noi", { note: "construction NOI 'Project Kuiper SPOC', 5+ ac" })], delivery: [c("2025-Q1", "amazon-kuiper")] }],
    notes: "Planned early 2025 delivery not confirmed.",
  },
  {
    id: "BRV-106", name: "Relativity Space Terran R Expansion (KSC tract)",
    developer: [c("Relativity Space (Space Florida sublease)", "spacefl-relativity")], address: "KSC, NE end of former shuttle landing facility", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", acres: [c(239, "yahoo-relativity")],
    parts: [{ name: "Manufacturing, payload processing and test", entitlement: true, sf: [], stage: [st("Proposed", "2026-07-21", "spacefl-relativity")], delivery: [] }],
    notes: "$565M, 590 jobs. No building SF published.",
  },
  {
    id: "BRV-107", name: "Project Beep (Exploration Park)",
    developer: [c("Undisclosed aerospace company", "yahoo-beep")], address: "Exploration Park, Merritt Island", city: "Federal / Space Florida", area: "Spaceport",
    type: "Aerospace", acres: [c(25, "yahoo-beep")],
    parts: [{ name: "Campus", entitlement: true, sf: [], stage: [st("Approved", "2025-05-28", "spacefl-ic-2025-03", { note: "board authorized 30-year lease; tenant builds; no SF disclosed" })], delivery: [] }],
  },

  // ---------------------------------------------------------------- Found through FDEP construction NOIs (placed with county GIS)
  {
    id: "BRV-049", name: "Cranes Creek Commerce",
    developer: [], address: "600 John Rodes Blvd", parcels: ["27 3623-00-516"], city: "Melbourne", cityBasis: "county GIS city limits at the NOI location",
    type: "Spec Warehouse", typeBasis: "name only; use not confirmed",
    acres: [c(7.36, "brevard-gis", { note: "parcel; DOR 4000 vacant industrial land" })],
    parts: [{ name: "Site", sf: [], stage: [st("Under Construction", "2026-11-09", "fdep-noi", { note: "construction NOI FLR10YW29, 5+ ac disturbed" })], delivery: [] }],
    notes: "On the John Rodes Blvd corridor; not in CoStar's list or the press yet. NOI means site work is permitted to begin; building SF and user unknown. Check Melbourne site plan records.",
  },
  {
    id: "BRV-050", name: "Titan Melbourne Aggregate Distribution Plant",
    developer: [c("Titan", "fdep-noi")], address: "2575 Avocado Ave", parcels: ["27 3708-00-757"], city: "Melbourne", cityBasis: "county GIS",
    type: "IOS", acres: [c(14.39, "brevard-gis", { note: "parcel; DOR 4710 concrete / asphalt plant" })],
    parts: [{ name: "Aggregate yard and plant", sf: [], stage: [st("Under Construction", "2026-02-07", "fdep-noi", { note: "construction NOI FLR10YF98, 5+ ac" })], delivery: [] }],
    notes: "Heavy industrial yard; adds little or no building SF. Captive.",
  },
  {
    id: "BRV-051", name: "EquipmentShare Titusville",
    developer: [c("EquipmentShare", "fdep-noi")], address: "Titusville", parcels: ["23 3502-01-*-90"], city: "Titusville", cityBasis: "county GIS",
    type: "IOS", acres: [c(3.25, "brevard-gis", { note: "parcel at the NOI point; NOI covers 5+ ac" })],
    parts: [{ name: "Equipment rental yard", sf: [], stage: [st("Under Construction", "2026-05-30", "fdep-noi", { note: "construction NOI FLR10YM88, 5+ ac" })], delivery: [] }],
    notes: "Equipment yard with a small shop building (typical); SF unknown. Captive.",
  },
  {
    id: "BRV-088", name: "Tibbetts Truss Plant",
    developer: [c("Tibbetts", "fdep-noi")], address: "2780 Kirby Cir", parcels: ["28 3714-77-2"], city: "Palm Bay", cityBasis: "county GIS",
    type: "Manufacturing", acres: [c(9.48, "brevard-gis", { note: "parcel" })],
    parts: [{ name: "Truss manufacturing plant", sf: [], stage: [st("Under Construction", "2025-01-30", "fdep-noi", { note: "construction NOI FLR10XJ89, 5+ ac" })], delivery: [] }],
    notes: "NOI from Jan 2025; may be complete. Owner-user manufacturing; SF unknown.",
  },
];
