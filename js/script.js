/* DawiDe Design */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mod = (n, m) => ((n % m) + m) % m;
const seq = (dir, name, n) => Array.from({ length: n }, (_, i) => `links/${dir}/${name}-${i + 1}`);

/* =========================================================
   PROGETTI: per aggiungerne uno basta un nuovo blocco qui.
   slides: 'foto.jpg' | { video, poster, mobile (facoltativo: versione leggera per telefono) } | { img, contain, bg }
   book (facoltativo): libretto sfogliabile, si vede prima delle foto
   ========================================================= */
const PROJECTS = [
  { id: 'fuoco-tagliato', name: 'fuoco tagliato', cover: 'links/covers/fuoco-tagliato.jpg',
    desc: '“FUOCO TAGLIATO” is our representation of fire, made by cutting fragments from some of the most important paintings with fire as their protagonist.',
    slides: ['links/fuoco-tagliato/fuoco-serie.jpg', ...seq('fuoco-tagliato', 'fuoco', 6).map(s => s + '.jpg')] },
  { id: 'fiamme-sostenitrici', name: 'fiamme sostenitrici', cover: 'links/covers/fiamme-sostenitrici.jpg',
    desc: '“FIAMME SOSTENITRICI” is a flame that goes from one hand to the other to represent the support a person can give to somebody who needs it.',
    slides: seq('fiamme-sostenitrici', 'fiamme', 6).map(s => ({ video: s + '.mp4', poster: s + '.jpg' })) },
  { id: 'osservare-il-calore', name: 'osservare il calore', cover: 'links/covers/osservare-il-calore.jpg',
    desc: '“OSSERVARE IL CALORE” is a concept project that uses wax to show how much heat is in the city center of our cities.',
    book: { dir: 'links/osservare-il-calore/libretto/calore-', pages: 34 },
    slides: seq('osservare-il-calore', 'calore', 4).map(s => s + '.jpg') },
  { id: 'dance-in-the-desert', name: 'dance in the desert', cover: 'links/covers/dance-in-the-desert.png',
    desc: '“DANCE IN THE DESERT” is a series of visual designs for an event by Tipsy Souls Records. I got inspired by their latest video and decided to make people dance in desert.',
    slides: seq('tipsy-souls', 'tipsy', 4).map(s => ({ video: s + '.mp4', mobile: s + '-mobile.mp4', poster: s + '.jpg' })) },
  { id: 'brunetti-flyer', name: 'brunetti flyer', cover: 'links/covers/brunetti.jpg',
    desc: '“BRUNETTI FLYER” is the newest product catalog for a local company that produces high-end chairs.',
    slides: seq('brunetti', 'brunetti', 4).map(s => s + '.jpg') },
  { id: 'controcanto', name: 'controcanto', cover: 'links/covers/controcanto.png',
    desc: '“CONTROCANTO” is a short film about 5 students from the University of the Republic of San Marino, who are asked to reflect on the meaning of studying design inside the smallest country of Europe.',
    slides: [{ video: 'links/controcanto/controcanto-trailer.mp4', poster: 'links/controcanto/controcanto-trailer.jpg', film: true },
      { img: 'links/controcanto/controcanto-1.jpg', contain: true, bg: '#000' }, { img: 'links/controcanto/controcanto-2.jpg', contain: true, bg: '#fff' }] },
];
const SOON = 2; // righe "coming soon"
const ph = p => `<div class="ph">${p.name}<br>coming soon</div>`;

/* ---------- loading ---------- */
const intro = $('#intro'), introText = intro.textContent;
if (!calm) { intro.style.minHeight = intro.offsetHeight + 'px'; intro.setAttribute('aria-label', introText); intro.textContent = ''; }
(function loading() {
  const el = $('#loading-n'), t0 = performance.now();
  let ready = false;
  const go = () => { ready = true; };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
  setTimeout(go, 6000);
  const t = setInterval(() => {
    const p = Math.min(1, (performance.now() - t0) / 1200);
    el.textContent = Math.floor((ready ? p : Math.min(p, .9)) * 100) + '%';
    if (p < 1 || !ready) return;
    clearInterval(t);
    $('#loading').classList.add('done');
    setTimeout(typeIntro, 600);
  }, 30);
})();
function typeIntro() {
  intro.style.minHeight = '';
  if (calm) return;
  intro.classList.add('typing');
  let i = 0;
  const t = setInterval(() => { intro.textContent = introText.slice(0, ++i); if (i >= introText.length) clearInterval(t); }, 28);
}

