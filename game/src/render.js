// Rendering: start screen, the flipping sign, feedback, and the final collection.
import { ACTS } from "./pairs.js";
import { actIndexFor } from "./state.js";
import { gradeFor, HINT_COST } from "./scoring.js";

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function tiles(word, cls) {
  return [...word].map((ch) => `<span class="tile ${cls}">${ch}</span>`).join("");
}

function slots(state, pair) {
  const shown = state.phase === "feedback" ? pair.flip : state.typed;
  return [...pair.flip].map((ch, i) =>
    `<span class="slot ${shown[i] ? "filled" : ""} ${state.phase === "feedback" ? "won" : ""}">${shown[i] || "·"}</span>`).join("");
}

function hud(state) {
  const hearts = "♥".repeat(state.hearts) + "♡".repeat(Math.max(0, 3 - state.hearts));
  return `<header class="top">
    <div class="brand"><span class="brand-mark">⇄</span> BACKWORDS <small>12 words that mean something else backwards</small></div>
    <div class="hud">
      <span class="pill">SCORE <b>${state.score}</b></span>
      <span class="pill flame">STREAK <b>×${state.streak}</b></span>
      <span class="pill hearts">${hearts}</span>
      <button class="icon-btn" id="mute" title="Sound on/off">${state.muted ? "🔇" : "🔊"}</button>
    </div>
  </header>`;
}

function progressDots(state) {
  return `<div class="dots">${state.rounds.map((_, i) =>
    `<span class="dot ${i < state.finished.length ? (state.finished[i] ? "ok" : "bad") : i === state.round ? "now" : ""}"></span>`).join("")}</div>`;
}

function controls(state, pair) {
  const act = ACTS[actIndexFor(state.round)];
  if (state.phase === "feedback") {
    const f = state.feedback;
    return `<div class="feedback ${f.ok ? "good" : "bad"}">
      <div class="feedback-head">${f.ok ? `✓ Flipped! +${f.points}` : `✗ It was ${pair.flip}`}</div>
      <p><b>${pair.word}</b> — ${esc(pair.wordDef)} &nbsp;⇄&nbsp; <b>${pair.flip}</b> — ${esc(pair.flipDef)}.</p>
      <button class="primary" id="next">${state.round >= 11 || state.hearts <= 0 ? "See your collection →" : "Next word →"}</button>
    </div>`;
  }
  if (act.id === "type") {
    return `<form class="controls" id="type-form">
      <input id="typed" autocomplete="off" autocapitalize="characters" spellcheck="false"
        maxlength="${pair.flip.length}" placeholder="Type the backwards word…" value="${esc(state.typed)}">
      <button class="primary" type="submit">Flip it ⇄</button>
      <button class="ghost" type="button" id="hint">Hint −${HINT_COST}</button>
    </form>`;
  }
  if (act.id === "tile") {
    const nextLetter = pair.flip[state.picked.length];
    const btns = [...pair.word].map((ch, i) => {
      const used = state.picked.includes(i);
      const hinted = state.hintTile === i;
      return `<button class="tile-btn ${used ? "used" : ""} ${hinted ? "hinted" : ""}" data-tile="${i}" ${used ? "disabled" : ""}>${ch}</button>`;
    }).join("");
    return `<div class="controls tile-controls">
      <div class="tile-row">${btns}</div>
      <div class="tile-actions">
        <span class="tile-note">Click from the <b>last</b> letter to the first — next: <b>${state.picked.length < pair.flip.length ? "?" : "done"}</b></span>
        <button class="ghost" id="undo">Undo</button>
        <button class="ghost" id="hint">Hint −${HINT_COST}</button>
      </div>
    </div>`;
  }
  const opts = state.options.map((w, i) =>
    `<button class="option" data-option="${w}" ${state.eliminated === w ? "disabled" : ""}><kbd>${i + 1}</kbd> ${w}</button>`).join("");
  return `<div class="controls sentence-controls">
    <p class="sentence">“${esc(pair.sentence).replace("___", '<span class="blank">______</span>')}”</p>
    <div class="options">${opts}</div>
    <button class="ghost" id="hint">Hint −${HINT_COST}</button>
  </div>`;
}

