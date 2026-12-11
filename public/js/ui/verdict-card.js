import { append, createElement } from "./dom.js";

function gradeClass(grade) {
  if (grade === "A" || grade === "B") return "g";
  if (grade === "C" || grade === "D") return "a";
  return "r";
}

function verdictList(kind, heading, mark, values) {
  const list = createElement("div", { className: `v-list ${kind}` });
  append(list, createElement("h4", { text: heading }));
  const items = createElement("ul");
  for (const value of values) {
    append(items, append(
      createElement("li"),
      createElement("span", { className: "mark", text: mark }),
      document.createTextNode(value),
    ));
  }
  return append(list, items);
}

export function buildVerdictCard(overview) {
  const card = createElement("div", { className: "verdict-card" });
  const head = createElement("div", { className: "verdict-head" });
  if (overview.grade) {
    append(head, createElement("div", {
      className: `v-grade ${gradeClass(overview.grade)}`,
      text: overview.grade,
      attributes: { "aria-label": `Známka ${overview.grade}` },
    }));
  }

  const heading = append(
    createElement("div", { className: "v-headtxt" }),
    createElement("span", {
      className: "v-src",
      text: overview.ai ? "⚖️ Verdikt výživového súdu · AI prehľad" : "⚖️ Verdikt výživového súdu · Lokálny prehľad",
    }),
    createElement("div", { className: "v-title", text: overview.verdict }),
  );
  append(head, heading);
  append(card, head);

  if (overview.best_pick || overview.worst_pick) {
    const chips = createElement("div", { className: "v-chips" });
    if (overview.best_pick) append(chips, createElement("span", { className: "v-chip best", text: `🏆 Najlepší: ${overview.best_pick}` }));
    if (overview.worst_pick) append(chips, createElement("span", { className: "v-chip worst", text: `💀 Najhorší: ${overview.worst_pick}` }));
    append(card, chips);
  }

  const hasStrengths = overview.strengths?.length > 0;
  const hasWeaknesses = overview.weaknesses?.length > 0;
  if (hasStrengths || hasWeaknesses) {
    const columns = createElement("div", { className: `v-cols${hasStrengths && hasWeaknesses ? " two" : ""}` });
    if (hasStrengths) append(columns, verdictList("good", "Čo sa podarilo ✓", "✓", overview.strengths));
    if (hasWeaknesses) append(columns, verdictList("bad", "Čo zmeniť →", "→", overview.weaknesses));
    append(card, columns);
  }

  if (overview.tip) append(card, createElement("p", { className: "v-tip", text: `💡 ${overview.tip}` }));
  return card;
}
