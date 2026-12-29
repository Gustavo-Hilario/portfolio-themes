// Puts the river together: stillness, paint, animals, page changes and sound.
import { Water, nextFrame, rush, software } from 'stillwater/water';
import { Flood } from 'stillwater/flood';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const seconds = () => performance.now() / 1000, data = JSON.parse($('script#stillwater-data')?.textContent || '{}'), travel = window.stillwaterTravel ?? {};
if (quiet) root.classList.add('is-quiet');
const store = (area) => ({ get: (k) => { try { return window[area].getItem(k); } catch { return null; } }, set: (k, v) => { try { window[area].setItem(k, v); } catch {} } }), kept = store('localStorage'), visit = store('sessionStorage');

// Paper grain for the whole page.
{ const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256), g = Float32Array.from({ length: 65536 }, Math.random); for (let i = 0; i < 65536; i++) { const near = (k) => g[(i + k + 65536) % 65536]; d.data.set([40, 60, 66, (near(0) + near(1) + near(256) + near(257)) * 3.4], i * 4); } x.putImageData(d, 0, 0); root.style.setProperty('--grain', `url(${c.toDataURL()})`); }

/* The pictures. Wide screens fill the space from the bottom right; phones show the part that matters. */
const wide = (w, h) => w / h > 0.95;
const fillFrom = (share, middle) => (w, h, ratio) => { if (wide(w, h)) { const W = Math.min(Math.max(w, h * ratio), h * ratio * 1.25), H = W / ratio; return [w - W, h - H, W, H]; } const H = h * share, W = H * ratio; return [clamp(w * 0.5 - W * middle, w - W, 0), h - H, W, H]; };
/** On phones the first picture starts where the words end. */
const below = (w, h, ratio) => { const H = (h - $('.hero__words').offsetHeight) / 0.8, W = H * ratio; return [clamp(w * 0.5 - W * 0.76, w - W, 0), h - H, W, H]; };
/** On squarer screens the first picture keeps its width, sits at the bottom and moves aside for the words. */
const square = (w, h, ratio) => wide(w, h) && w / h < ratio - 0.02, aside = (w, h, ratio) => (square(w, h, ratio) ? [w * 0.09 * Math.min(1, (ratio - w / h) / 0.2), h - w / ratio, w, w / ratio] : wide(w, h) ? fillFrom(0.56, 0.76)(w, h, ratio) : below(w, h, ratio));
/** A chapter's drawing. The part that matters stays below the menu, and `middle` is what a phone shows. On the project's own page the top fades out under the menu. */
const chapter = (focus, middle) => (page) => ({ focus, soft: [0, 0, 80, 0],
  place: (w, h, ratio) => { const r = fillFrom(1, middle)(w, h, ratio); r[1] = Math.max(r[1], (page ? 84 : 12) + r[2] * 0.104 - r[3] * 0.498); if (square(w, h, ratio) && !page) r[0] += w * 0.1; return r; },
  fade: (w, h, [, y, , H]) => (page ? [(60 - y) / H, (190 - y) / H] : [-y / H, (170 - y) / H]) });
