// Qadoqqa foydalanuvchining oʻz suratini qoʻyish. Surat faqat shu brauzerda (IndexedDB) saqlanadi, hech qayerga yuborilmaydi.
import { P, BY } from './catalog.js';
import { AT } from './geo.js';
const $ = s => document.querySelector(s);
const db = () => new Promise((ok, no) => { const r = indexedDB.open('rasta', 1); r.onupgradeneeded = () => r.result.createObjectStore('surat'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (m, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('surat', m), q = f(t.objectStore('surat')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
export class Photos {
  constructor(view, atlas, shop) {
    this.v = view; this.t = atlas; this.shop = shop; shop.photos = shop.g.photos = this; this.url = new Map; this.p = null; this.im = null;
    $('#phIn').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) this.edit(f); };
    $('#pcPh').onclick = () => { const q = shop.g.inspect; if (!q) return; this.p = q.s.p; $('#phIn').click(); };
    $('#pcPx').onclick = () => { const q = shop.g.inspect; if (q) this.remove(q.s.p); };
    $('#phNo').onclick = () => this.close(); $('#phOk').onclick = () => this.save(); $('#phZ').oninput = () => { this.z = +$('#phZ').value; this.draw(); };
    const c = $('#phC'); let a = null; c.onpointerdown = e => { a = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!a) return; const k = c.width / c.getBoundingClientRect().width; this.x += (e.clientX - a[0]) * k; this.y += (e.clientY - a[1]) * k; a = [e.clientX, e.clientY]; this.draw(); }; c.onpointerup = c.onpointercancel = () => { a = null; };
  }
  async load() { // saqlangan suratlarni qadoqlarga qaytarish
    let k = [], b = []; try { k = await tx('readonly', s => s.getAllKeys()); b = await tx('readonly', s => s.getAll()); } catch (e) { return; }
    let n = 0; for (let i = 0; i < k.length; i++) if (BY[k[i]] && AT.f[k[i]]) try { const m = await createImageBitmap(b[i]); this.put(BY[k[i]], m, false); this.url.set(k[i], URL.createObjectURL(b[i])); n++; } catch (e) {} if (n) { this.mips(); this.shop.rows.clear(); this.shop.sync(); this.shop.renderCat(); }
  }
  region(id) { const [x, y, w, h] = AT.f[id], k = this.t.image.width / AT.W; const X = Math.round((x - 3) * k), Y = Math.round((y - 3) * k); return [X, Y, Math.round((x + w + 3) * k) - X, Math.round((y + h + 3) * k) - Y]; }
  bind() { const r = this.v.r, gl = r.getContext(), g = r.properties.get(this.t).__webglTexture; r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_2D, g); return gl; }
  put(p, img, mip = true) { // atlasning shu qadoqqa tegishli boʻlagini almashtirish
    const [X, Y, w, h] = this.region(p.id), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (img) x.drawImage(img, 0, 0, w, h); else if (this.t.flipY) x.drawImage(this.t.image, X, Y, w, h, 0, 0, w, h); else { x.translate(0, h); x.scale(1, -1); x.drawImage(this.t.image, X, this.t.image.height - Y - h, w, h, 0, 0, w, h); } // toʻliq atlas agʻdarilgan holda saqlanadi
    const gl = this.bind(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, X, this.t.image.height - Y - h, gl.RGBA, gl.UNSIGNED_BYTE, c); if (mip) this.mips();
  }
  mips() { const gl = this.bind(); gl.generateMipmap(gl.TEXTURE_2D); }
  async edit(f) {
    let m; try { m = await createImageBitmap(f); } catch (e) { return this.shop.toast('Bu faylni ochib boʻlmadi. JPG yoki PNG surat tanlang.'); }
    const p = this.p, [, , w, h] = AT.f[p.id], c = $('#phC'), k = 720 / Math.max(w, h); c.width = Math.round(w * k); c.height = Math.round(h * k); this.im = m; this.x = this.y = 0; this.z = 1; $('#phZ').value = 1; $('#phT').textContent = p.name; this.draw(); $('#ph').hidden = false; $('#phOk').focus();
  }
  draw() {
    const c = $('#phC'), x = c.getContext('2d'), m = this.im, s = Math.max(c.width / m.width, c.height / m.height) * this.z, w = m.width * s, h = m.height * s, mx = Math.abs(w - c.width) / 2, my = Math.abs(h - c.height) / 2;
    this.x = Math.max(-mx, Math.min(mx, this.x)); this.y = Math.max(-my, Math.min(my, this.y)); x.fillStyle = this.p.c1; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(m, (c.width - w) / 2 + this.x, (c.height - h) / 2 + this.y, w, h);
  }
  async save() {
    const p = this.p, c = $('#phC'); this.put(p, c); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)); const o = this.url.get(p.id); if (o) URL.revokeObjectURL(o); this.url.set(p.id, URL.createObjectURL(b)); this.close(); this.refresh();
    try { await tx('readwrite', s => s.put(b, p.id)); this.shop.toast('Surat rastadagi hamma qadoqqa qoʻyildi'); } catch (e) { this.shop.toast('Surat qoʻyildi, lekin brauzer saqlashga ruxsat bermadi'); }
  }
  async remove(p) { this.put(p, null); const o = this.url.get(p.id); if (o) URL.revokeObjectURL(o); this.url.delete(p.id); this.refresh(); try { await tx('readwrite', s => s.delete(p.id)); } catch (e) {} this.shop.toast('Surat olib tashlandi'); }
  refresh() { this.shop.rows.clear(); this.shop.sync(); this.shop.renderCat(); this.shop.nearKey = null; const q = this.shop.g.inspect; if (q) { this.shop.g.show(q.s.p); this.shop.cardInfo(q.s.p); } }
  close() { $('#ph').hidden = true; if (this.im && this.im.close) this.im.close(); this.im = null; }
}
