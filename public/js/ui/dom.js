export function createElement(tag, { className, id, text, attributes = {} } = {}) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (id) element.id = id;
  if (text !== undefined) element.textContent = text;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

export function append(parent, ...children) {
  parent.append(...children.filter((child) => child !== null && child !== undefined));
  return parent;
}

export function createActionButton(label, variant, onClick) {
  const button = createElement("button", {
    className: `btn${variant ? ` ${variant}` : ""}`,
    text: label,
    attributes: { type: "button" },
  });
  button.addEventListener("click", onClick);
  return append(createElement("div", { className: "actions" }), button);
}

export function appendScreenHeading(stage, { tag, tagClass, title, subtitle }) {
  append(
    stage,
    createElement("span", { className: `phase-tag ${tagClass}`, text: tag }),
    createElement("h2", { className: "q-title", text: title }),
    createElement("p", { className: "q-sub", text: subtitle }),
  );
}
