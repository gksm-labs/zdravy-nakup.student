import { BACKEND_STORAGE_KEY, BASKET_SIZE, VERDICT_ENDPOINT } from "./config.js";
import { items } from "./data/items.js";
import { getCartItems, toggleCartItem } from "./domain/cart.js";
import { createLocalOverview } from "./domain/local-overview.js";
import { calculateScore } from "./domain/scoring.js";
import { fetchAiOverview } from "./services/verdict-api.js";
import { createInitialState } from "./state/game-state.js";
import { renderDefense, renderLoading } from "./screens/defense.js";
import { renderIntro } from "./screens/intro.js";
import { renderResult } from "./screens/result.js";
import { renderReveal } from "./screens/reveal.js";
import { renderShop } from "./screens/shop.js";
import { refreshCartUI } from "./ui/cart.js";
import { setChip, setPhase } from "./ui/hud.js";

export function startApp(root) {
  const stage = root.querySelector("#stage");
  const hud = root.querySelector("#hud");
  const cartbar = root.querySelector("#cartbar");
  let state = createInitialState();

  function showScreen(render, top = false) {
    stage.className = `screen${top ? " top" : ""}`;
    stage.replaceChildren();
    render(stage);
    void stage.offsetWidth;
    stage.classList.add("enter");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showCart(visible) {
    cartbar.hidden = !visible;
    root.classList.toggle("has-cartbar", visible);
  }

  function refreshCart() {
    refreshCartUI({ root, state, catalog: items, onRemove: (id) => toggleItem(id, null) });
  }

  function showIntro() {
    hud.hidden = true;
    showCart(false);
    showScreen((screen) => renderIntro(screen, {
      onStart() {
        try {
          localStorage.setItem(BACKEND_STORAGE_KEY, window.location.origin + VERDICT_ENDPOINT);
        } catch {
          // The game continues without the AI overview when storage is unavailable.
        }
        showShop();
      },
    }));
  }

  function showShop() {
    setPhase(hud, 0);
    showCart(true);
    showScreen((screen) => renderShop(screen, state, { onToggle: toggleItem }), true);
    refreshCart();
  }

  function toggleItem(id, card) {
    const result = toggleCartItem(state.cart, id, items.map((item) => item.id));
    if (result.status === "full") {
      if (card) {
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
      }
      const hint = root.querySelector("#shopHint");
      if (hint) hint.textContent = "Košík je plný (8/8) — najprv niečo odober ťuknutím na ✕ v košíku.";
      return;
    }
    if (result.status === "unknown") return;
    state.cart = result.cart;
    const hint = root.querySelector("#shopHint");
    if (hint) hint.textContent = "";
    refreshCart();
  }

  function showReveal() {
    showCart(false);
    state.score = calculateScore(getCartItems(state.cart, items));
    setPhase(hud, 1);
    setChip(hud, `${state.score} b`, true);
    showScreen((screen) => renderReveal(screen, state, { onDefend: showDefense }), true);
  }

  function showDefense() {
    setPhase(hud, 2);
    setChip(hud, `${state.score} b`);
    showScreen((screen) => renderDefense(screen, state, { onSubmit: submitDefense }), true);
  }

  function showResult() {
    setPhase(hud, 3);
    setChip(hud, `${state.score} / 100`);
    showCart(false);
    showScreen((screen) => renderResult(screen, state, {
      onRestart() {
        state = createInitialState();
        showIntro();
      },
    }), true);
  }

  async function submitDefense(defense) {
    state.defense = defense;
    showScreen(renderLoading);
    hud.hidden = true;

    let url = "";
    try {
      url = (localStorage.getItem(BACKEND_STORAGE_KEY) || "").trim();
    } catch {
      url = "";
    }

    function complete(overview) {
      state.overview = overview ?? createLocalOverview(getCartItems(state.cart, items), state.score);
      showResult();
    }

    if (url) {
      complete(await fetchAiOverview({ url, basket: getCartItems(state.cart, items), defense: state.defense }));
    } else {
      setTimeout(() => complete(null), 700);
    }
  }

  root.querySelector("#cbCheckout").addEventListener("click", () => {
    if (state.cart.length === BASKET_SIZE) showReveal();
  });

  showIntro();
}
