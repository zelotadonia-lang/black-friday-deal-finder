// Rendering for The Friday Ledger.
// One job: turn a deal list into DOM — stats, category chips, deal cards.

import { savings } from "./filters.js";
import { SIGNAL_LABELS } from "./data.js";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatMoney(value) {
  return money.format(value);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderStats(deals, statsRoot) {
  const totalSaved = deals.reduce((sum, d) => sum + savings(d), 0);
  const newLows = deals.filter((d) => d.signal === "new-low").length;
  const best = deals.reduce((top, d) => (d.pct > top.pct ? d : top), deals[0]);
  const figures = [
    { value: String(deals.length), label: "deals checked today" },
    { value: String(newLows), label: "at a new all-time low" },
    { value: best.pct + "%", label: "deepest cut · " + best.name },
    { value: formatMoney(totalSaved), label: "total savings across the list" }
  ];
  statsRoot.replaceChildren();
  for (const fig of figures) {
    const item = el("div", "stat");
    item.append(el("span", "stat-value", fig.value), el("span", "stat-label", fig.label));
    statsRoot.append(item);
  }
}

export function renderChips(categories, counts, active, chipsRoot, onPick) {
  chipsRoot.replaceChildren();
  for (const category of ["All", ...categories]) {
    const button = el("button", "chip" + (category === active ? " chip-active" : ""), category);
    button.type = "button";
    button.setAttribute("aria-pressed", String(category === active));
    const count = category === "All" ? counts.total : (counts[category] || 0);
    button.append(el("span", "chip-count", String(count)));
    button.addEventListener("click", () => onPick(category));
    chipsRoot.append(button);
  }
}

function verdictPill(deal) {
  return el("span", "verdict verdict-" + deal.signal, SIGNAL_LABELS[deal.signal]);
}

function dealCard(deal) {
  const card = el("article", "deal");
  card.id = "deal-" + deal.id;

  const head = el("div", "deal-head");
  head.append(el("span", "deal-category", deal.category), el("span", "deal-store", deal.store));
  card.append(head);

  card.append(el("h3", "deal-name", deal.name));

  const prices = el("div", "deal-prices");
  const sale = el("p", "deal-sale", formatMoney(deal.sale));
  const usual = el("p", "deal-usual");
  usual.append(el("span", "deal-usual-label", "Usually "), el("s", null, formatMoney(deal.usual)));
  const badge = el("span", "deal-pct", "−" + deal.pct + "%");
  badge.setAttribute("aria-label", deal.pct + " percent off");
  prices.append(sale, usual, badge);
  card.append(prices);

  const saveLine = el("p", "deal-save", "You save " + formatMoney(savings(deal)));
  card.append(saveLine);

  const verdict = el("p", "deal-verdict");
  verdict.append(verdictPill(deal), el("span", "deal-evidence", deal.evidence));
  card.append(verdict);

  if (deal.code) {
    card.append(el("p", "deal-code", "Code: " + deal.code));
  }

  const meta = el("p", "deal-checked");
  meta.append(el("span", null, "Checked " + deal.checked + " · Price read at "));
  const source = el("a", "deal-source", deal.sourceName);
  source.href = deal.sourceUrl;
  source.target = "_blank";
  source.rel = "noopener";
  meta.append(source);
  card.append(meta);

  const link = el("a", "deal-link", "View at " + deal.store);
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.setAttribute("aria-label", "View " + deal.name + " at " + deal.store);
  card.append(link);

  return card;
}

export function renderDeals(deals, gridRoot, countRoot) {
  gridRoot.replaceChildren();
  if (deals.length === 0) {
    const empty = el("div", "empty");
    empty.append(
      el("p", "empty-title", "No deals match those filters."),
      el("p", "empty-body", "Try a different search word, or clear a filter above.")
    );
    gridRoot.append(empty);
  } else {
    for (const deal of deals) gridRoot.append(dealCard(deal));
  }
  countRoot.textContent = deals.length === 1
    ? "1 deal"
    : deals.length + " deals";
}
