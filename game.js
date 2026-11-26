/*
  game.js — everything the child sees and clicks.
  ------------------------------------------------
  It asks Engine for problems and tells Engine what happened.
  It never decides WHAT to teach. That's the engine's job.

  Three kinds of rounds:
    placement → 8 problems, no right/wrong shown, places the child in a phase
    practice  → 5 problems with hints and retries
    check     → 3 problems, one try each, no hints ("Show What You Know")
*/

const S = Engine.SETTINGS;
const $ = (id) => document.getElementById(id);
const screens = {
  start: $("start-screen"),
  game: $("game-screen"),
  result: $("result-screen"),
  dashboard: $("dashboard-screen"),
};

const PRAISE = ["Great job!", "You got it!", "Arrr, treasure!", "Super!", "Way to go!"];

// Everything about the round on screen right now.
const ui = {
  mode: null,       // "placement" | "practice" | "check"
  total: 0,         // problems in this round
  index: 0,         // which problem we're on
  makeNext: null,   // function that returns the next problem
  problem: null,
  results: [],      // one entry per finished problem
  firstTry: true,
  hintUsed: false,
  wrongCount: 0,
  shownAt: 0,       // when the problem appeared (for answer time)
  locked: false,
  nextAction: null, // what the "Keep sailing" button does
};

function showScreen(name) {
  for (const key in screens) screens[key].classList.toggle("hidden", key !== name);
  window.scrollTo(0, 0);
}

// ---------- Home ----------
function showHome() {
  const placed = Engine.isPlaced();
  $("btn-continue").classList.toggle("hidden", !placed);
  $("btn-new").classList.toggle("secondary", placed);
  $("btn-new").textContent = placed ? "New player" : "Start my voyage";
  if (placed) {
    const ph = PHASES[Engine.profile.phase];
    $("btn-continue").textContent = `Continue at ${ph.emoji} ${ph.island}`;
  }
  showScreen("start");
}

// ---------- Rounds ----------
function beginRound(mode, total, makeNext) {
  Object.assign(ui, { mode, total, makeNext, index: 0, results: [], problem: null });
  drawMap();
  showScreen("game");
  nextProblem();
}

function startPlacement() {
  Engine.ensureProfile();
  const list = Engine.placementProblems();
  beginRound("placement", list.length, (i) => list[i]);
}
function startPractice() {
  beginRound("practice", S.PRACTICE_PER_ROUND,
    () => Engine.makeProblem(Engine.profile.phase, ui.problem && ui.problem.bond));
}
function startCheck() {
  beginRound("check", S.CHECK_SIZE,
    () => Engine.makeProblem(Engine.profile.phase, ui.problem && ui.problem.bond));
}

function nextProblem() {
  if (ui.index >= ui.total) return finishRound();

  const p = ui.makeNext(ui.index);
  Object.assign(ui, { problem: p, firstTry: true, hintUsed: false, wrongCount: 0,
                      locked: false, shownAt: performance.now() });
  const phase = PHASES[p.phaseIndex];

  $("mode-label").textContent = {
    placement: "🗺️ Treasure map check",
    practice: `${phase.emoji} ${phase.island}: practice`,
    check: "📜 Show What You Know",
  }[ui.mode];
  drawProgress();

  $("prompt").textContent = phase.model === "abstract" ? "Find the missing number!" : p.story;
  $("feedback").textContent = "";
  drawVisual(p, phase.model, false);
  drawEquation(p, phase.model === "abstract", false);

  // Hint button: only in abstract phases, only while practicing
  $("btn-hint").classList.toggle("hidden", !(phase.model === "abstract" && ui.mode === "practice"));

  const box = $("choices");
  box.innerHTML = "";
  for (const choice of p.choices) {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.textContent = choice.value;
    btn.addEventListener("click", () => choose(choice, btn));
    box.appendChild(btn);
  }
  box.firstChild.focus();
}

