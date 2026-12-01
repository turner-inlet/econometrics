// Building specs for comparables, keyed "PROJECT-ID" or "PROJECT-ID|part name".
// Each spec is a list of claims like every other figure: c(value, sourceKey, { note }).
// Keys: clearHt (ft), docks, divisibleTo (SF), minUnit (SF), depth (ft), officeSf,
// askingRent ($/SF/yr, with basis NNN/MG/gross in note), salePsf ($/SF), loading, power, notes.

const c = (v, src, x = {}) => ({ v, src, ...x });

export const specs = {
  "BRV-020": { clearHt: [c(32, "jll-scbp", { note: "3/2026 brochure design: 32 ft (Bldgs 100, 200), 36 ft (300), 24 ft (400, 500); CoStar's current buildings differ in size, so check" })], docks: [c(145, "jll-scbp", { note: "3/2026 brochure: 31 + 57 + 57 dock doors; small bays have 14 drive-ins each" })], divisibleTo: [c(7000, "jll-scbp", { note: "3/2026 brochure: 28k / 17k / 35k / 7k / 7k by building" })], notes: [c("3/2026 JLL brochure design: 593,076 SF in five buildings (129,928 / 165,510 / 220,482 / 38,578 / 38,578), rear load, ESFR, 3-phase; 185 ft shared truck courts; 65 trailer stalls at Bldg 300. Marketing snapshot, superseded on total SF by CoStar 11/2026.", "jll-scbp")] },
  "BRV-111": { clearHt: [c(22, "listing-2161-franklin", { note: "listings say 22 to 24 ft" })], minUnit: [c(1750, "listing-2161-franklin")], askingRent: [c(15, "listing-2161-franklin", { note: "NNN, about $3.50 opex" })], loading: [c("7 grade-level doors (12 x 14 ft)", "listing-2161-franklin")] },
  "BRV-003": { clearHt: [c(32, "inlight-lcc")], divisibleTo: [c(25000, "inlight-lcc", { note: "listings say 25,000 or 30,000" })], notes: [c("Single building on 10 ac; M-2 zoning", "inlight-lcc")] },
  "BRV-041": { clearHt: [c(36, "trulogics-flyer")], notes: [c("Phase II offered as build-to-suit up to 350k SF", "trulogics-flyer")] },
  "BRV-040": { clearHt: [c(32, "harbour-brochure", { note: "brochure; building not stated" })], docks: [c(56, "harbour-brochure", { note: "brochure; building not stated" })], officeSf: [c(3000, "gs-coastal", { note: "Bldg 1: 151,000 warehouse + 3,000 office (C&W listing)" })] },
  "BRV-021": { clearHt: [c(32, "jll-sunpark")], notes: [c("Free-standing, 4.35 ac", "jll-sunpark")] },
  "BRV-020": { minUnit: [c(57590, "costar-sub", { note: "smallest building" })], notes: [c("Five buildings 57,590 to 265,800 SF; aimed at aerospace, defense, manufacturing, logistics", "yahoo-scbp")] },
  "BRV-001": { loading: [c("Rear-load", "hines-scip")] },
  "BRV-084": { clearHt: [c(20, "listing-pbflex")], minUnit: [c(1800, "listing-pbflex")], salePsf: [c(250, "listing-pbflex", { note: "condo units for sale" })] },
  "BRV-024": { askingRent: [c(12, "listing-ideal", { note: "gross, no CAM (Crexi); TotalCommercial shows $11.00" })] },
  "BRV-025": { notes: [c("Small-bay flex condos with mezzanine; 8 buildings x 8 units; units from $350,000", "listing-eyster")] },
  "BRV-002": { notes: [c("Two buildings; listings offer up to 316,980 SF", "connectcre-stotan")] },
  "BRV-061": { notes: [c("Delivered 2026; owner West Melbourne Business Center LLC", "costar-sub")] },
};

// Market-level comps from the LBR Q3 2026 report (licensed broker data; internal use).
export const leaseComps = [
  { address: "Harbour Logistics Ctr, N John Rodes Blvd, Melbourne", type: "Class A Distribution", sf: 154000, signed: "2026-08", rent: "Call for details", basis: "NNN", src: "lbr-q3" },
  { address: "3092 Oxbow Cir, Cocoa", type: "Industrial", sf: 38000, signed: "2026-08", rent: 14.5, basis: "NNN", src: "lbr-q3" },
  { address: "245 Gus Hipp Blvd, Rockledge", type: "Flex", sf: 7500, signed: "2026-09", rent: 18.0, basis: "MG", src: "lbr-q3" },
  { address: "4180 Dow Rd, Melbourne", type: "Industrial", sf: 5000, signed: "2026-08", rent: 17.0, basis: "MG", src: "lbr-q3" },
  { address: "2161 Franklin Dr NE, Palm Bay", type: "Industrial", sf: 3500, signed: "2026-10", rent: 15.0, basis: "NNN", src: "lbr-q3" },
  { address: "550 Gus Hipp Blvd, Rockledge", type: "Flex", sf: 2500, signed: "2026-08", rent: 13.5, basis: "NNN", src: "lbr-q3" },
];

export const saleComps = [
  { address: "5130 S Washington Ave, Titusville (2 bldgs)", type: "Sale-leaseback", built: "1968/2023", sf: 65569, sold: "2026-09", price: 10200000, psf: 155, cap: 8.19, src: "lbr-q3" },
  { address: "250 East Dr, Melbourne", type: "Warehouse", built: "1984/2002", sf: 24000, sold: "2026-07", price: 3850000, psf: 160, cap: 7.10, src: "lbr-q3" },
  { address: "2575 Doreatha Fields Ave NE, Palm Bay", type: "IOS", built: "1974", sf: 11734, sold: "2026-07", price: 2814000, psf: 240, cap: 6.00, src: "lbr-q3" },
  { address: "420 Shearer Blvd, Cocoa", type: "Manufacturing", built: "1979", sf: 19170, sold: "2026-07", price: 2600000, psf: 136, cap: null, src: "lbr-q3" },
  { address: "7724 Matrix Way, Melbourne", type: "Warehouse", built: "2020", sf: 12096, sold: "2026-09", price: 1900000, psf: 157, cap: null, src: "lbr-q3" },
  { address: "3640 N US Hwy 1, Cocoa", type: "Warehouse (owner-user)", built: "2018/2022", sf: 9264, sold: "2026-10", price: 1795000, psf: 194, cap: null, src: "lbr-q3" },
  { address: "5565 Schenck Ave, Viera (4 bldgs)", type: "Warehouse", built: "2004", sf: 38400, sold: "2026-09", price: 5850000, psf: 152, cap: null, src: "lbr-q3" },
  { address: "3990 S Babcock St, Melbourne", type: "Industrial (leased to Northrop Grumman)", built: null, sf: 107419, sold: "2026-05", price: 18650000, psf: 174, cap: null, src: "costar-sub" },
];
