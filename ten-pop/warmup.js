/* Warm-up Arcade — TEN POP
   Friends of 10 → 12 → 15 → 20 → three-number friends.
   Concrete: dots on bubbles + a live ten-frame that shows the gap. */
(function () {
  'use strict';
  const { $, $$, esc, audio: A } = LF;
  const APP = 'Number Lab: Ten Pop';
  const KEY = 'tenpop';
  const COLS = ['#FFD23F', '#FF8DB3', '#8FB3FF', '#7EE6D6', '#FFB86B', '#C9A7FF', '#B6F07A', '#FF9E9E', '#9EE7FF'];

  const LEVELS = [
    { id: 'p1', tier: 'easy', type: 'pop', T: 10, n: 2, board: 6, goal: 3, dots: true, say: 'Pop two bubbles that make 10 together! Tap one bubble, then its friend.' },
    { id: 'q1', tier: 'easy', type: 'predict', a: 7, T: 10, choices: [2, 3, 4], ans: 3, say: 'The frame has 7 dots. How many more dots fill it up to 10?' },
    { id: 'p2', tier: 'easy', type: 'pop', T: 10, n: 2, board: 8, goal: 4, dots: true, say: 'More bubbles! Find the friends that make 10.' },
    { id: 'r1', tier: 'easy', type: 'rule', rule: 'ten' },
    { id: 'p3', tier: 'medium', type: 'pop', T: 10, n: 2, board: 8, goal: 5, dots: false, say: 'No dots now! Use the frame at the top to help you.' },
    { id: 'q2', tier: 'medium', type: 'predict', a: 6, T: 10, choices: [3, 4, 5], ans: 4, say: '6 dots. How many more to make 10?' },
    { id: 'p4', tier: 'medium', type: 'pop', T: 10, n: 2, board: 10, goal: 6, dots: false, say: 'Speedy friends of 10. Pop six pairs!' },
    { id: 'p5', tier: 'medium', type: 'pop', T: 12, n: 2, board: 8, goal: 5, dots: false, say: 'New target: 12! Find two bubbles that make 12.' },
    { id: 'q3', tier: 'medium', type: 'predict', a: 9, T: 12, choices: [2, 3, 4], ans: 3, say: '9 dots. How many more to make 12?' },
    { id: 'p6', tier: 'hard', type: 'pop', T: 15, n: 2, board: 8, goal: 5, dots: false, say: 'Target 15! Use the frame to see the gap.' },
    { id: 'r2', tier: 'hard', type: 'rule', rule: 'twenty' },
    { id: 'p7', tier: 'hard', type: 'pop', T: 20, n: 2, board: 8, goal: 5, dots: false, say: 'Friends of 20! Remember: 3 and 7 make 10, so 13 and 7 make 20.' },
    { id: 'q4', tier: 'hard', type: 'predict', a: 14, T: 20, choices: [4, 6, 16], ans: 6, say: '14 dots. How many more to make 20?' },
    { id: 'p8', tier: 'boss', type: 'pop', T: 10, n: 3, board: 9, goal: 4, dots: true, say: 'Boss round! Pop THREE bubbles that make 10 together.' },
    { id: 'p9', tier: 'boss', type: 'pop', T: 12, n: 3, board: 9, goal: 4, dots: false, say: 'Final boss! Three bubbles that make 12.' },
  ];

  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = r(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  function group(T, n) {
    if (n === 2) { const a = r(1, T - 1); return [a, T - a]; }
    let a, b, c;
    do { a = r(1, 8); b = r(1, 8); c = T - a - b; } while (c < 1 || c > 9);
    return [a, b, c];
  }

  const prog = LF.progress(KEY);
  let idx = Math.min(prog.idx || 0, LEVELS.length - 1);
  let st = {};
  let uid = 0;
  const card = $('#card');

  LF.chrome({ title: 'Ten Pop', icon: '🫧' });
  LF.teacher.appName = APP;

  function head(L) {
    const n = LEVELS.indexOf(L);
    return `<nav class="path" aria-label="Levels">${LEVELS.map((x, i) =>
      `<button type="button" data-go="${i}" class="${prog.done[x.id] ? 'done' : ''} ${i === n ? 'cur' : ''}" aria-label="Level ${i + 1}">${x.type === 'rule' ? '★' : i + 1}</button>`).join('')}</nav>
      <div class="card-head"><span class="tag ${L.tier}">${L.tier}</span><span class="count">Level ${n + 1} of ${LEVELS.length}</span></div>`;
  }
  card.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { A.tap(); go(+g.dataset.go); } });

  function go(i) {
    idx = Math.max(0, Math.min(LEVELS.length - 1, i));
    prog.idx = idx; LF.saveProgress(KEY, prog);
    LF.setProgress(Object.keys(prog.done).length / LEVELS.length);
    const L = LEVELS[idx];
    st = { L, sel: [], popped: 0, mistakes: 0, hints: 0, t0: Date.now(), solved: false, busy: false };
    ({ pop: renderPop, predict: renderPredict, rule: renderRule })[L.type](L);
    gsap.fromTo(card, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
    LF.centerPath(card);
  }
  function finish(stars) {
    const L = st.L; st.solved = true;
    prog.done[L.id] = true; prog.stars[L.id] = Math.max(prog.stars[L.id] || 0, stars);
    LF.saveProgress(KEY, prog); LF.setProgress(Object.keys(prog.done).length / LEVELS.length);
    $$('.path button')[idx]?.classList.add('done');
  }
  const nextBtn = () => `<button class="btn big mint" data-next>${idx === LEVELS.length - 1 ? 'Finish' : 'Next level'} ▶</button>`;
  function bindNext() {
    const b = card.querySelector('[data-next]'); if (!b) return;
    b.focus({ preventScroll: true });
    b.addEventListener('click', () => (idx === LEVELS.length - 1 ? finishApp() : go(idx + 1)));
  }
  const fb = (type, html) => { const f = $('#fb'); f.className = 'feedback ' + type; f.innerHTML = html; };

  /* ---------- ten-frame meter ---------- */
  function meterHTML(T, parts) {
    const cells = [];
    parts.forEach((p, pi) => { for (let i = 0; i < p; i++) cells.push('f' + pi); });
    const slots = Math.max(T, cells.length);
    let h = '';
    for (let i = 0; i < slots; i++) {
      const cls = [i < cells.length ? cells[i] : '', i >= T ? 'over' : '', i >= 10 && i < 15 ? 'ten2' : ''].join(' ');
      h += `<i class="${cls}"></i>`;
    }
    return `<div class="meter" role="img" aria-label="Frame of ${T}: ${cells.length} filled">${h}</div>`;
  }

  /* ---------- POP levels ---------- */
  function renderPop(L) {
    st.bubbles = [];
    for (let g = 0; g < L.board / L.n; g++) group(L.T, L.n).forEach((v) => st.bubbles.push({ id: ++uid, v }));
    shuffle(st.bubbles);
    card.innerHTML = head(L) + `
      <div class="row" style="justify-content:space-between">
        <h2>${L.n === 3 ? 'Pop THREE that make' : 'Pop pairs that make'} ${L.T}</h2>
        <div class="target" aria-label="Target ${L.T}">🎯 <b>${L.T}</b></div>
      </div>
      <div class="meter-wrap"><div id="meter"></div><div class="sumline" id="sumline" aria-live="polite"></div></div>
      <div class="popcount" id="popcount" aria-label="Pops"></div>
      <div class="bubbles" id="bubbles"></div>
      <div class="feedback info" id="fb">👆 Tap a bubble. The frame shows how many more you need.</div>
      <div class="hintbar"><button class="btn ghost" data-help>💡 Help me</button></div>`;
    LF.say(L.say, 'happy');
    $('#bubbles').addEventListener('click', (e) => { const b = e.target.closest('.bub'); if (b) tap(+b.dataset.id); });
    card.querySelector('[data-help]').addEventListener('click', help);
    drawPop();
  }
  function drawPop() {
    const L = st.L;
    $('#bubbles').innerHTML = st.bubbles.map((b) => {
      const k = st.sel.indexOf(b.id);
      return `<button type="button" class="bub ${k >= 0 ? 'sel s' + (k + 1) : ''}" data-id="${b.id}" style="--c:${COLS[b.v % COLS.length]};animation-delay:-${(b.id % 7) * 0.45}s" aria-label="${b.v}${k >= 0 ? ', selected' : ''}" aria-pressed="${k >= 0}">${b.v}${L.dots && b.v <= 10 ? `<span class="dots" aria-hidden="true">${'<i></i>'.repeat(b.v)}</span>` : ''}</button>`;
    }).join('');
    drawMeter();
    $('#popcount').innerHTML = Array.from({ length: L.goal }, (_, i) => `<i class="${i < st.popped ? 'on' : ''}"></i>`).join('');
  }
  function drawMeter() {
    const L = st.L, vals = st.sel.map((id) => st.bubbles.find((b) => b.id === id).v);
    const sum = vals.reduce((a, b) => a + b, 0);
    $('#meter').innerHTML = meterHTML(L.T, vals);
    $('#sumline').innerHTML = vals.length ? `${vals.join(' + ')}${vals.length < L.n && sum < L.T ? ' + ?' : ''}<small>${sum < L.T ? `need ${L.T - sum} more` : sum === L.T ? 'makes ' + L.T + '!' : 'too many!'}</small>` : `? + ?${L.n === 3 ? ' + ?' : ''}<small>= ${L.T}</small>`;
  }
  function tap(id) {
    const L = st.L;
    if (st.busy || st.solved) return;
    if (st.sel.includes(id)) { st.sel = st.sel.filter((x) => x !== id); A.snap(); drawPop(); return; }
    st.sel.push(id);
    const vals = st.sel.map((x) => st.bubbles.find((b) => b.id === x).v);
    const sum = vals.reduce((a, b) => a + b, 0);
    A.note(Math.min(14, (sum * 14) / L.T), 'kalimba');
    drawPop();
    const el = card.querySelector(`.bub[data-id="${id}"]`);
    el && gsap.fromTo(el, { scale: 1.3 }, { scale: 1.12, duration: 0.35, ease: 'back.out(3)' });
    if (sum === L.T && vals.length === L.n) return popGroup(vals);
    let msg = null;
    if (sum > L.T) msg = `${vals.join(' + ')} = ${sum}. That is ${sum - L.T} too many! Try a smaller friend.`;
    else if (vals.length === L.n) msg = `${vals.join(' + ')} = ${sum}. We need ${L.T - sum} more. Try a bigger one!`;
    else if (sum === L.T) msg = `${vals.join(' + ')} already makes ${L.T}! In this round we need exactly three bubbles.`;
    if (msg) {
      st.mistakes++; A.miss(); st.busy = true;
      fb('try', '🔍 ' + esc(msg)); LF.say(msg, 'encourage');
      LF.log({ app: APP, id: L.id, prompt: `Make ${L.T} with ${L.n}`, answer: vals.join('+'), correct: false, hints: st.hints, ms: Date.now() - st.t0, concept: `Number friends of ${L.T}`, note: sum > L.T ? 'Overshot the target' : 'Fell short of the target' });
      $$('.bub.sel', card).forEach((b) => b.classList.add('wiggle'));
      setTimeout(() => { st.busy = false; if (st.L === L) { st.sel = []; drawPop(); } }, 1100);
    } else if (vals.length === 1) {
      fb('info', `👍 ${vals[0]}! The frame shows <b>${L.T - sum}</b> empty spot${L.T - sum > 1 ? 's' : ''}. ${L.n === 3 ? 'Find two bubbles that fill them.' : 'Find the bubble that fills them.'}`);
      LF.say(`${vals[0]}. Find ${L.T - sum} more.`, 'think', false);
    } else fb('info', `👍 ${vals.join(' + ')} = ${sum}. Find <b>${L.T - sum}</b> more!`);
  }
  function popGroup(vals) {
    const L = st.L; st.busy = true;
    const ids = st.sel.slice();
    A.success();
    ids.forEach((id, i) => {
      const el = card.querySelector(`.bub[data-id="${id}"]`); if (!el) return;
      const rc = el.getBoundingClientRect();
      const f = document.createElement('div'); f.className = 'floaty'; f.textContent = ['POP!', 'PLINK!', 'BOP!'][i % 3];
      f.style.left = rc.left + rc.width / 2 + 'px'; f.style.top = rc.top + rc.height / 2 + 'px'; document.body.appendChild(f);
      gsap.fromTo(f, { scale: 0.3, opacity: 1 }, { scale: 1.2, y: -50, opacity: 0, duration: 0.9, ease: 'power2.out', onComplete: () => f.remove() });
      setTimeout(() => f.remove(), 1500);
      gsap.to(el, { scale: 1.5, opacity: 0, duration: 0.3, ease: 'power2.out' });
    });
    st.popped++;
    LF.log({ app: APP, id: L.id, prompt: `Make ${L.T} with ${L.n}`, answer: vals.join('+'), correct: true, hints: st.hints, ms: Date.now() - st.t0, concept: `Number friends of ${L.T}` });
    fb('good', `🎉 ${vals.join(' + ')} = ${L.T}!`);
    setTimeout(() => {
      if (st.L !== L) return;
      const fresh = group(L.T, L.n);
      st.bubbles = st.bubbles.map((b) => (ids.includes(b.id) ? { id: ++uid, v: fresh.shift(), fresh: true } : b));
      st.sel = []; st.busy = false;
      drawPop();
      $$('.bub', card).forEach((el) => { const b = st.bubbles.find((x) => x.id === +el.dataset.id); if (b && b.fresh) { gsap.fromTo(el, { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2.5)' }); b.fresh = false; } });
      if (st.popped >= L.goal) {
        const stars = st.mistakes <= 1 && st.hints === 0 ? 3 : st.mistakes <= 4 ? 2 : 1;
        finish(stars);
        LF.celebrate(['ZAP!', 'POW!', 'WHOOSH!', 'BOOM!'][idx % 4]);
        fb('good', `🏆 ${L.goal} pops! You know the friends of ${L.T}. ${nextBtn()}`);
        LF.say(`Brilliant! ${L.goal} pops. You know the friends of ${L.T}!`, 'celebrate');
        bindNext();
      }
    }, 450);
  }
  function findGroup(pool, need, n) {
    if (n === 1) { const b = pool.find((x) => x.v === need); return b ? [b] : null; }
    for (let i = 0; i < pool.length; i++) {
      const rest = findGroup(pool.slice(i + 1), need - pool[i].v, n - 1);
      if (rest) return [pool[i]].concat(rest);
    }
    return null;
  }
  function help() {
    const L = st.L; if (st.solved || st.busy) return;
    st.hints++; A.tap();
    const chosen = st.sel.map((id) => st.bubbles.find((b) => b.id === id));
    const sum = chosen.reduce((a, b) => a + b.v, 0);
    const pool = st.bubbles.filter((b) => !st.sel.includes(b.id));
    let found = findGroup(pool, L.T - sum, L.n - chosen.length);
    let msg;
    if (!chosen.length && found) { found = found.slice(0, 1); msg = `Try this bubble: ${found[0].v}. Then look for ${L.T - found[0].v} more.`; }
    else if (found) msg = `${sum} needs ${L.T - sum} more. Look for the glowing bubble${found.length > 1 ? 's' : ''}!`;
    else msg = `No bubbles fit with ${chosen.map((b) => b.v).join(' and ')}. Tap it again to put it back, then try another.`;
    fb('info', '💡 ' + esc(msg)); LF.say(msg, 'think');
    (found || []).forEach((b) => { const el = card.querySelector(`.bub[data-id="${b.id}"]`); if (el) { el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 3000); } });
  }

  /* ---------- PREDICT ---------- */
  function renderPredict(L) {
    card.innerHTML = head(L) + `<h2>🔮 How many more?</h2>
      <div class="meter-wrap"><div id="meter">${meterHTML(L.T, [L.a])}</div></div>
      <p class="q-big">${L.a} + <span style="color:var(--blue)">?</span> = ${L.T}</p>
      <div class="choices">${L.choices.map((c) => `<button class="btn big ghost choice" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="feedback" id="fb"></div>`;
    LF.say(L.say, 'think');
    let tries = 0;
    card.querySelector('.choices').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-c]'); if (!b || st.busy || st.solved) return;
      const c = +b.dataset.c; tries++; st.busy = true;
      for (let i = 1; i <= c; i++) { $('#meter').innerHTML = meterHTML(L.T, [L.a, i]); A.note(Math.min(14, ((L.a + i) * 14) / L.T), 'marimba'); await LF.wait(170); }
      const ok = c === L.ans;
      LF.log({ app: APP, id: L.id, prompt: `${L.a} + ? = ${L.T}`, answer: c, correct: ok && tries === 1, hints: tries - 1, ms: Date.now() - st.t0, concept: `Number friends of ${L.T}`, note: ok ? '' : c > L.ans ? 'Too many' : 'Too few' });
      if (ok) {
        finish(tries === 1 ? 3 : 2); b.classList.replace('ghost', 'mint');
        LF.celebrate(tries === 1 ? 'BULLSEYE!' : 'GOT IT!');
        fb('good', `✅ ${L.a} + ${c} = ${L.T}. The frame is full! ${nextBtn()}`);
        LF.say(`Yes! ${L.a} and ${c} make ${L.T}.`, 'celebrate'); bindNext();
      } else {
        A.miss(); b.disabled = true;
        const d = Math.abs(c - L.ans);
        const msg = c > L.ans ? `Look, ${c} is too many: ${d} dot${d > 1 ? 's' : ''} spill out of the frame!` : `${c} is not enough: there ${d > 1 ? 'are' : 'is'} still ${d} empty spot${d > 1 ? 's' : ''}.`;
        fb('try', '🔍 ' + msg); LF.say(msg, 'encourage');
        await LF.wait(1600);
        if (st.L === L) $('#meter').innerHTML = meterHTML(L.T, [L.a]);
      }
      st.busy = false;
    });
  }

  /* ---------- RULES ---------- */
  const mini = (a, b, cls = '') => `<span class="mini" aria-hidden="true">${`<i class="${cls}"></i>`.repeat(a)}${'<i class="b"></i>'.repeat(b)}</span>`;
  function renderRule(L) {
    const ten = `<h2>🧠 Name the Rule</h2><div class="rule"><h3>FRIENDS OF 10</h3>
      <p style="font-weight:800;font-size:1.15rem;margin:.3em 0">These pairs always fill a frame of 10:</p>
      <div class="ladder">${[1, 2, 3, 4, 5].map((a) => `<div class="lad"><span class="eqt">${a} + ${10 - a}</span>${mini(a, 10 - a)}</div>`).join('')}</div>
      <p style="font-weight:800;margin:.4em 0 0">Flip them too: 9 + 1, 8 + 2, 7 + 3, 6 + 4!</p></div>`;
    const twenty = `<h2>🧠 Name the Rule</h2><div class="rule"><h3>FRIENDS OF 20</h3>
      <p style="font-weight:800;font-size:1.15rem;margin:.3em 0">Add a TEN to one friend, and the pair makes 20!</p>
      <div class="ladder">
        <div class="lad"><span class="eqt">3 + 7 = 10</span>${mini(3, 7)}</div>
        <div class="lad"><span class="eqt">13 + 7 = 20</span><span style="display:grid;gap:3px">${mini(10, 0, 'g')}${mini(3, 7)}</span></div>
      </div>
      <p style="font-weight:800;margin:.4em 0 0">So 14 + 6, 18 + 2 and 11 + 9 all make 20.</p></div>`;
    card.innerHTML = head(L) + (L.rule === 'ten' ? ten : twenty) + `<div class="actions"><button class="btn big blue" data-next>Got it! ▶</button></div>`;
    LF.say(L.rule === 'ten' ? 'These are the friends of 10. They always fill the frame!' : 'Add a ten to one friend, and the pair makes 20!', 'happy');
    gsap.fromTo(card.querySelectorAll('.lad'), { x: -40, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.18, duration: 0.4, ease: 'back.out(2)' });
    $$('.lad', card).forEach((_, i) => setTimeout(() => A.note(4 + i), 200 + i * 180));
    finish(3); bindNext();
  }

  function finishApp() {
    prog.completed = true; LF.saveProgress(KEY, prog);
    const vals = LEVELS.map((l) => prog.stars[l.id] || 0);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    LF.log({ app: APP, id: 'complete', prompt: 'Completed Ten Pop', answer: `${avg} stars`, correct: true, hints: 0, ms: 0 });
    LF.complete({ title: 'POP CHAMPION!', stars: Math.max(1, avg), text: 'You know the friends of 10, 12, 15 and 20. Next station: the Mystery Box, where a box hides a number!',
      next: '../mystery-box/index.html', nextLabel: 'Next station: Mystery Box',
      extra: [{ label: '↺ Play again', action: () => go(0) }, { label: '🏠 Hub', action: () => (location.href = '../index.html') }] });
  }

  /* ---------- Teacher solutions ---------- */
  LF.teacher.solutions = LEVELS.filter((L) => L.type !== 'rule').map((L) => {
    if (L.type === 'predict') return { tier: L.tier, title: `${L.a} + ? = ${L.T}`, q: `Ten-frame shows ${L.a}. How many more to make ${L.T}? (${L.choices.join(', ')})`, answer: L.ans,
      steps: [`Count the empty spots in the frame, or count on from ${L.a} to ${L.T}.`, `${L.a} + ${L.ans} = ${L.T}.`], misconception: 'Choosing the number shown (or the target) instead of the gap.' };
    const pairs = L.n === 2 ? Array.from({ length: Math.floor(L.T / 2) }, (_, i) => `${i + 1} + ${L.T - i - 1}`).join(', ')
      : `any three numbers adding to ${L.T}, e.g. ${L.T === 10 ? '1 + 2 + 7, 2 + 3 + 5, 3 + 3 + 4' : '2 + 3 + 7, 4 + 4 + 4, 1 + 5 + 6'}`;
    return { tier: L.tier, title: `Pop ${L.goal} ${L.n === 3 ? 'triples' : 'pairs'} making ${L.T}`, q: `Bubbles are random each time. Tap ${L.n} bubbles that add to ${L.T}.`, answer: pairs,
      steps: ['Pick a bubble. The ten-frame fills with that many dots and shows the gap.', L.n === 2 ? `Find its friend: the number that fills the gap to ${L.T}.${L.T === 20 ? ' Strategy: 13 + 7 = 20 because 3 + 7 = 10, plus a ten.' : ''}` : 'Then find two bubbles that fill the remaining gap together.'],
      misconception: L.n === 2 ? 'Counting the dots shown instead of the empty spots; mixing friends of 10 and 20 (e.g. 13 + 3).' : 'Stopping at two numbers that already make the target.' };
  });

  LF.intro({
    title: 'TEN POP', kicker: 'Number Lab · Station 2 of 3',
    panels: ['Tap two bubbles', 'Make 10 together', 'POP! Then go bigger'],
    button: prog.idx ? 'Continue' : "Let's pop", onStart: () => go(idx),
  });
  LF.say('Hi! I am Pip. Some numbers are best friends. Let us find them!', 'happy', false);
})();