/** A cup that stands in the middle of the page's top, whole at every size. */
const cup = (w, h, ratio) => { const H = Math.min(h * 0.98, (w * 1.15) / ratio), W = H * ratio; return [(w - W) / 2, h - H, W, H]; };
const strip = (w, h, ratio) => { const W = Math.max(w, h * ratio), H = W / ratio; return [(w - W) / 2, h - H, W, H]; };
const plan = {
  hero: () => ({ focus: [0.715, 0.36], place: aside, soft: [0, 0, 80, 0], fade: (w, h, r) => (!wide(w, h) ? [0.2, 0.34] : r[1] > 1 ? [0.02, 0.26] : [0, 0]) }),
  coffee: (page) => ({ focus: [0.5, 0.42], place: page ? cup : (w, h) => [0, 0, w, h], steam: [0.507, 0.515, 0.48, 1], fade: () => [0.01, 0.14] }),
  bend: chapter([0.62, 0.52], 0.62), meadow: chapter([0.7, 0.58], 0.74), pool: chapter([0.66, 0.66], 0.69), bough: chapter([0.664, 0.46], 0.66), guitar: chapter([0.7, 0.55], 0.7),
  walk: () => ({ focus: [0.5, 0.3], place: (w, h, ratio) => { const W = Math.max(w, h * ratio); return [(w - W) / 2, 0, W, W / ratio]; }, soft: [0, 0, 80, 0], fade: (w, h, r) => (innerWidth > 832 ? [0, 40 / r[3]] : [30 / r[3], 110 / r[3]]) }),
  brook: () => ({ focus: [0.5, 0.6], place: strip, soft: [0, 0, 40, 0], fade: (w, h, [, y, , H]) => [(20 - y) / H, (120 - y) / H] }),
};
/** Where each animal rests on the Work page. */
const SPOTS = { llamemojis: [0.24, 0.13], textcap: [0.74, 0.37], devproj: [0.26, 0.62], ghostwriter: [0.74, 0.85] };
const scenes = $$('.scene[data-scene]').map((box) => {
  const name = box.dataset.scene, plain = $('.plain', box), host = box.parentElement, own = (plan[name] ?? plan.bend)(!!box.closest('.page-art'));
  const water = new Water(box, { ...own, ratio: +box.dataset.ratio || plain.getAttribute('width') / plain.getAttribute('height') || 1.6615, art: ['1.webp', '2.webp', 'pencil.webp', 'map.png'].map((f) => `${data.scenes}${name}-${f}?ver=${data.version}`) });
  return { name, box, host, water, share: 0, near: false, animals: [] };
});
const waters = Object.fromEntries(scenes.map((s) => [s.name, s.water])), animals = {}, allAnimals = () => Object.values(animals);

/* Stillness: nothing scrolled, moved, touched or typed for a second and a half. */
let last = performance.now(), wasStill = false, stillAt = 0, pointer = null, speed = 0, scrolled = [scrollY, last], rushed = 0, flooding = false;
const stir = () => (last = performance.now()), isStill = () => performance.now() - last > 1500;
addEventListener('pointermove', (e) => {
  const now = performance.now(), d = pointer ? Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) : 9; if (d < 2) return; const dt = Math.max(8, now - (pointer?.t ?? now - 16)); speed = speed * 0.6 + (d / dt) * 400; pointer = { x: e.clientX, y: e.clientY, t: now }; stir(); disturb(); ripple(now);
}, { passive: true });
for (const e of ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, stir, { passive: true });
// Reduced motion never makes an animal move, and a page change takes them out of sight.
addEventListener('scroll', () => { const now = performance.now(), v = (Math.abs(scrollY - scrolled[0]) / Math.max(8, now - scrolled[1])) * 1000; rushed = v > 3200 ? rushed + 1 : 0; if (Math.abs(scrollY - scrolled[0]) > 2) root.classList.toggle('is-reading', scrollY > scrolled[0] && scrollY > 80); scrolled = [scrollY, now]; stir(); if (rushed > 2 && !flooding) for (const a of allAnimals()) a.leave(); arrangeSoon(); }, { passive: true });
/** A quick pointer close to an animal sends it off. */
const disturb = () => { if (speed < 1300 || flooding) return; for (const s of scenes) { const here = s.share > 0 && s.animals.filter((a) => a.state === 'perched'); if (!here?.length) continue; const r = s.box.getBoundingClientRect(); for (const a of here) if (Math.hypot(pointer.x - r.left - a.last[0], pointer.y - r.top - a.last[1]) < a.size * 2.2) a.leave(); } };
const shown = () => scenes.filter((s) => s.water.gl && s.share > 0);
let rippled = 0; const ripple = (now) => { if (now - rippled < 190 || !moving() || flooding) return; for (const { box, water: w } of shown()) { const r = box.getBoundingClientRect(), [u, v] = w.from(pointer.x - r.left, pointer.y - r.top); if (w.isWater(u, v)) { rippled = now; w.ring(u, v, seconds()); } } };