function choose(choice, btn) {
  if (ui.locked || btn.disabled) return;
  const p = ui.problem;
  const phase = PHASES[p.phaseIndex];
  const correct = Engine.recordAttempt({
    problem: p, choice, mode: ui.mode,
    firstTry: ui.firstTry, hintUsed: ui.hintUsed,
    ms: Math.round(performance.now() - ui.shownAt),
  });

  // PLACEMENT: no right/wrong shown. It's a check-in, not a test to pass or fail.
  if (ui.mode === "placement") {
    ui.locked = true;
    ui.results.push({ phaseIndex: p.phaseIndex, correct, ok: null });
    btn.classList.add("picked");
    $("feedback").textContent = "Got it! ✓";
    return setTimeout(advance, 700);
  }

  // CHECK: one try, then show the answer and move on.
  if (ui.mode === "check") {
    ui.locked = true;
    ui.results.push({ ok: correct });
    btn.classList.add(correct ? "right" : "wrong");
    if (!correct) markCorrectButton();
    $("feedback").textContent = correct ? "⭐ Yes!" : `Good try! It was ${p.answer}.`;
    showSolved(p, phase);
    drawProgress();
    return setTimeout(advance, correct ? 1100 : 1900);
  }

  // PRACTICE: retry until right, with a hint aimed at the mistake.
  if (correct) {
    ui.locked = true;
    ui.results.push({ ok: ui.firstTry && !ui.hintUsed });
    btn.classList.add("right");
    showSolved(p, phase);
    $("feedback").textContent = `${PRAISE[Math.floor(Math.random() * PRAISE.length)]}  ${Engine.equationText(p, true)}`;
    drawProgress();
    setTimeout(advance, 1600);
  } else {
    ui.firstTry = false;
    ui.wrongCount++;
    btn.classList.add("wrong");
    btn.disabled = true;
    $("feedback").textContent = MISCONCEPTIONS[choice.tag].kidHint;
    // After two misses on an equation-only problem, bring the picture back.
    if (phase.model === "abstract" && ui.wrongCount >= 2 && !ui.hintUsed) showHint();
  }
}

function advance() { ui.index++; nextProblem(); }

function markCorrectButton() {
  for (const b of document.querySelectorAll(".choice")) {
    if (Number(b.textContent) === ui.problem.answer) b.classList.add("right");
  }
}

function showHint() {
  ui.hintUsed = true;
  $("btn-hint").classList.add("hidden");
  drawBar(ui.problem, false);
}

function showSolved(p, phase) {
  drawVisual(p, phase.model, true);
  drawEquation(p, true, true); // connect the picture to the equation: C/R → A
}

function finishRound() {
  if (ui.mode === "placement") {
    const ph = PHASES[Engine.finishPlacement(ui.results)];
    return showResult("🗺️ Map complete!",
      `Your voyage starts at ${ph.emoji} ${ph.island}. Let's go!`, "Set sail ⛵", startPractice);
  }
  if (ui.mode === "practice") {
    return showResult("📜 Show What You Know!",
      `${S.CHECK_SIZE} questions, no hints. Show what you've learned!`, "I'm ready!", startCheck);
  }

  // After a check: let the engine decide whether to change phase.
  const score = ui.results.filter((r) => r.ok).length;
  const { clean, move } = Engine.recordCheck(score);
  const here = PHASES[Engine.profile.phase];
  let title, text;
  if (move && move.to > move.from) {
    title = "🎉 Anchors up!";
    text = `Two perfect checks! Next stop: ${here.emoji} ${here.island}!`;
  } else if (move) {
    title = `🧭 Back to ${here.island}`;
    text = "Every pirate sails back sometimes. Let's get stronger here, then sail on!";
  } else if (clean && Engine.profile.phase === PHASES.length - 1) {
    title = "💎 Treasure Master!";
    text = `${"⭐".repeat(score)} You found all ${S.CHECK_SIZE}. You've mastered the treasure!`;
  } else if (clean) {
    title = `${"⭐".repeat(score)} Perfect check!`;
    text = "One more perfect check and you sail to the next island!";
  } else {
    title = "Nice sailing!";
    text = `You found ${score} of ${S.CHECK_SIZE}. Keep practicing and try another check!`;
  }
  showResult(title, text, "Keep sailing ⛵", startPractice);
}

function showResult(title, text, buttonLabel, nextAction) {
  $("result-title").textContent = title;
  $("result-text").textContent = text;
  $("btn-next").textContent = buttonLabel;
  ui.nextAction = nextAction;
  showScreen("result");
  $("btn-next").focus();
}

// ---------- Drawing ----------
function drawMap() {
  const cur = Engine.profile ? Engine.profile.phase : null;
  $("map").innerHTML = PHASES.map((ph, i) => {
    const cls = i === cur ? "current" : (cur !== null && i < cur ? "done" : "");
    return `<div class="island ${cls}">
              <span class="boat">${i === cur ? "⛵" : ""}</span>
              <span class="isle">${ph.emoji}</span>
              <span class="isle-name">${ph.island}</span>
            </div>`;
  }).join("");
}

