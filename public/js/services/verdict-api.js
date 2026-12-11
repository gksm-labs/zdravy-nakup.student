import { VERDICT_TIMEOUT_MS } from "../config.js";

function stringOrNull(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function stringList(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry) => typeof entry === "string" && entry.trim())
    .map((entry) => entry.trim())
    .slice(0, 5);
}

export function normalizeVerdictResponse(data) {
  if (!data || typeof data.verdict !== "string" || data.verdict.trim().length <= 10) return null;
  const rawGrade = stringOrNull(data.grade);
  return {
    ai: true,
    verdict: data.verdict.trim(),
    grade: rawGrade && /^[A-Fa-f]$/.test(rawGrade) ? rawGrade.toUpperCase() : null,
    strengths: stringList(data.strengths),
    weaknesses: stringList(data.weaknesses),
    best_pick: stringOrNull(data.best_pick),
    worst_pick: stringOrNull(data.worst_pick),
    tip: stringOrNull(data.tip),
  };
}

export async function fetchAiOverview({
  url,
  basket,
  defense,
  fetchImpl = globalThis.fetch,
  timeoutMs = VERDICT_TIMEOUT_MS,
}) {
  const controller = typeof AbortController === "undefined" ? null : new AbortController();
  const timer = setTimeout(() => controller?.abort(), timeoutMs);

  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        basket: basket.map((item) => ({ name: item.name, price: item.price })),
        defense,
      }),
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!response.ok) return null;
    return normalizeVerdictResponse(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
