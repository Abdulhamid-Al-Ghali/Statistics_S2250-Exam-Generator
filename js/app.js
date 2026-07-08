// ---------- S2250 Statistics Practice app ----------
"use strict";

const LETTERS = ["A", "B", "C", "D"];
const DIF_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" };

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
};

const state = {
  settings: { chapters: ["c1", "c2", "c3", "c4", "c5"], count: 10, difficulty: "mixed", mode: "practice", solution: "each", style: "mixed" },
  session: null,
  timerId: null
};

// ---------- Theme ----------
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  store.set("s2250_theme", t);
  const b = el("#darkToggle");
  if (b) b.textContent = t === "dark" ? "\u2600" : "\u263D";
}

// ---------- History / streak ----------
function saveResult(res) {
  const h = store.get("s2250_history", []);
  h.unshift(res);
  store.set("s2250_history", h.slice(0, 30));
  const days = store.get("s2250_days", []);
  const today = new Date().toISOString().slice(0, 10);
  if (!days.includes(today)) { days.push(today); store.set("s2250_days", days.slice(-120)); }
}
function streakCount() {
  const days = new Set(store.get("s2250_days", []));
  let n = 0;
  const d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---------- Router ----------
function nav(page, arg) {
  if (state.timerId && page !== "exam") { clearInterval(state.timerId); state.timerId = null; }
  els(".nav-btn[data-nav]").forEach(b => b.classList.toggle("active", b.dataset.nav === page));
  const m = el("#main");
  window.scrollTo(0, 0);
  if (page === "home") renderHome(m);
  else if (page === "generator") renderGenerator(m, arg);
  else if (page === "revision") renderRevision(m);
  else if (page === "formulas") renderFormulas(m);
  else if (page === "practice") renderPractice(m);
  else if (page === "exam") renderExam(m);
  else if (page === "review") renderReview(m);
  else if (page === "practiceSummary") renderPracticeSummary(m);
}

// ---------- Home ----------
function renderHome(m) {
  const hist = store.get("s2250_history", []);
  const streak = streakCount();
  const attempts = hist.length;
  const best = hist.reduce((a, r) => Math.max(a, r.pct), 0);
  m.innerHTML =
    '<section class="hero">' +
    '<span class="pill pill-purple">Probability &amp; Statistics \u2022 Lebanese University</span>' +
    '<h1>S2250 Statistics Practice</h1>' +
    '<p class="sub">Generate exam-style MCQs, practice TD-style problems, and revise every chapter.</p>' +
    '<div class="btn-row">' +
    '<button class="btn btn-primary" data-go="practice">Start Practice</button>' +
    '<button class="btn btn-purple" data-go="exam">Generate Exam</button>' +
    '<button class="btn" data-nav-go="revision">Open Revision Sheet</button>' +
    '<button class="btn" data-nav-go="formulas">Formula &amp; Tables</button>' +
    '</div></section>' +
    '<div class="grid grid-3">' +
    feature("\uD83D\uDCDA", "TD-style questions", "Word problems written like your TD sheets, with realistic contexts.") +
    feature("\uD83D\uDCDD", "Past-exam style", "20-question MCQ exams with A\u2013D options, timer and answer table.") +
    feature("\uD83D\uDCA1", "Full explanations", "Step-by-step solutions and why every wrong option is wrong.") +
    feature("\uD83D\uDEA7", "Mistake prevention", "A how-to-avoid-this-mistake tip with every single question.") +
    feature("\uD83D\uDCC8", "Progress &amp; streaks", "Scores saved locally with weak-topic analysis.") +
    feature("\uD83D\uDCCF", "Normal table included", "Full \u03A6(z) table, z-lookup and a mini normal calculator.") +
    '</div>' +
    '<h2>Your progress</h2>' +
    '<div class="grid grid-3">' +
    '<div class="card"><div class="stat-num">' + attempts + '</div><div class="muted">Sessions completed</div></div>' +
    '<div class="card"><div class="stat-num">' + (attempts ? best + "%" : "\u2014") + '</div><div class="muted">Best score</div></div>' +
    '<div class="card"><div class="stat-num">' + streak + " day" + (streak === 1 ? "" : "s") + '</div><div class="muted">Study streak</div></div>' +
    '</div>' +
    (hist.length ? '<h2>Recent sessions</h2><div class="history-list">' + hist.slice(0, 5).map(r =>
      '<div class="history-item"><span>' + esc(r.date) + " \u2022 " + esc(r.mode) + '</span><span><b>' + r.score + "/" + r.total + '</b> (' + r.pct + '%)</span></div>').join("") + '</div>' : "") +
    weakTopicsHTML(hist);
  els("[data-go]").forEach(b => b.addEventListener("click", () => nav("generator", b.dataset.go)));
  els("[data-nav-go]").forEach(b => b.addEventListener("click", () => nav(b.dataset.navGo)));
}
function feature(icon, t, d) {
  return '<div class="card feature-card"><span class="fc-icon">' + icon + '</span><strong>' + t + '</strong><span>' + d + '</span></div>';
}
function weakTopicsHTML(hist) {
  const agg = {};
  hist.forEach(r => (r.chapters || []).forEach(c => {
    agg[c.ch] = agg[c.ch] || { right: 0, total: 0 };
    agg[c.ch].right += c.right; agg[c.ch].total += c.total;
  }));
  const weak = Object.keys(agg).filter(ch => agg[ch].total >= 3 && agg[ch].right / agg[ch].total < 0.7);
  if (!weak.length) return "";
  return '<h2>Focus on these chapters</h2><div class="grid grid-2">' + weak.map(ch =>
    '<div class="card"><span class="pill pill-red">' + Math.round(100 * agg[ch].right / agg[ch].total) + '% correct</span><h3>' + CHAPTERS[ch].name + '</h3><p class="muted">Revise this chapter in the Revision Sheet, then generate a focused practice set.</p></div>').join("") + '</div>';
}

// ---------- Generator ----------
function renderGenerator(m, presetMode) {
  const s = state.settings;
  if (presetMode === "exam") { s.mode = "exam"; s.count = 20; s.solution = "review"; }
  if (presetMode === "practice") { s.mode = "practice"; s.solution = "each"; }
  function chapBox(id, label) {
    const ck = id === "mix" ? s.chapters.length === 5 : s.chapters.includes(id);
    return '<span class="choice"><input type="checkbox" id="ch_' + id + '" data-ch="' + id + '"' + (ck ? " checked" : "") + '><label for="ch_' + id + '">' + label + '</label></span>';
  }
  function radio(name, val, label, cur) {
    return '<span class="choice"><input type="radio" name="' + name + '" id="' + name + "_" + val + '" value="' + val + '"' + (String(cur) === String(val) ? " checked" : "") + '><label for="' + name + "_" + val + '">' + label + '</label></span>';
  }
  m.innerHTML =
    '<h1>Question Generator</h1>' +
    '<p class="muted">Choose what to practice \u2014 questions are generated in the style of your TDs and the past final exam.</p>' +
    '<div class="card" style="display:grid;gap:22px">' +
    '<fieldset><legend>Chapters</legend><div class="choice-row" id="chapRow">' +
    chapBox("c1", "Probability Basics") + chapBox("c2", "Random Variables") + chapBox("c3", "Mathematical Expectation") +
    chapBox("c4", "Discrete Distributions") + chapBox("c5", "Continuous Distributions") + chapBox("mix", "\uD83C\uDFAF Mixed Exam (all)") +
    '</div></fieldset>' +
    '<fieldset><legend>Number of questions</legend><div class="choice-row" id="countRow">' +
    [5, 10, 15, 20].map(n => radio("count", n, n, s.count)).join("") +
    '<input type="number" id="customCount" min="1" max="60" placeholder="Custom" aria-label="Custom number of questions">' +
    '</div></fieldset>' +
    '<fieldset><legend>Difficulty</legend><div class="choice-row">' +
    radio("dif", "easy", "Easy", s.difficulty) + radio("dif", "medium", "Medium", s.difficulty) + radio("dif", "hard", "Hard", s.difficulty) + radio("dif", "mixed", "Mixed", s.difficulty) +
    '</div></fieldset>' +
    '<fieldset><legend>Mode</legend><div class="choice-row">' +
    radio("mode", "practice", "\uD83C\uDF31 Practice Mode", s.mode) + radio("mode", "exam", "\u23F1 Exam Mode", s.mode) +
    '</div></fieldset>' +
    '<fieldset><legend>Solution display</legend><div class="choice-row">' +
    radio("sol", "each", "Show after each question", s.solution) + radio("sol", "end", "Show only at the end", s.solution) + radio("sol", "review", "Exam review only", s.solution) +
    '</div></fieldset>' +
    '<fieldset><legend>Question style</legend><div class="choice-row">' +
    radio("sty", "td", "TD style", s.style) + radio("sty", "exam", "Past exam style", s.style) + radio("sty", "mixed", "Mixed TD + Exam", s.style) +
    '</div></fieldset>' +
    '<div><button class="btn btn-primary" id="startBtn" style="font-size:17px;padding:12px 26px">\u2728 Generate questions</button> <span class="muted" id="genErr"></span></div>' +
    '</div>';
  el("#ch_mix").addEventListener("change", e => {
    els("#chapRow input[data-ch]").forEach(c => { if (c.dataset.ch !== "mix") c.checked = e.target.checked; });
  });
  els("#chapRow input[data-ch]").forEach(c => c.addEventListener("change", () => {
    if (c.dataset.ch === "mix") return;
    el("#ch_mix").checked = els("#chapRow input[data-ch]").filter(x => x.dataset.ch !== "mix").every(x => x.checked);
  }));
  el("#startBtn").addEventListener("click", () => {
    const chapters = els("#chapRow input[data-ch]").filter(c => c.checked && c.dataset.ch !== "mix").map(c => c.dataset.ch);
    if (!chapters.length) { el("#genErr").textContent = "Please select at least one chapter."; return; }
    const custom = parseInt(el("#customCount").value, 10);
    const checkedCount = document.querySelector('input[name="count"]:checked');
    const count = custom > 0 ? Math.min(custom, 60) : (checkedCount ? parseInt(checkedCount.value, 10) : 10);
    Object.assign(state.settings, {
      chapters: chapters, count: count,
      difficulty: document.querySelector('input[name="dif"]:checked').value,
      mode: document.querySelector('input[name="mode"]:checked').value,
      solution: document.querySelector('input[name="sol"]:checked').value,
      style: document.querySelector('input[name="sty"]:checked').value
    });
    startSession();
  });
}

function startSession() {
  const s = state.settings;
  const qs = buildQuiz(s);
  state.session = {
    qs: qs, i: 0,
    answers: new Array(qs.length).fill(null),
    marked: new Array(qs.length).fill(false),
    mode: s.mode,
    finished: false,
    secondsLeft: Math.max(300, Math.round(90 * 60 * qs.length / 20))
  };
  nav(s.mode === "exam" ? "exam" : "practice");
}

// ---------- Shared question rendering ----------
function qMeta(q) {
  return '<span class="pill pill-blue">' + esc(CHAPTERS[q.ch].name) + '</span> <span class="pill pill-purple">' + esc(q.top) + '</span> <span class="pill pill-orange">' + (DIF_LABEL[q.dif] || q.dif) + '</span>';
}
function optsHTML(q, picked, showResult) {
  return '<div class="opts">' + q.opts.map((o, i) => {
    let cls = "opt";
    if (showResult) { if (i === q.ans) cls += " right"; else if (i === picked) cls += " wrong"; }
    else if (i === picked) cls += " sel";
    return '<button class="' + cls + '" data-opt="' + i + '"' + (showResult ? " disabled" : "") + '><span class="letter">' + LETTERS[i] + '.</span><span>' + o + '</span></button>';
  }).join("") + '</div>';
}
function explainHTML(q, picked) {
  const wrongLines = q.why.map((w, i) => i === q.ans ? "" : '<div><b>' + LETTERS[i] + ':</b> ' + esc(w) + '</div>').join("");
  return '<div class="explain">' +
    '<p><b>Correct answer: ' + LETTERS[q.ans] + '</b>' + (picked !== null && picked !== undefined ? (picked === q.ans ? ' <span class="result-good">\u2014 you got it right!</span>' : ' <span class="result-bad">\u2014 you chose ' + LETTERS[picked] + '</span>') : "") + '</p>' +
    '<h3>Step-by-step</h3><ol>' + q.steps.map(s => '<li>' + esc(s) + '</li>').join("") + '</ol>' +
    '<h3>Why the other options are wrong</h3><div class="why-wrong">' + wrongLines + '</div>' +
    '<div class="tip">\uD83D\uDEA7 <b>How to avoid this mistake:</b> ' + esc(q.tip) + '</div>' +
    '<p><b>Formula:</b></p><div class="formula-box">' + esc(q.form) + '</div>' +
    '<p>' + qMeta(q) + '</p></div>';
}
function copyQuestion(q) {
  const tmp = document.createElement("div");
  tmp.innerHTML = q.q;
  const text = tmp.textContent + "\n" + q.opts.map((o, i) => LETTERS[i] + ") " + o).join("\n");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () {});
}

