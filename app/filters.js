// Filtering and sorting for The Friday Ledger.
// One job: take the deal list and a filter state, return the deals to show.

export function savings(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function matchesQuery(deal, query) {
  if (!query) return true;
  const hay = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every((word) => hay.includes(word));
}

export function applyFilters(deals, state) {
  return deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (deal.pct < state.minDiscount) return false;
    if (state.onlyNewLows && deal.signal !== "new-low") return false;
    return matchesQuery(deal, state.query);
  });
}

const SORTERS = {
  "pct": (a, b) => b.pct - a.pct || savings(b) - savings(a),
  "saving": (a, b) => savings(b) - savings(a) || b.pct - a.pct,
  "price": (a, b) => a.sale - b.sale || b.pct - a.pct,
  "new-lows": (a, b) => {
    const rank = (d) => (d.signal === "new-low" ? 0 : d.signal === "strong" ? 1 : 2);
    return rank(a) - rank(b) || b.pct - a.pct;
  }
};

export function sortDeals(deals, sortKey) {
  const sorter = SORTERS[sortKey] || SORTERS.pct;
  return [...deals].sort(sorter);
}

export function filterAndSort(deals, state) {
  return sortDeals(applyFilters(deals, state), state.sort);
}
