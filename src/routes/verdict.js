import { CORS, json } from "../http/json.js";
import { requestGeminiVerdict } from "../services/gemini.js";
import { parseVerdictRequest } from "../validation/verdict-request.js";
import { parseVerdict } from "../validation/verdict-response.js";

export async function handleVerdict(request, env) {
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

  const parsedRequest = parseVerdictRequest(body);
  if (parsedRequest.error) {
    return json({ error: parsedRequest.error.message }, parsedRequest.error.status);
  }
  if (!env.GEMINI_API_KEY) {
    return json({ error: "Na serveri chýba GEMINI_API_KEY." }, 500);
  }

  const result = await requestGeminiVerdict({
    basket: parsedRequest.basket,
    defense: parsedRequest.defense,
    apiKey: env.GEMINI_API_KEY,
  });
  if (!result.ok) return json({ error: result.error }, 502);

  let structured = null;
  try {
    structured = parseVerdict(result.text);
  } catch {
    structured = null;
  }
  if (!structured) {
    return json({
      verdict: result.text.slice(0, 600),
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
