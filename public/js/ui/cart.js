import { BASKET_SIZE } from "../config.js";
import { getCartItems, getCartTotal } from "../domain/cart.js";
import { formatEuros } from "../domain/scoring.js";
import { append, createElement } from "./dom.js";
import { setChip } from "./hud.js";

export function refreshCartUI({ root, state, catalog, onRemove }) {
  const count = state.cart.length;
  const cartItems = getCartItems(state.cart, catalog);
  setChip(root.querySelector("#hud"), `${count}/${BASKET_SIZE}`);
  root.querySelector("#cbCount").textContent = `${count} / ${BASKET_SIZE}`;
  root.querySelector("#cbTotal").textContent = `Spolu ${formatEuros(getCartTotal(cartItems))}`;
  root.querySelector("#cbCheckout").disabled = count !== BASKET_SIZE;

  const chips = root.querySelector("#cbChips");
  chips.replaceChildren();
  if (count === 0) {
    append(chips, createElement("span", {
      className: "cb-empty",
      text: "Košík je prázdny — ťukni na predmet a pridaj ho.",
    }));
  } else {
    for (const item of cartItems) {
      const remove = createElement("button", {
        text: "✕",
        attributes: { type: "button", "aria-label": `Odobrať ${item.name}` },
      });
      remove.addEventListener("click", () => onRemove(item.id));
      const chip = createElement("span", { className: "cb-chip" });
      append(chip, document.createTextNode(`${item.emoji} ${item.name}`), remove);
      append(chips, chip);
    }
  }

  root.querySelectorAll(".item").forEach((card) => {
    const selected = state.cart.includes(card.dataset.id);
    card.classList.toggle("selected", selected);
    card.classList.toggle("locked", !selected && count >= BASKET_SIZE);
  });
}