/* ---------- lista progetti + carosello copertine ---------- */
const list = $('#list'), covers = $('#covers .track');
const num = i => '.' + String(i + 1).padStart(2, '0');
list.innerHTML = PROJECTS.map((p, i) => `<li><a href="#project/${p.id}" data-i="${i}"><span>${num(i)}</span>${p.name}</a></li>`).join('')
  + Array.from({ length: SOON }, (_, k) => `<li class="soon"><span>${num(PROJECTS.length + k)}</span>coming soon</li>`).join('');
const coverHTML = (p, clone) => `<a href="#project/${p.id}" ${clone ? 'tabindex="-1" aria-hidden="true"' : ''} aria-label="${p.name}">${p.cover ? `<img src="${p.cover}" alt="">` : ph(p)}</a>`;
covers.innerHTML = PROJECTS.map(p => coverHTML(p)).join('') + coverHTML(PROJECTS[0], true);
/* sotto i 768px le copertine si scorrono con il dito (o con il trackpad), sotto ci sono nome e numeri */
const strip = $('#covers'), cname = $('#cur'), nums = $('#nums'), small = matchMedia('(max-width:767.98px)');
nums.innerHTML = PROJECTS.map((p, i) => `<button aria-label="${p.name}">${num(i)}</button>`).join('')
  + Array.from({ length: SOON }, (_, k) => `<span>${num(PROJECTS.length + k)}</span>`).join('');
function markCover(i) {
  [$$('a', list), $$('button', nums)].forEach(l => l.forEach((a, k) => a.classList.toggle('active', k === i)));
  cname.href = '#project/' + PROJECTS[i].id; $('span', cname).textContent = num(i); $('b', cname).textContent = PROJECTS[i].name;
  covers.dataset.i = i;
}
let slideRaf = 0;
const coverX = i => covers.children[i].offsetLeft - covers.children[0].offsetLeft;
function showCover(i, smooth) {
  covers.style.transform = small.matches ? '' : `translateX(${-coverX(i)}px)`;
  markCover(i);
  cancelAnimationFrame(slideRaf);
  const from = strip.scrollLeft, to = small.matches ? coverX(i) : 0, t0 = performance.now();
  const go = left => strip.scrollTo({ left, behavior: 'instant' });
  if (!smooth || calm) { strip.style.scrollSnapType = ''; slideRaf = 0; go(to); return; }
  strip.style.scrollSnapType = 'none'; // l'aggancio disturba l'animazione: torna alla fine
  slideRaf = requestAnimationFrame(function step(t) {
    const k = Math.min(1, Math.max(0, (t - t0) / 600)), e = 1 - (1 - k) ** 3;
    go(from + (to - from) * e);
    if (k < 1) slideRaf = requestAnimationFrame(step); else stopSlide();
  });
}
function stopSlide() { cancelAnimationFrame(slideRaf); slideRaf = 0; strip.style.scrollSnapType = ''; }
strip.addEventListener('touchstart', () => { if (slideRaf) stopSlide(); }, { passive: true });
strip.addEventListener('scroll', () => {
  if (!small.matches || slideRaf) return;
  let i = 0;
  PROJECTS.forEach((_, k) => { if (Math.abs(coverX(k) - strip.scrollLeft) < Math.abs(coverX(i) - strip.scrollLeft)) i = k; });
  if (i !== +covers.dataset.i) markCover(i);
}, { passive: true });
$$('button', nums).forEach((b, i) => b.addEventListener('click', () => showCover(i, true)));
$$('a', list).forEach((a, i) => { a.addEventListener('mouseenter', () => showCover(i)); a.addEventListener('focus', () => showCover(i)); });
showCover(0);

/* ---------- about: le foto scorrono in automatico ---------- */
const me = $('#me'), mt = $('.track', me), meN = mt.children.length;
const meClone = mt.children[0].cloneNode(); meClone.alt = ''; mt.append(meClone);
const meDots = $('.dots', me);
meDots.innerHTML = Array.from({ length: meN }, (_, i) => `<button aria-label="photo ${i + 1}"></button>`).join('');
let mi = 0, meTimer;
function showMe(i, jump) {
  mi = i;
  if (jump) mt.style.transition = 'none';
  mt.style.transform = `translateX(${-mt.children[i].offsetLeft}px)`;
  if (jump) { mt.offsetWidth; mt.style.transition = ''; }
  $$('button', meDots).forEach((d, k) => d.classList.toggle('on', k === i % meN));
}
function nextMe() {
  if (mi === meN) showMe(0, true); // dalla copia torna alla prima senza che si veda
  showMe(mi + 1);
}
function autoMe(on) { clearInterval(meTimer); if (on && !calm) meTimer = setInterval(nextMe, 3000); }
$$('button', meDots).forEach((b, i) => b.addEventListener('click', () => { showMe(i); autoMe(true); }));
showMe(0, true);

