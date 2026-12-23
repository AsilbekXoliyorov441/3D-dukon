// Ishga tushirish, boshqaruv va asosiy sikl
import * as THREE from '../vendor/three.module.min.js';
import { View, Q } from './render.js';
import { Game, HEROES, chunks, clamp } from './game.js';
import { Shop, store, svg } from './shop.js';
import { Sound } from './audio.js';
import { load, upgrade } from './load.js';
import { Photos } from './photo.js';
import { minimap, Plan } from './plan.js';
import { S, DOOR } from './store.js';
import { mob } from './touch.js';
import { extras } from './extras.js';
const $ = s => document.querySelector(s), start = $('#start'), touch = matchMedia('(pointer:coarse)').matches, LD = window.LD;
const prog = k => LD.set(k), wait = () => new Promise(r => setTimeout(r));
const fail = t => LD.fail(t);
async function boot() {
  let view; try { view = new View($('#c')); } catch (e) { return fail('Bu brauzerda 3D (WebGL2) yoqilmagan. Chrome, Edge, Safari yoki Firefoxning yangi versiyasida ochib koʻring.'); }
  const small = touch && Math.min(screen.width, screen.height) < 900, gi = (() => { try { const g = view.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { return ''; } })();
  if (small) { Q[1].dpr = 2; Q[1].min = .6; Q[0].dpr = 1.5; Q[0].min = .6; } // telefon ekrani zich: matn aniq chiqsin, og'ir kelsa govern() o'zi kamaytiradi
  view.level = 1; if (/swiftshader|llvmpipe|software|basic render/i.test(gi)) view.level = 0; view.resize();
  const { tex, SG, hd } = await load(view.r, small, k => prog(.1 + k * .4)); const sound = new Sound; sound.on = store.get('snd', true); const game = new Game(view);
  await game.build(tex, SG, async k => { prog(.5 + k * .36); await wait(); }); view.onLevel = (l, q) => { $('#perf').dataset.l = l; };
  const saved = store.get('hero', null); if (saved && HEROES.some(h => h[0] === saved)) game.setHero(saved);
  const shop = new Shop(game, view, sound); game.cartList = shop.arr(); game.fillCart(); const photos = new Photos(view, tex.atlas, shop);
  // ---- videokartani o'lchash: birinchi kadrdan ravon bo'lishi uchun sifatni oldindan tanlaymiz ----
  view.setLevel(view.level); for (const t of [tex.atlas, tex.signs, ...Object.values(tex.people)]) view.r.initTexture(t); prog(.9); await photos.load(); prog(.94); await wait();
  const px = new Uint8Array(4), gl = view.r.getContext(), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), bench = n => { sync(); const t = performance.now(); for (let i = 0; i < n; i++) view.draw(); sync(); return (performance.now() - t) / n; };
  { game.mode = 'walk'; const P = { x: game.p.x, z: game.p.z }; const BX = -11.55, BZ = 7.6; game.warm(P.x, P.z, 9); game.warm(BX, BZ, 8); const R = chunks.filter(c => c.mn); game.update(.016); for (const c of R) { c.mn.visible = true; c.mn.frustumCulled = false; } view.r.setScissorTest(false); view.draw(); sync(); for (const c of R) { c.mn.visible = false; c.isNear = false; c.mn.frustumCulled = true; } for (const c of chunks) c.mf.layers.enable(0); // yaqin geometriya videokartaga oldindan yuklanadi
    game.p.x = BX; game.p.z = BZ; game.p.yaw = game.c.yaw = Math.PI; game.c.tx = BX; game.c.tz = BZ; game.update(.016); await wait(); bench(2); let ms = bench(4); const pick = store.get('q', 'a');
    if (view.level === 1) { if (ms > 26) { view.setLevel(0); view.scale = .8; } else if (ms > 13) view.scale = .85; else if (ms < 9 && !small) { view.setLevel(2); await wait(); bench(2); ms = bench(4); if (ms > 13) view.setLevel(1); } } if (pick !== 'a') { view.auto = false; view.setLevel(+pick); } view._w = 0; view.resize(); game.p.x = P.x; game.p.z = P.z; game.p.yaw = Math.PI; game.c.yaw = Math.PI; view.maxLevel = view.level; view.bench = ms; }
  // boshlang'ich ekran: qahramon kameraga qarab turadi
  const menu = () => { game.mode = 'menu'; game.p.x = 13.7; game.p.z = 7.6; game.p.yaw = .02; game.cartHeld = true; }; menu(); const hb = $('#heroes'); HEROES.forEach(([n, t], i) => { const b = document.createElement('button'), s = document.createElement('span'); s.style.backgroundPosition = `${i * 100 / 3}% 0`; b.append(s, t); b.onclick = () => { game.setHero(n); store.set('hero', n); hb.querySelectorAll('button').forEach(e => e.setAttribute('aria-pressed', e === b)); }; b.setAttribute('aria-pressed', n === game.heroName); hb.append(b); });
  const D = { game, view, shop, sound, manual: false }; window.RASTA = D; controls(D); const mapDraw = minimap(D); D.plan = new Plan(game, shop); extras(D);
  D.ms = (performance.now() / 1000).toFixed(1).replace('.', ','); start.className = 'ready'; LD.open(); view.resize(); $('#enter').onclick = () => { sound.start(); sound.ui(); start.classList.add('go'); setTimeout(() => start.hidden = true, 420); document.body.classList.add('play'); game.p.x = DOOR.x; game.p.z = DOOR.z - 3.8; game.p.yaw = Math.PI; const c = game.c; c.yaw = Math.PI; c.tx = DOOR.x; c.tz = DOOR.z - 3.8; if (mob.matches) { c.dist = 3.7; c.pitch = .25; } c.d = c.dist; game.mode = 'walk'; view.cam.fov = 58; view.cam.updateProjectionMatrix(); try { window.focus(); } catch (e) {} setTimeout(() => $('#hint').classList.add('off'), 26000); };
  game.on.step = v => sound.step(v); game.on.beepFar = (x, z) => { const d = Math.hypot(x - game.p.x, z - game.p.z); if (d < 14) sound.beepFar(1 - d / 14); };
  let last = performance.now(), n = 0, ui = 0; const small2 = $('#perf'); D.step = dt => { game.update(dt); shop.tick(dt); view.draw(); };
  const loop = t => { requestAnimationFrame(loop); const ms = t - last; last = t; if (D.manual || document.hidden || shop.paused) return; const dt = Math.min(.05, ms / 1000); if (dt <= 0) return; game.update(dt); shop.tick(dt); shop.tipTick(); shop.bubTick(dt); view.draw(); if (game.mode !== 'menu') view.govern(ms); if (++n % 6 === 0) { sound.cart(game.p.real || 0); act(D); if (n % 12 === 0) { mapDraw(); shop.nearTick(); } if (n % 30 === 0 && !$('#set').hidden) small2.textContent = `Yuklandi: ${D.ms} s. `+`${Math.round(1000 / view.ft)} kadr/s, ${Q[view.level].name.toLowerCase()} sifat, ${view.r.info.render.calls} chizish chaqiruvi, ${Math.round(view.r.info.render.triangles / 1000)} ming uchburchak`; } };
  if (hd) upgrade(view, tex.atlas, photos).then(() => { D.hd = true; }).catch(e => console.warn('Toʻliq rasm yuklanmadi, yengili qoladi:', e.message));
  requestAnimationFrame(loop); setTimeout(() => { // past sifat shaderlarini fonda tayyorlab qo'yamiz, almashganda qotmasin
    if (view.level > 0) { const m = [], s = new THREE.Scene; s.add(view.hemi.clone(), view.sun.clone(), view.sun2.clone()); for (const k of ['A', 'floor']) { const u = view.mats[k].users[0]; const o = new THREE.Mesh(u.geometry, view.mats[k].lo); s.add(o); } const h = game.hero.mesh, sk = new THREE.SkinnedMesh(h.geometry, view.mats['p_' + game.heroName].lo); sk.bind(h.skeleton, h.bindMatrix); s.add(sk); view.r.compileAsync && view.r.compileAsync(s, view.cam).catch(() => {}); } }, 3000);
  if (window.claude && claude.use) claude.use('downloads').then(d => { shop.dl = d; if (!d) $('#save').hidden = true; }).catch(() => {});
}
function act(D) { // kassa yonidagi taklif
  const { game, shop } = D, b = $('#act'); let l = null; if (game.mode === 'walk' && !game.inspect && shop.items.size && !game.route) l = shop.nearTill(); D.till = l; const sc = !l && game.mode === 'walk' && !game.inspect && !game.route && D.scale.near(); D.weigh = sc; b.hidden = !l && !sc; if (sc && b.dataset.k !== 'sc') { b.dataset.k = 'sc'; b.innerHTML = 'Tarozida tortish <kbd>E</kbd>'; } if (l && b.dataset.k !== '' + l[1]) { b.dataset.k = '' + l[1]; b.innerHTML = (l[1] ? 'Oʻzim skanerlayman' : 'Kassaga qoʻyish') + ' <kbd>E</kbd>'; }
}
function controls(D) {
  const { game, view, shop, sound } = D, cv = $('#c'), K = game.keys, setK = (c, v) => { game.keys[c] = v; };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') { if (e.code === 'Escape') shop.close(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (!document.body.classList.contains('play')) return;
    if (/^Arrow|^Space$/.test(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (e.repeat) return; const c = e.code;
    if (!$('#ph').hidden) { if (c === 'Escape') $('#phNo').click(); return; }
    if (shop.T) { if (c === 'Space' && shop.T.self) { e.preventDefault(); shop.manual(); } if (c === 'Escape') shop.cancelTill(); return; }
    if (game.inspect) { if (c === 'Escape') shop.closeCard(); if (c === 'KeyE' || (c === 'Enter' && e.target.tagName !== 'BUTTON')) $('#pcAdd').click(); return; }
    if (c === 'Escape') { shop.close(); $('#set').hidden = true; return; } if (c === 'KeyF') { e.preventDefault(); shop.open('#cat'); return; } if (c === 'KeyC' || c === 'Tab' && !shop.isOpen) { if (c === 'KeyC') shop.open('#cart'); else return; }
    if (c === 'KeyM') return D.plan.toggle(); if (shop.isOpen) return; if (c === 'KeyV') toggle(); if (c === 'KeyE') { if (D.till) return shop.startTill(...D.till); if (D.weigh) return D.scale.open(); const s = game.aim(); if (s) { shop.add(s.p, s.p.kg ? .5 : 1, s); shop.toast(`${s.p.name} savatga solindi`); } else shop.toast('Yaqinroq keling: rasta uzoqda'); } setK(c, true); shop.dropBusy();
  });
  addEventListener('keyup', e => setK(e.code, false)); addEventListener('blur', () => { game.keys = {}; });
  const toggle = () => { game.c.fp = !game.c.fp; if (!game.c.fp) game.c.pitch = .2; else game.c.pitch = .1; game.c.d = .8; sound.ui(); shop.toast(game.c.fp ? 'Oʻz koʻzingiz bilan' : 'Orqadan koʻrinish'); }; $('#bView').onclick = toggle; $('#act').onclick = () => D.till ? shop.startTill(...D.till) : D.weigh && D.scale.open();
  const snd = () => { $('#bSnd').innerHTML = svg(sound.on ? 'snd' : 'mute'); $('#sndRow span').textContent = sound.on ? 'yoqilgan' : 'oʻchirilgan'; }; snd(); $('#sndRow').onclick = $('#bSnd').onclick = () => { sound.set(!sound.on); store.set('snd', sound.on); snd(); };
  $('#bSet').onclick = () => { const s = $('#set'); s.hidden = !s.hidden; $('#bSet').setAttribute('aria-expanded', !s.hidden); }; const qb = [...document.querySelectorAll('#qual button')], qs = () => { const v = view.auto ? 'a' : String(view.level); qb.forEach(b => b.setAttribute('aria-pressed', b.dataset.q === v)); }; qs(); qb.forEach(b => b.onclick = () => { const q = b.dataset.q; store.set('q', q); view.auto = q === 'a'; view.scale = 1; view._w = 0; if (q !== 'a') view.setLevel(+q); else view.setLevel(view.maxLevel); qs(); });
  // sichqoncha / barmoq
  const ptrs = new Map; let moved = 0, downT = 0, pinch = 0; const rel = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) { moved = 0; downT = performance.now(); game.c.vx = game.c.vy = 0; } $('#set').hidden = true; if (shop.isOpen) { shop.close(); moved = 99; } });
  cv.addEventListener('pointermove', e => {
    const [nx, ny] = rel(e); if (e.pointerType === 'mouse') game.ptr = { x: nx, y: ny }; const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) game.c.dist = clamp(game.c.dist * (pinch / d), 1.6, 5); pinch = d; moved = 99; return; } moved += Math.abs(dx) + Math.abs(dy); if (moved < 5) return; game.dragging = true; cv.style.cursor = 'grabbing'; if (game.inspect) { game.inspect.drag = true; game.inspect.vr = (game.inspect.vr || 0) + dx * .011; return; } if (game.mode !== 'walk') return; const k = e.pointerType === 'mouse' ? .0042 : .0062, c = game.c; c.yaw -= dx * k; c.pitch = clamp(c.pitch + dy * k * .7, c.fp ? -.9 : -.12, c.fp ? 1.0 : .95); c.idle = 0;
    if (e.pointerType !== 'mouse') { const h = Math.max(4, e.timeStamp - (p[2] || e.timeStamp - 16)); p[2] = e.timeStamp; c.vx = (c.vx || 0) * .5 - dx * k / h * 500; c.vy = (c.vy || 0) * .5 + dy * k * .7 / h * 500; }
  });
  const up = e => { const lp = ptrs.get(e.pointerId); if (!ptrs.delete(e.pointerId)) return; if (!lp[2] || e.timeStamp - lp[2] > 70) game.c.vx = game.c.vy = 0; pinch = 0; game.dragging = false; cv.style.cursor = ''; if (game.inspect) { game.inspect.drag = false; if (moved < 6) shop.closeCard(); return; } if (moved < 7 && performance.now() - downT < 450 && e.type === 'pointerup') tap(...rel(e)); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { game.ptr = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); if (game.mode === 'walk' && !game.inspect) { const c = game.c; c.dist = clamp(c.dist + Math.sign(e.deltaY) * .3, 1.5, 5); if (c.fp && e.deltaY > 0) toggle(); } }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
  const tap = (x, y) => {
    if (game.mode !== 'walk') return; const { slot, ray } = game.pickAt(x, y), fy = ray.direction.y < -.02 ? -ray.origin.y / ray.direction.y : 1e9, who = game.personAt(ray.origin, ray.direction, Math.min(9, slot ? slot.hitT : 9)); if (who) return shop.say(who); shop.dropBusy(); if (D.scale.hit(ray) < Math.min(14, slot ? slot.hitT : 14)) return D.scale.near() ? D.scale.open() : D.scale.go();
    if (slot && slot.hitT < fy + .3) { if (game.slotDist(slot) < 2.4) return shop.openCard(slot); const c = slot.chunk, x = (slot.min[0] + slot.max[0]) / 2, z = (slot.min[2] + slot.max[2]) / 2; let l = { x: x + c.sn * (c.front * .3 + .95), z: z + c.cs * (c.front * .3 + .95), nx: c.sn, nz: c.cs }; if (c.cat === 'meva') { const f = z > c.z ? 1 : -1; l = { x, z: c.z + f * 1.55, nx: 0, nz: f }; } game.guide = null; game.goTo(l.x, l.z, { face: Math.atan2(-l.nx, -l.nz), end: () => setTimeout(() => { if (game.mode === 'walk' && !game.inspect && !shop.isOpen && slot.left && game.slotDist(slot) < 2.6) shop.openCard(slot); }, 350) }); return; }
    if (fy < 26) { const X = ray.origin.x + ray.direction.x * fy, Z = ray.origin.z + ray.direction.z * fy; if (Math.abs(X) < S.X - .4 && Math.abs(Z) < S.Z - .5) { game.guide = null; game.goTo(X, Z); } }
  };
  // joystik
  const j = $('#joy'), kn = j.firstElementChild; let id = null; const mv = e => { const r = j.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } kn.style.transform = `translate(${x * 38}px,${y * 38}px)`; game.stick.x = x; game.stick.y = -y; }; j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); mv(e); shop.dropBusy(); }); j.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); const je = () => { id = null; kn.style.transform = ''; game.stick.x = game.stick.y = 0; }; j.addEventListener('pointerup', je); j.addEventListener('pointercancel', je);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); shop.toast('Videokarta uzildi, sahifa qayta ochilyapti'); setTimeout(() => location.reload(), 1200); });
  addEventListener('resize', () => { view.resize(); if (shop.paused) view.draw(); if (game.inspect) shop.cardTop(); if (shop.off) shop.offset(true); }); document.addEventListener('visibilitychange', () => { game.keys = {}; if (sound.c) document.hidden ? sound.c.suspend() : sound.c.resume(); });
}
boot().catch(e => { console.error(e); fail('Doʻkon yuklanmadi. Internetni tekshirib, sahifani yangilang.'); });