// ---------- Practice ----------
function renderPractice(m) {
  const ses = state.session;
  if (!ses) { nav("generator"); return; }
  const q = ses.qs[ses.i];
  const picked = ses.answers[ses.i];
  const answered = picked !== null;
  const showSol = answered && state.settings.solution === "each";
  const pct = Math.round(100 * ses.i / ses.qs.length);
  m.innerHTML =
    '<div class="q-head"><div><span class="pill pill-blue">Practice</span> <b>Question ' + (ses.i + 1) + '</b> / ' + ses.qs.length +
    (ses.marked[ses.i] ? ' <span class="pill pill-orange">marked</span>' : "") + '</div><div class="progress"><div style="width:' + pct + '%"></div></div></div>' +
    '<div class="card">' +
    '<p>' + qMeta(q) + '</p>' +
    '<div class="q-text">' + q.q + '</div>' +
    (needsTable(q) ? '<p class="muted">\uD83D\uDCCF This question may need the Z-table \u2014 use the Open tables button if needed.</p>' : "") +
    optsHTML(q, picked, showSol) +
    '<div id="hintBox"></div>' +
    (showSol ? explainHTML(q, picked) : (answered ? '<p class="muted" style="margin-top:14px">Answer recorded \u2014 solutions will be shown at the end.</p>' : "")) +
    '<div class="btn-row">' +
    (!answered ? '<button class="btn btn-sm" id="hintBtn">\uD83D\uDCA1 Show hint</button>' : "") +
    '<button class="btn btn-sm" id="formulaBtn">\u0192 Show formula</button>' +
    '<button class="btn btn-sm" id="tablesBtn">\uD83D\uDCCF Open tables</button>' +
    '<button class="btn btn-sm" id="markBtn">' + (ses.marked[ses.i] ? "Unmark" : "Mark for review") + '</button>' +
    '<button class="btn btn-sm" id="retryBtn">\uD83D\uDD01 Retry similar</button>' +
    '<button class="btn btn-sm" id="copyBtn">Copy question</button>' +
    (ses.i > 0 ? '<button class="btn btn-sm" id="prevBtn">\u2190 Previous</button>' : "") +
    '<button class="btn btn-primary" id="nextBtn">' + (ses.i === ses.qs.length - 1 ? "Finish practice \u2192" : "Next question \u2192") + '</button>' +
    '</div></div>';
  if (!answered) els(".opt").forEach(b => b.addEventListener("click", () => { ses.answers[ses.i] = parseInt(b.dataset.opt, 10); renderPractice(m); }));
  const hintBtn = el("#hintBtn");
  if (hintBtn) hintBtn.addEventListener("click", () => { el("#hintBox").innerHTML = '<div class="tip">\uD83D\uDCA1 <b>Hint:</b> ' + esc(q.steps[0]) + '</div>'; });
  el("#formulaBtn").addEventListener("click", () => { el("#hintBox").innerHTML = '<div class="formula-box">' + esc(q.form) + '</div>'; });
  el("#tablesBtn").addEventListener("click", openTablesModal);
  el("#markBtn").addEventListener("click", () => { ses.marked[ses.i] = !ses.marked[ses.i]; renderPractice(m); });
  el("#copyBtn").addEventListener("click", () => { copyQuestion(q); el("#copyBtn").textContent = "\u2713 Copied"; });
  el("#retryBtn").addEventListener("click", () => {
    let nq = null;
    if (q.tmpl && TEMPLATES[q.tmpl]) nq = generateFromTemplate(q.tmpl);
    else {
      const cands = SEEDS.filter(x => x.ch === q.ch && x.id !== q.id && ses.qs.indexOf(x) === -1);
      nq = cands.length ? pick(cands) : (TPL_BY_CH[q.ch] && TPL_BY_CH[q.ch].length ? generateFromTemplate(pick(TPL_BY_CH[q.ch])) : q);
    }
    ses.qs[ses.i] = nq; ses.answers[ses.i] = null; renderPractice(m);
  });
  const prevBtn = el("#prevBtn");
  if (prevBtn) prevBtn.addEventListener("click", () => { ses.i--; renderPractice(m); });
  el("#nextBtn").addEventListener("click", () => {
    if (ses.i === ses.qs.length - 1) { finishSession("Practice"); nav("practiceSummary"); }
    else { ses.i++; renderPractice(m); }
  });
}