/* ---------- progetto aperto ---------- */
const box = $('#box'), dots = $('#dots'), prev = $('.arr.prev'), next = $('.arr.next');
let cur = null, si = 0, busy = false;
function slideEl(s, p) {
  if (!s) { const d = document.createElement('div'); d.innerHTML = ph(p); return d; }
  if (s.video) {
    const v = document.createElement('video');
    v.poster = s.poster; v.playsInline = true; v.preload = 'metadata';
    if (s.film) { v.controls = true; v.className = 'contain'; v.style.background = '#000'; }
    else {
      v.muted = v.defaultMuted = true; v.loop = true; // muto prima di src: senza, il telefono non lo fa partire
      if (calm) v.controls = true; else { v.autoplay = true; v.preload = 'auto'; v.addEventListener('canplay', playNow); }
    }
    v.src = small.matches && s.mobile || s.video;
    return v;
  }
  const im = document.createElement('img');
  im.src = s.img || s; im.alt = `${p.name}, ${si + 1}`;
  if (s.contain) { im.className = 'contain'; im.style.background = s.bg; }
  return im;
}
/* se il telefono blocca l'avvio (risparmio energetico, pagina in secondo piano) riprova al primo tocco */
function playNow() {
  const v = box.lastElementChild;
  if (!calm && page === 'project' && v && v.loop && v.paused) v.play().catch(() => {});
}
['touchend', 'click', 'pageshow'].forEach(t => addEventListener(t, playNow, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden) playNow(); });
function marks() {
  const n = cur.slides.length;
  $$('button', dots).forEach((d, k) => d.classList.toggle('on', k === si));
  prev.hidden = next.hidden = n < 2;
}
/* libretto sopra, foto sotto: rotella, frecce su/giu', dito o la scritta in basso */
const prMain = $('#p-project'), prBook = $('#pr-book'), prGal = $('#pr-gal'), prGo = $('#pr-go');
let book = null, view = 'photos', viewFree = 0;
function setView(v) {
  view = v;
  prMain.classList.toggle('photos', v === 'photos');
  prBook.inert = !small.matches && v !== 'book'; prGal.inert = !small.matches && v !== 'photos';
  $('span', prGo).textContent = v === 'book' ? 'photos' : 'booklet';
  viewFree = Date.now() + 900;
}
function goView(d) { // 1 = giu', -1 = su
  if (!book || small.matches || Date.now() < viewFree) return;
  const v = d > 0 ? 'photos' : 'book';
  if (v !== view) setView(v);
}
function openBook(p) {
  if (book) { book.destroy(); book = null; }
  prMain.classList.add('still'); // all'apertura niente animazione
  prMain.classList.toggle('with-book', !!p.book);
  if (p.book) { book = makeBook({ ...p.book, name: p.name }); prBook.append(book.el); }
  setView(p.book ? 'book' : 'photos'); viewFree = 0;
  prMain.offsetWidth; prMain.classList.remove('still');
}
prGo.addEventListener('click', () => { viewFree = 0; goView(view === 'book' ? 1 : -1); });
small.addEventListener('change', () => setView(view));
let pSum = 0, pLast = 0, pPrev = 0;
prMain.addEventListener('wheel', e => {
  if (!book || small.matches || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  const now = Date.now(), dy = e.deltaY * (e.deltaMode ? 30 : 1), abs = Math.abs(dy);
  const fresh = now - pLast > 150 || abs > pPrev * 1.6 + 8; // gesto nuovo, non l'inerzia del trackpad
  pLast = now; pPrev = abs;
  if (now < viewFree) { pSum = 0; return; }
  if (fresh) pSum = 0; else if (!pSum) return;
  pSum += dy;
  if (Math.abs(pSum) > 12) { goView(Math.sign(pSum)); pSum = 0; }
}, { passive: false });
let tx = 0, ty = 0;
prMain.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
prMain.addEventListener('touchend', e => {
  const dx = tx - e.changedTouches[0].clientX, dy = ty - e.changedTouches[0].clientY;
  if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.5) goView(Math.sign(dy));
});
function openProject(p) {
  openBook(p);
  cur = p; si = 0; busy = false;
  $('#pr-n').textContent = num(PROJECTS.indexOf(p));
  $('#pr-mini').innerHTML = p.cover ? `<img src="${p.cover}" alt="">` : '<div class="ph"></div>';
  $('#pr-title').textContent = p.name.toUpperCase();
  $('#pr-desc').textContent = p.desc;
  box.replaceChildren(slideEl(p.slides[0], p));
  dots.innerHTML = p.slides.length > 1 ? p.slides.map((_, i) => `<button aria-label="${i + 1}"></button>`).join('') : '';
  $$('button', dots).forEach((b, i) => b.addEventListener('click', () => slideTo(i)));
  [['prev', -1, 'previous'], ['next', 1, 'next']].forEach(([id, d, label]) => {
    const q = PROJECTS[mod(PROJECTS.indexOf(p) + d, PROJECTS.length)], a = $('#pr-' + id);
    a.href = '#project/' + q.id;
    a.setAttribute('aria-label', label + ' project: ' + q.name);
  });
  marks();
}
/* l'immagine si rimpicciolisce verso l'angolo in basso a sinistra, poi entra la nuova */
function slideTo(i, back = i < si) { // dopo l'ultima foto torna alla prima, e viceversa
  i = mod(i, cur.slides.length);
  if (busy || i === si) return;
  busy = true;
  const p = cur, old = box.lastElementChild;
  si = i;
  const nu = slideEl(p.slides[i], p);
  nu.classList.add('wait'); if (back) { nu.classList.add('back'); old.classList.add('back'); }
  box.append(nu); nu.offsetWidth;
  if (old.pause) old.pause();
  old.classList.add('out');
  marks();
  setTimeout(() => nu.classList.remove('wait'), 220);
  setTimeout(() => { if (cur !== p) return; old.remove(); nu.classList.remove('back'); busy = false; }, 860);
}
prev.addEventListener('click', () => slideTo(si - 1));
next.addEventListener('click', () => slideTo(si + 1));

