export function parseVerdictRequest(body) {
  const basket = Array.isArray(body.basket) ? body.basket : [];
  const defense = typeof body.defense === "string" ? body.defense.trim() : "";

  if (basket.length === 0) return { error: { message: "Prázdny nákup.", status: 400 } };
  if (!defense) return { error: { message: "Chýba obhajoba.", status: 400 } };
  return { basket, defense };
}
