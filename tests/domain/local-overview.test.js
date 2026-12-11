import test from "node:test";
import assert from "node:assert/strict";

import { createLocalOverview } from "../../public/js/domain/local-overview.js";
import { items } from "../../public/js/data/items.js";

const byId = (id) => items.find((item) => item.id === id);

test("local overview identifies strongest and weakest picks with explanations", () => {
  const result = createLocalOverview([byId("pizza"), byId("losos"), byId("sardinky")], 50);
  assert.equal(result.ai, false);
  assert.equal(result.grade, "D");
  assert.equal(result.best_pick, "Losos");
  assert.equal(result.worst_pick, "Pizza");
  assert.equal(result.strengths.length, 2);
  assert.match(result.strengths[0], /^Losos \(\+10 b\)/);
  assert.equal(result.weaknesses.length, 1);
  assert.match(result.weaknesses[0], /^Pizza \(-7 b\)/);
  assert.equal(result.tip, "Nabudúce vymeňte pizza za celozrnné cestoviny — a skóre poskočí o 7 bodov nahor.");
});

test("local overview uses the generic tip for a weakest item without a swap", () => {
  const withoutSwap = { ...byId("biela-bageta"), swap: undefined };
  const result = createLocalOverview([byId("losos"), withoutSwap], 50);
  assert.equal(result.tip, "Najslabšiu položku (biela bageta) nabudúce vynechajte a nahraďte niečím s vlákninou alebo omega-3.");
});

test("a nonnegative basket has no worst pick and gets the clean-basket tip", () => {
  const result = createLocalOverview([byId("losos"), byId("sardinky")], 90);
  assert.equal(result.grade, "A");
  assert.equal(result.worst_pick, null);
  assert.equal(result.weaknesses.length, 0);
  assert.equal(result.tip, "Košík je čistý — nabudúce skúste, či ho viete zložiť ešte lacnejšie bez straty bodov.");
});