function drawProgress() {
  let html = "";
  for (let i = 0; i < ui.total; i++) {
    const r = ui.results[i];
    let cls = "dot";
    if (r) cls += r.ok === null ? " done" : r.ok ? " good" : " help";
    else if (i === ui.index) cls += " now";
    html += `<span class="${cls}"></span>`;
  }
  $("progress").innerHTML = html;
}

// Pick the picture that matches the phase's model (C → R → A).
function drawVisual(p, model, solved) {
  const concreteOk = p.op === "+" && (p.unknown === "result" || p.unknown === "change");
  if (model === "concrete" && concreteOk) return drawConcrete(p, solved);
  if (model === "pictorial" || (model === "abstract" && ui.hintUsed)) return drawBar(p, solved);
  $("visual").innerHTML = "";
}

// Ten frames: Maya's coins are gold, Leo's are purple, coins found by the child are green.
function drawConcrete(p, solved) {
  const segments = p.unknown === "result"
    ? [{ count: p.a, cls: "maya" }, { count: p.b, cls: "leo" }]
    : [{ count: p.a, cls: "maya" }, { count: solved ? p.b : 0, cls: "new" }];

  const cells = [];
  for (const seg of segments) for (let i = 0; i < seg.count; i++) cells.push(seg.cls);

  let html = "";
  for (let f = 0; f < p.total / 10; f++) {
    html += '<div class="frame">';
    for (let c = 0; c < 10; c++) {
      const n = f * 10 + c;
      const kind = cells[n];
      const delay = kind === "new" ? `style="animation-delay:${(n - p.a) * 60}ms"` : "";
      html += `<div class="cell">${kind ? `<div class="coin ${kind}" ${delay}></div>` : ""}</div>`;
    }
    html += "</div>";
  }
  $("visual").innerHTML = html;
}

// Bar model: the whole on top, the two parts underneath. Works for + and −.
function drawBar(p, solved) {
  const val = (slot) => (!solved && slot === p.hidden ? "?" : p[slot]);
  const cls = (slot) => (slot === p.hidden ? "unknown" : "");
  $("visual").innerHTML = `
    <div class="bar-model">
      <div class="bar whole ${cls("total")}">${val("total")}</div>
      <div class="bar-parts">
        <div class="bar part-a ${cls("a")}" style="flex:${p.a}">${val("a")}</div>
        <div class="bar part-b ${cls("b")}" style="flex:${p.b}">${val("b")}</div>
      </div>
    </div>`;
}

function drawEquation(p, show, solved) {
  if (!show) { $("equation").innerHTML = ""; return; }
  $("equation").innerHTML = p.parts.map((part) => {
    if (typeof part === "string") return `<span>${part}</span>`;
    const [slot, value] = part;
    if (slot !== p.hidden) return `<span>${value}</span>`;
    return solved ? `<span class="eq-box solved">${value}</span>` : '<span class="eq-box">?</span>';
  }).join(" ");
}

// ---------- Read aloud (reading level shouldn't get in the way of the math) ----------
function speak() {
  if (!("speechSynthesis" in window) || !ui.problem) return;
  const p = ui.problem;
  const text = PHASES[p.phaseIndex].model === "abstract"
    ? Engine.equationText(p).replace("?", "what").replace("+", "plus")
        .replace("−", "minus").replace("=", "equals")
    : p.story;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

// ---------- Wiring ----------
$("btn-new").addEventListener("click", () => {
  if (Engine.isPlaced() && !confirm("Start a new player? This clears the saved progress on this device.")) return;
  Engine.reset();
  startPlacement();
});
$("btn-continue").addEventListener("click", startPractice);
$("btn-next").addEventListener("click", () => ui.nextAction());
$("btn-home").addEventListener("click", showHome);
$("btn-hint").addEventListener("click", showHint);
$("btn-speak").addEventListener("click", speak);
function openDashboard() {
  Dashboard.render({
    onSetPhase: (i) => { Engine.setPhase(i); openDashboard(); },
    onRedoPlacement: startPlacement,
    onReset: () => { Engine.reset(); showHome(); },
  });
  showScreen("dashboard");
}
$("btn-grownups").addEventListener("click", openDashboard);
$("btn-dash-close").addEventListener("click", showHome);

showHome();
