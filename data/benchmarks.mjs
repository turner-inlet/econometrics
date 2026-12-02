// Market-level figures from broker / CoStar reports, for reconciling the bottom-up project list.
// Never computed: each row is what the source states, with its geography and period.

const b = (metric, value, unit, geography, period, src, note = "") => ({ metric, value, unit, geography, period, src, note });

export const benchmarks = [
  b("Under construction", 2195217, "SF", "Brevard County (CoStar submarket)", "2026 Q4 QTD", "costar-sub", "Logistics 1,358,988; Specialized 764,428; Flex 71,801"),
  b("Proposed, next 8 quarters", 1863468, "SF", "Brevard County", "2026 Q4", "costar-sub"),
  b("Delivered, past 8 quarters", 690246, "SF", "Brevard County", "2026 Q4", "costar-sub"),
  b("Deliveries, trailing 12 months", 310000, "SF", "Brevard County", "2026 Q4", "costar-sub"),
  b("Net absorption, trailing 12 months", 457000, "SF", "Brevard County", "2026 Q4", "costar-sub"),
  b("Inventory", 33498697, "SF", "Brevard County", "2026 Q4", "costar-sub"),
  b("Vacancy", 3.2, "%", "Brevard County", "2026 Q4", "costar-sub"),
  b("Market asking rent", 13.70, "$/SF/yr", "Brevard County", "2026 Q4", "costar-sub", "Logistics $12.81; Specialized $13.74; Flex $15.78"),
  b("Forecast inventory growth 2027", 589444, "SF", "Brevard County", "CoStar forecast", "costar-sub"),
  b("Non-owner-occupied industrial delivered since 2014", 690011, "SF", "Brevard County", "2014 to 2025", "edc-spec-letter-2025-12", "27 buildings, per CoStar data cited by the EDC; 443,046 SF excluding the Titusville Logistics Center (247,069 SF)"),
  b("Unfulfilled industrial demand (inquiries)", 11400000, "SF", "Space Coast region", "2020 to 2025", "edc-spec-letter-2025-12", "'up to' 11.4M SF of requirements from RFPs and direct inquiries the EDC could not place; a demand signal, not absorption"),
  b("Forecast inventory growth 2028", 1203206, "SF", "Brevard County", "CoStar forecast", "costar-sub"),
  b("Forecast inventory growth 2029", 580236, "SF", "Brevard County", "CoStar forecast", "costar-sub"),
  b("Forecast inventory growth 2030", 630891, "SF", "Brevard County", "CoStar forecast", "costar-sub"),
  b("Inventory", 33200000, "SF", "Brevard market", "2026 Q3", "lbr-q3"),
  b("Vacancy", 3.6, "%", "Brevard", "2026 Q3", "lbr-q3"),
  b("Average rent", 13.09, "$/SF/yr", "Brevard", "2026 Q3", "lbr-q3", "LBR transaction average; differs from CoStar asking"),
  b("Under construction", 684575, "SF", "Brevard", "~2026 Q2", "sperry-snap", "2.7% of inventory; snippet only"),
  b("Under construction", 200491, "SF", "Brevard County", "2025 Q3", "nai-3q25", "snippet only"),
  b("Under construction", 148000, "SF", "Space Coast", "2025 Q2", "matthews-q2-25", "snippet only"),
  b("Vacancy", 3.4, "%", "Brevard County", "2025 Q3", "nai-3q25"),
];

// CoStar net inventory growth by year (Supply & Demand Trends, p. 16): actuals, YTD, forecast.
// Net of demolitions, so it can sit below gross deliveries.
export const costarSupply = [
  { year: 2021, sf: 48194, kind: "actual" },
  { year: 2022, sf: 505032, kind: "actual" },
  { year: 2023, sf: 168979, kind: "actual" },
  { year: 2024, sf: 104626, kind: "actual" },
  { year: 2025, sf: 348292, kind: "actual" },
  { year: 2026, sf: 309794, kind: "ytd" },
  { year: 2027, sf: 589444, kind: "forecast" },
  { year: 2028, sf: 1203206, kind: "forecast" },
  { year: 2029, sf: 580236, kind: "forecast" },
  { year: 2030, sf: 630891, kind: "forecast" },
].map(r => ({ ...r, src: "costar-sub" }));
