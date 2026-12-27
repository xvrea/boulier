// Keeps the app usable offline: network first, local copy when there is no connection.
const C = 'boulier-7', STATE = 'boulier-state', FILES = ['./', 'style.css', 'questions.js', 'study.js', 'app.js', 'manifest.webmanifest', 'icon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
// Galet (xvrea/galet) lives on the same site: only this app's own old copies are removed
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('boulier-') && x !== C && x !== STATE).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // same-origin files are always revalidated, so an update shows up on the next launch
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(e.request, own ? { cache: 'no-cache' } : {}).then(r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

// Reminders. The push carries no personal data: the text is written here, from what the app last saved on this phone.
const day = (n = 0) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function words(s, hour) {
  const goal = s?.goal || 40, now = s?.day === day(), beads = now ? s.b : 0, run = now || (s?.day === day(-1) && s.g) ? s.run : 0, left = goal - beads;
  const days = n => n === 1 ? '1 day' : n + ' days';
  if (now && s.g) return { done: true, title: 'Abacus full', body: `${days(run)} in a row. Try the sprint if you want more.` };
  if (beads) return { title: `${left} ${left === 1 ? 'bead' : 'beads'} to go`, body: run ? `Finish your abacus to make it ${days(run + 1)} in a row.` : 'Finish your abacus to start a streak.' };
  if (run) return { title: hour >= 17 ? `Your ${run}-day streak ends tonight` : `${days(run)} in a row so far`, body: `${goal} beads today to keep it going. A few minutes is enough.` };
  return { title: 'Your abacus is empty', body: 'A few minutes of maths starts a new streak.' };
}
self.addEventListener('push', e => e.waitUntil((async () => {
  let s = null, test = false; try { test = !!e.data?.json().test; } catch {}
  try { s = await (await (await caches.open(STATE)).match('state'))?.json(); } catch {}
  const w = test ? { title: 'Reminders work', body: 'You’ll get the next one at the time you picked.' } : words(s, new Date().getHours());
  await self.registration.showNotification(w.title, { body: w.body, icon: 'icon-180.png', tag: 'boulier' });
  if (!test && !w.done) try { await navigator.setAppBadge?.(1); } catch {}
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : clients.openWindow('./'))); });