/* ---------- pagine: #about #contact #map #project/nome ---------- */
const pages = $$('.page');
let page = null, lastFocus = null;
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const p = h.startsWith('project/') && PROJECTS.find(x => x.id === h.slice(8));
  const name = p ? 'project' : ['about', 'contact', 'map', 'privacy', 'cookies'].includes(h) ? h : null;
  const was = page;
  if (name && !was) lastFocus = document.activeElement;
  page = name;
  if (p) {
    const row = $('.pr'); row.classList.remove('swap');
    if (was === 'project') { row.offsetWidth; row.classList.add('swap'); }
    openProject(p); showCover(PROJECTS.indexOf(p)); }
  if (name === 'map') setMap(FIRST, true);
  if (name === 'about') showMe(0, true);
  autoMe(name === 'about');
  if (name !== 'project' && book) book.exit();
  if (name !== 'project') $$('video', box).forEach(v => v.pause());
  pages.forEach(el => {
    const on = el.id === 'p-' + name;
    el.classList.toggle('open', on); el.inert = !on;
    if (on) el.scrollTop = 0;
  });
  $('main').inert = $('#footer').inert = !!name;
  root.classList.toggle('lock', !!name);
  if (name && !was) $('#p-' + name + ' .x').focus({ preventScroll: true });
  if (!name && was) {
    const sec = h && !h.startsWith('/') && document.getElementById(h);
    if (sec) sec.scrollIntoView({ behavior: 'instant' });
    else if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  paint();
}
addEventListener('hashchange', route);

/* ---------- header: la sezione attiva diventa arancione ---------- */
const secs = $$('.sec'), themed = [...secs, $('#footer')];
let raf = 0;
function paint() {
  raf = 0;
  const mid = innerHeight * .5;
  const s = themed.find(x => { const r = x.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) || themed[themed.length - 1];
  document.body.dataset.theme = page ? (page === 'map' ? 'map' : 'page') : s.dataset.theme;
  const act = page === 'project' ? 'projects' : page || (s.id === 'projects' ? 'projects' : '');
  $$('#header nav a').forEach(a => { const on = a.dataset.nav === act; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .4 });
secs.forEach(s => seen.observe(s));

/* ---------- form: apre la mail gia' scritta ---------- */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), g = k => (f.get(k) || '').trim();
  const body = `${g('message')}\n\n— ${g('name')} ${g('last')}${g('company') ? ', ' + g('company') : ''}\n${g('email')}`;
  location.href = `mailto:davidesebastianelli14@gmail.com?subject=${encodeURIComponent('Hi Davide, from ' + g('name'))}&body=${encodeURIComponent(body)}`;
});

