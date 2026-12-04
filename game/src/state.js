// Run state: a seeded shuffle of 12 pairs, three acts of four rounds.
import { PAIRS } from "./pairs.js";

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffled(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createRun(seed) {
  const rand = seededRandom(seed);
  // Keep the strongest opener first, shuffle the rest of the pool behind it.
  const [opener, ...rest] = PAIRS;
  const rounds = [opener, ...shuffled(rest, rand)].slice(0, 12);
  return {
    seed, rounds, round: 0, score: 0, streak: 0, bestStreak: 0,
    hearts: 3, correct: 0, answered: 0, hints: 0,
    phase: "start", typed: "", picked: [], revealed: 0,
    feedback: null, secondsLeft: 40, muted: false, finished: [],
  };
}

export function actIndexFor(round) {
  return Math.min(2, Math.floor(round / 4));
}
