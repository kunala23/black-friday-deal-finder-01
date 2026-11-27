// Filtering, searching and sorting for the deal list.
// One job: take the full deal list and a set of controls, return the deals
// a shopper should see, in the order they should see them.

import { DEALS, discountPct, dealScore } from "./deals.js";

export const DEFAULT_FILTERS = {
  q: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "score",
};

// Read the controls from the page's URL so a filtered view is shareable
// and so screenshots can show a filter actually working.
export function filtersFromUrl(url) {
  const params = new URLSearchParams(url.search);
  const filters = { ...DEFAULT_FILTERS };
  if (params.get("q")) filters.q = params.get("q");
  if (params.get("category")) filters.category = params.get("category");
  if (params.get("store")) filters.store = params.get("store");
  const min = Number.parseInt(params.get("min") ?? "", 10);
  if (Number.isFinite(min) && min > 0) filters.minDiscount = min;
  if (params.get("sort")) filters.sort = params.get("sort");
  return filters;
}

// Write the controls back into the URL without reloading the page.
export function filtersToUrl(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category !== "All") params.set("category", filters.category);
  if (filters.store !== "All") params.set("store", filters.store);
  if (filters.minDiscount > 0) params.set("min", String(filters.minDiscount));
  if (filters.sort !== "score") params.set("sort", filters.sort);
  const query = params.toString();
  return query ? "?" + query : "";
}

function matchesQuery(deal, q) {
  if (!q) return true;
  const haystack = [deal.product, deal.store, deal.category, deal.verdict]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function applyFilters(deals, filters) {
  const kept = deals.filter((deal) => {
    if (!matchesQuery(deal, filters.q)) return false;
    if (filters.category !== "All" && deal.category !== filters.category) return false;
    if (filters.store !== "All" && deal.store !== filters.store) return false;
    if (discountPct(deal) < filters.minDiscount) return false;
    return true;
  });
  return sortDeals(kept, filters.sort);
}

function sortDeals(deals, sort) {
  const list = [...deals];
  if (sort === "discount") {
    list.sort((a, b) => discountPct(b) - discountPct(a) || a.sale - b.sale);
  } else if (sort === "price-low") {
    list.sort((a, b) => a.sale - b.sale);
  } else if (sort === "price-high") {
    list.sort((a, b) => b.sale - a.sale);
  } else if (sort === "saving") {
    list.sort((a, b) => b.usual - b.sale - (a.usual - a.sale));
  } else {
    // "score": best genuine bargains first.
    list.sort((a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a));
  }
  return list;
}

// Totals for the summary line above the grid.
export function summarize(deals) {
  const total = DEALS.length;
  const shown = deals.length;
  const best = deals.length ? Math.max(...deals.map((d) => discountPct(d))) : 0;
  const saved = deals.reduce((sum, d) => sum + (d.usual - d.sale), 0);
  const newLows = deals.filter((d) => d.verdict === "NEW LOW").length;
  return { total, shown, best, saved, newLows };
}
