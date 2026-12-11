import test from "node:test";
import assert from "node:assert/strict";

import { getCartItems, getCartTotal, getRawPoints, toggleCartItem } from "../../public/js/domain/cart.js";
import { createInitialState } from "../../public/js/state/game-state.js";

const catalog = [
  { id: "a", price: 2.5, pts: 8 },
  { id: "b", price: 3, pts: -4 },
];

test("initial state and cart are empty and independent", () => {
  const first = createInitialState();
  const second = createInitialState();
  assert.deepEqual(first, { cart: [], score: 0, defense: "", overview: null });
  assert.notEqual(first, second);
  assert.notEqual(first.cart, second.cart);
  assert.deepEqual(getCartItems(first.cart, catalog), []);
  assert.equal(getCartTotal([]), 0);
  assert.equal(getRawPoints([]), 0);
});

test("adding and removing items preserves catalog order and input arrays", () => {
  const original = [];
  const added = toggleCartItem(original, "a", ["a", "b"]);
  assert.deepEqual(added, { cart: ["a"], status: "added" });
  assert.deepEqual(original, []);

  const removed = toggleCartItem(added.cart, "a", ["a", "b"]);
  assert.deepEqual(removed, { cart: [], status: "removed" });
  assert.deepEqual(added.cart, ["a"]);

  assert.deepEqual(getCartItems(["b", "a"], catalog), [catalog[1], catalog[0]]);
  assert.equal(getCartTotal(catalog), 5.5);
  assert.equal(getRawPoints(catalog), 4);
});

test("duplicate and unknown IDs cannot corrupt the cart", () => {
  const duplicate = toggleCartItem(["a"], "a", ["a", "b"]);
  assert.deepEqual(duplicate, { cart: [], status: "removed" });

  const unknown = toggleCartItem(["a"], "missing", ["a", "b"]);
  assert.deepEqual(unknown, { cart: ["a"], status: "unknown" });
  assert.notEqual(unknown.cart, ["a"]);
});

test("a ninth distinct item is rejected with full status", () => {
  const full = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const result = toggleCartItem(full, "i", [...full, "i"]);
  assert.deepEqual(result, { cart: full, status: "full" });
  assert.notEqual(result.cart, full);
});
