/* FDE Path Academy - AI Classroom
   Four agents teach one lesson and remember your mistakes:
     recall -> teacher -> (quiz master || classmate) -> teacher answers doubts -> YOUR QUIZ (pause) -> tracker
   Based on "Build a Multi-Agent AI Classroom That Remembers Your Mistakes" (LangGraph + Gemini),
   rebuilt for the browser:
     - the LangGraph graph      -> the stage list in run() below
     - the parallel fan-out     -> Promise.all on the quiz master and the classmate
     - interrupt() + checkpoint -> the lesson state is saved in progress (P.classroom.cur), so a reload resumes the quiz
     - SQLite memory            -> P.classroom.mistakes, which syncs to Supabase with the rest of your progress
     - Gemini only              -> whatever AI the site already uses (Supabase "mentor" function: Gemini, OpenAI, Claude or HF)
   app.js mounts this with FDECLASS.render(mainElement, api). */
window.FDECLASS = (() => {
  const QUIZ_SIZE = 3, DOUBT_COUNT = 2, WEAK_SHOWN = 3, KEEP = 80;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LETTERS = "ABCD";
  let A = null, root = null, runId = 0, running = false;

  /* ---------- memory (the tracker's notebook) ---------- */
  const store = () => { const P = A.P(); P.classroom = P.classroom || { mistakes: [], lessons: 0 }; P.classroom.mistakes = P.classroom.mistakes || []; return P.classroom; };
  const openMistakes = () => store().mistakes.filter(m => !m.fixed);
  const weakSpots = () => openMistakes().slice(-WEAK_SHOWN).reverse();          // newest first, like ORDER BY id DESC LIMIT 3
  const weakText = w => w.length ? w.map(x => `- [${x.topic} / ${x.concept}] ${x.note}`).join("\n") : "No past mistakes on record.";
  const sameConcept = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

  /* ---------- the AI calls ---------- */
  const LEARNER = "The learner is training to become a Forward Deployed AI Engineer. They work in logistics and SAP finance support in India (CargoWise, SAP FICO, Excel reports, APIs).";
  const lang = st => st.tanglish ? "Write in Tanglish (Tamil words in English letters mixed with English; keep technical terms in English)." : "Write in simple, clear English.";
  const TEACHER_ROLE = st => `You are a patient senior Forward Deployed AI Engineer teaching one short lesson. ${LEARNER}
Explain in at most 180 words with ONE real workplace example from logistics, freight, SAP finance or customer support.
Short paragraphs. Use \`backticks\` for code names. No headings. ${lang(st)}
When you explain a topic, end with the one rule or pattern to remember.`;
  const QUIZ_ROLE = `You write multiple-choice questions for a Forward Deployed AI Engineer learner. ${LEARNER}
Each question has exactly 4 options and one correct answer. Test understanding, not memory: use small realistic workplace
situations and wrong options that match real beginner mistakes. Each question tests a different idea.
Tag each question with the 2-4 word concept it tests.`;
  const CLASSMATE_ROLE = `You are a curious fellow learner sitting in this lesson. Ask the doubts a quiet learner has but does not say out loud:
the "but what if...", the "why not just...", the edge case the explanation skipped. One sentence each, in a learner's voice.
Never ask something the explanation already answered.`;
  const TRACKER_ROLE = `You are the tracker in an FDE learning classroom. For each wrong quiz answer, write one note of at most 30 words:
what the learner probably believed when they picked that option, and the one idea that fixes it. Speak to the learner as "you". Plain text only.`;

  async function ai() { const s = await A.getAI(); if (!s) throw { code: "none" }; return s; }
  async function askText(prompt, onText) { return (await ai()).text([{ role: "user", content: prompt }], onText); }
  async function askJson(prompt) { const r = await (await ai()).json(prompt); return typeof r === "string" ? JSON.parse(r) : r; }

  function ground(st) {                                   // "ground the teacher in the textbook": your own lesson content
    const L = st.lessonId && A.lessonData(st.lessonId); if (!L) return "";
    const arr = a => Array.isArray(a) ? a : [];
    const parts = [L.why, ...arr(L.objectives).map(o => "- " + o), ...arr(L.concepts).map(c => `${c.title || ""}: ${c.body || ""}`), ...arr(L.keyInsights).map(k => "- " + (k.t || k.text || k))];
    const text = parts.filter(Boolean).join("\n").replace(/\s+\n/g, "\n");
    return text ? `\n\nCourse notes for this lesson (stay consistent with them; do not contradict them):\n${text.slice(0, 2600)}` : "";
  }

  async function teach(st, onText) {
    const w = st.weak;
    let p = `${TEACHER_ROLE(st)}\n\nToday's topic: ${st.topic}${ground(st)}\n\nThe learner's past mistakes:\n${weakText(w)}`;
    if (w.length) p += "\n\nOpen with two sentences that fix the most relevant past mistake and connect it to today's topic. Then teach the topic.";
    return askText(p, onText);
  }

  function shuffle(q) {                                    // models love answer B; shuffle so the letter carries no hint
    const order = [0, 1, 2, 3].sort(() => Math.random() - .5);
    const correct = LETTERS.indexOf(q.answer);
    return { ...q, options: order.map(i => q.options[i]), answer: LETTERS[order.indexOf(correct)] };
  }
  async function makeQuiz(st) {
    let p = `${QUIZ_ROLE}\n\nTopic: ${st.topic}\n\nWhat the teacher just said:\n${st.explanation}\n\nThe learner's past mistakes:\n${weakText(st.weak)}\n\n` +
      `Write ${QUIZ_SIZE} questions. Options are plain text without letters.`;
    if (st.weak.length) p += ` Question 1 must retest the most relevant past mistake; set its "retests" to that mistake's concept, copied exactly. For other questions "retests" is "".`;
    p += `\n\nReply with JSON only, in this exact shape:\n{"questions":[{"question":"...","options":["...","...","...","..."],"answer":"A","concept":"2-4 words","retests":""}]}`;
    const r = await askJson(p);
    const qs = (r && Array.isArray(r.questions) ? r.questions : []).filter(q =>
      q && typeof q.question === "string" && Array.isArray(q.options) && q.options.length === 4 && LETTERS.includes(String(q.answer).trim().toUpperCase()));
    if (!qs.length) throw new Error("The quiz master returned no usable questions");
    return qs.slice(0, QUIZ_SIZE).map(q => shuffle({ question: q.question, options: q.options.map(String), answer: String(q.answer).trim().toUpperCase(), concept: String(q.concept || "general"), retests: String(q.retests || "") }));
  }
  async function askDoubts(st) {
    const p = `${CLASSMATE_ROLE}\n\nTopic: ${st.topic}\n\nWhat the teacher said:\n${st.explanation}\n\nAsk ${DOUBT_COUNT} doubts. ${st.tanglish ? "You may use Tanglish." : ""}\n\nReply with JSON only: {"doubts":["...","..."]}`;
    const r = await askJson(p);
    const d = (r && Array.isArray(r.doubts) ? r.doubts : []).map(String).filter(Boolean).slice(0, DOUBT_COUNT);
    if (!d.length) throw new Error("The classmate had no doubts");
    return d;
  }
  async function answerDoubts(st, onText) {
    const numbered = st.doubts.map((d, i) => `${i + 1}. ${d}`).join("\n");
    const p = `${TEACHER_ROLE(st)}\n\nTopic: ${st.topic}\n\nYou explained:\n${st.explanation}\n\nA classmate asked:\n${numbered}\n\n` +
      "Answer each doubt in at most 50 words, numbered to match. If a doubt rests on a wrong idea, say plainly that the idea is wrong and why. " +
      "If it is a fair question, just answer it. Do not end with the rule again.";
    return askText(p, onText);
  }

  /* ---------- the tracker ---------- */
  const grade = (quiz, picks) => quiz.map((q, i) => ({ ...q, picked: picks[i], right: picks[i] === q.answer }));   // plain code, no AI
  const optText = (q, l) => `${l}) ${q.options[LETTERS.indexOf(l)]}`;
  async function explainMistakes(wrong) {
    const lines = wrong.map((q, n) => `${n + 1}. Q: ${q.question}\n   Picked: ${optText(q, q.picked)}\n   Correct: ${optText(q, q.answer)}`).join("\n");
    const r = await askJson(`${TRACKER_ROLE}\n\n${lines}\n\nReply with JSON only, exactly ${wrong.length} notes in order: {"notes":["..."]}`);
    const notes = (r && Array.isArray(r.notes) ? r.notes : []).map(String);
    return wrong.map((q, i) => notes[i] || `You picked "${q.options[LETTERS.indexOf(q.picked)]}". The right answer is "${q.options[LETTERS.indexOf(q.answer)]}".`);
  }
  async function track(st) {
    const results = grade(st.quiz, st.picks), wrong = results.filter(r => !r.right);
    const notes = wrong.length ? await explainMistakes(wrong) : [];
    wrong.forEach((r, i) => r.note = notes[i]);
    const mem = store(), now = new Date().toISOString().slice(0, 16).replace("T", " "), fixed = [];
    for (const r of results.filter(r => r.right)) {                       // retire mistakes you have now got right
      for (const m of mem.mistakes) if (!m.fixed && (sameConcept(m.concept, r.retests) || sameConcept(m.concept, r.concept))) { m.fixed = now; fixed.push(m.concept); }
    }
    for (const r of wrong) mem.mistakes.push({ topic: st.topic, lessonId: st.lessonId || "", concept: r.concept, question: r.question,
      picked: r.options[LETTERS.indexOf(r.picked)], correct: r.options[LETTERS.indexOf(r.answer)], note: r.note, ts: now, fixed: "" });
    mem.mistakes = mem.mistakes.slice(-KEEP);
    mem.lessons = (mem.lessons || 0) + 1;
    return { results, fixed: [...new Set(fixed)] };
  }

  /* ---------- the graph: run whichever stages are still missing ---------- */
  const STAGES = [["recall", "Recall"], ["teach", "Teacher"], ["parallel", "Quiz master + Classmate"], ["doubts", "Doubts answered"], ["quiz", "Your quiz"], ["track", "Tracker"]];
  const stageOf = st => st.done ? 6 : st.results ? 5 : st.doubtAnswers ? 4 : (st.quiz && st.doubts) ? 3 : st.explanation ? 2 : st.weak ? 1 : 0;
  const saveState = st => { store().cur = st; A.save(); };
  const live = () => root && document.body.contains(root);

  async function run(st) {
    const me = ++runId; running = true; st.error = ""; st.busy = true; draw(st);
    const step = async (fn) => { await fn(); if (me !== runId) throw { code: "stale" }; saveState(st); draw(st); };
    try {
      if (!st.weak) await step(async () => { st.weak = weakSpots(); });
      if (!st.explanation) await step(async () => { st.explanation = await teach(st, ({ text }) => { st.streaming = text; if (live()) paintStream("teach", text); }); st.streaming = ""; });
      if (!st.quiz || !st.doubts) await step(async () => {                 // fan-out: both read the explanation, neither reads the other
        const t0 = performance.now(), time = async (f) => { const s = performance.now(); const v = await f(); return [v, (performance.now() - s) / 1000]; };
        const [[quiz, qs], [doubts, cs]] = await Promise.all([st.quiz ? [st.quiz, st.timing?.quiz || 0] : time(() => makeQuiz(st)), st.doubts ? [st.doubts, st.timing?.classmate || 0] : time(() => askDoubts(st))]);
        Object.assign(st, { quiz, doubts, timing: { quiz: qs, classmate: cs, wall: (performance.now() - t0) / 1000 }, picks: quiz.map(() => "") });
      });
      if (!st.doubtAnswers) await step(async () => { st.doubtAnswers = await answerDoubts(st, ({ text }) => { if (live()) paintStream("doubts", text); }); });
      st.busy = false; running = false; saveState(st); draw(st);           // interrupt: the graph pauses here until you submit
    } catch (e) {
      if (e && e.code === "stale") return;
      running = false; st.busy = false; st.error = A.aiErr(e); saveState(st); draw(st);
    }
  }
  async function submit(st) {
    if (st.picks.some(p => !p)) { A.toast("Answer every question first"); return; }
    const me = ++runId; running = true; st.busy = true; st.error = ""; draw(st);
    try {
      const { results, fixed } = await track(st);
      if (me !== runId) return;
      running = false; Object.assign(st, { results, fixed, done: true, busy: false });
      const right = results.filter(r => r.right).length;
      A.markDay(); saveState(st); A.addXP(10 + 5 * right, "classroom"); A.header(); draw(st);
    } catch (e) { running = false; st.busy = false; st.error = A.aiErr(e); saveState(st); draw(st); }
  }

  /* ---------- drawing ---------- */
  const AV = { teacher: ["T", "Teacher"], quiz: ["Q", "Quiz master"], classmate: ["C", "Classmate"], tracker: ["Tr", "Tracker"], you: ["You", "You"] };
  const who = k => `<span class="cr-av cr-${k}">${AV[k][0]}</span><b>${AV[k][1]}</b>`;
  const card = (k, inner, cls = "") => `<div class="cr-card cr-in ${cls}"><div class="cr-who">${who(k)}</div>${inner}</div>`;
  const thinking = t => `<div class="cr-think"><span></span><span></span><span></span>${esc(t)}</div>`;

  function pipeline(st) {
    const at = stageOf(st);
    return `<ol class="cr-pipe">${STAGES.map(([, t], i) => `<li class="${i < at ? "done" : i === at ? "on" : ""}${i === 2 ? " par" : ""}"><span>${i + 1}</span>${esc(t)}</li>`).join("")}</ol>`;
  }
  function picker(st) {
    const opts = A.COURSE.map((m, mi) => `<optgroup label="${mi + 1}. ${esc(m.t)}">${A.LESSONS.filter(x => x.m === mi).map(x => `<option value="${x.id}" ${x.id === (st.lessonId || A.defaultId()) ? "selected" : ""}>${x.id} ${esc(x.t)}</option>`).join("")}</optgroup>`).join("");
    return `<div class="cr-card cr-pick"><label class="cr-lbl" for="cr-lesson">Pick a lesson</label><select id="cr-lesson">${opts}</select>
      <label class="cr-lbl" for="cr-topic">Or type any topic</label><input id="cr-topic" placeholder="e.g. Idempotent webhooks for CargoWise events" value="">
      <label class="cr-tg"><input type="checkbox" id="cr-tanglish" ${st.tanglish ? "checked" : ""}> Teach in Tanglish</label>
      <div class="cr-acts"><button class="pri" data-act="crstart">Start the class</button></div>
      <p class="cr-small">One class is 4 or 5 AI calls. The teacher and quiz master look at your ${WEAK_SHOWN} newest open mistakes first.</p></div>`;
  }
  function notebook() {
    const m = store().mistakes, open = m.filter(x => !x.fixed).reverse(), fixed = m.filter(x => x.fixed).reverse().slice(0, 8);
    if (!m.length) return `<div class="cr-card cr-note"><div class="cr-who">${who("tracker")}</div><p class="cr-small" style="margin:0">Nothing in my notebook yet. Get a question wrong and I'll remember why, so the next class starts there.</p></div>`;
    return `<div class="cr-card cr-note"><div class="cr-who">${who("tracker")}<span class="pill">${open.length} open</span><span class="pill ok">${m.length - open.length} fixed</span></div>
      ${open.map(x => `<div class="cr-mis"><div class="cr-tag">${esc(x.topic)} &middot; ${esc(x.concept)}</div><p>${esc(x.note)}</p></div>`).join("") || `<p class="cr-small">No open mistakes. Nice.</p>`}
      ${fixed.length ? `<details><summary>Fixed recently</summary>${fixed.map(x => `<div class="cr-mis fixed"><div class="cr-tag">${esc(x.concept)} &middot; fixed ${esc(x.fixed)}</div></div>`).join("")}</details>` : ""}
      <div class="cr-acts"><button data-act="crforget">Forget all</button></div></div>`;
  }
  function quizHTML(st) {
    const done = !!st.results;
    return st.quiz.map((q, i) => {
      const r = done ? st.results[i] : null;
      return `<div class="cr-q"><p class="cr-qt"><span class="cr-qn">Q${i + 1}</span>${esc(q.question)}</p><div class="cr-opts">${q.options.map((o, j) => {
        const L = LETTERS[j], picked = st.picks[i] === L;
        const cls = done ? (L === q.answer ? "right" : picked ? "wrong" : "") : picked ? "sel" : "";
        return `<button class="cr-opt ${cls}" data-act="crpick" data-q="${i}" data-l="${L}" ${done || st.busy ? "disabled" : ""}><b>${L}</b>${esc(o)}</button>`;
      }).join("")}</div>${r && !r.right ? `<div class="cr-fb"><b>Tracker:</b> ${esc(r.note)}</div>` : ""}<div class="cr-concept">${esc(q.concept)}${q.retests ? ` &middot; retest` : ""}</div></div>`;
    }).join("");
  }

  function draw(st) {
    if (!live()) return;
    const at = stageOf(st), main = [];
    const head = `<p class="crumb"><a href="#home">Home</a> / AI Classroom</p><h1>AI Classroom</h1>
      <p class="lead">A teacher, a quiz master, a curious classmate and a tracker that remembers <em>why</em> you got things wrong. The next class starts from your mistakes.</p>`;
    if (!st || !st.topic) { root.innerHTML = wrap(head + `<div class="cr-grid"><div>${picker(st || { lessonId: A.defaultId(), tanglish: false })}</div><div class="cr-side">${notebook()}</div></div>`); return; }

    main.push(`<div class="cr-topic"><span class="pill acc">${st.lessonId ? "Lesson " + esc(st.lessonId) : "Custom topic"}</span><h2>${esc(st.topic)}</h2></div>`, pipeline(st));
    if (st.weak && st.weak.length) main.push(card("tracker", `<p class="cr-small" style="margin:0 0 6px">From past classes:</p>${st.weak.map(w => `<div class="cr-mis"><div class="cr-tag">${esc(w.concept)}</div><p>${esc(w.note)}</p></div>`).join("")}`));
    if (at >= 1) main.push(card("teacher", st.explanation ? `<div class="cr-body">${A.md(st.explanation)}</div>` : `<div class="cr-body" data-stream="teach">${st.busy ? thinking("Preparing the explanation") : ""}</div>`));
    if (at >= 2) {
      if (st.doubts) main.push(card("classmate", `<ol class="cr-doubts">${st.doubts.map(d => `<li>${esc(d)}</li>`).join("")}</ol>`));
      else if (st.busy) main.push(`<div class="cr-par"><div class="cr-card"><div class="cr-who">${who("quiz")}</div>${thinking("Writing " + QUIZ_SIZE + " questions")}</div><div class="cr-card"><div class="cr-who">${who("classmate")}</div>${thinking("Thinking of doubts")}</div></div>`);
      if (st.timing && st.timing.wall) main.push(`<div class="cr-timing"><span>Ran together</span> quiz master ${st.timing.quiz.toFixed(1)}s + classmate ${st.timing.classmate.toFixed(1)}s finished in <b>${st.timing.wall.toFixed(1)}s</b> (one after the other: ${(st.timing.quiz + st.timing.classmate).toFixed(1)}s)</div>`);
    }
    if (at >= 3) main.push(card("teacher", st.doubtAnswers ? `<div class="cr-body">${A.md(st.doubtAnswers)}</div>` : `<div class="cr-body" data-stream="doubts">${st.busy ? thinking("Answering the doubts") : ""}</div>`, "cr-reply"));
    if (at >= 4) {
      const n = st.picks.filter(Boolean).length;
      main.push(card("quiz", `<p class="cr-small" style="margin:0 0 10px">${st.results ? "Your answers, marked" : `Your turn. The class is paused until you answer (${n}/${st.quiz.length}).`}</p>${quizHTML(st)}
        ${st.results ? "" : `<div class="cr-acts"><button class="pri" data-act="crsubmit" ${n < st.quiz.length || st.busy ? "disabled" : ""}>${st.busy ? "Tracker is marking..." : "Hand in to the tracker"}</button></div>`}`));
    }
    if (st.done) {
      const right = st.results.filter(r => r.right).length;
      main.push(card("tracker", `<div class="cr-score"><span class="big">${right}/${st.results.length}</span><span class="pill ${right === st.results.length ? "ok" : "acc"}">${right === st.results.length ? "All right - nothing new to remember" : `${st.results.length - right} new note${st.results.length - right > 1 ? "s" : ""} saved`}</span></div>
        ${st.fixed && st.fixed.length ? `<p class="cr-fixed">Fixed and retired: ${st.fixed.map(esc).join(", ")}</p>` : ""}
        <div class="cr-acts"><button class="pri" data-act="crnew">New class</button>${st.lessonId ? `<a class="btn" href="#l-${A.key(st.lessonId)}">Open lesson ${esc(st.lessonId)}</a>` : ""}</div>`, "cr-final"));
    }
    if (st.error) main.push(`<div class="cr-card cr-err"><p>${esc(st.error)}</p><div class="cr-acts"><button class="pri" data-act="crretry">Try again</button><button data-act="crnew">Start over</button></div></div>`);
    else if (!st.busy && !st.done && at < 4) main.push(`<div class="cr-acts"><button class="pri" data-act="crretry">Continue the class</button></div>`);
    root.innerHTML = wrap(head + `<div class="cr-grid"><div class="cr-flow">${main.join("")}</div><div class="cr-side">${notebook()}</div></div>`);
  }
  const wrap = inner => `<section class="band"><div class="wrap" style="max-width:1100px">${inner}</div></section>`;
  function paintStream(k, text) { const el = root.querySelector(`[data-stream="${k}"]`); if (el) el.innerHTML = A.md(text); }

  /* ---------- actions ---------- */
  const acts = {
    crstart() {
      const sel = root.querySelector("#cr-lesson"), typed = root.querySelector("#cr-topic").value.trim();
      const lesson = A.LESSONS.find(x => x.id === sel.value);
      const st = { topic: typed || lesson.t, lessonId: typed ? "" : lesson.id, tanglish: root.querySelector("#cr-tanglish").checked, picks: [] };
      saveState(st); run(st);
    },
    crretry() { const st = store().cur; if (st) run(st); },
    crnew() { runId++; running = false; const st = store().cur; store().cur = { lessonId: st && st.lessonId, tanglish: st && st.tanglish }; A.save(); draw(store().cur); },
    crpick(b) { const st = store().cur; if (!st || st.results) return; st.picks[+b.dataset.q] = b.dataset.l; saveState(st); draw(st); },
    crsubmit() { const st = store().cur; if (st) submit(st); },
    crforget(b) {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to forget every note"; return; }
      const n = store().mistakes.length; store().mistakes = []; A.save(); A.toast(`Forgot ${n} note${n === 1 ? "" : "s"}`); draw(store().cur || {});
    }
  };

  function render(el, api, lessonId) {
    A = api; root = el;
    let st = store().cur;
    if (lessonId && (!st || !st.topic || st.done)) { st = { lessonId, tanglish: !!(st && st.tanglish) }; store().cur = st; }   // an unfinished class is kept
    st = st || { lessonId: api.defaultId() };
    if (st.busy && !running) { st.busy = false; if (st.topic && !st.done) { run(st); return; } }   // a reload during a call: resume from the last saved stage
    draw(st);
  }
  return { render, acts };
})();
