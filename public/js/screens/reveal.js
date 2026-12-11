import { items } from "../data/items.js";
import { getCartItems, getCartTotal, getRawPoints } from "../domain/cart.js";
import { formatEuros, formatPoints, getPointsClass } from "../domain/scoring.js";
import { append, appendScreenHeading, createActionButton, createElement } from "../ui/dom.js";

const BADGES = {
  down: ["badge down", "↓ Znižuje cholesterol"],
  up: ["badge up", "↑ Zvyšuje cholesterol"],
  flat: ["badge flat", "→ Nepriamy vplyv"],
};

export function renderReveal(stage, state, { onDefend }) {
  const cartItems = getCartItems(state.cart, items);
  appendScreenHeading(stage, {
    tag: "Pokladňa · odhalenie",
    tagClass: "red",
    title: "Čo ste to vlastne kúpili?",
    subtitle: "Pokladňa odhaľuje skrytý vplyv každého predmetu na cholesterol. Pozorne si to prečítajte — za chvíľu budete nákup obhajovať.",
  });

  const list = createElement("div", { className: "reveal-list" });
  cartItems.forEach((item, index) => {
    const [badgeClass, badgeText] = BADGES[item.dir];
    const row = createElement("div", { className: "reveal-row" });
    row.style.animationDelay = `${index * 0.22}s`;
    const head = append(
      createElement("div", { className: "r-head" }),
      createElement("span", { className: "r-emoji", text: item.emoji }),
      createElement("span", { className: "r-name", text: item.name }),
      createElement("span", { className: badgeClass, text: badgeText }),
      createElement("span", { className: "r-price", text: formatEuros(item.price) }),
      createElement("span", { className: `r-pts ${getPointsClass(item.pts)}`, text: formatPoints(item.pts) }),
    );
    append(row, head, createElement("p", { className: "r-why", text: item.why }));
    append(list, row);
  });
  append(stage, list);

  const rawPoints = getRawPoints(cartItems);
  const total = append(
    createElement("div", { className: "reveal-total" }),
    createElement("span", {
      className: "t-label",
      text: `Účet ${formatEuros(getCartTotal(cartItems))} · body predmetov ${rawPoints > 0 ? "+" : ""}${rawPoints}`,
    }),
    createElement("span", { className: "t-val", text: `Skóre ${state.score} / 100` }),
  );
  append(stage, total, createActionButton("Obhájiť nákup pred súdom", "red", onDefend));
}
