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
  fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 1.5-2 .5-6 2-9.5z" fill="currentColor"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>', book: '<path d="M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v13.5"/>', redo: '<path d="M4 12a8 8 0 1 1 2.5 5.8M4 19v-5h5"/>', back: '<path d="M14 6l-6 6 6 6"/>',
  seq: '<path d="M4 12h.01M9.3 12h.01M14.6 12h.01M20 12h.01" stroke-width="4.5"/>', two: '<path d="M7 8a5 5 0 1 1 5 5H4M7 10l-3 3 3 3"/>', drop: '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z" fill="currentColor"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/>'
};

/* ---------- Saving ---------- */
const KEY = 'boulier1';
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shift = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const n0 = (v, lo, hi, d) => Number.isFinite(+v) && v !== null ? Math.min(hi, Math.max(lo, +v)) : d;
// Mistakes saved by the first, French version are converted once
const FR = { 'Trouve x': 'Solve for x', 'Simplifie au maximum': 'Simplify fully', 'Ça fait combien de pour cent ?': 'What percentage is that?', 'Quel était le prix de départ ?': 'What was the original price?' };
function english(e) {
  if (e.en || typeof e.q !== 'string' || typeof e.a !== 'string') return e;
  const dot = t => t.replace(/(\d),(\d)/g, '$1.$2');
  return { ...e, q: dot(e.q).replace(' % de ', '% of ').replace(' de ', ' of ').replace(' sur ', ' out of ').replace(' après ', ' after ').replace(/ %$/, '%'), a: dot(e.a), k: e.k === ',' ? '.' : e.k, n: FR[e.n] || '', h: '' };
}
function clean(s) { // anything coming from a save is checked again
  s = s && typeof s === 'object' ? s : {};
  const o = { v: 1, xp: n0(s.xp, 0, 1e9, 0), goal: [20, 40, 60].includes(s.goal) ? s.goal : 40, snd: !!s.snd, tested: !!s.tested, sk: {}, days: {}, rec: {}, err: [], daily: { d: '', s: 0, r: '', t: 0 }, study: {}, quest: { d: '', ids: [], done: [], bonus: 0 }, tot: n0(s.tot, 0, 1e9, 0), at: n0(s.at, 0, 1e14, 0) };
  for (const k of SKILLS) { const x = s.sk?.[k.id] || {}; o.sk[k.id] = { l: Math.round(n0(x.l, 1, 10, 1)), m: n0(x.m, 0, 100, 0), n: n0(x.n, 0, 1e9, 0), ok: n0(x.ok, 0, 1e9, 0), t: n0(x.t, 0, 1e12, 0), last: n0(x.last, 0, 1e14, 0) }; }
  for (const [k, d] of Object.entries(s.days || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) o.days[k] = { b: n0(d?.b, 0, 1e6, 0), g: d?.g ? 1 : 0 };
  for (const k of ['sprint', 'seq', 'grid', 'nback', 'stroop', 'schulte']) if (Number.isFinite(s.rec?.[k])) o.rec[k] = s.rec[k];
  if (Array.isArray(s.err)) for (let e of s.err.slice(0, 80)) if (e && typeof (e = english(e)).q === 'string' && typeof e.a === 'string' && SKILLS.some(k => k.id === e.id)) o.err.push({ en: 1, q: e.q.slice(0, 60), a: e.a.slice(0, 20), h: String(e.h || '').slice(0, 200), n: e.n ? String(e.n).slice(0, 60) : '', k: ['-', '.', '/'].includes(e.k) ? e.k : '', s: e.s ? 1 : 0, id: e.id, l: Math.round(n0(e.l, 1, 10, 1)), box: Math.round(n0(e.box, 0, 4, 0)), due: /^\d{4}-\d\d-\d\d$/.test(e.due) ? e.due : dayKey() });
  if (s.daily && /^\d{4}-\d\d-\d\d$/.test(s.daily.d)) o.daily = { d: s.daily.d, s: n0(s.daily.s, 0, 10, 0), r: /^[01]{1,10}$/.test(s.daily.r) ? s.daily.r : '', t: n0(s.daily.t, 0, 6e5, 0) };
  for (const [k, v] of Object.entries(s.study || {})) if (isSheetKey(k)) o.study[k] = Math.round(n0(v, 0, 100, 0));
  const real = k => typeof k === 'string' && (['daily', 'seq', 'grid', 'nback', 'stroop', 'schulte'].includes(k) || (k.startsWith('sheet:') && isSheetKey(k.slice(6))) || SKILLS.some(x => k === 'train:' + x.id));
  if (s.quest && /^\d{4}-\d\d-\d\d$/.test(s.quest.d) && Array.isArray(s.quest.ids) && s.quest.ids.length === 5 && s.quest.ids.every(real)) o.quest = { d: s.quest.d, ids: [...s.quest.ids], done: s.quest.ids.filter(k => Array.isArray(s.quest.done) && s.quest.done.includes(k)), bonus: s.quest.bonus ? 1 : 0 };
  return o;
}
let S; try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = clean(); }
let cloud = null, busy = false, dirty = false;
function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} dirty = true; clearTimeout(save.t); save.t = setTimeout(push, 1500); tell(); }
// What the reminder needs to know: today's beads and the streak. Also clears the badge once the goal is met.
function tell() { if (!window.caches || self !== top) return; const k = dayKey(), d = S.days[k]; caches.open('boulier-state').then(c => c.put('state', new Response(JSON.stringify({ day: k, b: d?.b || 0, g: d?.g || 0, goal: S.goal, run: streak() })))).catch(() => {}); if (d?.g) navigator.clearAppBadge?.()?.catch(() => {}); }
async function push() { if (!cloud || busy || !dirty) return; busy = true; dirty = false; let ok = true; try { await cloud.set({ json: JSON.stringify(S) }); } catch { ok = false; dirty = true; } busy = false; if (dirty) setTimeout(push, ok ? 1500 : 15000); }
(async () => { // on claude.ai progress follows the account; elsewhere it stays in the browser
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

/* ---------- Rules ---------- */
const today = () => S.days[dayKey()] ||= { b: 0, g: 0 };
const beadsOf = k => S.days[k]?.b || 0;
function streak() { let n = 0, i = S.days[dayKey()]?.g ? 0 : -1; while (S.days[dayKey(shift(i))]?.g) { n++; i--; } return n; }
function level(xp = S.xp) { let l = 1, need = 150; while (xp >= need) { xp -= need; l++; need = 150 * l; } return { l, xp, need }; }
const due = () => S.err.filter(e => e.due <= dayKey());
const skill = id => SKILLS.find(s => s.id === id);
const nextSkill = () => [...SKILLS].sort((a, b) => { const x = S.sk[a.id], y = S.sk[b.id]; return x.l - y.l || y.m - x.m || x.last - y.last; })[0];
const lvName = (id, l) => skill(id).lv[l - 1][0];
const plural = (n, w) => `${n} ${n === 1 ? w : w === 'life' ? 'lives' : w + 's'}`;
// Five quests a day, a bit of everything: the shared challenge, something to learn by heart, the weakest topic, a memory game, a focus game.
function quests() {
  if (S.quest.d !== dayKey()) {
    const n = Math.floor(shift(0) / 864e5), low = a => { const m = a.reduce((m, k) => (S.study[k] || 0) < (S.study[m] || 0) ? k : m); return S.study[m] === 100 ? a[n % a.length] : m; };
    S.quest = { d: dayKey(), done: [], bonus: 0, ids: ['daily', 'sheet:' + (n % 4 === 3 ? low(['sq', 'parts', 'cube']) : low([2, 5, 10, 3, 4, 9, 6, 8, 7, 11, 12].map(t => 't' + t))), 'train:' + nextSkill().id, ['seq', 'grid', 'nback'][n % 3], ['stroop', 'schulte'][n % 2]] };
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  }
  return S.quest.ids;
}
const questDone = k => S.quest.done.includes(k) || (k === 'daily' && S.daily.d === dayKey());
const nextQuest = () => quests().find(k => !questDone(k));
function questInfo(k) {
  const [a, b] = k.split(':');
  if (k === 'daily') return ['Daily challenge', '10 questions, all 8 topics', svg(I.cal), 'c'];
  if (a === 'sheet') return [sheetName(b), 'Learn it, then take the quiz', svg(I.book), ''];
  if (a === 'train') return [skill(b).name, 'The topic you need most', skill(b).sym, ''];
  return [GAMES[k].name, GAMES[k].focus ? 'Focus' : 'Memory', svg(I[GAMES[k].ic]), 'c'];
}
function finishQuest(k) {
  if (!quests().includes(k)) return; if (!S.quest.done.includes(k)) S.quest.done.push(k); G.wasQuest = true;
  const n = S.quest.ids.filter(questDone).length; G.quest = n < 5 ? `Quest ${n} of 5 done.` : 'All 5 quests done.';
  if (n === 5 && !S.quest.bonus) { S.quest.bonus = 1; S.xp += 100; G.quest = 'All 5 quests done: +100 XP.'; }
}
function beads(n) { const d = today(); d.b += n; S.tot += n; if (!d.g && d.b >= S.goal) { d.g = 1; G && (G.goal = true); } }

let actx; function beep(f, d = .09) { if (!S.snd) return; try { actx ||= new (window.AudioContext || webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.16, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + d); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + d); } catch {} }

/* ---------- Screens ---------- */
let view = 'home', sub = null;
const TABS = [['home', 'Home', 'home'], ['maths', 'Maths', 'math'], ['brain', 'Brain', 'brain'], ['progress', 'Progress', 'prog']];
const face = ([, n, ic]) => `${svg(I[ic])}<span>${n}</span>`;
tabs.innerHTML = `<div class="row4">${TABS.map(t => `<button data-go="tab:${t[0]}">${face(t)}</button>`).join('')}</div><div class="lens" aria-hidden="true"><div class="row4">${TABS.map(t => `<span>${face(t)}</span>`).join('')}</div></div>`;
const tabRow = tabs.firstElementChild, lensEl = tabs.lastElementChild;
// The glass lens: it springs between tabs, follows a dragging finger, stretches with speed
// and shows its own enlarged copy of the icons under it.
const lens = (() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let x = 0, v = 0, aim = 0, lift = 0, lv = 0, held = false, idx = 0, raf = 0, last = 0, from = null;
  const w = () => tabRow.clientWidth / TABS.length, lim = () => w() * (TABS.length - 1);
  const near = p => Math.max(0, Math.min(TABS.length - 1, Math.round(p / w())));
  const paint = () => {
    const st = Math.min(.22, Math.abs(v) / 5200), k = 1 + lift * .24, out = x < 0 ? x : x > lim() ? x - lim() : 0;
    lensEl.style.transform = `translate3d(${x.toFixed(2)}px,0,0) scale(${(k + st).toFixed(4)},${(k - st * .55).toFixed(4)})`;
    lensEl.firstElementChild.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0)`;
    lensEl.style.setProperty('--lift', Math.max(0, Math.min(1, lift)).toFixed(3));
    const g = w() * (k + st - 1) / 2; tabRow.style.setProperty('--a', (x - g).toFixed(1) + 'px'); tabRow.style.setProperty('--b', (x + w() + g).toFixed(1) + 'px');
    tabs.style.setProperty('--pull', (out * .5).toFixed(2) + 'px'); tabs.style.setProperty('--press', (1 + lift * .025).toFixed(4));
  };
  const step = t => {
    let dt = Math.min(.04, (t - last) / 1000 || .016); last = t;
    const K = held ? 900 : 330, C = held ? 52 : 25;
    for (; dt > 0; dt -= .004) { const h = Math.min(.004, dt); v += ((aim - x) * K - v * C) * h; x += v * h; lv += (((held ? 1 : 0) - lift) * 420 - lv * 27) * h; lift += lv * h; }
    if (!held && Math.abs(aim - x) < .1 && Math.abs(v) < 2 && Math.abs(lift) < .002 && Math.abs(lv) < .02) { x = aim; v = lift = lv = 0; raf = 0; return paint(); }
    paint(); raf = requestAnimationFrame(step);
  };
  const run = () => { if (still.matches) { x = aim; v = lv = 0; lift = 0; return paint(); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const snap = () => { cancelAnimationFrame(raf); raf = 0; held = false; from = null; aim = x = idx * w(); v = lift = lv = 0; lensEl.style.width = w() + 'px'; lensEl.firstElementChild.style.width = tabRow.clientWidth + 'px'; paint(); };
  const place = e => { const b = tabs.getBoundingClientRect(), p = e.clientX - b.left - tabRow.offsetLeft - w() / 2, m = lim(); const soft = d => 9 * (1 - Math.exp(-d / 60)); aim = p < 0 ? -soft(-p) : p > m ? m + soft(p - m) : p; };
  tabs.addEventListener('pointerdown', e => { if (e.button || from !== null) return; from = e.pointerId; held = true; try { tabs.setPointerCapture(from); } catch {} place(e); run(); });
  tabs.addEventListener('pointermove', e => { if (e.pointerId === from) { place(e); run(); } });
  const drop = ok => e => {
    if (e.pointerId !== from) return; from = null; held = false;
    const i = ok ? near(aim) : idx; idx = i; aim = i * w(); run();
    if (ok && (TABS[i][0] !== view || sub)) show(TABS[i][0]); else if (ok) scrollTo({ top: 0, behavior: 'smooth' });
  };
  tabs.addEventListener('pointerup', drop(true)); tabs.addEventListener('pointercancel', drop(false));
  new ResizeObserver(snap).observe(tabRow); document.fonts?.ready.then(() => { if (!raf) snap(); });
  return { to(i) { idx = i; if (held) return; aim = i * w(); run(); } };
})();
// Recent iOS versions lay out installed web apps a status bar too short: measure what is missing at the bottom.
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none'; document.body.append(probe);
function fit() { let g = 0; if (navigator.standalone) { const H = innerWidth > innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height); g = H - probe.getBoundingClientRect().height; if (g < 1 || g > 120) g = 0; } document.documentElement.style.setProperty('--gap', g + 'px'); }
new ResizeObserver(fit).observe(probe); fit();
function abacus() {
  const b = beadsOf(dayKey()), rods = S.goal / 10, C = ['#ff7253', '#fff', '#ffb3a1', '#8fe0ff', '#ff7253', '#fff'];
  return `<div class="abacus" role="img" aria-label="Today’s abacus: ${Math.min(b, S.goal)} of ${S.goal} beads">` + Array.from({ length: rods }, (_, y) => `<div class="rod" style="--c:${C[y]}${rods > 4 ? ';--h:32px' : ''}">` + Array.from({ length: 10 }, (_, i) => { const on = y * 10 + i < b; return `<i class="bead${on ? ' on' : ''}" style="--x:${(on ? i : i + 3) * 100}%"></i>`; }).join('') + '</div>').join('') + '</div>';
}
const mode = (act, ic, t, d, e = '', cls = '', bar) => `<button class="mode" data-go="${act}"><span class="ic ${cls}">${ic}</span><span><h3>${t}</h3><p>${d}</p>${bar === undefined ? '' : `<div class="bar" style="--w:${bar}%"><i></i></div>`}</span><em>${e}</em></button>`;
const screens = {
  home() {
    const b = beadsOf(dayKey()), left = S.goal - b, st = streak(), k = nextSkill(), x = S.sk[k.id], L = level(), e = due().length;
    const h = !S.tested && !S.tot ? 'Find your level' : left <= 0 ? 'Abacus full' : b ? `${plural(left, 'bead')} to go` : `${S.goal} beads to slide`;
    const p = !S.tested && !S.tot ? '24 questions, about 3 minutes. Every correct answer slides a bead.' : left <= 0 ? 'Today’s goal is done. Anything more is a bonus.' : st ? `Fill it today to make it ${plural(st + 1, 'day')} in a row.` : 'Every correct answer slides a bead. Fill the abacus to start a streak.';
    const Q = quests(), nq = nextQuest(), done = Q.filter(questDone).length, fresh = !S.tested && !S.tot;
    const cta = (go, t, d) => `<button class="cta" data-go="${go}"><span><b>${t}</b><small>${d}</small></span><i>${svg(I.play)}</i></button>`;
    return `<div class="field"><div class="stats num"><span>${svg(I.fire, 18)}${plural(st, 'day')}</span><span>Level ${L.l}</span><span>${L.xp} / ${L.need} XP</span></div>
    <div class="hero"><div><h1>${h}</h1><p>${p}</p>${fresh ? cta('test', 'Take the test', 'It sets the difficulty for you') : nq ? cta(nq, questInfo(nq)[0], `Quest ${done + 1} of 5`) : cta('train:' + k.id, k.name, `Level ${x.l}: ${lvName(k.id, x.l)}`)}</div>${abacus()}</div></div>
    <section><div class="head"><h2>Daily quests</h2><span class="soft num">${done} of 5</span></div><div class="modes quests">
    ${Q.map(k => { const [t, d, ic, c] = questInfo(k), ok = questDone(k); return mode(k, ok ? svg(I.check) : ic, t, !ok ? d : k === 'daily' ? 'Share your score' : 'Done', ok && k === 'daily' ? `${S.daily.s} / 10` : '', ok ? 'ok' : c); }).join('')}</div></section>
    <section><div class="head"><h2>Anytime</h2></div><div class="modes">
    ${mode('sprint', svg(I.clock), '60-second sprint', 'Beat your own best', S.rec.sprint ? `Best ${S.rec.sprint}` : '')}
    ${mode('review', svg(I.redo), 'My mistakes', e ? 'Redo them until they stick' : 'Nothing to review right now', e || '')}</div></section>
    <section><div class="head"><h2>Your week</h2></div>${week()}</section>`;
  },
  maths() {
    if (skill(sub)) return lesson(sub);
    if (SHEETS[sub]) return sheet(sub);
    const top = t => `<div class="page"><h1>Maths</h1><div class="seg wide"><button data-go="tab:maths" aria-pressed="${t}">Practise</button><button data-go="sheets" aria-pressed="${!t}">Study</button></div>`;
    if (sub === 'study') return top(false) + '<p>Things worth knowing by heart. Read a sheet, hide the answers, then take the quiz.</p></div><section><div class="modes">' + Object.entries(SHEETS).map(([id, h]) => { const p = known(h.keys); return mode('page:' + id, h.sym, h.name, h.desc, h.keys.length && p ? p + '%' : '', '', h.keys.length ? p : undefined); }).join('') + '</div></section>';
    return top(true) + `<p>Ten levels per topic. The bar rises with every correct answer, and faster if you’re quick.</p></div><section><div class="modes">` + SKILLS.map(k => { const x = S.sk[k.id]; return mode('lesson:' + k.id, k.sym, k.name, lvName(k.id, x.l), `Lv. ${x.l}`, '', x.m); }).join('') + `</div></section>` + (S.tested ? `<section><button class="go quiet" data-go="test">Retake the level test</button></section>` : `<section><button class="go main" data-go="test">Take the level test</button></section>`);
  },
  brain() {
    return `<div class="page"><h1>Brain</h1><p>Short memory and attention games. Each one adds 5 beads to your abacus.</p></div><section><div class="modes">` + Object.entries(GAMES).map(([id, g]) => mode(id, svg(I[g.ic]), g.name, g.desc, S.rec[id] !== undefined ? g.fmt(S.rec[id]) : '', g.focus ? 'c' : '')).join('') + '</div></section>';
  },
  progress() {
    const L = level(), D = Array.from({ length: 7 }, (_, i) => shift(i - 6)), mx = Math.max(S.goal, ...D.map(d => beadsOf(dayKey(d))));
    const best = (() => { let m = 0, c = 0, p = null; for (const k of Object.keys(S.days).filter(k => S.days[k].g).sort()) { const t = Date.UTC(...k.split('-').map((v, i) => i === 1 ? v - 1 : +v)); c = p !== null && t - p === 864e5 ? c + 1 : 1; p = t; m = Math.max(m, c); } return m; })();
    const row = (a, b, c) => `<div class="row"><div><h3>${a}</h3><p>${b}</p></div><div class="val num">${c}</div></div>`;
    return `<div class="page"><h1>Level ${L.l}</h1><p class="num">${L.need - L.xp} XP to level ${L.l + 1}. Longest streak: ${plural(best, 'day')}.</p><div class="bar" style="--w:${L.xp / L.need * 100}%;margin-top:16px;height:14px"><i></i></div></div>
    <div class="duo"><section><div class="head"><h2>Beads over 7 days</h2><span class="soft num">Goal ${S.goal}</span></div><div class="chart num">` + D.map(d => { const b = beadsOf(dayKey(d)), g = S.days[dayKey(d)]?.g; return `<div class="${g ? 'full' : b ? 'part' : ''}"><span>${b || ''}</span><i style="--v:${b / mx * 100}"></i><span class="soft">${d.toLocaleDateString('en-US', { weekday: 'short' }).replace('.', '')}</span></div>`; }).join('') + `</div>
    <div class="head" style="margin-top:34px"><h2>Personal bests</h2></div><div class="rows">${row('Sprint', 'Correct answers in 60 seconds', S.rec.sprint ?? '–')}${Object.entries(GAMES).map(([id, g]) => row(g.name, g.unit, S.rec[id] !== undefined ? g.fmt(S.rec[id]) : '–')).join('')}</div></section>
    <section><div class="head"><h2>By topic</h2></div><div class="rows">` + SKILLS.map(k => { const x = S.sk[k.id]; return row(k.name, x.n ? `${Math.round(x.ok / x.n * 100)}% correct, ${num(Math.round(x.t / x.n / 100) / 10)} s on average` : 'Not played yet', `Lv. ${x.l}`); }).join('') + `</div></section></div>
    <section><div class="head"><h2 id="set">Settings</h2></div><div class="rows">
    <div class="row"><div><h3>Daily goal</h3><p>In beads, starting now</p></div><div class="seg">${[20, 40, 60].map(g => `<button data-goal="${g}" aria-pressed="${S.goal === g}">${g}</button>`).join('')}</div></div>
    <div class="row"><div><h3>Sounds</h3><p>A short sound on every answer</p></div><div class="seg"><button data-snd="0" aria-pressed="${!S.snd}">Off</button><button data-snd="1" aria-pressed="${S.snd}">On</button></div></div>
    ${P.own || P.e || P.copied ? `<div class="row" style="grid-template-columns:1fr" id="rem">${reminders()}</div>` : ''}
    <div class="row" style="grid-template-columns:1fr"><div><h3>Backup</h3><p>Copy this code to keep your progress or move it to another device. To get it back, paste your code here and press Restore.</p><textarea id="bak" aria-label="Backup code" spellcheck="false" autocapitalize="off"></textarea><div class="pair"><button class="go main" data-bak="copy">Copy my code</button><button class="go quiet" data-bak="load">Restore</button></div><p id="bakmsg" role="status" style="margin-top:8px"></p></div></div>
    <div class="row"><div><h3>Erase everything</h3><p>Resets the app</p></div><button class="go quiet" style="margin:0" data-bak="wipe">Erase</button></div></div></section>`;
  }
};
/* ---------- Sharing ---------- */
const SITE = 'https://xvrea.github.io/boulier/';
function shareText() {
  const d = S.daily, secs = Math.round(d.t / 1000), time = secs < 60 ? `${secs} s` : `${Math.floor(secs / 60)} min ${secs % 60} s`;
  return `Boulier daily challenge, ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}\n${d.s}/10${d.r && d.r.length === 10 ? ` in ${time}` : ''}\n${d.r ? [...d.r.padEnd(10, '0')].map(c => c === '1' ? '🟠' : '⚪').join('') + '\n' : ''}Same 10 questions for everyone today. Can you beat me?`;
}
async function share() {
  const text = shareText(), say = m => { const b = G ? $('[data-p=share]', play) : $('[data-go=daily] p'); if (b) b.textContent = m; };
  if (navigator.share && self === top) { try { return await navigator.share({ text, url: SITE }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text + '\n' + SITE); say('Score copied, paste it to a friend'); } catch { say('Sharing isn’t available here'); }
}

/* ---------- Reminders ---------- */
// They run on the site owner's GitHub, so friends don't see them. The owner taps the Settings title five times to show them.
// The phone makes its own sender key. The code (address + key + hours) goes into the repository's secrets, never into the page or the backup.
const PKEY = 'boulierPush', HOURS = [9, 12, 17, 20], b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let P; try { P = JSON.parse(localStorage.getItem(PKEY)); } catch {} P = P && typeof P === 'object' ? P : {}; P.t = Array.isArray(P.t) ? P.t.filter(h => HOURS.includes(h)) : [12, 20];
const keepP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch {} };
const canPush = () => self === top && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const repo = () => `https://github.com/${location.hostname.split('.')[0]}/${location.pathname.split('/')[1]}`;
const pushCode = () => b64u(new TextEncoder().encode(JSON.stringify({ v: 1, e: P.e, p: P.p, a: P.a, k: P.k, d: P.d, t: P.t, z: Intl.DateTimeFormat().resolvedOptions().timeZone, s: location.origin + location.pathname })));
function reminders(msg = '') {
  const on = P.e && canPush() && Notification.permission === 'granted', hour = h => new Date(2020, 0, 1, h).toLocaleTimeString('en-US', { hour: 'numeric' });
  return `<div><h3>Reminders</h3><p>${!canPush() ? 'Open Boulier from its icon on your Home Screen to turn these on.' : 'A notification that says how many beads are left before your streak ends.'}</p>` + (canPush() ? `<div class="seg hours">${HOURS.map(h => `<button data-hour="${h}" aria-pressed="${P.t.includes(h)}">${hour(h)}</button>`).join('')}</div>` +
    (on ? `<ol class="steps"><li>Copy your code. Do it again if you change the times.</li><li>Open GitHub. In <b>Name</b>, type <b>BOULIER_PUSH</b>. In <b>Secret</b>, paste the code.</li><li>Press <b>Add secret</b>.</li></ol><div class="pair"><button class="go main" data-rem="copy">Copy my code</button><a class="go quiet" href="${repo()}/settings/secrets/actions${P.redo ? '/BOULIER_PUSH' : '/new'}" target="_blank" rel="noopener">Open GitHub</a></div><p>Keep this code private: it lets its holder send notifications to this phone.</p>` : `<button class="go main" data-rem="on">Turn on reminders</button>`) : '') + `<p id="remmsg" role="status">${esc(msg)}</p></div>`;
}
const redoRem = m => { const e = $('#rem'); if (e) e.innerHTML = reminders(m); };
async function remind(a) {
  if (a === 'copy') { const t = pushCode(); P.copied = 1; keepP(); return (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => redoRem('Code copied.'), () => redoRem('Copying was refused. Press the button again.')); }
  try {
    if (await Notification.requestPermission() !== 'granted') return redoRem('Notifications are blocked. Allow them in Settings > Notifications > Boulier, then try again.');
    const reg = await navigator.serviceWorker.ready;
    if (!P.d) { const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); P.d = (await crypto.subtle.exportKey('jwk', k.privateKey)).d; P.k = b64u(await crypto.subtle.exportKey('raw', k.publicKey)); await (await reg.pushManager.getSubscription())?.unsubscribe(); }
    const key = Uint8Array.from(atob(P.k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    P.e = sub.endpoint; P.p = b64u(sub.getKey('p256dh')); P.a = b64u(sub.getKey('auth')); keepP();
    redoRem('This phone is ready. Finish with the three steps above.');
  } catch { redoRem('The phone could not turn them on. Check your connection and try again.'); }
}
// If the phone's address changed or was dropped, the old code no longer works: ask for a new one.
if (P.e && canPush()) navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(s => { if (!s || s.endpoint !== P.e) { delete P.e; if (P.copied) P.redo = 1; keepP(); redoRem('Reminders stopped on this phone. Turn them on again and replace the code on GitHub.'); } }).catch(() => {});
function week() {
  const mon = -((new Date().getDay() + 6) % 7);
  return '<div class="week">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((n, i) => { const k = dayKey(shift(mon + i)), g = S.days[k]?.g; return `<div class="${g ? 'full ' : ''}${mon + i === 0 ? 'today' : ''}" style="--p:${g ? 100 : Math.min(99, beadsOf(k) / S.goal * 100)}"><i></i>${n}</div>`; }).join('') + '</div>';
}
const known = keys => keys.length ? Math.round(keys.reduce((a, k) => a + (S.study[k] || 0), 0) / keys.length) : 0;
let tbl = 0, hide = false;
const fact = ([q, a]) => `<li><span>${q}</span>${hide ? `<button class="ans" data-rev="${a}" aria-label="Show the answer">?</button>` : `<b class="ans">${a}</b>`}</li>`;
function sheet(id) {
  const h = SHEETS[id]; if (!tbl) tbl = +(TABLES.map(t => 't' + t).find(k => (S.study[k] || 0) < 100) || 't7').slice(1);
  const key = id !== 'tables' ? h.keys[0] : tbl === 'all' ? 'tall' : 't' + tbl, best = S.study[key], tip = id === 'tables' ? TIPS[tbl] : h.tip;
  const back = `<div class="page"><button class="back" data-go="sheets">${svg(I.back)}All sheets</button><h1>${h.name}</h1>`;
  if (h.rules) return back + '</div>' + h.rules.map(([t, l]) => `<section><h2>${t}</h2><ul class="tips">${l.map(x => `<li><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ul></section>`).join('');
  const picker = id !== 'tables' ? '' : `<div class="pick" role="group" aria-label="Choose a table">${[...TABLES, 'all'].map(t => { const v = S.study[t === 'all' ? 'tall' : 't' + t] || 0; return `<button data-tbl="${t}" aria-pressed="${t === tbl}" class="${v === 100 ? 'full' : ''}">${t === 'all' ? 'All' : t}</button>`; }).join('')}</div>`;
  const body = key === 'tall' ? `<table class="grid12 num"><tr><th>×</th>${TABLES.map(t => `<th scope="col">${t}</th>`).join('')}</tr>${TABLES.map(a => `<tr><th scope="row">${a}</th>${TABLES.map(b => `<td class="${a === b ? 'sq' : ''}">${a * b}</td>`).join('')}</tr>`).join('')}</table>`
    : (id === 'tables' ? [['', seq(1, 12).map(n => [`${tbl} × ${n}`, String(tbl * n)])]] : h.groups).map(([t, l]) => `${t && h.groups.length > 1 ? `<h2>${t}</h2>` : ''}<ul class="facts2 num" style="--r:${Math.ceil(l.length / 2)}">${l.map(fact).join('')}</ul>`).join('');
  return back + `${picker}<p>${best ? `Best quiz: ${best}%` : 'No quiz taken yet'}</p></div><section class="study">${key === 'tall' ? '' : `<button class="go quiet" data-hide>${hide ? 'Show the answers' : 'Hide the answers'}</button>`}${body}<button class="go main" data-go="study:${key}">Take the quiz</button>${tip ? `<ul class="tips"><li><h3>${tip[0]}</h3><p>${tip[1]}</p></li></ul>` : ''}</section>`;
}
const SHEET_FOR = { mul: 'tables', div: 'tables', pow: 'squares', pct: 'parts', fra: 'parts', alg: 'rules' };
function lesson(id) {
  const k = skill(id), x = S.sk[id];
  return `<div class="page"><button class="back" data-go="tab:maths">${svg(I.back)}All topics</button><h1>${k.name}</h1><p>Level ${x.l}: ${lvName(id, x.l)}</p><div class="bar" style="--w:${x.m}%;margin:16px 0 14px;height:14px"><i></i></div><button class="go main" data-go="train:${id}">Practise, 10 questions</button>${SHEET_FOR[id] ? `<button class="go quiet" data-go="page:${SHEET_FOR[id]}">Study: ${SHEETS[SHEET_FOR[id]].name.toLowerCase()}</button>` : ''}</div>
  <div class="duo"><section><h2>Methods</h2><ul class="tips">${k.tips.map(t => `<li><h3>${t[0]}</h3><p>${t[1]}</p></li>`).join('')}</ul></section>
  <section><h2>Levels</h2><ul class="lvls">${k.lv.map((v, i) => `<li class="${i + 1 < x.l ? 'past' : i + 1 === x.l ? 'now' : ''}"><i>${i + 1}</i><span>${v[0]}</span>${i + 1 === x.l ? '<span>Current</span>' : `<button data-go="train:${id}:${i + 1}" aria-label="Play level ${i + 1}">Play</button>`}</li>`).join('')}</ul></section></div>`;
}
function draw() {
  app.innerHTML = screens[view]();
  tabRow.querySelectorAll('button').forEach((b, i) => TABS[i][0] === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  lens.to(TABS.findIndex(t => t[0] === view));
}
function show(v, s = null) { const at = k => TABS.findIndex(t => t[0] === k), d = at(v) - at(view); app.style.setProperty('--dx', (s ? 1 : Math.sign(d)) * 26 + 'px'); view = v; sub = s; draw(); app.style.animation = 'none'; app.offsetWidth; app.style.animation = ''; scrollTo(0, 0); const h = '#' + (s ? 'maths-' + s : v); if (location.hash !== h) try { history.replaceState(null, '', h); } catch {} }
function route() { const [v, s] = location.hash.slice(1).split('-'); show(screens[v] ? v : 'home', v === 'maths' && (skill(s) || SHEETS[s] || s === 'study') ? s : null); }

/* ---------- Maths round ---------- */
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
  if (mode === 'study') { if (!isSheetKey(id)) return; list = quiz(id); }
  open({ kind: 'math', mode, id, lv, list, i: 0, n: mode === 'sprint' ? Infinity : mode === 'test' ? 24 : list ? list.length : 10, ok: 0, log: [], xp: 0, inp: '', wait: false, from: mode === 'train' && { ...S.sk[id] }, lv0: level().l, combo: 0 });
  if (mode === 'test') G.test = Object.fromEntries(SKILLS.map(s => [s.id, { l: 4, step: 3 }]));
  play.innerHTML = `<div class="stage"><div class="topbar"><button class="x" data-p="quit" aria-label="Quit">${svg(I.close)}</button><div class="bar"><i></i></div><span class="num" id="cnt"></span></div>
  <div class="mid"><p class="note" id="note"></p><div class="ask big num" id="ask" aria-live="polite"></div><div class="typed" id="typed"></div></div><div id="pad"></div></div>`;
  if (mode === 'sprint') { G.end = Date.now() + 60000; every(tick, 100); }
  pad(); next();
}
function setSeed(on) { RNG = on ? seeded(+dayKey().replace(/-/g, '')) : Math.random; }
function pad() {
  $('#pad').innerHTML = `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="x" id="kx"></button><button data-k="0">0</button><button data-k="del" aria-label="Delete">${svg(I.del, 26)}</button></div><div class="pair"><button class="go ghost" data-p="skip">I don’t know</button><button class="go" data-p="ok">Check</button></div><p class="kbd">On a keyboard: type the answer, Enter to check, Esc to quit</p>`;
}
function tick() {
  const left = Math.max(0, G.end - Date.now()), rec = S.rec.sprint; $('.bar', play).style.setProperty('--w', left / 600 + '%');
  $('#cnt').textContent = `${Math.ceil(left / 1000)} s`;
  if (!G.wait && rec) { const d = G.ok - Math.floor(rec * (60000 - left) / 60000); $('#note').textContent = d > 0 ? `${d} ahead of your best` : d < 0 ? `${-d} behind your best` : 'Level with your best'; }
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
  const kx = $('#kx'); kx.disabled = !q.k; kx.textContent = q.k === '-' ? '−' : q.k || ''; kx.setAttribute('aria-label', { '-': 'Minus sign', '.': 'Decimal point', '/': 'Fraction bar' }[q.k] || '');
  if (m !== 'sprint') { $('.bar', play).style.setProperty('--w', G.i / G.n * 100 + '%'); $('#cnt').textContent = `${G.i + 1} / ${G.n}`; }
  typed();
}
function typed(c = '') { const t = $('#typed'); t.textContent = G.inp.replace('-', '−') || '\u00a0'; t.className = 'typed ' + c; }
function key(k) {
  if (G?.kind !== 'math' || G.wait || !G.q) return;
  if (k === 'del') G.inp = G.inp.slice(0, -1);
  else { if (k === 'x') k = G.q.k; if (!k) return; if (k === '-') G.inp = G.inp[0] === '-' ? G.inp.slice(1) : '-' + G.inp; else if (G.inp.length < 9 && !(/[./]/.test(k) && (!/\d$/.test(G.inp) || /[./]/.test(G.inp)))) G.inp += k; }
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
  else if (q.l === s.l && g.mode !== 'review' && g.mode !== 'study') { s.m += ok ? (fast ? 12 : 7) : -9; if (s.m >= 100) { if (s.l < 10) { s.l++; s.m = 0; } else s.m = 100; } else if (s.m < 0) { if (s.l > 1) { s.l--; s.m = 55; } else s.m = 0; } }
  const e = S.err.find(e => e.q === q.q && e.id === q.id);
  if (!ok && g.mode !== 'test') { if (e) { e.box = 0; e.due = dayKey(); } else if (S.err.length < 80) S.err.push({ en: 1, q: q.q, a: q.a, h: q.h, n: q.n || '', k: q.k || '', s: q.s ? 1 : 0, id: q.id, l: q.l, box: 0, due: dayKey() }); }
  else if (ok && e && g.mode === 'review') { if (e.box >= 3) S.err.splice(S.err.indexOf(e), 1); else { e.due = dayKey(shift([1, 3, 7][e.box])); e.box++; } }
  if (g.mode === 'daily') S.daily = { d: dayKey(), s: g.ok, r: g.log.map(l => +l.ok).join(''), t: g.log.reduce((a, l) => a + l.ms, 0) };
  save(); g.i++;
  typed(ok ? 'ok' : 'no'); beep(ok ? 520 + Math.min(g.combo, 10) * 45 : 170, ok ? .09 : .18);
  if (ok) return later(next, 190);
  if (g.mode === 'sprint' || g.mode === 'test') { $('#note').textContent = `Answer: ${sg0(q.a)}`; return later(next, g.mode === 'test' ? 900 : 800); }
  $('#pad').innerHTML = `<div class="fix" role="alert"><p>The answer was</p><p class="big num">${esc(sg0(q.a))}</p><p>${esc(q.h || '')}</p></div><button class="go" data-p="cont">Continue</button>`; g.fix = true;
}
const sg0 = a => a.replace('-', '−');
function cont() { if (!G?.fix) return; G.fix = false; pad(); next(); }
function finish() {
  const g = G, n = g.log.length, avg = n ? g.log.reduce((a, b) => a + b.ms, 0) / n / 1000 : 0, miss = g.log.filter(l => !l.ok); let title, text;
  if (g.mode === 'test') { S.tested = true; const lv = [...SKILLS].sort((a, b) => S.sk[b.id].l - S.sk[a.id].l); title = 'Test complete'; const hi = S.sk[lv[0].id].l, lo = S.sk[lv[7].id].l; text = hi === lo ? `You start at level ${hi} everywhere. It climbs fast if you play every day.` : `Your strongest topic: ${lv[0].name.toLowerCase()}, level ${S.sk[lv[0].id].l}. To work on: ${lv[7].name.toLowerCase()}, level ${S.sk[lv[7].id].l}.`; }
  else if (g.mode === 'sprint') { const old = S.rec.sprint; title = plural(g.ok, 'correct answer'); if (g.ok && g.ok > (old || 0)) { S.rec.sprint = g.ok; text = old ? `New best, up by ${g.ok - old}.` : 'First best set.'; } else text = `Your best is still ${old || 0}.`; }
  else { title = `${g.ok} out of ${g.n}`; if (g.mode === 'train') { const s = S.sk[g.id], k = skill(g.id).name; text = s.l > g.from.l ? `${k} moves up to level ${s.l}: ${lvName(g.id, s.l)}.` : s.l < g.from.l ? `Let’s firm up level ${s.l} before moving up again.` : `${k}, level ${s.l} is ${Math.round(s.m)}% full.`; } else if (g.mode === 'daily') text = 'Next challenge tomorrow.'; else if (g.mode === 'study') { const p = Math.round(g.ok / g.n * 100), old = S.study[g.id] || 0; S.study[g.id] = Math.max(old, p); text = p === 100 ? `${sheetName(g.id)}: you know it by heart.` : p > old ? `${sheetName(g.id)}: ${p}% known, your best so far.` : `${sheetName(g.id)}: your best is still ${old}%.`; } else { const e = due().length; text = e ? `${plural(e, 'mistake')} left to review.` : 'All reviewed for today.'; } }
  finishQuest(g.mode === 'daily' ? 'daily' : g.mode === 'study' ? 'sheet:' + g.id : g.mode === 'train' ? 'train:' + g.id : ''); save(); end(title, text, [[num(Math.round(avg * 10) / 10) + ' s', 'per question'], ['+' + g.xp, 'XP'], ['+' + g.ok, g.ok === 1 ? 'bead' : 'beads']], g.log.slice(-24).map(l => l.ok), miss, g.mode === 'daily' || g.mode === 'test' || (g.mode === 'review' && !due().length) ? null : g.mode + (g.id ? ':' + g.id + (g.lv ? ':' + g.lv : '') : ''));
}
function end(title, text, facts, res, miss, again) {
  const g = G, L = level().l; g.kind = 'end'; timers.forEach(t => { clearTimeout(t); clearInterval(t); });
  const nq = g.wasQuest && nextQuest(), plus = [g.quest, g.goal && `Abacus full: ${plural(streak(), 'day')} in a row.`, L > g.lv0 && `You reached level ${L}.`].filter(Boolean).join(' ');
  play.innerHTML = `<div class="stage"><div class="mid">${res ? `<div class="result">${res.map((o, i) => `<i class="${o ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>` : ''}<h1 class="end num" tabindex="-1">${title}</h1><p>${text}</p>${plus ? `<p><b>${plus}</b></p>` : ''}<div class="facts num">${facts.map(f => `<div><b>${f[0]}</b>${f[1]}</div>`).join('')}</div>
  ${miss?.length ? `<div class="miss"><h3>Worth remembering</h3><ul class="num">${miss.slice(0, 5).map(m => `<li><span>${esc(m.q.q)}</span><b>${esc(sg0(m.q.a))}</b></li>`).join('')}</ul></div>` : ''}</div>${nq ? `<button class="go" data-go="${nq}">Next quest: ${questInfo(nq)[0]}</button><div class="pair">` : ''}${again ? `<button class="go${nq ? ' ghost' : ''}" data-go="${again}">Play again</button>` : ''}${g.mode === 'daily' ? `<button class="go${nq ? ' ghost' : ''}" data-p="share">Share my score</button>` : ''}<button class="go ${again || g.mode === 'daily' || nq ? 'ghost' : ''}" data-p="quit">Done</button>${nq ? '</div>' : ''}</div>`;
  play.scrollTop = 0; $('.end', play).focus({ preventScroll: true }); beep(660, .2);
}

/* ---------- Memory and focus games ---------- */
const GAMES = {
  seq: { name: 'Number sequence', desc: 'Memorise it, type it back', ic: 'seq', unit: 'Longest sequence', fmt: v => plural(v, 'digit'), run: runSeq },
  grid: { name: 'Memory grid', desc: 'Find the squares that lit up', ic: 'brain', unit: 'Largest pattern', fmt: v => plural(v, 'square'), run: runGrid },
  nback: { name: 'Two back', desc: 'Same square as two turns ago?', ic: 'two', unit: 'Accuracy', fmt: v => v + '%', run: runBack },
  stroop: { name: 'Colour or word', desc: 'Pick the ink, ignore the word', ic: 'drop', unit: 'Correct answers in 45 seconds', fmt: v => String(v), run: runStroop, focus: 1 },
  schulte: { name: '1 to 25', desc: 'Tap the numbers in order', ic: 'eye', unit: 'Best time', fmt: v => num(v) + ' s', run: runSchulte, focus: 1, low: 1 }
};
function startGame(id) { open({ kind: id, xp: 0, lv0: level().l }); play.innerHTML = `<div class="stage"><div class="topbar"><button class="x" data-p="quit" aria-label="Quit">${svg(I.close)}</button><div class="bar"><i></i></div><span class="num" id="cnt"></span></div><div class="mid" id="mid"></div><div id="pad"></div></div>`; GAMES[id].run(); }
function endGame(id, score, title, text) {
  const g = GAMES[id], old = S.rec[id], best = score > 0 && (old === undefined || (g.low ? score < old : score > old)); if (best) S.rec[id] = score;
  S.xp += 40; beads(5); G.xp = 40; finishQuest(id); save();
  end(title, text + (best && old !== undefined ? ' New best.' : ''), [[S.rec[id] !== undefined ? g.fmt(S.rec[id]) : '–', 'best'], ['+40', 'XP'], ['+5', 'beads']], null, null, id);
}
const bar = p => $('.bar', play).style.setProperty('--w', p + '%'), cnt = t => $('#cnt').textContent = t;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function runSeq() {
  const g = G; g.len = 3; g.life = 2; g.best = 0;
  const round = () => {
    g.seq = []; while (g.seq.length < g.len) { const d = r(0, 9); if (d !== g.seq.at(-1)) g.seq.push(d); }
    g.inp = ''; g.open = false; cnt(plural(g.life, 'life')); bar(0); $('#pad').innerHTML = '';
    $('#mid').innerHTML = `<p class="note">Memorise ${g.len} digits</p><div class="flash big num"></div>`;
    g.seq.forEach((d, i) => { later(() => { const f = $('.flash', play); f.textContent = d; restart(f); bar((i + 1) / g.len * 100); }, 700 + i * 900); later(() => $('.flash', play).textContent = '', 1450 + i * 900); });
    later(() => { g.open = true; $('#mid').innerHTML = `<p class="note">Your turn, in order</p><div class="typed" id="typed">&nbsp;</div>`; $('#pad').innerHTML = `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'del'].map(n => n === 'x' ? '<button disabled></button>' : `<button data-k="${n}"${n === 'del' ? ' aria-label="Delete"' : ''}>${n === 'del' ? svg(I.del, 26) : n}</button>`).join('')}</div>`; }, 900 + g.len * 900);
  };
  g.key = k => {
    if (!g.open || k === 'x') return; if (k === 'del') g.inp = g.inp.slice(0, -1); else g.inp += k;
    const t = $('#typed'); t.textContent = g.inp || '\u00a0'; if (g.inp.length < g.len) return;
    g.open = false; const ok = g.inp === g.seq.join(''); t.classList.add(ok ? 'ok' : 'no'); beep(ok ? 620 : 170);
    if (ok) { g.best = g.len; g.len++; } else { g.life--; $('.note', play).textContent = `It was ${g.seq.join(' ')}`; }
    later(() => g.life ? round() : endGame('seq', g.best, g.best ? plural(g.best, 'digit') : 'Missed this time', 'Tip: group them in twos or threes, like a phone number.'), ok ? 600 : 1800);
  };
  round();
}
function runGrid() {
  const g = G; g.k = 3; g.life = 3; g.best = 0;
  const round = () => {
    const n = g.k < 6 ? 4 : g.k < 11 ? 5 : 6; g.set = new Set(shuffle([...Array(n * n).keys()]).slice(0, g.k)); g.hit = new Set(); g.err = 0; g.open = false; cnt(plural(g.life, 'life')); bar(0);
    $('#mid').innerHTML = `<p class="note">Memorise ${g.k} squares</p><div class="grid" style="--n:${n}">${Array.from({ length: n * n }, (_, i) => `<button data-c="${i}" aria-label="Square ${i + 1}"></button>`).join('')}</div>`;
    const c = [...play.querySelectorAll('[data-c]')]; later(() => g.set.forEach(i => c[i].classList.add('lit')), 450);
    later(() => { c.forEach(b => b.classList.remove('lit')); g.open = true; $('.note', play).textContent = 'Now find them'; }, 1500 + g.k * 180);
  };
  g.cell = (i, b) => {
    if (!g.open || g.hit.has(i) || b.classList.contains('wrong')) return;
    if (g.set.has(i)) { g.hit.add(i); b.classList.add('lit'); beep(500 + g.hit.size * 40); bar(g.hit.size / g.k * 100); if (g.hit.size === g.k) { g.open = false; g.best = Math.max(g.best, g.k); g.k++; later(round, 600); } }
    else { b.classList.add('wrong'); beep(170); if (++g.err > 1) { g.open = false; g.life--; play.querySelectorAll('[data-c]').forEach(c => g.set.has(+c.dataset.c) && c.classList.add('lit')); later(() => g.life ? round() : endGame('grid', g.best, g.best ? plural(g.best, 'square') : 'Missed this time', 'Tip: look for a shape, not single squares.'), 1200); } else $('.note', play).textContent = 'One more miss allowed'; }
  };
  round();
}
function runBack() {
  const g = G, mini = (on, t, hit) => `<div class="${hit ? 'hit' : ''}"><div class="grid" style="--n:3">${Array.from({ length: 9 }, (_, i) => `<i class="${i === on ? 'lit' : ''}"></i>`).join('')}</div><span>${t}</span></div>`;
  const intro = again => {
    g.same = null; bar(0); cnt('');
    $('#mid').innerHTML = `<h2>${again ? 'Ready without the hints?' : 'How it works'}</h2><p>One square lights up each turn. Compare it with the one from <b>two turns before</b>, not the last one.</p><div class="how">${mini(0, 'Turn 1', 1)}${mini(4, 'Turn 2')}${mini(0, 'Turn 3', 1)}</div><p>Turn 3 is the same square as turn 1, so you press <b>Same</b>. If it’s different, you do nothing.</p>`;
    $('#pad').innerHTML = `<button class="go${again ? ' ghost' : ''}" data-p="hints">Practise with hints</button><button class="go${again ? '' : ' ghost'}" data-p="begin">Start the game</button>`;
  };
  const start = hints => {
    const N = hints ? 12 : 22; g.pos = []; for (let i = 0; i < N; i++) { const same = i > 1 && Math.random() < (hints ? .45 : .35); let p = same ? g.pos[i - 2] : r(0, 8); if (!same && i > 1) while (p === g.pos[i - 2]) p = r(0, 8); g.pos.push(p); }
    g.i = -1; g.good = 0;
    $('#mid').innerHTML = `<p class="note">${hints ? 'The dashed square is the one from two turns ago' : 'Same square as two turns ago?'}</p><div class="grid" style="--n:3">${'<i></i>'.repeat(9)}</div>`;
    $('#pad').innerHTML = `<button class="go" data-p="same">Same</button>`;
    const c = play.querySelectorAll('.grid i'), note = t => $('.note', play).textContent = t, isSame = () => g.pos[g.i] === g.pos[g.i - 2];
    const step = () => {
      let missed = false; if (g.i > 1) { if (isSame() === !!g.said) g.good++; else missed = !g.said; }
      if (++g.i >= N) { if (hints) return intro(true); const v = Math.round(g.good / (N - 2) * 100); return endGame('nback', v, v + '%', 'The goal is to hold the last two squares in mind, not the whole sequence.'); }
      g.said = false; cnt(`${g.i + 1} / ${N}`); bar((g.i + 1) / N * 100); $('[data-p=same]', play).className = 'go'; c.forEach(x => x.classList.remove('ago')); c[g.pos[g.i]].classList.add('lit');
      if (hints && g.i > 1) c[g.pos[g.i - 2]].classList.add('ago');
      if (missed && !hints) note('Missed one: it was the same'); else if (hints) note(g.i < 2 ? 'Just remember this one' : isSame() ? 'It lands on the dashed square: press Same' : 'Not on the dashed square: do nothing'); else note(g.i < 2 ? 'Just remember this one' : 'Same square as two turns ago?');
      later(() => c.forEach(x => x.classList.remove('lit')), hints ? 1500 : 750); later(step, hints ? 2900 : 2100);
    };
    g.same = () => { if (g.said || g.i < 2) return; g.said = true; const ok = isSame(); note(ok ? 'Yes, same' : 'No, different'); beep(ok ? 620 : 170); $('[data-p=same]', play).className = 'go ghost'; };
    later(step, 1000);
  };
  g.begin = start; intro(false);
}
function runStroop() {
  const g = G, C = [['Red', '#ff5b4d'], ['Blue', '#6ea0ff'], ['Green', '#4fd68a'], ['Yellow', '#ffd84a']]; g.end = Date.now() + 45000; g.ok = 0; g.no = 0;
  $('#mid').innerHTML = `<p class="note">What colour is the ink?</p><div class="word big"></div>`;
  $('#pad').innerHTML = `<div class="inks">${C.map((c, i) => `<button class="glass" data-ink="${i}">${c[0]}</button>`).join('')}</div>`;
  const ask = () => { let w, k; do { w = r(0, 3); k = Math.random() < .25 ? w : r(0, 3); } while (k === g.k && w === g.w); g.k = k; g.w = w; const e = $('.word', play); e.textContent = C[w][0]; e.style.color = C[k][1]; };
  g.ink = i => { if (g.lock) return; const ok = i === g.k; ok ? g.ok++ : g.no++; beep(ok ? 560 : 170); if (ok) return ask(); g.lock = true; $('.note', play).textContent = `The ink was ${C[g.k][0].toLowerCase()}`; later(() => { g.lock = false; $('.note', play).textContent = 'What colour is the ink?'; ask(); }, 900); };
  every(() => { const l = Math.max(0, g.end - Date.now()); bar(l / 450); cnt(Math.ceil(l / 1000) + ' s'); if (!l) endGame('stroop', g.ok, plural(g.ok, 'correct answer'), g.no ? `${plural(g.no, 'mistake')}. Reading is automatic, and that’s what you’re learning to hold back.` : 'No mistakes.'); }, 100);
  ask();
}
function runSchulte() {
  const g = G; g.next = 1; g.t0 = Date.now();
  $('#mid').innerHTML = `<p class="note">Find 1</p><div class="grid num" style="--n:5">${shuffle([...Array(25).keys()]).map(i => `<button data-c="${i + 1}">${i + 1}</button>`).join('')}</div>`;
  every(() => cnt(num(Math.floor((Date.now() - g.t0) / 100) / 10) + ' s'), 100);
  g.cell = (i, b) => { if (i !== g.next) { if (i > g.next) { b.classList.add('wrong'); beep(170); later(() => b.classList.remove('wrong'), 250); } return; } b.classList.add('done'); beep(480 + i * 14); bar(i * 4); g.next++; if (i === 25) { const t = Math.round((Date.now() - g.t0) / 100) / 10; return endGame('schulte', t, num(t) + ' s', 'Keep your eyes on the centre and let your side vision do the work.'); } $('.note', play).textContent = `Find ${g.next}`; };
}

/* ---------- Controls ---------- */
function go(a) {
  const [k, id, l] = a.split(':');
  if (k === 'daily' && S.daily.d === dayKey()) return share();
  if (G && (k === 'sheet' || k === 'page')) close();
  if (k === 'sheets') return show('maths', 'study'); if (k === 'page') return show('maths', id);
  if (k === 'sheet') { if (id[0] === 't') tbl = id === 'tall' ? 'all' : +id.slice(1); hide = false; return show('maths', sheetOf(id)); }
  if (k === 'tab') return show(id); if (k === 'lesson') return show('maths', id);
  if (GAMES[k]) return startGame(k); startMath(k, id, +l || undefined);
}
const padHit = k => GAMES[G?.kind] ? G.key?.(k) : key(k);
const act = p => ({ quit: close, ok: submit, skip: () => !G.wait && answer(false), cont, share, same: () => G.same?.(), hints: () => G.begin?.(true), begin: () => G.begin?.(false) })[p]?.();
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k],[data-c],[data-ink]'); if (!b || !G || b.disabled || e.button) return; if (b.dataset.k) padHit(b.dataset.k); else if (b.dataset.c) G.cell?.(+b.dataset.c, b); else G.ink?.(+b.dataset.ink); });
let taps = 0, tapT;
document.addEventListener('click', e => {
  if (e.target.id === 'set') { clearTimeout(tapT); tapT = setTimeout(() => taps = 0, 1500); if (++taps === 5) { taps = 0; P.own = 1; keepP(); draw(); } return; }
  if (e.detail && tabs.contains(e.target)) return; // touches on the tab bar are handled by the lens
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (e.detail === 0 && G) { if (d.k) return padHit(d.k); if (d.c) return G.cell?.(+d.c, b); if (d.ink) return G.ink?.(+d.ink); } // keyboard and screen reader
  if (d.go) go(d.go); else if (d.p) act(d.p);
  else if (d.goal) { S.goal = +d.goal; const t = today(); if (t.b >= S.goal) t.g = 1; save(); draw(); }
  else if (d.tbl) { tbl = d.tbl === 'all' ? 'all' : +d.tbl; draw(); }
  else if (d.hide !== undefined) { hide = !hide; draw(); }
  else if (d.rev) { const on = b.classList.toggle('on'); b.textContent = on ? d.rev : '?'; }
  else if (d.hour) { const h = +d.hour, t = P.t.includes(h) ? P.t.filter(x => x !== h) : [...P.t, h].sort((a, b) => a - b); if (t.length) { P.t = t; if (P.copied) P.redo = 1; keepP(); } redoRem(!t.length ? 'Keep at least one time.' : P.e ? 'Times changed. Copy the new code and replace the one on GitHub.' : ''); }
  else if (d.rem) remind(d.rem);
  else if (d.snd) { S.snd = d.snd === '1'; save(); draw(); beep(620); }
  else if (d.bak) backup(d.bak, b);
});
function backup(a, b) {
  const t = $('#bak'), m = $('#bakmsg');
  if (a === 'copy') { t.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => m.textContent = 'Code copied.', () => m.textContent = 'Select the code and copy it.'); }
  if (a === 'load') { try { const o = JSON.parse(decodeURIComponent(escape(atob(t.value.trim())))); if (o?.v !== 1) throw 0; S = clean(o); save(); draw(); $('#bakmsg').textContent = 'Progress restored.'; } catch { m.textContent = 'That code isn’t valid. Paste all of it.'; } }
  if (a === 'wipe') { if (b.dataset.sure) { S = clean(); save(); show('home'); } else { b.dataset.sure = 1; b.textContent = 'Press again to confirm'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Erase'; } }, 4000); } }
}
document.addEventListener('keydown', e => {
  if (!G || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') return close();
  if (e.key === 'Tab') return;
  const k = e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : ['-', ',', '.', '/'].includes(e.key) ? (e.key === ',' ? '.' : e.key) : null;
  if (G.kind === 'math') { if (e.key === 'Enter') { if (document.activeElement?.dataset.k || document.activeElement?.dataset.p === 'quit') document.activeElement.blur(); e.preventDefault(); return e.repeat ? 0 : G.fix ? cont() : submit(); } if (k && (/\d|del/.test(k) || k === G.q?.k)) { e.preventDefault(); const b = $(`[data-k="${/\d|del/.test(k) ? k : 'x'}"]`, play); b?.classList.add('hit'); setTimeout(() => b?.classList.remove('hit'), 90); key(k); } }
  else if (G.kind === 'seq' && k && /\d|del/.test(k)) { e.preventDefault(); G.key(k); }
  else if (G.kind === 'stroop' && /^[1-4]$/.test(e.key)) G.ink(e.key - 1);
  else if (G.kind === 'nback' && (e.key === ' ' || e.key === 'Enter')) { if (!G.same) return; e.preventDefault(); if (!e.repeat) G.same(); }
});
addEventListener('hashchange', () => { if (!G) route(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(save.t); push(); } else { tell(); if (!G) draw(); } });
route(); tell(); navigator.clearAppBadge?.()?.catch(() => {});
if ('serviceWorker' in navigator && isSecureContext && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
}
