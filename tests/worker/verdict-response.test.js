import test from "node:test";
import assert from "node:assert/strict";

import { parseVerdict } from "../../src/validation/verdict-response.js";

const verdict = {
  verdict: "  Dobrý nákup.  ",
  grade: " b ",
  strengths: ["Vybrali ryby.", "", 42, "Vybrali vločky.", "Vybrali zeleninu.", "Extra text."],
  weaknesses: "nie je pole",
  best_pick: " Losos ",
  worst_pick: "",
  tip: 42,
};

test("verdict parser normalizes grades, lists, and nullable strings", () => {
  assert.deepEqual(parseVerdict(JSON.stringify(verdict)), {
    verdict: "Dobrý nákup.",
    grade: "B",
    strengths: ["Vybrali ryby.", "Vybrali vločky.", "Vybrali zeleninu."],
    weaknesses: [],
    best_pick: "Losos",
    worst_pick: null,
    tip: null,
  });
});

test("verdict parser accepts JSON code fences", () => {
  const result = parseVerdict(`\`\`\`json\n${JSON.stringify({ ...verdict, grade: "z" })}\n\`\`\``);
  assert.equal(result.grade, null);
  assert.equal(result.best_pick, "Losos");
});

test("verdict parser rejects a missing verdict and exposes malformed JSON", () => {
  assert.equal(parseVerdict(JSON.stringify({ grade: "A" })), null);
  assert.throws(() => parseVerdict("not JSON"), SyntaxError);
});
