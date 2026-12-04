// Scoring: base points, time bonus, streak multiplier, hint cost, final grade.
export const HINT_COST = 30;
export const ROUND_SECONDS = 40;

export function pointsFor(secondsLeft, streak) {
  return 100 + Math.round(secondsLeft * 2) + Math.min(streak, 8) * 15;
}

export function gradeFor(correct, total, score) {
  if (correct === total && score >= 1700) return { grade: "S", title: "Mirror Master" };
  if (correct >= 10) return { grade: "A", title: "Backwards Bard" };
  if (correct >= 8) return { grade: "B", title: "Flip Artist" };
  if (correct >= 5) return { grade: "C", title: "Mirror Apprentice" };
  return { grade: "D", title: "Still Facing Forwards" };
}
