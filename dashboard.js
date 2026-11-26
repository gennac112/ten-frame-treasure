/*
  dashboard.js — the grown-ups' report.
  --------------------------------------
  Turns the engine's saved data into something a teacher can act on:
  current phase, how the child got there, which number bonds are solid,
  which misconceptions keep showing up (and what to do about them).
*/

const Dashboard = (() => {
  const STATUS_LABEL = { new: "Not yet", learning: "Learning", growing: "Growing", mastered: "Mastered" };
  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const phaseName = (i) => (i === null || i === undefined ? "–" : PHASES[i].name);

  function section(title, html) {
    return `<section class="dash-section"><h2>${title}</h2>${html}</section>`;
  }

  function currentPhase(p) {
    const ph = PHASES[p.phase];
    const S = Engine.SETTINGS;
    return section("Where they are now", `
      <div class="phase-card">
        <h3>${ph.emoji} ${ph.name}</h3>
        <p><b>What it looks like:</b> ${ph.looksLike}</p>
        <p><b>Small-group goal:</b> ${ph.goal}</p>
        <p><b>Look-for:</b> ${ph.lookFor}</p>
        <p><b>Model:</b> ${MODEL_LABELS[ph.model]}</p>
        <p><b>Clean checks in a row:</b> ${p.cleanStreak} of ${S.CLEAN_CHECKS_TO_MOVE_UP} needed to move up</p>
      </div>`);
  }

  function quickStats(p) {
    const first = p.log.filter((e) => e.firstTry);
    const clean = first.filter((e) => e.correct && !e.hintUsed).length;
    const times = p.log.filter((e) => e.correct).map((e) => e.ms).sort((a, b) => a - b);
    const median = times.length ? (times[Math.floor(times.length / 2)] / 1000).toFixed(1) + " s" : "–";
    const pct = first.length ? Math.round((clean / first.length) * 100) + "%" : "–";
    const stat = (n, label) => `<div class="stat"><b>${n}</b><span>${label}</span></div>`;
    return `<div class="stats">
      ${stat(first.length, "problems")}
      ${stat(pct, "right on first try")}
      ${stat(median, "typical answer time")}
      ${stat(p.checks.length, "checks taken")}
    </div>`;
  }

  function journey(p) {
    const rows = p.moves.map((m) => `<tr><td>${fmtDate(m.t)}</td><td>${phaseName(m.from)}</td>
      <td>${phaseName(m.to)}</td><td>${m.reason}</td></tr>`).join("");
    const checks = p.checks.slice(-10).reverse().map((c) => `<tr><td>${fmtDate(c.t)}</td>
      <td>${phaseName(c.phase)}</td><td>${"⭐".repeat(c.score)}${"☆".repeat(c.of - c.score)} ${c.score}/${c.of}</td></tr>`).join("");
    return section("Phase journey", `
      <table><thead><tr><th>Date</th><th>From</th><th>To</th><th>Why</th></tr></thead><tbody>${rows}</tbody></table>
      <h3>Show What You Know checks (latest first)</h3>
      ${checks ? `<table><thead><tr><th>Date</th><th>Phase</th><th>Score</th></tr></thead><tbody>${checks}</tbody></table>`
               : "<p class='muted'>No checks yet.</p>"}`);
  }

  function bondGrid(total) {
    let cells = "";
    for (let lo = 1; lo <= total / 2; lo++) {
      const key = Engine.bondKey(total, lo);
      const st = Engine.bondStatus(key);
      const s = Engine.profile.bonds[key];
      const tip = s ? `${s.right} right, ${s.wrong} missed` : "Not practiced yet";
      cells += `<div class="bond ${st}" title="${tip}"><b>${lo} + ${total - lo}</b><small>${STATUS_LABEL[st]}</small></div>`;
    }
    return `<div class="bond-grid">${cells}</div>`;
  }

  function bonds() {
    return section("Number bonds", `
      <p class="muted">Each tile is a pair (3 + 7 and 7 + 3 count together). The game asks weak pairs more often.
      Hover a tile for counts.</p>
      <h3>Partners of 10</h3>${bondGrid(10)}
      <h3>Partners of 20</h3>${bondGrid(20)}`);
  }

  function misconceptions(p) {
    const seen = Object.entries(p.misconceptions).sort((a, b) => b[1] - a[1]);
    if (!seen.length) return section("Common misconceptions", "<p class='muted'>None seen yet.</p>");
    const rows = seen.map(([tag, n]) => {
      const m = MISCONCEPTIONS[tag];
      return `<tr><td>${m.see}</td><td>${m.why}</td><td>${m.fix}</td><td class="num">${n}</td></tr>`;
    }).join("");
    return section("Common misconceptions and quick fixes", `
      <p class="muted">Every wrong answer choice is built from one of these mistakes, so a wrong pick tells us why.</p>
      <table><thead><tr><th>What you see</th><th>What's going on</th><th>Quick fix</th><th>Times</th></tr></thead>
      <tbody>${rows}</tbody></table>`);
  }

  function recent(p) {
    const rows = p.log.slice(-10).reverse().map((e) => `<tr>
      <td>${e.eq}</td><td class="num">${e.chose}</td><td>${e.correct ? "✅" : "❌ " + MISCONCEPTIONS[e.tag].short}</td>
      <td>${e.mode}${e.hintUsed ? " (hint)" : ""}</td><td class="num">${(e.ms / 1000).toFixed(1)} s</td></tr>`).join("");
    return section("Last 10 answers", `<table><thead><tr><th>Problem</th><th>Chose</th><th>Result</th><th>Round</th><th>Time</th></tr></thead>
      <tbody>${rows}</tbody></table>`);
  }

  function framework(p) {
    const rows = PHASES.map((ph, i) => `<tr class="${i === p.phase ? "here" : ""}">
      <td>${ph.emoji} ${ph.name}</td><td>${ph.example}</td><td>${MODEL_LABELS[ph.model]}</td></tr>`).join("");
    return section("How the phases work", `
      <p class="muted">Phases change by <b>which number is unknown</b>, not by how big the numbers are.
      Pictures fade from concrete to pictorial to abstract. Two clean checks in a row move a child up a phase.</p>
      <table><thead><tr><th>Phase</th><th>Example</th><th>Model</th></tr></thead><tbody>${rows}</tbody></table>`);
  }

  function controls(p) {
    const options = PHASES.map((ph, i) =>
      `<option value="${i}" ${i === p.phase ? "selected" : ""}>${ph.name}</option>`).join("");
    return section("Teacher controls", `
      <div class="controls">
        <label>Move to <select id="dash-phase">${options}</select></label>
        <button id="dash-set" class="small-btn">Move</button>
        <button id="dash-placement" class="small-btn">Redo placement check</button>
        <button id="dash-reset" class="small-btn danger">Reset all progress</button>
      </div>
      <p class="muted">Progress is saved in this browser only.</p>`);
  }

  function render(handlers) {
    const body = document.getElementById("dashboard-body");
    const p = Engine.profile;
    if (!p || p.phase === null) {
      body.innerHTML = "<p class='subtitle'>No data yet. Play the treasure map check first!</p>";
      return;
    }
    body.innerHTML = quickStats(p) + currentPhase(p) + bonds() + misconceptions(p)
      + journey(p) + recent(p) + framework(p) + controls(p);

    document.getElementById("dash-set").onclick = () =>
      handlers.onSetPhase(Number(document.getElementById("dash-phase").value));
    document.getElementById("dash-placement").onclick = handlers.onRedoPlacement;
    document.getElementById("dash-reset").onclick = () => {
      if (confirm("Erase all saved progress on this device? This can't be undone.")) handlers.onReset();
    };
  }

  return { render };
})();
