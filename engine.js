/*
  engine.js — the adaptive "brain". It never touches the screen.
  ---------------------------------------------------------------
  It decides:
    • where a child starts     (placement check, 2 problems per phase)
    • what to ask next         (weak number bonds come up more often)
    • why an answer was wrong  (each wrong choice is a known misconception)
    • when to change phase     (two clean checks in a row → move up)
  and saves everything in the browser (localStorage) so progress persists.

  Keeping the brain separate from the screen (game.js) means you could
  give it a whole new look without changing how it teaches.
*/

const Engine = (() => {
  // ---------- Settings: the teaching rules, in one place ----------
  const SETTINGS = {
    PRACTICE_PER_ROUND: 5,       // practice problems before each check
    CHECK_SIZE: 3,               // "Show What You Know" problems
    CHOICES: 4,                  // answer buttons per problem
    CLEAN_CHECKS_TO_MOVE_UP: 2,  // from the guide: two clean checks in a row
    TOUGH_CHECKS_TO_STEP_BACK: 2,// my addition: two checks of 0–1 right → step back
    STEP_BACK_ENABLED: true,
    PLACEMENT_PER_PHASE: 2,      // 4 phases × 2 = an 8-item placement check
    LOG_LIMIT: 500,              // keep the last 500 answers
  };

  const SAVE_KEY = "ten-frame-treasure-v2";
  let profile = load();

  // ---------- Small helpers ----------
  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (list) => list[randomInt(0, list.length - 1)];
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = randomInt(0, i);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // ---------- Saving and loading ----------
  function load() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY)); }
    catch { return null; }
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(profile)); }
    catch { /* private browsing can block storage; the game still works */ }
  }
  function freshProfile() {
    return {
      phase: null,          // index into PHASES; null = not placed yet
      bonds: {},            // "10:3+7" → { right, wrong }
      misconceptions: {},   // "addsAll" → how many times seen
      checks: [],           // every Show What You Know result
      moves: [],            // every phase change, with the reason
      log: [],              // every answer clicked
      cleanStreak: 0,
      toughStreak: 0,
    };
  }
  function ensureProfile() {
    if (!profile) { profile = freshProfile(); save(); }
    return profile;
  }
  function reset() { profile = freshProfile(); save(); }
  const isPlaced = () => !!profile && profile.phase !== null;

  // ---------- Number bonds ----------
  // 3 + 7 and 7 + 3 are the same bond, so both use the key "10:3+7".
  function bondKey(total, a) {
    const lo = Math.min(a, total - a);
    return `${total}:${lo}+${total - lo}`;
  }

  // The adaptive part: bonds a child keeps missing get a bigger weight,
  // so they come up more often. New bonds get a small boost too.
  function weightFor(key) {
    const s = profile && profile.bonds[key];
    if (!s) return 2;
    return 1 + Math.max(0, s.wrong * 2 - s.right);
  }

  function bondStatus(key) {
    const s = profile && profile.bonds[key];
    if (!s) return "new";
    const pct = s.right / (s.right + s.wrong);
    if (s.right >= 3 && pct >= 0.85) return "mastered";
    if (pct < 0.6) return "learning";
    return "growing";
  }

  // Weighted random choice: imagine a raffle where weak bonds hold more tickets.
  function pickPart(total) {
    const options = [];
    let sum = 0;
    for (let a = 1; a < total; a++) {
      const w = weightFor(bondKey(total, a));
      options.push([a, w]);
      sum += w;
    }
    let ticket = Math.random() * sum;
    for (const [a, w] of options) {
      ticket -= w;
      if (ticket < 0) return a;
    }
    return options[options.length - 1][0];
  }

  // ---------- Building problems ----------
  /*
    Every problem is a part-part-whole: a + b = total.
    "hidden" says which of the three is unknown:
                        addition (a + b = total)   subtraction (total − a = b)
      result unknown    total                      b
      change unknown    b                          a
      start unknown     a                          total
  */
  function buildProblem(a, b, total, unknown, op, phaseIndex) {
    let hidden, story, parts;
    if (op === "+") {
      hidden = { result: "total", change: "b", start: "a" }[unknown];
      story = {
        result: `Maya has ${a} coins. Leo gives her ${b} more. How many coins does Maya have now?`,
        change: `Maya has ${a} coins. Leo gives her some more. Now she has ${total}. How many did Leo give her?`,
        start: `Maya has some coins. Leo gives her ${b} more. Now she has ${total}. How many did Maya have at the start?`,
      }[unknown];
      parts = [["a", a], "+", ["b", b], "=", ["total", total]];
    } else {
      hidden = { result: "b", change: "a", start: "total" }[unknown];
      story = {
        result: `Maya has ${total} coins. She gives ${a} to Leo. How many coins does Maya have left?`,
        change: `Maya has ${total} coins. She gives some to Leo. Now she has ${b}. How many did she give Leo?`,
        start: `Maya has some coins. She gives ${a} to Leo. Now she has ${b}. How many did she have at the start?`,
      }[unknown];
      parts = [["total", total], "−", ["a", a], "=", ["b", b]];
    }

    const values = { a, b, total };
    const answer = values[hidden];
    const known = Object.keys(values).filter((k) => k !== hidden).map((k) => values[k]);

    return {
      a, b, total, op, unknown, hidden, answer, story, parts, phaseIndex,
      bond: bondKey(total, a),
      choices: makeChoices(answer, known),
    };
  }

  // Wrong answers are built from real mistakes, each tagged with its misconception.
  function makeChoices(answer, [x, y]) {
    const candidates = shuffle([
      { value: x + y, tag: "addsAll" },
      { value: Math.abs(x - y), tag: "wrongOperation" },
      { value: pick([x, y]), tag: "copiesNumber" },
      { value: answer + pick([-1, 1]), tag: "offByOne" },
    ]);
    const choices = [{ value: answer, tag: "correct" }];
    const used = new Set([answer]);
    for (const c of candidates) {
      if (choices.length === SETTINGS.CHOICES) break;
      if (c.value >= 0 && !used.has(c.value)) { choices.push(c); used.add(c.value); }
    }
    // If two mistakes give the same number, fill up with nearby numbers.
    while (choices.length < SETTINGS.CHOICES) {
      const v = answer + randomInt(-4, 4);
      if (v >= 0 && !used.has(v)) { choices.push({ value: v, tag: "guess" }); used.add(v); }
    }
    return shuffle(choices);
  }

  function makeProblem(phaseIndex, avoidBond) {
    const phase = PHASES[phaseIndex];
    let problem;
    // Re-roll a few times so the same bond doesn't come up twice in a row.
    for (let tries = 0; tries < 5; tries++) {
      const total = pick(phase.targets);
      const a = pickPart(total);
      let unknown = phase.unknown;
      let op = "+";
      if (unknown === "mixed") unknown = pick(["result", "change", "start"]);
      if (unknown === "mixed-with-subtraction") {
        unknown = pick(["result", "change", "start"]);
        op = pick(["+", "−"]);
      }
      problem = buildProblem(a, total - a, total, unknown, op, phaseIndex);
      if (problem.bond !== avoidBond) break;
    }
    return problem;
  }

  // 2 problems from each phase below Mastery, easiest first: like the paper placement check.
  function placementProblems() {
    const list = [];
    for (let i = 0; i < PHASES.length - 1; i++) {
      for (let k = 0; k < SETTINGS.PLACEMENT_PER_PHASE; k++) list.push(makeProblem(i));
    }
    return list;
  }

  function equationText(p, reveal = false) {
    return p.parts
      .map((part) => (typeof part === "string" ? part
        : (!reveal && part[0] === p.hidden ? "?" : part[1])))
      .join(" ");
  }

  // ---------- Recording what happened ----------
  function recordAttempt({ problem, choice, firstTry, hintUsed, ms, mode }) {
    ensureProfile();
    const correct = choice.value === problem.answer;

    // Only the FIRST try counts toward bond mastery. A hint means "not yet mastered".
    if (firstTry) {
      const s = (profile.bonds[problem.bond] ||= { right: 0, wrong: 0 });
      if (correct && !hintUsed) s.right++; else s.wrong++;
    }
    if (!correct && choice.tag !== "guess") {
      profile.misconceptions[choice.tag] = (profile.misconceptions[choice.tag] || 0) + 1;
    }

    profile.log.push({
      t: Date.now(), mode, phase: problem.phaseIndex,
      eq: equationText(problem), answer: problem.answer,
      chose: choice.value, tag: choice.tag, correct, firstTry, hintUsed, ms,
    });
    if (profile.log.length > SETTINGS.LOG_LIMIT) profile.log.shift();
    save();
    return correct;
  }

  // Placement rule from the guide: start in the first phase where a problem was missed.
  function finishPlacement(results) {
    ensureProfile();
    let placed = PHASES.length - 1; // everything right → Mastery
    for (let i = 0; i < PHASES.length - 1; i++) {
      if (results.some((r) => r.phaseIndex === i && !r.correct)) { placed = i; break; }
    }
    const score = results.filter((r) => r.correct).length;
    moveTo(placed, `Placement check: ${score} of ${results.length} correct`);
    save();
    return placed;
  }

  function recordCheck(score) {
    const clean = score === SETTINGS.CHECK_SIZE;
    const tough = score <= 1;
    profile.checks.push({ t: Date.now(), phase: profile.phase, score, of: SETTINGS.CHECK_SIZE });
    profile.cleanStreak = clean ? profile.cleanStreak + 1 : 0;
    profile.toughStreak = tough ? profile.toughStreak + 1 : 0;

    let move = null;
    const last = PHASES.length - 1;
    if (profile.cleanStreak >= SETTINGS.CLEAN_CHECKS_TO_MOVE_UP && profile.phase < last) {
      move = moveTo(profile.phase + 1, "Two clean checks in a row");
    } else if (SETTINGS.STEP_BACK_ENABLED &&
               profile.toughStreak >= SETTINGS.TOUGH_CHECKS_TO_STEP_BACK && profile.phase > 0) {
      move = moveTo(profile.phase - 1, "Two tough checks in a row: stepping back to rebuild");
    }
    save();
    return { clean, move };
  }

  function moveTo(to, reason) {
    const from = profile.phase;
    profile.phase = to;
    profile.cleanStreak = 0;
    profile.toughStreak = 0;
    profile.moves.push({ t: Date.now(), from, to, reason });
    return { from, to };
  }

  function setPhase(i) {
    ensureProfile();
    moveTo(i, "Set by teacher");
    save();
  }

  return {
    SETTINGS,
    get profile() { return profile; },
    ensureProfile, reset, isPlaced,
    makeProblem, placementProblems, equationText,
    recordAttempt, finishPlacement, recordCheck, setPhase,
    bondKey, bondStatus,
  };
})();