function sessionStats() {
  const ses = state.session;
  let right = 0, wrong = 0, skipped = 0;
  const perCh = {};
  ses.qs.forEach((q, i) => {
    perCh[q.ch] = perCh[q.ch] || { ch: q.ch, right: 0, total: 0 };
    perCh[q.ch].total++;
    if (ses.answers[i] === null) skipped++;
    else if (ses.answers[i] === q.ans) { right++; perCh[q.ch].right++; }
    else wrong++;
  });
  return { right: right, wrong: wrong, skipped: skipped, perCh: Object.values(perCh), total: ses.qs.length, pct: Math.round(100 * right / ses.qs.length) };
}
function finishSession(modeLabel) {
  const st = sessionStats();
  state.session.finished = true;
  saveResult({ date: new Date().toLocaleDateString("en-GB"), mode: modeLabel, score: st.right, total: st.total, pct: st.pct, chapters: st.perCh });
}

function gradeFeedback(pct) {
  if (pct >= 90) return ["pill-green", "Excellent! You are exam-ready."];
  if (pct >= 75) return ["pill-green", "Very good! Keep polishing the details."];
  if (pct >= 60) return ["pill-orange", "Good \u2014 but revise your weak topics below."];
  return ["pill-red", "Needs focused revision \u2014 start with the Revision Sheet."];
}

