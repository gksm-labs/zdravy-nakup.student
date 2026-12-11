const MODEL = "gemini-flash-lite-latest";

const VERDICT_SCHEMA = {
  type: "OBJECT",
  properties: {
    verdict: { type: "STRING", description: "Jedna veta — celkový verdikt o nákupe." },
    grade: { type: "STRING", description: "Známka A (výborný) až F (katastrofa)." },
    strengths: { type: "ARRAY", items: { type: "STRING" }, description: "2–3 veci, čo sa tímu podarili, každá jedna veta." },
    weaknesses: { type: "ARRAY", items: { type: "STRING" }, description: "1–2 veci, čo by mali zmeniť, každá jedna veta." },
    best_pick: { type: "STRING", description: "Názov najlepšieho predmetu z nákupu." },
    worst_pick: { type: "STRING", description: "Názov najhoršieho predmetu z nákupu." },
    tip: { type: "STRING", description: "Jeden konkrétny tip, čo nabudúce zmeniť." },
  },
  required: ["verdict", "grade", "strengths", "weaknesses", "best_pick", "worst_pick", "tip"],
};

function buildPrompt(basket, defense) {
  const items = basket.map((item) => `- ${item.name} (${item.price} €)`).join("\n");
  return [
    "Si prísny, ale férový výživový poradca a porotca školskej hry Zdravý nákup.",
    "Tím žiakov nakúpil 8 predmetov a obhajuje svoj výber. Ohodnoť, ako dobre ich nákup aj obhajoba obstáli z pohľadu cholesterolu v krvi.",
    "",
    "Nákup:",
    items,
    "",
    `Obhajoba tímu: ${defense}`,
    "",
    "Odpovedz po slovensky, IBA ako JSON objekt s týmito poľami (žiadny iný text):",
    "- verdict: jedna veta — celkový verdikt o nákupe",
    "- grade: známka od A (výborný) po F (katastrofa)",
    "- strengths: 2–3 veci, čo sa tímu podarili (každá jedna veta)",
    "- weaknesses: 1–2 veci, čo by mali zmeniť (každá jedna veta)",
    "- best_pick: názov najlepšieho predmetu z nákupu",
    "- worst_pick: názov najhoršieho predmetu z nákupu",
    "- tip: jeden konkrétny tip, čo nabudúce zmeniť",
    "Neopakuj zoznam nákupu. Ak obhajoba obsahuje nezmysel, slušne ho oprav v poli weaknesses.",
  ].join("\n");
}

export async function requestGeminiVerdict({ basket, defense, apiKey, fetchImpl = globalThis.fetch }) {
  const response = await fetchImpl(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(basket, defense) }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800,
          responseMimeType: "application/json",
          responseSchema: VERDICT_SCHEMA,
        },
      }),
    },
  );

  if (!response.ok) return { ok: false, error: "Volanie Gemini zlyhalo." };
  const data = await response.json();
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text || "")
    .join("")
    .trim();
  if (!text) return { ok: false, error: "Gemini nevrátilo odpoveď." };
  return { ok: true, text };
}
