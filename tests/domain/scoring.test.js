import test from "node:test";
import assert from "node:assert/strict";

import { items } from "../../public/js/data/items.js";
import { tiers } from "../../public/js/data/tiers.js";
import {
  calculateScore,
  formatEuros,
  formatPoints,
  getPointsClass,
  getTier,
  gradeForScore,
} from "../../public/js/domain/scoring.js";

const withPoints = (points) => [{ pts: points }];

test("score preserves the formula, rounding, and clamping", () => {
  assert.equal(calculateScore([]), 50);
  assert.equal(calculateScore(withPoints(10)), 56);
  assert.equal(calculateScore(withPoints(-10)), 44);
  assert.equal(calculateScore(Array.from({ length: 12 }, () => ({ pts: 10 }))), 100);
  assert.equal(calculateScore(Array.from({ length: 12 }, () => ({ pts: -10 }))), 0);
});

test("the documented best basket scores 94 out of 100", () => {
  const best = [...items].sort((a, b) => b.pts - a.pts).slice(0, 8);
  assert.equal(calculateScore(best), 94);
});

test("tiers use their original lower boundaries", () => {
  const expected = new Map([
    [100, "Majster zdravého nákupu"],
    [80, "Majster zdravého nákupu"],
    [79, "Zdravý košík"],
    [60, "Zdravý košík"],
    [59, "Polotovarový nákup"],
    [40, "Polotovarový nákup"],
    [39, "Košík z fritézy"],
    [0, "Košík z fritézy"],
  ]);
  for (const [score, name] of expected) assert.equal(getTier(score, tiers).name, name);
});

test("grades use their original lower boundaries", () => {
  const expected = new Map([[100, "A"], [90, "A"], [89, "B"], [75, "B"], [74, "C"], [60, "C"], [59, "D"], [40, "D"], [39, "F"], [0, "F"]]);
  for (const [score, grade] of expected) assert.equal(gradeForScore(score), grade);
});

test("currency and point presentation match the Slovak UI", () => {
  assert.equal(formatEuros(2.5), "2,50 €");
  assert.equal(formatEuros(6), "6,00 €");
  assert.equal(formatPoints(8), "+8 b");
  assert.equal(formatPoints(0), "0 b");
  assert.equal(formatPoints(-4), "-4 b");
  assert.equal(getPointsClass(4), "g");
  assert.equal(getPointsClass(3), "m");
  assert.equal(getPointsClass(-4), "b");
  assert.equal(getPointsClass(-3), "m");
});