// ---------- Results (shared by practice summary + exam review) ----------
function resultsHTML(title) {
  const ses = state.session, st = sessionStats();
  const g = gradeFeedback(st.pct);
  const weak = st.perCh.filter(c => c.right / c.total < 0.7);
  return '<h1>' + title + '</h1>' +
    '<div class="grid grid-4">' +
    '<div class="card"><div class="score-big">' + st.right + '/' + st.total + '</div><div class="muted">Final score</div></div>' +
    '<div class="card"><div class="score-big">' + st.pct + '%</div><div class="muted">Percentage</div></div>' +
    '<div class="card"><div class="stat-num"><span class="result-good">' + st.right + ' \u2713</span> <span class="result-bad">' + st.wrong + ' \u2717</span></div><div class="muted">Correct / wrong</div><div class="stat-num">' + st.skipped + '</div><div class="muted">Skipped</div></div>' +
    '<div class="card"><div style="margin-top:4px"><span class="pill ' + g[0] + '">' + g[1] + '</span></div><p class="muted" style="margin-top:10px">Grades: 90\u2013100 Excellent \u2022 75\u201389 Very good \u2022 60\u201374 Good \u2022 &lt;60 Needs revision</p></div>' +
    '</div>' +
    (weak.length ? '<h2>Weak chapters \u2014 revise these</h2><div class="grid grid-2">' + weak.map(c =>
      '<div class="card"><span class="pill pill-red">' + Math.round(100 * c.right / c.total) + '% correct</span><h3>' + CHAPTERS[c.ch].name + '</h3><p class="muted">Suggested: reread this chapter in the <b>Revision Sheet</b>, then generate a focused practice set on it.</p></div>').join("") + '</div>' : '<p class="muted" style="margin-top:16px">No weak chapters detected \u2014 great balance!</p>') +
    '<h2>Answer review</h2>' +
    '<div class="card answer-table"><table><tr><th>Q</th><th>Your answer</th><th>Correct</th><th>Topic</th><th>Result</th></tr>' +
    ses.qs.map((q, i) => {
      const a = ses.answers[i];
      const ok = a === q.ans;
      return '<tr><td>' + (i + 1) + '</td><td>' + (a === null ? '\u2014' : LETTERS[a]) + '</td><td>' + LETTERS[q.ans] + '</td><td style="text-align:left">' + esc(q.top) + '</td><td class="' + (ok ? 'result-good' : 'result-bad') + '">' + (a === null ? 'skipped' : ok ? '\u2713 correct' : '\u2717 wrong') + '</td></tr>';
    }).join("") + '</table></div>' +
    '<h2>Detailed review</h2>' +
    ses.qs.map((q, i) =>
      '<div class="card" style="margin-bottom:16px"><p><b>Question ' + (i + 1) + '</b></p><div class="q-text">' + q.q + '</div>' + optsHTML(q, ses.answers[i], true) + explainHTML(q, ses.answers[i]) + '</div>').join("") +
    '<div class="btn-row">' +
    '<button class="btn btn-primary" id="retryWrongBtn">\uD83D\uDD01 Retry wrong questions</button>' +
    '<button class="btn" id="newSetBtn">\u2728 New question set</button>' +
    '<button class="btn" id="printBtn">\uD83D\uDDA8 Print / Save as PDF</button>' +
    '</div>';
}
function bindResults() {
  el("#retryWrongBtn").addEventListener("click", () => {
    const ses = state.session;
    const wrongQs = ses.qs.filter((q, i) => ses.answers[i] !== q.ans);
    if (!wrongQs.length) { nav("generator"); return; }
    state.session = { qs: shuffle(wrongQs), i: 0, answers: new Array(wrongQs.length).fill(null), marked: new Array(wrongQs.length).fill(false), mode: "practice", finished: false, secondsLeft: 0 };
    state.settings.mode = "practice"; state.settings.solution = "each";
    nav("practice");
  });
  el("#newSetBtn").addEventListener("click", () => nav("generator"));
  el("#printBtn").addEventListener("click", () => window.print());
}
function renderPracticeSummary(m) { m.innerHTML = resultsHTML("Practice results"); bindResults(); }
function renderReview(m) { m.innerHTML = resultsHTML("Exam review"); bindResults(); }

