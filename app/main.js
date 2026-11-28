// Entry point for The Friday Ledger.
// One job: wire the toolbar to the deal list and keep the state in the URL
// so a filtered view can be linked and screenshotted.

import { DEALS, CATEGORIES, STORES } from "./data.js";
import { filterAndSort } from "./filters.js";
import { renderStats, renderChips, renderDeals } from "./render.js";

const grid = document.getElementById("deal-grid");
const count = document.getElementById("result-count");
const chips = document.getElementById("category-chips");
const stats = document.getElementById("stats");
const searchInput = document.getElementById("search");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort");
const newLowsToggle = document.getElementById("new-lows-only");
const clearButton = document.getElementById("clear-filters");

function readStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    query: params.get("q") || "",
    category: CATEGORIES.includes(params.get("cat")) ? params.get("cat") : "All",
    store: STORES.includes(params.get("store")) ? params.get("store") : "All",
    minDiscount: [0, 25, 40, 50].includes(Number(params.get("min"))) ? Number(params.get("min")) : 0,
    sort: ["pct", "saving", "price", "new-lows"].includes(params.get("sort")) ? params.get("sort") : "pct",
    onlyNewLows: params.get("newlows") === "1"
  };
}

function writeStateToUrl(state) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort !== "pct") params.set("sort", state.sort);
  if (state.onlyNewLows) params.set("newlows", "1");
  const query = params.toString();
  history.replaceState(null, "", query ? "?" + query : window.location.pathname);
}

const state = readStateFromUrl();

function categoryCounts() {
  const counts = { total: DEALS.length };
  for (const deal of DEALS) counts[deal.category] = (counts[deal.category] || 0) + 1;
  return counts;
}

function renderAll() {
  renderStats(DEALS, stats);
  renderChips(CATEGORIES, categoryCounts(), state.category, chips, (category) => {
    state.category = category;
    renderAll();
    writeStateToUrl(state);
  });
  renderDeals(filterAndSort(DEALS, state), grid, count);
}

function syncControls() {
  searchInput.value = state.query;
  storeSelect.value = state.store;
  discountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  newLowsToggle.checked = state.onlyNewLows;
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  renderAll();
  writeStateToUrl(state);
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  renderAll();
  writeStateToUrl(state);
});
discountSelect.addEventListener("change", () => {
  state.minDiscount = Number(discountSelect.value);
  renderAll();
  writeStateToUrl(state);
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  renderAll();
  writeStateToUrl(state);
});
newLowsToggle.addEventListener("change", () => {
  state.onlyNewLows = newLowsToggle.checked;
  renderAll();
  writeStateToUrl(state);
});
clearButton.addEventListener("click", () => {
  state.query = "";
  state.category = "All";
  state.store = "All";
  state.minDiscount = 0;
  state.sort = "pct";
  state.onlyNewLows = false;
  syncControls();
  renderAll();
  writeStateToUrl(state);
  searchInput.focus();
});

syncControls();
renderAll();
