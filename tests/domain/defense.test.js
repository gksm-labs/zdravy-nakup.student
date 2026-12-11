import test from "node:test";
import assert from "node:assert/strict";

import { validateDefense } from "../../public/js/domain/defense.js";

test("defense requires two complete sentences", () => {
  assert.deepEqual(validateDefense("Táto obhajoba má dostatok znakov, ale nemá ukončenú vetu"), {
    sentences: 0,
    length: 56,
    valid: false,
  });

  const result = validateDefense("Prvá celá veta obhajoby má dosť znakov. Druhá veta chýba");
  assert.equal(result.sentences, 1);
  assert.equal(result.valid, false);
});

test("defense requires at least forty trimmed characters", () => {
  const result = validateDefense("  Krátka veta. Ešte kratšia.  ");
  assert.equal(result.sentences, 2);
  assert.equal(result.length, 26);
  assert.equal(result.valid, false);
});

test("two complete sentences with enough characters are valid", () => {
  const result = validateDefense("  Vybrali sme lososa pre omega-3 mastné kyseliny. Vločky pridávajú vlákninu.  ");
  assert.deepEqual(result, { sentences: 2, length: 74, valid: true });
});

test("existing behavior accepts more than five sentences", () => {
  const result = validateDefense("Prvá obhajoba je dostatočne dlhá. Druhá pokračuje. Tretia pokračuje. Štvrtá pokračuje. Piata pokračuje. Šiesta pokračuje.");
  assert.equal(result.sentences, 6);
  assert.equal(result.valid, true);
});
