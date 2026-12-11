import { SCORE_BASE, SCORE_SCALE } from "../config.js";
import { getRawPoints } from "./cart.js";

export function calculateScore(cartItems) {
  const score = Math.round(SCORE_BASE + getRawPoints(cartItems) * SCORE_SCALE);
  return Math.max(0, Math.min(100, score));
}

export function getTier(score, tiers) {
  return tiers.find((tier) => score >= tier.min) ?? tiers[tiers.length - 1];
}

export function gradeForScore(score) {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 40) return "D";
  return "F";
}

export function formatEuros(value) {
  return `${value.toFixed(2).replace(".", ",")} €`;
}

export function formatPoints(points) {
  return `${points > 0 ? "+" : ""}${points} b`;
}

export function getPointsClass(points) {
  if (points >= 4) return "g";
  if (points <= -4) return "b";
  return "m";
}
