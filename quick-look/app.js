/* Number Lab · Station 1 — QUICK LOOK
   Subitizing + smart grouping (inspired by ten-frames, dot cards and The Grapes of Math).
   Dots flash, the child says how many, then sees the groups ("5 and 2 make 7"). */
(function () {
  'use strict';
  const { $, esc, audio: A } = LF;
  const GC = ['#FF4F8B', '#2F6BFF', '#14B8A6', '#FFB020'];
  const PIPS = { 1: [[0.5, 0.5]], 2: [[0.25, 0.25], [0.75, 0.75]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], 4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], 6: [[0.25, 0.22], [0.75, 0.22], [0.25, 0.5], [0.75, 0.5], [0.25, 0.78], [0.75, 0.78]] };

  const die = (n, x, y, s, g, r) => ({ dots: PIPS[n].map(([a, b]) => ({ x: x + a * s, y: y + b * s, g, r })), rects: [{ x, y, w: s, h: s, rx: s * 0.18 }] });
  const frame = (n, x, y, cell, gsplit) => {
    const dots = [], rects = [];
    for (let k = 0; k < 10; k++) { const cx = x + (k % 5) * cell, cy = y + ((k / 5) | 0) * cell; rects.push({ x: cx, y: cy, w: cell, h: cell, rx: 2 }); if (k < n) dots.push({ x: cx + cell / 2, y: cy + cell / 2, g: k < gsplit ? 0 : 1, r: cell * 0.33 }); }
    return { dots, rects };
  };
  function layout(type, rnd) {
    if (type === 'mixed') type = LF.pick(rnd, ['dice', 'twodice', 'frame', 'frame20', 'groups']);
    if (type === 'dice') { const n = LF.rint(rnd, 1, 6); const d = die(n, 62, 12, 76, 0, 8); return { n, groups: [n], ...d }; }
    if (type === 'frame') { const n = LF.rint(rnd, 3, 10); const f = frame(n, 25, 20, 30, 5); return { n, groups: n > 5 ? [5, n - 5] : [n], ...f }; }
    if (type === 'twodice') { const a = LF.rint(rnd, 2, 6), b = LF.rint(rnd, 1, 6); const d1 = die(a, 18, 14, 72, 0, 7), d2 = die(b, 110, 14, 72, 1, 7); return { n: a + b, groups: [a, b], dots: d1.dots.concat(d2.dots), rects: d1.rects.concat(d2.rects) }; }
    if (type === 'frame20') { const n = LF.rint(rnd, 11, 20); const f1 = frame(10, 12, 34, 17, 10), f2 = frame(n - 10, 104, 34, 17, 0); f2.dots.forEach((d) => (d.g = 1)); return { n, groups: [10, n - 10], dots: f1.dots.concat(f2.dots), rects: f1.rects.concat(f2.rects) }; }
    // groups: clusters like The Grapes of Math
    let sizes;
    do { const k = LF.rint(rnd, 2, 3); sizes = Array.from({ length: k }, () => LF.rint(rnd, 2, 5)); } while (sizes.reduce((a, b) => a + b, 0) < 7);
    const slots = LF.shuffle(rnd, [[14, 8], [76, 50], [138, 8], [76, 4], [14, 52], [138, 52]]).slice(0, sizes.length);
    const dots = []; sizes.forEach((s, i) => die(s, slots[i][0], slots[i][1], 44, i, 6).dots.forEach((d) => dots.push(d)));
    return { n: sizes.reduce((a, b) => a + b, 0), groups: sizes, dots, rects: [] };
  }
  const roundOf = (L, k) => (L.cache = L.cache || {})[k] || (L.cache[k] = layout(L.gen, LF.rng(L.seed + ':' + k)));

  const flash = {
    title: (L) => ({ dice: 'Dice Flash', frame: 'Ten-Frame Flash', twodice: 'Double Dice', frame20: 'Twenty Frames', groups: 'Grape Groups', mixed: 'Lightning Round' })[L.gen],
    concept: 'Seeing amounts in groups (subitizing)',
    render(L, c) {
      let k = 0, attempt = 0, state = 'flash', R = null, timer = null;
      const res = [];
      c.stage.innerHTML = `<h2>Quick Look! 👀</h2><p class="lead">Dots appear for <b>${(L.ms / 1000).toFixed(1)} seconds</b>. Don't count one by one: look for groups!</p>
        <div class="rounds" id="rounds"></div><div class="timer"><i id="tbar"></i></div>
        <div class="flash-box"><svg id="svg" viewBox="0 0 200 100" aria-hidden="true"></svg><div class="cover" id="cover" hidden>?</div></div>
        <div class="groupsay" id="gs" aria-live="polite"></div><div id="ans"></div>`;
      const svg = $('#svg'), cover = $('#cover'), gs = $('#gs');
      const drawDots = (color) => {
        svg.innerHTML = R.rects.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.rx}" fill="#fffdf7" stroke="#1B1B2F" stroke-width="1.6"/>`).join('') +
          R.dots.map((d) => `<circle cx="${d.x}" cy="${d.y}" r="${d.r}" fill="${color ? GC[d.g % GC.length] : '#1B1B2F'}" stroke="#1B1B2F" stroke-width="1.2"/>`).join('');
      };
      const drawRounds = () => ($('#rounds').innerHTML = Array.from({ length: L.rounds }, (_, i) => `<i class="${res[i] || (i === k ? 'cur' : '')}"></i>`).join(''));
      const showFlash = () => {
        state = 'flash'; cover.hidden = true; gs.textContent = ''; drawDots(false);
        A.note(4); gsap.fromTo('#tbar', { width: '100%' }, { width: '0%', duration: L.ms / 1000, ease: 'none' });
        clearTimeout(timer);
        timer = setTimeout(() => { if (c.solved) return; cover.hidden = false; state = 'answer'; c.fb('info', '🤔 How many dots did you see?'); }, L.ms);
      };
      const reveal = () => {
        cover.hidden = true; drawDots(true); gsap.set('#tbar', { width: '0%' });
        gs.innerHTML = R.groups.length > 1 ? R.groups.map((g, i) => `<b style="background:${GC[i]}33">${g}</b>`).join(' and ') + ` make <b>${R.n}</b>` : `<b>${R.n}</b>`;
        R.groups.forEach((g, i) => setTimeout(() => A.note(3 + g), i * 220));
      };
      let answerUI;
      const buildAnswers = () => {
        if (L.mode === 'choice') {
          const rnd = LF.rng(L.seed + 'c' + k);
          const opts = LF.shuffle(rnd, [R.n - 1, R.n, R.n + 1].map((x) => (x < 1 ? R.n + 2 : x)));
          $('#ans').innerHTML = `<div class="answer-row">${opts.map((x) => `<button type="button" class="btn big ghost" data-v="${x}">${x}</button>`).join('')}</div>`;
        } else if (!answerUI) { $('#ans').innerHTML = '<div class="center" id="padhost"></div>'; answerUI = LF.numpad($('#padhost'), { onSubmit: (g) => { answerUI.clear(); answer(g); }, label: 'How many dots' }); }
      };
      const next = () => {
        k++;
        if (k >= L.rounds) { const ok = res.filter((x) => x === 'ok').length; drawRounds(); return c.win(`You saw ${ok} of ${L.rounds} at a glance!`, { answer: `${ok}/${L.rounds}` }); }
        start();
      };
      const answer = (g) => {
        if (state !== 'answer' || c.solved) return;
        if (g === R.n) {
          res[k] = attempt === 0 ? 'ok' : 'no'; drawRounds(); state = 'done';
          c.log({ prompt: `Flash: ${R.n} dots (${R.groups.join('+')})`, answer: g, correct: attempt === 0, note: attempt ? 'Needed a second look' : '' });
          reveal(); A.success(); c.good(R.groups.length > 1 ? `Yes! ${R.groups.join(' and ')} make ${R.n}.` : `Yes! ${R.n}.`);
          setTimeout(next, 1900);
        } else if (attempt === 0) {
          attempt++; c.miss(`Hmm, not ${g}. Let's look again! Find the groups.`, g < R.n ? 'Undercounted' : 'Overcounted', g);
          setTimeout(() => { if (!c.solved) showFlash(); }, 900);
        } else {
          res[k] = 'no'; drawRounds(); state = 'done'; reveal();
          c.miss(`It was ${R.n}. ${R.groups.length > 1 ? `See the groups: ${R.groups.join(' and ')}.` : ''}`, 'Missed after second look', g);
          setTimeout(next, 2800);
        }
      };
      $('#ans').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) answer(+b.dataset.v); });
      function start() { R = roundOf(L, k); attempt = 0; drawRounds(); buildAnswers(); showFlash(); c.fb('info', `👀 Round ${k + 1} of ${L.rounds}. Watch!`); }
      c.say(L.say || 'Get ready to look fast! Look for groups, not single dots.', 'happy');
      setTimeout(() => { if (!c.solved) start(); }, 900);
      c.cleanup = () => { clearTimeout(timer); answerUI && answerUI.destroy(); };
      c.onHelp = (h) => {
        if (state === 'flash') return c.nudge('Watch the dots first!');
        if (h % 2 === 1) { c.nudge('Here they come again. Look for groups!'); showFlash(); }
        else { drawDots(true); cover.hidden = true; c.nudge(R.groups.length > 1 ? `See the colours? ${R.groups.length} groups. Add them up!` : 'Look at the dice pattern.'); setTimeout(() => { if (state === 'answer') cover.hidden = false; }, 1600); }
      };
      c.onShow = () => { state = 'done'; reveal(); res[k] = 'no'; drawRounds(); c.nudge(`There are ${R.n} dots. Next one!`, 'encourage'); setTimeout(() => { c.shown = true; next(); }, 2200); };
    },
    solution(L) {
      return { q: `${L.rounds} flashes (${L.ms / 1000}s each), type: ${flash.title(L)}`, answer: Array.from({ length: L.rounds }, (_, k) => roundOf(L, k).n).join(', '),
        steps: Array.from({ length: L.rounds }, (_, k) => { const r = roundOf(L, k); return `Round ${k + 1}: ${r.groups.join(' + ')} = ${r.n}`; }),
        misconception: 'Counting dots one by one (too slow) instead of seeing groups like 5 and 2.' };
    },
  };

  const levels = [
    { id: 'f1', tier: 'easy', kind: 'flash', gen: 'dice', mode: 'choice', ms: 2500, rounds: 5, say: 'Dice flash! How many dots on the dice?' },
    { id: 'f2', tier: 'easy', kind: 'flash', gen: 'frame', mode: 'choice', ms: 2500, rounds: 5, say: 'Ten frame flash! A full row is 5.' },
    { id: 'rg', tier: 'easy', kind: 'rule', html: '<h3>LOOK FOR GROUPS!</h3><p style="font-weight:800;font-size:1.2rem">Don\'t count one by one. Grab groups with your eyes!</p><p class="math">●●●●● ●● → 5 and 2 make 7</p><p style="font-weight:800">A full ten-frame row is always 5. A full frame is 10.</p>', say: 'Look for groups! A full row is 5. Five and two make seven.' },
    { id: 'f3', tier: 'medium', kind: 'flash', gen: 'twodice', mode: 'pad', ms: 2500, rounds: 5, say: 'Two dice! See each one, then add.' },
    { id: 'f4', tier: 'medium', kind: 'flash', gen: 'frame', mode: 'pad', ms: 1500, rounds: 5, say: 'Faster ten frames. Look at the empty spots too!' },
    { id: 'f5', tier: 'hard', kind: 'flash', gen: 'frame20', mode: 'pad', ms: 2500, rounds: 5, say: 'Two frames! The first one is full: that is 10. Then add the rest.' },
    { id: 'f6', tier: 'hard', kind: 'flash', gen: 'groups', mode: 'pad', ms: 3000, rounds: 5, say: 'Grape groups! Find each little group and add them.' },
    { id: 'f7', tier: 'boss', kind: 'flash', gen: 'mixed', mode: 'pad', ms: 1600, rounds: 5, say: 'Lightning round! Everything, super fast!' },
    { id: 'f8', tier: 'boss', kind: 'flash', gen: 'groups', mode: 'pad', ms: 1800, rounds: 5, say: 'Final boss: quick grape groups!' },
  ];

  LF.runner({
    key: 'quicklook', app: 'Number Lab: Quick Look', title: 'Quick Look', icon: '👀', levels, remixable: true,
    kinds: { flash },
    intro: { title: 'QUICK LOOK', color: 'var(--blue)', kicker: 'Number Lab · Station 1 of 3', panels: ['Dots flash fast', 'Spot the groups', 'Say how many'], button: 'Ready, look!' },
    greet: 'Eyes ready? Numbers are going to flash!',
    finish: { title: 'EAGLE EYES!', text: 'You can see numbers in groups. Next station: Ten Pop, the friends of 10!', next: '../ten-pop/index.html', nextLabel: 'Next station: Ten Pop' },
  });
  void esc;
})();
