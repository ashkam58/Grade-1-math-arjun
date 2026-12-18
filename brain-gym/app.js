/* App 1 — BRAIN GYM (logic warm-up)
   Styles inspired by: Which One Doesn't Belong?, Lollipop Logic, Building Thinking Skills, Mind Benders.
   All puzzles are original and generated from fixed seeds (so the teacher view can show every answer). */
(function () {
  'use strict';
  const { esc, audio: A } = LF;

  /* ---------- picture tokens ---------- */
  const COLORS = { red: '#FF4F8B', blue: '#2F6BFF', yellow: '#FFD23F', green: '#14B8A6' };
  const SHAPES = {
    circle: '<circle cx="20" cy="20" r="16"/>',
    square: '<rect x="5" y="5" width="30" height="30" rx="4"/>',
    triangle: '<path d="M20 3L37 35H3Z"/>',
    star: '<path d="M20 2l5 11 12 1.6-9 8.3 2.4 12L20 29l-10.4 5.9 2.4-12-9-8.3L15 13z"/>',
  };
  const ATTRS = { color: Object.keys(COLORS), shape: Object.keys(SHAPES), size: ['big', 'small'], count: [1, 2, 3] };
  const LABEL = { color: '🎨 Colour', shape: '🔷 Shape', size: '📏 Size', count: '🔢 How many' };
  const svg = (shape, color, px) => `<svg viewBox="0 0 40 40" width="${px}" height="${px}" aria-hidden="true"><g fill="${COLORS[color]}" stroke="#1B1B2F" stroke-width="3" stroke-linejoin="round">${SHAPES[shape]}</g></svg>`;
  const tokHTML = (t, k = 1) => { const c = t.count || 1; const px = (t.size === 'small' ? 30 : 58) * (c > 2 ? 0.8 : 1) * k; return `<span class="tok">${Array.from({ length: c }, () => svg(t.shape, t.color, Math.round(px))).join('')}</span>`; };
  const tokName = (t) => `${(t.count || 1) > 1 ? t.count + ' ' : 'one '}${t.size} ${t.color} ${t.shape}${(t.count || 1) > 1 ? 's' : ''}`;
  const tokKey = (t) => [t.shape, t.color, t.size, t.count || 1].join('-');
  const word = (a, v) => (a === 'count' ? `group of ${v}` : String(v));

  /* ================= ODD ONE OUT ================= */
  const odd = {
    title: (L) => (L.mode === 'wodb' ? 'Every One Is Odd!' : 'Odd One Out'),
    concept: 'Sorting by colour, shape, size and number',
    gen(L) {
      if (L.data) return L.data;
      const rnd = LF.rng(L.seed);
      const base = { color: LF.pick(rnd, ATTRS.color), shape: LF.pick(rnd, ATTRS.shape), size: 'big', count: 1 };
      const other = (a, v) => LF.pick(rnd, ATTRS[a].filter((x) => x !== v));
      let items;
      if (L.mode === 'wodb') {
        items = ['color', 'shape', 'size', 'count'].map((a) => Object.assign({}, base, { [a]: other(a, base[a]) }));
      } else {
        items = [0, 1, 2, 3].map(() => Object.assign({}, base));
        items[0][L.odd] = other(L.odd, base[L.odd]);
        if (L.mode === 'reason') {
          const d = L.distract; const v2 = other(d, base[d]);
          const pat = LF.shuffle(rnd, [0, 0, 1, 1]);
          items.forEach((it, i) => (it[d] = pat[i] ? v2 : base[d]));
        }
      }
      LF.shuffle(rnd, items);
      return (L.data = { items });
    },
    unique: (items, i, a) => items.filter((x) => x[a] === items[i][a]).length === 1,
    validAttrs(items, i) { return Object.keys(ATTRS).filter((a) => odd.unique(items, i, a)); },
    desc: (t, a) => (a === 'count' ? `only one with ${t.count} shape${t.count > 1 ? 's' : ''}` : a === 'size' ? `only ${t.size} one` : a === 'color' ? `only ${t.color} one` : `only ${t.shape}`),
    render(L, c) {
      const { items } = odd.gen(L);
      const found = new Set(); let sel = null;
      c.stage.innerHTML = `<h2>${L.mode === 'wodb' ? `Find ${L.find} different odd ones!` : 'Which one does not belong?'}</h2>
        <p class="lead">${L.mode === 'single' ? 'Tap the one that is different.' : 'Tap one, then tell me WHY it is different.'}</p>
        <div class="odd-grid">${items.map((t, i) => `<button type="button" class="odd-tile" data-i="${i}" aria-label="${tokName(t)}">${tokHTML(t)}<span class="badge"></span></button>`).join('')}</div>
        <div class="reasons" id="reasons" hidden>${Object.keys(ATTRS).map((a) => `<button type="button" class="btn ghost reason" data-a="${a}">${LABEL[a]}</button>`).join('')}</div>`;
      c.say(L.mode === 'wodb' ? `Tricky! Every picture can be the odd one, for a different reason. Find ${L.find}!` : L.mode === 'single' ? 'One of these is not like the others. Which one?' : 'Which one does not belong? Tap it, then tell me why.', 'think');
      c.fb('info', L.mode === 'single' ? '👀 Look at colour, shape, size and how many.' : '👆 Tap a picture first.');
      const tiles = () => [...c.stage.querySelectorAll('.odd-tile')];
      const markFound = (i, a) => { found.add(i); const el = tiles()[i]; el.classList.add('found'); el.querySelector('.badge').textContent = '✓ ' + LABEL[a].split(' ')[1]; };
      c.stage.addEventListener('click', (e) => {
        if (c.solved) return;
        const tile = e.target.closest('.odd-tile'); const rb = e.target.closest('.reason');
        if (tile) {
          const i = +tile.dataset.i; A.note(4 + i * 2);
          if (L.mode === 'single') {
            const va = odd.validAttrs(items, i);
            if (va.length) return c.win(`Yes! It is the ${odd.desc(items[i], va[0])}.`, { answer: tokName(items[i]) });
            return c.miss('That one has twins! Look for the picture that is different from all the others.', 'Picked an item that matches others', tokName(items[i]));
          }
          if (found.has(i)) return c.nudge('You already found that one! Pick a different picture.');
          sel = i; tiles().forEach((t, k) => t.classList.toggle('sel', k === i));
          c.stage.querySelector('#reasons').hidden = false;
          c.fb('info', '🤔 Why is it different? Tap a reason.'); c.say('Why is it different?', 'think', false);
        } else if (rb) {
          if (sel == null) return c.nudge('First tap a picture.');
          const a = rb.dataset.a, t = items[sel];
          if (odd.unique(items, sel, a)) {
            if (L.mode === 'reason') { tiles()[sel].classList.add('found'); return c.win(`Yes! It is the ${odd.desc(t, a)}.`, { answer: `${tokName(t)} – ${a}` }); }
            markFound(sel, a); A.success();
            c.stage.querySelector('#reasons').hidden = true; tiles()[sel].classList.remove('sel'); sel = null;
            if (found.size >= L.find) return c.win(`Amazing! You found ${L.find} odd ones, each for a different reason.`, { answer: [...found].map((i) => tokName(items[i])).join(', ') });
            return c.good(`Yes! The ${odd.desc(t, a)}. Now find a DIFFERENT odd one! (${found.size} of ${L.find})`);
          }
          const same = items.filter((x, k) => k !== sel && x[a] === t[a]).length;
          c.miss(same ? `Hmm, ${same} other picture${same > 1 ? 's are' : ' is'} ${a === 'count' ? 'also a ' + word(a, t[a]) : 'also ' + word(a, t[a])}. Try another reason, or another picture!` : 'Try a different reason!', `Wrong reason: ${a}`, `${tokName(t)} – ${a}`);
        }
      });
      c.onHelp = (n) => {
        const i = items.findIndex((_, k) => !found.has(k) && odd.validAttrs(items, k).length);
        const el = tiles()[i]; el.classList.add('glow'); setTimeout(() => el.classList.remove('glow'), 3000);
        if (n === 1) c.nudge(L.mode === 'single' ? 'Look at the glowing one. Is it different?' : 'Look closely at the glowing one. What is special about it?');
        else c.nudge(`It is the ${odd.desc(items[i], odd.validAttrs(items, i)[0])}! Tap it, then tap ${LABEL[odd.validAttrs(items, i)[0]]}.`);
      };
      c.onShow = () => { items.forEach((t, i) => { const va = odd.validAttrs(items, i); if (va.length) markFound(i, va[0]); }); c.win('Here are the odd ones, each with its reason.'); };
    },
    solution(L) {
      const { items } = odd.gen(L);
      const valid = items.map((t, i) => ({ t, va: odd.validAttrs(items, i) })).filter((x) => x.va.length);
      return { q: `Pictures: ${items.map(tokName).join(' | ')}`, answer: valid.map((x) => `${tokName(x.t)} (${x.va.join(', ')})`).join('; '),
        steps: valid.map((x) => `${tokName(x.t)} is the ${odd.desc(x.t, x.va[0])}.`).concat(L.mode === 'wodb' ? [`The child needs ${L.find} different odd ones, each with a correct reason.`] : []),
        misconception: 'Picking a picture that only looks a bit different without naming the feature; giving a reason that another picture shares.' };
    },
  };

  /* ================= PATTERN TRAIN ================= */
  const pattern = {
    title: (L) => (L.nums ? 'Number Train' : 'Pattern Train'),
    concept: 'Repeating and growing patterns',
    gen(L) {
      if (L.data) return L.data;
      const rnd = LF.rng(L.seed);
      if (L.nums) {
        const vals = L.blanks.map((b) => L.nums[b]);
        const pool = new Set(vals);
        vals.forEach((v) => [v + 1, v - 1, v + 2, v - 2].forEach((x) => x >= 0 && pool.size < vals.length + 3 && pool.add(x)));
        return (L.data = { seq: L.nums.slice(), choices: LF.shuffle(rnd, [...pool]) });
      }
      const letters = [...new Set(L.unit)];
      const combos = LF.shuffle(rnd, ATTRS.shape.flatMap((s) => ATTRS.color.map((c) => ({ shape: s, color: c, size: 'big', count: 1 }))));
      const used = new Set(), map = {};
      for (const ch of letters) { const t = combos.find((x) => !used.has(x.shape) && !used.has(x.color)); used.add(t.shape); used.add(t.color); map[ch] = t; }
      const decoy = combos.find((x) => !Object.values(map).some((m) => tokKey(m) === tokKey(x)));
      const seq = Array.from({ length: L.len }, (_, i) => map[L.unit[i % L.unit.length]]);
      return (L.data = { seq, choices: LF.shuffle(rnd, Object.values(map).concat([decoy])) });
    },
    cell: (x) => (typeof x === 'number' ? String(x) : tokHTML(x, 0.7)),
    same: (a, b) => (typeof a === 'number' ? a === b : tokKey(a) === tokKey(b)),
    name: (x) => (typeof x === 'number' ? String(x) : `${x.color} ${x.shape}`),
    rule(L) {
      const s = L.nums; const d = s.slice(1).map((v, i) => v - s[i]);
      if (d.every((x) => x === d[0])) return d[0] > 0 ? `add ${d[0]} each time` : `take away ${-d[0]} each time`;
      return `the jumps grow: ${d.map((x) => '+' + x).join(', ')}`;
    },
    render(L, c) {
      const { seq, choices } = pattern.gen(L);
      const filled = new Set();
      const order = L.blanks.slice().sort((a, b) => a - b);
      c.stage.innerHTML = `<h2>${L.nums ? 'What numbers ride the train?' : 'What comes next on the train?'}</h2>
        <p class="lead">${L.nums ? 'Find the jump from car to car.' : 'Find the part that repeats.'} Tap the answer to fill the <b>?</b> car.</p>
        <div class="train" id="train"></div>
        <div class="palette" id="pal">${choices.map((x, i) => `<button type="button" class="pal" data-i="${i}" aria-label="${pattern.name(x)}">${pattern.cell(x)}</button>`).join('')}</div>`;
      c.say(L.nums ? 'Number train! Look at how the numbers jump. What goes in the empty car?' : 'Pattern train! Say the pattern out loud. What comes next?', 'think');
      let jumps = false, unit = false;
      const draw = () => {
        const cur = order.find((b) => !filled.has(b));
        c.stage.querySelector('#train').innerHTML = '<span class="engine" aria-hidden="true">🚂</span>' + seq.map((x, i) => {
          const blank = L.blanks.includes(i) && !filled.has(i);
          const j = jumps && i > 0 && !blank && !(L.blanks.includes(i - 1) && !filled.has(i - 1)) ? `<span class="jump">${seq[i] - seq[i - 1] > 0 ? '+' : ''}${seq[i] - seq[i - 1]}</span>` : '';
          return `<div class="car ${blank ? 'blank' : ''} ${i === cur ? 'cur' : ''} ${unit && !L.nums && i < L.unit.length ? 'unit' : ''}">${j}${blank ? '?' : pattern.cell(x)}</div>`;
        }).join('');
      };
      draw();
      c.stage.querySelector('#pal').addEventListener('click', (e) => {
        const b = e.target.closest('.pal'); if (!b || c.solved) return;
        const cur = order.find((x) => !filled.has(x)); if (cur == null) return;
        const pick = choices[+b.dataset.i];
        if (pattern.same(pick, seq[cur])) {
          filled.add(cur); A.note(3 + (cur % 10)); draw();
          if (filled.size === order.length) return c.win(L.nums ? `Yes! The rule is: ${pattern.rule(L)}.` : 'Choo choo! You found the pattern!', { answer: order.map((i) => pattern.name(seq[i])).join(', ') });
          c.good('Yes! Now the next empty car.');
        } else {
          b.classList.add('wiggle'); setTimeout(() => b.classList.remove('wiggle'), 700);
          c.miss(L.nums ? 'Not quite. Look at the jump between two cars next to each other.' : `Say it out loud: ${L.unit.split('').map((ch) => pattern.name(seq[L.unit.indexOf(ch)])).join(', ')}… What comes next?`, L.nums ? 'Number pattern rule not found' : 'Repeating unit not found', pattern.name(pick));
        }
      });
      c.onHelp = (n) => {
        if (n === 1) {
          if (L.nums) { jumps = true; draw(); c.nudge('Look at the little jump labels above the cars!'); }
          else { unit = true; draw(); c.nudge(`The pink cars are the part that repeats: ${L.unit.split('').map((ch) => pattern.name(seq[L.unit.indexOf(ch)])).join(', ')}.`); }
        } else {
          const cur = order.find((x) => !filled.has(x));
          const i = choices.findIndex((x) => pattern.same(x, seq[cur]));
          const el = c.stage.querySelectorAll('.pal')[i]; el.classList.add('glow'); setTimeout(() => el.classList.remove('glow'), 3000);
          c.nudge(`The glowing one goes in the empty car: ${pattern.name(seq[cur])}.`);
        }
      };
      c.onShow = () => { order.forEach((i) => filled.add(i)); draw(); c.win(L.nums ? `The rule: ${pattern.rule(L)}.` : 'Here is the finished train.'); };
    },
    solution(L) {
      const { seq } = pattern.gen(L);
      return { q: 'Train: ' + seq.map((x, i) => (L.blanks.includes(i) ? '?' : pattern.name(x))).join(' → '), answer: L.blanks.map((i) => pattern.name(seq[i])).join(', '),
        steps: L.nums ? [`Rule: ${pattern.rule(L)}.`, `Fill the gaps: ${L.blanks.map((i) => seq[i]).join(', ')}.`] : [`The repeating unit is ${L.unit} (${L.unit.split('').map((ch) => pattern.name(seq[L.unit.indexOf(ch)])).join(', ')}).`, 'Say the pattern aloud and continue it.'],
        misconception: L.nums ? 'Adding 1 every time instead of finding the real jump.' : 'Copying the last car instead of continuing the repeating unit.' };
    },
  };

  /* ================= PICTURE ANALOGIES ================= */
  const analogy = {
    title: () => 'Picture Analogy',
    concept: 'Analogies: same change, new object',
    apply(t, tr) {
      const o = Object.assign({}, t);
      tr.forEach((x) => {
        if (x === 'size') o.size = o.size === 'big' ? 'small' : 'big';
        else if (x === 'count+1') o.count = (o.count || 1) + 1;
        else if (x === 'double') o.count = (o.count || 1) * 2;
        else { const [k, v] = x.split(':'); o[k] = v; }
      });
      return o;
    },
    say(t, tr) {
      return tr.map((x) => (x === 'size' ? (t.size === 'big' ? 'got smaller' : 'got bigger') : x === 'count+1' ? 'got one more' : x === 'double' ? 'doubled' : x.startsWith('color') ? `turned ${x.split(':')[1]}` : `became a ${x.split(':')[1]}`)).join(' and ');
    },
    gen(L) {
      if (L.data) return L.data;
      const rnd = LF.rng(L.seed);
      const b = analogy.apply(L.a, L.t), d = analogy.apply(L.c, L.t);
      const cands = [L.c, analogy.apply(L.c, L.t.slice(0, 1)), analogy.apply(L.c, ['size']), analogy.apply(L.c, ['count+1']), analogy.apply(L.c, [`color:${L.c.color === 'red' ? 'blue' : 'red'}`])];
      const seen = new Set([tokKey(d)]); const opts = [d];
      for (const x of cands) { if (opts.length >= 3) break; if (!seen.has(tokKey(x))) { seen.add(tokKey(x)); opts.push(x); } }
      return (L.data = { b, d, opts: LF.shuffle(rnd, opts) });
    },
    render(L, c) {
      const { b, d, opts } = analogy.gen(L);
      const change = analogy.say(L.a, L.t);
      c.stage.innerHTML = `<h2>Same change, new picture!</h2>
        <div class="analogy">
          <div class="pair"><div class="tile">${tokHTML(L.a, 0.8)}</div><span class="arrow">➜</span><div class="tile">${tokHTML(b, 0.8)}</div></div>
          <div class="pair"><span class="as">so…</span></div>
          <div class="pair"><div class="tile">${tokHTML(L.c, 0.8)}</div><span class="arrow">➜</span><div class="tile q" id="qtile">?</div></div>
        </div>
        <div class="opts">${opts.map((o, i) => `<button type="button" class="opt" data-i="${i}" aria-label="${tokName(o)}">${tokHTML(o, 0.7)}</button>`).join('')}</div>`;
      c.say('The first picture changed into the second. Do the same change to the third picture!', 'think');
      c.stage.querySelector('.opts').addEventListener('click', (e) => {
        const bt = e.target.closest('.opt'); if (!bt || c.solved) return;
        const o = opts[+bt.dataset.i];
        if (tokKey(o) === tokKey(d)) {
          c.stage.querySelector('#qtile').innerHTML = tokHTML(d, 0.8); c.stage.querySelector('#qtile').classList.remove('q');
          c.win(`Yes! It ${change}, just like the first one.`, { answer: tokName(d) });
        } else c.miss(`Look how the first picture changed: it ${change}. Make the new picture do exactly the same!`, 'Applied a different change', tokName(o));
      });
      c.onHelp = (n) => {
        if (n === 1) c.nudge(`Watch the first pair: it ${change}.`);
        else { const i = opts.findIndex((o) => tokKey(o) === tokKey(d)); const el = c.stage.querySelectorAll('.opt')[i]; el.classList.add('glow'); setTimeout(() => el.classList.remove('glow'), 3000); c.nudge('The glowing one has the same change.'); }
      };
      c.onShow = () => { c.stage.querySelector('#qtile').innerHTML = tokHTML(d, 0.8); c.win(`The picture ${change}.`); };
    },
    solution(L) {
      const { b, d } = analogy.gen(L);
      return { q: `${tokName(L.a)} → ${tokName(b)}; ${tokName(L.c)} → ?`, answer: tokName(d), steps: [`The change: it ${analogy.say(L.a, L.t)}.`, `Apply the same change to ${tokName(L.c)} → ${tokName(d)}.`], misconception: 'Copying the second picture instead of applying its change to the third.' };
    },
  };

  /* ================= CLUE DETECTIVE (logic grid) ================= */
  const CHARS = [['🐶', 'dog'], ['🐱', 'cat'], ['🐰', 'bunny'], ['🐻', 'bear']];
  const THINGS = [[['🍎', 'apple'], ['🍌', 'banana'], ['🍇', 'grapes'], ['🍓', 'strawberry']], [['⚽', 'ball'], ['🪁', 'kite'], ['🎈', 'balloon'], ['🧸', 'teddy']]];
  const detective = {
    title: () => 'Clue Detective',
    concept: 'Deductive reasoning with clues',
    propagate(n, clues) {
      const g = Array.from({ length: n }, () => Array(n).fill(0)); const steps = [];
      const yes = (r, c) => { g[r][c] = 1; for (let k = 0; k < n; k++) { if (k !== c) g[r][k] = -1; if (k !== r) g[k][c] = -1; } };
      clues.forEach((cl) => (cl.yes ? yes(cl.r, cl.c) : g[cl.r][cl.c] === 0 && (g[cl.r][cl.c] = -1)));
      let changed = true;
      while (changed) {
        changed = false;
        for (let r = 0; r < n; r++) { if (g[r].includes(1)) continue; const open = g[r].map((v, c) => (v === 0 ? c : -1)).filter((c) => c >= 0); if (open.length === 1) { yes(r, open[0]); steps.push({ r, c: open[0], by: 'row' }); changed = true; } }
        for (let c = 0; c < n; c++) { const col = g.map((row) => row[c]); if (col.includes(1)) continue; const open = col.map((v, r) => (v === 0 ? r : -1)).filter((r) => r >= 0); if (open.length === 1) { yes(open[0], c); steps.push({ r: open[0], c, by: 'col' }); changed = true; } }
      }
      return { g, steps, solved: g.every((row) => row.includes(1)) };
    },
    gen(L) {
      if (L.data) return L.data;
      const rnd = LF.rng(L.seed), n = L.n;
      const sol = LF.shuffle(rnd, [...Array(n).keys()]);
      const yesRows = LF.shuffle(rnd, [...Array(n).keys()]).slice(0, L.yes || 0);
      let clues = yesRows.map((r) => ({ r, c: sol[r], yes: true }));
      const pool = LF.shuffle(rnd, [...Array(n * n).keys()].map((k) => ({ r: (k / n) | 0, c: k % n })).filter((x) => sol[x.r] !== x.c));
      for (const x of pool) { if (detective.propagate(n, clues).solved) break; clues.push({ r: x.r, c: x.c, yes: false }); }
      for (let i = clues.length - 1; i >= 0; i--) { if (clues[i].yes) continue; const t = clues.filter((_, k) => k !== i); if (detective.propagate(n, t).solved) clues = t; }
      LF.shuffle(rnd, clues);
      return (L.data = { sol, clues, things: THINGS[L.theme || 0].slice(0, n), chars: CHARS.slice(0, n) });
    },
    text: (d, cl, speak) => speak ? `The ${d.chars[cl.r][1]} ${cl.yes ? 'has' : 'does not have'} the ${d.things[cl.c][1]}.` : `${d.chars[cl.r][0]} ${cl.yes ? '<span class="yes">HAS</span>' : '<span class="no">NOT</span>'} ${d.things[cl.c][0]}`,
    render(L, c) {
      const d = detective.gen(L), n = L.n;
      const g = Array.from({ length: n }, () => Array(n).fill(''));
      c.stage.innerHTML = `<h2>🕵️ Who has what?</h2><p class="lead">Each friend has exactly ONE thing. Tap a box: ✗ = no, tap again: ✓ = yes.</p>
        <div class="det"><div><ol class="clues" id="clues">${d.clues.map((cl, i) => `<li data-i="${i}" aria-label="${esc(detective.text(d, cl, true))}"><span class="n">${i + 1}</span>${detective.text(d, cl)}</li>`).join('')}</ol>
        <p class="count" style="margin-top:8px">🔊 Tap a clue to hear it.</p></div>
        <table class="dgrid" aria-label="Logic grid"><thead><tr><th></th>${d.things.map((t) => `<th aria-label="${t[1]}">${t[0]}</th>`).join('')}</tr></thead>
        <tbody>${d.chars.map((ch, r) => `<tr><th aria-label="${ch[1]}">${ch[0]}</th>${d.things.map((t, cc) => `<td><button type="button" data-r="${r}" data-c="${cc}" aria-label="${ch[1]} and ${t[1]}: empty"></button></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      c.say('Detective time! ' + d.clues.map((cl) => detective.text(d, cl, true)).join(' '), 'think');
      const btn = (r, cc) => c.stage.querySelector(`button[data-r="${r}"][data-c="${cc}"]`);
      const draw = () => { for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) { const b = btn(r, cc), v = g[r][cc]; b.textContent = v; b.className = v === '✗' ? 'x' : v === '✓' ? 'y' : ''; b.setAttribute('aria-label', `${d.chars[r][1]} and ${d.things[cc][1]}: ${v === '✗' ? 'no' : v === '✓' ? 'yes' : 'empty'}`); } };
      const check = () => {
        const rowsOk = g.every((row) => row.filter((v) => v === '✓').length === 1);
        const colsOk = [...Array(n).keys()].every((cc) => g.filter((row) => row[cc] === '✓').length === 1);
        if (!rowsOk || !colsOk) return;
        const right = g.every((row, r) => row[d.sol[r]] === '✓');
        const ans = g.map((row, r) => `${d.chars[r][1]}: ${d.things[row.indexOf('✓')][1]}`).join(', ');
        if (right) return c.win('Case closed! Every clue fits.', { answer: ans });
        const bad = d.clues.findIndex((cl) => (cl.yes ? g[cl.r][cl.c] !== '✓' : g[cl.r][cl.c] === '✓'));
        c.miss(bad >= 0 ? `Check clue ${bad + 1}: ${detective.text(d, d.clues[bad], true)}` : 'Something is mixed up. Use one clue at a time.', 'A clue was not followed', ans);
        if (bad >= 0) { const li = c.stage.querySelectorAll('#clues li')[bad]; li.classList.add('hl'); setTimeout(() => li.classList.remove('hl'), 3000); }
      };
      c.stage.addEventListener('click', (e) => {
        const li = e.target.closest('#clues li'); if (li) { LF.speak(detective.text(d, d.clues[+li.dataset.i], true)); return; }
        const b = e.target.closest('button[data-r]'); if (!b || c.solved) return;
        const r = +b.dataset.r, cc = +b.dataset.c;
        g[r][cc] = g[r][cc] === '' ? '✗' : g[r][cc] === '✗' ? '✓' : '';
        g[r][cc] === '✓' ? A.note(8 + r) : A.snap();
        draw(); check();
      });
      draw();
      c.onHelp = (n2) => {
        const glow = (r, cc) => { const b = btn(r, cc); b.classList.add('glow'); setTimeout(() => b.classList.remove('glow'), 3000); };
        const ci = d.clues.findIndex((cl) => g[cl.r][cl.c] !== (cl.yes ? '✓' : '✗'));
        if (ci >= 0) { const cl = d.clues[ci]; glow(cl.r, cl.c); return c.nudge(`Clue ${ci + 1}: ${detective.text(d, cl, true)} Put ${cl.yes ? '✓' : '✗'} in the glowing box.`); }
        for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) if (g[r][cc] === '✓') for (let k = 0; k < n; k++) {
          if (k !== cc && g[r][k] !== '✗') { glow(r, k); return c.nudge(`The ${d.chars[r][1]} already has the ${d.things[cc][1]}, so it cannot have anything else. Put ✗ there.`); }
          if (k !== r && g[k][cc] !== '✗') { glow(k, cc); return c.nudge(`The ${d.things[cc][1]} belongs to the ${d.chars[r][1]}, so nobody else has it. Put ✗ there.`); }
        }
        for (let r = 0; r < n; r++) { const open = g[r].map((v, cc) => (v !== '✗' ? cc : -1)).filter((x) => x >= 0); if (!g[r].includes('✓') && open.length === 1) { glow(r, open[0]); return c.nudge(`The ${d.chars[r][1]} has only ONE box left without ✗. That must be ✓!`); } }
        for (let cc = 0; cc < n; cc++) { const open = g.map((row, r) => (row[cc] !== '✗' ? r : -1)).filter((x) => x >= 0); if (!g.some((row) => row[cc] === '✓') && open.length === 1) { glow(open[0], cc); return c.nudge(`Only one friend can still have the ${d.things[cc][1]}. Put ✓ there!`); } }
        const r = g.findIndex((row, k) => row[d.sol[k]] !== '✓'); if (r >= 0) { glow(r, d.sol[r]); c.nudge(`The ${d.chars[r][1]} has the ${d.things[d.sol[r]][1]}.`); }
      };
      c.onShow = () => { for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) g[r][cc] = d.sol[r] === cc ? '✓' : '✗'; draw(); c.win('Here is the solved grid.'); };
    },
    solution(L) {
      const d = detective.gen(L), p = detective.propagate(L.n, d.clues);
      return { q: 'Clues: ' + d.clues.map((cl, i) => `${i + 1}) ${detective.text(d, cl, true)}`).join(' '),
        answer: d.chars.map((ch, r) => `${ch[0]} ${d.things[d.sol[r]][0]}`).join(', '),
        steps: ['Mark every clue in the grid (✓ for “has”, ✗ for “does not have”). A ✓ means the rest of its row and column are ✗.'].concat(p.steps.map((s) => s.by === 'row' ? `The ${d.chars[s.r][1]} has only one possible thing left: the ${d.things[s.c][1]}.` : `Only the ${d.chars[s.r][1]} can still have the ${d.things[s.c][1]}.`)),
        misconception: 'Marking ✓ from a “does not have” clue; forgetting that each thing belongs to only one friend.' };
    },
  };

  /* ================= LEVELS ================= */
  const T = (a, b) => ({ shape: a[0], color: a[1], size: a[2] || 'big', count: a[3] || 1 });
  const levels = [
    // EASY
    { id: 'o1', tier: 'easy', kind: 'odd', mode: 'single', odd: 'color' },
    { id: 'n1', tier: 'easy', kind: 'pattern', unit: 'AB', len: 7, blanks: [6] },
    { id: 'a1', tier: 'easy', kind: 'analogy', a: T(['circle', 'red']), t: ['size'], c: T(['square', 'blue']) },
    { id: 'o2', tier: 'easy', kind: 'odd', mode: 'single', odd: 'shape' },
    { id: 'd1', tier: 'easy', kind: 'detective', n: 3, yes: 1, theme: 0 },
    { id: 'n2', tier: 'easy', kind: 'pattern', unit: 'ABC', len: 8, blanks: [6, 7] },
    { id: 'r1', tier: 'easy', kind: 'rule', html: '<h3>THE REPEATING PART</h3><p style="font-weight:800;font-size:1.2rem">Every repeating pattern has a <u>unit</u>: the part that repeats again and again.</p><p class="math">🔴🔵 | 🔴🔵 | 🔴🔵</p><p style="font-weight:800">Find the unit, and you can keep the pattern going forever!</p>', say: 'Every repeating pattern has a unit, the part that repeats. Find the unit and you can go on forever!' },
    { id: 'a2', tier: 'easy', kind: 'analogy', a: T(['triangle', 'yellow']), t: ['color:green'], c: T(['star', 'red']) },
    { id: 'o3', tier: 'easy', kind: 'odd', mode: 'single', odd: 'size' },
    { id: 'n3', tier: 'easy', kind: 'pattern', nums: [1, 2, 3, 4, 5, 6, 7], blanks: [5, 6] },
    { id: 'd2', tier: 'easy', kind: 'detective', n: 3, yes: 1, theme: 1 },
    // MEDIUM
    { id: 'o4', tier: 'medium', kind: 'odd', mode: 'reason', odd: 'color', distract: 'shape' },
    { id: 'n4', tier: 'medium', kind: 'pattern', unit: 'AAB', len: 9, blanks: [7, 8] },
    { id: 'a3', tier: 'medium', kind: 'analogy', a: T(['circle', 'green', 'small', 1]), t: ['count+1'], c: T(['square', 'red', 'small', 2]) },
    { id: 'd3', tier: 'medium', kind: 'detective', n: 3, yes: 0, theme: 0 },
    { id: 'r2', tier: 'medium', kind: 'rule', html: '<h3>DETECTIVE RULE</h3><p style="font-weight:800;font-size:1.2rem">If a row has only <u>one</u> box without ✗, that box must be ✓!</p><p class="math">🐶 ✗ ✗ ? → ✓</p><p style="font-weight:800">And when you put a ✓, everything else in that row and column becomes ✗.</p>', say: 'Detective rule! If only one box in a row is left, that one must be the answer.' },
    { id: 'o5', tier: 'medium', kind: 'odd', mode: 'reason', odd: 'size', distract: 'color' },
    { id: 'n5', tier: 'medium', kind: 'pattern', nums: [2, 4, 6, 8, 10, 12, 14], blanks: [5, 6] },
    { id: 'a4', tier: 'medium', kind: 'analogy', a: T(['star', 'blue', 'small', 1]), t: ['double'], c: T(['circle', 'yellow', 'small', 2]) },
    { id: 'n6', tier: 'medium', kind: 'pattern', unit: 'ABB', len: 9, blanks: [4, 8] },
    { id: 'd4', tier: 'medium', kind: 'detective', n: 3, yes: 0, theme: 1 },
    { id: 'o6', tier: 'medium', kind: 'odd', mode: 'reason', odd: 'count', distract: 'color' },
    // HARD
    { id: 'o7', tier: 'hard', kind: 'odd', mode: 'wodb', find: 2 },
    { id: 'n7', tier: 'hard', kind: 'pattern', unit: 'ABBC', len: 10, blanks: [8, 9] },
    { id: 'a5', tier: 'hard', kind: 'analogy', a: T(['square', 'red', 'big']), t: ['size', 'color:yellow'], c: T(['circle', 'blue', 'big']) },
    { id: 'd5', tier: 'hard', kind: 'detective', n: 4, yes: 1, theme: 0 },
    { id: 'n8', tier: 'hard', kind: 'pattern', nums: [5, 10, 15, 20, 25, 30], blanks: [4, 5] },
    { id: 'o8', tier: 'hard', kind: 'odd', mode: 'wodb', find: 3 },
    { id: 'a6', tier: 'hard', kind: 'analogy', a: T(['triangle', 'green', 'small', 1]), t: ['count+1', 'color:blue'], c: T(['star', 'red', 'small', 2]) },
    { id: 'n9', tier: 'hard', kind: 'pattern', nums: [12, 11, 10, 9, 8, 7, 6], blanks: [2, 5] },
    { id: 'd6', tier: 'hard', kind: 'detective', n: 4, yes: 1, theme: 1 },
    { id: 'n10', tier: 'hard', kind: 'pattern', nums: [1, 2, 4, 7, 11, 16], blanks: [4, 5] },
    // BOSS
    { id: 'b1', tier: 'boss', kind: 'odd', mode: 'wodb', find: 4 },
    { id: 'b2', tier: 'boss', kind: 'detective', n: 4, yes: 0, theme: 0 },
    { id: 'b3', tier: 'boss', kind: 'pattern', nums: [3, 6, 9, 12, 15, 18, 21], blanks: [1, 4, 6] },
    { id: 'b4', tier: 'boss', kind: 'analogy', a: T(['circle', 'red', 'big', 1]), t: ['shape:star', 'size', 'count+1'], c: T(['square', 'green', 'big', 1]) },
  ];

  LF.runner({
    key: 'braingym', app: 'Brain Gym', title: 'Brain Gym', icon: '🧠', levels, remixable: true,
    kinds: { odd, pattern, analogy, detective },
    intro: { title: 'BRAIN GYM', color: 'var(--pink)', kicker: 'App 1 of 3 · Logic warm-up', panels: ['Spot the odd one', 'Finish the train', 'Solve the case'], button: "Let's think" },
    greet: 'Hi! I am Pip. Ready to stretch your brain?',
    finish: { title: 'BRAIN CHAMP!', text: 'You sorted, spotted patterns and solved cases like a real detective. Next stop: the Number Lab!', next: '../number-lab/index.html', nextLabel: 'Next: Number Lab' },
  });
})();
