import { categories } from "../data/categories.js";
import { items } from "../data/items.js";
import { formatEuros } from "../domain/scoring.js";
import { append, appendScreenHeading, createElement } from "../ui/dom.js";

function createItemCard(item, onToggle) {
  const card = append(
    createElement("button", {
      className: "item",
      attributes: { type: "button", "data-id": item.id },
    }),
    createElement("span", { className: "i-check", text: "✓" }),
    createElement("span", { className: "i-emoji", text: item.emoji }),
    createElement("span", { className: "i-name", text: item.name }),
    createElement("span", { className: "i-desc", text: item.desc }),
    createElement("span", { className: "i-price", text: formatEuros(item.price) }),
  );
  card.addEventListener("click", () => onToggle(item.id, card));
  return card;
}

export function renderShop(stage, _state, { onToggle }) {
  appendScreenHeading(stage, {
    tag: "Obchod · vyber presne 8 predmetov",
    tagClass: "green",
    title: "Čo hodíte do košíka?",
    subtitle: "Zdravotný vplyv predmetov sa v obchode nezobrazuje — rozhodujete sa podľa toho, čo viete. Odhalenie príde až pri pokladni.",
  });

  const filterBar = createElement("div", {
    className: "shop-filter",
    attributes: { role: "group", "aria-label": "Filter kategórií" },
  });
  const sections = [];
  const filters = [{ id: "all", label: "Všetko" }, ...categories];
  filters.forEach((filter, index) => {
    const button = createElement("button", {
      className: index === 0 ? "active" : undefined,
      text: filter.label,
      attributes: { type: "button" },
    });
    button.addEventListener("click", () => {
      filterBar.querySelectorAll("button").forEach((entry) => entry.classList.remove("active"));
      button.classList.add("active");
      sections.forEach((section) => {
        section.hidden = filter.id !== "all" && section.dataset.cat !== filter.id;
      });
      stage.querySelectorAll(".cat-note").forEach((note) => {
        note.hidden = filter.id !== "tatratea";
      });
    });
    append(filterBar, button);
  });
  append(stage, filterBar);

  categories.forEach((category, categoryIndex) => {
    const categoryItems = items.filter((item) => item.cat === category.id);
    const section = createElement("div", { className: "cat-section", attributes: { "data-cat": category.id } });
    sections.push(section);
    const heading = append(
      createElement("h3", { className: `cat-title${categoryIndex === 0 ? " first" : ""}` }),
      document.createTextNode(category.label),
      createElement("span", { className: "c-count", text: `${categoryItems.length} predmetov` }),
    );
    append(section, heading);
    if (category.id === "tatratea") {
      const note = createElement("p", {
        className: "cat-note",
        text: "Alko kútik à la Alko.fi — čaj to je, ale alkohol zostáva alkoholom.",
      });
      note.hidden = true;
      append(section, note);
    }
    const grid = createElement("div", { className: "items" });
    categoryItems.forEach((item) => append(grid, createItemCard(item, onToggle)));
    append(section, grid);
    append(stage, section);
  });

  append(stage, createElement("p", { className: "shop-hint", id: "shopHint" }));
}