/* Holding the water still is remembered. */
let held = kept.get('stillwater-hold') === '1'; const moving = () => !held && !quiet, holdButton = $('[data-hold]');
const showHold = () => { holdButton?.setAttribute('aria-pressed', held); root.classList.toggle('is-held', held); }; showHold();
holdButton?.addEventListener('click', () => { held = !held; kept.set('stillwater-hold', held ? '1' : '0'); showHold(); }); if (quiet && holdButton) holdButton.hidden = true;

const names = $$('.painted'), soak = (el) => el.classList.add('is-soaked'); if (quiet) names.forEach(soak);
/** Lets color in at the pointer if it is on the picture, and at the picture's own best spot. The long walk takes the best spots that are on the screen. */
const letIn = ({ name, box, water: w }) => {
  w.begun = true; const r = box.getBoundingClientRect(), sees = ([u, v]) => { const y = r.top + w.at(u, v)[1]; return y > 0 && y < innerHeight; };
  for (const p of name === 'walk' ? Object.values(SPOTS).filter(sees) : [w.focus]) w.drop(...p, 20);
  if (pointer) { const [u, v] = w.from(pointer.x - r.left, pointer.y - r.top); if (pointer.x > r.left && pointer.x < r.right && pointer.y > r.top && pointer.y < r.bottom) w.drop(u, v); }
};

/* Paint that has dried is dry on the next page too, for as long as the visitor walks from page to page. */
const dried = new Set(); const remember = () => { for (const { name, water: w } of scenes) if (w.painted || w.steps > 420) dried.add(name); visit.set('stillwater-dried', JSON.stringify([...dried])); };
const recall = () => { try { for (const name of JSON.parse(visit.get('stillwater-dried')) ?? []) dried.add(name); } catch {} };

/* At most four canvases work at once. The nearest scenes get them. */
const MOST = 4, gapOf = (s) => { const r = s.host.getBoundingClientRect(); return Math.max(0, r.top - innerHeight, -r.bottom) / innerHeight; };
let arranging = false, soon = 0, open = false;
const arrange = async () => {
  if (arranging || !open || flooding || document.hidden) return; arranging = true;
  while (open && !flooding) {
    // One that already works is let go only when another is clearly nearer.
    const near = scenes.filter((s) => s.near && !s.water.broken && !s.water.lost).map((s) => [gapOf(s) + (s.water.gl ? 0 : 0.25), s]).sort((a, b) => a[0] - b[0]).slice(0, MOST).map(([, s]) => s), next = near.find((s) => !s.water.gl);
    if (!next) break; const live = scenes.filter((s) => s.water.gl);
    if (live.length >= MOST) { const [far] = live.filter((s) => !near.includes(s)).sort((a, b) => gapOf(b) - gapOf(a)); if (!far) break; for (const a of far.animals) a.hide(); far.water.rest(); }
    await bring(next);
  }
  arranging = false;
};
const arrangeSoon = () => { if (performance.now() - soon > 220) { soon = performance.now(); arrange(); setTimeout(arrange, 260); } };
const bring = async (s) => { const ok = await s.water.wake(); populate(s); return ok; };

/** The animals come from their own file. Without it the river simply has none. */
let kinds; const places = new Map(); const populate = async (s) => {
  if (s.peopled) return; s.peopled = true; const spots = $$('.animal', s.box); if (!spots.length) return;
  try {
    const { animal } = await (kinds ??= import('stillwater/animals'));
    for (const el of spots) { const slug = el.dataset.animal, walk = s.name === 'walk'; const a = animal(slug, el, { water: s.water, base: data.animals, version: data.version, now: seconds, calm: () => quiet, spot: walk ? SPOTS[slug] : null, small: walk }); if (walk) places.set(a, SPOTS[slug]); animals[slug] = a; s.animals.push(a); }
    await Promise.all(s.animals.map((a) => a.ready)); if (quiet) s.animals.forEach((a) => a.sit());
  } catch (e) { console.warn('The animals stay away.', e.message); }
};
/** Whether an animal's place is on the screen. */
const inSight = (s, a) => { const place = places.get(a); if (!place) return s.share > 0.45; const r = s.box.getBoundingClientRect(), [x, y] = s.water.at(...place); return x > 0 && x < r.width && y > 0 && y < r.height && r.top + y > innerHeight * 0.1 && r.top + y < innerHeight * 0.95; };
const invite = (s) => { for (const a of s.animals) if (a.state === 'away' && inSight(s, a)) a.arrive(); };

