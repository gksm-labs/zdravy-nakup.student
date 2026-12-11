import test from "node:test";
import assert from "node:assert/strict";

import { fetchAiOverview, normalizeVerdictResponse } from "../../public/js/services/verdict-api.js";

const payload = {
  verdict: "Dobrý nákup s niekoľkými rezervami.",
  grade: "b",
  strengths: [" Prvá silná stránka. ", "", "Druhá silná stránka."],
  weaknesses: ["Slabšia voľba."],
  best_pick: " Losos ",
  worst_pick: "",
  tip: " Vymeňte jednu položku. ",
};

test("response normalization trims and bounds the existing verdict shape", () => {
  assert.deepEqual(normalizeVerdictResponse(payload), {
    ai: true,
    verdict: "Dobrý nákup s niekoľkými rezervami.",
    grade: "B",
    strengths: ["Prvá silná stránka.", "Druhá silná stránka."],
    weaknesses: ["Slabšia voľba."],
    best_pick: "Losos",
    worst_pick: null,
    tip: "Vymeňte jednu položku.",
  });
});

test("response normalization rejects invalid verdicts and grades", () => {
  assert.equal(normalizeVerdictResponse(null), null);
  assert.equal(normalizeVerdictResponse({ verdict: "krátke" }), null);
  assert.equal(normalizeVerdictResponse({ ...payload, grade: "Z" }).grade, null);
});

test("successful fetch sends only the public basket fields and defense", async () => {
  let request;
  const fetchImpl = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify(payload), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  const result = await fetchAiOverview({
    url: "/api/verdict",
    basket: [{ name: "Losos", price: 6, pts: 10 }, { name: "Voda", price: 1, pts: 5 }],
    defense: "Obhajoba tímu.",
    fetchImpl,
  });

  assert.equal(result.ai, true);
  assert.equal(request.url, "/api/verdict");
  assert.equal(request.options.method, "POST");
  assert.deepEqual(JSON.parse(request.options.body), {
    basket: [{ name: "Losos", price: 6 }, { name: "Voda", price: 1 }],
    defense: "Obhajoba tímu.",
  });
});

test("HTTP, JSON, and invalid-response failures return null", async () => {
  const base = { url: "/api/verdict", basket: [{ name: "Losos", price: 6 }], defense: "Obhajoba." };
  assert.equal(await fetchAiOverview({ ...base, fetchImpl: async () => new Response(null, { status: 502 }) }), null);
  assert.equal(await fetchAiOverview({ ...base, fetchImpl: async () => new Response("not-json", { status: 200 }) }), null);
  assert.equal(await fetchAiOverview({ ...base, fetchImpl: async () => new Response(JSON.stringify({ verdict: "krátke" }), { status: 200 }) }), null);
});

test("an aborted slow request returns null", async () => {
  const fetchImpl = (_url, options) => new Promise((_resolve, reject) => {
    options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
  });
  const result = await fetchAiOverview({
    url: "/api/verdict",
    basket: [{ name: "Losos", price: 6 }],
    defense: "Obhajoba.",
    fetchImpl,
    timeoutMs: 5,
  });
  assert.equal(result, null);
});
