// Source coverage, re-tested 2026-11-30 after network access was opened.
// status: "used" (pulled and in the data) | "partial" (pulled; known limits) |
//         "site-refuses" (network is open, but the website rejects automated clients; do not
//         work around it: use a records request or a manual export) | "manual" | "next"
// Never evade a site's bot protection; ask for the data instead.

export const gaps = [
  { source: "SJRWMD ERP map layer", status: "partial", host: "permitting.sjrwmd.com/arcgis02 (open)",
    detail: "All 11,283 Brevard ERP records pulled. Decided permits are digitized late (few after 2023), so it yields pending ERPs and older approvals, not the latest issuances. 18 industrial leads; 5 matched to projects.",
    ask: "For the last 24 months: in ePermitting (Search > Regulatory Search), County = Brevard, type = ERP, received since 12/1/2024, Export to Excel, drop it in inputs/, run node scripts/import.mjs sjrwmd-export inputs/<file>. The live search API needs that screen's session, so a person has to run the export." },
  { source: "FDEP construction stormwater NOIs", status: "partial", host: "ca.dep.state.fl.us/arcgis (open)",
    detail: "Active Construction Generic Permit NOIs pulled and placed with county GIS. The public layer returns only about 200 Brevard records and misses known sites (Harbour, TruLogics, Innovation Park), so it is a partial feed. Found Cranes Creek Commerce, EquipmentShare Titusville, Titan Melbourne aggregate plant, Tibbetts Truss Plant.",
    ask: "Request the full Brevard CGP NOI list since 12/1/2024 from FDEP Central District (Chapter 119), or export it from FDEP's ezDocs / NPDES search." },
  { source: "BCPAO parcel data (via Brevard County GIS)", status: "used", host: "gis.brevardfl.gov/gissrv (open); bcpao.us site refuses automated clients",
    detail: "The county GIS parcel layer carries BCPAO's parcel ID, acres, DOR use code, owner and situs address, plus city limits and zoning. Used to place NOIs and fill parcel data.",
    ask: "None needed. bcpao.us itself is not required." },
  { source: "Space Florida board and Investment Committee packets", status: "used", host: "spaceflorida.gov (open)",
    detail: "27 packets from 2025 to 2026 read in full. Confirmed Project Daisy is Northrop Grumman (merged), added Blue Origin payload facility 125k SF, Project Horizon SIP, Beep terms, Relativity (Forge) financing. No building SF disclosed for Relativity, Beep, Horseshoe.",
    ask: "Re-check after the 12/10/2026 board (Relativity KSC sublease)." },
  { source: "Brevard County permits (BASS / Accela) and county website", status: "site-refuses", host: "brevardfl.gov, bass.brevardfl.gov",
    detail: "Network is open; the site returns 403 to automated clients. Not worked around.",
    ask: "Chapter 119 request to Brevard County Building Code Division: commercial new-construction permits, occupancy F and S, issued since 12/1/2024, with parcel ID, SF, valuation and status. Or export from BASS in a browser and drop the file in inputs/." },
  { source: "Palm Bay and Melbourne permit portals and agendas", status: "site-refuses", host: "palmbayfl.gov, melbourneflorida.org",
    detail: "Network is open; both sites return 403 to automated clients. Not worked around. Agenda items reach the tracker through news coverage for now.",
    ask: "Chapter 119 requests to each Building Department for the same F / S new-construction list; ask each Planning Department for the 2025 to 2026 site plan and rezoning log." },
  { source: "Planning board and council agendas", status: "used", host: "westmelbourne.gov, cityofrockledge.org (CivicPlus); titusvillefl / cocoafl / melbournefl / cocoabeachfl .api.civicclerk.com; webapi.legistar.com/v1/brevardfl (all open)",
    detail: "June 2025 to Nov 2026 scanned from packets and minutes. Added Heritage Gateway (245,700 SF, West Melbourne, council 12/1/2026), West Melbourne Business Center Bldgs 3-4, 9075 Ellis Rd, Cirrus flex, Cocoa 3600 Grissom 40 ac, Linde, Rockledge Yellow Place, Melbourne Lansing St. Palm Bay agendas could not be read directly; Melbourne before Oct 2025 not covered.",
    ask: "Next: an agenda importer on the Legistar and CivicClerk APIs (keyword search for rezoning to industrial, site plans, CUPs). Palm Bay: ask the City Clerk for the 2025-2026 P&Z and council packets." },
  { source: "Melbourne Airport Authority", status: "site-refuses", host: "mlbair.com",
    detail: "Site returns 403 to automated clients. Project Sky and Autobahn come from press summaries.",
    ask: "Request the Project Sky and Autobahn lease packets from the Authority, or download them in a browser." },
  { source: "EDC of Florida's Space Coast", status: "next", host: "spacecoastedc.org (open now)",
    detail: "Reachable after the network change; announcements so far came via search summaries.",
    ask: "None." },
  { source: "CoStar", status: "used", host: "upload",
    detail: "Submarket and Capital reports, 11/30/2026. Quarterly chart values read from the chart image (approximate). The construction list is a PDF summary without clear heights or parcels.",
    ask: "Export CoStar's property list (Industrial, Brevard, status Proposed / Under Construction / delivered since 1/2024) as Excel with clear height, docks, parcel, coordinates and quarterly figures; drop it in inputs/." },
  { source: "Broker reports (Colliers, CBRE, Cushman & Wakefield)", status: "manual", host: "n/a",
    detail: "None of the three publishes a Space Coast industrial report. LBR Q3 2026 (Drive) and NAI Realvest 3Q25 used.",
    ask: "Ask LBR and NAI Realvest for their Q4 2026 under-construction lists." },
  { source: "News (Florida Today, Orlando Business Journal)", status: "site-refuses", host: "floridatoday.com (402 paywall), bizjournals.com (403)",
    detail: "Read through search summaries and syndicated copies.",
    ask: "None needed; key facts are cross-checked against primary sources." },
];
