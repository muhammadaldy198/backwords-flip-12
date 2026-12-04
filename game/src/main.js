// BACKWORDS main loop: rounds, answers, timer, hints, and screenshot states.
import { PAIRS, ACTS } from "./pairs.js";
import { createRun, actIndexFor, seededRandom, shuffled } from "./state.js";
import { pointsFor, HINT_COST, ROUND_SECONDS } from "./scoring.js";
import { playFlip, playCorrect, playWrong } from "./audio.js";
import { render } from "./render.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || Math.floor(Math.random() * 1e9);
let state = createRun(seed);
let timer = null;

function pair() { return state.rounds[state.round]; }
function act() { return ACTS[actIndexFor(state.round)]; }

function setupRound() {
  state.typed = "";
  state.picked = [];
  state.hintTile = -1;
  state.eliminated = null;
  state.feedback = null;
  state.shake = false;
  state.secondsLeft = ROUND_SECONDS;
  if (act().id === "sentence") {
    const rand = seededRandom(seed + state.round * 97);
    const decoy = shuffled(PAIRS.filter((p) => p.flip !== pair().flip), rand)[0].flip;
    state.options = shuffled([pair().flip, pair().word, decoy], rand);
  }
}

function draw(focus = true) {
  app.innerHTML = render(state);
  wire();
  if (focus) {
    const input = document.getElementById("typed");
    if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
  }
}

function startTimer() {
  clearInterval(timer);
  if (params.has("shot")) return;
  timer = setInterval(() => {
    if (state.phase !== "play") return;
    state.secondsLeft = Math.max(0, state.secondsLeft - 0.25);
    const bar = document.querySelector(".timer span");
    if (bar) {
      bar.style.width = `${(state.secondsLeft / ROUND_SECONDS) * 100}%`;
      bar.classList.toggle("low", state.secondsLeft < 10);
    }
    if (state.secondsLeft <= 0) answer(false, true);
  }, 250);
}

function answer(ok, timeout = false) {
  if (state.phase !== "play") return;
  state.phase = "feedback";
  state.answered++;
  let points = 0;
  if (ok) {
    points = pointsFor(state.secondsLeft, state.streak);
    state.score += points;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.correct++;
    playFlip(state.muted);
    setTimeout(() => playCorrect(state.muted), 160);
  } else {
    state.streak = 0;
    state.hearts--;
    playWrong(state.muted);
  }
  state.finished[state.round] = ok;
  state.feedback = { ok, points, timeout };
  draw(false);
  document.getElementById("next")?.focus();
}

function wrongAttempt() {
  state.shake = true;
  state.streak = 0;
  playWrong(state.muted);
  draw();
  setTimeout(() => { state.shake = false; }, 450);
}

function useHint() {
  if (state.phase !== "play" || state.score < 0) return;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hints++;
  const p = pair();
  if (act().id === "type") {
    const n = state.typed.length;
    if (n < p.flip.length) state.typed = p.flip.slice(0, n + 1);
  } else if (act().id === "tile") {
    state.hintTile = p.word.length - 1 - state.picked.length;
  } else {
    state.eliminated = state.options.find((w) => w !== p.flip && w !== state.eliminated);
  }
  draw();
}

function pickTile(index) {
  const p = pair();
  const expectedIndex = p.word.length - 1 - state.picked.length;
  if (index !== expectedIndex) { wrongAttempt(); return; }
  state.picked.push(index);
  state.typed = state.picked.map((i) => p.word[i]).join("");
  state.hintTile = -1;
  playFlip(state.muted);
  if (state.picked.length === p.word.length) { answer(true); return; }
  draw(false);
}

function nextRound() {
  if (state.round >= 11 || state.hearts <= 0) {
    state.phase = "end";
    clearInterval(timer);
    draw(false);
    return;
  }
  state.round++;
  state.phase = "play";
  setupRound();
  draw();
}

