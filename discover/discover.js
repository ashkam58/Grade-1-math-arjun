/* Discover & Learn Studio — BALANCE LAB
   Concrete (cubes + mystery boxes on a scale) → Pictorial (step list) → Abstract (□ + 3 = 7, x)
   I do → We do → You do, with predict-first and diagnostic "plug your guess in" feedback */
(function () {
  'use strict';
  const { $, $$, esc, audio: A } = LF;
  const APP = 'Discover: Balance Lab';
  const CAP = 14;

  const SCENES = [
    { id: 't1', tier: 'easy', kind: 'tinker', L: 5, R: 2, title: 'Make it fair!', say: 'The scale is tipping! Add cubes, or tap a cube to take it away, until it balances.' },
    { id: 't2', tier: 'easy', kind: 'tinker', L: 3, R: 9, title: 'Fix the tilt', say: 'Now the right side is heavier. Balance it! Can you do it by taking cubes away?' },
    { id: 'p1', tier: 'easy', kind: 'predict', L: 8, R: 5, side: 'R', choices: [2, 3, 4], ans: 3, title: 'Predict!', say: 'Predict before you try! How many cubes must we add to the RIGHT side?' },
    { id: 'p2', tier: 'easy', kind: 'predict', L: 6, R: 11, side: 'L', choices: [4, 5, 6], ans: 5, title: 'Predict again', say: 'This time we add to the LEFT side. How many cubes balance it?' },
    { id: 'd1', tier: 'easy', kind: 'demo', eq: { Lb: 1, Lc: 3, Rb: 0, Rc: 7, v: 4 }, title: 'I do: watch my trick' },
    { id: 's1', tier: 'easy', kind: 'solve', guided: true, eq: { Lb: 1, Lc: 5, Rb: 0, Rc: 9, v: 4 }, title: 'We do: together' },
    { id: 's2', tier: 'medium', kind: 'solve', eq: { Lb: 1, Lc: 6, Rb: 0, Rc: 13, v: 7 }, title: 'You do' },
    { id: 's3', tier: 'medium', kind: 'solve', eq: { Lb: 0, Lc: 11, Rb: 1, Rc: 3, v: 8 }, title: 'Box on the right!' },
    { id: 'r1', tier: 'medium', kind: 'rule', rule: 1 },
    { id: 's4', tier: 'medium', kind: 'solve', eq: { Lb: 2, Lc: 1, Rb: 0, Rc: 7, v: 3 }, title: 'Two mystery boxes' },
    { id: 's5', tier: 'medium', kind: 'solve', eq: { Lb: 2, Lc: 4, Rb: 0, Rc: 12, v: 4 }, title: 'Twins again' },
    { id: 's6', tier: 'hard', kind: 'solve', eq: { Lb: 3, Lc: 0, Rb: 0, Rc: 12, v: 4 }, title: 'Triplets' },
    { id: 's7', tier: 'hard', kind: 'solve', eq: { Lb: 2, Lc: 2, Rb: 1, Rc: 7, v: 5 }, title: 'Boxes on BOTH sides!' },
    { id: 's8', tier: 'hard', kind: 'solve', eq: { Lb: 3, Lc: 1, Rb: 1, Rc: 9, v: 4 }, title: 'Mega balance' },
    { id: 'r2', tier: 'hard', kind: 'rule', rule: 2 },
    { id: 'a1', tier: 'medium', kind: 'abstract', q: '□ + 4 = 9', a: 5, eq: { Lb: 1, Lc: 4, Rb: 0, Rc: 9 } },
    { id: 'a2', tier: 'medium', kind: 'abstract', q: '12 = □ + 5', a: 7, eq: { Lb: 0, Lc: 12, Rb: 1, Rc: 5 } },
    { id: 'a3', tier: 'medium', kind: 'abstract', q: '□ + □ = 14', a: 7, eq: { Lb: 2, Lc: 0, Rb: 0, Rc: 14 } },
    { id: 'a4', tier: 'medium', kind: 'abstract', q: '□ + □ + 3 = 11', a: 4, eq: { Lb: 2, Lc: 3, Rb: 0, Rc: 11 } },
    { id: 'a5', tier: 'hard', kind: 'abstract', q: '9 − □ = 4', a: 5, hint: 'Start with 9 cubes, take some away, and 4 are left. How many went? Same as 4 + □ = 9.' },
    { id: 'a6', tier: 'hard', kind: 'abstract', q: '□ − 3 = 8', a: 11, hint: 'Something take away 3 leaves 8. Put the 3 back: 8 + 3.' },
    { id: 'a7', tier: 'hard', kind: 'abstract', q: '□ + □ + 1 = □ + 6', a: 5, eq: { Lb: 2, Lc: 1, Rb: 1, Rc: 6 } },
    { id: 'a8', tier: 'hard', kind: 'abstract', q: '2 + □ + □ = □ + 10', a: 8, eq: { Lb: 2, Lc: 2, Rb: 1, Rc: 10 } },
    { id: 'a9', tier: 'boss', kind: 'abstract', q: '□ + □ + □ = □ + 10', a: 5, eq: { Lb: 3, Lc: 0, Rb: 1, Rc: 10 } },
    { id: 'a10', tier: 'boss', kind: 'abstract', q: '20 = □ + □ + □ + □ + 4', a: 4, hint: 'Take 4 off both sides: 16 = four boxes. Share 16 into 4 equal groups.' },
  ];
  SCENES.forEach((s) => { if (s.eq && s.a != null) s.eq.v = s.a; });

  const prog = LF.progress('discover');
  let idx = Math.min(prog.idx || 0, SCENES.length - 1);
  let st = {};
  const card = $('#card');

  LF.chrome({ title: 'Balance Lab', icon: '⚖️' });
  LF.teacher.appName = APP;

  /* ---------- helpers ---------- */
  const sideStr = (b, c) => { const p = Array(b).fill('□'); if (c || !b) p.push(String(c)); return p.join(' + '); };
  const eqStr = (s) => `${sideStr(s.L.b, s.L.c)} = ${sideStr(s.R.b, s.R.c)}`;
  const eqHTML = (str) => esc(str).replace(/□/g, '<span class="bx">?</span>');
  const fromEq = (e) => ({ L: { b: e.Lb, c: e.Lc }, R: { b: e.Rb, c: e.Rc } });
  const W = (side, v) => side.b * v + side.c;

  function head(S) {
    const n = SCENES.indexOf(S);
    return `<nav class="path" aria-label="Lab steps">${SCENES.map((x, i) =>
      `<button type="button" data-go="${i}" class="${prog.done[x.id] ? 'done' : ''} ${i === n ? 'cur' : ''}" aria-label="Step ${i + 1}">${x.kind === 'rule' ? '★' : i + 1}</button>`).join('')}</nav>
      <div class="card-head"><span class="tag ${S.tier}">${S.tier}</span><span class="count">Step ${n + 1} of ${SCENES.length}</span></div>`;
  }
  card.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { A.tap(); go(+g.dataset.go); } });

  function go(i) {
    idx = Math.max(0, Math.min(SCENES.length - 1, i));
    prog.idx = idx; LF.saveProgress('discover', prog);
    LF.setProgress(Object.keys(prog.done).length / SCENES.length);
    const S = SCENES[idx];
    if (st.pad) st.pad.destroy();
    if (st.handler) card.removeEventListener('click', st.handler);
    st = { S, hints: 0, t0: Date.now(), solved: false, busy: false, tries: 0, steps: [] };
    ({ tinker: renderTinker, predict: renderPredict, demo: renderDemo, solve: renderSolve, rule: renderRule, abstract: renderAbstract })[S.kind](S);
    gsap.fromTo(card, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
    LF.centerPath(card);
  }
  function finish(stars) {
    const S = st.S; st.solved = true;
    prog.done[S.id] = true; prog.stars[S.id] = Math.max(prog.stars[S.id] || 0, stars);
    LF.saveProgress('discover', prog); LF.setProgress(Object.keys(prog.done).length / SCENES.length);
    $$('.path button')[idx]?.classList.add('done');
  }
  const nextBtn = () => `<button class="btn big mint" data-next>${idx === SCENES.length - 1 ? 'Finish Lab' : 'Next'} ▶</button>`;
  function bindNext() {
    const b = card.querySelector('[data-next]'); if (!b) return;
    b.focus({ preventScroll: true });
    b.addEventListener('click', () => (idx === SCENES.length - 1 ? finishApp() : go(idx + 1)));
  }
  function fb(type, html) { const f = $('#fb'); if (f) { f.className = 'feedback ' + type; f.innerHTML = html; } }

  /* ---------- Scale component ---------- */
  const scaleHTML = () => `<div class="scale" id="scale" aria-label="Balance scale">
      <div class="post"></div><div class="base"></div><div class="level-badge" id="badge" aria-live="polite">…</div>
      <div class="beam-wrap" id="beam"><div class="beam"></div>
        <div class="pan left" id="panL"><div class="plate"></div><div class="items" id="itemsL"></div></div>
        <div class="pan right" id="panR"><div class="plate"></div><div class="items" id="itemsR"></div></div>
      </div><div class="pivot"></div></div>`;
  function drawItems(s, opts = {}) {
    ['L', 'R'].forEach((k) => {
      const el = $('#items' + k); if (!el) return;
      const boxes = Array.from({ length: s[k].b }, () => `<button type="button" class="mbox ${opts.reveal != null ? 'revealed' : ''}" data-side="${k}" data-kind="b" aria-label="Mystery box">${opts.reveal != null ? opts.reveal : '?'}</button>`);
      const cubes = Array.from({ length: s[k].c }, (_, j) => `<button type="button" class="cube ${opts.groups ? 'g' + (j % opts.groups) : ''}" data-side="${k}" data-kind="c" aria-label="Cube"></button>`);
      el.innerHTML = boxes.concat(cubes).join('');
    });
  }
  let lastTilt = null;
  function tilt(wl, wr, label) {
    const d = wr - wl;
    const a = Math.max(-16, Math.min(16, d * 2.6));
    gsap.to('#beam', { rotation: a, duration: 1, ease: 'elastic.out(1,.45)' });
    gsap.to(['#panL', '#panR'], { rotation: -a, duration: 1, ease: 'elastic.out(1,.45)' });
    const b = $('#badge');
    if (b) {
      b.textContent = label || (d === 0 ? 'BALANCED!' : d > 0 ? 'Right is heavier' : 'Left is heavier');
      b.classList.toggle('ok', d === 0);
    }
    if (lastTilt !== d) { d === 0 ? A.chord() : A.note(7 + Math.max(-6, Math.min(6, d)), 'marimba'); }
    lastTilt = d;
  }
  function popItem(k, kind) {
    const els = $$(`#items${k} [data-kind="${kind}"]`);
    const el = els[els.length - 1];
    if (el) gsap.to(el, { scale: 0, y: -30, rotation: 30, opacity: 0, duration: 0.35, ease: 'back.in(2)' });
  }

  /* ---------- 1. Tinker ---------- */
  function renderTinker(S) {
    st.s = { L: { b: 0, c: S.L }, R: { b: 0, c: S.R } }; st.moves = 0;
    card.innerHTML = head(S) + `<h2>${esc(S.title)}</h2><p class="lead">Tap <b>+ cube</b> to add. Tap a cube on the scale to take it off.</p>
      ${scaleHTML()}
      <div class="pan-ctrl"><div class="grp"><button class="btn pink" data-add="L">+ cube</button></div><div class="eqline" id="wt" style="font-size:1.6rem"></div><div class="grp"><button class="btn pink" data-add="R">+ cube</button></div></div>
      <div class="feedback info" id="fb">⚖️ A balanced scale means both sides weigh the same.</div>`;
    LF.say(S.say, 'happy');
    const upd = () => {
      drawItems(st.s); tilt(st.s.L.c, st.s.R.c);
      $('#wt').textContent = `${st.s.L.c} ${st.s.L.c === st.s.R.c ? '=' : st.s.L.c > st.s.R.c ? '>' : '<'} ${st.s.R.c}`;
      if (st.s.L.c === st.s.R.c && st.moves > 0 && !st.solved) {
        finish(3);
        LF.log({ app: APP, id: S.id, prompt: `Balance ${S.L} vs ${S.R}`, answer: `${st.s.L.c} = ${st.s.R.c}`, correct: true, hints: 0, ms: Date.now() - st.t0, concept: 'Equality means balance', work: `${st.moves} moves` });
        LF.celebrate('BALANCED!');
        fb('good', `🎉 ${st.s.L.c} cubes = ${st.s.R.c} cubes. Fair and square! ${nextBtn()}`);
        LF.say(`Balanced! ${st.s.L.c} equals ${st.s.R.c}. Equal means the scale is fair.`, 'celebrate'); bindNext();
      }
    };
    card.addEventListener('click', st.handler = (e) => {
      if (st.solved || st.S !== S) return;
      const add = e.target.closest('[data-add]');
      const cube = e.target.closest('.cube');
      if (add) { const k = add.dataset.add; if (st.s[k].c >= CAP) { LF.say('That pan is full! Try taking away from the other side.', 'encourage'); return; } st.s[k].c++; st.moves++; A.pop(); upd(); }
      else if (cube) { st.s[cube.dataset.side].c--; st.moves++; A.snap(); upd(); }
    });
    upd();
  }

  /* ---------- 2. Predict ---------- */
  function renderPredict(S) {
    st.s = { L: { b: 0, c: S.L }, R: { b: 0, c: S.R } };
    const where = S.side === 'R' ? 'RIGHT' : 'LEFT';
    card.innerHTML = head(S) + `<h2>🔮 ${esc(S.title)}</h2><p class="lead">Left has <b>${S.L}</b>, right has <b>${S.R}</b>. How many cubes do we add to the <b>${where}</b>?</p>
      ${scaleHTML()}<div class="choices">${S.choices.map((c) => `<button class="btn big ghost choice" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="feedback" id="fb"></div>`;
    LF.say(S.say, 'think');
    drawItems(st.s); tilt(S.L, S.R);
    card.querySelector('.choices').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-c]'); if (!b || st.busy || st.solved) return;
      const n = +b.dataset.c; st.busy = true; st.tries++;
      for (let i = 0; i < n; i++) { st.s[S.side].c++; drawItems(st.s); A.note(4 + i, 'kalimba'); await LF.wait(160); }
      tilt(st.s.L.c, st.s.R.c);
      const ok = n === S.ans;
      LF.log({ app: APP, id: S.id, prompt: `Predict: ${S.L} vs ${S.R}, add to ${where}`, answer: n, correct: ok && st.tries === 1, hints: st.tries - 1, ms: Date.now() - st.t0, concept: 'Equality means balance', note: ok ? '' : 'Prediction off by ' + Math.abs(n - S.ans) });
      if (ok) {
        finish(st.tries === 1 ? 3 : 2); LF.celebrate(st.tries === 1 ? 'BULLSEYE!' : 'GOT IT!'); b.classList.replace('ghost', 'mint');
        const big = Math.max(S.L, S.R), small = Math.min(S.L, S.R);
        fb('good', `✅ ${small} + ${n} = ${big}. The gap between ${big} and ${small} is ${n}. ${nextBtn()}`);
        LF.say(`Yes! The gap between ${big} and ${small} is ${n}.`, 'celebrate'); bindNext();
      } else {
        A.miss(); b.disabled = true;
        const L = st.s.L.c, R = st.s.R.c;
        const msg = `Interesting! Now it is ${L} against ${R}. ${n > S.ans ? 'Too many. The other side is lighter now.' : 'Still not enough.'} Try another number.`;
        fb('try', '🔍 ' + msg); LF.say(msg, 'encourage');
        await LF.wait(1500);
        st.s[S.side].c -= n; drawItems(st.s); tilt(st.s.L.c, st.s.R.c);
      }
      st.busy = false;
    });
  }

  /* ---------- 3. Demo (I do) ---------- */
  function renderDemo(S) {
    st.s = fromEq(S.eq);
    const script = [
      { say: 'Look! A mystery box and 3 cubes balance 7 cubes. What is hiding in the box? Watch my trick.', act: null },
      { say: 'Trick: take one cube off BOTH sides. Watch, it stays balanced!', act: 'pair' },
      { say: 'Again! One cube off each side.', act: 'pair' },
      { say: 'And once more!', act: 'pair' },
      { say: 'Now the box is alone, and it balances 4 cubes. So the box is 4!', act: 'reveal' },
    ];
    let k = 0;
    card.innerHTML = head(S) + `<h2>🎬 ${esc(S.title)}</h2><div class="eqline" id="eq"></div>${scaleHTML()}
      <ol class="step-list" id="steps"></ol><div class="feedback info" id="fb">🎬 Slow-motion replay. Press Next to see each step.</div>
      <div class="actions"><button class="btn big blue" data-step>Next step ▶</button></div>`;
    const draw = (reveal) => { drawItems(st.s, { reveal }); tilt(W(st.s.L, S.eq.v), W(st.s.R, S.eq.v)); $('#eq').innerHTML = eqHTML(eqStr(st.s)); };
    draw(); LF.say(script[0].say, 'happy');
    $('#steps').innerHTML = `<li>${esc(eqStr(st.s))}</li>`;
    const btn = card.querySelector('[data-step]');
    btn.addEventListener('click', async () => {
      if (st.busy) return;
      k++;
      if (k >= script.length) { finish(3); LF.log({ app: APP, id: S.id, prompt: 'Watched demo □ + 3 = 7', answer: 'viewed', correct: true, hints: 0, ms: Date.now() - st.t0 }); go(idx + 1); return; }
      st.busy = true;
      const s = script[k]; LF.say(s.say, k === 4 ? 'celebrate' : 'happy');
      if (s.act === 'pair') {
        popItem('L', 'c'); popItem('R', 'c'); A.snap(); await LF.wait(420);
        st.s.L.c--; st.s.R.c--; draw();
        $('#steps').insertAdjacentHTML('beforeend', `<li>−1 from both sides → ${esc(eqStr(st.s))}</li>`);
      } else if (s.act === 'reveal') {
        draw(S.eq.v); LF.celebrate('REVEALED!');
        $('#steps').insertAdjacentHTML('beforeend', `<li><b>□ = ${S.eq.v}</b> &nbsp;Check: ${S.eq.v} + 3 = 7 ✔</li>`);
        fb('good', '🧠 Same thing off both sides keeps the scale fair. Your turn next!');
        btn.textContent = 'My turn! ▶';
      }
      st.busy = false;
    });
  }

  /* ---------- 4. Solve (we do / you do) ---------- */
  function renderSolve(S, host = card, inline = false) {
    st.s = fromEq(S.eq); st.v = S.eq.v; st.steps = [eqStr(st.s)]; st.shared = false;
    const html = `${inline ? '' : head(S) + `<h2>${esc(S.title)}</h2>`}
      <div class="eqline" id="eq"></div>
      <div class="solve-grid"><div>${scaleHTML()}</div>
        <div class="side-panel"><div class="count">□ = ?</div><div id="pad"></div><button class="btn blue" data-share hidden>➗ Share the cubes</button></div></div>
      <ol class="step-list" id="steps"></ol>
      ${inline ? '' : `<div class="feedback info" id="fb">👉 Tap a cube or a box to take one off <b>both</b> sides. Know it already? Type it!</div>
      <div class="hintbar"><button class="btn ghost" data-hint>💡 Hint</button><button class="btn ghost" data-reset>↺ Reset</button><button class="btn ghost" data-show>👀 Show me</button></div>`}`;
    if (inline) host.insertAdjacentHTML('beforeend', html); else host.innerHTML = html;
    if (!inline) LF.say(S.guided ? 'Let us do it together. Tap one cube. I will take a matching cube from the other side, so it stays fair!' : `Unmask the box! ${eqStr(st.s)}.`, 'happy');
    st.pad = LF.numpad($('#pad'), { onSubmit: answer, label: 'What is the box?' });
    redraw();
    if (reduced()) checkReduced();
    if (S.guided) $('#itemsL .cube')?.classList.add('pulse');
    card.addEventListener('click', st.handler = (e) => {
      if (st.solved || st.busy || st.S !== S) return;
      const it = e.target.closest('.cube,.mbox');
      if (it && it.closest('#scale')) return tapItem(it.dataset.side, it.dataset.kind);
      if (e.target.closest('[data-share]')) return share();
      if (e.target.closest('[data-hint]')) return hint();
      if (e.target.closest('[data-reset]')) { st.s = fromEq(S.eq); st.steps = [eqStr(st.s)]; st.shared = false; $('[data-share]').hidden = true; A.snap(); redraw(); return; }
      if (e.target.closest('[data-show]')) return showMe();
    });
  }
  function redraw(opts = {}) {
    drawItems(st.s, opts);
    tilt(W(st.s.L, st.v), W(st.s.R, st.v));
    $('#eq').innerHTML = eqHTML(eqStr(st.s));
    $('#steps').innerHTML = st.steps.map((x, i) => `<li>${i ? '→ ' : ''}${esc(x)}</li>`).join('');
  }
  async function tapItem(k, kind) {
    const o = k === 'L' ? 'R' : 'L';
    const has = kind === 'c' ? st.s[o].c > 0 : st.s[o].b > 0;
    if (!has) {
      A.soft();
      const msg = kind === 'c' ? 'No cube on the other side to match! Taking from only one side would tip the scale.' : 'A box can only leave if a box leaves the other side too. Try cubes!';
      fb('try', '🤔 ' + msg); LF.say(msg, 'encourage');
      return;
    }
    st.busy = true;
    popItem(k, kind); popItem(o, kind); A.snap();
    await LF.wait(380);
    st.s[k][kind]--; st.s[o][kind]--;
    st.steps.push(eqStr(st.s));
    redraw(); st.busy = false;
    checkReduced();
  }
  function reduced() {
    const { L, R } = st.s;
    if (L.b > 0 && L.c === 0 && R.b === 0) return { n: L.b, m: R.c };
    if (R.b > 0 && R.c === 0 && L.b === 0) return { n: R.b, m: L.c };
    return null;
  }
  function checkReduced() {
    const r = reduced();
    if (!r) { fb('info', `👍 Still balanced: <b>${esc(eqStr(st.s))}</b>. Keep going!`); return; }
    if (r.n === 1) { fb('info', `🎯 The box is alone! It balances <b>${r.m}</b> cubes. Type what □ is.`); LF.say(`The box is alone! It balances ${r.m} cubes. So the box is…?`, 'think'); $('#pad').classList.add('pulse'); setTimeout(() => $('#pad')?.classList.remove('pulse'), 3000); }
    else { $('[data-share]').hidden = false; fb('info', `🧩 ${r.n} boxes balance ${r.m} cubes. Share the cubes equally between the boxes!`); LF.say(`${r.n} boxes balance ${r.m} cubes. Share them fairly!`, 'think'); }
  }
  function share() {
    const r = reduced(); if (!r || r.n < 2) return;
    st.shared = true; A.chord(2);
    redraw({ groups: r.n });
    st.steps.push(`share ${r.m} into ${r.n} equal groups`);
    $('#steps').insertAdjacentHTML('beforeend', `<li>→ share ${r.m} cubes into ${r.n} colour groups</li>`);
    fb('info', `🎨 Each colour is one box's share. How many cubes in one colour?`);
    LF.say('Each colour is one box. Count one colour!', 'think');
  }
  function answer(g) {
    const S = st.S; if (st.solved || st.busy) return;
    st.tries++;
    const ok = g === st.v;
    LF.log({ app: APP, id: S.id, prompt: S.q || eqStr(fromEq(S.eq)), answer: g, correct: ok && !st.shownSol, hints: st.hints, ms: Date.now() - st.t0, concept: conceptOf(S),
      work: st.steps.join(' → '), note: ok ? '' : diagnose(S, g) });
    if (ok) {
      const stars = st.shownSol ? 1 : st.hints === 0 && st.tries === 1 ? 3 : 2;
      finish(stars);
      redraw({ reveal: g });
      LF.celebrate(['ZAP!', 'POW!', 'BOOM!', 'KAPOW!', 'WHOA!'][idx % 5]);
      const orig = fromEq(S.eq);
      const chk = `${sideStr(orig.L.b, orig.L.c).replace(/□/g, g)} = ${W(orig.L, g)} ✔`;
      fb('good', `🎉 □ = ${g}! Check: ${esc(chk)} ${nextBtn()}`);
      LF.say(`Yes! The box is ${g}. Check it: both sides weigh ${W(orig.L, g)}.`, 'celebrate');
      bindNext();
    } else {
      A.miss(); st.busy = true;
      const { L, R } = st.s, wl = W(L, g), wr = W(R, g);
      redraw({ reveal: g });
      tilt(wl, wr, `If □ = ${g}…`);
      const netB = L.b - R.b;
      const heavier = wl > wr ? 'left' : 'right';
      const dir = (wl > wr) === (netB > 0) ? 'smaller' : 'bigger';
      const msg = `Interesting! If the box were ${g}, the left would weigh ${wl} and the right ${wr}. The ${heavier} tips down, so try a ${dir} number.`;
      fb('try', '🔍 ' + esc(msg)); LF.say(msg, 'encourage');
      setTimeout(() => { if (st.S === S && !st.solved) { redraw(); st.pad.clear(); } st.busy = false; }, 2200);
    }
  }
  const conceptOf = (S) => (S.eq && S.eq.Rb && S.eq.Lb ? 'Boxes on both sides' : S.eq && (S.eq.Lb > 1 || S.eq.Rb > 1) ? 'Several equal unknowns (sharing)' : S.q && /−/.test(S.q) ? 'Missing number with subtraction' : 'One unknown: do the same to both sides');
  function diagnose(S, g) {
    const v = S.a ?? S.eq.v;
    const e = S.eq;
    if (e && (e.Lb > 1 || e.Rb > 1) && g === Math.abs((e.Rc - e.Lc))) return 'Found total for all boxes, forgot to share';
    if (e && g === e.Rc + e.Lc) return 'Added the numbers instead of balancing';
    if (Math.abs(g - v) === 1) return 'Off by one (counting slip)';
    return 'Guess not checked against the balance';
  }
  function hint() {
    if (st.solved) return;
    st.hints++; A.tap();
    const { L, R } = st.s;
    let msg;
    if (Math.min(L.b, R.b) > 0) msg = 'Both sides have a box. Take a box off both sides. Tap a box!';
    else if (Math.min(L.c, R.c) > 0) msg = 'Take cubes off both sides until the boxes are alone. Tap a cube!';
    else if (reduced() && reduced().n > 1) msg = 'Press "Share the cubes" and count one colour.';
    else msg = `The box balances ${reduced() ? reduced().m : '?'} cubes. That's the answer!`;
    fb('info', '💡 ' + msg); LF.say(msg, 'think');
    const t = Math.min(L.b, R.b) > 0 ? '.mbox' : '.cube';
    $$(`#scale ${t}`).slice(0, 1).forEach((el) => { el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 3000); });
  }
  function showMe() {
    if (st.solved) return;
    st.shownSol = true; st.hints += 2;
    const steps = solveSteps(st.S.eq);
    fb('info', '👀 Worked solution: ' + steps.map(esc).join(' → ') + '. Now type the answer.');
    LF.say('Here is how I would do it. Read the steps, then type the answer.', 'encourage');
  }

  /* ---------- 5. Abstract (symbols) ---------- */
  function renderAbstract(S) {
    st.v = S.a;
    card.innerHTML = head(S) + `<h2>Symbols only! 🔣</h2><p class="lead">No scale this time. Picture it in your head.</p>
      <div class="eqline" style="font-size:clamp(2.2rem,7vw,3.6rem)">${eqHTML(S.q)}</div>
      <div class="center"><div id="pad"></div></div>
      <div class="feedback" id="fb"></div>
      <div class="hintbar"><button class="btn ghost" data-hint>💡 ${S.eq ? 'Show me the scale' : 'Hint'}</button><button class="btn ghost" data-show>👀 Worked solution</button></div>
      <div id="inline"></div>`;
    LF.say(`What is the box? ${S.q.replace('−', 'minus')}`, 'think');
    st.pad = LF.numpad($('#pad'), { onSubmit: answerAbstract, label: 'What is the box?' });
    card.querySelector('[data-hint]').addEventListener('click', (e) => {
      if (st.solved) return;
      st.hints++; A.tap();
      if (S.eq) {
        e.currentTarget.disabled = true;
        st.pad.destroy(); $('#pad').innerHTML = '<p class="count">Use the scale below ⬇</p>';
        renderSolve(S, $('#inline'), true);
        LF.say('Here is the scale. Take the same from both sides!', 'happy');
        $('#scale').scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else { fb('info', '💡 ' + esc(S.hint)); LF.say(S.hint, 'think'); }
    });
    card.querySelector('[data-show]').addEventListener('click', () => {
      if (st.solved) return;
      st.shownSol = true; st.hints += 2;
      fb('info', '👀 ' + esc(absSteps(S).join(' → ')) + '. Now type it in.');
    });
  }
  function answerAbstract(g) {
    const S = st.S;
    if (st.s && $('#scale')) return answer(g);
    st.tries++;
    const ok = g === S.a;
    LF.log({ app: APP, id: S.id, prompt: S.q, answer: g, correct: ok && !st.shownSol, hints: st.hints, ms: Date.now() - st.t0, concept: conceptOf(S), note: ok ? '' : diagnose(S, g) });
    if (ok) {
      finish(st.shownSol ? 1 : st.hints || st.tries > 1 ? 2 : 3);
      LF.celebrate(['ZAP!', 'SMART!', 'BOOM!', 'GENIUS!'][idx % 4]);
      fb('good', `🎉 □ = ${g}. ${esc(checkLine(S))} ${nextBtn()}`);
      LF.say(`Yes! The box is ${g}.`, 'celebrate'); bindNext();
    } else {
      A.miss(); st.pad.clear();
      const plug = checkGuess(S, g);
      fb('try', `🔍 Interesting! Try □ = ${g}: ${esc(plug)}. Not equal, so try again${S.eq ? ', or open the scale' : ''}.`);
      LF.say(`Let's investigate. If the box were ${g}: ${plug}. Not balanced yet.`, 'encourage');
    }
  }
  function evalSide(str, g) { return str.split('+').reduce((a, t) => { t = t.trim(); if (t.includes('−')) { const [x, y] = t.split('−').map((z) => z.trim()); return a + (x === '□' ? g : +x) - (y === '□' ? g : +y); } return a + (t === '□' ? g : +t); }, 0); }
  function checkGuess(S, g) { const [l, r] = S.q.split('='); return `left = ${evalSide(l, g)}, right = ${evalSide(r, g)}`; }
  const checkLine = (S) => { const [l, r] = S.q.split('='); return `Check: ${l.trim().replace(/□/g, S.a)} = ${evalSide(l, S.a)}, and ${r.trim().replace(/□/g, S.a)} = ${evalSide(r, S.a)} ✔`; };

  /* ---------- Rules (Name the Rule) ---------- */
  function renderRule(S) {
    card.innerHTML = head(S) + (S.rule === 1 ? `<h2>🧠 Name the Rule</h2>
      <div class="rule"><h3>THE FAIR RULE</h3>
        <p style="font-weight:800;font-size:1.2rem;margin:.3em 0">Whatever you do to one side, do to the <u>other</u> side. The scale stays balanced!</p>
        <div class="math">□ + 5 = 9</div><br><div class="math">take 5 from both sides</div><br><div class="math">□ = 4</div></div>
      <p class="lead">Mathematicians use this rule to solve equations. You just did real algebra! 🤯</p>`
      : `<h2>🧠 Name the Rule</h2>
      <div class="rule"><h3>MEET THE EQUALS SIGN =</h3>
        <p style="font-weight:800;font-size:1.2rem;margin:.3em 0">“=” does not mean “the answer comes next”. It means <u>both sides weigh the same</u>, like a balanced scale.</p>
        <div class="math">12 = □ + 5</div> <span style="font-weight:800">is fine too!</span><br>
        <div class="math">□ + 3 = 7 &nbsp;→&nbsp; x + 3 = 7</div>
        <p style="font-weight:800;margin:.4em 0 0">Grown-ups call the mystery box <b>x</b>. Now you know their secret!</p></div>`)
      + `<div class="actions"><button class="btn big blue" data-next>I've got it! ▶</button></div>`;
    LF.say(S.rule === 1 ? 'The fair rule: whatever you do to one side, do to the other side!' : 'Equals means both sides weigh the same. And grown-ups call the box x!', 'happy');
    gsap.fromTo(card.querySelectorAll('.rule .math'), { x: -40, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.35, delay: 0.3, duration: 0.5, ease: 'back.out(2)' });
    finish(3); bindNext();
  }

  /* ---------- Bonus round generator ---------- */
  function bonusRound() {
    const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const items = [];
    for (let i = 0; i < 10; i++) {
      const t = i % 5, v = r(2, 9);
      let q, eq;
      if (t === 0) { const a = r(1, 9); q = `□ + ${a} = ${v + a}`; eq = { Lb: 1, Lc: a, Rb: 0, Rc: v + a }; }
      else if (t === 1) { const a = r(1, 6); q = `${v + a} = ${a} + □`; eq = { Lb: 0, Lc: v + a, Rb: 1, Rc: a }; }
      else if (t === 2) { const v2 = r(2, 5), a = r(1, 4); q = `□ + □ + ${a} = ${2 * v2 + a}`; eq = { Lb: 2, Lc: a, Rb: 0, Rc: 2 * v2 + a }; items.push({ id: 'b' + Date.now() + i, tier: 'bonus', kind: 'abstract', q, a: v2, eq: Object.assign(eq, { v: v2 }) }); continue; }
      else if (t === 3) { const a = r(1, 3); const b = v + a; q = `□ + □ + ${a} = □ + ${b}`; eq = { Lb: 2, Lc: a, Rb: 1, Rc: b }; }
      else { const total = v + r(1, 8); q = `${total} − □ = ${total - v}`; eq = null; }
      items.push({ id: 'b' + Date.now() + i, tier: 'bonus', kind: 'abstract', q, a: v, eq: eq ? Object.assign(eq, { v }) : null, hint: eq ? null : 'Count up from the answer to the start: what plus the right side makes the start?' });
    }
    SCENES.push(...items);
    go(SCENES.length - items.length);
  }

  function finishApp() {
    prog.completed = true; LF.saveProgress('discover', prog);
    const vals = SCENES.filter((s) => s.tier !== 'bonus').map((s) => prog.stars[s.id] || 0);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    LF.log({ app: APP, id: 'complete', prompt: 'Completed Balance Lab', answer: `${avg} stars`, correct: true, hints: 0, ms: 0 });
    LF.complete({ title: 'LAB MASTER!', stars: Math.max(1, avg), text: 'You solved equations with boxes on BOTH sides. That is real algebra! Ready for the Boss Battle?',
      next: '../boss/index.html', nextLabel: 'Next: Shape Code Boss',
      extra: [{ label: '🎲 Bonus: 10 more', action: bonusRound }, { label: '↺ Replay', action: () => go(0) }] });
  }

  /* ---------- Worked solutions ---------- */
  function solveSteps(e) {
    const s = fromEq(e); const out = [eqStr(s)];
    const kb = Math.min(s.L.b, s.R.b); if (kb) { s.L.b -= kb; s.R.b -= kb; out.push(`take ${kb} box${kb > 1 ? 'es' : ''} off both sides: ${eqStr(s)}`); }
    const kc = Math.min(s.L.c, s.R.c); if (kc) { s.L.c -= kc; s.R.c -= kc; out.push(`take ${kc} cube${kc > 1 ? 's' : ''} off both sides: ${eqStr(s)}`); }
    const n = s.L.b || s.R.b, m = s.L.b ? s.R.c : s.L.c;
    if (n > 1) out.push(`share ${m} into ${n} equal groups: □ = ${m / n}`); else out.push(`□ = ${m}`);
    return out;
  }
  function absSteps(S) {
    if (S.eq) return solveSteps(S.eq);
    if (S.id === 'a5') return ['9 − □ = 4', 'this means 4 + □ = 9', 'count on from 4 to 9: 5 steps', '□ = 5'];
    if (S.id === 'a6') return ['□ − 3 = 8', 'put the 3 back: □ = 8 + 3', '□ = 11'];
    if (S.id === 'a10') return ['20 = □ + □ + □ + □ + 4', 'take 4 off both sides: 16 = □ + □ + □ + □', 'share 16 into 4: □ = 4'];
    const m = S.q.match(/(\d+) − □ = (\d+)/); if (m) return [S.q, `${m[2]} + □ = ${m[1]}`, `□ = ${m[1] - m[2]}`];
    return [S.hint || ''];
  }
  function buildSolutions() {
    return SCENES.filter((s) => s.kind !== 'rule').map((S) => {
      if (S.kind === 'tinker') return { tier: S.tier, title: S.title, q: `Balance ${S.L} cubes (left) against ${S.R} cubes (right).`, answer: `make both sides equal, e.g. ${Math.max(S.L, S.R)} = ${Math.max(S.L, S.R)} or ${Math.min(S.L, S.R)} = ${Math.min(S.L, S.R)}`,
        steps: [`Difference is ${Math.abs(S.L - S.R)}.`, `Add ${Math.abs(S.L - S.R)} to the lighter side, or remove ${Math.abs(S.L - S.R)} from the heavier side. Any equal pair is correct.`], misconception: 'Thinking only adding works. Taking away is also allowed.' };
      if (S.kind === 'predict') return { tier: S.tier, title: S.title, q: `Left ${S.L}, right ${S.R}. How many cubes to add to the ${S.side === 'R' ? 'right' : 'left'}? (${S.choices.join(', ')})`, answer: S.ans,
        steps: [`${Math.min(S.L, S.R)} + ? = ${Math.max(S.L, S.R)}`, `Count on from ${Math.min(S.L, S.R)} to ${Math.max(S.L, S.R)}: ${S.ans}.`], misconception: 'Adding the two amounts instead of finding the difference.' };
      if (S.kind === 'demo') return { tier: S.tier, title: 'Demo (I do): □ + 3 = 7', q: 'Teacher demonstration in slow motion.', answer: 4, steps: solveSteps(S.eq) };
      const steps = S.eq ? solveSteps(S.eq) : absSteps(S);
      const q = S.q || eqStr(fromEq(S.eq));
      return { tier: S.tier, title: S.title || 'Symbols', q: esc(q), answer: S.a ?? S.eq.v, steps: steps.map(esc).concat([esc(S.q ? checkLine(Object.assign({ a: S.a }, S)) : `Check: ${sideStr(S.eq.Lb, S.eq.Lc).replace(/□/g, S.eq.v)} = ${S.eq.Lb * S.eq.v + S.eq.Lc} on both sides.`)]),
        misconception: S.eq && S.eq.Lb && S.eq.Rb ? 'Not removing a box from both sides; trying to “add everything up”.' : S.eq && (S.eq.Lb > 1 || S.eq.Rb > 1) ? 'Stopping at the total for all boxes (e.g. 6) instead of sharing (3 each).' : 'Treating “=” as “write the answer here”, so 12 = □ + 5 gives 17.' };
    });
  }

  LF.teacher.solutions = buildSolutions();
  LF.intro({
    title: 'BALANCE LAB', color: 'var(--blue)', kicker: 'Discover & Learn Studio · App 2 of 3',
    panels: ['Play with a real scale', 'Unmask mystery boxes', 'Learn the secret of x'],
    button: prog.idx ? 'Continue' : 'Open the lab', onStart: () => go(idx),
  });
  LF.say('Welcome to the Balance Lab! Scientists, put your goggles on.', 'happy', false);
})();
