import { validateDefense } from "../domain/defense.js";
import { append, appendScreenHeading, createActionButton, createElement } from "../ui/dom.js";

const HELPERS = [
  "Prečo ste vybrali práve tieto potraviny a veci?",
  "Ktorý predmet je podľa vás najsilnejší a prečo?",
  "Čo by ste nabudúce zmenili?",
];

export function renderDefense(stage, state, { onSubmit }) {
  appendScreenHeading(stage, {
    tag: "Obhajoba pred výživovým súdom",
    tagClass: "amber",
    title: "Obhájte svoj nákup ⚖️",
    subtitle: "Súd chce počuť vaše argumenty. Napíšte obhajobu v 2 až 5 vetách — pomôžu vám otázky:",
  });

  const helpers = createElement("div", { className: "court-helpers" });
  HELPERS.forEach((question) => append(helpers, createElement("div", { text: `💬 ${question}` })));
  append(stage, helpers);

  const textarea = createElement("textarea", {
    className: "input",
    id: "defenseText",
    attributes: { placeholder: "Vybrali sme lososa, lebo…" },
  });
  textarea.rows = 6;
  textarea.maxLength = 1200;
  textarea.value = state.defense;
  const count = createElement("span", { id: "defCount" });
  const hint = createElement("span", { id: "defHint" });
  const meta = append(createElement("div", { className: "def-meta" }), count, hint);
  append(stage, append(createElement("div", { className: "def-field" }), textarea, meta));

  const buttonRow = createActionButton("Odoslať na posúdenie", "", () => onSubmit(textarea.value.trim()));
  const button = buttonRow.querySelector("button");
  button.id = "defSubmit";
  append(stage, buttonRow);

  function update() {
    const text = textarea.value.trim();
    const validation = validateDefense(text);
    count.textContent = `Viet: ${validation.sentences} / 2–5 · znakov: ${validation.length}`;
    button.disabled = !validation.valid;
    if (validation.valid) {
      hint.textContent = "Súd je pripravený rozhodnúť.";
      hint.className = "";
    } else if (validation.sentences < 2) {
      hint.textContent = "Napíšte aspoň 2 celé vety.";
      hint.className = "warn";
    } else {
      hint.textContent = "Ešte kúsok — obhajoba je príliš krátka.";
      hint.className = "warn";
    }
  }
  textarea.addEventListener("input", update);
  update();
}

export function renderLoading(stage) {
  stage.classList.add("loading");
  append(
    stage,
    createElement("span", { className: "scale-emoji", text: "⚖️" }),
    createElement("h2", { text: "Výživový súd rozhoduje…" }),
    createElement("p", { text: "Súd skúma váš košík aj obhajobu. O chvíľu padne verdikt." }),
  );
}
