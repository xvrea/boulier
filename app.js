'use strict';
{
const $ = (s, e = document) => e.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const app = $('#app'), play = $('#play'), tabs = $('#tabs');
const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  home: '<path d="M5 3v18M19 3v18M5 8h14M5 16h14"/><circle cx="10" cy="8" r="2.3" fill="currentColor"/><circle cx="14.5" cy="16" r="2.3" fill="currentColor"/>',
  math: '<path d="M4 7.5h7M7.5 4v7M14 7.5h6M4.8 14.8l5 5M9.8 14.8l-5 5M14 15.5h6M14 19h6"/>',
  brain: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="2" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  prog: '<path d="M5 20v-6M12 20V9M19 20V4"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', del: '<path d="M9 5h11v14H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5"/>',
  fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 1.5-2 .5-6 2-9.5z" fill="currentColor"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>', redo: '<path d="M4 12a8 8 0 1 1 2.5 5.8M4 19v-5h5"/>', back: '<path d="M14 6l-6 6 6 6"/>',
  seq: '<path d="M4 12h.01M9.3 12h.01M14.6 12h.01M20 12h.01" stroke-width="4.5"/>', two: '<path d="M7 8a5 5 0 1 1 5 5H4M7 10l-3 3 3 3"/>', drop: '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z" fill="currentColor"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/>'
};

/* ---------- Sauvegarde ---------- */
const KEY = 'boulier1';
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shift = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const n0 = (v, lo, hi, d) => Number.isFinite(+v) && v !== null ? Math.min(hi, Math.max(lo, +v)) : d;
function clean(s) { // tout ce qui vient d'une sauvegarde est revérifié
  s = s && typeof s === 'object' ? s : {};
  const o = { v: 1, xp: n0(s.xp, 0, 1e9, 0), goal: [20, 40, 60].includes(s.goal) ? s.goal : 40, snd: !!s.snd, tested: !!s.tested, sk: {}, days: {}, rec: {}, err: [], daily: { d: '', s: 0 }, tot: n0(s.tot, 0, 1e9, 0), at: n0(s.at, 0, 1e14, 0) };
  for (const k of SKILLS) { const x = s.sk?.[k.id] || {}; o.sk[k.id] = { l: Math.round(n0(x.l, 1, 10, 1)), m: n0(x.m, 0, 100, 0), n: n0(x.n, 0, 1e9, 0), ok: n0(x.ok, 0, 1e9, 0), t: n0(x.t, 0, 1e12, 0), last: n0(x.last, 0, 1e14, 0) }; }
  for (const [k, d] of Object.entries(s.days || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) o.days[k] = { b: n0(d?.b, 0, 1e6, 0), g: d?.g ? 1 : 0 };
  for (const k of ['sprint', 'seq', 'grid', 'nback', 'stroop', 'schulte']) if (Number.isFinite(s.rec?.[k])) o.rec[k] = s.rec[k];
  if (Array.isArray(s.err)) for (const e of s.err.slice(0, 80)) if (e && typeof e.q === 'string' && typeof e.a === 'string' && SKILLS.some(k => k.id === e.id)) o.err.push({ q: e.q.slice(0, 60), a: e.a.slice(0, 20), h: String(e.h || '').slice(0, 200), n: e.n ? String(e.n).slice(0, 60) : '', k: ['-', ',', '/'].includes(e.k) ? e.k : '', s: e.s ? 1 : 0, id: e.id, l: Math.round(n0(e.l, 1, 10, 1)), box: Math.round(n0(e.box, 0, 4, 0)), due: /^\d{4}-\d\d-\d\d$/.test(e.due) ? e.due : dayKey() });
  if (s.daily && /^\d{4}-\d\d-\d\d$/.test(s.daily.d)) o.daily = { d: s.daily.d, s: n0(s.daily.s, 0, 10, 0) };
  return o;
}
let S; try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = clean(); }
let cloud = null, busy = false, dirty = false;
function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} dirty = true; clearTimeout(save.t); save.t = setTimeout(push, 1500); }
async function push() { if (!cloud || busy || !dirty) return; busy = true; dirty = false; let ok = true; try { await cloud.set({ json: JSON.stringify(S) }); } catch { ok = false; dirty = true; } busy = false; if (dirty) setTimeout(push, ok ? 1500 : 15000); }
(async () => { // sur claude.ai : la progression suit le compte ; ailleurs, elle reste dans le navigateur
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = await user?.id(); if (!db || !id) return;
    const ref = db.doc(`data/users/${id}/boulier`), snap = await ref.get();
    if (!snap.exists && snap.metadata?.fromCache) return;
    if (snap.exists) { const o = clean(JSON.parse(snap.data().json)); if (o.tot > S.tot || (o.tot === S.tot && o.at > S.at)) { S = o; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} if (play.hidden) draw(); } }
    cloud = ref; if (S.tot) { dirty = true; push(); }
  } catch {}
})();

/* ---------- Règles ---------- */
const today = () => S.days[dayKey()] ||= { b: 0, g: 0 };
const beadsOf = k => S.days[k]?.b || 0;
function streak() { let n = 0, i = S.days[dayKey()]?.g ? 0 : -1; while (S.days[dayKey(shift(i))]?.g) { n++; i--; } return n; }
function level(xp = S.xp) { let l = 1, need = 150; while (xp >= need) { xp -= need; l++; need = 150 * l; } return { l, xp, need }; }
const due = () => S.err.filter(e => e.due <= dayKey());
const skill = id => SKILLS.find(s => s.id === id);
const nextSkill = () => [...SKILLS].sort((a, b) => { const x = S.sk[a.id], y = S.sk[b.id]; return x.l - y.l || y.m - x.m || x.last - y.last; })[0];
const lvName = (id, l) => skill(id).lv[l - 1][0];
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
function beads(n) { const d = today(); d.b += n; S.tot += n; if (!d.g && d.b >= S.goal) { d.g = 1; G && (G.goal = true); } }