function playScreen(state) {
  const pair = state.rounds[state.round];
  const act = ACTS[actIndexFor(state.round)];
  const pct = Math.max(0, Math.min(100, (state.secondsLeft / 40) * 100));
  return `${hud(state)}
  <section class="stage ${state.shake ? "shake" : ""}">
    <div class="act-row">
      <span class="act-name">${act.name}</span>
      ${progressDots(state)}
      <span class="round-label">Round ${state.round + 1} / 12</span>
    </div>
    <div class="timer"><span style="width:${pct}%" class="${pct < 25 ? "low" : ""}"></span></div>
    <div class="sign ${state.phase === "feedback" ? "flipped" : ""}">
      <div class="word-side">
        <div class="word-label">THE WORD</div>
        <div class="tile-row big">${tiles(pair.word, "source")}</div>
        <div class="word-def">${esc(pair.wordDef)}</div>
      </div>
      <div class="mirror"><span class="mirror-arrow">⇄</span><span class="mirror-label">FLIP IT<br>BACKWARDS</span></div>
      <div class="word-side">
        <div class="word-label gold">BACKWARDS IT MEANS…</div>
        <div class="tile-row big">${slots(state, pair)}</div>
        <div class="word-def clue">Clue: <b>${esc(pair.clue)}</b></div>
      </div>
    </div>
    ${controls(state, pair)}
  </section>
  <footer class="howto"><b>HOW TO PLAY</b> Read the clue → flip the word backwards → type it, click its tiles last-to-first, or pick it for the sentence. &nbsp;·&nbsp; 12 rounds · 3 acts · 3 hearts · hint −${HINT_COST} · faster flips score more</footer>`;
}

function startScreen(state) {
  const acts = ACTS.map((a) => `<div class="act-card"><h3>${a.name}</h3><p>${a.how}</p></div>`).join("");
  return `${hud(state)}
  <section class="stage start">
    <h1 class="title">BACK<span>WORDS</span></h1>
    <p class="tagline">12 words that mean something else backwards.</p>
    <div class="example">
      <div class="tile-row big">${tiles("STRESSED", "source")}</div>
      <span class="mirror-arrow">⇄</span>
      <div class="tile-row big">${tiles("DESSERTS", "won-tile")}</div>
    </div>
    <p class="example-note">Anxiety, flipped backwards, becomes cake. Every word in this game hides another word in reverse — can you flip all twelve?</p>
    <div class="act-cards">${acts}</div>
    <button class="primary huge" id="start">Start flipping ⇄</button>
    <p class="rules-line">Keyboard &amp; mouse · 40 seconds a word · 3 hearts · streaks multiply your score · no two runs alike</p>
  </section>`;
}

function endScreen(state) {
  const { grade, title } = gradeFor(state.correct, 12, state.score);
  const cards = state.rounds.map((p, i) =>
    `<div class="collect ${state.finished[i] ? "ok" : "bad"}"><b>${p.word}</b><span>⇄</span><b>${p.flip}</b><small>${esc(p.flipDef)}</small></div>`).join("");
  return `${hud(state)}
  <section class="stage end">
    <div class="end-head">
      <div class="grade">${grade}</div>
      <div>
        <h1 class="end-title">${title}</h1>
        <p class="end-stats">Score <b>${state.score}</b> · Flipped <b>${state.correct} / 12</b> · Best streak <b>×${state.bestStreak}</b> · Hints used <b>${state.hints}</b></p>
      </div>
      <button class="primary huge" id="again">Flip again ⇄</button>
    </div>
    <h2 class="collect-title">Your backwards collection</h2>
    <div class="collection">${cards}</div>
  </section>
  <footer class="howto"><b>BACKWORDS</b> Every pair above is a real English word hiding another real word in reverse.</footer>`;
}

export function render(state) {
  if (state.phase === "start") return startScreen(state);
  if (state.phase === "end") return endScreen(state);
  return playScreen(state);
}
