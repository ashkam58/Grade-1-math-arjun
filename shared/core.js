/* ============================================================
   Balance Quest — shared core (LearnFun)
   audio · speech · mascot · bubble · confetti · storage · teacher
   ============================================================ */
(function () {
  'use strict';
  const LF = (window.LF = {});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  LF.$ = $; LF.$$ = $$;
  LF.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  LF.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  LF.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- GSAP safety net (app keeps working offline) ---------- */
  if (!window.gsap) {
    const done = (v) => v && v.onComplete && setTimeout(v.onComplete, ((v.delay || 0) + (v.duration || 0)) * 1000);
    const tw = () => ({ kill() {} });
    const tl = (o) => { const t = { to: () => t, from: () => t, fromTo: () => t, set: () => t, add: () => t, call: (f) => { setTimeout(f, 0); return t; }, kill() {} }; if (o) done(o); return t; };
    window.gsap = { to: (t, v) => (done(v), tw()), from: (t, v) => (done(v), tw()), fromTo: (t, a, b) => (done(b), tw()), set() {}, timeline: tl, killTweensOf() {} };
  }

  /* ---------- Storage ---------- */
  LF.store = {
    get(k, d) { try { const v = localStorage.getItem('bq_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bq_' + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem('bq_' + k); } catch (e) {} },
  };

  /* ---------- Audio (Tone.js, warm + ASMR) ---------- */
  const A = (LF.audio = {
    ready: false, starting: false,
    sfxOn: LF.store.get('sfx', true), musicOn: LF.store.get('music', true), voiceOn: LF.store.get('voice', true),
    streak: 0,
  });
  const PENTA = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6', 'C7'];
  let S = {};
  A.init = async function () {
    if (A.ready || A.starting || !window.Tone) return;
    A.starting = true;
    try {
      await Tone.start();
      const master = new Tone.Volume(-4).toDestination();
      const verb = new Tone.Reverb({ decay: 2.4, wet: 0.24 }).connect(master);
      S.kalimba = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 8, modulationIndex: 2, oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.7, sustain: 0, release: 0.7 },
        modulation: { type: 'square' }, modulationEnvelope: { attack: 0.002, decay: 0.15, sustain: 0, release: 0.15 },
      }).connect(verb);
      S.kalimba.volume.value = -12;
      S.marimba = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.35 } }).connect(verb);
      S.marimba.volume.value = -11;
      S.rhodes = new Tone.PolySynth(Tone.FMSynth, { harmonicity: 3, modulationIndex: 1.4, envelope: { attack: 0.01, decay: 1.3, sustain: 0.15, release: 1.6 } }).connect(verb);
      S.rhodes.volume.value = -17;
      S.click = new Tone.MembraneSynth({ pitchDecay: 0.008, octaves: 3, envelope: { attack: 0.001, decay: 0.08, sustain: 0 } }).connect(master);
      S.click.volume.value = -16;
      // ambient groove bus — low, meditative
      S.groove = new Tone.Volume(-26).connect(master);
      S.kick = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 5, envelope: { attack: 0.001, decay: 0.35, sustain: 0 } }).connect(S.groove);
      const hp = new Tone.Filter(7000, 'highpass').connect(S.groove);
      S.hat = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.05, sustain: 0 } }).connect(hp);
      S.hat.volume.value = -14;
      const lp = new Tone.Filter(1100, 'lowpass').connect(S.groove);
      S.pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'sine' }, envelope: { attack: 1.4, decay: 0.5, sustain: 0.6, release: 2.5 } }).connect(lp);
      S.pad.volume.value = -4;
      S.pluck = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.005, decay: 0.25, sustain: 0, release: 0.3 } }).connect(verb);
      S.pluck.volume.value = -14;
      const chords = [['C3', 'E3', 'G3', 'B3'], ['A2', 'C3', 'E3', 'G3'], ['F2', 'A2', 'C3', 'E3'], ['G2', 'B2', 'D3', 'A3']];
      const arp = ['E5', 'G5', 'B5', 'D6', 'C6', 'A5', 'G5', 'E5'];
      let step = 0;
      Tone.Transport.bpm.value = 84;
      S.loop = new Tone.Loop((time) => {
        const s = step % 16;
        if (s === 0 || s === 10) S.kick.triggerAttackRelease('C1', '8n', time, 0.55);
        if (s % 4 === 2) S.hat.triggerAttackRelease('32n', time, 0.25);
        if (step % 32 === 0) S.pad.triggerAttackRelease(chords[(step / 32) % 4 | 0], '2m', time, 0.35);
        if (s % 4 === 3 && Math.random() < 0.35) S.pluck.triggerAttackRelease(arp[(Math.random() * arp.length) | 0], '16n', time, 0.2);
        step++;
      }, '16n');
      A.ready = true;
      if (A.musicOn) A.startGroove();
    } catch (e) { console.warn('Audio unavailable', e); }
    A.starting = false;
  };
  A.startGroove = () => { if (!A.ready) return; try { S.loop.start(0); Tone.Transport.start(); } catch (e) {} document.body.classList.add('music-on'); };
  A.stopGroove = () => { if (!A.ready) return; try { S.loop.stop(); } catch (e) {} document.body.classList.remove('music-on'); };
  const play = (fn) => { if (!A.ready || !A.sfxOn) return; try { fn(Tone.now()); } catch (e) {} };
  A.pitch = (n) => PENTA[Math.max(0, Math.min(PENTA.length - 1, Math.round(n)))];
  A.note = (n, inst = 'kalimba') => play((t) => S[inst].triggerAttackRelease(A.pitch(n), '8n', t, 0.7));
  A.tap = () => play((t) => S.marimba.triggerAttackRelease(PENTA[5 + ((Math.random() * 5) | 0)], '16n', t, 0.5));
  A.snap = () => play((t) => S.click.triggerAttackRelease('G4', '32n', t, 0.8));
  A.pop = () => play((t) => { S.click.triggerAttackRelease('C5', '32n', t, 0.6); S.marimba.triggerAttackRelease('G5', '32n', t + 0.03, 0.4); });
  A.soft = () => play((t) => { S.marimba.triggerAttackRelease('E3', '16n', t, 0.35); S.marimba.triggerAttackRelease('C3', '16n', t + 0.12, 0.3); });
  A.chord = (root = 0) => play((t) => S.rhodes.triggerAttackRelease([['C4', 'E4', 'G4', 'B4', 'D5'], ['F3', 'A3', 'C4', 'E4', 'G4'], ['G3', 'B3', 'D4', 'F4', 'A4']][root % 3], '2n', t, 0.5));
  A.success = () => {
    A.streak++;
    const len = Math.min(3 + A.streak, 9);
    play((t) => { for (let i = 0; i < len; i++) S.kalimba.triggerAttackRelease(PENTA[i + 2], '16n', t + i * 0.075, 0.6); S.rhodes.triggerAttackRelease(['C4', 'E4', 'G4', 'B4', 'D5'], '2n', t + len * 0.075, 0.45); });
  };
  A.miss = () => { A.streak = 0; A.soft(); };
  A.fanfare = () => play((t) => {
    const run = ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'];
    run.forEach((n, i) => S.kalimba.triggerAttackRelease(n, '16n', t + i * 0.09, 0.7));
    S.rhodes.triggerAttackRelease(['F3', 'A3', 'C4', 'E4'], '4n', t + 0.7, 0.5);
    S.rhodes.triggerAttackRelease(['G3', 'B3', 'D4', 'F4'], '4n', t + 1.05, 0.5);
    S.rhodes.triggerAttackRelease(['C4', 'E4', 'G4', 'B4', 'D5'], '1n', t + 1.4, 0.6);
  });
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => A.init(), { passive: true }));

  /* ---------- Speech ---------- */
  let voice = null;
  const pickVoice = () => {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
    voice = vs.find((v) => /female|samantha|zira|aria|jenny|google uk english female|google us/i.test(v.name)) || vs[0] || null;
  };
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  LF.speak = function (text, onBoundary) {
    if (!A.voiceOn || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/[□?]/g, (c) => (c === '□' ? ' box ' : c)));
      u.rate = 0.92; u.pitch = 1.12; if (voice) u.voice = voice;
      const m = $('.mascot');
      u.onstart = () => m && m.classList.add('talking');
      u.onend = u.onerror = () => { m && m.classList.remove('talking'); $$('.word.hl').forEach((w) => w.classList.remove('hl')); };
      if (onBoundary) u.onboundary = onBoundary;
      speechSynthesis.speak(u);
    } catch (e) {}
  };

  /* ---------- Mascot ---------- */
  LF.mascotSVG = `
  <svg class="pip" viewBox="0 0 120 132" aria-hidden="true">
   <g class="body">
    <line x1="60" y1="26" x2="60" y2="10" stroke="#1B1B2F" stroke-width="4" stroke-linecap="round"/>
    <path class="antenna-star" d="M60 0l3.2 6.4 7 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7-1z" fill="#FFD23F" stroke="#1B1B2F" stroke-width="2.2" stroke-linejoin="round"/>
    <g class="arm arm-l"><path d="M24 82 Q8 84 6 66" fill="none" stroke="#1B1B2F" stroke-width="12" stroke-linecap="round"/><path d="M24 82 Q8 84 6 66" fill="none" stroke="#FF4F8B" stroke-width="6" stroke-linecap="round"/></g>
    <g class="arm arm-r"><path d="M96 82 Q112 84 114 66" fill="none" stroke="#1B1B2F" stroke-width="12" stroke-linecap="round"/><path d="M96 82 Q112 84 114 66" fill="none" stroke="#FF4F8B" stroke-width="6" stroke-linecap="round"/></g>
    <ellipse cx="46" cy="124" rx="11" ry="6" fill="#1B1B2F"/><ellipse cx="74" cy="124" rx="11" ry="6" fill="#1B1B2F"/>
    <ellipse cx="60" cy="76" rx="42" ry="46" fill="#14B8A6" stroke="#1B1B2F" stroke-width="4"/>
    <ellipse cx="60" cy="76" rx="38" ry="42" fill="none" stroke="#5FE3D3" stroke-width="4" stroke-dasharray="40 200" transform="rotate(-140 60 76)"/>
    <ellipse cx="60" cy="96" rx="24" ry="18" fill="#A8F0E8"/>
    <ellipse cx="44" cy="62" rx="12" ry="13" fill="#fff" stroke="#1B1B2F" stroke-width="3.5"/>
    <ellipse cx="76" cy="62" rx="12" ry="13" fill="#fff" stroke="#1B1B2F" stroke-width="3.5"/>
    <g class="pupil"><circle cx="46" cy="64" r="6" fill="#1B1B2F"/><circle cx="78" cy="64" r="6" fill="#1B1B2F"/><circle cx="48" cy="61.5" r="2.2" fill="#fff"/><circle cx="80" cy="61.5" r="2.2" fill="#fff"/></g>
    <ellipse class="lid" cx="44" cy="62" rx="12.5" ry="13.5" fill="#14B8A6"/><ellipse class="lid" cx="76" cy="62" rx="12.5" ry="13.5" fill="#14B8A6"/>
    <ellipse cx="33" cy="80" rx="6" ry="4" fill="#FF8DB3" opacity=".8"/><ellipse cx="87" cy="80" rx="6" ry="4" fill="#FF8DB3" opacity=".8"/>
    <path class="m m-smile" d="M48 82 Q60 94 72 82" fill="none" stroke="#1B1B2F" stroke-width="4" stroke-linecap="round"/>
    <path class="m m-soft" d="M51 84 Q60 90 69 84" fill="none" stroke="#1B1B2F" stroke-width="4" stroke-linecap="round"/>
    <ellipse class="m m-o" cx="60" cy="86" rx="5" ry="6" fill="#1B1B2F"/>
    <path class="m m-open" d="M46 80 Q60 104 74 80 Z" fill="#1B1B2F" stroke="#1B1B2F" stroke-width="3" stroke-linejoin="round"/>
    <path class="m m-talk" d="M50 81 Q60 96 70 81 Z" fill="#1B1B2F" stroke="#1B1B2F" stroke-width="3" stroke-linejoin="round"/>
   </g>
  </svg>`;
  LF.mood = (m) => { const el = $('.mascot'); if (el) el.dataset.mood = m; };
  let moodTimer;
  LF.moodFor = (m, ms = 2200, back = 'happy') => { LF.mood(m); clearTimeout(moodTimer); moodTimer = setTimeout(() => LF.mood(back), ms); };

  /* ---------- Speech bubble with tappable word pills ---------- */
  let lastSay = '';
  LF.say = function (text, mood = 'happy', speak = true) {
    lastSay = text;
    const box = $('#bubbleWords');
    if (box) {
      const words = String(text).split(/\s+/).filter(Boolean);
      let idx = 0;
      box.innerHTML = words.map((w) => { const start = idx; idx += w.length + 1; return `<button type="button" class="word" data-i="${start}">${LF.esc(w)}</button>`; }).join(' ');
      if (!LF.reduced) gsap.fromTo(box.querySelectorAll('.word'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.025, ease: 'back.out(2)' });
    }
    LF.mood(mood);
    if (speak) LF.speakBubble();
  };
  LF.speakBubble = () => {
    const ws = $$('#bubbleWords .word');
    LF.speak(lastSay, (e) => {
      const i = e.charIndex; let hit = null;
      ws.forEach((w) => { if (+w.dataset.i <= i) hit = w; w.classList.remove('hl'); });
      hit && hit.classList.add('hl');
    });
  };
  document.addEventListener('click', (e) => {
    const w = e.target.closest('.word');
    if (w) { $$('.word.hl').forEach((x) => x.classList.remove('hl')); w.classList.add('hl'); A.tap(); LF.speak(w.textContent); }
  });

  /* ---------- Comic pop + confetti ---------- */
  LF.pop = function (text, color = 'var(--yellow)') {
    const el = document.createElement('div');
    el.className = 'comic-pop'; el.textContent = text; el.style.color = color;
    document.body.appendChild(el);
    gsap.fromTo(el, { scale: 0.2, rotation: -14, opacity: 0 }, { scale: 1, rotation: -4, opacity: 1, duration: 0.45, ease: 'back.out(3)' });
    gsap.to(el, { opacity: 0, y: -40, delay: 0.95, duration: 0.4, onComplete: () => el.remove() });
    setTimeout(() => el.remove(), 2200);
  };
  LF.confetti = function (n = 140) {
    let c = $('#confetti');
    if (!c) { c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c); }
    const ctx = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = ['#FF4F8B', '#FFD23F', '#2F6BFF', '#14B8A6', '#ffffff'];
    const ps = Array.from({ length: LF.reduced ? 30 : n }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 6,
      r: Math.random() * 7 + 4, c: cols[(Math.random() * cols.length) | 0], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, s: Math.random() < 0.5,
    }));
    let f = 0;
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => {
        p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.strokeStyle = '#1B1B2F'; ctx.lineWidth = 2;
        if (p.s) { ctx.beginPath(); ctx.arc(0, 0, p.r * 0.7, 0, 7); ctx.fill(); ctx.stroke(); } else { ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.strokeRect(-p.r, -p.r / 2, p.r * 2, p.r); }
        ctx.restore();
      });
      if (++f < 160) requestAnimationFrame(tick); else ctx.clearRect(0, 0, c.width, c.height);
    })();
  };
  LF.celebrate = (word = 'ZAP!') => { LF.pop(word); LF.confetti(); A.success(); LF.moodFor('celebrate', 2400); };

  /* ---------- Number pad ---------- */
  LF.numpad = function (host, { onSubmit, maxLen = 2, label = 'Your answer' } = {}) {
    let val = '';
    host.innerHTML = `<div class="numpad" role="group" aria-label="${LF.esc(label)}">
      <div class="numpad-display" aria-live="polite">?</div>
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-n="${n}" aria-label="${n}">${n}</button>`).join('')}
      <button type="button" class="del" data-d aria-label="Delete">⌫</button>
      <button type="button" data-n="0" aria-label="0">0</button>
      <button type="button" class="ok" data-ok aria-label="Check answer">✓</button></div>`;
    const disp = host.querySelector('.numpad-display');
    const show = () => (disp.textContent = val === '' ? '?' : val);
    const press = (n) => { if (val.length < maxLen) { val = (val === '0' ? '' : val) + n; show(); A.note(+n + 2, 'marimba'); } };
    const del = () => { val = val.slice(0, -1); show(); A.snap(); };
    const ok = () => { if (val === '') return; onSubmit && onSubmit(+val); };
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.n != null) press(b.dataset.n); else if (b.hasAttribute('data-d')) del(); else if (b.hasAttribute('data-ok')) ok();
    });
    const key = (e) => {
      if (!document.body.contains(host) || host.offsetParent === null || e.target.closest('input,textarea') || $('.teacher:not([hidden])')) return;
      if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter' && !e.target.closest('button')) ok();
    };
    document.addEventListener('keydown', key);
    return { clear() { val = ''; show(); }, get value() { return val; }, destroy() { document.removeEventListener('keydown', key); } };
  };

  /* ---------- Learning log (for teacher view) ---------- */
  LF.log = function (entry) {
    const log = LF.store.get('log', []);
    log.push(Object.assign({ t: Date.now() }, entry));
    if (log.length > 600) log.splice(0, log.length - 600);
    LF.store.set('log', log);
    if (entry.concept) {
      const c = LF.store.get('concepts', {});
      const k = entry.concept; c[k] = c[k] || { right: 0, wrong: 0 };
      entry.correct ? c[k].right++ : c[k].wrong++;
      LF.store.set('concepts', c);
    }
    if (entry.correct) {
      const today = new Date().toISOString().slice(0, 10);
      const s = LF.store.get('streak', { last: '', count: 0 });
      if (s.last !== today) {
        const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
        s.count = s.last === y ? s.count + 1 : 1; s.last = today; LF.store.set('streak', s);
      }
    }
  };
  LF.progress = (app) => LF.store.get('prog_' + app, { idx: 0, done: {}, stars: {}, completed: false });
  LF.saveProgress = (app, p) => LF.store.set('prog_' + app, p);

  /* ---------- Teacher zone ---------- */
  LF.teacher = {
    solutions: [], appName: '',
    open(tab = 'activity') {
      let el = $('#teacherZone');
      if (!el) {
        el = document.createElement('div'); el.id = 'teacherZone'; el.className = 'teacher'; el.hidden = true;
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Teacher zone');
        el.innerHTML = `<header><h2>👩‍🏫 Teacher Zone <small style="font-size:.8rem;opacity:.75">(not for students)</small></h2>
          <div class="tabs" role="tablist"><button role="tab" data-tab="activity">Student activity</button>
          ${this.solutions.length ? '<button role="tab" data-tab="solutions">Solutions & explanations</button>' : ''}</div>
          <button class="btn ghost" data-close style="min-height:48px">✕ Close</button></header><div class="t-body"></div>`;
        document.body.appendChild(el);
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-close]')) this.close();
          const t = e.target.closest('[data-tab]'); if (t) this.render(t.dataset.tab);
          if (e.target.closest('[data-reset]') && confirm('Reset all Balance Quest progress and the activity log on this device?')) {
            Object.keys(localStorage).filter((k) => k.startsWith('bq_') && !/^bq_(sfx|music|voice)$/.test(k)).forEach((k) => localStorage.removeItem(k));
            location.reload();
          }
        });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden) this.close(); });
      }
      el.hidden = false; this.render(tab); el.querySelector('[data-close]').focus();
    },
    close() { const el = $('#teacherZone'); if (el) el.hidden = true; },
    render(tab) {
      const el = $('#teacherZone'); const body = el.querySelector('.t-body');
      $$('[data-tab]', el).forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
      if (tab === 'solutions') {
        body.innerHTML = `<p><b>${LF.esc(this.appName)}</b> — every question with its answer and a full worked solution. Use for marking, discussion or demonstration.</p>` +
          this.solutions.map((s, i) => `<div class="sol"><h4>${i + 1}. <span class="tag ${s.tier || ''}" style="font-size:.75rem">${LF.esc(s.tier || '')}</span> ${LF.esc(s.title)}</h4>
          <div>${s.q}</div><div style="margin-top:6px">Answer: <span class="ans">${s.answer}</span></div>
          <ol>${s.steps.map((x) => `<li>${x}</li>`).join('')}</ol>${s.misconception ? `<p style="margin:8px 0 0"><b>Watch for:</b> ${s.misconception}</p>` : ''}</div>`).join('');
        return;
      }
      const log = LF.store.get('log', []);
      const concepts = LF.store.get('concepts', {});
      const right = log.filter((l) => l.correct).length;
      const hints = log.reduce((a, l) => a + (l.hints || 0), 0);
      const ms = log.reduce((a, l) => a + Math.min(l.ms || 0, 300000), 0);
      const streak = LF.store.get('streak', { count: 0 });
      const mastered = Object.entries(concepts).filter(([, v]) => v.right >= 3 && v.right >= v.wrong * 2).map(([k]) => k);
      const revise = Object.entries(concepts).filter(([, v]) => v.wrong >= 2 && !(v.right >= 3 && v.right >= v.wrong * 2)).map(([k]) => k);
      const mistakes = {};
      log.filter((l) => !l.correct && l.note).forEach((l) => (mistakes[l.note] = (mistakes[l.note] || 0) + 1));
      const topM = Object.entries(mistakes).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const apps = {}; log.forEach((l) => { apps[l.app] = apps[l.app] || { n: 0, ok: 0 }; apps[l.app].n++; if (l.correct) apps[l.app].ok++; });
      const fmt = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      body.innerHTML = `
        <div class="t-stats">
          <div>Attempts<b>${log.length}</b></div><div>Correct<b>${log.length ? Math.round((right / log.length) * 100) : 0}%</b></div>
          <div>Hints used<b>${hints}</b></div><div>Time on task<b>${Math.round(ms / 60000)} min</b></div><div>Daily streak<b>${streak.count || 0} 🔥</b></div>
        </div>
        <div class="t-cols">
          <section><h3>✅ Concepts mastered</h3>${mastered.length ? mastered.map((m) => `<div>• ${LF.esc(m)}</div>`).join('') : '<i>None yet</i>'}</section>
          <section><h3>🔁 Needs revision</h3>${revise.length ? revise.map((m) => `<div>• ${LF.esc(m)}</div>`).join('') : '<i>Nothing flagged</i>'}</section>
          <section><h3>🧠 Common mistakes</h3>${topM.length ? topM.map(([m, n]) => `<div>• ${LF.esc(m)} <b>×${n}</b></div>`).join('') : '<i>No pattern yet</i>'}</section>
          <section><h3>📚 Progress by app</h3>${Object.keys(apps).length ? Object.entries(apps).map(([k, v]) => `<div>• ${LF.esc(k)}: ${v.ok}/${v.n} correct</div>`).join('') : '<i>No activity yet</i>'}</section>
        </div>
        <h3 style="margin:0 0 8px">Recent attempts (newest first)</h3>
        <div style="overflow:auto"><table><thead><tr><th>When</th><th>App</th><th>Question</th><th>Student answer</th><th>Result</th><th>Hints</th><th>Time</th><th>Working / note</th></tr></thead><tbody>
        ${log.slice(-60).reverse().map((l) => `<tr><td>${fmt(l.t)}</td><td>${LF.esc(l.app)}</td><td>${LF.esc(l.prompt || '')}</td><td>${LF.esc(l.answer ?? '')}</td>
          <td class="${l.correct ? 'ok-c' : 'no-c'}">${l.correct ? 'Correct' : 'Not yet'}</td><td>${l.hints || 0}</td><td>${Math.round((l.ms || 0) / 1000)}s</td><td>${LF.esc(l.work || l.note || '')}</td></tr>`).join('') || '<tr><td colspan="8"><i>No attempts recorded on this device yet.</i></td></tr>'}
        </tbody></table></div>
        <p style="margin-top:16px"><button class="btn pink" data-reset>Reset progress on this device</button></p>`;
    },
  };

  /* ---------- Chrome: top bar, coach, footer, WhatsApp ---------- */
  const WA = 'https://wa.me/918002416363';
  LF.waIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.8.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.6c-.1-.2-.3-.3-.6-.5z"/></svg>';
  LF.chrome = function ({ title, icon = '⭐', hub = '../index.html', showCoach = true } = {}) {
    const top = document.createElement('header');
    top.className = 'topbar';
    top.innerHTML = `
      <a class="icon-btn" href="${hub}" aria-label="Back to Balance Quest hub" title="Hub">🏠</a>
      <div class="tb-title"><span aria-hidden="true">${icon}</span><span class="t-text">${LF.esc(title)}</span></div>
      <div class="tb-progress" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
      <span class="tb-spacer"></span>
      <button class="icon-btn" data-t="sfx" aria-label="Sound effects" title="Sound effects">🔔</button>
      <button class="icon-btn" data-t="music" aria-label="Background music" title="Chill groove">🎵<span class="eq"><b></b><b></b><b></b><b></b></span></button>
      <button class="icon-btn" data-t="voice" aria-label="Read aloud voice" title="Voice coach">🗣️</button>
      <button class="icon-btn" data-t="focus" aria-label="Focus mode" title="Focus mode">🎯</button>
      <button class="icon-btn" data-teacher aria-label="Teacher zone" title="Teacher zone">👩‍🏫</button>`;
    document.body.prepend(top);
    const states = { sfx: A.sfxOn, music: A.musicOn, voice: A.voiceOn, focus: LF.store.get('focus', false) };
    const sync = () => {
      $$('[data-t]', top).forEach((b) => b.setAttribute('aria-pressed', !!states[b.dataset.t]));
      document.body.classList.toggle('focus', !!states.focus);
      document.body.classList.toggle('music-on', !!(states.music && A.ready));
    };
    top.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-t]');
      if (b) {
        const k = b.dataset.t; states[k] = !states[k]; LF.store.set(k, states[k]);
        if (k === 'sfx') A.sfxOn = states[k];
        if (k === 'voice') { A.voiceOn = states[k]; if (!states[k] && 'speechSynthesis' in window) speechSynthesis.cancel(); }
        if (k === 'music') { A.musicOn = states[k]; await A.init(); states[k] ? A.startGroove() : A.stopGroove(); }
        sync(); A.tap();
      }
      if (e.target.closest('[data-teacher]')) LF.teacher.open();
    });
    sync();
    const iv = setInterval(() => { if (A.ready) { sync(); clearInterval(iv); } }, 400);

    if (showCoach) {
      const coach = $('.coach');
      if (coach) {
        coach.innerHTML = `<div class="mascot" data-mood="happy" role="img" aria-label="Pip the mascot" title="Tap Pip!">${LF.mascotSVG}</div>
          <div class="bubble" aria-live="polite"><div class="words" id="bubbleWords"></div>
          <button class="btn ghost replay" type="button" data-replay>🔊 Replay</button></div>`;
        coach.querySelector('[data-replay]').addEventListener('click', () => LF.speakBubble());
        coach.querySelector('.mascot').addEventListener('click', () => { LF.moodFor('dance', 1800); A.note(5 + ((Math.random() * 6) | 0)); });
      }
    }
    const foot = document.createElement('footer');
    foot.className = 'site-foot';
    foot.innerHTML = `Made with ♥ by <a href="https://learnfun.in" target="_blank" rel="noopener">LearnFun</a> ·
      WhatsApp <a href="${WA}" target="_blank" rel="noopener">+91 80024 16363</a> · Call <a href="tel:+918839694312">+91 88396 94312</a>`;
    document.body.appendChild(foot);
    const wa = document.createElement('a');
    wa.className = 'wa-float'; wa.href = WA; wa.target = '_blank'; wa.rel = 'noopener'; wa.setAttribute('aria-label', 'Chat with LearnFun on WhatsApp'); wa.innerHTML = LF.waIcon;
    document.body.appendChild(wa);
  };
  LF.centerPath = (root) => { const c = root.querySelector('.path .cur'), nav = c && c.parentNode; if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = c.offsetLeft - nav.clientWidth / 2; };
  LF.setProgress = (frac) => {
    const bar = $('.tb-progress'); if (!bar) return;
    const pct = Math.round(Math.max(0, Math.min(1, frac)) * 100);
    bar.firstElementChild.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
  };

  /* ---------- Intro + completion overlays ---------- */
  LF.intro = function ({ title, color = 'var(--pink)', kicker, panels = [], button = "Let's go!", onStart }) {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${LF.esc(title)}">
      <div style="width:120px;margin:0 auto">${LF.mascotSVG}</div>
      <p class="lead" style="margin:4px 0 0">${kicker || ''}</p>
      <h1 class="title-card" style="color:${color}">${LF.esc(title)}</h1>
      <div class="panel-strip">${panels.map((p, i) => `<div><b>${i + 1}</b>${p}</div>`).join('')}</div>
      <button class="btn big blue" data-go>${button} ▶</button></div>`;
    document.body.appendChild(ov);
    const pnl = ov.querySelector('.panel');
    gsap.fromTo(pnl, { scale: 0.6, rotation: -3, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.8)' });
    gsap.fromTo(ov.querySelectorAll('.panel-strip div'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, delay: 0.3, duration: 0.4, ease: 'back.out(2)' });
    const go = ov.querySelector('[data-go]'); go.focus();
    go.addEventListener('click', async () => { await A.init(); A.chord(); ov.remove(); onStart && onStart(); });
  };
  LF.complete = function ({ title = 'LEVEL UP!', stars = 3, text = '', next, nextLabel = 'Continue', extra = [] }) {
    LF.confetti(200); A.fanfare(); LF.mood('dance');
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${LF.esc(title)}">
      <div style="width:130px;margin:0 auto" class="mascot" data-mood="dance">${LF.mascotSVG}</div>
      <h1 class="title-card" style="color:var(--yellow)">${LF.esc(title)}</h1>
      <div class="stars" aria-label="${stars} of 3 stars">${[0, 1, 2].map((i) => `<span class="${i < stars ? '' : 'off'}">⭐</span>`).join('')}</div>
      <p class="lead">${text}</p>
      <div class="actions">${next ? `<a class="btn big mint" href="${next}">${LF.esc(nextLabel)} ▶</a>` : ''}
      ${extra.map((x, i) => `<button class="btn ghost" data-x="${i}">${LF.esc(x.label)}</button>`).join('')}</div></div>`;
    document.body.appendChild(ov);
    gsap.fromTo(ov.querySelector('.panel'), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.8)' });
    ov.addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (b) { ov.remove(); extra[+b.dataset.x].action(); } });
    (ov.querySelector('a,button') || ov).focus();
  };
})();
