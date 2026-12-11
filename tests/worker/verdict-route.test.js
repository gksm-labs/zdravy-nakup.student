import test from "node:test";
import assert from "node:assert/strict";

import { handleVerdict } from "../../src/routes/verdict.js";

const request = (body, method = "POST") => new Request("https://example.test/api/verdict", {
  method,
  headers: { "Content-Type": "application/json" },
  ...(method === "POST" ? { body } : {}),
});
const validBody = JSON.stringify({ basket: [{ name: "Losos", price: 6 }], defense: "Vybrali sme ho pre omega-3." });
const geminiResponse = (text) => new Response(JSON.stringify({
  candidates: [{ content: { parts: [{ text }] } }],
}), { status: 200, headers: { "Content-Type": "application/json" } });

test("OPTIONS returns the existing CORS preflight response", async () => {
  const response = await handleVerdict(request(null, "OPTIONS"), {});
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), "*");
  assert.equal(response.headers.get("Access-Control-Allow-Methods"), "POST, OPTIONS");
});

test("non-POST methods and malformed JSON retain their errors", async () => {
  const get = await handleVerdict(request(null, "GET"), {});
  assert.equal(get.status, 405);
  assert.deepEqual(await get.json(), { error: "Povolený je len POST." });

  const malformed = await handleVerdict(request("{"), {});
  assert.equal(malformed.status, 400);
  assert.deepEqual(await malformed.json(), { error: "Neplatný JSON." });
});

test("empty basket, missing defense, and missing API key retain their errors", async () => {
  const empty = await handleVerdict(request(JSON.stringify({ basket: [], defense: "Obhajoba." })), {});
  assert.equal(empty.status, 400);
  assert.deepEqual(await empty.json(), { error: "Prázdny nákup." });

  const defense = await handleVerdict(request(JSON.stringify({ basket: [{ name: "Losos" }], defense: " " })), {});
  assert.equal(defense.status, 400);
  assert.deepEqual(await defense.json(), { error: "Chýba obhajoba." });

  const key = await handleVerdict(request(validBody), {});
  assert.equal(key.status, 500);
  assert.deepEqual(await key.json(), { error: "Na serveri chýba GEMINI_API_KEY." });
});

test("Gemini HTTP and empty-content failures return 502", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  const failed = await handleVerdict(request(validBody), { GEMINI_API_KEY: "secret" });
  assert.equal(failed.status, 502);
  assert.deepEqual(await failed.json(), { error: "Volanie Gemini zlyhalo." });
  t.mock.restoreAll();

  t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ candidates: [] }), { status: 200 }));
  const empty = await handleVerdict(request(validBody), { GEMINI_API_KEY: "secret" });
  assert.equal(empty.status, 502);
  assert.deepEqual(await empty.json(), { error: "Gemini nevrátilo odpoveď." });
});

test("malformed Gemini text returns the bounded unstructured fallback", async (t) => {
  t.mock.method(globalThis, "fetch", async () => geminiResponse("x".repeat(700)));
  const response = await handleVerdict(request(validBody), { GEMINI_API_KEY: "secret" });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.verdict.length, 600);
  assert.equal(body.grade, null);
  assert.deepEqual(body.strengths, []);
  assert.equal(body.tip, null);
});

test("structured Gemini content returns normalized JSON", async (t) => {
  const structured = {
    verdict: "Výborný nákup.",
    grade: "a",
    strengths: ["Dobrá voľba."],
    weaknesses: [],
    best_pick: "Losos",
    worst_pick: null,
    tip: "Pokračujte.",
  };
  t.mock.method(globalThis, "fetch", async () => geminiResponse(`\`\`\`json\n${JSON.stringify(structured)}\n\`\`\``));
  const response = await handleVerdict(request(validBody), { GEMINI_API_KEY: "secret" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ...structured, grade: "A" });
});
