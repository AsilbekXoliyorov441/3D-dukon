// Fayllarni yuklash (progress bilan)
import * as THREE from '../vendor/three.module.min.js';
import { setAtlas, fit } from './geo.js';
import { P } from './catalog.js';
import { initPeople } from './people.js';
export async function load(renderer, small, onp) {
  let done = 0; const total = 6 + 14, tick = () => onp(++done / total), base = new URL('../assets/', import.meta.url), J = async f => { const r = await fetch(new URL(f, base)); if (!r.ok) throw new Error(f); const j = await r.json(); tick(); return j; };
  const img = async (f, max, flip = true) => { // dekodlash asosiy oqimdan tashqarida, birinchi kadr qotmasin
    const i = new Image; i.src = new URL(f, base); await i.decode(); let s = i; if (max && i.width > max) { const c = document.createElement('canvas'); c.width = max; c.height = Math.round(i.height * max / i.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); s = c; }
    const t = new THREE.Texture(s); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; tick(); return t; };
  const [at, sg, pj] = await Promise.all([J('atlas.json'), J('signs.json'), J('people.json')]); setAtlas(at); fit(P); initPeople(pj); const lite = small || renderer.capabilities.maxTextureSize < at.H; // telefon uchun yarim oʻlchamli atlas
  const names = Object.keys(pj.people), [atlas, signs, ...pt] = await Promise.all([img(lite ? 'atlas-s.webp' : 'atlas.webp'), img('signs.webp', small ? 1024 : 0), ...names.map(n => img(pj.people[n].tex, small ? 768 : 0))]);
  atlas.anisotropy = small ? 4 : 8; signs.anisotropy = 4; const people = {}; names.forEach((n, i) => { people[n] = pt[i]; pt[i].anisotropy = 2; }); tick();
  return { tex: { atlas, signs, people }, SG: sg };
}
