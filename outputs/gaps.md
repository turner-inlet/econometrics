# Source Gaps and Requests

As of 2026-11-30. Generated from `data/gaps.mjs`.

## SJRWMD ERP map layer

- Status: partial
- Host: permitting.sjrwmd.com/arcgis02 (open)
- What happened: All 11,283 Brevard ERP records pulled. Decided permits are digitized late (few after 2023), so it yields pending ERPs and older approvals, not the latest issuances. 18 industrial leads; 5 matched to projects.
- Next step: For the last 24 months: in ePermitting (Search > Regulatory Search), County = Brevard, type = ERP, received since 12/1/2024, Export to Excel, drop it in inputs/, run node scripts/import.mjs sjrwmd-export inputs/<file>. The live search API needs that screen's session, so a person has to run the export.

## FDEP construction stormwater NOIs

- Status: partial
- Host: ca.dep.state.fl.us/arcgis (open)
- What happened: Active Construction Generic Permit NOIs pulled and placed with county GIS. The public layer returns only about 200 Brevard records and misses known sites (Harbour, TruLogics, Innovation Park), so it is a partial feed. Found Cranes Creek Commerce, EquipmentShare Titusville, Titan Melbourne aggregate plant, Tibbetts Truss Plant.
- Next step: Run node scripts/import.mjs fdep-noi each refresh: it now includes construction dewatering permits (CGD), which carry many sites the NOI layer misses (12/2/2026: Amazon Project Satellite, Launch Commerce Center, Lockheed D5LE2, Foundation Commerce Center, Linde, plus new Titan Titusville, Smyrna Ready Mix and Sunbelt Rentals yards), places each on its county parcel and matches it to projects. For completeness, still request the full Brevard CGP NOI list since 12/1/2024 from FDEP Central District (Chapter 119).

## BCPAO parcel data (via Brevard County GIS)

- Status: used
- Host: gis.brevardfl.gov/gissrv (open); bcpao.us site refuses automated clients
- What happened: The county GIS parcel layer carries BCPAO's parcel ID, acres, DOR use code, owner and situs address, plus city limits and zoning. Used to place NOIs and fill parcel data.
- Next step: None needed. bcpao.us itself is not required.

## Space Florida board and Investment Committee packets

- Status: used
- Host: spaceflorida.gov (open)
- What happened: 27 packets from 2025 to 2026 read in full. Confirmed Project Daisy is Northrop Grumman (merged), added Blue Origin payload facility 125k SF, Project Horizon SIP, Beep terms, Relativity (Forge) financing. No building SF disclosed for Relativity, Beep, Horseshoe. 12/10/2026 board: Relativity's 239 ac, 30-year KSC sublease approved (per Florida Today and Spaceflight Now); the packet was not posted as of 12/11/2026.
- Next step: Read the 12/10/2026 board packet and the 11/23/2026 Investment Committee packet once posted (event pages on spaceflorida.gov) for Relativity, Beep and Horseshoe building sizes.

## Brevard County permits (BASS / Accela) and county website

- Status: site-refuses
- Host: brevardfl.gov, bass.brevardfl.gov
- What happened: Network is open; the site returns 403 to automated clients. Not worked around.
- Next step: Chapter 119 request to Brevard County Building Code Division: commercial new-construction permits, occupancy F and S, issued since 12/1/2024, with parcel ID, SF, valuation and status. Or export from BASS in a browser and drop the file in inputs/.

## Palm Bay and Melbourne permit portals and agendas

- Status: site-refuses
- Host: palmbayfl.gov, melbourneflorida.org
- What happened: Network is open; both sites return 403 to automated clients. Not worked around. Agenda items reach the tracker through news coverage for now.
- Next step: Chapter 119 requests to each Building Department for the same F / S new-construction list; ask each Planning Department for the 2025 to 2026 site plan and rezoning log.

## Planning board and council agendas

- Status: used
- Host: westmelbourne.gov, cityofrockledge.org (CivicPlus); titusvillefl / cocoafl / melbournefl / cocoabeachfl .api.civicclerk.com; webapi.legistar.com/v1/brevardfl (all open)
- What happened: June 2025 to Nov 2026 scanned from packets and minutes. Added Heritage Gateway (245,700 SF, West Melbourne, council 12/1/2026), West Melbourne Business Center Bldgs 3-4, 9075 Ellis Rd, Cirrus flex, Cocoa 3600 Grissom 40 ac, Linde, Rockledge Yellow Place, Melbourne Lansing St. Palm Bay agendas could not be read directly; Melbourne before Oct 2025 not covered.
- Next step: Run node scripts/import.mjs agendas (Titusville, Cocoa, Melbourne and Cocoa Beach on CivicClerk, including plain-text agendas and minutes outcomes; the county on Legistar) each refresh and work staging/agendas-<date>.md. Not covered by an API: West Melbourne and Rockledge (CivicPlus; read packets by hand) and Palm Bay (ask the City Clerk for the 2025-2026 P&Z and council packets).

## Melbourne Airport Authority

- Status: site-refuses
- Host: mlbair.com
- What happened: Site returns 403 to automated clients. Project Sky and Autobahn come from press summaries.
- Next step: Request the Project Sky and Autobahn lease packets from the Authority, or download them in a browser.

## EDC of Florida's Space Coast

- Status: next
- Host: spacecoastedc.org (open now)
- What happened: Reachable after the network change; announcements so far came via search summaries.
- Next step: None.

## CoStar

- Status: used
- Host: upload
- What happened: Submarket and Capital reports, 11/30/2026. Quarterly chart values read from the chart image (approximate). The construction list is a PDF summary without clear heights or parcels.
- Next step: Export CoStar's property list (Industrial, Brevard, status Proposed / Under Construction / delivered since 1/2024) as Excel with clear height, docks, parcel, coordinates and quarterly figures; drop it in inputs/.

## Delivered history (last 36 months) vs CoStar

- Status: partial
- Host: upload
- What happened: Checked 12/1/2026 against CoStar's quarterly net deliveries (read from the chart, approximate). 2026 matches within a few thousand SF a quarter. Missing: everything delivered 12/2023 to 12/2024 (CoStar about 130k SF: 2023-Q4 14k, 2024-Q3 97k, 2024-Q4 20k), about 73k SF of CoStar's 319k in 2025-Q1, and about 7k in 2025-Q4. The CoStar construction pages list only recent deliveries, so the tracker's delivered count understates the window by roughly 210k SF. Listing sites tag pipeline buildings as 2024 builds, so they are not a usable source for this. Added from listings on 12/1/2026: 2161 Franklin Dr NE, Palm Bay (12,250 SF, completed 2024, month unknown; Low confidence).
- Next step: In the CoStar property list export, include Industrial, Brevard, built or delivered since 12/2023, with RBA, delivery date, parcel and developer; the importer will match them. If that export is not available, ask CoStar or NAI Realvest for the 2024 delivered list.

## Broker reports (Colliers, CBRE, Cushman & Wakefield)

- Status: manual
- Host: n/a
- What happened: None of the three publishes a Space Coast industrial report. LBR Q3 2026 (Drive) and NAI Realvest 3Q25 used.
- Next step: Ask LBR and NAI Realvest for their Q4 2026 under-construction lists.

## News (Florida Today, Orlando Business Journal)

- Status: site-refuses
- Host: floridatoday.com (402 paywall), bizjournals.com (403)
- What happened: Read through search summaries and syndicated copies.
- Next step: None needed; key facts are cross-checked against primary sources.