/* ---------- mappa: un'unica camera, bianco > Italia > Pesaro > Terra ---------- */
const MAPS = { [-1]: 'Where to find me', 0: 'Italy based', 1: 'Italy based', 2: 'Active worldwide' };
const FIRST = -1, LAST = 2, RAD = Math.PI / 180;
const PES = [12.91, 43.91], ITA = [12.45, 41.85], EARTH = 6371004;
const INK = { land: '#e94f1d', paper: '#fff', line: '#000' };
const TILT = 16, LOOK = [34, 18]; // globo: inclinazione e quanto gira seguendo il mouse (gradi), Pesaro resta sempre in vista
const cv = $('#m-canvas'), cx2 = cv.getContext('2d'), mpin = $('#m-pin');
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
let geo = null, V = null, street = null;
let ms = FIRST, cam = FIRST, mapRaf = 0, fly = null, lastT = 0, mapFree = 0;
const mouse = { x: 0, y: 0, tx: 0, ty: 0 }; // da -1 a 1, t = dove punta

/* i numeri in map-data.js sono differenze: qui tornano coordinate */
const undo = (a, k) => { const o = new Float64Array(a.length); let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { o[i] = (x += a[i]) / k; o[i + 1] = (y += a[i + 1]) / k; } return o; };
const sphere = a => { const n = a.length / 2, o = new Float64Array(n * 3); for (let i = 0; i < n; i++) { const l = (a[2 * i] - PES[0]) * RAD, f = a[2 * i + 1] * RAD; o[3 * i] = Math.cos(f) * Math.cos(l); o[3 * i + 1] = Math.cos(f) * Math.sin(l); o[3 * i + 2] = Math.sin(f); } return o; };
function metres(lists, close) { const p = new Path2D(); lists.forEach(a => { const o = undo(a, 1); p.moveTo(o[0], -o[1]); for (let i = 2; i < o.length; i += 2) p.lineTo(o[i], -o[i + 1]); if (close) p.closePath(); }); return p; }
function loadGeo() {
  geo = { italy: GEO.italy.map(a => sphere(undo(a, 1e4))), world: GEO.world.map(a => sphere(undo(a, 100))),
    roads: GEO.roads.map(l => metres(l)), river: metres(GEO.river), water: metres(GEO.water, true), grid: [], fine: [] };
  for (let lo = -30; lo <= 55; lo += 5) { const a = []; for (let la = 15; la <= 70; la++) a.push(lo, la); geo.fine.push(sphere(a)); }
  for (let la = 15; la <= 70; la += 5) { const a = []; for (let lo = -30; lo <= 55; lo++) a.push(lo, la); geo.fine.push(sphere(a)); }
  for (let lo = -180; lo < 180; lo += 30) { const a = []; for (let la = -80; la <= 80; la += 4) a.push(lo, la); geo.grid.push(sphere(a)); }
  for (let la = -60; la <= 60; la += 30) { const a = []; for (let lo = -180; lo <= 180; lo += 4) a.push(lo, la); geo.grid.push(sphere(a)); }
}
/* strade di Pesaro: s = pixel per metro, k = quanto siamo vicini (1 = arrivati).
   Prima compaiono le principali, poi le altre: le linee si ingrossano, niente dissolvenze */