let actx; function beep(f, d = .09) { if (!S.snd) return; try { actx ||= new (window.AudioContext || webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.16, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + d); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + d); } catch {} }

/* ---------- Écrans ---------- */
let view = 'accueil', sub = null;
const TABS = [['accueil', 'Accueil', 'home'], ['maths', 'Maths', 'math'], ['cerveau', 'Cerveau', 'brain'], ['progres', 'Progrès', 'prog']];
function abacus() {
  const b = beadsOf(dayKey()), rods = S.goal / 10, C = ['#ff7253', '#fff', '#ffb3a1', '#8fe0ff', '#ff7253', '#fff'];
  return `<div class="abacus" role="img" aria-label="Boulier du jour : ${Math.min(b, S.goal)} billes sur ${S.goal}">` + Array.from({ length: rods }, (_, y) => `<div class="rod" style="--c:${C[y]}${rods > 4 ? ';--h:32px' : ''}">` + Array.from({ length: 10 }, (_, i) => { const on = y * 10 + i < b; return `<i class="bead${on ? ' on' : ''}" style="--x:${(on ? i : i + 3) * 100}%"></i>`; }).join('') + '</div>').join('') + '</div>';
}
const mode = (act, ic, t, d, e = '', cls = '', bar) => `<button class="mode" data-go="${act}"><span class="ic ${cls}">${ic}</span><span><h3>${t}</h3><p>${d}</p>${bar === undefined ? '' : `<div class="bar" style="--w:${bar}%"><i></i></div>`}</span><em>${e}</em></button>`;
const screens = {
  accueil() {
    const b = beadsOf(dayKey()), left = S.goal - b, st = streak(), k = nextSkill(), x = S.sk[k.id], L = level(), e = due().length, dd = S.daily.d === dayKey();
    const h = !S.tested && !S.tot ? 'Trouve ton niveau' : left <= 0 ? 'Boulier rempli' : b ? `Encore ${plural(left, 'bille')}` : `${S.goal} billes à faire glisser`;
    const p = !S.tested && !S.tot ? '24 questions, environ 3 minutes. Chaque bonne réponse fait glisser une bille.' : left <= 0 ? 'Objectif du jour atteint. Le reste, c’est du bonus.' : st ? `Remplis-le aujourd’hui pour passer à ${plural(st + 1, 'jour')} de suite.` : 'Une bonne réponse fait glisser une bille. Remplis-le pour lancer ta série.';
    return `<div class="field"><div class="stats num"><span>${svg(I.fire, 18)}${plural(st, 'jour')}</span><span>Niveau ${L.l}</span><span>${L.xp} / ${L.need} XP</span></div>
    <div class="hero"><div><h1>${h}</h1><p>${p}</p>${S.tested || S.tot ? `<button class="cta" data-go="train:${k.id}"><span><b>${k.name}</b><small>Niveau ${x.l}, ${lvName(k.id, x.l).toLowerCase()}</small></span><i>${svg(I.play)}</i></button>` : `<button class="cta" data-go="test"><span><b>Faire le test</b><small>Il règle la difficulté pour toi</small></span><i>${svg(I.play)}</i></button>`}</div>${abacus()}</div></div>
    <section><div class="head"><h2>Aujourd’hui</h2></div><div class="modes">
    ${mode('daily', svg(I.cal), 'Défi du jour', dd ? 'Reviens demain pour le prochain' : '10 questions, un seul essai', dd ? `${S.daily.s} / 10` : '', 'c')}
    ${mode('sprint', svg(I.clock), 'Sprint 60 secondes', 'Bats ton propre record', S.rec.sprint ? `Record ${S.rec.sprint}` : '')}
    ${mode('review', svg(I.redo), 'Mes erreurs', e ? 'À refaire jusqu’à les maîtriser' : 'Rien à revoir pour l’instant', e || '')}
    ${mode(nextGame(), svg(I[GAMES[nextGame()].ic]), GAMES[nextGame()].name, 'Une pause mémoire ou focus', '+5 billes')}</div></section>
    <section><div class="head"><h2>Ta semaine</h2></div>${week()}</section>`;
  },
  maths() {
    if (sub) return lesson(sub);
    return `<div class="page"><h1>Maths</h1><p>Dix niveaux par thème. La barre monte quand tu réponds juste, et plus vite si tu es rapide.</p></div><section><div class="modes">` + SKILLS.map(k => { const x = S.sk[k.id]; return mode('lesson:' + k.id, k.sym, k.name, lvName(k.id, x.l), `Niv. ${x.l}`, '', x.m); }).join('') + `</div></section>` + (S.tested ? `<section><button class="go quiet" data-go="test">Refaire le test de niveau</button></section>` : `<section><button class="go main" data-go="test">Faire le test de niveau</button></section>`);
  },
  cerveau() {
    return `<div class="page"><h1>Cerveau</h1><p>Des parties courtes de mémoire et d’attention. Chacune ajoute 5 billes à ton boulier.</p></div><section><div class="modes">` + Object.entries(GAMES).map(([id, g]) => mode(id, svg(I[g.ic]), g.name, g.desc, S.rec[id] !== undefined ? g.fmt(S.rec[id]) : '', g.focus ? 'c' : '')).join('') + '</div></section>';
  },
  progres() {
    const L = level(), D = Array.from({ length: 7 }, (_, i) => shift(i - 6)), mx = Math.max(S.goal, ...D.map(d => beadsOf(dayKey(d))));
    const best = (() => { let m = 0, c = 0, p = null; for (const k of Object.keys(S.days).filter(k => S.days[k].g).sort()) { const t = Date.UTC(...k.split('-').map((v, i) => i === 1 ? v - 1 : +v)); c = p !== null && t - p === 864e5 ? c + 1 : 1; p = t; m = Math.max(m, c); } return m; })();
    const row = (a, b, c) => `<div class="row"><div><h3>${a}</h3><p>${b}</p></div><div class="val num">${c}</div></div>`;
    return `<div class="page"><h1>Niveau ${L.l}</h1><p class="num">Encore ${L.need - L.xp} XP avant le niveau ${L.l + 1}. Meilleure série : ${plural(best, 'jour')}.</p><div class="bar" style="--w:${L.xp / L.need * 100}%;margin-top:16px;height:14px"><i></i></div></div>
    <div class="duo"><section><div class="head"><h2>Billes sur 7 jours</h2><span class="soft num">Objectif ${S.goal}</span></div><div class="chart num">` + D.map(d => { const b = beadsOf(dayKey(d)), g = S.days[dayKey(d)]?.g; return `<div class="${g ? 'full' : b ? 'part' : ''}"><span>${b || ''}</span><i style="--v:${b / mx * 100}"></i><span class="soft">${d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')}</span></div>`; }).join('') + `</div>
    <div class="head" style="margin-top:34px"><h2>Records</h2></div><div class="rows">${row('Sprint', 'Bonnes réponses en 60 secondes', S.rec.sprint ?? '–')}${Object.entries(GAMES).map(([id, g]) => row(g.name, g.unit, S.rec[id] !== undefined ? g.fmt(S.rec[id]) : '–')).join('')}</div></section>
    <section><div class="head"><h2>Par thème</h2></div><div class="rows">` + SKILLS.map(k => { const x = S.sk[k.id]; return row(k.name, x.n ? `${Math.round(x.ok / x.n * 100)} % juste, ${num(Math.round(x.t / x.n / 100) / 10)} s en moyenne` : 'Pas encore joué', `Niv. ${x.l}`); }).join('') + `</div></section></div>
    <section><div class="head"><h2>Réglages</h2></div><div class="rows">
    <div class="row"><div><h3>Objectif du jour</h3><p>En billes, à partir de maintenant</p></div><div class="seg">${[20, 40, 60].map(g => `<button data-goal="${g}" aria-pressed="${S.goal === g}">${g}</button>`).join('')}</div></div>
    <div class="row"><div><h3>Sons</h3><p>Un petit son à chaque réponse</p></div><div class="seg"><button data-snd="0" aria-pressed="${!S.snd}">Non</button><button data-snd="1" aria-pressed="${S.snd}">Oui</button></div></div>
    <div class="row" style="grid-template-columns:1fr"><div><h3>Sauvegarde</h3><p>Copie ce code pour garder ta progression ou la passer sur un autre appareil. Pour la récupérer, colle ton code ici puis appuie sur Restaurer.</p><textarea id="bak" aria-label="Code de sauvegarde" spellcheck="false" autocapitalize="off"></textarea><div class="pair"><button class="go main" data-bak="copy">Copier mon code</button><button class="go quiet" data-bak="load">Restaurer</button></div><p id="bakmsg" role="status" style="margin-top:8px"></p></div></div>
    <div class="row"><div><h3>Tout effacer</h3><p>Remet l’app à zéro</p></div><button class="go quiet" style="margin:0" data-bak="wipe">Effacer</button></div></div></section>`;
  }
};
function week() {
  const mon = -((new Date().getDay() + 6) % 7);
  return '<div class="week">' + ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((n, i) => { const k = dayKey(shift(mon + i)), g = S.days[k]?.g; return `<div class="${g ? 'full ' : ''}${mon + i === 0 ? 'today' : ''}" style="--p:${g ? 100 : Math.min(99, beadsOf(k) / S.goal * 100)}"><i></i>${n}</div>`; }).join('') + '</div>';
}
function lesson(id) {
  const k = skill(id), x = S.sk[id];
  return `<div class="page"><button class="back" data-go="tab:maths">${svg(I.back)}Tous les thèmes</button><h1>${k.name}</h1><p>Niveau ${x.l}, ${lvName(id, x.l).toLowerCase()}</p><div class="bar" style="--w:${x.m}%;margin:16px 0 14px;height:14px"><i></i></div><button class="go main" data-go="train:${id}">S’entraîner, 10 questions</button></div>
  <div class="duo"><section><h2>Les méthodes</h2><ul class="tips">${k.tips.map(t => `<li><h3>${t[0]}</h3><p>${t[1]}</p></li>`).join('')}</ul></section>
  <section><h2>Les niveaux</h2><ul class="lvls">${k.lv.map((v, i) => `<li class="${i + 1 < x.l ? 'past' : i + 1 === x.l ? 'now' : ''}"><i>${i + 1}</i><span>${v[0]}</span>${i + 1 === x.l ? '<span>En cours</span>' : `<button data-go="train:${id}:${i + 1}" aria-label="Jouer le niveau ${i + 1}">Jouer</button>`}</li>`).join('')}</ul></section></div>`;
}
function draw() {
  app.innerHTML = screens[view]();
  tabs.innerHTML = TABS.map(([id, n, ic]) => `<button data-go="tab:${id}"${id === view ? ' aria-current="page"' : ''}>${svg(I[ic])}<span>${n}</span></button>`).join('');
}
function show(v, s = null) { view = v; sub = s; draw(); app.style.animation = 'none'; app.offsetWidth; app.style.animation = ''; scrollTo(0, 0); const h = '#' + (s ? 'maths-' + s : v); if (location.hash !== h) try { history.replaceState(null, '', h); } catch {} }
function route() { const [v, s] = location.hash.slice(1).split('-'); show(screens[v] ? v : 'accueil', v === 'maths' && skill(s) ? s : null); }

