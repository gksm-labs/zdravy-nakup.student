import { PHASES } from "../config.js";

export function setPhase(hud, index) {
  hud.hidden = false;
  hud.querySelector("#hudStep").textContent = PHASES[index];
  hud.querySelector("#hudBar").style.width = `${((index + 1) / PHASES.length) * 100}%`;
}

export function setChip(hud, text, animate = false) {
  const chip = hud.querySelector("#hudChipVal");
  chip.textContent = text;
  if (!animate) return;
  chip.classList.remove("pop");
  void chip.offsetWidth;
  chip.classList.add("pop");
}
