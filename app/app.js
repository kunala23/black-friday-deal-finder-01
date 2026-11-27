// Bargain Beacon wiring: controls, routing and rendering.
// One job: connect the page's controls to the deal list and keep the URL,
// the controls and the grid in agreement.

import { DEALS, CATEGORIES, STORES, CHECKED_ON, money } from "./deals.js";
import { DEFAULT_FILTERS, filtersFromUrl, filtersToUrl, applyFilters, summarize } from "./filters.js";
import { dealGrid, dealDetail } from "./render.js";

const grid = document.getElementById("deal-grid");
const summary = document.getElementById("summary");
const detail = document.getElementById("deal-detail");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const storeSelect = document.getElementById("store");
const discountSelect = document.getElementById("min-discount");
const sortSelect = document.getElementById("sort");

function fillSelect(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
}

fillSelect(categorySelect, CATEGORIES);
fillSelect(storeSelect, STORES);

let filters = filtersFromUrl(window.location);

function readControls() {
  return {
    q: searchInput.value.trim(),
    category: categorySelect.value,
    store: storeSelect.value,
    minDiscount: Number.parseInt(discountSelect.value, 10) || 0,
    sort: sortSelect.value,
  };
}

function writeControls(next) {
  searchInput.value = next.q;
  categorySelect.value = next.category;
  storeSelect.value = next.store;
  discountSelect.value = String(next.minDiscount);
  sortSelect.value = next.sort;
}

function render() {
  const shown = applyFilters(DEALS, filters);
  const stats = summarize(shown);
  summary.textContent =
    `Showing ${stats.shown} of ${stats.total} deals` +
    ` · best discount -${stats.best}%` +
    ` · ${stats.newLows} new lows` +
    ` · ${money(stats.saved)} total savings in view` +
    ` · prices checked ${CHECKED_ON}`;
  grid.innerHTML = dealGrid(shown);
  const params = new URLSearchParams(window.location.search);
  const dealId = params.get("deal");
  const match = window.location.hash.match(/^#\/deal\/([\w-]+)$/);
  const wanted = dealId || (match && match[1]);
  if (wanted) {
    const deal = DEALS.find((d) => d.id === wanted);
    if (deal) {
      detail.innerHTML = dealDetail(deal, DEALS);
      detail.hidden = false;
      grid.hidden = true;
      summary.hidden = true;
      window.scrollTo(0, 0);
      return;
    }
  }
  detail.hidden = true;
  detail.innerHTML = "";
  grid.hidden = false;
  summary.hidden = false;
}

function syncUrl() {
  const next = filtersToUrl(filters);
  const target = next + window.location.hash;
  const current = window.location.search + window.location.hash;
  if (target !== current) {
    window.history.replaceState(null, "", target || window.location.pathname);
  }
}

function onControlChange() {
  filters = readControls();
  syncUrl();
  render();
}

for (const control of [searchInput, categorySelect, storeSelect, discountSelect, sortSelect]) {
  control.addEventListener("input", onControlChange);
  control.addEventListener("change", onControlChange);
}

document.getElementById("clear-filters").addEventListener("click", () => {
  filters = { ...DEFAULT_FILTERS };
  writeControls(filters);
  syncUrl();
  render();
});

window.addEventListener("hashchange", render);

writeControls(filters);
render();