function drawStreets(g, s, k) {
  const px = 1 / s, st = (p, col, w) => { if (w < .08) return; g.strokeStyle = col; g.lineWidth = w * px; g.stroke(p); };
  g.lineJoin = g.lineCap = 'round';
  st(geo.river, INK.paper, 7 * k); g.fillStyle = INK.paper; g.fill(geo.water);
  st(geo.roads[2], INK.line, 1.1 * smooth(.3, .8, k));
  st(geo.roads[1], INK.line, 1.9 * smooth(.12, .7, k));
  st(geo.roads[0], INK.line, 3.2 * smooth(.03, .9, k));
}
/* a zoom fermo le strade sono un'immagine gia' pronta, cosi' il mouse resta fluido */
function streetImage(s, wM, hM) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = Math.round(wM * s * V.d); c.height = Math.round(hM * s * V.d);
  g.setTransform(s * V.d, 0, 0, s * V.d, c.width / 2, c.height / 2);
  drawStreets(g, s, 1);
  return { c, wM, hM };
}
function sizeMap() {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);
  if (!w || (V && V.w === w && V.h === h && V.d === d)) return;
  cv.width = w * d; cv.height = h * d;
  const R0 = Math.min(h * .72 / .186, w * .86 / .158), R2 = Math.min(w * .44, h * .31), s1 = Math.max(w / 6400, h / 5400);
  V = { w, h, d, R0, R1: s1 * EARTH, R2, s1, cx: w / 2, cy: h * .52 };
  V.ox = (PES[0] - ITA[0]) * RAD * Math.cos(PES[1] * RAD) * R0; V.oy = -(PES[1] - ITA[1]) * RAD * R0;
  street = streetImage(s1, w / s1 * 1.14, h / s1 * 1.2);
}
function trace(a, P, close) { // proietta sulla sfera; i punti dietro finiscono sul bordo
  const n = a.length / 3; let seen = false;
  for (let i = 0; i < n && !seen; i++) if (P.cf * (a[3 * i] * P.cl + a[3 * i + 1] * P.sl) + P.sf * a[3 * i + 2] > 0) seen = true;
  if (!seen) return;
  let pen = false;
  for (let i = 0; i < n; i++) {
    const X = a[3 * i], Y = a[3 * i + 1], Z = a[3 * i + 2], u = X * P.cl + Y * P.sl;
    let x = Y * P.cl - X * P.sl, y = P.cf * Z - P.sf * u;
    if (P.cf * u + P.sf * Z < 0) { if (!close) { pen = false; continue; } const m = Math.hypot(x, y) || 1; x /= m; y /= m; }
    x = P.x + x * P.R; y = P.y - y * P.R;
    if (pen) cx2.lineTo(x, y); else { cx2.moveTo(x, y); pen = true; }
  }
  if (close) cx2.closePath();
}
function drawMap() {
  if (!V) return;
  const a = Math.max(0, Math.min(1, cam)), b = Math.max(0, cam - 1), g = cx2;
  const z = Math.max(0, Math.min(1, cam + 1)); // prima schermata: foglio bianco, poi l'Italia cresce dal centro
  if (!z) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); mpin.style.opacity = 0; document.body.classList.remove('on-land'); return; }
  const R = cam < 0 ? V.R0 * z : b ? Math.exp(lerp(Math.log(V.R1), Math.log(V.R2), b)) : Math.exp(lerp(Math.log(V.R0), Math.log(V.R1), a));
  const ox = V.ox * (1 - a) * z, oy = V.oy * (1 - a) * z, turn = smooth(.6, 1, b), pan = lerp(.012, .05, a) * (1 - turn);
  const lon = -ox / (R * Math.cos(PES[1] * RAD)) + mouse.x * LOOK[0] * turn * RAD, lat = (PES[1] - (TILT + mouse.y * LOOK[1]) * turn) * RAD + oy / R;
  const P = { R, x: V.cx - mouse.x * pan * V.w, y: V.cy - mouse.y * pan * V.h, cl: Math.cos(lon), sl: Math.sin(lon), cf: Math.cos(lat), sf: Math.sin(lat) };
  const s = R / EARTH, k = s / V.s1, far = 1 - smooth(2500, 7000, R);
  g.setTransform(V.d, 0, 0, V.d, 0, 0);
  g.globalAlpha = 1; g.fillStyle = INK.paper; g.fillRect(0, 0, V.w, V.h);
  g.lineJoin = 'round';
  const others = smooth(.2, .6, b), fine = cam < 0 ? smooth(.6, 1, z) : 1 - smooth(0, .3, cam); // reticolo: con l'Italia e con il globo, mai su Pesaro
  if (fine) { g.strokeStyle = INK.line; g.lineWidth = 1; g.globalAlpha = fine * .12; g.beginPath(); geo.fine.forEach(l => trace(l, P)); g.stroke(); g.globalAlpha = 1; }
  if (others) {
    g.globalAlpha = others; g.strokeStyle = INK.line;
    if (far) { g.lineWidth = 1; g.globalAlpha = others * far * .12; g.beginPath(); geo.grid.forEach(l => trace(l, P)); g.stroke(); }
    g.beginPath(); geo.world.forEach(r => trace(r, P, true));
    g.fillStyle = INK.land; g.globalAlpha = others * .2; g.fill(); // il mondo resta chiaro, l'Italia piena
    g.strokeStyle = INK.paper; g.lineWidth = .7; g.globalAlpha = others; g.stroke();
    g.globalAlpha = 1;
  }
  g.beginPath(); geo.italy.forEach(r => trace(r, P, true)); g.fillStyle = INK.land; g.fill();
  if (others) { g.globalAlpha = others; g.strokeStyle = INK.paper; g.lineWidth = .7; g.stroke(); g.globalAlpha = 1; }
  if (others && far) { g.globalAlpha = others * far; g.strokeStyle = INK.line; g.lineWidth = 1; g.beginPath(); g.arc(P.x, P.y, R, 0, 7); g.stroke(); g.globalAlpha = 1; }
  const px = P.x + ox, py = P.y + oy;
  if (k > .9995) g.drawImage(street.c, px - street.wM * s / 2, py - street.hM * s / 2, street.wM * s, street.hM * s);
  else if (k > .03) { g.setTransform(V.d * s, 0, 0, V.d * s, V.d * px, V.d * py); drawStreets(g, s, k); g.setTransform(V.d, 0, 0, V.d, 0, 0); }
  document.body.classList.toggle('on-land', cam > .12 && cam < 1.62); // testi neri sopra l'arancione
  // segnaposto
  const front = Math.cos(lon) * P.cf * Math.cos(PES[1] * RAD) + P.sf * Math.sin(PES[1] * RAD);
  const qx = P.x - Math.cos(PES[1] * RAD) * Math.sin(lon) * R, qy = P.y - (P.cf * Math.sin(PES[1] * RAD) - P.sf * Math.cos(PES[1] * RAD) * Math.cos(lon)) * R;
  mpin.style.transform = `translate(${qx.toFixed(1)}px,${qy.toFixed(1)}px)`;
  mpin.style.opacity = smooth(.75, 1, a) * smooth(.05, .25, front);
}
function mapLoop(t) {
  mapRaf = 0;
  if (page !== 'map') return;
  if (fly) {
    const k = Math.min(1, (t - fly.t0) / fly.ms), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
    cam = lerp(fly.from, fly.to, e);
    if (k === 1) { cam = fly.to; fly = null; }
  }
  const f = 1 - Math.exp(-Math.min(60, t - lastT) / 220); // segue il mouse con dolcezza
  mouse.x += (mouse.tx - mouse.x) * f; mouse.y += (mouse.ty - mouse.y) * f;
  lastT = t;
  drawMap();
  if (fly || Math.abs(mouse.tx - mouse.x) + Math.abs(mouse.ty - mouse.y) > .002) wakeMap();
}
function wakeMap() { if (!mapRaf) { mapRaf = requestAnimationFrame(mapLoop); } }
if (!calm) {
  const look = (x, y) => { if (page !== 'map') return; mouse.tx = x; mouse.ty = y; if (!mapRaf) lastT = performance.now(); wakeMap(); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
  root.addEventListener('mouseleave', () => look(0, 0));
}
function setMap(i, jump) {
  i = Math.max(FIRST, Math.min(LAST, i));
  if (!geo) loadGeo();
  sizeMap();
  const same = i === ms && !jump;
  ms = i;
  $('#m-title').textContent = MAPS[ms];
  $('#p-map').dataset.step = ms;
  $('#m-down').classList.toggle('end', ms === LAST);
  if (same) return;
  lastT = performance.now();
  if (jump || calm) { cam = ms; fly = null; mapFree = 0; }
  else {
    const time = 1500 + 700 * Math.abs(ms - cam);
    fly = { from: cam, to: ms, t0: lastT, ms: time }; mapFree = Date.now() + time * .85;
  }
  wakeMap();
}
$('#m-down').addEventListener('click', () => setMap(ms + 1));
let acc = 0, lastW = 0, absW = 0;
$('#p-map').addEventListener('wheel', e => { // un gesto = un passo, l'inerzia del trackpad non conta
  if (e.ctrlKey) return;
  e.preventDefault();
  const now = Date.now(), dy = e.deltaY * (e.deltaMode ? 30 : 1), abs = Math.abs(dy);
  const fresh = now - lastW > 150 || abs > absW * 1.6 + 8;
  lastW = now; absW = abs;
  if (now < mapFree) { acc = 0; return; }
  if (fresh) acc = 0; else if (!acc) return;
  acc += dy;
  if (Math.abs(acc) > 12) { setMap(ms + Math.sign(acc)); acc = 0; }
}, { passive: false });
addEventListener('resize', () => { if (page === 'map') { sizeMap(); wakeMap(); } });

/* swipe su telefono: mappe e galleria */
function swipe(el, axis, fn) {
  let s = 0;
  el.addEventListener('touchstart', e => { s = e.touches[0][axis]; }, { passive: true });
  el.addEventListener('touchend', e => { const d = s - e.changedTouches[0][axis]; if (Math.abs(d) > 40) fn(Math.sign(d)); });
}
swipe($('#p-map'), 'clientY', d => setMap(ms + d));
swipe(box, 'clientX', d => slideTo(si + d));

/* privacy e cookie: la rotella scorre il testo anche se il mouse e' fuori dal box */
$$('.legal').forEach(el => el.addEventListener('wheel', e => {
  const t = $('.legal-text', el);
  if (!t.contains(e.target)) t.scrollTop += e.deltaY;
}, { passive: true }));

/* ---------- tastiera ---------- */
addEventListener('keydown', e => {
  if (e.key === 'Escape' && book && book.exit()) return; // prima esce dallo schermo intero
  if (e.target.closest?.('input,textarea,video')) { if (e.key === 'Escape') location.hash = '/'; return; }
  const down = ['ArrowDown', 'PageDown'].includes(e.key), up = ['ArrowUp', 'PageUp'].includes(e.key);
  const right = e.key === 'ArrowRight', left = e.key === 'ArrowLeft';
  if (page) {
    if (e.key === 'Escape') location.hash = '/';
    const legal = $('#p-' + page + ' .legal-text');
    if (legal && (down || up)) { e.preventDefault(); legal.scrollBy({ top: (down ? 1 : -1) * legal.clientHeight * (e.key.startsWith('Page') ? .9 : .25), behavior: calm ? 'auto' : 'smooth' }); }
    if (page === 'map' && (down || right || up || left)) { e.preventDefault(); setMap(ms + (down || right ? 1 : -1)); }
    if (page === 'project') {
      const d = right || down ? 1 : -1;
      if (right || left) { if (view === 'book') book.step(d); else slideTo(si + d); }
      if ((down || up) && book) { e.preventDefault(); goView(d); }
    }
    return;
  }
  const space = e.key === ' ' && !e.target.closest?.('a,button');
  if (down || up || space) { e.preventDefault(); if (!e.repeat) goScreen(up || (space && e.shiftKey) ? -1 : 1); }
});

/* ---------- scorrimento a schermate: un gesto = una pagina intera ---------- */
const screens = [...secs, $('#footer')];
let goal = 0, moving = 0;
const nearest = () => screens.reduce((b, s, i) => Math.abs(s.offsetTop - scrollY) < Math.abs(screens[b].offsetTop - scrollY) ? i : b, 0);
function goScreen(d) {
  const from = Date.now() < moving ? goal : nearest();
  goal = Math.max(0, Math.min(screens.length - 1, from + d));
  if (goal === from) return;
  moving = Date.now() + 900;
  scrollTo({ top: screens[goal].offsetTop });
}
let wSum = 0, wLast = 0, wPrev = 0;
addEventListener('wheel', e => {
  if (page || e.ctrlKey || innerWidth < 768) return; // zoom e telefono restano nativi
  e.preventDefault();
  const now = Date.now(), dy = e.deltaY * (e.deltaMode ? 30 : 1), abs = Math.abs(dy);
  const fresh = now - wLast > 150 || abs > wPrev * 1.6 + 8; // gesto nuovo, non l'inerzia del trackpad
  const ready = now >= moving;
  wLast = now; wPrev = abs;
  if (!ready) { wSum = 0; return; }
  if (fresh) wSum = 0; else if (!wSum) return;
  wSum += dy;
  if (Math.abs(wSum) > 12) { goScreen(Math.sign(wSum)); wSum = 0; }
}, { passive: false });

/* ---------- ora di Pesaro ---------- */
const hms = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const tz = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Rome', timeZoneName: 'shortOffset' });
function tick() {
  const d = new Date(), z = tz.formatToParts(d).find(p => p.type === 'timeZoneName').value.includes('+2') ? 'CEST' : 'CET';
  $$('.js-clock').forEach(el => { el.textContent = hms.format(d) + ' ' + z; });
}
tick(); setInterval(tick, 1000);

addEventListener('resize', () => { showCover(+covers.dataset.i); showMe(mi, true); paint(); });
route();
