/* App 3 — PUZZLE PEAK (practice + boss)
   Styles inspired by Beast Academy Puzzles 1, Math Kangaroo (Grades 1–2) and the Clever Kids books.
   Every puzzle is original; procedural ones use fixed seeds so the teacher view lists exact answers. */
(function () {
  'use strict';
  const { esc, audio: A } = LF;

  /* ================= NUMBER PATH ================= */
  const path = {
    title: () => 'Number Path',
    concept: 'Counting order + logic (adjacent steps)',
    nb: (R, C, [r, c]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < R && b < C),
    gen(L) {
      if (L.data) return L.data;
      const rnd = LF.rng(L.seed), R = L.r, C = L.c, N = R * C;
      let sol = null;
      for (let t = 0; t < 300 && !sol; t++) {
        const st = [LF.rint(rnd, 0, R - 1), LF.rint(rnd, 0, C - 1)], vis = new Set([st.join()]), p = [st];
        let cur = st;
        while (p.length < N) {
          const opts = path.nb(R, C, cur).filter((q) => !vis.has(q.join()));
          if (!opts.length) break;
          cur = opts.map((q) => ({ q, d: path.nb(R, C, q).filter((z) => !vis.has(z.join())).length, k: rnd() })).sort((a, b) => a.d - b.d || a.k - b.k)[0].q;
          vis.add(cur.join()); p.push(cur);
        }
        if (p.length === N) sol = p;
      }
      if (!sol) { sol = []; for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) sol.push([r, r % 2 ? C - 1 - k : k]); }
      const given = new Set([1, N]);
      for (let k = 1; k <= L.give; k++) given.add(Math.min(N - 1, Math.max(2, Math.round((k * N) / (L.give + 1)) + LF.rint(rnd, -1, 1))));
      return (L.data = { sol, given: [...given].sort((a, b) => a - b), N });
    },
    render(L, c) {
      const d = path.gen(L), R = L.r, C = L.c, N = d.N;
      const board = Array.from({ length: R }, () => Array(C).fill(null));
      const isGiven = (n) => d.given.includes(n);
      d.given.forEach((n) => { const [r, k] = d.sol[n - 1]; board[r][k] = n; });
      const pos = {}; d.given.forEach((n) => (pos[n] = d.sol[n - 1]));
      let cur = 1;
      c.stage.innerHTML = `<h2>Draw the path 1 → ${N}</h2>
        <p class="lead">Start at <b>1</b>. Tap a square that <u>touches</u> the last number to put the next one. No jumping, no diagonals!</p>
        <div class="npath" id="np" style="--w:${C * 92}px;grid-template-columns:repeat(${C},1fr)"></div>
        <div class="tools"><button type="button" class="btn ghost" data-back>↶ Back</button></div>`;
      c.say(`Number path! Start at 1 and walk to ${N}. Each step goes to a square that touches.`, 'happy');
      const np = c.stage.querySelector('#np');
      const can = ([r, k]) => (board[r][k] == null && !isGiven(cur + 1)) || (board[r][k] === cur + 1 && isGiven(cur + 1));
      const draw = () => {
        const moves = cur < N ? path.nb(R, C, pos[cur]).filter(can).map((q) => q.join()) : [];
        let pts = '';
        for (let n = 1; n <= cur; n++) { const [r, k] = pos[n]; pts += `${((k + 0.5) / C) * 100},${((r + 0.5) / R) * 100} `; }
        np.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#FF4F8B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".55"/></svg>` +
          board.map((row, r) => row.map((v, k) => {
            const g = v != null && isGiven(v), mine = v != null && !g;
            return `<button type="button" data-r="${r}" data-k="${k}" class="${g ? 'given' : ''} ${mine ? 'mine' : ''} ${v === cur ? 'head' : ''} ${L.show && moves.includes(r + ',' + k) ? 'can' : ''}" aria-label="${v ?? 'empty'}">${v ?? ''}</button>`;
          }).join('')).join('');
      };
      const back = () => { if (cur > 1 && !isGiven(cur)) { const [r, k] = pos[cur]; board[r][k] = null; delete pos[cur]; cur--; A.snap(); draw(); } else if (cur > 1) { cur--; A.snap(); draw(); } };
      np.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || c.solved) return;
        const r = +b.dataset.r, k = +b.dataset.k, v = board[r][k];
        if (v === cur && cur > 1) return back();
        const adj = path.nb(R, C, pos[cur]).some(([a, z]) => a === r && z === k);
        if (!adj) return c.nudge(`Step to a square that touches ${cur} (up, down, left or right).`);
        if (v != null && v !== cur + 1) return c.nudge(`That square already has ${v}. We need ${cur + 1}.`);
        if (v == null && isGiven(cur + 1)) return c.miss(`${cur + 1} is already on the board. Find a way to step onto it!`, 'Ignored a given number');
        if (v == null) { board[r][k] = cur + 1; }
        cur++; pos[cur] = [r, k]; A.note(Math.min(15, 2 + Math.round((cur / N) * 12)), 'marimba'); draw();
        if (cur === N) return c.win(`You walked all the way from 1 to ${N}!`, { answer: 'complete path' });
        const stuck = !path.nb(R, C, pos[cur]).some(can);
        if (stuck) c.nudge('Dead end! Tap ↶ Back to try another way.', 'encourage');
        else c.fb('info', `👣 Now put <b>${cur + 1}</b>.`);
      });
      c.stage.querySelector('[data-back]').addEventListener('click', back);
      draw(); c.fb('info', '👣 Put <b>2</b> next to the 1.');
      c.onHelp = (n) => {
        let k = 0; while (k < cur && pos[k + 1] && pos[k + 1].join() === d.sol[k].join()) k++;
        if (k === cur) {
          const [r, z] = d.sol[cur]; const b = np.querySelector(`[data-r="${r}"][data-k="${z}"]`); b.classList.add('glow'); setTimeout(() => b.classList.remove('glow'), 3000);
          c.nudge(n === 1 ? `Try the glowing square for ${cur + 1}. Think: will you get stuck later?` : `${cur + 1} goes in the glowing square.`);
        } else c.nudge(`My path turns a different way after ${k}. Tap ↶ Back until the last number is ${k}.`);
      };
      c.onShow = () => { for (let n = 1; n <= N; n++) { const [r, k] = d.sol[n - 1]; board[r][k] = isGiven(n) ? n : n; pos[n] = d.sol[n - 1]; } cur = N; draw(); c.win('Here is one path that works.'); };
    },
    solution(L) {
      const d = path.gen(L), g = Array.from({ length: L.r }, () => Array(L.c).fill(0));
      d.sol.forEach(([r, k], i) => (g[r][k] = i + 1));
      return { q: `${L.r}×${L.c} grid, given numbers: ${d.given.join(', ')}.`, answer: g.map((row) => row.join(' ')).join(' / '),
        steps: ['Start at 1 and always step to a touching square.', 'Look ahead: make sure you can still reach the next given number.', 'One solution (rows top to bottom): ' + g.map((row) => row.join(' ')).join(' | ')],
        misconception: 'Moving diagonally, or filling squares that leave a corner unreachable (dead end). Other valid paths are also correct.' };
    },
  };

  /* ================= SUM PYRAMID ================= */
  const pyramid = {
    title: () => 'Sum Pyramid',
    concept: 'Addition & missing addends (part–whole)',
    rels(n) { const out = []; for (let r = 0; r < n - 1; r++) for (let i = 0; i < n - 1 - r; i++) out.push([[r, i], [r, i + 1], [r + 1, i]]); return out; },
    prop(n, val, known) {
      const K = new Set(known), steps = [], key = (b) => b.join();
      let ch = true;
      while (ch) {
        ch = false;
        for (const [a, b, p] of pyramid.rels(n)) {
          const ka = K.has(key(a)), kb = K.has(key(b)), kp = K.has(key(p));
          if (ka && kb && !kp) { K.add(key(p)); steps.push(`${val(a)} + ${val(b)} = ${val(p)}`); ch = true; }
          else if (ka && kp && !kb) { K.add(key(b)); steps.push(`${val(p)} − ${val(a)} = ${val(b)}`); ch = true; }
          else if (kb && kp && !ka) { K.add(key(a)); steps.push(`${val(p)} − ${val(b)} = ${val(a)}`); ch = true; }
        }
      }
      return { K, steps };
    },
    gen(L) {
      if (L.data) return L.data;
      const rnd = LF.rng(L.seed), n = L.rows;
      let v;
      do {
        const bottom = Array.from({ length: n }, () => LF.rint(rnd, 1, n === 3 ? 6 : 4));
        v = [bottom]; for (let r = 1; r < n; r++) v.push(v[r - 1].slice(1).map((x, i) => x + v[r - 1][i]));
      } while (v[n - 1][0] > 20 || v[n - 1][0] < 8);
      const all = []; v.forEach((row, r) => row.forEach((_, i) => all.push(r + ',' + i)));
      const val = (b) => v[b[0]][b[1]];
      const total = all.length;
      let given = null;
      if (L.mode === 'bottom') given = v[0].map((_, i) => '0,' + i);
      for (let t = 0; t < 2000 && !given; t++) {
        const size = n + (t > 1200 ? 1 : 0);
        const g = LF.shuffle(rnd, all.slice()).slice(0, size);
        if (L.mode === 'top' && (!g.includes(`${n - 1},0`) || v[0].every((_, i) => g.includes('0,' + i)))) continue;
        if (L.mode === 'mixed' && v[0].every((_, i) => g.includes('0,' + i))) continue;
        if (pyramid.prop(n, val, g).K.size === total) given = g;
      }
      const steps = pyramid.prop(n, val, given).steps;
      return (L.data = { v, given, steps });
    },
    render(L, c) {
      const d = pyramid.gen(L), n = L.rows, v = d.v;
      const known = new Set(d.given); let sel = null;
      c.stage.innerHTML = `<h2>Sum Pyramid</h2><p class="lead">Each brick = the <b>two bricks under it</b> added together.</p>
        <div class="pyr-wrap"><div class="pyr" id="pyr"></div><div class="center"><div class="count" id="selinfo">Tap an empty brick</div><div id="pad"></div></div></div>`;
      c.say('Sum pyramid! Two bricks next to each other add up to the brick on top.', 'happy');
      const val = (r, i) => v[r][i];
      const relFor = (r, i) => {
        for (const [a, b, p] of pyramid.rels(n)) {
          const k = (x) => known.has(x.join()), me = (x) => x[0] === r && x[1] === i;
          if (me(p) && k(a) && k(b)) return { type: 'p', a: val(...a), b: val(...b) };
          if (me(a) && k(b) && k(p)) return { type: 'c', other: val(...b), p: val(...p) };
          if (me(b) && k(a) && k(p)) return { type: 'c', other: val(...a), p: val(...p) };
        }
        return null;
      };
      const draw = () => {
        c.stage.querySelector('#pyr').innerHTML = v.map((row, r) => `<div class="row">${row.map((x, i) => {
          const k = known.has(r + ',' + i), was = d.given.includes(r + ',' + i);
          return `<button type="button" class="brick ${k ? (was ? '' : 'ok') : 'blank'} ${sel === r + ',' + i ? 'sel' : ''}" data-b="${r},${i}" ${k ? 'tabindex="-1"' : ''} aria-label="${k ? x : 'empty brick'}">${k ? x : '?'}</button>`;
        }).join('')}</div>`).join('');
      };
      const choose = (b) => { sel = b; const [r, i] = b.split(',').map(Number); const rel = relFor(r, i); c.stage.querySelector('#selinfo').textContent = rel ? (rel.type === 'p' ? `${rel.a} + ${rel.b} = ?` : `${rel.other} + ? = ${rel.p}`) : 'Which number goes here?'; draw(); };
      const pad = LF.numpad(c.stage.querySelector('#pad'), {
        label: 'Brick value',
        onSubmit: (g) => {
          if (c.solved) return;
          if (!sel) return c.nudge('First tap an empty brick.');
          const [r, i] = sel.split(',').map(Number), rel = relFor(r, i), ans = val(r, i);
          pad.clear();
          if (g === ans) {
            known.add(sel); A.note(Math.min(14, 3 + r * 3), 'kalimba'); sel = null;
            const nxt = v.flatMap((row, rr) => row.map((_, ii) => rr + ',' + ii)).find((b) => !known.has(b) && relFor(...b.split(',').map(Number)));
            if (known.size === v.flat().length) { draw(); return c.win('The whole pyramid is complete!', { answer: 'all bricks' }); }
            if (nxt) choose(nxt); else draw();
            return c.good(rel ? (rel.type === 'p' ? `Yes! ${rel.a} + ${rel.b} = ${g}.` : `Yes! ${rel.other} + ${g} = ${rel.p}.`) : 'Yes!');
          }
          if (!rel) return c.nudge('This brick needs its neighbours first. Pick a brick that has two numbers next to it.');
          c.miss(rel.type === 'p' ? `Add the two bricks under it: ${rel.a} + ${rel.b}.` : `${rel.other} + ${g} makes ${rel.other + g}, but the brick on top says ${rel.p}.`, rel.type === 'p' ? 'Addition slip' : 'Missing-addend error', g);
        },
      });
      c.stage.querySelector('#pyr').addEventListener('click', (e) => { const b = e.target.closest('.brick.blank'); if (b && !c.solved) { A.tap(); choose(b.dataset.b); } });
      const first = v.flatMap((row, r) => row.map((_, i) => r + ',' + i)).find((b) => !known.has(b) && relFor(...b.split(',').map(Number)));
      first ? choose(first) : draw();
      c.cleanup = () => pad.destroy();
      c.onHelp = (h) => {
        const b = v.flatMap((row, r) => row.map((_, i) => r + ',' + i)).find((x) => !known.has(x) && relFor(...x.split(',').map(Number)));
        if (!b) return; choose(b);
        const [r, i] = b.split(',').map(Number), rel = relFor(r, i);
        c.stage.querySelector(`[data-b="${b}"]`).classList.add('glow');
        c.nudge(h === 1 ? (rel.type === 'p' ? `Look at the glowing brick: add the two under it, ${rel.a} + ${rel.b}.` : `Look at the glowing brick: what plus ${rel.other} makes ${rel.p}? Count up from ${rel.other}.`) : `The glowing brick is ${val(r, i)}.`);
      };
      c.onShow = () => { v.forEach((row, r) => row.forEach((_, i) => known.add(r + ',' + i))); draw(); c.win('Here is the finished pyramid.'); };
    },
    solution(L) {
      const d = pyramid.gen(L);
      return { q: `${L.rows}-row pyramid. Given: ${d.given.map((b) => { const [r, i] = b.split(',').map(Number); return d.v[r][i]; }).join(', ')} (bottom row is row 1).`,
        answer: d.v.map((row, r) => `row ${r + 1}: ${row.join(' ')}`).join('; '), steps: d.steps,
        misconception: 'Adding the brick above and the brick below instead of subtracting to find a missing bottom brick.' };
    },
  };

  /* ================= PICTURE SUDOKU 4×4 ================= */
  const SYMS = { fruit: ['🍎', '🍌', '🍇', '🍊'], num: ['1', '2', '3', '4'] };
  const sudoku = {
    title: (L) => (L.sym === 'num' ? 'Number Sudoku' : 'Fruit Sudoku'),
    concept: 'Logic: each row, column and box has all four',
    box: (r, k) => ((r >> 1) << 1) + (k >> 1),
    cands(g, r, k) { const s = new Set([0, 1, 2, 3]); for (let i = 0; i < 4; i++) { s.delete(g[r][i]); s.delete(g[i][k]); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (sudoku.box(i, j) === sudoku.box(r, k)) s.delete(g[i][j]); return [...s]; },
    count(g) { for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) if (g[r][k] == null) { let t = 0; for (const v of sudoku.cands(g, r, k)) { g[r][k] = v; t += sudoku.count(g); g[r][k] = null; if (t > 1) break; } return t; } return 1; },
    singles(g0) { const g = g0.map((r) => r.slice()); let ch = true; while (ch) { ch = false; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) if (g[r][k] == null) { const cs = sudoku.cands(g, r, k); if (cs.length === 1) { g[r][k] = cs[0]; ch = true; } } } return g.every((r) => r.every((x) => x != null)); },
    gen(L) {
      if (L.data) return L.data;
      const rnd = LF.rng(L.seed);
      let s = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
      const perm = LF.shuffle(rnd, [0, 1, 2, 3]); s = s.map((r) => r.map((x) => perm[x]));
      if (rnd() < 0.5) s = [s[1], s[0], s[2], s[3]];
      if (rnd() < 0.5) s = [s[2], s[3], s[0], s[1]];
      if (rnd() < 0.5) s = s.map((r) => [r[1], r[0], r[2], r[3]]);
      if (rnd() < 0.5) s = s.map((r) => [r[2], r[3], r[0], r[1]]);
      if (rnd() < 0.5) s = s[0].map((_, k) => s.map((r) => r[k]));
      const g = s.map((r) => r.slice());
      let blanks = 0;
      for (const cell of LF.shuffle(rnd, [...Array(16).keys()])) {
        if (blanks >= L.blanks) break;
        const r = cell >> 2, k = cell & 3, keep = g[r][k];
        g[r][k] = null;
        if (sudoku.count(g.map((x) => x.slice())) === 1 && sudoku.singles(g)) blanks++; else g[r][k] = keep;
      }
      return (L.data = { sol: s, puzzle: g });
    },
    render(L, c) {
      const d = sudoku.gen(L), S = SYMS[L.sym];
      const g = d.puzzle.map((r) => r.slice());
      let sel = null;
      c.stage.innerHTML = `<h2>${L.sym === 'num' ? 'Number' : 'Fruit'} Sudoku</h2>
        <p class="lead">Every <b>row</b>, every <b>column</b> and every <b>thick box</b> needs all four: ${S.join(' ')}</p>
        <div class="sdk" id="sdk"></div>
        <div class="fruit-pal" id="pal">${S.map((x, i) => `<button type="button" data-v="${i}" aria-label="${x}">${x}</button>`).join('')}<button type="button" data-v="x" aria-label="Erase">🧽</button></div>`;
      c.say(`Sudoku! Each row, each column, and each thick box needs one of every ${L.sym === 'num' ? 'number' : 'fruit'}.`, 'happy');
      const grid = c.stage.querySelector('#sdk');
      const draw = (bad = []) => {
        grid.innerHTML = g.map((row, r) => row.map((v, k) => {
          const given = d.puzzle[r][k] != null;
          return `<button type="button" data-r="${r}" data-k="${k}" class="${given ? 'given' : ''} ${sel === r * 4 + k ? 'sel' : ''} ${bad.includes(r * 4 + k) ? 'bad' : ''}" aria-label="row ${r + 1} column ${k + 1}: ${v != null ? S[v] : 'empty'}">${v != null ? S[v] : ''}</button>`;
        }).join('')).join('');
      };
      grid.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || c.solved) return; const r = +b.dataset.r, k = +b.dataset.k; if (d.puzzle[r][k] != null) return; sel = r * 4 + k; A.tap(); draw(); });
      c.stage.querySelector('#pal').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || c.solved) return;
        if (sel == null) { const f = g.flat().findIndex((x) => x == null); sel = f; draw(); return c.nudge('First tap an empty square. I picked one for you!'); }
        const r = sel >> 2, k = sel & 3;
        if (b.dataset.v === 'x') { g[r][k] = null; A.snap(); return draw(); }
        const v = +b.dataset.v;
        const conflicts = [];
        for (let i = 0; i < 4; i++) { if (i !== k && g[r][i] === v) conflicts.push(r * 4 + i); if (i !== r && g[i][k] === v) conflicts.push(i * 4 + k); }
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i !== r || j !== k) && sudoku.box(i, j) === sudoku.box(r, k) && g[i][j] === v && !conflicts.includes(i * 4 + j)) conflicts.push(i * 4 + j);
        if (conflicts.length) {
          draw(conflicts);
          const where = conflicts.some((x) => x >> 2 === r) ? 'row' : conflicts.some((x) => (x & 3) === k) ? 'column' : 'box';
          return c.miss(`There is already a ${S[v]} in this ${where}. Look at the yellow square!`, `Duplicate in ${where}`, S[v]);
        }
        g[r][k] = v; A.note(5 + v * 2); draw();
        if (g.every((row) => row.every((x) => x != null))) return c.win('Every row, column and box is perfect!', { answer: g.map((row) => row.map((x) => S[x]).join('')).join(' / ') });
        const dead = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (g[i][j] == null && !sudoku.cands(g, i, j).length) dead.push(i * 4 + j);
        if (dead.length) { draw(dead); c.nudge('Uh-oh! The yellow square cannot fit anything now. One of your pieces is in the wrong place. Tap Help me!', 'encourage'); }
        else { const nx = g.flat().findIndex((x) => x == null); sel = nx; draw(); }
      });
      draw();
      c.onHelp = (h) => {
        const wrong = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) if (g[r][k] != null && g[r][k] !== d.sol[r][k]) wrong.push(r * 4 + k);
        if (wrong.length) { sel = wrong[0]; draw(); grid.children[wrong[0]].classList.add('glow'); return c.nudge('The glowing one is in the wrong place. Tap it, then try a different one (or 🧽 to erase).'); }
        let best = null; for (let r = 0; r < 4 && best == null; r++) for (let k = 0; k < 4; k++) if (g[r][k] == null && sudoku.cands(g, r, k).length === 1) { best = r * 4 + k; break; }
        if (best == null) return;
        sel = best; draw(); grid.children[best].classList.add('glow');
        c.nudge(h === 1 ? 'Only ONE thing can go in the glowing square. Check its row, its column and its box!' : `The glowing square needs ${S[d.sol[best >> 2][best & 3]]}.`);
      };
      c.onShow = () => { for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) g[r][k] = d.sol[r][k]; sel = null; draw(); c.win('Here is the solved grid.'); };
    },
    solution(L) {
      const d = sudoku.gen(L), S = SYMS[L.sym];
      return { q: 'Puzzle (· = empty): ' + d.puzzle.map((r) => r.map((x) => (x == null ? '·' : S[x])).join('')).join(' / '), answer: d.sol.map((r) => r.map((x) => S[x]).join('')).join(' / '),
        steps: ['Find a square where three of the four are already in its row, column or box together.', 'Fill it, then look again. Every square can be solved this way (no guessing needed).'],
        misconception: 'Checking only the row and forgetting the column or the 2×2 box.' };
    },
  };

  /* ================= MAGIC LINES ================= */
  const SHAPE = {
    row: { ar: 0.42, nodes: { a: [16, 58], b: [50, 58], c: [84, 58] }, lines: [['a', 'b', 'c']], lp: [[50, 6]] },
    L: { ar: 1, nodes: { a: [16, 14], b: [16, 50], c: [16, 86], d: [50, 86], e: [84, 86] }, lines: [['a', 'b', 'c'], ['c', 'd', 'e']], lp: [[42, 32], [66, 64]] },
    cross: { ar: 1, nodes: { t: [50, 12], l: [12, 50], c: [50, 50], r: [88, 50], b: [50, 88] }, lines: [['l', 'c', 'r'], ['t', 'c', 'b']], lp: [[20, 30], [78, 16]] },
    tri: { ar: 1, nodes: { A: [50, 11], B: [11, 83], C: [89, 83], ab: [30.5, 47], bc: [50, 83], ca: [69.5, 47] }, lines: [['A', 'ab', 'B'], ['B', 'bc', 'C'], ['C', 'ca', 'A']], lp: [[11, 38], [50, 99], [89, 38]] },
  };
  const lines = {
    title: () => 'Magic Lines',
    concept: 'Addition facts + reasoning about shared numbers',
    solve(L) {
      if (L.sol) return L.sol;
      const S = SHAPE[L.shape], blanks = Object.keys(S.nodes).filter((k) => L.given[k] == null);
      const out = [];
      const rec = (i, used, asg) => {
        if (out.length) return;
        if (i === blanks.length) { const v = Object.assign({}, L.given, asg); if (S.lines.every((ln) => ln.reduce((s, k) => s + v[k], 0) === L.target)) out.push(v); return; }
        L.chips.forEach((x, j) => { if (!used.has(j)) { used.add(j); asg[blanks[i]] = x; rec(i + 1, used, asg); used.delete(j); } });
      };
      rec(0, new Set(), {});
      if (!out.length) console.error('no solution', L.id);
      return (L.sol = out[0]);
    },
    render(L, c) {
      const S = SHAPE[L.shape], sol = lines.solve(L);
      const placed = {}; let selChip = null;
      c.stage.innerHTML = `<div class="row" style="justify-content:space-between"><h2>Make every line = ${L.target}</h2><div class="target">✨ <b>${L.target}</b></div></div>
        <p class="lead">Drag numbers into the circles (or tap a number, then a circle). Every straight line must add up to ${L.target}.</p>
        <div class="mlines" id="ml" style="--ar:${S.ar}"></div><div class="tray" id="tray"></div>`;
      c.say(L.say || `Magic lines! Every line must add up to ${L.target}.`, 'happy');
      const ml = c.stage.querySelector('#ml'), tray = c.stage.querySelector('#tray');
      const val = (k) => (L.given[k] != null ? L.given[k] : placed[k] != null ? L.chips[placed[k]] : null);
      const draw = () => {
        ml.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${S.lines.map((ln, i) => { const a = S.nodes[ln[0]], b = S.nodes[ln[ln.length - 1]]; return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#1B1B2F" stroke-width="12" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${['#FF4F8B', '#2F6BFF', '#14B8A6'][i]}" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; }).join('')}</svg>` +
          Object.entries(S.nodes).map(([k, p]) => { const v = val(k); return `<button type="button" class="node ${v != null ? 'filled' : ''} ${L.given[k] != null ? 'given' : ''}" data-k="${k}" style="left:${p[0]}%;top:${p[1]}%" aria-label="${v ?? 'empty circle'}">${v ?? ''}</button>`; }).join('') +
          S.lines.map((ln, i) => { const vs = ln.map(val), s = vs.reduce((a, b) => a + (b || 0), 0), full = vs.every((x) => x != null); return `<div class="lsum ${full && s === L.target ? 'hit' : ''}" style="left:${S.lp[i][0]}%;top:${S.lp[i][1]}%">${s}${full && s === L.target ? ' ✓' : ''}</div>`; }).join('');
        const used = new Set(Object.values(placed));
        tray.innerHTML = L.chips.map((x, j) => (used.has(j) ? '' : `<button type="button" class="chip ${selChip === j ? 'sel' : ''}" data-j="${j}" aria-label="Number ${x}">${x}</button>`)).join('') || '<span class="count">All placed!</span>';
      };
      const place = (j, k) => {
        if (L.given[k] != null) return;
        for (const n in placed) if (placed[n] === j) delete placed[n];
        placed[k] = j; selChip = null; A.note(L.chips[j] % 14); A.snap(); draw();
        const blanks = Object.keys(S.nodes).filter((n) => L.given[n] == null);
        if (blanks.every((n) => placed[n] != null)) {
          const sums = S.lines.map((ln) => ln.reduce((s, n) => s + val(n), 0));
          if (sums.every((s) => s === L.target)) c.win(`Magic! Every line makes ${L.target}.`, { answer: Object.keys(S.nodes).map((n) => `${n}=${val(n)}`).join(' ') });
          else c.miss(`The lines make ${sums.join(' and ')}. We need ${L.target} on every line. Swap some numbers!`, 'Line sums not equal', sums.join(','));
        }
      };
      tray.addEventListener('click', (e) => { if (c._drag) return; const b = e.target.closest('.chip'); if (!b || c.solved) return; selChip = selChip === +b.dataset.j ? null : +b.dataset.j; A.tap(); draw(); });
      ml.addEventListener('click', (e) => {
        if (c._drag) return; const n = e.target.closest('.node'); if (!n || c.solved) return; const k = n.dataset.k;
        if (L.given[k] != null) return c.nudge('That number is fixed. Use the empty circles.');
        if (selChip != null) place(selChip, k); else if (placed[k] != null) { delete placed[k]; A.snap(); draw(); } else c.nudge('First pick a number from the tray.');
      });
      tray.addEventListener('pointerdown', (e) => {
        const chip = e.target.closest('.chip'); if (!chip || c.solved) return;
        const j = +chip.dataset.j, sx = e.clientX, sy = e.clientY; let ghost = null, over = null;
        const mv = (ev) => {
          if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
          if (!ghost) { ghost = chip.cloneNode(true); ghost.classList.add('ghost-chip'); document.body.appendChild(ghost); chip.style.opacity = '.3'; }
          ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
          const el = document.elementFromPoint(ev.clientX, ev.clientY), nd = el && el.closest('.node');
          if (nd !== over) { over && over.classList.remove('over'); over = nd; over && over.classList.add('over'); }
        };
        const up = () => {
          removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
          if (!ghost) return; ghost.remove(); chip.style.opacity = '';
          c._drag = true; setTimeout(() => (c._drag = false), 60);
          if (over) { over.classList.remove('over'); place(j, over.dataset.k); }
        };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      });
      draw();
      c.onHelp = (h) => {
        if (h === 1 && L.tip) return c.nudge(L.tip);
        for (const ln of S.lines) {
          const empty = ln.filter((k) => val(k) == null);
          if (empty.length === 1) { const s = ln.reduce((a, k) => a + (val(k) || 0), 0), need = L.target - s; const nd = ml.querySelector(`[data-k="${empty[0]}"]`); nd.classList.add('glow'); setTimeout(() => nd.classList.remove('glow'), 3000); if (h === 1) return c.nudge(`This line has ${s}. The glowing circle needs ${need} to make ${L.target}.`); }
        }
        const k = Object.keys(S.nodes).find((n) => L.given[n] == null && val(n) !== sol[n]);
        if (!k) return;
        const j = L.chips.findIndex((x, jj) => x === sol[k] && !Object.entries(placed).some(([n, pj]) => pj === jj && n !== k && val(n) === sol[n]));
        for (const n in placed) if (placed[n] === j) delete placed[n];
        c.nudge(`I'll put ${sol[k]} in one circle for you.`, 'encourage');
        place(j, k);
      };
      c.onShow = () => { Object.keys(placed).forEach((n) => delete placed[n]); Object.keys(S.nodes).forEach((n) => { if (L.given[n] == null) placed[n] = L.chips.findIndex((x, j) => x === sol[n] && !Object.values(placed).includes(j)); }); draw(); c.win(`Here is one way: every line makes ${L.target}.`); };
    },
    solution(L) {
      const S = SHAPE[L.shape], sol = lines.solve(L);
      return { q: `${L.shape === 'tri' ? 'Triangle' : L.shape === 'cross' ? 'Cross' : L.shape === 'L' ? 'L-shape' : 'Row'}, target ${L.target}, numbers ${L.chips.join(', ')}${Object.keys(L.given).length ? ', given ' + Object.entries(L.given).map(([k, v]) => k + '=' + v).join(', ') : ''}.`,
        answer: S.lines.map((ln) => ln.map((k) => sol[k]).join(' + ') + ' = ' + L.target).join('; '),
        steps: (L.why || ['Fill the circle that is shared by two lines first.', 'Then make each line add to the target.']).concat(S.lines.map((ln) => `${ln.map((k) => sol[k]).join(' + ')} = ${L.target}`)),
        misconception: 'Forgetting that a shared circle counts in both lines; only checking one line.' };
    },
  };

  /* ================= KANGAROO CLIMB (boss) ================= */
  const CLIMBS = {
    1: [
      { pts: 3, q: 'Mia has these apples. She eats 1. How many are left?', pic: '🍎🍎🍎 🍎🍎', ch: [3, 4, 5, 6], a: 4, hint: 'Count all the apples, then take 1 away.', why: '3 + 2 = 5 apples. 5 − 1 = 4.' },
      { pts: 3, q: 'Which number is missing?  2, 4, ?, 8, 10', ch: [5, 6, 7, 9], a: 6, hint: 'Count by twos.', why: 'The numbers go up by 2: 2, 4, 6, 8, 10.' },
      { pts: 3, q: 'Tom is 7 years old. His sister is 3 years older. How old is she?', ch: [4, 9, 10, 11], a: 10, hint: 'Older means more years. 7 + 3.', why: '7 + 3 = 10.' },
      { pts: 4, q: 'A ladybug has 6 legs. How many legs do 2 ladybugs have?', pic: '🐞 🐞', ch: [8, 10, 12, 14], a: 12, hint: '6 legs and 6 more legs.', why: '6 + 6 = 12.' },
      { pts: 4, q: '5 children stand in a line. Ava is exactly in the middle. How many children are in front of her?', pic: '🧒 🧒 👧 🧒 🧒', ch: [1, 2, 3, 4], a: 2, hint: 'Point to the middle one. Count the ones before her.', why: 'The middle of 5 is the 3rd child, so 2 children are in front.' },
      { pts: 5, q: 'I think of a number. I add 4 and get 11. What is my number?', ch: [5, 6, 7, 15], a: 7, hint: '? + 4 = 11. Count up from 4 to 11.', why: '7 + 4 = 11.' },
      { pts: 5, q: '🐱 + 🐱 = 8 and 🐱 + 🐶 = 10. What is 🐶?', ch: [4, 5, 6, 8], a: 6, hint: 'First find 🐱: two cats make 8.', why: '🐱 = 4 (4 + 4 = 8). Then 4 + 🐶 = 10, so 🐶 = 6.' },
    ],
    2: [
      { pts: 3, q: 'Which number is the biggest?', ch: [19, 91, 29, 9], a: 91, hint: 'Look at the tens first.', why: '91 has 9 tens. That is the most tens.' },
      { pts: 3, q: '10 cookies are shared equally by 2 friends. How many does each friend get?', pic: '🍪🍪🍪🍪🍪 🍪🍪🍪🍪🍪', ch: [2, 4, 5, 8], a: 5, hint: 'Share them one by one, or think: what plus itself makes 10?', why: '5 + 5 = 10, so each gets 5.' },
      { pts: 4, q: 'A frog jumps 3 steps each time: 0, 3, 6, … Where is it after 4 jumps?', pic: '🐸', ch: [9, 10, 12, 15], a: 12, hint: 'Keep counting by 3s: 3, 6, 9, …', why: '3, 6, 9, 12. Four jumps land on 12.' },
      { pts: 4, q: 'Today is Monday. What day will it be in 3 days?', ch: ['Wednesday', 'Thursday', 'Friday', 'Sunday'], a: 'Thursday', hint: 'Count on: Tuesday is 1, Wednesday is 2…', why: 'Tuesday (1), Wednesday (2), Thursday (3).' },
      { pts: 4, q: 'Ben has 2 more stickers than Ana. Together they have 10. How many does Ben have?', ch: [4, 5, 6, 8], a: 6, hint: 'Try Ana = 4. Then Ben = 6. Do they make 10?', why: 'Ana 4, Ben 6: 6 is 2 more than 4, and 4 + 6 = 10.' },
      { pts: 5, q: 'Pip climbs 3 steps up, then slides 1 step down. He does this 4 times. Which step is he on?', pic: '🪜', ch: [4, 8, 12, 16], a: 8, hint: 'Each time he really goes up 2 steps.', why: 'Up 3, down 1 = 2 each time. 2 + 2 + 2 + 2 = 8.' },
      { pts: 5, q: 'Use the cards 1, 2 and 3 (each once) to make 2-digit numbers like 12. How many different numbers can you make?', pic: '🃏1 🃏2 🃏3', ch: [3, 4, 6, 9], a: 6, hint: 'List them in order: 12, 13, 21, …', why: '12, 13, 21, 23, 31, 32 = 6 numbers.' },
    ],
  };
  const climb = {
    title: (L) => `Kangaroo Climb ${L.set}`,
    concept: 'Mixed contest-style reasoning',
    render(L, c) {
      const Q = CLIMBS[L.set]; let i = 0, score = 0, tries = 0;
      const max = Q.reduce((s, q) => s + q.pts, 0);
      const draw = () => {
        const q = Q[i];
        c.stage.innerHTML = `<div class="bossbar" style="display:flex;align-items:center;gap:12px;padding:8px 12px;border:4px solid var(--ink);border-radius:18px;background:#22223a;color:#fff;margin-bottom:12px">
            <span style="font-size:2.2rem">🦘</span><div style="flex:1"><b style="font:400 1.3rem var(--font-fx);letter-spacing:1px">KANGAROO CLIMB</b>
            <div style="height:18px;border:3px solid #fff;border-radius:99px;overflow:hidden;background:#444"><i style="display:block;height:100%;width:${(i / Q.length) * 100}%;background:linear-gradient(90deg,#FF4F8B,#FFD23F)"></i></div></div>
            <span class="score">${score} pts</span></div>
          <div class="climb"><div class="mountain">${Q.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}">${k + 1}</i>`).join('')}</div>
          <div class="qcard"><span class="pts">${q.pts} POINTS</span><p class="qt">${esc(q.q)}</p>${q.pic ? `<div class="pic" aria-hidden="true">${q.pic}</div>` : ''}
          <div class="copts">${q.ch.map((x, k) => `<button type="button" class="btn ghost" data-k="${k}">${esc(x)}</button>`).join('')}</div></div></div>`;
        c.say(q.q, 'think');
        tries = 0;
      };
      const next = () => { i++; if (i >= Q.length) return c.win(`You reached the top with ${score} of ${max} points!`, { answer: `${score}/${max}` }); draw(); c.fb('info', `⛰️ Question ${i + 1} of ${Q.length}`); };
      c.stage.addEventListener('click', (e) => {
        const b = e.target.closest('[data-k]'); if (!b || c.solved || b.disabled) return;
        const q = Q[i], pick = q.ch[+b.dataset.k];
        if (pick === q.a) {
          const got = tries === 0 ? q.pts : Math.ceil(q.pts / 2); score += got;
          b.classList.replace('ghost', 'mint'); A.success(); LF.pop(tries === 0 ? '+' + got : 'GOT IT!');
          c.log({ prompt: q.q, answer: pick, correct: tries === 0, note: tries ? 'Correct after retry' : '' });
          c.fb('good', `✅ ${esc(q.why)} <button class="btn mint" data-nextq>Next ▶</button>`);
          c.stage.querySelectorAll('[data-k]').forEach((x) => (x.disabled = true));
          const nb = document.querySelector('[data-nextq]'); nb.focus(); nb.addEventListener('click', next);
        } else { tries++; b.disabled = true; c.miss(`Not quite. ${q.hint}`, 'Contest question: ' + q.q.slice(0, 40), pick); }
      });
      draw(); c.fb('info', `⛰️ Question 1 of ${Q.length}. Points: 3, 4 or 5 for each.`);
      c.onHelp = (h) => {
        const q = Q[i];
        if (h % 2 === 1) return c.nudge(q.hint);
        const wrong = [...c.stage.querySelectorAll('[data-k]')].find((x) => !x.disabled && q.ch[+x.dataset.k] !== q.a);
        if (wrong) { wrong.disabled = true; c.nudge('I crossed out one wrong answer for you.'); }
      };
      c.onShow = () => { const q = Q[i]; c.shown = true; c.fb('info', `👀 Answer: <b>${esc(q.a)}</b>. ${esc(q.why)} <button class="btn mint" data-nextq>Next ▶</button>`); const nb = document.querySelector('[data-nextq]'); nb.addEventListener('click', next); };
    },
    solution(L) { return CLIMBS[L.set].map((q, k) => ({ title: `Climb ${L.set}, Q${k + 1} (${q.pts} pts)`, q: esc(q.q) + (q.pic ? ' ' + q.pic : '') + '<br>Choices: ' + q.ch.join(' / '), answer: esc(q.a), steps: [esc(q.why)], misconception: esc(q.hint) })); },
  };

  /* ================= LEVELS ================= */
  const levels = [
    // EASY
    { id: 'p1', tier: 'easy', kind: 'path', r: 3, c: 3, give: 1, show: true },
    { id: 'y1', tier: 'easy', kind: 'pyramid', rows: 3, mode: 'bottom' },
    { id: 'rp', tier: 'easy', kind: 'rule', html: '<h3>PYRAMID RULE</h3><p style="font-weight:800;font-size:1.2rem">Two bricks side by side <u>add up</u> to the brick on top.</p><p class="math">3 + 4 = 7</p><p style="font-weight:800">Missing a bottom brick? Ask: what plus the other brick makes the top one?</p>', say: 'Pyramid rule: two bricks side by side add up to the brick on top.' },
    { id: 's1', tier: 'easy', kind: 'sudoku', sym: 'fruit', blanks: 4 },
    { id: 'l1', tier: 'easy', kind: 'lines', shape: 'row', target: 10, given: { a: 2 }, chips: [3, 5, 6] },
    { id: 'p2', tier: 'easy', kind: 'path', r: 3, c: 3, give: 0, show: true },
    { id: 'y2', tier: 'easy', kind: 'pyramid', rows: 3, mode: 'bottom' },
    { id: 's2', tier: 'easy', kind: 'sudoku', sym: 'fruit', blanks: 6 },
    { id: 'l2', tier: 'easy', kind: 'lines', shape: 'row', target: 12, given: { b: 5 }, chips: [3, 4, 6] },
    // MEDIUM
    { id: 'p3', tier: 'medium', kind: 'path', r: 4, c: 4, give: 3, show: true },
    { id: 'y3', tier: 'medium', kind: 'pyramid', rows: 3, mode: 'mixed' },
    { id: 's3', tier: 'medium', kind: 'sudoku', sym: 'fruit', blanks: 8 },
    { id: 'l3', tier: 'medium', kind: 'lines', shape: 'L', target: 10, given: { c: 5 }, chips: [1, 2, 3, 4], why: ['The corner 5 is in both lines, so each line needs 5 more.', 'Pairs that make 5: 1 + 4 and 2 + 3.'] },
    { id: 'k1', tier: 'boss', kind: 'climb', set: 1 },
    { id: 'p4', tier: 'medium', kind: 'path', r: 4, c: 4, give: 2, show: false },
    { id: 'y4', tier: 'medium', kind: 'pyramid', rows: 4, mode: 'bottom' },
    { id: 's4', tier: 'medium', kind: 'sudoku', sym: 'fruit', blanks: 9 },
    { id: 'l4', tier: 'medium', kind: 'lines', shape: 'L', target: 12, given: { c: 3 }, chips: [2, 4, 5, 7], why: ['The corner 3 is in both lines, so each line needs 9 more.', 'Pairs that make 9: 4 + 5 and 2 + 7.'] },
    { id: 'l5', tier: 'medium', kind: 'lines', shape: 'cross', target: 9, given: { c: 3 }, chips: [1, 2, 4, 5], why: ['The middle 3 is in both lines, so each line needs 6 more.', 'Pairs that make 6: 1 + 5 and 2 + 4.'] },
    // HARD
    { id: 'p5', tier: 'hard', kind: 'path', r: 5, c: 5, give: 6, show: false },
    { id: 'y5', tier: 'hard', kind: 'pyramid', rows: 3, mode: 'top' },
    { id: 's5', tier: 'hard', kind: 'sudoku', sym: 'num', blanks: 9 },
    { id: 'l6', tier: 'hard', kind: 'lines', shape: 'tri', target: 9, given: { A: 1, B: 2, C: 3 }, chips: [4, 5, 6], why: ['Each side has two corners already. Find the middle that makes 9.'] },
    { id: 'p6', tier: 'hard', kind: 'path', r: 5, c: 5, give: 4, show: false },
    { id: 'y6', tier: 'hard', kind: 'pyramid', rows: 4, mode: 'mixed' },
    { id: 's6', tier: 'hard', kind: 'sudoku', sym: 'num', blanks: 10 },
    { id: 'l7', tier: 'hard', kind: 'lines', shape: 'tri', target: 12, given: { A: 4, B: 5, C: 6 }, chips: [1, 2, 3], why: ['Each side has two corners already. Find the middle that makes 12.'] },
    // BOSS
    { id: 'l8', tier: 'boss', kind: 'lines', shape: 'cross', target: 8, given: {}, chips: [1, 2, 3, 4, 5], tip: 'The middle circle is in BOTH lines. Try putting the smallest number in the middle!', why: ['The middle number is counted in both lines.', 'With 1 in the middle, the pairs 2 + 5 and 3 + 4 each need to make 7.'] },
    { id: 'l9', tier: 'boss', kind: 'lines', shape: 'tri', target: 10, given: { A: 1 }, chips: [2, 3, 4, 5, 6], tip: 'Corners are on two sides. Try 3 and 5 in the other corners!', why: ['Corners count on two sides. Corners 1, 3, 5 work for 10.'] },
    { id: 'p7', tier: 'boss', kind: 'path', r: 5, c: 5, give: 2, show: false },
    { id: 'y7', tier: 'boss', kind: 'pyramid', rows: 4, mode: 'top' },
    { id: 'l10', tier: 'boss', kind: 'lines', shape: 'cross', target: 10, given: {}, chips: [1, 2, 3, 4, 5], tip: 'The middle circle is in BOTH lines. Try the BIGGEST number in the middle!', why: ['With 5 in the middle, the pairs 1 + 4 and 2 + 3 each need to make 5.'] },
    { id: 'l11', tier: 'boss', kind: 'lines', shape: 'tri', target: 11, given: {}, chips: [1, 2, 3, 4, 5, 6], tip: 'Corners count twice. Try even numbers 2, 4, 6 in the corners!', why: ['Corners 2, 4, 6 with middles 5, 1, 3 make every side 11.'] },
    { id: 'k2', tier: 'boss', kind: 'climb', set: 2 },
  ];

  LF.runner({
    key: 'puzzlepeak', app: 'Puzzle Peak', title: 'Puzzle Peak', icon: '⛰️', levels, remixable: true,
    kinds: { path, pyramid, sudoku, lines, climb },
    intro: { title: 'PUZZLE PEAK', color: 'var(--yellow)', kicker: 'App 3 of 3 · Practice & Boss Battle', panels: ['Paths & pyramids', 'Sudoku & magic lines', 'Climb to the top'], button: 'Start climbing' },
    greet: 'Welcome to Puzzle Peak! Pick a puzzle and start climbing.',
    finish: { title: 'PEAK CONQUERED!', text: 'Number paths, pyramids, sudoku, magic lines and two Kangaroo climbs. You are a real puzzle master!', next: '../index.html', nextLabel: 'Back to the hub' },
  });
})();
