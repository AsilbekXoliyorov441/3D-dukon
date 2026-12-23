// Telefon uchun: pastki panelni barmoq bilan surib yopish va "orqaga" tugmasi
export const mob = matchMedia('(max-width:760px)');
export const buzz = n => { try { if (matchMedia('(pointer:coarse)').matches && navigator.vibrate) navigator.vibrate(n); } catch (e) {} };
export function sheet(el, close) {
  let st = 0, x0 = 0, y0 = 0, d = 0, v = 0, ly = 0, lt = 0, sc = null;
  el.addEventListener('touchstart', e => {
    st = 0; if (!mob.matches || e.touches.length > 1 || !el.classList.contains('on') || e.target.closest('input:focus,select,#chips,#subs,#recipes')) return;
    sc = e.target.closest('.sc') || el; const t = e.touches[0]; x0 = t.clientX; y0 = ly = t.clientY; lt = e.timeStamp; d = v = 0; st = 1;
  }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!st) return; const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (st === 1) { if (dy <= 0 || Math.abs(dx) > dy || sc.scrollTop > 0 || !e.cancelable) { if (Math.abs(dx) + Math.abs(dy) > 3) st = 0; return; } e.preventDefault(); if (dy < 6) return; st = 2; y0 = t.clientY; el.style.transition = 'none'; }
    if (e.cancelable) e.preventDefault(); d = Math.max(0, t.clientY - y0); const h = Math.max(1, e.timeStamp - lt); v = v * .4 + (t.clientY - ly) / h * .6; ly = t.clientY; lt = e.timeStamp; el.style.transform = `translateY(${d}px)`;
  }, { passive: false });
  const end = e => { if (st !== 2) { st = 0; return; } st = 0; el.style.transition = ''; if (e.type === 'touchend' && (d > el.offsetHeight * .28 || v > .5 && d > 24)) close(); el.style.transform = ''; };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
// panel ochiq bo'lsa, telefonning "orqaga" tugmasi sahifadan chiqarmaydi, panelni yopadi
export const back = { arm() { try { if (mob.matches && history.state !== 'panel') history.pushState('panel', ''); } catch (e) {} }, on(f) { addEventListener('popstate', f); } };
