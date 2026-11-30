# Source Gaps and Requests

As of 2026-11-30. Generated from `data/gaps.mjs`.

## SJRWMD ERP (ArcGIS layer)

- Status: partial
- Host: permitting.sjrwmd.com
- What happened: Public ERP Boundaries layer pulled (11,283 Brevard records). Decided permits are digitized late: almost none after 2023, so it shows pending ERPs and older approvals, not the last 24 months of issuances.
- Next step: In ePermitting, Search > Regulatory Search: County = Brevard, Application type = ERP, Received date 12/1/2024 to today, Export to Excel. Drop the file in inputs/ and run: node scripts/import.mjs sjrwmd-export inputs/<file>.xlsx

## SJRWMD ePermitting search API

- Status: blocked
- Host: permitting.sjrwmd.com/restapi
- What happened: The project search endpoint answers but ignores county and permit-type filters without the app's session form; the search screen does not render headless.
- Next step: Same manual export as above.

## FDEP stormwater NOIs (CGP)

- Status: not-tried
- Host: geodata.dep.state.fl.us (reachable), ca.dep.state.fl.us (blocked by the site)
- What happened: Not pulled this run.
- Next step: Next run: query FDEP's NPDES stormwater layer for Brevard NOIs since 12/2024, or request the Brevard CGP NOI list from FDEP Central District (Chapter 119).

## Brevard County BASS / Accela permits

- Status: blocked
- Host: bass.brevardfl.gov, www.brevardfl.gov (site returns 403 to automated clients)
- What happened: County GIS (gis.brevardfl.gov/gissrv) is reachable and has Accela and Planning_Development folders; not yet mined.
- Next step: Chapter 119 request to Brevard County Building Code Division: commercial new-construction permits, occupancy F and S, issued since 12/1/2024, with parcel ID, SF, valuation, status.

## City permit portals (Palm Bay, Melbourne, West Melbourne, Titusville, Cocoa, Rockledge)

- Status: blocked
- Host: www.palmbayfl.gov, www.melbourneflorida.org (403 to automated clients); westmelbourne.gov, titusville.com, cocoafl.org reachable
- What happened: Not pulled this run.
- Next step: Chapter 119 request to each building department for the same F / S occupancy new-construction list. Palm Bay, Melbourne and West Melbourne first (closest to the John Rodes site).

## P&Z agendas

- Status: partial
- Host: various
- What happened: Used through news coverage (Titusville Ordinances 33-35-2026, West Melbourne Zeppelin, Palm Bay Emerald Lakes). Pending: West Melbourne BJ Lane annexation for an industrial warehouse site (Council item 8.D, 10/20/2026), Cocoa Ordinances 01/02-2026 second reading.
- Next step: Pull the West Melbourne 10/20/2026 packet and the Cocoa second-reading minutes.

## BCPAO parcel data

- Status: blocked
- Host: www.bcpao.us (403 to automated clients); gis.bcpao.us, publicdata.bcpao.us (proxy 502)
- What happened: No parcel IDs, acres or use codes filled from BCPAO yet.
- Next step: Download the BCPAO Public Data parcel extract (bcpao.us > Public Data) and drop it in inputs/, or allow gis.bcpao.us in the environment network settings.

## CoStar

- Status: used
- Host: upload
- What happened: Industrial Submarket and Capital reports, 11/30/2026. The construction list is a PDF summary.
- Next step: Export CoStar's property list (Industrial, Brevard, Construction Status = Proposed / Under Construction / Delivered since 12/2024) as CSV or Excel with clear height, docks, parcel and coordinates, and drop it in inputs/.

## Broker reports (Colliers, CBRE, Cushman & Wakefield)

- Status: manual
- Host: n/a
- What happened: None of the three publishes a Space Coast industrial report. LBR Q3 2026 (Drive) and NAI Realvest 3Q25 used.
- Next step: Ask LBR and NAI Realvest for their Q4 2026 under-construction lists.

## News sites (Florida Today, Orlando Business Journal)

- Status: blocked
- Host: www.floridatoday.com (402 paywall), www.bizjournals.com (403)
- What happened: Read through search summaries and syndicated copies only.
- Next step: None needed; key items are cross-checked against CoStar and developer releases.
