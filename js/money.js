// Pul hisobi. Hammasi butun soʻmda, brauzerga bogʻliq emas: tests/hisob.mjs shu faylni tekshiradi.
const gram = q => Math.round(q * 1000); // vazn 1 gramm aniqlikda: 0.1 + 0.2 kabi kasr xatosi pulga oʻtmasin
export const lineSum = (p, q) => Math.round(p.price * gram(q) / 1000);
export const lineFull = (p, q) => Math.round((p.old || p.price) * gram(q) / 1000); // chegirmasiz narxi
export const lineSave = (p, q) => lineFull(p, q) - lineSum(p, q);
export const VAT = 12;
export function totals(list) { // n: nechta narsa (vaznli mahsulot bitta hisoblanadi)
  let sum = 0, full = 0, n = 0; for (const [p, q] of list) { sum += lineSum(p, q); full += lineFull(p, q); n += p.kg ? 1 : q; }
  return { sum, full, save: full - sum, n, qqs: Math.round(sum * VAT / (100 + VAT)) }; // QQS narx ichida
}
export const NOTES = [200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100]; // muomaladagi pullar
export const cashDue = sum => Math.round(sum / 100) * 100; // naqdda eng mayda pul 100 soʻm
export function change(n) { const r = []; for (const v of NOTES) { const k = Math.floor(n / v); if (k) { r.push([v, k]); n -= k * v; } } return r; } // eng kam dona bilan qaytim
export function cashOptions(due) { // xaridor odatda beradigan summalar: aniq pul va keyingi yaxlit kupyuralar
  const o = new Set([due]); for (const v of [1e4, 5e4, 1e5, 2e5]) o.add(Math.ceil(due / v) * v); return [...o].sort((a, b) => a - b).slice(0, 4);
}
