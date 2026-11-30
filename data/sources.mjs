// Every source a figure can cite. A claim's `src` is a key here.
// kind sets precedence when claims disagree (lib/model.mjs SOURCE_TIERS):
//   erp / noi / permit / agenda / bcpao (public record) > developer > costar / broker > press > web.
// access: "full" (whole document read), "snippet" (search-result summary only; open it before
// citing outward), "drive" (Inlet Google Drive, read-only), "upload" (file the user supplied),
// "api" (pulled by an importer).
// licensed: true marks CoStar-derived content: internal use only, never republished.

const S = (kind, asOf, title, publisher, url, extra = {}) => ({ kind, asOf, title, publisher, url, ...extra });

export const sources = {
  // Market reports and data the user supplied or holds
  "costar-sub": S("costar", "2026-11-30", "CoStar Industrial Submarket Report, Brevard County (Construction pp. 8-11; Key Indicators p. 2; Supply & Demand p. 16)", "CoStar Group, licensed to Inlet", null, { access: "upload", licensed: true, file: "Brevard_County-Industrial-Submarket-2026-11-30.pdf" }),
  "costar-cap": S("costar", "2026-11-30", "CoStar Industrial Capital Submarket Report, Brevard County", "CoStar Group, licensed to Inlet", null, { access: "upload", licensed: true, file: "Brevard_County-Industrial-Capital_Submarket-2026-11-30.pdf" }),
  "lbr-q3": S("broker", "2026-10-31", "Q3-2026 LBR Brevard County Industrial Report (CoStar & LBR transaction data)", "LBR Industrial Team", "https://drive.google.com/file/d/1IGk1Z4uBvRBIDbETuASFu8AW8h6Y7p8a/view", { access: "drive", licensed: true }),
  "madison-supp": S("broker", "2026-03-31", "Madison Space Coast Market Supplement, March 2026", "Madison", "https://drive.google.com/file/d/1cf6fhqKdreccXb84b5zQphDOT_QU-XxF/view", { access: "drive" }),
  "nai-3q25": S("broker", "2025-09-30", "Industrial Snapshot 3Q25 (Brevard County row)", "NAI Realvest", "https://www.nairealvest.com/wp-content/uploads/sites/18/Industrial-Snapshot-Q3-25.pdf", { access: "snippet" }),
  "matthews-q2-25": S("broker", "2025-06-30", "Q2 2025 Industrial Market Report, Space Coast (CoStar data)", "Matthews", "https://www.matthews.com/insights/q225-industrial-market-report-space-coast-fl", { access: "snippet" }),
  "sperry-snap": S("broker", "2026-06-30", "Space Coast CRE Market Snapshot (CoStar-derived)", "Sperry Flint", "https://www.sperryflint.com/post/space-coast-cre-market-snapshot", { access: "snippet" }),

  // Public records pulled by importers
  "sjrwmd-erp": S("erp", "2026-11-30", "SJRWMD ERP Boundaries layer (prmtbnd/MapServer/0), Brevard records", "St. Johns River Water Management District", "https://permitting.sjrwmd.com/arcgis02/rest/services/SVC/prmtbnd/MapServer/0", { access: "api" }),

  // Developer and company releases
  "hines-scip": S("developer", "2026-09-17", "Hines and KEY Group break ground on Space Coast Innovation Park in Titusville", "Hines", "https://www.hines.com/news/hines-and-key-group-break-ground-on-space-coast-innovation-park-in-titusville", { access: "snippet" }),
  "alston-scip": S("developer", "2026-09-21", "Space Coast Innovation Park breaks ground", "Alston Construction", "https://alstonco.com/2026/09/21/space-coast-innovation-park-breaks-ground/", { access: "snippet" }),
  "inlight-lcc": S("developer", "2026-07-09", "InLight Real Estate Partners breaks ground on Launch Commerce Center", "InLight Real Estate Partners", "https://inlightre.com/inlight-real-estate-partners-breaks-ground-on-launch-commerce-center/", { access: "snippet" }),
  "trulogics-flyer": S("developer", "2026-07-07", "TruLogics Distribution Center marketing flyer and listings", "Trusot Development (via listings)", "https://www.crexi.com/lease/properties/781632/florida-trulogics-distribution-center", { access: "snippet" }),
  "harbour-brochure": S("developer", "2026-03-01", "Harbour Logistics Center brochure", "Cushman & Wakefield (listing)", "https://totalcommercial.com/attachment/123271/Harbour%20Logistics%20Center%20Brochure.pdf", { access: "snippet" }),
  "dassault-pr": S("developer", "2025-10-14", "Dassault Aviation celebrates grand opening of Melbourne facility", "Dassault Aviation", "https://www.dassault-aviation.com/en/group/news/dassault-aviation-celebrates-grand-opening-of-melbourne-facility/", { access: "snippet" }),
  "l3h-2025-08": S("developer", "2025-08-21", "L3Harris expands Florida facility to support Golden Dome", "L3Harris", "https://www.l3harris.com/newsroom/press-release/2025/08/l3harris-expands-florida-facility-support-americas-golden-dome", { access: "snippet" }),
  "l3h-2024-12": S("developer", "2024-12-15", "L3Harris awarded grants for new buildings in Florida", "L3Harris", "https://www.l3harris.com/newsroom/press-release/2024/12/l3harris-awarded-grants-new-buildings-florida", { access: "snippet" }),
  "l3h-factsheet": S("developer", "2026-09-01", "L3Harris Florida State Fact Sheet", "L3Harris", "https://www.l3harris.com/sites/default/files/2026-09/L3Harris-Florida-State-Fact-Sheet.pdf", { access: "snippet" }),
  "lmt-d5": S("developer", "2025-01-31", "U.S. Navy awards Lockheed Martin $383 million; D5LE2 production facility groundbreaking", "Lockheed Martin", "https://news.lockheedmartin.com/2025-01-31-U-S-Navy-Awards-Lockheed-Martin-383-Million-", { access: "snippet" }),
  "amazon-kuiper": S("developer", "2024-08-15", "Project Kuiper satellite investment expansion in Florida", "Amazon", "https://www.aboutamazon.com/news/innovation-at-amazon/project-kuiper-satellite-investment-expansion-florida", { access: "snippet" }),
  "allpoints-pr": S("developer", "2026-04-15", "All Points signs agreement with NASA to lease 64 acres at KSC", "All Points Logistics", "https://spacecoastdaily.com/2026/04/breaking-all-points-signs-exclusive-agreement-with-nasa-to-lease-64-acres-at-ksc-", { access: "snippet" }),
  "spacefl-horizon": S("developer", "2026-05-20", "Governor DeSantis announces $600M Blue Origin investment", "Space Florida", "https://spaceflorida.gov/news/governor-ron-desantis-announces-600m-blue-origin-", { access: "snippet" }),
  "spacefl-relativity": S("developer", "2026-07-21", "Farnborough Air Show: Relativity Space expands in Florida", "Space Florida", "https://spaceflorida.gov/news/farnborough-air-show-relativity-space-expands-in-florida", { access: "snippet" }),

  // Press
  "obj-scip": S("press", "2026-09-22", "Construction begins on first phase of Space Coast Innovation Park", "Orlando Business Journal (cited in LBR Q3 2026)", "https://www.bizjournals.com/orlando/news/2026/09/22/space-coast-innovation-park-first-phase-construct.html", { access: "snippet" }),
  "ns13-scip": S("press", "2026-09-16", "Space Coast Innovation Park breaks ground in Titusville", "Spectrum News 13", "https://mynews13.com/fl/orlando/news/2026/09/16/space-coast-innovation-park-breaks-ground-in-titusville", { access: "snippet" }),
  "costar-news-scip": S("press", "2026-09-20", "CoStar News coverage of Space Coast Innovation Park build-out (up to 2M SF)", "CoStar News", "https://www.costar.com/article/1925679604/brevard-countys-aerospace-boom-meets-industrial-bottleneck", { access: "snippet" }),
  "ttv-scip3": S("press", "2026-10-15", "Titusville City Council approves Innovation Park expansion (Ordinances 33/34/35-2026)", "Talk of Titusville", "https://talkoftitusville.com/2026/10/15/titusville-city-council-reconsiders-controversial-chicken-farm-approves-innovation-park-expansion/", { access: "snippet" }),
  "ttv-scip3-preview": S("press", "2026-09-22", "Innovation Park Phase III PID preview (353.55 ac, up to 3,542,146 SF)", "Talk of Titusville", "https://talkoftitusville.com/2026/09/22/", { access: "snippet" }),
  "costar-news-stotan": S("press", "2026-05-15", "Brevard County industrial sector poised for launch (NASA Causeway Logistics Center)", "CoStar News", "https://www.costar.com/article/337239142/brevard-county-floridas-industrial-sector-is-poised-for-launch-amid-surge-in-aerospace-driven-demand", { access: "snippet" }),
  "rebiz-stotan": S("press", "2026-06-01", "Stotan, CrossHarbor Capital to develop 306,980 SF NASA Causeway Logistics Center", "REBusiness Online", "https://rebusinessonline.com/stotan-crossharbor-capital-to-develop-306980-sf-", { access: "snippet" }),
  "connectcre-stotan": S("press", "2026-06-01", "Stotan Industrial launches NASA Causeway Logistics Center", "Connect CRE", "https://www.connectcre.com/stories/chicago-based-stotan-industrial-launches-nasa-causeway-logistics-center-in-florida/", { access: "snippet" }),
  "costar-news-trusot": S("press", "2026-06-10", "Mexican developer breaks ground on first speculative industrial project in a decade on Florida's Space Coast", "CoStar News", "https://costar.com/article/1914159280/mexican-developer-breaks-ground-on-first-speculative-industrial-project-in-a-decade-on-floridas-space-coast", { access: "snippet" }),
  "gs-coastal": S("press", "2026-09-18", "Coastal Mechanical Services to move into new HQ at Melbourne industrial park", "GrowthSpotter", "https://www.growthspotter.com/2026/09/18/coastal-mechanical-services-to-move-into-new-hq-at-melbourne-industrial-park/", { access: "snippet" }),
  "ft-harbour": S("press", "2025-05-15", "Developers plan 530,000 sq ft industrial park in Melbourne", "Florida Today (via Yahoo)", "https://www.yahoo.com/news/articles/developers-plan-530-000-sq-100638143.html", { access: "snippet" }),
  "scd-extant": S("press", "2026-07-15", "Extant Aerospace breaks ground on aerospace manufacturing facility in Melbourne", "Space Coast Daily", "https://spacecoastdaily.com/2026/07/extant-aerospace-breaks-ground-on-state-of-the-art-aerospace-manufacturing-facility-in-melbourne/", { access: "snippet" }),
  "scd-zeppelin": S("press", "2025-09-15", "Amazon plans 652,000 SF West Melbourne warehouse as part of 117-acre Project Zeppelin", "Space Coast Daily", "https://spacecoastdaily.com/2025/09/amazon-plans-652000-square-foot-west-melbourne-warehouse-as-part-of-117-acre-project-zeppelin-project/", { access: "snippet" }),
  "cp-zeppelin": S("agenda", "2025-12-17", "West Melbourne council approves amended Project Zeppelin plan (6-1)", "CitizenPortal (council meeting record)", "https://citizenportal.ai/articles/7213084/florida/brevard-county/west-melbourne/council-approves-amended-project-zeppelin-plan-amazon-to-occupy-expanded-warehouse-footprint", { access: "snippet" }),
  "wfit-zeppelin": S("press", "2026-05-20", "WFIT local news: Amazon West Melbourne facility about 1.2M SF", "WFIT", "https://www.wfit.org/podcast/local-state-news/2026-05-19/wfit-local-state-news-may-20-2026-am", { access: "snippet" }),
  "ttv-amazon-tix": S("press", "2026-03-23", "Amazon reveals plans for Project Satellite facility in Titusville", "Talk of Titusville", "https://talkoftitusville.com/2026/03/23/amazon-reveals-plans-for-project-satellite-facility-in-titusville/", { access: "snippet" }),
  "defpost-northrop": S("press", "2026-08-04", "Northrop Grumman expands Melbourne", "The Defense Post", "https://thedefensepost.com/2026/08/04/northrop-grumman-expands-melbourne/", { access: "snippet" }),
  "avweek-dassault": S("press", "2025-10-15", "Dassault Falcon Jet opens Melbourne, Florida maintenance center", "Aviation Week", "https://aviationweek.com/business-aviation/maintenance-training/dassault-falcon-jet-opens-melbourne-florida-maintenance", { access: "snippet" }),
  "scc-sky": S("press", "2026-09-24", "Melbourne Airport approves 39-year Project Sky ground lease", "Space Coast CRE", "https://www.spacecoastcre.com/post/melbourne-airport-approves-39-year-project-sky-ground-lease", { access: "snippet" }),
  "flying-autobahn": S("press", "2026-02-15", "Project Autobahn at Melbourne Orlando International Airport", "FLYING", "https://www.flyingmag.com/project-autobahn-melbourne-florida-airport/", { access: "snippet" }),
  "pb-emerald": S("press", "2026-09-03", "Emerald Lakes logistics pivot (FD25-00002, Res. 2026-09)", "The Palm Bayer", "https://www.thepalmbayer.com/p/emerald-lakes-logistics-pivot-and", { access: "snippet" }),
  "yahoo-scbp": S("press", "2026-10-15", "Massive industrial park planned in Cocoa (Space Coast Business Park, Smith Development)", "Florida Today (via Yahoo)", "https://www.yahoo.com/news/articles/massive-industrial-park-planned-cocoa-090445352.html", { access: "snippet" }),
  "ttv-bo-tix": S("press", "2025-09-26", "Blue Origin expanding its presence in the Titusville area", "Talk of Titusville", "https://talkoftitusville.com/2025/09/26/blue-origin-expanding-its-presence-in-the-titusville-area/", { access: "snippet" }),
  "jmco-horizon": S("press", "2026-04-01", "Blue Origin Project Horizon permit filings (800,000 SF; SJRWMD permit 3/26/2026)", "Trade press summary", null, { access: "snippet" }),
  "ns13-bo-ppf": S("press", "2026-08-31", "Blue Origin breaks ground on payload processing facility at Cape Canaveral", "Spectrum News 13 / Fox 35 / WFTV", "https://fox35orlando.com/news/blue-origin-breaks-ground-80-million-payload-facility-cape-canaveral", { access: "snippet" }),
  "se-gigabay": S("press", "2025-01-31", "SpaceX Gigabay Florida (about 815,000 SF)", "Space Explored / Construction Dive", "https://www.constructiondive.com/news/spacex-florida-construction-gigabay-launchpad/740661/", { access: "snippet" }),
  "nsf-starfactory": S("press", "2025-04-15", "Starship groundwork facilities in Texas and Florida (Florida Starfactory about 1.5M SF)", "NASASpaceflight", "https://www.nasaspaceflight.com/2025/04/starship-groundwork-facilities-texas-florida/", { access: "snippet" }),
  "yahoo-beep": S("press", "2025-05-28", "Space Florida Project Beep: $247M aerospace development near KSC", "Florida Today (via Yahoo)", "https://www.yahoo.com/news/space-florida-project-beep-", { access: "snippet" }),
  "yahoo-relativity": S("press", "2026-08-27", "Relativity Space's $565M expansion plan (KSC tract, 200+ acres)", "Florida Today (via Yahoo)", "https://www.yahoo.com/news/relativity-spaces-565m-expansion-plan-150817462.html", { access: "snippet" }),

  // Listings (lowest weight; marketing copy)
  "jll-sunpark": S("web", "2026-06-01", "Grissom Pkwy 48,100 SF warehouse brochure / LoopNet listing", "JLL (listing)", "https://www.loopnet.com/Listing/0-Grissom-Pkwy-Cocoa-FL/40078734", { access: "snippet" }),
  "listing-eyster": S("web", "2026-10-01", "Eyster Commons Industrial Park listings (Dr. Joe Lee Smith Dr, Rockledge)", "Blue Marlin Real Estate (listing)", "https://www.loopnet.com/Listing/Dr-Joe-Lee-Smith-Drive-Rockledge-FL/34592841/", { access: "snippet" }),
  "listing-ideal": S("web", "2026-10-01", "Ideal Business Center, 3500 US Hwy 1, Cocoa (listings)", "JM Real Estate (listing)", "https://www.crexi.com/lease/properties/1187499/florida-ideal-business-center-mixed-use-campus-for-lease", { access: "snippet" }),
  "listing-digital": S("web", "2026-09-01", "Digital Light Drive build-to-suit, Melbourne 32934 (listings)", "Rofo (listing)", "https://rofo.com/commercial-real-estate/listings/FL/Melbourne/Digital-Light-Drive-Build-to-Suit-3309175.html", { access: "snippet" }),
  "listing-pbflex": S("web", "2026-10-01", "Palm Bay Flex Business Park (listings)", "Crexi (listing)", "https://www.crexi.com/properties/2641412/florida-palm-bay-flex-business-park", { access: "snippet" }),
  "listing-foundation": S("web", "2026-10-01", "Foundation Commerce Center, Palm Bay (listings and brochure)", "Crexi (listing)", "https://www.crexi.com/properties/2251255/florida-foundation-commerce-center", { access: "snippet" }),
};