// ---------- Exam ----------
function renderExam(m) {
  const ses = state.session;
  if (!ses) { nav("generator"); return; }
  const totalMin = Math.round(Math.max(300, 90 * 60 * ses.qs.length / 20) / 60);
  m.innerHTML =
    '<div class="exam-header"><div class="eh-left"><strong>Lebanese University \u2014 Faculty of Sciences</strong>' +
    '<span class="muted">S2250 \u2022 Probability &amp; Statistics \u2022 Final-style exam \u2022 ' + ses.qs.length + ' MCQs \u2022 Time: ' + totalMin + ' minutes \u2022 Calculators are allowed</span></div>' +
    '<div style="text-align:right"><div class="timer" id="timer">--:--</div><span class="muted">time left</span></div></div>' +
    '<div id="examQ"></div>' +
    '<div class="card" style="margin-top:16px"><b>Answer table</b> <span class="muted">(click a number to jump \u2022 blue = answered \u2022 orange = marked)</span>' +
    '<div class="palette" id="palette"></div>' +
    '<div class="btn-row">' +
    '<button class="btn btn-sm" id="tablesBtnEx">\uD83D\uDCCF Tables</button>' +
    '<button class="btn btn-sm" id="resetBtn">\u21BA Reset exam</button>' +
    '<button class="btn btn-danger" id="finishBtn">\uD83C\uDFC1 Finish Exam</button>' +
    '</div></div>';
  el("#tablesBtnEx").addEventListener("click", openTablesModal);
  el("#resetBtn").addEventListener("click", () => {
    if (confirm("Reset all answers and restart the timer?")) { startSession(); }
  });
  el("#finishBtn").addEventListener("click", () => {
    const unanswered = ses.answers.filter(a => a === null).length;
    if (unanswered === 0 || confirm(unanswered + " question(s) unanswered. Finish anyway?")) {
      clearInterval(state.timerId); state.timerId = null;
      finishSession("Exam"); nav("review");
    }
  });
  renderExamQuestion();
  renderPalette();
  updateTimerDisplay();
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    ses.secondsLeft--;
    if (ses.secondsLeft <= 0) {
      clearInterval(state.timerId); state.timerId = null;
      alert("Time is up! Your exam will be submitted.");
      finishSession("Exam"); nav("review"); return;
    }
    updateTimerDisplay();
  }, 1000);
}
function updateTimerDisplay() {
  const t = el("#timer");
  if (!t || !state.session) return;
  const s = Math.max(0, state.session.secondsLeft);
  const mm = String(Math.floor(s / 60)).padStart(2, "0"), ss = String(s % 60).padStart(2, "0");
  t.textContent = mm + ":" + ss;
  t.classList.toggle("low", s < 300);
}
function renderExamQuestion() {
  const ses = state.session;
  const q = ses.qs[ses.i];
  const showSolEach = state.settings.solution === "each" && ses.answers[ses.i] !== null;
  el("#examQ").innerHTML =
    '<div class="card">' +
    '<div class="q-head"><div><b>Question ' + (ses.i + 1) + '</b> / ' + ses.qs.length + (ses.marked[ses.i] ? ' <span class="pill pill-orange">marked</span>' : "") + '</div><div class="progress"><div style="width:' + Math.round(100 * ses.answers.filter(a => a !== null).length / ses.qs.length) + '%"></div></div></div>' +
    '<div class="q-text">' + q.q + '</div>' +
    (needsTable(q) ? '<p class="muted">\uD83D\uDCCF Z-table available \u2014 use the Tables button below.</p>' : "") +
    optsHTML(q, ses.answers[ses.i], showSolEach) +
    (showSolEach ? explainHTML(q, ses.answers[ses.i]) : "") +
    '<div class="btn-row">' +
    '<button class="btn btn-sm" id="qPrev"' + (ses.i === 0 ? " disabled" : "") + '>\u2190 Previous</button>' +
    '<button class="btn btn-sm" id="qMark">' + (ses.marked[ses.i] ? "Unmark" : "\uD83D\uDD16 Mark") + '</button>' +
    '<button class="btn btn-sm" id="qNext"' + (ses.i === ses.qs.length - 1 ? " disabled" : "") + '>Next \u2192</button>' +
    '</div></div>';
  if (!showSolEach) els("#examQ .opt").forEach(b => b.addEventListener("click", () => {
    ses.answers[ses.i] = parseInt(b.dataset.opt, 10);
    renderExamQuestion(); renderPalette();
  }));
  el("#qPrev").addEventListener("click", () => { if (ses.i > 0) { ses.i--; renderExamQuestion(); renderPalette(); } });
  el("#qNext").addEventListener("click", () => { if (ses.i < ses.qs.length - 1) { ses.i++; renderExamQuestion(); renderPalette(); } });
  el("#qMark").addEventListener("click", () => { ses.marked[ses.i] = !ses.marked[ses.i]; renderExamQuestion(); renderPalette(); });
}
function renderPalette() {
  const ses = state.session;
  el("#palette").innerHTML = ses.qs.map((q, i) => {
    const cls = [];
    if (ses.answers[i] !== null) cls.push("answered");
    if (ses.marked[i]) cls.push("marked");
    if (i === ses.i) cls.push("cur");
    const label = ses.answers[i] !== null ? (i + 1) + " " + LETTERS[ses.answers[i]] : String(i + 1);
    return '<button class="' + cls.join(" ") + '" data-jump="' + i + '" title="Question ' + (i + 1) + '">' + label + '</button>';
  }).join("");
  els("#palette [data-jump]").forEach(b => b.addEventListener("click", () => { ses.i = parseInt(b.dataset.jump, 10); renderExamQuestion(); renderPalette(); }));
}