function wire() {
  document.getElementById("mute")?.addEventListener("click", () => { state.muted = !state.muted; draw(false); });
  document.getElementById("start")?.addEventListener("click", () => { state.phase = "play"; setupRound(); draw(); startTimer(); });
  document.getElementById("again")?.addEventListener("click", () => {
    const muted = state.muted;
    state = createRun(Math.floor(Math.random() * 1e9));
    state.muted = muted;
    state.phase = "play";
    setupRound(); draw(); startTimer();
  });
  document.getElementById("next")?.addEventListener("click", nextRound);
  document.getElementById("hint")?.addEventListener("click", useHint);
  document.getElementById("undo")?.addEventListener("click", () => {
    state.picked.pop();
    state.typed = state.picked.map((i) => pair().word[i]).join("");
    draw(false);
  });
  const form = document.getElementById("type-form");
  const input = document.getElementById("typed");
  input?.addEventListener("input", () => {
    state.typed = input.value.toUpperCase().replace(/[^A-Z]/g, "");
    input.value = state.typed;
    const slots = document.querySelectorAll(".slot");
    slots.forEach((s, i) => {
      s.textContent = state.typed[i] || "·";
      s.classList.toggle("filled", Boolean(state.typed[i]));
    });
  });
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.typed === pair().flip) answer(true);
    else if (state.typed.length === pair().flip.length) answer(false);
    else wrongAttempt();
  });
  document.querySelectorAll("[data-tile]").forEach((b) =>
    b.addEventListener("click", () => pickTile(Number(b.dataset.tile))));
  document.querySelectorAll("[data-option]").forEach((b) =>
    b.addEventListener("click", () => answer(b.dataset.option === pair().flip)));
}

document.addEventListener("keydown", (e) => {
  if (state.phase === "feedback" && (e.key === "Enter" || e.key === " ")) {
    if (document.activeElement?.id !== "next") { e.preventDefault(); nextRound(); }
  }
  if (state.phase !== "play") return;
  if (act().id === "sentence" && ["1", "2", "3"].includes(e.key)) {
    const w = state.options[Number(e.key) - 1];
    if (w && w !== state.eliminated) answer(w === pair().flip);
  }
  if (act().id === "tile" && /^[a-zA-Z]$/.test(e.key)) {
    const idx = [...pair().word].findIndex((ch, i) => ch === e.key.toUpperCase() && !state.picked.includes(i));
    if (idx >= 0) pickTile(idx);
  }
});

// Screenshot states: deterministic, timer paused, mid-action.
function applyShot(shot) {
  if (shot === "start") { state.phase = "start"; return; }
  state.phase = "play";
  if (shot === "play") {
    state.round = 0; setupRound();
    state.score = 340; state.streak = 2; state.typed = "DESSER"; state.secondsLeft = 27;
    state.finished = [];
  } else if (shot === "feedback") {
    state.round = 0; setupRound();
    state.score = 520; state.streak = 3; state.secondsLeft = 24;
    state.phase = "feedback";
    state.finished = [true];
    state.feedback = { ok: true, points: 180 };
  } else if (shot === "sentence") {
    state.round = 8; setupRound();
    state.score = 1180; state.streak = 5; state.secondsLeft = 31;
    state.finished = [true, true, true, true, true, true, false, true];
  } else if (shot === "tile") {
    state.round = 4; setupRound();
    state.score = 760; state.streak = 4; state.secondsLeft = 29;
    state.finished = [true, true, true, true];
    const p = pair();
    state.picked = [p.word.length - 1, p.word.length - 2];
    state.typed = state.picked.map((i) => p.word[i]).join("");
  } else if (shot === "end") {
    state.phase = "end";
    state.score = 1840; state.correct = 11; state.bestStreak = 7; state.hints = 1;
    state.finished = state.rounds.map((_, i) => i !== 6);
  }
}

if (params.has("shot")) applyShot(params.get("shot"));
draw(false);
startTimer();
