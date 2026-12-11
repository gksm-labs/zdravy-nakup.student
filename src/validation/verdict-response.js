export function parseVerdict(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const value = JSON.parse(cleaned);
  if (!value || typeof value !== "object" || typeof value.verdict !== "string" || !value.verdict.trim()) {
    return null;
  }

  const stringArray = (input) =>
    Array.isArray(input) ? input.filter((entry) => typeof entry === "string" && entry.trim()).slice(0, 3) : [];
  const stringOrNull = (input) => (typeof input === "string" && input.trim() ? input.trim() : null);
  const rawGrade = typeof value.grade === "string" ? value.grade.trim().toUpperCase() : "";

  return {
    verdict: value.verdict.trim(),
    grade: /^[A-F]$/.test(rawGrade) ? rawGrade : null,
    strengths: stringArray(value.strengths),
    weaknesses: stringArray(value.weaknesses),
    best_pick: stringOrNull(value.best_pick),
    worst_pick: stringOrNull(value.worst_pick),
    tip: stringOrNull(value.tip),
  };
}
