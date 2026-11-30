// Inlet's own assumptions for the forward view. These are NOT sourced facts: every figure the
// build derives from them is labeled an estimate, with this file as its basis. Edit freely.

// Share of SF expected to actually deliver, by the furthest stage a building has reached.
export const STAGE_PROBABILITY = {
  "Delivered": 1.0,
  "Under Construction": 0.95,
  "Permitted": 0.85,
  "Approved": 0.6,
  "Proposed": 0.35,
};

// When a building has no stated delivery date: months from its stage date to delivery.
export const DEFAULT_MONTHS_TO_DELIVERY = {
  "Under Construction": 12,
  "Permitted": 18,
  "Approved": 30,
  "Proposed": 42,
};

// Forward window for the "next five years" view.
export const HORIZON = { from: 2026, to: 2031 };

// Types that add leasable, multi-tenant space you would compete with. Everything else is
// committed to an owner or a named user (it absorbs demand but adds no vacant space).
export const COMPETITIVE_TYPES = ["Spec Warehouse", "Flex"];
