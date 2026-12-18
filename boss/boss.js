/* Practice & Boss Battle — SHAPE CODE
   Picture algebra: every shape hides a number. Tinker with dials (guess & check),
   every clue line lights up when true, then answer the final question. Boss tier hides the checker. */
(function () {
  'use strict';
  const { $, $$, esc, audio: A } = LF;
  const APP = 'Boss: Shape Code';
  const SYM = { A: '▲', B: '●', C: '■', D: '★' };
  const NAME = { A: 'triangle', B: 'circle', C: 'square', D: 'star' };
  const SVG = {
    A: '<svg viewBox="0 0 40 40"><path d="M20 4L37 35H3Z" fill="#FFD23F" stroke="#1B1B2F" stroke-width="3.5" stroke-linejoin="round"/></svg>',
    B: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#FF4F8B" stroke="#1B1B2F" stroke-width="3.5"/></svg>',
    C: '<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="5" fill="#2F6BFF" stroke="#1B1B2F" stroke-width="3.5"/></svg>',
    D: '<svg viewBox="0 0 40 40"><path d="M20 3l5 10.5 11.5 1.6-8.3 8 2 11.4L20 29l-10.2 5.5 2-11.4-8.3-8L15 13.5z" fill="#14B8A6" stroke="#1B1B2F" stroke-width="3.2" stroke-linejoin="round"/></svg>',
  };
  const P = (tier, lines, ask, vals, why, h) => ({ tier, lines, ask, vals, why, h });
  const PUZZLES = [
    P('easy', ['A+A=6', 'A+B=10'], 'B', { A: 3, B: 7 }, ['A + A = 6: two equal parts of 6, so A = 3.', '3 + B = 10, so B = 7.'], 'Two triangles make 6. Split 6 into two equal parts.'),
    P('easy', ['B+B=10', 'B+C=12'], 'C', { B: 5, C: 7 }, ['B + B = 10, so B = 5.', '5 + C = 12, so C = 7.'], 'Two circles make 10. What is half of 10?'),
    P('easy', ['C+C+C=9', 'C+A=8'], 'A+A', { C: 3, A: 5 }, ['Three equal squares make 9, so C = 3.', '3 + A = 8, so A = 5.', 'A + A = 5 + 5 = 10.'], 'Three equal squares make 9. Share 9 into 3.'),
    P('easy', ['A+A=14', 'A-3=B'], 'A+B', { A: 7, B: 4 }, ['A + A = 14, so A = 7.', '7 − 3 = 4, so B = 4.', 'A + B = 7 + 4 = 11.'], 'Find the triangle first. Then take 3 away.'),
    P('easy', ['B+B=8', 'C+B=B+B+B'], 'C', { B: 4, C: 8 }, ['B + B = 8, so B = 4.', 'Take one circle off both sides of line 2: C = B + B = 8.'], 'In line 2, both sides have a circle. Take one off each side!'),
    P('easy', ['A+5=12', 'A+A=B'], 'B', { A: 7, B: 14 }, ['A + 5 = 12, so A = 7.', 'B = 7 + 7 = 14.'], 'What plus 5 makes 12?'),
    P('medium', ['A+A=8', 'A+B=10', 'B+C=9'], 'C', { A: 4, B: 6, C: 3 }, ['A = 4 (half of 8).', '4 + B = 10, so B = 6.', '6 + C = 9, so C = 3.'], 'Chain it! Solve line 1, then use it in line 2, then line 3.'),
    P('medium', ['B+B+B=12', 'B+C=11', 'C-A=5'], 'A', { B: 4, C: 7, A: 2 }, ['B = 12 ÷ 3 = 4.', '4 + C = 11, so C = 7.', '7 − A = 5, so A = 2.'], 'Three circles make 12. Then follow the chain.'),
    P('medium', ['C+C=C+6', 'C+A=10'], 'A+A+C', { C: 6, A: 4 }, ['Take a square off both sides of line 1: C = 6.', '6 + A = 10, so A = 4.', 'A + A + C = 4 + 4 + 6 = 14.'], 'Line 1 has a square on both sides. Take one away from each side.'),
    P('medium', ['A+B=10', 'A+A=8', 'B+B+C=15'], 'C', { A: 4, B: 6, C: 3 }, ['Start with line 2: A = 4.', 'Line 1: 4 + B = 10, so B = 6.', 'Line 3: 6 + 6 + C = 15, so C = 3.'], 'Line 1 has two different shapes. Start where only ONE kind of shape lives.'),
    P('medium', ['D+D+D=15', 'D+A=D+2'], 'A+D', { D: 5, A: 2 }, ['D = 15 ÷ 3 = 5.', 'Line 2: take a star off both sides, so A = 2.', 'A + D = 2 + 5 = 7.'], 'In line 2 a star is on both sides. What is left?'),
    P('medium', ['B+B=6', 'A+A+B=13'], 'A', { B: 3, A: 5 }, ['B = 3.', 'A + A + 3 = 13, so A + A = 10, so A = 5.'], 'After you find the circle, take it away from 13. What do the two triangles make?'),
    P('medium', ['C+B=12', 'C=B+B'], 'C', { B: 4, C: 8 }, ['Swap C for B + B in line 1: B + B + B = 12.', 'So B = 4, and C = 4 + 4 = 8.'], 'A square is worth two circles. So line 1 is really circle + circle + circle!'),
    P('medium', ['A+A+A+A=20', 'A+B=B+B'], 'B+A', { A: 5, B: 5 }, ['A = 20 ÷ 4 = 5.', 'Line 2: take a circle off both sides: A = B, so B = 5.', 'B + A = 10.'], 'In line 2, take one circle off both sides. What does it say?'),
    P('hard', ['A+B=9', 'A-B=1'], 'A', { A: 5, B: 4 }, ['Two numbers add to 9 and are 1 apart.', 'Try pairs: 5 + 4 = 9 and 5 − 4 = 1.', 'So A = 5 (B = 4).'], 'Guess and check with the dials: two numbers that add to 9 and are 1 apart.'),
    P('hard', ['A+B=12', 'A=B+B'], 'B', { A: 8, B: 4 }, ['Swap A for B + B: B + B + B = 12.', 'B = 4 (and A = 8).'], 'A triangle is worth two circles. Rewrite line 1 with circles only.'),
    P('hard', ['A+B=10', 'B+C=13', 'A+C=11'], 'A+B+C', { A: 4, B: 6, C: 7 }, ['Add all three lines: each shape appears twice: 2 × (A+B+C) = 34.', 'So A + B + C = 17. (A = 4, B = 6, C = 7.)'], 'Every shape appears in exactly two lines. What if you add all three lines together?'),
    P('hard', ['A+A+B=11', 'A+B+B=13'], 'A+B', { A: 3, B: 5 }, ['Add both lines: 3 triangles + 3 circles = 24.', 'So one triangle + one circle = 24 ÷ 3 = 8.', '(A = 3, B = 5.)'], 'Put both lines together. How many triangles and circles do you get?'),
    P('hard', ['D+D=20', 'C+C=D', 'C+D+A=20'], 'A', { D: 10, C: 5, A: 5 }, ['D = 10.', 'C + C = 10, so C = 5.', '5 + 10 + A = 20, so A = 5.'], 'Start with the stars, then the squares.'),
    P('hard', ['A+B=11', 'A-B=3', 'B+C=C+C'], 'C', { A: 7, B: 4, C: 4 }, ['A and B add to 11 and are 3 apart: 7 and 4.', 'Line 3: take a square off both sides: B = C.', 'So C = 4.'], 'Line 3 is sneaky: take one square off both sides.'),
    P('hard', ['A+A=B', 'B+B=C', 'A+B+C=14'], 'C', { A: 2, B: 4, C: 8 }, ['B is two triangles; C is two circles = four triangles.', 'A + B + C = 1 + 2 + 4 = 7 triangles = 14.', 'A = 2, B = 4, C = 8.'], 'Turn everything into triangles. How many triangles is line 3?'),
    P('hard', ['D+D+D=A+A', 'A=D+3'], 'D', { D: 6, A: 9 }, ['Swap each A for D + 3: D + D + D = D + 3 + D + 3.', 'Take two stars off both sides: D = 6.', '(A = 9.)'], 'Replace every triangle with “star + 3”. Then take stars off both sides.'),
    P('boss', ['A+A+A=B+B', 'B-A=2'], 'A+B', { A: 4, B: 6 }, ['Circle is 2 more than triangle.', 'Try A = 4, B = 6: 12 = 12 ✔.', 'A + B = 10.'], 'The circle is 2 more than the triangle. Try pairs like (1,3), (2,4), (3,5)…'),
    P('boss', ['A+B=13', 'B+C=9', 'A+C=12'], 'A+B+C', { A: 8, B: 5, C: 4 }, ['Add all lines: 2 × (A+B+C) = 34.', 'A + B + C = 17.'], 'You have seen this trick before: add all three lines.'),
    P('boss', ['C+C+C+C=C+12', 'C+D=10'], 'D', { C: 4, D: 6 }, ['Take a square off both sides: 3 squares = 12, so C = 4.', '4 + D = 10, so D = 6.'], 'Line 1 has a square on both sides.'),
    P('boss', ['A+B=B+B+B', 'A+B=12'], 'B', { A: 8, B: 4 }, ['Both lines start with A + B, so B + B + B = 12.', 'B = 12 ÷ 3 = 4 (and A = 8).'], 'Both lines have triangle + circle on one side. So both right sides are equal!'),
    P('boss', ['A+A=B+B+B', 'A+B=10'], 'A', { A: 6, B: 4 }, ['Try pairs that add to 10: (6,4): 12 = 12 ✔.', 'A = 6.'], 'List pairs that add to 10 and test line 1 with the dials.'),
  ];
  PUZZLES.forEach((p, i) => (p.id = 'q' + (i + 1)));

  /* ---------- tiny expression engine ---------- */
  const tok = (s) => s.match(/[A-D]|\d+|[+\-=]/g);
  function evalSide(tokens, v) {
    let sum = 0, sign = 1;
    for (const t of tokens) {
      if (t === '+') sign = 1; else if (t === '-') sign = -1;
      else { const x = /\d/.test(t) ? +t : v[t]; if (x == null) return null; sum += sign * x; }
    }
    return sum;
  }
  function evalLine(line, v) { const [l, r] = line.split('='); const a = evalSide(tok(l), v), b = evalSide(tok(r), v); return a == null || b == null ? null : { a, b }; }
  const shapesOf = (p) => [...new Set((p.lines.join('') + p.ask).match(/[A-D]/g))].sort();
  const pretty = (s) => s.replace(/\b[A-D]\b/g, (c) => SYM[c]).replace(/-/g, ' − ').replace(/\+/g, ' + ').replace(/=/g, ' = ');
  const render = (s) => tok(s).map((t) => (/[A-D]/.test(t) ? `<span class="shp" role="img" aria-label="${NAME[t]}">${SVG[t]}</span>` : `<span>${t === '-' ? '−' : t}</span>`)).join('');
  const speakable = (s) => tok(s).map((t) => (/[A-D]/.test(t) ? NAME[t] : t === '+' ? 'plus' : t === '-' ? 'minus' : t === '=' ? 'equals' : t)).join(' ');
  // self-check data integrity
  PUZZLES.forEach((p) => p.lines.forEach((l) => { const r = evalLine(l, p.vals); if (!r || r.a !== r.b) console.error('Bad puzzle', p.id, l); }));

  /* ---------- state ---------- */
  const prog = LF.progress('boss');
  let idx = Math.min(prog.idx || 0, PUZZLES.length - 1);
  let st = {};
  const card = $('#card');
  const bossTotal = PUZZLES.filter((p) => p.tier === 'boss').length;

  LF.chrome({ title: 'Shape Code', icon: '🔷' });
  LF.teacher.appName = APP;
  LF.teacher.solutions = PUZZLES.map((p) => ({
    tier: p.tier, title: p.lines.map(pretty).join('  ;  '), q: `Clues: ${p.lines.map(pretty).map(esc).join(', ')}. Find ${esc(pretty(p.ask))}.`,
    answer: `${evalSide(tok(p.ask), p.vals)} &nbsp;(${Object.entries(p.vals).map(([k, v]) => SYM[k] + ' = ' + v).join(', ')})`,
    steps: p.why.map((w) => esc(pretty(w))),
    misconception: p.tier === 'hard' || p.tier === 'boss' ? 'Trying to solve one line alone when the lines must be combined (substitute or add lines).' : 'Forgetting to use the value found in an earlier line, or answering with a shape value instead of the final question.',
  }));

  const robot = `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="12" y="14" width="36" height="30" rx="8" fill="#2F6BFF" stroke="#fff" stroke-width="3"/><circle cx="24" cy="28" r="5" fill="#FFD23F"/><circle cx="36" cy="28" r="5" fill="#FFD23F"/><rect x="22" y="36" width="16" height="4" rx="2" fill="#fff"/><line x1="30" y1="14" x2="30" y2="5" stroke="#fff" stroke-width="3"/><circle cx="30" cy="5" r="4" fill="#FF4F8B"/><rect x="18" y="44" width="24" height="10" rx="3" fill="#FF4F8B" stroke="#fff" stroke-width="3"/></svg>`;

  function head(p) {
    const n = PUZZLES.indexOf(p);
    return `<nav class="path" aria-label="Puzzles">${PUZZLES.map((x, i) =>
      `<button type="button" data-go="${i}" class="${prog.done[x.id] ? 'done' : ''} ${i === n ? 'cur' : ''}" aria-label="Puzzle ${i + 1}">${i + 1}</button>`).join('')}</nav>
      <div class="card-head"><span class="tag ${p.tier}">${p.tier}</span><span class="count">Code ${n + 1} of ${PUZZLES.length}</span></div>`;
  }
  card.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { A.tap(); go(+g.dataset.go); } });

  function go(i) {
    idx = Math.max(0, Math.min(PUZZLES.length - 1, i));
    prog.idx = idx; LF.saveProgress('boss', prog);
    LF.setProgress(Object.keys(prog.done).filter((k) => !k.startsWith('x')).length / PUZZLES.length);
    if (st.pad) st.pad.destroy();
    const p = PUZZLES[idx];
    st = { p, v: {}, hints: 0, tries: 0, t0: Date.now(), solved: false, shown: false, boss: p.tier === 'boss' };
    shapesOf(p).forEach((k) => (st.v[k] = null));
    draw();
    gsap.fromTo(card, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
    LF.centerPath(card);
  }
  function bossHP() { const done = PUZZLES.filter((x) => x.tier === 'boss' && prog.done[x.id]).length; return Math.max(0, bossTotal - done); }

  function draw() {
    const p = st.p;
    card.innerHTML = head(p) + (st.boss ? `<div class="bossbar">${robot}<div style="flex:1"><b>RIDDLE ROBOT</b><div class="hp" role="img" aria-label="Boss energy ${bossHP()} of ${bossTotal}"><i style="width:${(bossHP() / bossTotal) * 100}%"></i></div></div></div>` : '') + `
      <h2>${st.boss ? '🤖 The robot jammed your checker!' : 'Crack the Shape Code'}</h2>
      <p class="lead">${st.boss ? 'Clue lines will NOT light up. Pure reasoning. You can do it!' : 'Every shape hides a number. Turn the dials until every clue lights up ✓.'}</p>
      <div class="boss-grid"><div>
        <div id="clues">${p.lines.map((l, i) => `<div class="clue" data-l="${i}"><span class="ln">${i + 1}</span>${render(l)}<span class="st" aria-live="polite">…</span></div>`).join('')}</div>
        <div class="dials" id="dials">${shapesOf(p).map((k) => `<div class="dial" data-k="${k}"><span class="shp" role="img" aria-label="${NAME[k]}">${SVG[k]}</span>
          <button type="button" data-d="-1" aria-label="${NAME[k]} down">−</button><span class="v" tabindex="0" role="spinbutton" aria-label="${NAME[k]} value" aria-valuemin="0" aria-valuemax="20">?</span><button type="button" data-d="1" aria-label="${NAME[k]} up">+</button></div>`).join('')}</div>
      </div><div class="center">
        <div class="ask" aria-label="Question">${render(p.ask)}<span>=</span><span class="q" id="askq">?</span></div>
        <div id="pad"></div>
      </div></div>
      <div class="feedback info" id="fb">${st.boss ? '🧠 Work it out step by step. Dials still help you think!' : '💡 Start with a clue that has only ONE kind of shape.'}</div>
      <div class="hintbar"><button class="btn ghost" data-hint>💡 Hint</button><button class="btn ghost" data-show>👀 Worked solution</button></div>
      <div id="worked"></div>`;
    LF.say(st.boss ? 'Boss battle! The robot jammed the checker. Use your brain power!' : `Crack the code! Find ${speakable(p.ask)}.`, st.boss ? 'think' : 'happy');
    st.pad = LF.numpad($('#pad'), { onSubmit: answer, label: 'Final answer' });
    $('#dials').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) bump(b.closest('.dial').dataset.k, +b.dataset.d); });
    $('#dials').addEventListener('keydown', (e) => {
      const v = e.target.closest('.v'); if (!v) return;
      const k = v.closest('.dial').dataset.k;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); bump(k, 1); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); bump(k, -1); }
    });
    card.querySelector('[data-hint]').addEventListener('click', hint);
    card.querySelector('[data-show]').addEventListener('click', showWorked);
    updateClues();
  }
  function bump(k, d) {
    if (st.solved) return;
    const cur = st.v[k];
    st.v[k] = Math.max(0, Math.min(20, cur == null ? (d > 0 ? 1 : 0) : cur + d));
    A.note(st.v[k] % 15, 'kalimba');
    const el = card.querySelector(`.dial[data-k="${k}"] .v`);
    gsap.fromTo(el, { y: d > 0 ? -10 : 10, scale: 1.3 }, { y: 0, scale: 1, duration: 0.3, ease: 'back.out(3)' });
    updateClues();
  }
  function updateClues() {
    shapesOf(st.p).forEach((k) => { const el = card.querySelector(`.dial[data-k="${k}"] .v`); el.textContent = st.v[k] ?? '?'; el.setAttribute('aria-valuenow', st.v[k] ?? 0); });
    st.p.lines.forEach((l, i) => {
      const row = card.querySelector(`.clue[data-l="${i}"]`), s = row.querySelector('.st');
      const r = evalLine(l, st.v);
      const wasOk = row.classList.contains('ok');
      row.classList.remove('ok', 'bad');
      if (st.boss && !st.solved) { s.textContent = '🔒'; return; }
      if (!r) { s.textContent = '…'; return; }
      if (r.a === r.b) { row.classList.add('ok'); s.textContent = `${r.a} = ${r.b} ✓`; if (!wasOk) { A.chord(i); gsap.fromTo(row, { scale: 1.04 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1,.4)' }); } }
      else { row.classList.add('bad'); s.textContent = `${r.a} ≠ ${r.b}`; }
    });
  }
  function answer(g) {
    if (st.solved) return;
    const p = st.p, correct = evalSide(tok(p.ask), p.vals);
    st.tries++;
    const allOk = p.lines.every((l) => { const r = evalLine(l, st.v); return r && r.a === r.b; });
    const dialAns = evalSide(tok(p.ask), st.v);
    const ok = g === correct;
    let note = '';
    if (!ok) note = Object.values(p.vals).includes(g) ? 'Gave a shape value instead of the final question' : allOk && dialAns != null && g !== dialAns ? 'Correct shape values, slip in final calculation' : allOk ? 'Final step error' : 'Clue lines not all satisfied';
    LF.log({ app: APP, id: p.id, prompt: p.lines.map(pretty).join(' ; ') + ' → ' + pretty(p.ask), answer: g, correct: ok && !st.shown, hints: st.hints, ms: Date.now() - st.t0,
      concept: p.tier === 'easy' ? 'Picture equations: one unknown at a time' : p.tier === 'medium' ? 'Chaining & cancelling equal shapes' : 'Combining equations (substitute / add lines)',
      work: 'dials: ' + Object.entries(st.v).map(([k, v]) => SYM[k] + '=' + (v ?? '?')).join(' '), note });
    if (ok) {
      st.solved = true;
      Object.assign(st.v, p.vals); updateClues();
      $('#askq').textContent = g;
      const stars = st.shown ? 1 : st.hints === 0 && st.tries === 1 ? 3 : 2;
      prog.done[p.id] = true; prog.stars[p.id] = Math.max(prog.stars[p.id] || 0, stars); LF.saveProgress('boss', prog);
      LF.setProgress(Object.keys(prog.done).filter((k) => !k.startsWith('x')).length / PUZZLES.length);
      $$('.path button')[idx]?.classList.add('done');
      if (st.boss) {
        const hp = card.querySelector('.hp i'); if (hp) hp.style.width = (bossHP() / bossTotal) * 100 + '%';
        gsap.fromTo('.bossbar svg', { x: -8 }, { x: 8, duration: 0.06, repeat: 7, yoyo: true });
        LF.celebrate(bossHP() === 0 ? 'K.O.!' : 'POW!');
      } else LF.celebrate(['ZAP!', 'CRACKED!', 'BOOM!', 'GENIUS!', 'WHAM!'][idx % 5]);
      const last = idx === PUZZLES.length - 1;
      $('#fb').className = 'feedback good';
      $('#fb').innerHTML = `🎉 ${esc(pretty(p.ask))} = ${g}! Code: ${Object.entries(p.vals).map(([k, v]) => SYM[k] + ' = ' + v).join(', ')} <button class="btn big mint" data-next>${last ? 'Finish' : 'Next code'} ▶</button>`;
      LF.say(`Code cracked! ${speakable(p.ask)} is ${g}.`, 'celebrate');
      const nb = card.querySelector('[data-next]'); nb.focus({ preventScroll: true });
      nb.addEventListener('click', () => (last ? finishApp() : go(idx + 1)));
    } else {
      A.miss(); st.pad.clear();
      const msg = note === 'Correct shape values, slip in final calculation'
        ? `Your shape values are right! Now check the last step: ${pretty(p.ask)} with your dials makes ${dialAns}.`
        : note === 'Gave a shape value instead of the final question'
          ? `That is one shape's value. The question asks for ${pretty(p.ask)}. Use your values!`
          : `Interesting! Not yet. ${st.boss ? 'Check each clue in your head.' : 'Make every clue line light up green first.'}`;
      $('#fb').className = 'feedback try'; $('#fb').textContent = '🔍 ' + msg;
      LF.say(msg.replace(/[▲●■★]/g, (c) => NAME[Object.keys(SYM).find((k) => SYM[k] === c)]), 'encourage');
    }
  }
  function hint() {
    if (st.solved) return;
    st.hints++; A.tap();
    const p = st.p;
    $$('.clue', card).forEach((c) => c.classList.remove('focus'));
    if (st.hints === 1) {
      const i = p.lines.findIndex((l) => new Set(l.match(/[A-D]/g)).size === 1);
      if (i >= 0) {
        card.querySelector(`.clue[data-l="${i}"]`).classList.add('focus');
        const msg = `Start with clue ${i + 1}: it has only one kind of shape.`;
        $('#fb').className = 'feedback info'; $('#fb').textContent = '💡 ' + msg; LF.say(msg, 'think'); return;
      }
    }
    $('#fb').className = 'feedback info'; $('#fb').textContent = '💡 ' + p.h;
    LF.say(p.h, 'think');
  }
  function showWorked() {
    if (st.solved) return;
    st.shown = true; st.hints += 2;
    $('#worked').innerHTML = `<ol class="worked">${st.p.why.map((w) => `<li>${esc(pretty(w))}</li>`).join('')}</ol>`;
    LF.say('Here is the worked solution. Read it step by step, then type the answer.', 'encourage');
  }

  /* ---------- Endless training (fresh numbers every round) ---------- */
  function training() {
    const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const T = [
      () => { const a = r(2, 9), b = r(1, 9); return P('easy', [`A+A=${2 * a}`, `A+B=${a + b}`], 'B', { A: a, B: b }, [`A = ${a}`, `B = ${b}`], 'Half first, then the gap.'); },
      () => { const a = r(1, 6), b = r(1, 8), c = r(1, 9); return P('medium', [`A+A+A=${3 * a}`, `A+B=${a + b}`, `B+C=${b + c}`], 'C', { A: a, B: b, C: c }, [`A = ${a}`, `B = ${b}`, `C = ${c}`], 'Chain the clues.'); },
      () => { let a = r(3, 12), b = r(1, a - 1); return P('hard', [`A+B=${a + b}`, `A-B=${a - b}`], 'A+A', { A: a, B: b }, [`A = ${a}, B = ${b}`, `A + A = ${2 * a}`], 'Two numbers: their total and their gap. Guess and check!'); },
      () => { const b = r(2, 6), a = 2 * b; return P('hard', [`A=B+B`, `A+B=${a + b}`], 'A', { A: a, B: b }, [`A + B = three circles = ${a + b}`, `B = ${b}, A = ${a}`], 'Swap the triangle for two circles.'); },
      () => { const a = r(2, 9), c = r(1, 9); return P('medium', [`C+C=C+${c}`, `C+A=${c + a}`], 'A', { C: c, A: a }, [`C = ${c}`, `A = ${a}`], 'Take one square off both sides.'); },
    ];
    const set = Array.from({ length: 10 }, (_, i) => T[i % T.length]());
    set.forEach((p, i) => { p.id = 'x' + Date.now() + i; p.tier = 'bonus'; });
    PUZZLES.push(...set);
    go(PUZZLES.length - set.length);
  }

  function finishApp() {
    prog.completed = true; LF.saveProgress('boss', prog);
    const vals = PUZZLES.filter((p) => p.tier !== 'bonus').map((p) => prog.stars[p.id] || 0);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    LF.log({ app: APP, id: 'complete', prompt: 'Completed Shape Code', answer: `${avg} stars`, correct: true, hints: 0, ms: 0 });
    LF.complete({ title: 'BOSS DEFEATED!', stars: Math.max(1, avg), text: 'You cracked 27 codes, including ones that teenagers find tricky. You think like a mathematician!',
      next: '../index.html', nextLabel: 'Back to the hub',
      extra: [{ label: '🎲 Endless training: 10 new codes', action: training }, { label: '↺ Replay', action: () => go(0) }] });
  }

  LF.intro({
    title: 'SHAPE CODE', color: 'var(--yellow)', kicker: 'Practice & Boss Battle · App 3 of 3',
    panels: ['Shapes hide numbers', 'Easy → Medium → Hard', 'Defeat the Riddle Robot'],
    button: prog.idx ? 'Continue' : 'Start cracking', onStart: () => go(idx),
  });
  LF.say('Secret agents only! Every shape hides a number.', 'happy', false);
})();