// ---------- Revision Sheet ----------
const REVISION = [
  { name: "Chapter 1 \u2014 Probability Basics", body:
    '<h3>Core rules</h3><ul>' +
    '<li><b>Addition rule:</b> P(A\u222aB) = P(A) + P(B) \u2212 P(A\u2229B). Use for OR questions.</li>' +
    '<li><b>Complement rule:</b> P(A\u2032) = 1 \u2212 P(A). Use for at least one questions: P(at least one) = 1 \u2212 P(none).</li>' +
    '<li><b>Conditional probability:</b> P(A|B) = P(A\u2229B)/P(B). Divide by the probability of the GIVEN event.</li>' +
    '<li><b>Independence:</b> A and B independent \u21d4 P(A\u2229B) = P(A)P(B).</li>' +
    '<li><b>Bayes theorem:</b> P(A|D) = P(A)P(D|A) / \u03a3 P(A\u1d62)P(D|A\u1d62). Use to reverse a conditional.</li>' +
    '</ul><h3>Counting</h3><ul>' +
    '<li><b>Multiplication rule:</b> successive independent choices multiply (menus, outfits, codes).</li>' +
    '<li><b>Permutations</b> P(n,r) = n!/(n\u2212r)! \u2014 order matters (ranks, different prizes, seats).</li>' +
    '<li><b>Combinations</b> C(n,r) = n!/(r!(n\u2212r)!) \u2014 order does not matter (committees, hands of cards).</li>' +
    '<li><b>With replacement:</b> probabilities stay constant. <b>Without replacement:</b> counts shrink each draw.</li>' +
    '</ul><h3>Quick example</h3><p>2 defective fuses from 20 (5 defective), without replacement: (5/20)(4/19) = 1/19.</p>' +
    '<h3>Common traps</h3><ul>' +
    '<li>Confusing P(A|B) with P(B|A) \u2014 the classic Bayes trap.</li>' +
    '<li>Forgetting the complement for at least one questions.</li>' +
    '<li>Using permutations when combinations are needed (identical vs different roles).</li>' +
    '<li>Treating dependent events as independent (sampling without replacement!).</li>' +
    '</ul><div class="tip">\uD83C\uDFAF <b>Exam tip:</b> underline the keywords: without replacement, at least, given that, independent. They decide the whole method.</div>' },
  { name: "Chapter 2 \u2014 Random Variables", body:
    '<h3>Definitions</h3><ul>' +
    '<li><b>Discrete</b> r.v.: countable values, described by a PMF f(x) = P(X = x), with \u03a3f(x) = 1.</li>' +
    '<li><b>Continuous</b> r.v.: described by a density f(x) \u2265 0 with \u222bf(x)dx = 1; P(X = a) = 0.</li>' +
    '<li><b>CDF:</b> F(x) = P(X \u2264 x). Discrete: staircase (jumps = point probabilities). Continuous: F\u2032 = f.</li>' +
    '</ul><h3>Standard techniques</h3><ul>' +
    '<li><b>Find c:</b> set the total sum/integral equal to 1.</li>' +
    '<li><b>Probability from PDF:</b> integrate over the interval; split at breakpoints of piecewise densities.</li>' +
    '<li><b>Probability from CDF:</b> P(a &lt; X \u2264 b) = F(b) \u2212 F(a); jump at a = P(X = a).</li>' +
    '<li><b>Joint tables:</b> marginal = row/column sums; conditional = cell / marginal; independent \u21d4 every cell = product of its marginals.</li>' +
    '</ul><h3>Quick example</h3><p>f(x) = c(x\u00b2+4), x = 0..3: sum = 30c = 1 \u2192 c = 1/30.</p>' +
    '<h3>Common traps</h3><ul>' +
    '<li>Forgetting the total probability must equal 1.</li>' +
    '<li>For continuous X, P(X = a) = 0 \u2014 so P(X \u2264 a) = P(X &lt; a).</li>' +
    '<li>Mixing up PDF and CDF (never plug bounds into a PDF!).</li>' +
    '<li>Wrong integration bounds on piecewise densities.</li>' +
    '</ul><div class="tip">\uD83C\uDFAF <b>Exam tip:</b> sketch the density or CDF first \u2014 most bound errors disappear when you see the picture.</div>' },
  { name: "Chapter 3 \u2014 Mathematical Expectation", body:
    '<h3>Key formulas</h3><ul>' +
    '<li>E(X) = \u03a3x f(x) (discrete) or \u222bx f(x)dx (continuous).</li>' +
    '<li>E(aX + b) = aE(X) + b \u2014 constants pass through the mean.</li>' +
    '<li>V(X) = E(X\u00b2) \u2212 [E(X)]\u00b2 \u2014 the workhorse shortcut.</li>' +
    '<li>V(aX + b) = a\u00b2V(X) \u2014 the constant disappears, a is SQUARED.</li>' +
    '<li>cov(X,Y) = E(XY) \u2212 E(X)E(Y); \u03c1 = cov/(\u03c3X\u03c3Y) \u2208 [\u22121, 1].</li>' +
    '<li>V(aX + bY) = a\u00b2V(X) + b\u00b2V(Y) + 2ab\u00b7cov(X,Y); drop the cov term if independent.</li>' +
    '<li><b>Chebyshev:</b> P(|X \u2212 \u03bc| &lt; k\u03c3) \u2265 1 \u2212 1/k\u00b2 \u2014 works for ANY distribution.</li>' +
    '</ul><h3>Quick example</h3><p>Var(5X \u2212 2Y), X,Y independent, V(X)=0.2, V(Y)=0.5: 25(0.2) + 4(0.5) = 7.</p>' +
    '<h3>Common traps</h3><ul>' +
    '<li>V(aX + b) = a\u00b2V(X), NOT aV(X) + b.</li>' +
    '<li>E(X\u00b2) \u2260 [E(X)]\u00b2 \u2014 their difference IS the variance.</li>' +
    '<li>Correlation outside [\u22121, 1] is impossible \u2014 eliminate such options instantly.</li>' +
    '<li>Variances of independent variables ADD even with a minus sign in the combination.</li>' +
    '</ul><div class="tip">\uD83C\uDFAF <b>Exam tip:</b> if the distribution is unknown and the question says at least, think Chebyshev.</div>' },
  { name: "Chapter 4 \u2014 Discrete Distributions", body:
    '<h3>How to identify the distribution</h3><ul>' +
    '<li><b>Bernoulli:</b> ONE trial, success/failure.</li>' +
    '<li><b>Binomial:</b> fixed n independent trials, constant p, count successes.</li>' +
    '<li><b>Geometric:</b> trial number of the FIRST success.</li>' +
    '<li><b>Negative binomial:</b> trial number of the r-th success.</li>' +
    '<li><b>Hypergeometric:</b> sampling WITHOUT replacement from a small lot.</li>' +
    '<li><b>Poisson:</b> counts of events over time/area with rate \u03bb (calls, emails, typos).</li>' +
    '<li><b>Multinomial:</b> more than two categories, fixed n.</li>' +
    '</ul><h3>Quick examples</h3><ul>' +
    '<li>Third head on 7th flip (fair coin): C(6,2)/2\u2077 = 15/128 (negative binomial).</li>' +
    '<li>Emails: 3/hour \u2192 in 2 hours \u03bb = 6; P(X &gt; 2) = 1 \u2212 25e\u207b\u2076 \u2248 0.94.</li>' +
    '</ul><h3>Common traps</h3><ul>' +
    '<li>Binomial vs hypergeometric: replacement vs no replacement.</li>' +
    '<li>Geometric vs negative binomial: first success vs r-th success.</li>' +
    '<li>Poisson: forgetting \u03bb = rate \u00d7 interval length.</li>' +
    '<li>at most k includes k; fewer than k excludes it. Read twice!</li>' +
    '</ul><div class="tip">\uD83C\uDFAF <b>Exam tip:</b> before computing anything, write X ~ ...(parameters). Naming the distribution is half the marks.</div>' },
  { name: "Chapter 5 \u2014 Continuous Distributions", body:
    '<h3>The four models</h3><ul>' +
    '<li><b>Uniform U(a,b):</b> probabilities = interval lengths / (b \u2212 a).</li>' +
    '<li><b>Exponential:</b> waiting times; F(x) = 1 \u2212 e^(\u2212\u03bbx), \u03bb = 1/mean, memoryless.</li>' +
    '<li><b>Gamma(\u03b1, \u03b2):</b> generalizes exponential; use the given \u03b1, \u03b2 and integrate (or use provided tables).</li>' +
    '<li><b>Normal N(\u03bc, \u03c3\u00b2):</b> standardize with z = (x \u2212 \u03bc)/\u03c3 and use the \u03a6 table.</li>' +
    '</ul><h3>Normal recipes</h3><ul>' +
    '<li>P(X &gt; x) = 1 \u2212 \u03a6(z); \u03a6(\u2212z) = 1 \u2212 \u03a6(z); P(a&lt;X&lt;b) = \u03a6(z_b) \u2212 \u03a6(z_a).</li>' +
    '<li>Find k from a probability: convert to a LEFT area, search the table body, un-standardize: k = \u03bc + z\u03c3.</li>' +
    '<li>Sums of independent normals: means add, VARIANCES add.</li>' +
    '<li>Normal approx. to binomial: \u03bc = np, \u03c3\u00b2 = npq, apply continuity correction \u00b10.5.</li>' +
    '</ul><h3>Quick example</h3><p>Soft drinks N(200, 15\u00b2): P(X &gt; 224) \u2192 z = 1.6 \u2192 1 \u2212 0.9452 = 0.0548.</p>' +
    '<h3>Common traps</h3><ul>' +
    '<li>Forgetting to standardize before using the table.</li>' +
    '<li>Wrong tail: sketch the curve and shade the wanted region.</li>' +
    '<li>Forgetting negative-z symmetry: \u03a6(\u22121.39) = 1 \u2212 \u03a6(1.39) = 0.0823.</li>' +
    '<li>Skipping the continuity correction, or applying it in the wrong direction.</li>' +
    '<li>Confusing \u03c3 and \u03c3\u00b2 \u2014 check what the question gives AND what it asks.</li>' +
    '</ul><div class="tip">\uD83C\uDFAF <b>Exam tip:</b> every normal answer should come from: standardize \u2192 sketch \u2192 table \u2192 (maybe) complement. Do the four steps in order.</div>' }
];
function renderRevision(m) {
  m.innerHTML = '<h1>Revision Sheet</h1>' +
    '<p class="muted">Student-friendly summaries of every chapter: definitions, formulas, when to use them, common mistakes and exam tips.</p>' +
    '<div class="btn-row" style="margin-bottom:8px"><button class="btn" id="printRev">\uD83D\uDDA8 Print revision sheet</button><button class="btn btn-ghost" id="openAll">Expand all</button></div>' +
    '<div class="rev">' + REVISION.map((c, i) => '<details' + (i === 0 ? " open" : "") + '><summary>' + c.name + '</summary><div class="rev-body">' + c.body + '</div></details>').join("") + '</div>';
  el("#printRev").addEventListener("click", () => { els(".rev details").forEach(d => d.open = true); window.print(); });
  el("#openAll").addEventListener("click", () => els(".rev details").forEach(d => d.open = true));
}

