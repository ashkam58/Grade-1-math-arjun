/* ============================================================
   Puzzle runner — shared engine for LearnFun puzzle apps
   level path · "pick your next puzzle" · stickers · jam reward
   help ladder · teacher solutions · seeded puzzles · remix
   ============================================================ */
(function () {
  'use strict';
  const { $, $$, esc, audio: A } = LF;

  /* ---------- seeded randomness (same puzzle every time unless remixed) ---------- */
  LF.rng = function (seed) {
    let h = 1779033703 ^ String(seed).length;
    for (const ch of String(seed)) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  LF.rint = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
  LF.pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
  LF.shuffle = (rnd, arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  /* ---------- stickers ---------- */
  const STICKERS = ['🦄', '🚀', '🐙', '🦖', '🌈', '⚡', '🐼', '🍩', '🎸', '🏆', '🦊', '🐳', '🌟', '🍕', '🤖', '🦋', '🐸', '🎈', '🍉', '👑', '🐯', '🛸', '🧩', '🎨', '🦜', '🍦', '🐢', '🌻', '🥁', '🎯'];
  LF.addSticker = () => { const s = LF.store.get('stickers', []); const next = STICKERS[s.length % STICKERS.length]; s.push(next); LF.store.set('stickers', s); return next; };

  /* ---------- Jam: a 30-second musical reward every 3 wins ---------- */
  LF.jam = function () {
    if ($('.jam')) return;
    const pads = [
      { l: 'DO', n: 5, c: '#FF4F8B' }, { l: 'RE', n: 6, c: '#FFB020' }, { l: 'MI', n: 7, c: '#FFD23F' }, { l: 'SO', n: 8, c: '#14B8A6' },
      { l: 'LA', n: 9, c: '#2F6BFF' }, { l: 'HI DO', n: 10, c: '#8b5cf6' }, { l: 'CHORD 1', ch: 0, c: '#1B1B2F' }, { l: 'CHORD 2', ch: 1, c: '#1B1B2F' },
    ];
    const ov = document.createElement('div');
    ov.className = 'overlay jam';
    ov.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="Music jam reward">
      <h1 class="title-card" style="color:var(--mint);font-size:clamp(2.2rem,7vw,3.6rem)">JAM TIME!</h1>
      <p class="lead">3 wins in a row of thinking! Play the pads (or keys 1–8).</p>
      <div class="jam-pads">${pads.map((p, i) => `<button class="jam-pad" data-i="${i}" style="--c:${p.c}">${p.l}<small>${i + 1}</small></button>`).join('')}</div>
      <button class="btn big blue" data-close>Back to puzzles ▶</button></div>`;
    document.body.appendChild(ov);
    LF.mood('dance');
    gsap.fromTo(ov.querySelector('.panel'), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' });
    const hit = (i) => {
      const p = pads[i]; if (!p) return;
      p.ch != null ? A.chord(p.ch) : A.note(p.n);
      const el = ov.querySelector(`[data-i="${i}"]`);
      gsap.fromTo(el, { scale: 0.88 }, { scale: 1, duration: 0.35, ease: 'elastic.out(1,.4)' });
    };
    const key = (e) => { if (/^[1-8]$/.test(e.key)) hit(+e.key - 1); if (e.key === 'Escape') close(); };
    const close = () => { document.removeEventListener('keydown', key); ov.remove(); LF.mood('happy'); };
    ov.addEventListener('pointerdown', (e) => { const b = e.target.closest('.jam-pad'); if (b) hit(+b.dataset.i); });
    ov.querySelector('[data-close]').addEventListener('click', close);
    document.addEventListener('keydown', key);
    ov.querySelector('[data-close]').focus();
  };

  /* ---------- Runner ---------- */
  LF.runner = function (cfg) {
    const { key, app, levels, kinds } = cfg;
    LF.chrome({ title: cfg.title, icon: cfg.icon });
    const card = $('#card');
    const prog = LF.progress(key);
    const remix = LF.store.get('remix_' + key, '');
    levels.forEach((L) => (L.seed = L.id + remix));
    let idx = Math.min(prog.idx || 0, levels.length - 1);
    const qp = new URLSearchParams(location.search).get('level');
    if (qp != null && levels[+qp]) idx = +qp;
    let ctx = { L: levels[idx] };

    const kindTitle = (L) => (L.kind === 'rule' ? 'Name the Rule' : kinds[L.kind].title(L));
    const concept = (L) => (L.kind === 'rule' ? '' : kinds[L.kind].concept || kindTitle(L));

    LF.teacher.appName = app;
    LF.teacher.solutions = [];
    levels.forEach((L, i) => {
      const k = kinds[L.kind]; if (!k || !k.solution) return;
      try { const s = k.solution(L); (Array.isArray(s) ? s : [s]).forEach((x) => LF.teacher.solutions.push(Object.assign({ tier: L.tier, title: `Level ${i + 1} · ${kindTitle(L)}` }, x))); }
      catch (e) { console.error('solution failed', L.id, e); }
    });

    function head(L) {
      const n = levels.indexOf(L);
      return `<nav class="path" aria-label="Levels">${levels.map((x, i) =>
        `<button type="button" data-go="${i}" class="${prog.done[x.id] ? 'done' : ''} ${i === n ? 'cur' : ''} ${x.tier === 'boss' ? 'bossdot' : ''}" aria-label="Level ${i + 1}: ${esc(kindTitle(x))}${prog.done[x.id] ? ', done' : ''}">${x.kind === 'rule' ? '★' : x.tier === 'boss' ? '👑' : i + 1}</button>`).join('')}</nav>
        <div class="card-head"><span class="tag ${L.tier}">${L.tier}</span><span class="count">${esc(kindTitle(L))} · ${n + 1} of ${levels.length}</span></div>`;
    }

    const api = {
      fb(type, html) { const f = $('#fb'); if (f) { f.className = 'feedback ' + type; f.innerHTML = html; } },
      say(t, mood = 'happy', speak = true) { LF.say(t, mood, speak); },
      log(o) { LF.log(Object.assign({ app, id: ctx.L.id, hints: ctx.hints, ms: Date.now() - ctx.t0, concept: concept(ctx.L) }, o)); },
      nudge(msg, mood = 'think') { api.fb('info', '💡 ' + esc(msg)); LF.say(msg, mood); },
      good(msg) { api.fb('good', '👍 ' + esc(msg)); LF.say(msg, 'happy', false); },
      miss(msg, note, answer) {
        if (ctx.solved) return;
        ctx.misses++; A.miss();
        api.fb('try', '🔍 ' + esc(msg)); LF.say(msg, 'encourage');
        api.log({ prompt: kindTitle(ctx.L), answer: answer ?? '', correct: false, note: note || 'Try again' });
      },
      win(msg, opts = {}) {
        if (ctx.solved) return;
        const L = ctx.L; ctx.solved = true;
        const extra = ctx.hints + ctx.misses;
        const stars = ctx.shown ? 1 : extra === 0 ? 3 : extra <= 2 ? 2 : 1;
        prog.done[L.id] = true; prog.stars[L.id] = Math.max(prog.stars[L.id] || 0, stars);
        LF.saveProgress(key, prog); LF.setProgress(Object.keys(prog.done).length / levels.length);
        $$('.path button')[idx]?.classList.add('done');
        api.log({ prompt: opts.prompt || kindTitle(L), answer: opts.answer || 'solved', correct: !ctx.shown, work: opts.work || (ctx.shown ? 'viewed worked answer' : '') });
        let sticker = '';
        if (!ctx.shown) {
          LF.celebrate(['ZAP!', 'POW!', 'BOOM!', 'WHAM!', 'KAPOW!', 'YES!'][idx % 6]);
          sticker = ` <span class="sticker-new" title="New sticker">🎁 ${LF.addSticker()}</span>`;
          const w = LF.store.get('wins', 0) + 1; LF.store.set('wins', w);
          if (w % 3 === 0) setTimeout(() => LF.jam(), 1800);
        } else { A.chord(); LF.mood('encourage'); }
        api.fb('good', `${ctx.shown ? '👀' : '🎉'} ${esc(msg)}${sticker}${choiceHTML()}`);
        LF.say(msg, ctx.shown ? 'encourage' : 'celebrate');
        const hb = $('#hintbar'); if (hb) hb.hidden = true;
        const first = card.querySelector('.choice-cards .btn'); first && first.focus({ preventScroll: true });
      },
    };

    function upcoming() {
      const out = [];
      for (let j = idx + 1; j < levels.length; j++) if (!prog.done[levels[j].id]) out.push(j);
      for (let j = 0; j < idx; j++) if (!prog.done[levels[j].id]) out.push(j);
      return out;
    }
    function choiceHTML() {
      const up = upcoming();
      if (!up.length) return `<div class="choice-cards"><button class="btn big mint" data-finish>🏁 Finish ${esc(cfg.title)}</button></div>`;
      const a = up[0], b = up.find((j) => levels[j].kind !== levels[a].kind && levels[j].kind !== 'rule');
      return `<div class="choice-cards"><button class="btn big mint" data-go="${a}">▶ Next: ${esc(kindTitle(levels[a]))}</button>${b != null ? `<button class="btn big ghost" data-go="${b}">🔀 Or: ${esc(kindTitle(levels[b]))}</button>` : ''}</div>`;
    }

    function go(i) {
      idx = Math.max(0, Math.min(levels.length - 1, i));
      prog.idx = idx; LF.saveProgress(key, prog);
      LF.setProgress(Object.keys(prog.done).length / levels.length);
      const L = levels[idx];
      if (ctx.cleanup) try { ctx.cleanup(); } catch (e) {}
      ctx = { L, hints: 0, misses: 0, t0: Date.now(), solved: false, shown: false, onHelp: null, onShow: null, cleanup: null };
      Object.assign(ctx, api);
      card.innerHTML = head(L) + `<div id="stage"></div><div class="feedback info" id="fb" aria-live="polite"></div>
        <div class="hintbar" id="hintbar"><button class="btn ghost" data-help>💡 Help me</button><button class="btn ghost" data-show hidden>👀 Show me</button></div>`;
      ctx.stage = $('#stage');
      if (L.kind === 'rule') renderRule(L);
      else {
        try { kinds[L.kind].render(L, ctx); }
        catch (e) { console.error(e); ctx.stage.innerHTML = '<p class="lead">Oops, this puzzle could not load. Try the next one!</p>'; }
      }
      if (!ctx.onHelp) $('#hintbar').hidden = true;
      if (!$('#fb').innerHTML) $('#fb').classList.add('empty');
      gsap.fromTo(card, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
      LF.centerPath(card);
    }
    function renderRule(L) {
      ctx.stage.innerHTML = `<h2>🧠 Name the Rule</h2><div class="rule">${L.html}</div>
        <div class="actions"><button class="btn big blue" data-rulenext>Got it! ▶</button></div>`;
      LF.say(L.say, 'happy');
      gsap.fromTo(ctx.stage.querySelectorAll('.rule > *'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.4, ease: 'back.out(2)' });
      prog.done[L.id] = true; prog.stars[L.id] = 3; LF.saveProgress(key, prog);
      $('#fb').hidden = true;
    }

    card.addEventListener('click', (e) => {
      const g = e.target.closest('[data-go]');
      if (g) { A.tap(); go(+g.dataset.go); return; }
      if (e.target.closest('[data-rulenext]')) { const up = upcoming(); up.length ? go(up[0]) : finishApp(); return; }
      if (e.target.closest('[data-finish]')) { finishApp(); return; }
      if (e.target.closest('[data-help]')) {
        if (!ctx.onHelp || ctx.solved) return;
        ctx.hints++; A.tap(); ctx.onHelp(ctx.hints);
        if (ctx.hints >= 2 && ctx.onShow) $('[data-show]').hidden = false;
        return;
      }
      if (e.target.closest('[data-show]')) { if (ctx.solved || !ctx.onShow) return; ctx.shown = true; ctx.onShow(); }
    });

    function finishApp() {
      prog.completed = true; LF.saveProgress(key, prog);
      const vals = levels.filter((l) => l.kind !== 'rule').map((l) => prog.stars[l.id] || 0);
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length));
      LF.log({ app, id: 'complete', prompt: 'Completed ' + cfg.title, answer: `${avg} stars`, correct: true, hints: 0, ms: 0 });
      const extra = [];
      if (cfg.remixable) extra.push({ label: '🎲 Brand-new puzzles', action: () => { LF.store.set('remix_' + key, '-' + Math.random().toString(36).slice(2, 7)); LF.saveProgress(key, { idx: 0, done: {}, stars: {}, completed: true }); location.href = location.pathname; } });
      extra.push({ label: '↺ Replay', action: () => go(0) });
      LF.complete({ title: cfg.finish.title, stars: Math.max(1, avg), text: cfg.finish.text, next: cfg.finish.next, nextLabel: cfg.finish.nextLabel, extra });
    }

    LF.intro(Object.assign({}, cfg.intro, { button: prog.idx || Object.keys(prog.done).length ? 'Continue' : cfg.intro.button, onStart: () => go(idx) }));
    LF.say(cfg.greet, 'happy', false);
    return { go, levels };
  };
})();
