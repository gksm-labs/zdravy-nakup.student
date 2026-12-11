import { formatPoints, gradeForScore } from "./scoring.js";

function formatReason(item) {
  return `${item.name} (${formatPoints(item.pts)}) — ${item.why}`;
}

export function createLocalOverview(cartItems, score) {
  const sorted = [...cartItems].sort((a, b) => b.pts - a.pts);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  let verdict;
  if (score >= 80) verdict = "Výborný nákup — výživový súd ho schvaľuje takmer bez výhrad.";
  else if (score >= 60) verdict = "Dobrý nákup — správne voľby prevládajú, no pár pascí sa do košíka vkradlo.";
  else if (score >= 40) verdict = "Zmiešaný nákup — zdravé voľby striedajú pasce a súd má výhrady.";
  else verdict = "Slabý nákup — nasýtené tuky a pasce prevládajú, súd verdiktom nešetrí.";

  let tip;
  if (worst.pts < 0 && worst.swap) {
    tip = `Nabudúce vymeňte ${worst.name.toLowerCase()} za ${worst.swap} — a skóre poskočí o ${Math.abs(worst.pts)} bodov nahor.`;
  } else if (worst.pts < 0) {
    tip = `Najslabšiu položku (${worst.name.toLowerCase()}) nabudúce vynechajte a nahraďte niečím s vlákninou alebo omega-3.`;
  } else {
    tip = "Košík je čistý — nabudúce skúste, či ho viete zložiť ešte lacnejšie bez straty bodov.";
  }

  return {
    ai: false,
    verdict,
    grade: gradeForScore(score),
    strengths: sorted.filter((item) => item.pts > 0).slice(0, 2).map(formatReason),
    weaknesses: sorted.filter((item) => item.pts < 0).slice(-2).reverse().map(formatReason),
    best_pick: best.name,
    worst_pick: worst.pts < 0 ? worst.name : null,
    tip,
  };
}
