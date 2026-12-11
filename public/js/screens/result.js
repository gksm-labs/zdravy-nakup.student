import { items } from "../data/items.js";
import { tiers } from "../data/tiers.js";
import { getCartItems, getCartTotal } from "../domain/cart.js";
import { createLocalOverview } from "../domain/local-overview.js";
import { formatEuros, formatPoints, getPointsClass, getTier } from "../domain/scoring.js";
import { append, createActionButton, createElement } from "../ui/dom.js";
import { buildVerdictCard } from "../ui/verdict-card.js";

function animateScore(stage, score) {
  const element = stage.querySelector("#countUp");
  let startedAt = null;
  function tick(timestamp) {
    if (!startedAt) startedAt = timestamp;
    const progress = Math.min(1, (timestamp - startedAt) / 900);
    element.textContent = Math.round(score * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

export function renderResult(stage, state, { onRestart }) {
  stage.classList.add("result");
  const cartItems = getCartItems(state.cart, items);
  const tier = getTier(state.score, tiers);
  append(stage, createElement("div", { className: "tier-emoji", text: tier.emoji }));

  const score = append(
    createElement("div", { className: "score-big" }),
    createElement("span", { id: "countUp", text: "0" }),
    createElement("small", { text: " / 100" }),
  );
  append(
    stage,
    score,
    createElement("div", { className: `tier-name ${tier.cls}`, text: tier.name }),
    createElement("p", { className: "tier-text", text: tier.text }),
  );

  const scale = createElement("div", { className: "tier-scale" });
  [...tiers].reverse().forEach((entry) => {
    append(scale, createElement("span", {
      className: entry === tier ? "hit" : undefined,
      text: `${entry.emoji} ${entry.name}`,
    }));
  });
  append(stage, scale);

  const summary = append(createElement("div", { className: "menu-summary" }), createElement("h3", { text: "Váš nákup" }));
  const list = createElement("ul");
  cartItems.forEach((item) => {
    const left = append(
      createElement("span"),
      createElement("span", { className: "when", text: formatEuros(item.price) }),
      document.createTextNode(`${item.emoji} ${item.name}`),
    );
    append(list, append(
      createElement("li"),
      left,
      createElement("span", { className: `pts ${getPointsClass(item.pts)}`, text: formatPoints(item.pts) }),
    ));
  });
  append(summary, list);
  const total = append(
    createElement("div", { className: "sum-total" }),
    createElement("span", { text: "Spolu" }),
    createElement("span", { text: formatEuros(getCartTotal(cartItems)) }),
  );
  append(summary, total);
  append(stage, summary);

  if (state.defense) {
    append(stage, append(
      createElement("div", { className: "quote-card" }),
      createElement("h3", { text: "⚖️ Vaša obhajoba" }),
      createElement("p", { text: `„${state.defense}“` }),
    ));
  }

  append(
    stage,
    buildVerdictCard(state.overview ?? createLocalOverview(cartItems, state.score)),
    createActionButton("Hrať znova", "red", onRestart),
  );
  animateScore(stage, state.score);
}
