// Fayllarni yuklash (progress bilan)
import * as THREE from '../vendor/three.module.min.js';
import { setAtlas, fit } from './geo.js';
import { P } from './catalog.js';
import { initPeople } from './people.js';
export async function load(renderer, small, onp) {
  let done = 0, part = 0; const total = 6 + 14 + 12, show = () => onp((done + part * 12) / total), tick = () => { done++; show(); }, base = new URL('../assets/', import.meta.url), J = async f => { const r = await fetch(new URL(f, base)); if (!r.ok) throw new Error(f); const j = await r.json(); tick(); return j; };
  const grab = async f => { // eng katta fayl: progress bayt bo'yicha yuradi
    const r = await fetch(new URL(f, base)); if (!r.ok) throw new Error(f); const n = +r.headers.get('content-length'), out = []; let got = 0; if (!r.body || !n) { const b = await r.blob(); part = 1; show(); return URL.createObjectURL(b); }
    for (const rd = r.body.getReader(); ;) { const { done: d, value } = await rd.read(); if (d) break; out.push(value); got += value.length; part = Math.min(1, got / n); show(); } part = 1; show(); return URL.createObjectURL(new Blob(out, { type: 'image/webp' })); };
  const img = async (f, max, flip = true) => { // dekodlash asosiy oqimdan tashqarida, birinchi kadr qotmasin
    const big = f.startsWith('atlas'), i = new Image, u = big ? await (early || grab(f)) : new URL(f, base); i.src = u; await i.decode(); if (big) URL.revokeObjectURL(u); let s = i; if (max && i.width > max) { const c = document.createElement('canvas'); c.width = max; c.height = Math.round(i.height * max / i.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); s = c; }
    const t = new THREE.Texture(s); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; tick(); return t; };
  const early = grab('atlas-s.webp'); early.catch(() => {}); // hamma qurilma yengil atlas bilan ochiladi, kompyuterda toʻliqi keyin fonda almashadi: upgrade()
  const [at, sg, pj] = await Promise.all([J('atlas.json'), J('signs.json'), J('people.json')]); setAtlas(at); fit(P); initPeople(pj); const lite = small || renderer.capabilities.maxTextureSize < at.H; // telefon uchun yarim oʻlchamli atlas
  const names = Object.keys(pj.people), [atlas, signs, ...pt] = await Promise.all([img('atlas-s.webp'), img('signs.webp', small ? 1024 : 0), ...names.map(n => img(pj.people[n].tex, small ? 768 : 0))]);
  atlas.anisotropy = small ? 4 : 8; signs.anisotropy = 4; const people = {}; names.forEach((n, i) => { people[n] = pt[i]; pt[i].anisotropy = 2; }); tick();
  return { tex: { atlas, signs, people }, SG: sg, hd: !lite && !navigator.connection?.saveData };
}
// toʻliq oʻlchamli atlas: yuklash va dekodlash asosiy oqimdan tashqarida, eski rasm tayyor boʻlguncha turadi
export async function upgrade(view, atlas, photos) {
  const r = await fetch(new URL('../assets/atlas.webp', import.meta.url), { priority: 'low' }); if (!r.ok) throw new Error('atlas.webp ' + r.status); const b = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' });
  await new Promise(q => (window.requestIdleCallback || setTimeout)(q, { timeout: 1500 })); atlas.dispose(); atlas.image = b; atlas.flipY = false; atlas.needsUpdate = true; view.r.initTexture(atlas); await photos.load();
}