const steps = Array.from({ length: 21 }, (_, i) => i / 20), byBox = new Map(scenes.map((s) => [s.box, s])), byHost = new Map(scenes.map((s) => [s.host, s]));
const watch = new IntersectionObserver((list) => list.forEach((e) => (byBox.get(e.target).share = e.isIntersecting ? e.intersectionRect.height / Math.min(innerHeight, e.boundingClientRect.height || 1) : 0)), { threshold: steps });
const approach = new IntersectionObserver((list) => { for (const e of list) byHost.get(e.target).near = e.isIntersecting; arrange(); }, { rootMargin: '150% 0px' });
for (const s of scenes) { watch.observe(s.box); approach.observe(s.host); new ResizeObserver(() => { for (const a of s.animals) { a.resize(); if (quiet) a.sit(); } }).observe(s.box); }

let before = performance.now(), born = -Infinity, first = null;
const atEnd = () => scrollY > 40 && scrollY + innerHeight >= root.scrollHeight - 4;
const loop = (now) => {
  requestAnimationFrame(loop); const dt = Math.min(0.05, (now - before) / 1000); before = now; const still = isStill(), t = seconds(), fresh = still && !wasStill; if (fresh) stillAt = now; wasStill = still;
  speed *= Math.exp(-dt * 6); if (flooding) return; // Under a page change nobody sees it.
  for (const s of scenes) {
    const w = s.water; if (!w.gl) continue; const opening = s === first && now - born < 1500; // One wash of light around the sun. The rest waits for a pause.
    if (!w.painted && still && s.share > 0.3 && (fresh || !w.begun)) letIn(s);
    // Never paused here for six seconds, half of it has gone by, or the page ends here: give it a pale wash.
    if (!w.painted && !w.hurried) { const r = s.box.getBoundingClientRect(); w.watched = (w.watched ?? 0) + (s.share > 0.3 && !w.begun ? dt : 0); if (r.height && (w.watched > 6 || r.top + r.height / 2 < 0 || (!w.begun && s.share > 0.3 && atEnd()))) w.hurried = true; }
    if (w.hurried && w.pale < 1 && !w.painted) { w.pale = Math.min(1, w.pale + dt * 0.8); w.dirty = true; }
    const want = opening ? 0.8 : still && s.share > 0.2 ? 0.65 : 0.04; w.flow += (want - w.flow) * Math.min(1, dt * (want > w.flow ? 5 : 3));
    if (s.share > 0) w.frame(dt, t, moving());
  }
  if (still) for (const n of names) if (!n.matches('.is-soaked')) { const r = n.getBoundingClientRect(); if (r.height && r.top < innerHeight * 0.9 && r.bottom > 0) soak(n); }
  if (still && now - stillAt > 1300) for (const s of scenes) if (s.animals.length && s.share > 0 && (s.water.painted || s.water.steps > 420)) invite(s);
};

/* A demo was used: its animal answers. On phones the river has scrolled away by the time words are captured, so it slides back in for the kingfisher's dive. */
let catches = 0; document.addEventListener('stillwater:react', async (e) => {
  const { slug } = e.detail ?? {}, scope = e.target.closest?.('[data-scope]'), a = scenes.find((s) => scope?.contains(s.box) && s.animals.length)?.animals[0] ?? animals[slug]; if (!a || !(a.water.gl || a.water.broken)) return;
  const mine = ++catches, small = slug === 'textcap' && scope && !quiet && innerWidth <= 832;
  if (small) { root.classList.add('is-fishing'); await wait(550); } await a.react(e.detail); if (mine === catches) root.classList.remove('is-fishing');
});

