/* =========================================================
   LIBRETTO SFOGLIABILE
   makeBook({ dir, pages }) -> { el, step, exit, destroy }
   dir + '01.webp' = copertina, 02…(pages-1) = doppie pagine, ultima = quarta
   Frecce, clic, trascinamento, dito, rotella/trackpad, barra.
   ========================================================= */
function makeBook({ dir, pages, name = '', ratio = 419.528 / 595.276 }) {
  const LAST = pages - 1, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = document.createElement('div');
  el.className = 'book';
  el.innerHTML = `
    <canvas role="img"></canvas>
    <button class="arr prev" aria-label="previous page"><svg viewBox="0 0 43 37"><path d="M43 18.5H4M20 2L3.5 18.5 20 35"/></svg></button>
    <button class="arr next" aria-label="next page"><svg viewBox="0 0 43 37"><path d="M0 18.5h39M23 2l16.5 16.5L23 35"/></svg></button>
    <div class="book-bar array"><span class="book-n" aria-live="polite"></span>
      <input type="range" min="0" max="${LAST}" value="0" aria-label="page">
      <button class="book-full">full screen</button></div>`;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d');
  const bPrev = el.querySelector('.prev'), bNext = el.querySelector('.next');
  const out = el.querySelector('.book-n'), bar = el.querySelector('input'), bFull = el.querySelector('.book-full');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const two = n => String(n).padStart(2, '0');

  let at = 0;          // tavola aperta: 0 = copertina, LAST = quarta
  let side = 1;        // sul telefono si legge una facciata alla volta: -1 sinistra, 1 destra
  let goal = null;     // dove si sta andando, se si preme piu' volte
  let turn = null;     // foglio in movimento { a, b, t } con a < b, t 0→1
  let pan = null;      // spostamento sinistra/destra sul telefono
  let raf = 0, w = 0, h = 0, W = 0, H = 0, single = false, home = null, dead = false;

  /* ---------- immagini: solo quelle vicine ---------- */
  const cache = new Map();
  function sheet(i) {
    if (i < 0 || i > LAST) return null;
    let s = cache.get(i);
    if (!s) {
      const im = new Image();
      s = { im, ok: false };
      s.wait = new Promise(r => { im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { s.ok = true; r(); ask(); }); }; im.onerror = () => { cache.delete(i); r(); }; });
      im.src = `${dir}${two(i + 1)}.webp`;
      cache.set(i, s);
    }
    return s;
  }
  function near() {
    [0, 1, -1, 2, -2, 3].forEach(d => sheet(at + d));
    for (const k of cache.keys()) if (Math.abs(k - at) > 6 && !(turn && (k === turn.a || k === turn.b))) cache.delete(k);
  }

  /* ---------- disegno ---------- */
  const hasL = i => i > 0, hasR = i => i < LAST;
  const shift = (i, sd = side) => i === 0 ? -.5 : i === LAST ? .5 : single ? -sd * .5 : 0;
  // facciata: which -1 sinistra, 1 destra; u0..u1 porzione in larghezza
  function face(i, which, u0, u1, x, y, dw, dh) {
    const s = sheet(i);
    if (!s || !s.ok) { g.fillStyle = '#fff'; g.fillRect(x, y, dw, dh); return; }
    const iw = s.im.naturalWidth, ih = s.im.naturalHeight, alone = i === 0 || i === LAST;
    const pw = alone ? iw : iw / 2, ox = alone || which < 0 ? 0 : pw;
    g.drawImage(s.im, ox + u0 * pw, 0, (u1 - u0) * pw, ih, x, y, dw, dh);
  }
  function flat(i, which, cx, y, stack) { // pagina ferma, con le altre sotto
    const x = which < 0 ? cx - W : cx;
    const n = Math.round(stack * Math.max(3, W * .016));
    g.save(); g.shadowColor = 'rgba(0,0,0,.26)'; g.shadowBlur = W * .06; g.shadowOffsetY = W * .018; g.fillStyle = '#fff';
    g.fillRect(which < 0 ? x - n : x, y, W + n, H); g.restore();
    for (let k = n; k > 0; k--) { g.fillStyle = k % 2 ? '#d9d7d2' : '#f7f6f3'; g.fillRect(which < 0 ? x - k : x + W + k - 1, y, 1, H); }
    face(i, which, 0, 1, x, y, W, H);
    const gr = g.createLinearGradient(cx, 0, cx + which * W * .13, 0);
    const c = i === 0 || i === LAST ? .16 : .2;
    gr.addColorStop(0, `rgba(0,0,0,${c})`); gr.addColorStop(.25, `rgba(0,0,0,${c * .4})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(which < 0 ? cx - W * .13 : cx, y, W * .13, H);
  }
  function leaf(a, b, t, cx, cy) { // foglio che si piega: tante strisce lungo una curva
    const N = 110, D = W * 8, lift = Math.sin(Math.PI * t), k = 1.25;
    let x = 0, z = 0, px = cx, pf = 1;
    const reach = [];
    for (let i = 0; i < N; i++) {
      const u = (i + .5) / N, fi = clamp(Math.PI * t + k * lift * (u - .5), 0, Math.PI);
      x += Math.cos(fi) * W / N; z += Math.sin(fi) * W / N;
      const f = D / (D - z), nx = Math.round(cx + x * f);
      reach.push([px, nx, (pf + f) / 2, fi, i]); px = nx; pf = f;
    }
    // ombra che il foglio lascia sulle pagine ferme
    const edge = reach[N - 1][1], sg = Math.sign(edge - cx) || 1;
    if (sg > 0 ? hasR(b) : hasL(a)) {
      const from = edge, len = W * (.08 + .3 * lift), gr = g.createLinearGradient(from, 0, from + sg * len, 0);
      gr.addColorStop(0, `rgba(0,0,0,${.3 * lift})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.beginPath(); g.rect(sg > 0 ? cx : cx - W, cy - H / 2, W, H); g.clip();
      g.fillStyle = gr; g.fillRect(sg > 0 ? from : from - len, cy - H / 2, len, H); g.restore();
    }
    for (const [x0, x1, f, fi, i] of reach) {
      const dw = Math.abs(x1 - x0); if (!dw) continue;
      const front = x1 > x0, X = Math.min(x0, x1), hh = H * f, y = cy - hh / 2;
      if (front) face(a, 1, i / N, (i + 1) / N, X, y, dw, hh);
      else face(b, -1, 1 - (i + 1) / N, 1 - i / N, X, y, dw, hh);
      const c = Math.cos(fi), dark = front ? .30 * (1 - c) : .16 * (1 + c);
      g.fillStyle = `rgba(0,0,0,${(dark + .16 * Math.max(0, 1 - i / N * 8)).toFixed(3)})`; g.fillRect(X, y, dw, hh);
    }
  }
  function draw() {
    if (!W) return;
    g.clearRect(0, 0, w, h);
    const a = turn ? turn.a : at, b = turn ? turn.b : at, t = turn ? turn.t : 0;
    let off = turn ? mix(shift(a, turn.sa), shift(b, turn.sb), t) : shift(at);
    if (pan) off = mix(pan.from, pan.to, pan.k);
    const cx = Math.round(w / 2 + off * W), cy = Math.round(h / 2), y = Math.round(cy - H / 2);
    const done = mix(a, b, t) / LAST;
    if (hasL(a)) flat(a, -1, cx, y, done);
    if (hasR(b)) flat(b, 1, cx, y, 1 - done);
    if (turn) leaf(a, b, t, cx, cy);
  }
  const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };

  /* ---------- movimento ---------- */
  function tween(ms, fn, end) {
    if (still) ms = 1;
    const t0 = performance.now(); let live = true;
    (function go(now) {
      if (!live || dead) return;
      const k = clamp((now - t0) / ms, 0, 1); fn(k); draw();
      if (k < 1) requestAnimationFrame(go); else end && end();
    })(t0);
    return () => { live = false; };
  }
  let stop = null;
  const ease = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, soft = k => 1 - (1 - k) ** 3;
  const setTurn = (to, sd) => { const f = to > at; turn = { a: f ? at : to, b: f ? to : at, t: f ? 0 : 1, sa: f ? side : sd, sb: f ? sd : side, to, sd }; };
  function settle(yes, ms, e = ease) { // porta il foglio a destinazione, o lo rimette giu'
    const T = turn, from = T.t, target = (T.b === T.to) === yes ? 1 : 0;
    if (stop) stop();
    stop = tween(ms, k => { T.t = mix(from, target, e(k)); }, () => {
      stop = null; turn = null;
      if (yes) { at = T.to; side = T.sd; }
      near(); label(); draw();
      if (goal !== null && goal !== at) run(); else goal = null;
    });
  }
  function run() { // vicino: un foglio alla volta; lontano: un salto solo
    const d = goal - at, to = Math.abs(d) > 4 ? goal : at + Math.sign(d), sd = d > 0 ? -1 : 1;
    const ms = Math.abs(d) > 1 && Math.abs(d) <= 4 ? 260 : 820, s = sheet(to);
    const go = () => { if (dead || turn) return; setTurn(to, sd); settle(true, ms); };
    if (!s || s.ok) go(); else Promise.race([s.wait, new Promise(r => setTimeout(r, 1500))]).then(go);
  }
  let waiting = false;
  function goTo(i) {
    i = clamp(i, 0, LAST);
    const moving = !!turn || waiting;
    if (peeking) { peeking = false; if (stop) stop(); stop = null; turn = null; goal = i; if (i !== at) start(); return; }
    goal = i; label();
    if (!moving && i !== at) start();
  }
  function start() { waiting = true; Promise.resolve().then(() => { waiting = false; if (!turn && goal !== null && goal !== at) run(); }); }
  function panTo(sd) {
    if (pan) return;
    pan = { from: shift(at), to: shift(at, sd), k: 0 };
    tween(380, k => { pan.k = soft(k); if (k === 1) { side = sd; pan = null; } }, label);
  }
  const inside = () => at > 0 && at < LAST;
  function step(d) { // d = 1 avanti, -1 indietro; false se il libretto e' finito
    const now = goal ?? at;
    if (single && inside() && !turn && side !== d) { panTo(d); return true; }
    if (now + d < 0 || now + d > LAST) return false;
    goTo(now + d); return true;
  }

  /* ---------- angolo che si solleva quando ci passi sopra ---------- */
  let peeking = false;
  function peek(d) {
    if (still || turn || drag || goal !== null || pan) return;
    const to = at + d; if (to < 0 || to > LAST || !sheet(to).ok) return;
    peeking = true; setTurn(to, d > 0 ? -1 : 1);
    const T = turn, from = T.t, tt = d > 0 ? .055 : .945;
    if (stop) stop(); stop = tween(320, k => { T.t = mix(from, tt, soft(k)); }, () => { stop = null; });
  }
  function unpeek() { if (!peeking) return; peeking = false; settle(false, 260, soft); }

  /* ---------- mouse e dito ---------- */
  let drag = null;
  const spine = () => w / 2 + shift(at) * W;
  const dirAt = x => at === 0 ? 1 : at === LAST ? -1 : single ? (x > w / 2 ? 1 : -1) : (x > spine() ? 1 : -1);
  // il mouse e' in px dello schermo, il disegno in px reali del canvas
  const px = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) * w / r.width; };
  const py = e => { const r = cv.getBoundingClientRect(); return (e.clientY - r.top) * h / r.height; };
  cv.addEventListener('pointerdown', e => {
    if (e.button || (turn && !peeking) || pan || waiting) return;
    drag = { x: px(e), d: dirAt(px(e)), on: false, last: px(e), v: 0, id: e.pointerId };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    const x = px(e);
    if (!drag) {
      if (e.pointerType !== 'mouse') return;
      const d = dirAt(x), s = spine(), y = py(e);
      const over = Math.abs(y - h / 2) < H / 2 && (d > 0 ? x > s && x < s + W : x < s && x > s - W);
      cv.style.cursor = over ? 'pointer' : '';
      const hot = over && Math.abs(x - s) > W * .72;
      if (hot && !turn) peek(d); else if (!hot) unpeek();
      return;
    }
    const dx = x - drag.x; drag.v = drag.v * .6 + (x - drag.last) * .4; drag.last = x;
    if (!drag.on) {
      if (Math.abs(dx) < 6 * w / cv.clientWidth) return;
      const d = e.pointerType === 'mouse' ? drag.d : dx < 0 ? 1 : -1; // con il dito conta il verso
      drag.d = d;
      if (single && inside() && side !== d) { drag.pan = true; drag.on = true; return; }
      const to = at + d; if (to < 0 || to > LAST) { drag = null; return; }
      if (peeking && turn.to !== to) { peeking = false; if (stop) stop(); stop = null; turn = null; }
      if (stop) { stop(); stop = null; }
      if (!turn) setTurn(to, d > 0 ? -1 : 1);
      peeking = false; drag.on = true; drag.t0 = turn.t;
      drag.span = single ? w * .9 : Math.max(W * .9, 2 * Math.abs(drag.x - spine()));
      cv.classList.add('grab');
    }
    if (drag.pan) return;
    const p = clamp(-dx * drag.d / drag.span, 0, 1), t = Math.acos(1 - 2 * p) / Math.PI;
    turn.t = drag.d > 0 ? Math.max(t, Math.min(drag.t0, .055)) : Math.min(1 - t, Math.max(drag.t0, .945));
    ask();
  });
  function up(e) {
    if (!drag) return;
    const D = drag; drag = null; cv.classList.remove('grab');
    if (e.type === 'pointercancel') { if (D.on && turn) settle(false, 300, soft); return; }
    if (!D.on) { const x = px(e), y = py(e); if (Math.abs(y - h / 2) < H / 2 && Math.abs(x - w / 2) < (single || !inside() ? W / 2 : W)) step(D.d); return; }
    if (D.pan) { panTo(D.d); return; }
    const p = D.d > 0 ? turn.t : 1 - turn.t, fast = -D.v * D.d > 3;
    const yes = (p > .42 || fast) && !(D.v * D.d > 3);
    settle(yes, 220 + 380 * (yes ? 1 - p : p), soft);
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { if (!drag) unpeek(); });

  /* rotella o trackpad: un gesto = una pagina, l'inerzia non conta */
  let wAcc = 0, wLast = 0, wFree = 0, wPrev = 0;
  el.addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    const flatMove = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!flatMove && !el.classList.contains('full')) return; // su e giu' passa dal libretto alle foto
    e.preventDefault(); e.stopPropagation();
    const v = (flatMove ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1), now = performance.now();
    const fresh = now - wLast > 140 || Math.abs(v) > wPrev * 1.8 + 8; // gesto nuovo, non coda del precedente
    wLast = now; wPrev = Math.abs(v);
    if (fresh) wAcc = 0; else if (wAcc === null) return;
    if (now < wFree) { wAcc = null; return; }
    wAcc += v;
    if (Math.abs(wAcc) > 24) { step(Math.sign(wAcc)); wAcc = null; wFree = now + 420; }
  }, { passive: false });

  /* ---------- comandi ---------- */
  function label() {
    const i = goal ?? at;
    out.textContent = `${two(i + 1)} / ${pages}`; bar.value = i; bar.style.setProperty('--p', i / LAST);
    cv.setAttribute('aria-label', `${name}, booklet: ${i === 0 ? 'cover' : i === LAST ? 'back cover' : 'pages ' + (i * 2 - 1) + ' and ' + i * 2}`);
    bPrev.classList.toggle('off', i === 0); bNext.classList.toggle('off', i === LAST);
  }
  bPrev.addEventListener('click', () => step(-1)); bNext.addEventListener('click', () => step(1));
  bar.addEventListener('input', () => { bar.style.setProperty('--p', bar.value / LAST); out.textContent = `${two(+bar.value + 1)} / ${pages}`; });
  bar.addEventListener('change', () => goTo(+bar.value));
  function full(on) { // a schermo intero la rotella sfoglia, qui sotto non c'e' altro
    if (on === el.classList.contains('full')) return;
    if (on) { home = el.parentNode; document.body.append(el); } else if (home) { home.append(el); home = null; }
    el.classList.toggle('full', on);
    bFull.textContent = on ? 'close' : 'full screen';
    document.querySelectorAll('.page.open,#header').forEach(n => { n.inert = on; });
    size(); bFull.focus({ preventScroll: true });
  }
  bFull.addEventListener('click', () => full(!el.classList.contains('full')));

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2.5);
    w = cv.clientWidth * dpr; h = cv.clientHeight * dpr; if (!w || !h) return;
    cv.width = w; cv.height = h; w = cv.width; h = cv.height;
    g.imageSmoothingQuality = 'high';
    single = w / h < 1.05;
    // spazio ai lati per le frecce, sopra e sotto per la pagina che si alza
    const mx = single ? .84 : .845 / 2, my = single ? .9 : .87;
    H = Math.round(Math.min(h * my, w * mx / ratio)); W = Math.round(H * ratio);
    draw();
  }
  const ro = new ResizeObserver(size); ro.observe(cv);
  near(); label();
  return {
    el, step,
    exit() { const f = el.classList.contains('full'); if (f) full(false); return f; },
    destroy() { if (el.classList.contains('full')) full(false); dead = true; ro.disconnect(); cache.clear(); el.remove(); },
  };
}
