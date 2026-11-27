// Card and detail rendering for the deal finder.
// One job: turn deal objects into HTML. No data lives here; no fetching
// happens here. Every string that comes from the data is escaped first.

import { CHECKED_ON, discountPct, dealScore, money } from "./deals.js";

export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function verdictClass(verdict) {
  if (verdict === "NEW LOW") return "verdict-new";
  if (verdict === "STRONG DEAL") return "verdict-strong";
  if (verdict === "MODEST CUT") return "verdict-modest";
  return "verdict-routine";
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const score = dealScore(deal);
  const saved = money(deal.usual - deal.sale);
  return `
<article class="deal-card" data-id="${escapeHtml(deal.id)}">
  <div class="deal-top">
    <span class="deal-category">${escapeHtml(deal.category)}</span>
    <span class="deal-store">${escapeHtml(deal.store)}</span>
  </div>
  <h3 class="deal-name"><a href="#/deal/${escapeHtml(deal.id)}">${escapeHtml(deal.product)}</a></h3>
  <div class="deal-prices">
    <span class="deal-sale">${money(deal.sale)}</span>
    <span class="deal-usual">${money(deal.usual)}</span>
    <span class="deal-off">-${pct}%</span>
  </div>
  <p class="deal-save">You save ${saved}</p>
  <div class="deal-signal">
    <span class="verdict ${verdictClass(deal.verdict)}">${escapeHtml(deal.verdict)}</span>
    <span class="deal-score" title="Deal score out of 100">Score ${score}/100</span>
  </div>
  <p class="deal-evidence">${escapeHtml(deal.evidence)}</p>
  <p class="deal-checked">Price checked ${escapeHtml(CHECKED_ON)} &middot; via
    <a href="${escapeHtml(deal.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(deal.source)}</a></p>
  <a class="deal-link" href="${escapeHtml(deal.link)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &rarr;</a>
</article>`;
}

export function dealGrid(deals) {
  if (!deals.length) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return deals.map(dealCard).join("\n");
}

export function dealDetail(deal, allDeals) {
  const pct = discountPct(deal);
  const score = dealScore(deal);
  const sameProduct = allDeals.filter(
    (d) => d.id !== deal.id && d.category === deal.category,
  );
  const compareRows = sameProduct
    .slice(0, 4)
    .map(
      (d) =>
        `<tr><td>${escapeHtml(d.product)}</td><td>${escapeHtml(d.store)}</td><td>${money(d.sale)}</td><td>-${discountPct(d)}%</td></tr>`,
    )
    .join("\n");
  return `
<article class="deal-detail">
  <p class="back"><a href="#">&larr; All deals</a></p>
  <div class="deal-top">
    <span class="deal-category">${escapeHtml(deal.category)}</span>
    <span class="deal-store">${escapeHtml(deal.store)}</span>
  </div>
  <h2>${escapeHtml(deal.product)}</h2>
  <div class="deal-prices big">
    <span class="deal-sale">${money(deal.sale)}</span>
    <span class="deal-usual">${money(deal.usual)}</span>
    <span class="deal-off">-${pct}%</span>
  </div>
  <p class="deal-save">You save ${money(deal.usual - deal.sale)} off the usual price.</p>
  <div class="deal-signal">
    <span class="verdict ${verdictClass(deal.verdict)}">${escapeHtml(deal.verdict)}</span>
    <span class="deal-score">Deal score ${score}/100</span>
  </div>
  <h3>Why this is a real deal</h3>
  <p>${escapeHtml(deal.evidence)}</p>
  <p class="deal-checked">Price checked ${escapeHtml(CHECKED_ON)} at ${escapeHtml(deal.store)}.
  Source: <a href="${escapeHtml(deal.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(deal.source)}</a>.
  Prices can change; confirm the price on the store page before you buy.</p>
  <p><a class="deal-link" href="${escapeHtml(deal.link)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &rarr;</a></p>
  <h3>More ${escapeHtml(deal.category)} deals</h3>
  <table class="compare">
    <thead><tr><th>Product</th><th>Store</th><th>Sale price</th><th>Off</th></tr></thead>
    <tbody>${compareRows}</tbody>
  </table>
</article>`;
}