// ---------- Formula & Tables ----------
function zTableHTML() {
  let h = '<div class="ztable-wrap"><table class="ztable"><tr><th>z</th>';
  for (let c = 0; c < 10; c++) h += '<th>0.0' + c + '</th>';
  h += '</tr>';
  for (let r = 0; r <= 30; r++) {
    const z0 = r / 10;
    h += '<tr><td>' + z0.toFixed(1) + '</td>';
    for (let c = 0; c < 10; c++) h += '<td>' + phi(z0 + c / 100).toFixed(4) + '</td>';
    h += '</tr>';
  }
  return h + '</table></div>';
}
function zLookupHTML(idSuffix) {
  return '<div class="card" style="margin:12px 0"><b>Z-value lookup</b>' +
    '<div class="btn-row" style="margin-top:8px">' +
    '<input type="text" id="zIn' + idSuffix + '" placeholder="Enter z value, e.g. 1.96" style="width:220px" aria-label="Enter z value">' +
    '<button class="btn btn-primary btn-sm" id="zGo' + idSuffix + '">Look up \u03a6(z)</button></div>' +
    '<div class="zresult" id="zOut' + idSuffix + '" aria-live="polite"></div></div>';
}
function bindZLookup(idSuffix) {
  const run = () => {
    const raw = el('#zIn' + idSuffix).value.trim().replace(',', '.').replace('\u2212', '-');
    const z = parseFloat(raw);
    const out = el('#zOut' + idSuffix);
    if (isNaN(z)) { out.innerHTML = '<span class="muted">Please enter a number, e.g. 1.96 or -1.39.</span>'; return; }
    const p = phi(z);
    out.innerHTML = '<b>\u03a6(' + fmt(z, 2) + ') \u2248 ' + p.toFixed(4) + '</b>' +
      '<div class="muted">P(Z &gt; ' + fmt(z, 2) + ') = 1 \u2212 \u03a6(z) \u2248 ' + (1 - p).toFixed(4) +
      (z < 0 ? ' \u2022 used symmetry: \u03a6(\u2212z) = 1 \u2212 \u03a6(z)' : '') + '</div>';
  };
  el('#zGo' + idSuffix).addEventListener('click', run);
  el('#zIn' + idSuffix).addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
}
function normCalcHTML() {
  return '<div class="card" style="margin:12px 0"><b>Mini normal calculator</b>' +
    '<p class="muted">Enter \u03bc, \u03c3 and x to get z = (x \u2212 \u03bc)/\u03c3 and the tail probabilities.</p>' +
    '<div class="btn-row">' +
    '<input type="number" id="ncMu" placeholder="mean \u03bc" aria-label="mean">' +
    '<input type="number" id="ncSd" placeholder="sd \u03c3" aria-label="standard deviation">' +
    '<input type="number" id="ncX" placeholder="x" aria-label="x value">' +
    '<button class="btn btn-primary btn-sm" id="ncGo">Compute</button></div>' +
    '<div class="zresult" id="ncOut" aria-live="polite"></div></div>';
}
function bindNormCalc() {
  el('#ncGo').addEventListener('click', () => {
    const mu = parseFloat(el('#ncMu').value), sd = parseFloat(el('#ncSd').value), x = parseFloat(el('#ncX').value);
    const out = el('#ncOut');
    if (isNaN(mu) || isNaN(sd) || isNaN(x) || sd <= 0) { out.innerHTML = '<span class="muted">Fill in \u03bc, \u03c3 (&gt; 0) and x.</span>'; return; }
    const z = (x - mu) / sd, p = phi(z);
    out.innerHTML = '<b>z = (' + fmt(x) + ' \u2212 ' + fmt(mu) + ')/' + fmt(sd) + ' = ' + fmt(z, 2) + '</b>' +
      '<div>Left tail: P(X \u2264 ' + fmt(x) + ') = \u03a6(z) \u2248 <b>' + p.toFixed(4) + '</b></div>' +
      '<div>Right tail: P(X &gt; ' + fmt(x) + ') = 1 \u2212 \u03a6(z) \u2248 <b>' + (1 - p).toFixed(4) + '</b></div>' +
      '<div class="muted">For a between probability P(a &lt; X &lt; b), compute \u03a6(z_b) \u2212 \u03a6(z_a).</div>';
  });
}
function continuityHTML() {
  return '<table><tr><th>Binomial statement</th><th>Normal approximation</th></tr>' +
    '<tr><td>P(X \u2264 k)</td><td>P(Y &lt; k + 0.5)</td></tr>' +
    '<tr><td>P(X &lt; k)</td><td>P(Y &lt; k \u2212 0.5)</td></tr>' +
    '<tr><td>P(X \u2265 k)</td><td>P(Y &gt; k \u2212 0.5)</td></tr>' +
    '<tr><td>P(X &gt; k)</td><td>P(Y &gt; k + 0.5)</td></tr>' +
    '<tr><td>P(a \u2264 X \u2264 b)</td><td>P(a \u2212 0.5 &lt; Y &lt; b + 0.5)</td></tr></table>';
}
function distTableHTML() {
  const rows = [
    ['Bernoulli', 'P(X=x) = p\u02e3(1\u2212p)\u00b9\u207b\u02e3, x = 0,1', 'p', 'p(1\u2212p)'],
    ['Binomial B(n,p)', 'P(X=k) = C(n,k)p\u1d4f(1\u2212p)\u207f\u207b\u1d4f', 'np', 'np(1\u2212p)'],
    ['Geometric (first success)', 'P(X=k) = (1\u2212p)\u1d4f\u207b\u00b9p', '1/p', '(1\u2212p)/p\u00b2'],
    ['Negative binomial (r-th success)', 'P(X=k) = C(k\u22121,r\u22121)p\u02b3(1\u2212p)\u1d4f\u207b\u02b3', 'r/p', 'r(1\u2212p)/p\u00b2'],
    ['Hypergeometric', 'P(X=k) = C(K,k)C(N\u2212K,n\u2212k)/C(N,n)', 'nK/N', '\u2014 (see course)'],
    ['Poisson(\u03bb)', 'P(X=k) = e\u207b\u1d67\u03bb\u1d4f/k!', '\u03bb', '\u03bb'],
    ['Uniform U(a,b)', 'f(x) = 1/(b\u2212a); P(c&lt;X&lt;d) = (d\u2212c)/(b\u2212a)', '(a+b)/2', '(b\u2212a)\u00b2/12'],
    ['Exponential(\u03bb)', 'f(x) = \u03bbe\u207b\u1d67\u02e3; F(x) = 1 \u2212 e\u207b\u1d67\u02e3', '1/\u03bb', '1/\u03bb\u00b2'],
    ['Normal N(\u03bc,\u03c3\u00b2)', 'Z = (X \u2212 \u03bc)/\u03c3, then use \u03a6 table', '\u03bc', '\u03c3\u00b2']
  ];
  return '<table><tr><th>Distribution</th><th>Formula</th><th>E(X)</th><th>V(X)</th></tr>' +
    rows.map(r => '<tr><td style="text-align:left"><b>' + r[0] + '</b></td><td style="text-align:left">' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('') + '</table>' +
    '<div class="tip" style="margin-top:10px"><b>Gamma(\u03b1, \u03b2):</b> use the \u03b1 and \u03b2 given in the question; E(X) = \u03b1\u03b2, V(X) = \u03b1\u03b2\u00b2. Probabilities are found by integration (or a provided table) \u2014 the exponential is the special case \u03b1 = 1.</div>';
}
function renderFormulas(m) {
  m.innerHTML = '<h1>Formula &amp; Tables</h1>' +
    '<p class="muted">Everything you are allowed to look at during an exam: the \u03a6(z) table, key rules and distribution formulas.</p>' +
    '<h2>A. Standard Normal Z Table \u2014 \u03a6(z) = P(Z \u2264 z)</h2>' +
    '<div class="card">' +
    '<div class="grid grid-2" style="margin-bottom:10px">' +
    '<div class="formula-box">P(Z &gt; z) = 1 \u2212 \u03a6(z) &nbsp;\u2022&nbsp; \u03a6(\u2212z) = 1 \u2212 \u03a6(z)</div>' +
    '<div class="formula-box">P(a &lt; Z &lt; b) = \u03a6(b) \u2212 \u03a6(a)</div></div>' +
    zLookupHTML('P') + zTableHTML() + '</div>' +
    '<h2>B. Mini Normal Calculator</h2>' + normCalcHTML() +
    '<h2>C. Continuity Correction Reminder</h2><div class="card">' + continuityHTML() +
    '<p class="muted">Use when approximating a binomial X by a normal Y with \u03bc = np and \u03c3\u00b2 = np(1\u2212p).</p></div>' +
    '<h2>D. Distribution Formula Table</h2><div class="card">' + distTableHTML() + '</div>';
  bindZLookup('P');
  bindNormCalc();
}

// ---------- Tables modal (available during practice & exam; no answers revealed) ----------
function openTablesModal() {
  el('#modalBody').innerHTML =
    '<p class="muted">Reference only \u2014 no solutions are shown here.</p>' +
    zLookupHTML('M') +
    '<div class="grid grid-2">' +
    '<div class="formula-box">P(Z &gt; z) = 1 \u2212 \u03a6(z)<br>\u03a6(\u2212z) = 1 \u2212 \u03a6(z)<br>P(a &lt; Z &lt; b) = \u03a6(b) \u2212 \u03a6(a)</div>' +
    '<div class="formula-box">z = (x \u2212 \u03bc)/\u03c3<br>Binomial\u2192Normal: \u03bc = np, \u03c3\u00b2 = npq<br>Continuity: \u00b10.5</div></div>' +
    '<h3>Continuity correction</h3>' + continuityHTML() +
    '<h3>Distribution formulas</h3>' + distTableHTML() +
    '<h3>Z table</h3>' + zTableHTML();
  el('#modal').classList.remove('hidden');
  bindZLookup('M');
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(store.get('s2250_theme', 'light'));
  el('#darkToggle').addEventListener('click', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
  els('.nav-btn[data-nav], .brand').forEach(b => b.addEventListener('click', () => nav(b.dataset.nav)));
  el('#modalClose').addEventListener('click', () => el('#modal').classList.add('hidden'));
  el('#modal').addEventListener('click', e => { if (e.target === el('#modal')) el('#modal').classList.add('hidden'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') el('#modal').classList.add('hidden'); });
  nav('home');
});