/* Page changes. This page plays the spread. The next one opens covered and draws the paint back to its own drawing. */
const flood = $('.flood') && new Flood($('.flood')), pageOf = (url) => url.origin + url.pathname + url.search; let trip = null;
/** Links that lead to another page of this site. Everything else is left to the browser. */
const leads = (a) => {
  const url = new URL(a.href, location.href); if (url.origin !== location.origin || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.closest('#wpadminbar') || pageOf(url) === pageOf(location)) return false;
  return !/\/(wp-admin|wp-json|wp-content|wp-includes|feed)(\/|$)|\.[a-z\d]{2,5}$/i.test(url.pathname) && !/(^\?|&)(action|feed|preview|rest_route|_wpnonce|replytocom)\b/.test(url.search);
};
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]'); if (!a || !travel.can || !flood?.gl || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !leads(a)) return;
  e.preventDefault(); const r = a.getBoundingClientRect(); depart(a.href, e.detail ? [e.clientX, e.clientY] : [r.left + r.width / 2, r.top + r.height / 2]);
});
const depart = async (url, from) => {
  if (trip) { if (trip.url === url) return; trip.url = url; if (trip.sent) go(trip); return; } // Someone changed their mind.
  const mine = (trip = { url }); mine.limit = setTimeout(() => giveUp(mine), 8000); const wet = !flood.canvas.hidden; flooding = true; sound?.fade(0, 0.7);
  await (wet ? flood.refill() : flood.spread(from)); if (trip !== mine) return; go(mine); flood.sway();
};
const go = (t) => { t.sent = performance.now(); location.assign(t.url); };
/** The next page isn't coming, or takes too long: this one comes back. */
const giveUp = async (t) => { if (trip !== t) return; clearTimeout(t.limit); trip = null; const done = await flood.dry(flood.from); if (done || (!trip && !flood.gl)) settle(); };
window.navigation?.addEventListener('navigateerror', () => { if (trip?.sent && performance.now() - trip.sent > 60) giveUp(trip); }); // Sooner than that, it is the first of two clicks making room for the second.
travel.note = () => { remember(); return { covered: !!trip?.sent, from: flood?.from, t: flood?.t }; };

/** The paint is gone and the page belongs to the visitor. */
const settle = () => { flooding = false; stir(); for (const s of scenes) if (s.share > 0.2 && s.water.gl) { if (!s.water.painted && !s.water.begun) letIn(s); Promise.all(s.animals.map((a) => a.ready)).then(() => !flooding && invite(s)); } arrange(); if (listening) sound?.fade(0.8); else resume(); };
/** Paint becomes the drawing, so the drawing isn't bare when the paint draws back. */
const tint = () => { recall(); for (const { name, water: w } of scenes.filter((s) => gapOf(s) <= 0)) { if (dried.has(name)) w.finish(); else if (!w.painted) { w.pale = 1; w.hurried = true; } w.draw(seconds()); } };
let landing = null; const land = async ({ from, t, covered, back, transition }) => {
  const mine = (landing = {}), over = () => trip || landing !== mine; flooding = true; trip = null; stir(); flood.cover({ from: from ?? [0, 0], to: travel.to, t: t ?? 0 });
  if (covered || !transition) transition?.skipTransition(); else { root.dataset.travel = 'back'; transition.finished.finally(() => delete root.dataset.travel); } // Without a spread, the page melts into the paint first.
  if (covered) flood.sway(); await nextFrame(); const here = scenes.filter((s) => gapOf(s) <= 0);
  await Promise.race([Promise.all(here.map((s) => s.water.gl || s.water.broken || bring(s))), wait(500)]);
  if (over()) return; tint(); await nextFrame(); await nextFrame(); if (over()) return; const done = await flood.dry(travel.to, back ? 650 : 1150); if (done || (!over() && !flood.gl)) settle();
};
const readyToTravel = async () => { if (!flood || !travel.can) return; await flood.prepare(); if (!flood.gl) return; travel.land = land; if (travel.arrival) { const a = travel.arrival; travel.arrival = null; a.transition.finished.catch(() => {}); return land(a); } };

