import test from "node:test";
import assert from "node:assert/strict";

import { categories } from "../../public/js/data/categories.js";
import { items } from "../../public/js/data/items.js";

test("catalog preserves all 98 items with unique IDs", () => {
  assert.equal(items.length, 98);
  assert.equal(new Set(items.map((item) => item.id)).size, 98);
});

test("catalog preserves category membership and valid item values", () => {
  const categoryIds = new Set(categories.map((category) => category.id));
  const counts = Object.fromEntries([...categoryIds].map((id) => [id, 0]));

  for (const item of items) {
    assert.ok(categoryIds.has(item.cat), `unknown category: ${item.cat}`);
    assert.equal(typeof item.price, "number", `${item.id} price`);
    assert.equal(typeof item.pts, "number", `${item.id} points`);
    counts[item.cat] += 1;
  }

  assert.deepEqual(counts, { potraviny: 61, napoje: 15, styl: 16, tatratea: 6 });
});

test("the eight highest-value items retain the documented +70 sum", () => {
  const points = items.map((item) => item.pts).sort((a, b) => b - a);
  assert.equal(points.slice(0, 8).reduce((sum, value) => sum + value, 0), 70);
});