/* ---------- Partie de maths ---------- */
let G = null, timers = [];
const later = (f, ms) => { const g = G, t = setTimeout(() => G === g && f(), ms); timers.push(t); return t; };
const every = (f, ms) => { const g = G, t = setInterval(() => G === g ? f() : clearInterval(t), ms); timers.push(t); return t; };
function open(g) { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; G = g; play.hidden = false; document.body.style.overflow = 'hidden'; app.inert = tabs.inert = true; }
function close() { G = null; timers.forEach(t => { clearTimeout(t); clearInterval(t); }); play.hidden = true; play.innerHTML = ''; document.body.style.overflow = ''; app.inert = tabs.inert = false; draw(); }
const restart = el => { if (el) { el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; } };

function startMath(mode, id, lv) {
  let list = null;
  if (mode === 'daily') { if (S.daily.d === dayKey()) return; setSeed(true); list = [['add', 4], ['mul', 3], ['sub', 5], ['pct', 2], ['div', 4], ['fra', 2], ['mul', 6], ['pow', 2], ['alg', 6], ['pct', 6]].map(([i, l]) => makeQ(i, l)); setSeed(false); }
  if (mode === 'review') { list = due().slice(0, 10).map(e => ({ ...e })); if (!list.length) return; }
  open({ kind: 'math', mode, id, lv, list, i: 0, n: mode === 'sprint' ? Infinity : mode === 'test' ? 24 : list ? list.length : 10, ok: 0, log: [], xp: 0, inp: '', wait: false, from: id && { ...S.sk[id] }, lv0: level().l, combo: 0 });
  if (mode === 'test') G.test = Object.fromEntries(SKILLS.map(s => [s.id, { l: 4, step: 3 }]));
  play.innerHTML = `<div class="stage"><div class="topbar"><button class="x" data-p="quit" aria-label="Quitter">${svg(I.close)}</button><div class="bar"><i></i></div><span class="num" id="cnt"></span></div>
  <div class="mid"><p class="note" id="note"></p><div class="ask big num" id="ask" aria-live="polite"></div><div class="typed" id="typed"></div></div><div id="pad"></div></div>`;
  if (mode === 'sprint') { G.end = Date.now() + 60000; every(tick, 100); }
  pad(); next();
}
function setSeed(on) { RNG = on ? seeded(+dayKey().replace(/-/g, '')) : Math.random; }
function pad() {
  $('#pad').innerHTML = `<div class="keys">${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="x" id="kx"></button><button data-k="0">0</button><button data-k="del" aria-label="Effacer">${svg(I.del, 26)}</button></div><div class="pair"><button class="go ghost" data-p="skip">Je ne sais pas</button><button class="go" data-p="ok">Valider</button></div><p class="kbd">Au clavier : tape la réponse, Entrée pour valider, Échap pour quitter</p>`;
}
function tick() {
  const left = Math.max(0, G.end - Date.now()), rec = S.rec.sprint; $('.bar', play).style.setProperty('--w', left / 600 + '%');
  $('#cnt').textContent = `${Math.ceil(left / 1000)} s`;
  if (!G.wait && rec) { const d = G.ok - Math.floor(rec * (60000 - left) / 60000); $('#note').textContent = d > 0 ? `+${d} sur ton record` : d < 0 ? `${-d} de retard sur ton record` : 'À égalité avec ton record'; }
  if (!left) finish();
}
function next() {
  if (G.i >= G.n) return finish();
  const m = G.mode; let q;
  if (G.list) q = G.list[G.i];
  else { let id = G.id, l = G.lv, t = 0; if (m === 'test') { id = SKILLS[Math.floor(G.i / 3)].id; l = G.test[id].l; } else if (m === 'sprint') { id = pick(['add', 'sub', 'mul', 'div']); l = Math.min(5, S.sk[id].l); } else l ||= S.sk[id].l; do q = makeQ(id, l); while (q.q === G.q?.q && t++ < 8); }
  G.q = q; G.inp = ''; G.wait = false; G.t = Date.now();
  const a = $('#ask'); a.textContent = q.q; a.classList.toggle('long', q.q.length > 11); restart(a);
  if (m !== 'sprint' || !S.rec.sprint) $('#note').textContent = q.n || (m === 'test' ? skill(q.id).name : '');
  const kx = $('#kx'); kx.disabled = !q.k; kx.textContent = q.k === '-' ? '−' : q.k || ''; kx.setAttribute('aria-label', { '-': 'Signe moins', ',': 'Virgule', '/': 'Barre de fraction' }[q.k] || '');
  if (m !== 'sprint') { $('.bar', play).style.setProperty('--w', G.i / G.n * 100 + '%'); $('#cnt').textContent = `${G.i + 1} / ${G.n}`; }
  typed();
}
function typed(c = '') { const t = $('#typed'); t.textContent = G.inp.replace('-', '−') || '\u00a0'; t.className = 'typed ' + c; }
function key(k) {
  if (G?.kind !== 'math' || G.wait || !G.q) return;
  if (k === 'del') G.inp = G.inp.slice(0, -1);
  else { if (k === 'x') k = G.q.k; if (!k) return; if (k === '-') G.inp = G.inp[0] === '-' ? G.inp.slice(1) : '-' + G.inp; else if (G.inp.length < 9 && !(/[,/]/.test(k) && (!/\d$/.test(G.inp) || /[,/]/.test(G.inp)))) G.inp += k; }
  typed();
  if (G.inp === G.q.a) answer(true);
}
function submit() { if (G.wait || !G.inp || G.inp === '-') return; answer(isRight(G.q, G.inp)); }
function answer(ok) {
  const g = G, q = g.q, ms = Math.min(60000, Date.now() - g.t), fast = ms < TARGET[q.l - 1] * 1000; g.wait = true;
  g.log.push({ q, ok, ms }); if (ok) { g.ok++; g.combo++; } else g.combo = 0;
  if (ok) { beads(1); const x = fast ? 15 : 10; g.xp += x; S.xp += x; }
  const s = S.sk[q.id]; s.n++; s.t += ms; s.last = Date.now(); if (ok) s.ok++;
  if (g.mode === 'test') { const t = g.test[q.id]; if (!ok) t.l = Math.max(1, t.l - t.step); else if (ms < TARGET[q.l - 1] * 2500) t.l = Math.min(10, t.l + t.step); t.step = Math.max(1, t.step - 1); if (g.i % 3 === 2) { s.l = t.l; s.m = 0; } }
  else if (q.l === s.l && g.mode !== 'review') { s.m += ok ? (fast ? 12 : 7) : -9; if (s.m >= 100) { if (s.l < 10) { s.l++; s.m = 0; } else s.m = 100; } else if (s.m < 0) { if (s.l > 1) { s.l--; s.m = 55; } else s.m = 0; } }
  const e = S.err.find(e => e.q === q.q && e.id === q.id);
  if (!ok && g.mode !== 'test') { if (e) { e.box = 0; e.due = dayKey(); } else if (S.err.length < 80) S.err.push({ q: q.q, a: q.a, h: q.h, n: q.n || '', k: q.k || '', s: q.s ? 1 : 0, id: q.id, l: q.l, box: 0, due: dayKey() }); }
  else if (ok && e && g.mode === 'review') { if (e.box >= 3) S.err.splice(S.err.indexOf(e), 1); else { e.due = dayKey(shift([1, 3, 7][e.box])); e.box++; } }
  if (g.mode === 'daily') S.daily = { d: dayKey(), s: g.ok };
  save(); g.i++;
  typed(ok ? 'ok' : 'no'); beep(ok ? 520 + Math.min(g.combo, 10) * 45 : 170, ok ? .09 : .18);
  if (ok) return later(next, 190);
  if (g.mode === 'sprint' || g.mode === 'test') { $('#note').textContent = `Réponse : ${sg0(q.a)}`; return later(next, g.mode === 'test' ? 900 : 800); }
  $('#pad').innerHTML = `<div class="fix" role="alert"><p>La réponse était</p><p class="big num">${esc(sg0(q.a))}</p><p>${esc(q.h || '')}</p></div><button class="go" data-p="cont">Continuer</button>`; g.fix = true;
}
const sg0 = a => a.replace('-', '−');
function cont() { if (!G?.fix) return; G.fix = false; pad(); next(); }
function finish() {
  const g = G, n = g.log.length, avg = n ? g.log.reduce((a, b) => a + b.ms, 0) / n / 1000 : 0, miss = g.log.filter(l => !l.ok); let title, text;
  if (g.mode === 'test') { S.tested = true; const lv = [...SKILLS].sort((a, b) => S.sk[b.id].l - S.sk[a.id].l); title = 'Test terminé'; const hi = S.sk[lv[0].id].l, lo = S.sk[lv[7].id].l; text = hi === lo ? `Tu commences au niveau ${hi} partout. Ça monte vite si tu joues chaque jour.` : `Ton point fort : ${lv[0].name.toLowerCase()}, niveau ${S.sk[lv[0].id].l}. À travailler : ${lv[7].name.toLowerCase()}, niveau ${S.sk[lv[7].id].l}.`; }
  else if (g.mode === 'sprint') { const old = S.rec.sprint; title = plural(g.ok, 'bonne') + (g.ok > 1 ? ' réponses' : ' réponse'); if (g.ok && g.ok > (old || 0)) { S.rec.sprint = g.ok; text = old ? `Nouveau record, ${g.ok - old} de mieux.` : 'Premier record posé.'; } else text = `Ton record reste à ${old || 0}.`; }
  else { title = `${g.ok} sur ${g.n}`; if (g.mode === 'train') { const s = S.sk[g.id], k = skill(g.id).name; text = s.l > g.from.l ? `${k} passe au niveau ${s.l}, ${lvName(g.id, s.l).toLowerCase()}.` : s.l < g.from.l ? `On consolide le niveau ${s.l} avant de remonter.` : `${k}, niveau ${s.l} rempli à ${Math.round(s.m)} %.`; } else if (g.mode === 'daily') text = 'Prochain défi demain.'; else { const e = due().length; text = e ? `Encore ${plural(e, 'erreur')} à revoir.` : 'Tout est revu pour aujourd’hui.'; } }
  save(); end(title, text, [[num(Math.round(avg * 10) / 10) + ' s', 'par question'], ['+' + g.xp, 'XP'], ['+' + g.ok, g.ok > 1 ? 'billes' : 'bille']], g.log.slice(-24).map(l => l.ok), miss, g.mode === 'daily' || g.mode === 'test' || (g.mode === 'review' && !due().length) ? null : g.mode + (g.id ? ':' + g.id + (g.lv ? ':' + g.lv : '') : ''));
}
function end(title, text, facts, res, miss, again) {
  const g = G, L = level().l; g.kind = 'end'; timers.forEach(t => { clearTimeout(t); clearInterval(t); });
  const plus = [g.goal && `Boulier rempli : ${plural(streak(), 'jour')} de suite.`, L > g.lv0 && `Tu passes au niveau ${L}.`].filter(Boolean).join(' ');
  play.innerHTML = `<div class="stage"><div class="mid">${res ? `<div class="result">${res.map((o, i) => `<i class="${o ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>` : ''}<h1 class="end num">${title}</h1><p>${text}</p>${plus ? `<p><b>${plus}</b></p>` : ''}<div class="facts num">${facts.map(f => `<div><b>${f[0]}</b>${f[1]}</div>`).join('')}</div>
  ${miss?.length ? `<div class="miss"><h3>À retenir</h3><ul class="num">${miss.slice(0, 5).map(m => `<li><span>${esc(m.q.q)}</span><b>${esc(sg0(m.q.a))}</b></li>`).join('')}</ul></div>` : ''}</div>${again ? `<button class="go" data-go="${again}">Rejouer</button>` : ''}<button class="go ${again ? 'ghost' : ''}" data-p="quit">Terminer</button></div>`;
  play.scrollTop = 0; $('.go', play).focus({ preventScroll: true }); beep(660, .2);
}

/* ---------- Jeux de mémoire et de focus ---------- */
const GAMES = {
  seq: { name: 'Suite de chiffres', desc: 'Retiens la suite, retape-la', ic: 'seq', unit: 'Plus longue suite', fmt: v => plural(v, 'chiffre'), run: runSeq },
  grid: { name: 'Grille mémoire', desc: 'Retrouve les cases allumées', ic: 'brain', unit: 'Plus grand motif', fmt: v => plural(v, 'case'), run: runGrid },
  nback: { name: 'Deux en arrière', desc: 'La même case qu’il y a deux tours ?', ic: 'two', unit: 'Précision', fmt: v => v + ' %', run: runBack },
  stroop: { name: 'Couleur ou mot', desc: 'Choisis l’encre, ignore le mot', ic: 'drop', unit: 'Bonnes réponses en 45 secondes', fmt: v => String(v), run: runStroop, focus: 1 },
  schulte: { name: 'De 1 à 25', desc: 'Touche les nombres dans l’ordre', ic: 'eye', unit: 'Meilleur temps', fmt: v => num(v) + ' s', run: runSchulte, focus: 1, low: 1 }
};
function nextGame() { const k = Object.keys(GAMES); return k[Math.floor(shift(0) / 864e5) % k.length]; }
function startGame(id) { open({ kind: id, xp: 0, lv0: level().l }); play.innerHTML = `<div class="stage"><div class="topbar"><button class="x" data-p="quit" aria-label="Quitter">${svg(I.close)}</button><div class="bar"><i></i></div><span class="num" id="cnt"></span></div><div class="mid" id="mid"></div><div id="pad"></div></div>`; GAMES[id].run(); }
function endGame(id, score, title, text) {
  const g = GAMES[id], old = S.rec[id], best = score > 0 && (old === undefined || (g.low ? score < old : score > old)); if (best) S.rec[id] = score;
  S.xp += 40; beads(5); G.xp = 40; save();
  end(title, text + (best && old !== undefined ? ' Nouveau record.' : ''), [[S.rec[id] !== undefined ? g.fmt(S.rec[id]) : '–', 'record'], ['+40', 'XP'], ['+5', 'billes']], null, null, id);
}
const bar = p => $('.bar', play).style.setProperty('--w', p + '%'), cnt = t => $('#cnt').textContent = t;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function runSeq() {
  const g = G; g.len = 3; g.life = 2; g.best = 0;
  const round = () => {
    g.seq = []; while (g.seq.length < g.len) { const d = r(0, 9); if (d !== g.seq.at(-1)) g.seq.push(d); }
    g.inp = ''; g.open = false; cnt(plural(g.life, 'vie')); bar(0); $('#pad').innerHTML = '';
    $('#mid').innerHTML = `<p class="note">Retiens ${g.len} chiffres</p><div class="flash big num"></div>`;
    g.seq.forEach((d, i) => { later(() => { const f = $('.flash', play); f.textContent = d; restart(f); bar((i + 1) / g.len * 100); }, 700 + i * 900); later(() => $('.flash', play).textContent = '', 1450 + i * 900); });
    later(() => { g.open = true; $('#mid').innerHTML = `<p class="note">À toi, dans l’ordre</p><div class="typed" id="typed">&nbsp;</div>`; $('#pad').innerHTML = `<div class="keys">${[7, 8, 9, 4, 5, 6, 1, 2, 3, 'x', 0, 'del'].map(n => n === 'x' ? '<button disabled></button>' : `<button data-k="${n}"${n === 'del' ? ' aria-label="Effacer"' : ''}>${n === 'del' ? svg(I.del, 26) : n}</button>`).join('')}</div>`; }, 900 + g.len * 900);
  };
  g.key = k => {
    if (!g.open || k === 'x') return; if (k === 'del') g.inp = g.inp.slice(0, -1); else g.inp += k;
    const t = $('#typed'); t.textContent = g.inp || '\u00a0'; if (g.inp.length < g.len) return;
    g.open = false; const ok = g.inp === g.seq.join(''); t.classList.add(ok ? 'ok' : 'no'); beep(ok ? 620 : 170);
    if (ok) { g.best = g.len; g.len++; } else { g.life--; $('.note', play).textContent = `C’était ${g.seq.join(' ')}`; }
    later(() => g.life ? round() : endGame('seq', g.best, g.best ? plural(g.best, 'chiffre') : 'Raté cette fois', 'Astuce : regroupe-les par deux ou trois, comme un numéro de téléphone.'), ok ? 600 : 1800);
  };
  round();
}
function runGrid() {
  const g = G; g.k = 3; g.life = 3; g.best = 0;
  const round = () => {
    const n = g.k < 6 ? 4 : g.k < 11 ? 5 : 6; g.set = new Set(shuffle([...Array(n * n).keys()]).slice(0, g.k)); g.hit = new Set(); g.err = 0; g.open = false; cnt(plural(g.life, 'vie')); bar(0);
    $('#mid').innerHTML = `<p class="note">Mémorise ${g.k} cases</p><div class="grid" style="--n:${n}">${Array.from({ length: n * n }, (_, i) => `<button data-c="${i}" aria-label="Case ${i + 1}"></button>`).join('')}</div>`;
    const c = [...play.querySelectorAll('[data-c]')]; later(() => g.set.forEach(i => c[i].classList.add('lit')), 450);
    later(() => { c.forEach(b => b.classList.remove('lit')); g.open = true; $('.note', play).textContent = 'Retrouve-les'; }, 1500 + g.k * 180);
  };
  g.cell = (i, b) => {
    if (!g.open || g.hit.has(i) || b.classList.contains('wrong')) return;
    if (g.set.has(i)) { g.hit.add(i); b.classList.add('lit'); beep(500 + g.hit.size * 40); bar(g.hit.size / g.k * 100); if (g.hit.size === g.k) { g.open = false; g.best = Math.max(g.best, g.k); g.k++; later(round, 600); } }
    else { b.classList.add('wrong'); beep(170); if (++g.err > 1) { g.open = false; g.life--; play.querySelectorAll('[data-c]').forEach(c => g.set.has(+c.dataset.c) && c.classList.add('lit')); later(() => g.life ? round() : endGame('grid', g.best, g.best ? plural(g.best, 'case') : 'Raté cette fois', 'Astuce : cherche une forme, pas des cases isolées.'), 1200); } else $('.note', play).textContent = 'Encore une erreur permise'; }
  };
  round();
}
function runBack() {
  const g = G, N = 22; g.pos = []; for (let i = 0; i < N; i++) { const same = i > 1 && Math.random() < .35; let p = same ? g.pos[i - 2] : r(0, 8); if (!same && i > 1) while (p === g.pos[i - 2]) p = r(0, 8); g.pos.push(p); }
  g.i = -1; g.good = 0;
  $('#mid').innerHTML = `<p class="note">Appuie si la case est la même qu’il y a deux tours</p><div class="grid" style="--n:3">${'<i></i>'.repeat(9)}</div>`;
  $('#pad').innerHTML = `<button class="go" data-p="same">Pareil</button>`;
  const c = play.querySelectorAll('.grid i');
  const step = () => {
    if (g.i > 1) { const same = g.pos[g.i] === g.pos[g.i - 2]; if (same === !!g.said) g.good++; }
    if (++g.i >= N) { const v = Math.round(g.good / (N - 2) * 100); return endGame('nback', v, v + ' %', 'Le but est de garder les deux dernières cases en tête, pas toute la suite.'); }
    g.said = false; cnt(`${g.i + 1} / ${N}`); bar((g.i + 1) / N * 100); $('[data-p=same]', play).className = 'go'; c[g.pos[g.i]].classList.add('lit');
    later(() => c.forEach(x => x.classList.remove('lit')), 750); later(step, 2100);
  };
  g.same = () => { if (g.said || g.i < 2) return; g.said = true; const ok = g.pos[g.i] === g.pos[g.i - 2]; $('.note', play).textContent = ok ? 'Oui, pareil' : 'Non, différente'; beep(ok ? 620 : 170); $('[data-p=same]', play).className = 'go ghost'; };
  later(step, 1200);
}
function runStroop() {
  const g = G, C = [['Rouge', '#ff5b4d'], ['Bleu', '#6ea0ff'], ['Vert', '#4fd68a'], ['Jaune', '#ffd84a']]; g.end = Date.now() + 45000; g.ok = 0; g.no = 0;
  $('#mid').innerHTML = `<p class="note">De quelle couleur est l’encre ?</p><div class="word big"></div>`;
  $('#pad').innerHTML = `<div class="inks">${C.map((c, i) => `<button class="glass" data-ink="${i}">${c[0]}</button>`).join('')}</div>`;
  const ask = () => { let w, k; do { w = r(0, 3); k = Math.random() < .25 ? w : r(0, 3); } while (k === g.k && w === g.w); g.k = k; g.w = w; const e = $('.word', play); e.textContent = C[w][0]; e.style.color = C[k][1]; };
  g.ink = i => { if (g.lock) return; const ok = i === g.k; ok ? g.ok++ : g.no++; beep(ok ? 560 : 170); if (ok) return ask(); g.lock = true; $('.note', play).textContent = `L’encre était ${['rouge', 'bleue', 'verte', 'jaune'][g.k]}`; later(() => { g.lock = false; $('.note', play).textContent = 'De quelle couleur est l’encre ?'; ask(); }, 900); };
  every(() => { const l = Math.max(0, g.end - Date.now()); bar(l / 450); cnt(Math.ceil(l / 1000) + ' s'); if (!l) endGame('stroop', g.ok, plural(g.ok, 'bonne') + (g.ok > 1 ? ' réponses' : ' réponse'), g.no ? `${plural(g.no, 'erreur')}. Lire est automatique, c’est ça que tu apprends à freiner.` : 'Aucune erreur.'); }, 100);
  ask();
}
function runSchulte() {
  const g = G; g.next = 1; g.t0 = Date.now();
  $('#mid').innerHTML = `<p class="note">Trouve le 1</p><div class="grid num" style="--n:5">${shuffle([...Array(25).keys()]).map(i => `<button data-c="${i + 1}">${i + 1}</button>`).join('')}</div>`;
  every(() => cnt(num(Math.floor((Date.now() - g.t0) / 100) / 10) + ' s'), 100);
  g.cell = (i, b) => { if (i !== g.next) { if (i > g.next) { b.classList.add('wrong'); beep(170); later(() => b.classList.remove('wrong'), 250); } return; } b.classList.add('done'); beep(480 + i * 14); bar(i * 4); g.next++; if (i === 25) { const t = Math.round((Date.now() - g.t0) / 100) / 10; return endGame('schulte', t, num(t) + ' s', 'Garde les yeux au centre et laisse ta vision de côté travailler.'); } $('.note', play).textContent = `Trouve le ${g.next}`; };
}

/* ---------- Commandes ---------- */
function go(a) {
  const [k, id, l] = a.split(':');
  if (k === 'tab') return show(id); if (k === 'lesson') return show('maths', id);
  if (GAMES[k]) return startGame(k); startMath(k, id, +l || undefined);
}
const padHit = k => GAMES[G?.kind] ? G.key?.(k) : key(k);
const act = p => ({ quit: close, ok: submit, skip: () => !G.wait && answer(false), cont, same: () => G.same?.() })[p]?.();
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k],[data-c],[data-ink]'); if (!b || !G || b.disabled || e.button) return; if (b.dataset.k) padHit(b.dataset.k); else if (b.dataset.c) G.cell?.(+b.dataset.c, b); else G.ink?.(+b.dataset.ink); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (e.detail === 0 && G) { if (d.k) return padHit(d.k); if (d.c) return G.cell?.(+d.c, b); if (d.ink) return G.ink?.(+d.ink); } // clavier et lecteur d'écran
  if (d.go) go(d.go); else if (d.p) act(d.p);
  else if (d.goal) { S.goal = +d.goal; const t = today(); if (t.b >= S.goal) t.g = 1; save(); draw(); }
  else if (d.snd) { S.snd = d.snd === '1'; save(); draw(); beep(620); }
  else if (d.bak) backup(d.bak, b);
});
function backup(a, b) {
  const t = $('#bak'), m = $('#bakmsg');
  if (a === 'copy') { t.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => m.textContent = 'Code copié.', () => m.textContent = 'Sélectionne le code et copie-le.'); }
  if (a === 'load') { try { const o = JSON.parse(decodeURIComponent(escape(atob(t.value.trim())))); if (o?.v !== 1) throw 0; S = clean(o); save(); draw(); $('#bakmsg').textContent = 'Progression restaurée.'; } catch { m.textContent = 'Ce code n’est pas valide. Colle-le en entier.'; } }
  if (a === 'wipe') { if (b.dataset.sure) { S = clean(); save(); show('accueil'); } else { b.dataset.sure = 1; b.textContent = 'Appuie encore pour confirmer'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Effacer'; } }, 4000); } }
}
document.addEventListener('keydown', e => {
  if (!G || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') return close();
  if (e.key === 'Tab') return;
  const k = e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : ['-', ',', '.', '/'].includes(e.key) ? (e.key === '.' ? ',' : e.key) : null;
  if (G.kind === 'math') { if (e.key === 'Enter') { if (document.activeElement?.dataset.k || document.activeElement?.dataset.p === 'quit') document.activeElement.blur(); e.preventDefault(); return e.repeat ? 0 : G.fix ? cont() : submit(); } if (k && (/\d|del/.test(k) || k === G.q?.k)) { e.preventDefault(); const b = $(`[data-k="${/\d|del/.test(k) ? k : 'x'}"]`, play); b?.classList.add('hit'); setTimeout(() => b?.classList.remove('hit'), 90); key(k); } }
  else if (G.kind === 'seq' && k && /\d|del/.test(k)) { e.preventDefault(); G.key(k); }
  else if (G.kind === 'stroop' && /^[1-4]$/.test(e.key)) G.ink(e.key - 1);
  else if (G.kind === 'nback' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) G.same(); }
});
addEventListener('hashchange', () => { if (!G) route(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(save.t); push(); } else if (!G) draw(); });
route();
if ('serviceWorker' in navigator && location.protocol === 'https:' && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
}