/* Sound, only when asked for. */
let sound = null, listening = false, unheard = null; const listen = $('[data-listen]');
const label = () => { if (!listen) return; $('span', listen).textContent = listening ? 'Stop listening' : 'Listen'; listen.classList.toggle('is-on', listening); };
const play = async (ctx) => { if (!sound) { const { Sound } = await import('stillwater/sound'); sound ??= new Sound(ctx); } await sound.start(); if (unheard) sound.hush(true); if (document.hidden) sound.nap(); else tune(); };
const tune = () => { if (data.guitar && sound && listening) sound.guitar(data.guitar, !!strings?.here); };
listen?.addEventListener('click', () => { listening = !listening; visit.set('stillwater-listen', listening ? '1' : ''); if (listening) play(sound?.ctx ?? new AudioContext()).then(label, () => { listening = false; label(); }); else { sound?.stop(); label(); } });
document.addEventListener('visibilitychange', () => { if (!listening || !sound) return; if (document.hidden) sound.nap(); else sound.start().then(tune); });
document.addEventListener('stillwater:hush', () => { unheard = true; sound?.hush(true); }); document.addEventListener('stillwater:speak', () => { unheard = null; sound?.hush(false); });
/** The sound goes on from the page before, where the browser allows that. Otherwise the button shows that it is off. */
let resuming = null; const resume = () => (resuming ??= goOn().finally(() => (resuming = null)));
const goOn = async () => { if (!listen || listening || visit.get('stillwater-listen') !== '1') return; const ctx = sound?.ctx ?? new AudioContext(); if (ctx.state !== 'running') await Promise.race([ctx.resume(), wait(400)]); if (listening) return; if (ctx.state !== 'running') { if (!sound) ctx.close(); return; } listening = true; await play(ctx); label(); };
const strings = data.guitar && $('section.guitar'); if (strings) new IntersectionObserver(([e]) => { strings.here = e.intersectionRatio > 0.35; tune(); }, { threshold: steps }).observe(strings);

// Pages the browser keeps come back without paint, sound or a trip that never ended.
addEventListener('pagehide', () => { clearTimeout(trip?.limit); trip = landing = null; flood?.hide(); flooding = false; for (const a of allAnimals()) if (!quiet) a.hide(); if (sound && listening) { listening = false; sound.nap(); label(); } });
addEventListener('pageshow', (e) => { if (!e.persisted) return; stir(); for (const { water: w } of scenes) if (w.lost || w.gl?.isContextLost()) { w.gl = null; w.lost = false; w.finish(); w.still(); } if (flood && !flood.gl) { travel.land = null; readyToTravel(); } arrange(); if (!flooding) resume(); });

const awake = document.prerendering ? new Promise((r) => document.addEventListener('prerenderingchange', r, { once: true })) : Promise.resolve();
const start = async () => {
  // The scene this address leads to comes first. A page that is made ahead of time gets only that one.
  let goal = null; try { goal = location.hash && $(`#${CSS.escape(decodeURIComponent(location.hash.slice(1)))}`); } catch {}
  const holds = goal && (scenes.find((s) => goal.contains(s.box)) ?? scenes.find((s) => s.host.contains(goal))), lead = holds || [...scenes].sort((a, b) => gapOf(a) - gapOf(b))[0], ahead = document.prerendering || travel.coming; let change;
  if (ahead) { rush(); recall(); if (dried.has(lead?.name)) lead.water.finish(); change = readyToTravel(); if (document.prerendering) await change; }
  if (lead) await bring(lead); if (holdButton && !quiet && software()) holdButton.hidden = true; // Nothing moves that could be held.
  await awake; await nextFrame(); await change; if (travel.over && !landing) { flooding = true; tint(); await travel.over.catch(() => {}); if (!trip) settle(); }
  first = lead; if (!travel.arrived && lead?.name === 'hero' && lead.water.gl && !lead.water.painted && !quiet && gapOf(lead) <= 0) { born = performance.now(); lead.water.begun = true; lead.water.drop(...lead.water.focus, 26); }
  before = performance.now(); requestAnimationFrame(loop); open = true; await arrange(); if (!flooding) resume(); await populateAll();
  if (!ahead) (window.requestIdleCallback ?? setTimeout)(() => readyToTravel());
};
const populateAll = () => Promise.all(allAnimals().map((a) => a.ready));
const ready = start().catch((e) => { root.classList.remove('has-scripts'); console.warn('The river stays still.', e.message); });
window.stillwater = { ready, waters, animals, isStill, get flooding() { return flooding; }, get sound() { return sound; } };
