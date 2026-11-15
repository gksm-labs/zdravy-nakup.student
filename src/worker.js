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

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

// Preparsuje JSON od Gemini (aj s ```json fences) a vynormalizuje ho.
// Vráti null, keď text nie je platný verdikt.
function parseVerdict(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const obj = JSON.parse(cleaned);
  if (!obj || typeof obj !== "object" || typeof obj.verdict !== "string" || !obj.verdict.trim()) {
    return null;
  }
  const strArr = (v) =>
    Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).slice(0, 3) : [];
  const strOrNull = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const gradeRaw = typeof obj.grade === "string" ? obj.grade.trim().toUpperCase() : "";
  return {
    verdict: obj.verdict.trim(),
    grade: /^[A-F]$/.test(gradeRaw) ? gradeRaw : null,
    strengths: strArr(obj.strengths),
    weaknesses: strArr(obj.weaknesses),
    best_pick: strOrNull(obj.best_pick),
    worst_pick: strOrNull(obj.worst_pick),
    tip: strOrNull(obj.tip),
  };
}

async function handleVerdict(request, env) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }
  if (request.method !== "POST") {
    return json({ error: "Povolený je len POST." }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Neplatný JSON." }, 400);
  }

  const basket = Array.isArray(body.basket) ? body.basket : [];
  const defense = typeof body.defense === "string" ? body.defense.trim() : "";
  if (basket.length === 0) return json({ error: "Prázdny nákup." }, 400);
  if (!defense) return json({ error: "Chýba obhajoba." }, 400);
  if (!env.GEMINI_API_KEY) {
    return json({ error: "Na serveri chýba GEMINI_API_KEY." }, 500);
  }

  const items = basket.map((i) => `- ${i.name} (${i.price} €)`).join("\n");
  const prompt = [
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

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": env.GEMINI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800,
          responseMimeType: "application/json",
          responseSchema: VERDICT_SCHEMA,
        },
      }),
    }
  );

  if (!res.ok) {
    return json({ error: "Volanie Gemini zlyhalo." }, 502);
  }
  const data = await res.json();
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text || "")
    .join("")
    .trim();
  if (!text) return json({ error: "Gemini nevrátilo odpoveď." }, 502);

  let structured = null;
  try {
    structured = parseVerdict(text);
  } catch {
    structured = null;
  }
  if (!structured) {
    return json({
      verdict: text.slice(0, 600),
      grade: null,
      strengths: [],
      weaknesses: [],
      best_pick: null,
      worst_pick: null,
      tip: null,
    });
  }
  return json(structured);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/verdict") {
      return handleVerdict(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
