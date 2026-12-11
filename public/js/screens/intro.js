import { append, createActionButton, createElement } from "../ui/dom.js";

const RULES = [
  "Zvážte zdravotné benefity potravín — spomeňte si, čo ste sa naučili z prezentácie.",
  "Nakúpte presne 8 predmetov. Rozpočet neriešite, rozhoduje len výber.",
  "Obhájte si svoj výber pred výživovým súdom — písomne, 2 až 5 viet.",
];

export function renderIntro(stage, { onStart }) {
  stage.classList.add("intro");
  append(
    stage,
    createElement("span", { className: "kicker", text: "Aktivačná úloha · Cholesterol pod kontrolou" }),
  );

  const title = createElement("h1");
  append(title, document.createTextNode("Zdravý "), createElement("span", { className: "g", text: "nákup" }));
  append(
    stage,
    title,
    createElement("p", {
      text: "V obchode na vás čakajú potraviny, nápoje aj veci pre životný štýl. Niektoré cholesterolu pomáhajú, iné sú pasca — vplyv sa ale dozviete až pri pokladni.",
    }),
  );

  const rules = createElement("div", { className: "rules" });
  RULES.forEach((text, index) => {
    append(rules, append(
      createElement("div"),
      createElement("span", { className: "n", text: String(index + 1) }),
      document.createTextNode(text),
    ));
  });
  append(stage, rules);

  const meta = createElement("div", { className: "meta" });
  const count = createElement("span");
  append(count, document.createTextNode("Predmetov "), createElement("b", { text: "8" }));
  const maximum = createElement("span");
  append(maximum, document.createTextNode("Max. "), createElement("b", { text: "100 bodov" }));
  append(meta, count, maximum);
  append(stage, meta, createActionButton("Ísť nakupovať", "", onStart));
}
