// Fayllarni yuklash: kirish uchun faqat keragi (yengil atlas, bitta qahramon), qolgani doʻkon ochilgach fonda keladi
import * as THREE from '../vendor/three.module.min.js';
import { setAtlas, fit } from './geo.js';
import { P } from './catalog.js';
import { initPeople, addPerson, addClips } from './people.js';
const base = new URL('../assets/', import.meta.url), PRE = window.PRE || {}, get = async (f, o) => { let r = PRE[f] && await PRE[f].catch(() => null); delete PRE[f]; if (!r) r = await fetch(new URL(f, base), o); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
let lite = false; // telefon uchun yengil fayllar
const tex = (a = 2) => { const t = new THREE.Texture; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = a; return t; };
const fill = async (t, blob) => { const i = new Image, u = URL.createObjectURL(blob); i.src = u; await i.decode(); URL.revokeObjectURL(u); t.image = i; t.needsUpdate = true; return t; }; // dekodlash asosiy oqimdan tashqarida
export async function load(renderer, small, hero, onp) {
  lite = small; const total = 8; let done = 0, part = 0; const show = () => onp((done + part * 3) / (total + 3)), tick = x => { done++; show(); return x; }, J = f => get(f).then(r => r.json()).then(tick);
  const grab = async f => { // eng katta fayl: progress bayt boʻyicha yuradi
    const r = await get(f), n = +r.headers.get('content-length'), out = []; let got = 0; if (!r.body || !n) { const b = await r.blob(); part = 1; show(); return b; }
    for (const rd = r.body.getReader(); ;) { const { done: d, value } = await rd.read(); if (d) break; out.push(value); got += value.length; part = Math.min(1, got / n); show(); } part = 1; show(); return new Blob(out, { type: 'image/webp' }); };
  const atlas = tex(small ? 4 : 8), signs = tex(4), ready = Promise.all([grab(small ? 'atlas-xs.webp' : 'atlas-s.webp').then(b => fill(atlas, b)).then(tick), get(small ? 'signs-s.webp' : 'signs.webp').then(r => r.blob()).then(b => fill(signs, b)).then(tick)]); ready.catch(() => {});
  const core = J('people/core.json').then(initPeople), me = person(hero); me.catch(() => {}); const [at, sg] = await Promise.all([J('atlas.json'), J('signs.json'), core]); setAtlas(at); fit(P); // rasmlar kelguncha bino yigʻilaveradi
  await me.then(tick); return { tex: { atlas, signs, people: { [hero]: await me } }, SG: sg, ready, next: small ? 'atlas-s.webp' : renderer.capabilities.maxTextureSize < at.H || navigator.connection?.saveData ? null : 'atlas.webp' };
}
const men = new Map;
export function person(n) { // odam: tana va surat, birinchi kerak boʻlganda yuklanadi
  let p = men.get(n); if (p) return p; p = (async () => { const j = await (await get(`people/${n}.json`)).json(), t = tex(2); addPerson(n, j); return fill(t, await (await get(lite && j.texS || j.tex)).blob()); })(); men.set(n, p); p.catch(() => men.delete(n)); return p;
}
export const clips = () => get('people/extra.json').then(r => r.json()).then(addClips);
// tiniqroq atlas: yuklash va dekodlash asosiy oqimdan tashqarida, eski rasm tayyor boʻlguncha turadi
export async function upgrade(view, atlas, photos, file) {
  const b = await (await get(file, { priority: 'low' })).blob(), im = await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none' }).catch(() => null); let t = null; if (!im) t = await fill(new THREE.Texture, b);
  await new Promise(q => window.requestIdleCallback ? requestIdleCallback(q, { timeout: 1500 }) : setTimeout(q, 200)); atlas.dispose(); atlas.image = im || t.image; atlas.flipY = !im; atlas.needsUpdate = true; view.r.initTexture(atlas); await photos.load();
}
