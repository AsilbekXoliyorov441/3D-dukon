// Telefon va kompyuterga ilova qilib o'rnatish, internetsiz ochilish
import { el } from './shop.js';
const mine = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
export function app(D) {
  const b = document.querySelector('#inst'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1; let ev = null; const S = D.shop;
  if (!mine) { const take = e => { ev = e; b.hidden = false; }; if (window.INST) take(window.INST); addEventListener('beforeinstallprompt', e => { e.preventDefault(); take(e); }); if (ios) b.hidden = false; }
  b.onclick = async () => { if (!ev) return S.toast('Ulashish tugmasini, keyin «Bosh ekranga qoʻshish»ni bosing.'); const e = ev; ev = null; b.hidden = true; e.prompt(); }; addEventListener('appinstalled', () => { b.hidden = true; S.toast('Oʻrnatildi'); });
  const dev = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) && !new URLSearchParams(location.search).has('sw'); if ('serviceWorker' in navigator && isSecureContext && !dev) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!navigator.onLine) S.toast('Internet yoʻq, oxirgi saqlangan doʻkon ochildi');
}
