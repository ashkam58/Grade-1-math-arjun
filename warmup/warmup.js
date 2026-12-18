/* Warm-up Arcade — MAGIC TRIANGLE
   Tinker → Predict → Recover → Name the Rule ("corners count twice") */
(function () {
  'use strict';
  const { $, $$, esc, audio: A } = LF;
  const APP = 'Warm-up: Magic Triangle';
  const COL = ['#fff', '#FFD23F', '#FF8DB3', '#8FB3FF', '#7EE6D6', '#FFB86B', '#C9A7FF', '#B6F07A', '#FF9E9E', '#9EE7FF'];

  const SOL6 = { 9: { A: 1, B: 2, C: 3, ab: 6, bc: 4, ca: 5 }, 10: { A: 1, B: 3, C: 5, ab: 6, bc: 2, ca: 4 }, 11: { A: 2, B: 4, C: 6, ab: 5, bc: 1, ca: 3 }, 12: { A: 4, B: 5, C: 6, ab: 3, bc: 1, ca: 2 } };
  const SOL9 = {
    17: { A: 1, B: 2, C: 3, p1: 6, p2: 8, q1: 5, q2: 7, r1: 4, r2: 9 },
    19: { A: 2, B: 3, C: 7, p1: 6, p2: 8, q1: 4, q2: 5, r1: 1, r2: 9 },
    20: { A: 4, B: 5, C: 6, p1: 3, p2: 8, q1: 2, q2: 7, r1: 1, r2: 9 },
    21: { A: 3, B: 6, C: 9, p1: 4, p2: 8, q1: 1, q2: 5, r1: 2, r2: 7 },
    23: { A: 7, B: 8, C: 9, p1: 3, p2: 5, q1: 2, q2: 4, r1: 1, r2: 6 },
  };
  const GEO = {
    6: { pos: { A: [50, 11], B: [11, 83], C: [89, 83], ab: [30.5, 47], bc: [50, 83], ca: [69.5, 47] },
      sides: [['A', 'ab', 'B'], ['B', 'bc', 'C'], ['C', 'ca', 'A']], labels: [[11, 38], [50, 99], [89, 38]] },
    9: { pos: { A: [50, 9], B: [9, 85], C: [91, 85], p1: [36.3, 34.3], p2: [22.7, 59.7], q1: [36.3, 85], q2: [63.7, 85], r1: [77.3, 59.7], r2: [63.7, 34.3] },
      sides: [['A', 'p1', 'p2', 'B'], ['B', 'q1', 'q2', 'C'], ['C', 'r1', 'r2', 'A']], labels: [[10, 40], [50, 100], [90, 40]] },
  };
  const SIDE_NAME = ['left side', 'bottom side', 'right side'];
  const SIDE_COL = ['#FF4F8B', '#2F6BFF', '#14B8A6'];
  const CORNERS = ['A', 'B', 'C'];

  const LEVELS = [
    { id: 'w1', tier: 'easy', type: 'tri', size: 6, target: 9, given: { A: 1, B: 2, C: 3 },
      say: 'Every side must add up to 9. The corners are ready. Drag numbers into the empty circles!' },
    { id: 'w2', tier: 'easy', type: 'tri', size: 6, target: 12, given: { A: 4, B: 5, C: 6 },
      say: 'Now every side makes 12. Look: big numbers sit in the corners this time.' },
    { id: 'w3', tier: 'easy', type: 'predict', q: 'When we put BIG numbers in the corners, the side sums got…', choices: ['bigger', 'smaller', 'the same'], answer: 0,
      nudge: 'Compare: corners 1, 2, 3 gave 9. Corners 4, 5, 6 gave 12.',
      why: 'Bigger! Each corner sits on TWO sides, so a big corner makes two sides bigger at once.' },
    { id: 'w4', tier: 'easy', type: 'tri', size: 6, target: 10, given: { A: 1 },
      say: 'Sides make 10. Only the top corner is ready. Which numbers belong in the other corners?' },
    { id: 'r1', tier: 'medium', type: 'rule' },
    { id: 'w5', tier: 'medium', type: 'tri', size: 6, target: 11, given: { A: 2, B: 4, C: 6 }, mystery: true,
      say: 'Mystery puzzle! The corners are 2, 4 and 6, but nobody knows the magic number. Put 1, 3 and 5 in the middles so all three sides are the SAME.' },
    { id: 'w6', tier: 'medium', type: 'tri', size: 6, target: 11, given: {}, say: 'Your turn to be the boss of the corners. Magic sum 11, no help!' },
    { id: 'w7', tier: 'medium', type: 'tri', size: 6, target: 9, given: {}, say: 'The smallest magic sum, 9. Which corners make it work?' },
    { id: 'w8', tier: 'medium', type: 'tri', size: 6, target: 12, given: {}, say: 'The biggest magic sum, 12. Build it from scratch!' },
    { id: 'w9', tier: 'hard', type: 'tri', size: 9, target: 17, given: { A: 1, B: 2, C: 3 },
      say: 'Mega triangle! Numbers 1 to 9. Four circles on each side. Every side makes 17.' },
    { id: 'w10', tier: 'hard', type: 'tri', size: 9, target: 23, given: { A: 7, B: 8, C: 9 }, mystery: true,
      say: 'Mega mystery! Corners are 7, 8 and 9. Fill the middles so all three sides are the SAME. Which magic number will appear?' },
    { id: 'w11', tier: 'hard', type: 'tri', size: 9, target: 20, given: { A: 4, B: 5, C: 6 }, say: 'Mega triangle, sides make 20. Corners are set. Pairs on each side must fit!' },
    { id: 'w12', tier: 'hard', type: 'tri', size: 9, target: 23, given: {}, say: 'Sides make 23. You already know the corners. Go!' },
    { id: 'w13', tier: 'boss', type: 'tri', size: 9, target: 21, given: {}, say: 'Boss puzzle! Sides make 21. First work out what the corners add up to.' },
    { id: 'w14', tier: 'boss', type: 'tri', size: 9, target: 19, given: {}, say: 'Final boss: 19. Corners add to 12, but which three numbers? Experiment!' },
  ];
  const sol = (L) => (L.size === 6 ? SOL6 : SOL9)[L.target];
  const total = (L) => (L.size * (L.size + 1)) / 2;
  const cornerSum = (L) => 3 * L.target - total(L);

  /* ---------- state ---------- */
  const prog = LF.progress('warmup');
  let idx = Math.min(prog.idx || 0, LEVELS.length - 1);
  let st = {};
  const card = $('#card');

  LF.chrome({ title: 'Magic Triangle', icon: '🔺' });
  LF.teacher.appName = APP;
  LF.teacher.solutions = buildSolutions();

  function head(L) {
    const n = LEVELS.indexOf(L);
    return `<nav class="path" aria-label="Puzzles">${LEVELS.map((x, i) =>
      `<button type="button" data-go="${i}" class="${prog.done[x.id] ? 'done' : ''} ${i === n ? 'cur' : ''}" aria-label="Puzzle ${i + 1}${prog.done[x.id] ? ', done' : ''}">${x.type === 'rule' ? '★' : i + 1}</button>`).join('')}</nav>
      <div class="card-head"><span class="tag ${L.tier}">${L.tier}</span><span class="count">Puzzle ${n + 1} of ${LEVELS.length}</span></div>`;
  }
  card.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { A.tap(); go(+g.dataset.go); } });

  function go(i) {
    idx = Math.max(0, Math.min(LEVELS.length - 1, i));
    prog.idx = idx; LF.saveProgress('warmup', prog);
    LF.setProgress(Object.keys(prog.done).length / LEVELS.length);
    const L = LEVELS[idx];
    st = { L, placed: Object.assign({}, L.given || {}), sel: null, hints: 0, t0: Date.now(), solved: false, shown: false, hitSides: [] };
    ({ tri: renderTri, predict: renderPredict, rule: renderRule })[L.type](L);
    gsap.fromTo(card, { y: 24, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' });
    LF.centerPath(card);
  }
  function finishLevel(stars) {
    const L = st.L;
    prog.done[L.id] = true;
    prog.stars[L.id] = Math.max(prog.stars[L.id] || 0, stars);
    LF.saveProgress('warmup', prog);
    LF.setProgress(Object.keys(prog.done).length / LEVELS.length);
    $$('.path button')[idx]?.classList.add('done');
  }
  function nextBtn() {
    const last = idx === LEVELS.length - 1;
    return `<button class="btn big mint" data-next>${last ? 'Finish Arcade' : 'Next puzzle'} ▶</button>`;
  }
  function bindNext() {
    const b = card.querySelector('[data-next]');
    if (!b) return;
    b.focus({ preventScroll: true });
    b.addEventListener('click', () => (idx === LEVELS.length - 1 ? finishApp() : go(idx + 1)));
  }

  /* ---------- Triangle puzzle ---------- */
  function renderTri(L) {
    const g = GEO[L.size];
    const lines = g.sides.map((s, i) => {
      const a = g.pos[s[0]], b = g.pos[s[s.length - 1]];
      return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#1B1B2F" stroke-width="14" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
              <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${SIDE_COL[i]}" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    }).join('');
    card.innerHTML = head(L) + `
      <div class="row" style="justify-content:space-between">
        <h2>${L.mystery ? 'Make all 3 sides the SAME' : 'Make every side = ' + L.target}</h2>
        <div class="target" id="targetBadge" aria-label="Magic sum ${L.mystery ? 'is a mystery' : L.target}">✨ <b>${L.mystery ? '?' : L.target}</b></div>
      </div>
      <p class="lead" style="margin-bottom:4px">Numbers ${L.size === 6 ? '1 to 6' : '1 to 9'}, each used once. Drag, or tap a number then a circle.</p>
      <div class="board n${L.size}" id="board" style="margin-bottom:34px">
        <svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
        ${Object.entries(g.pos).map(([k, p]) => `<button type="button" class="slot ${CORNERS.includes(k) ? 'corner' : ''}" data-s="${k}" style="left:${p[0]}%;top:${p[1]}%"></button>`).join('')}
        ${g.labels.map((p, i) => `<div class="sidesum" data-side="${i}" style="left:${p[0]}%;top:${p[1]}%;border-color:${SIDE_COL[i]}"></div>`).join('')}
      </div>
      <div class="tray" id="tray" aria-label="Number tray"></div>
      <div class="feedback info" id="fb">💡 Tip: watch the side totals change as you place numbers.</div>
      <div class="hintbar">
        <button class="btn ghost" data-hint>💡 Hint</button>
        <button class="btn ghost" data-reset>↺ Clear</button>
        <button class="btn ghost" data-show>👀 Show me</button>
      </div>`;
    LF.say(L.say || `Make every side add up to ${L.target}.`, 'happy');
    const board = $('#board'), tray = $('#tray');
    tray.addEventListener('click', (e) => {
      if (st.suppress) return;
      const c = e.target.closest('.chip'); if (!c || st.solved) return;
      const n = +c.dataset.n; st.sel = st.sel === n ? null : n; A.note(n); updateTri();
    });
    board.addEventListener('click', (e) => {
      if (st.suppress) return;
      const s = e.target.closest('.slot'); if (!s || st.solved) return;
      const k = s.dataset.s;
      if (L.given[k] != null) { LF.say('That number is fixed. Try an empty circle!', 'encourage'); A.soft(); return; }
      if (st.sel != null) { place(st.sel, k); st.sel = null; } else if (st.placed[k] != null) { delete st.placed[k]; A.snap(); updateTri(); }
      else { s.classList.add('wiggle'); setTimeout(() => s.classList.remove('wiggle'), 700); LF.say('First pick a number from the tray.', 'encourage', false); }
    });
    tray.addEventListener('pointerdown', dragStart);
    card.querySelector('[data-hint]').addEventListener('click', hint);
    card.querySelector('[data-reset]').addEventListener('click', () => { if (st.solved) return; st.placed = Object.assign({}, L.given); st.sel = null; A.snap(); updateTri(); });
    card.querySelector('[data-show]').addEventListener('click', showMe);
    updateTri();
  }
  function place(n, k) {
    const L = st.L;
    if (L.given[k] != null) return;
    for (const key in st.placed) if (st.placed[key] === n && L.given[key] == null) delete st.placed[key];
    st.placed[k] = n;
    A.note(n); A.snap();
    updateTri();
    const el = card.querySelector(`.slot[data-s="${k}"]`);
    el && gsap.fromTo(el, { scale: 1.35 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1,.45)' });
  }
  function sideSums() {
    const g = GEO[st.L.size];
    return g.sides.map((s) => { const v = s.map((k) => st.placed[k]); return { sum: v.reduce((a, b) => a + (b || 0), 0), full: v.every((x) => x != null) }; });
  }
  function updateTri() {
    const L = st.L, g = GEO[L.size];
    $$('.slot', card).forEach((el) => {
      const k = el.dataset.s, v = st.placed[k];
      el.textContent = v ?? '';
      el.classList.toggle('filled', v != null);
      el.classList.toggle('given', L.given[k] != null);
      el.style.background = v != null && L.given[k] == null ? `linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 55%),${COL[v]}` : '';
      el.setAttribute('aria-label', `${CORNERS.includes(k) ? 'Corner' : 'Middle'} circle, ${v != null ? 'holds ' + v : 'empty'}${L.given[k] != null ? ', fixed' : ''}`);
    });
    const used = new Set(Object.values(st.placed));
    $('#tray').innerHTML = Array.from({ length: L.size }, (_, i) => i + 1).filter((n) => !used.has(n))
      .map((n) => `<button type="button" class="chip ${st.sel === n ? 'sel' : ''}" data-n="${n}" style="--c:${COL[n]}" aria-label="Number ${n}" aria-pressed="${st.sel === n}">${n}</button>`).join('') || '<span class="count">All placed!</span>';
    const sums = sideSums();
    sums.forEach((s, i) => {
      const el = card.querySelector(`.sidesum[data-side="${i}"]`);
      const allFull = sums.every((x) => x.full), allSame = allFull && sums.every((x) => x.sum === sums[0].sum);
      const hit = L.mystery ? allSame : s.full && s.sum === L.target;
      el.innerHTML = `${s.sum}<small>${hit ? 'yes!' : L.mystery ? 'total' : 'of ' + L.target}</small>`;
      el.classList.toggle('hit', hit); el.classList.toggle('off', s.full && !hit);
      el.setAttribute('aria-label', `${SIDE_NAME[i]} total ${s.sum}`);
      if (hit && !st.hitSides[i]) { gsap.fromTo(el, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,.4)' }); A.chord(i); }
      st.hitSides[i] = hit;
    });
    if (Object.keys(st.placed).length === L.size && !st.solved) evaluate(sums);
  }
  function evaluate(sums) {
    const L = st.L;
    const ok = sums.every((s) => s.sum === L.target);
    const cs = CORNERS.reduce((a, k) => a + st.placed[k], 0);
    const arr = Object.entries(st.placed).map(([k, v]) => `${k}=${v}`).join(' ');
    if (ok) {
      st.solved = true;
      const stars = st.shown ? 1 : st.hints === 0 ? 3 : st.hints <= 2 ? 2 : 1;
      LF.log({ app: APP, id: L.id, prompt: `Magic triangle (${L.size}) sum ${L.target}`, answer: arr, correct: !st.shown, hints: st.hints, ms: Date.now() - st.t0, concept: 'Magic triangle: corners count twice', work: `corners sum ${cs}` });
      finishLevel(stars);
      if (!st.shown) LF.celebrate(['ZAP!', 'POW!', 'BOOM!', 'WOW!', 'KAPOW!'][idx % 5]);
      $('#fb').className = 'feedback good';
      if (L.mystery) { const tb = $('#targetBadge b'); tb.textContent = L.target; gsap.fromTo('#targetBadge', { scale: 1.6, rotation: -8 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'elastic.out(1,.4)' }); }
      $('#fb').innerHTML = `🎉 ${L.mystery ? (st.shown ? 'The magic number is ' : 'You found the magic number: ') + L.target + '!' : 'Every side makes ' + L.target + '!'} Corners: ${CORNERS.map((k) => st.placed[k]).join(' + ')} = ${cs}. ${nextBtn()}`;
      LF.say(st.shown ? `Here is one way. Corners add up to ${cs}. Study it, then try the next one!` : `Magic! All three sides make ${L.target}. Your corners add up to ${cs}.`, st.shown ? 'encourage' : 'celebrate');
      bindNext();
    } else {
      A.miss();
      const need = cornerSum(L);
      const off = sums.map((s, i) => ({ i, d: s.sum - L.target })).filter((x) => x.d !== 0);
      const o = off[0];
      const sorted = sums.map((x, i) => ({ i, s: x.sum })).sort((a, b) => b.s - a.s);
      const msg = L.mystery
        ? `Sides make ${sums.map((x) => x.sum).join(', ')}. Not the same yet! The ${SIDE_NAME[sorted[0].i]} is the biggest, so give it a smaller middle number.`
        : cs !== need
        ? `So close! Sides make ${sums.map((s) => s.sum).join(', ')}. Corners add to ${cs}. Try ${cs > need ? 'smaller' : 'bigger'} corner numbers.`
        : `Your corners are great! The ${SIDE_NAME[o.i]} is ${Math.abs(o.d)} too ${o.d > 0 ? 'big' : 'small'}. Swap two middle numbers.`;
      LF.log({ app: APP, id: L.id, prompt: `Magic triangle (${L.size}) sum ${L.target}`, answer: arr, correct: false, hints: st.hints, ms: Date.now() - st.t0, concept: 'Magic triangle: corners count twice',
        note: cs !== need ? 'Chose corners without using "corners count twice"' : 'Right corners, middles mismatched' });
      $('#fb').className = 'feedback try'; $('#fb').textContent = '🔍 ' + msg;
      LF.say(msg, 'encourage');
      off.forEach((x) => { const el = card.querySelector(`.sidesum[data-side="${x.i}"]`); el.classList.add('wiggle'); setTimeout(() => el.classList.remove('wiggle'), 800); });
    }
  }
  function hint() {
    const L = st.L; if (st.solved) return;
    st.hints++; A.tap();
    const S = sol(L), need = cornerSum(L);
    if (L.mystery && st.hints === 1) {
      const g = GEO[L.size];
      const big = g.sides.map((sd, i) => ({ i, c: S[sd[0]] + S[sd[sd.length - 1]], a: S[sd[0]], b: S[sd[sd.length - 1]] })).sort((x, y) => y.c - x.c)[0];
      const msg = `The ${SIDE_NAME[big.i]} has the biggest corners, ${big.a} and ${big.b}. So it needs the SMALLEST middle${L.size === 9 ? ' numbers' : ' number'}.`;
      LF.say(msg, 'think'); $('#fb').className = 'feedback info'; $('#fb').textContent = '💡 ' + msg;
      card.querySelector(`.sidesum[data-side="${big.i}"]`).classList.add('wiggle');
    } else if (L.mystery || st.hints >= 3) {
      const k = CORNERS.concat(Object.keys(S).filter((x) => !CORNERS.includes(x))).find((key) => st.placed[key] !== S[key] && L.given[key] == null);
      if (!k) return;
      for (const key in st.placed) if (st.placed[key] === S[k] && L.given[key] == null) delete st.placed[key];
      LF.say(`I'll place one for you: ${S[k]} goes here.`, 'encourage');
      place(S[k], k);
    } else if (st.hints === 1) {
      $$('.slot.corner', card).forEach((el) => el.classList.add('glow'));
      setTimeout(() => $$('.slot.glow', card).forEach((el) => el.classList.remove('glow')), 3500);
      LF.say('Corners sit on TWO sides, so they count twice. Choose the corners first!', 'think');
    } else if (st.hints === 2) {
      LF.say(`Secret: for this puzzle, the three corners add up to ${need}.`, 'think');
      $('#fb').className = 'feedback info'; $('#fb').textContent = `💡 Corners add up to ${need}. Then each side's middles fill the gap to ${L.target}.`;
    } else {
      const k = CORNERS.concat(Object.keys(S).filter((x) => !CORNERS.includes(x))).find((key) => st.placed[key] !== S[key] && L.given[key] == null);
      if (!k) return;
      for (const key in st.placed) if (st.placed[key] === S[k] && L.given[key] == null) delete st.placed[key];
      LF.say(`I'll place one for you: ${S[k]} goes here.`, 'encourage');
      place(S[k], k);
    }
  }
  function showMe() {
    if (st.solved) return;
    st.shown = true; st.hints += 3;
    st.placed = Object.assign({}, sol(st.L));
    updateTri();
  }

  /* drag & drop */
  function dragStart(e) {
    const chip = e.target.closest('.chip'); if (!chip || st.solved) return;
    const n = +chip.dataset.n, sx = e.clientX, sy = e.clientY;
    let ghost = null, over = null;
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
      if (!ghost) { ghost = chip.cloneNode(true); ghost.classList.add('ghost-chip'); document.body.appendChild(ghost); chip.style.opacity = '.3'; A.tap(); }
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const s = el && el.closest('.slot');
      if (s !== over) { over && over.classList.remove('over'); over = s; over && over.classList.add('over'); }
    };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (!ghost) return;
      ghost.remove(); chip.style.opacity = '';
      st.suppress = true; setTimeout(() => (st.suppress = false), 60);
      if (over) { over.classList.remove('over'); place(n, over.dataset.s); }
      st.sel = null;
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  /* ---------- Predict ---------- */
  function renderPredict(L) {
    card.innerHTML = head(L) + `<h2>🔮 Predict!</h2><p class="q-big">${esc(L.q)}</p>
      <div class="choices">${L.choices.map((c, i) => `<button class="btn big ghost choice" data-c="${i}">${esc(c)}</button>`).join('')}</div>
      <div class="feedback" id="fb"></div>`;
    LF.say(L.q, 'think');
    let tries = 0;
    card.querySelector('.choices').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]'); if (!b || st.solved) return;
      const c = +b.dataset.c; tries++;
      if (c === L.answer) {
        st.solved = true;
        b.classList.replace('ghost', 'mint');
        LF.log({ app: APP, id: L.id, prompt: L.q, answer: L.choices[c], correct: tries === 1, hints: tries - 1, ms: Date.now() - st.t0, concept: 'Magic triangle: corners count twice' });
        finishLevel(tries === 1 ? 3 : 2);
        LF.celebrate(tries === 1 ? 'BULLSEYE!' : 'GOT IT!');
        $('#fb').className = 'feedback good'; $('#fb').innerHTML = `✅ ${esc(L.why)} ${nextBtn()}`;
        LF.say(L.why, 'celebrate'); bindNext();
      } else {
        A.miss(); b.disabled = true;
        LF.log({ app: APP, id: L.id, prompt: L.q, answer: L.choices[c], correct: false, hints: 0, ms: Date.now() - st.t0, concept: 'Magic triangle: corners count twice', note: 'Prediction: ' + L.choices[c] });
        $('#fb').className = 'feedback try'; $('#fb').textContent = '🔍 Interesting! Let\'s investigate. ' + L.nudge;
        LF.say("Interesting! Let's investigate. " + L.nudge, 'encourage');
      }
    });
  }

  /* ---------- Name the Rule ---------- */
  function renderRule(L) {
    card.innerHTML = head(L) + `<h2>🧠 Name the Rule</h2>
      <div class="rule"><h3>CORNERS COUNT TWICE!</h3>
        <p style="font-weight:800;font-size:1.15rem;margin:.3em 0">Add up all three sides. Middles get counted once. Corners get counted <u>twice</u>, because they live on two sides.</p>
        <div class="rule-twice" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map((n) => `<span class="${n <= 3 ? '' : ''}">${n}</span>`).join('')}<span style="border:0;background:none">+</span>
          <span class="c">C</span><span class="c">C</span><span class="c">C</span></div>
        <p style="font-weight:800;font-size:1.15rem;margin:.6em 0 .2em">So: <b>small corners → small sides</b>. <b>Big corners → big sides.</b></p>
        <div class="math">corners 1, 2, 3 → sides make 9</div><br>
        <div class="math">corners 4, 5, 6 → sides make 12</div>
      </div>
      <details class="lead" style="margin-top:8px"><summary style="cursor:pointer">🤓 Grown-up shortcut (optional)</summary>
        1+2+3+4+5+6 = 21. Magic sum = (21 + corners) ÷ 3. Corners 1, 2, 3 → 27 ÷ 3 = 9.</details>
      <div class="actions"><button class="btn big blue" data-next>I've got it! ▶</button></div>`;
    LF.say('Here is the secret rule. Corners count twice, because each corner lives on two sides!', 'happy');
    gsap.fromTo(card.querySelectorAll('.rule .math'), { x: -40, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.35, delay: 0.3, duration: 0.5, ease: 'back.out(2)', onComplete: () => A.chord(1) });
    finishLevel(3); bindNext();
  }

  function finishApp() {
    prog.completed = true; LF.saveProgress('warmup', prog);
    const vals = LEVELS.map((l) => prog.stars[l.id] || 0);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    LF.log({ app: APP, id: 'complete', prompt: 'Completed Magic Triangle arcade', answer: `${avg} stars`, correct: true, hints: 0, ms: 0 });
    LF.complete({ title: 'ARCADE CLEARED!', stars: Math.max(1, avg), text: 'You discovered a real math rule: corners count twice. Next, the Balance Lab, where mystery boxes hide numbers!',
      next: '../discover/index.html', nextLabel: 'Next: Balance Lab',
      extra: [{ label: '↺ Play again', action: () => go(0) }, { label: '🏠 Hub', action: () => (location.href = '../index.html') }] });
  }

  /* ---------- Teacher solutions ---------- */
  function buildSolutions() {
    return LEVELS.filter((L) => L.type !== 'rule').map((L) => {
      if (L.type === 'predict') return { tier: L.tier, title: 'Prediction', q: esc(L.q) + '<br>Choices: ' + L.choices.map(esc).join(' / '), answer: esc(L.choices[L.answer]), steps: [esc(L.why)],
        misconception: 'Guessing without using the corner rule. Ask: “How many sides does a corner touch?”' };
      const S = sol(L), g = GEO[L.size], tot = total(L), cs = cornerSum(L);
      const steps = [
        `Add 1 to ${L.size}: total = ${tot}.`,
        `Adding the three sides counts every number once and each corner twice: 3 × ${L.target} = ${3 * L.target} = ${tot} + corners, so the corners add to ${cs}.`,
        `One choice: corners ${S.A}, ${S.B}, ${S.C} (sum ${cs}).`,
      ].concat(g.sides.map((s, i) => {
        const ends = S[s[0]] + S[s[s.length - 1]]; const mids = s.slice(1, -1).map((k) => S[k]);
        return `${SIDE_NAME[i][0].toUpperCase() + SIDE_NAME[i].slice(1)}: ${S[s[0]]} + ${S[s[s.length - 1]]} = ${ends}, so the middle${mids.length > 1 ? 's need' : ' needs'} ${L.target - ends} → ${mids.join(' + ')}.`;
      }));
      return { tier: L.tier, title: `${L.mystery ? 'Mystery sum (find it): ' : 'Magic sum '}${L.target} (${L.size} circles${Object.keys(L.given).length ? ', given ' + Object.entries(L.given).map(([k, v]) => k + '=' + v).join(', ') : ''})`,
        q: `Place ${L.size === 6 ? '1–6' : '1–9'} so every side adds to ${L.target}. (A = top, B = bottom-left, C = bottom-right corner.)`,
        answer: g.sides.map((s) => s.map((k) => S[k]).join('-')).join(' | '),
        steps, misconception: 'Putting the biggest numbers in the middles, or fixing one side at a time without planning the corners. Other arrangements (rotations/reflections) are also correct.' };
    });
  }

  /* ---------- start ---------- */
  LF.intro({
    title: 'MAGIC TRIANGLE', kicker: 'Warm-up Arcade · App 1 of 3',
    panels: ['Drag numbers onto a triangle', 'Make every side match', 'Crack the secret rule'],
    button: prog.idx ? 'Continue' : "Let's play",
    onStart: () => go(idx),
  });
  LF.say('Hi! I am Pip. Ready for a puzzle that grown-ups find tricky?', 'happy', false);
})();
