const test = require('node:test'), { deepStrictEqual: eq, ok } = require('node:assert'), K = require('../docs/core.js'); globalThis.K = K;
const B = require('../docs/brain.js'), M = require('../docs/mind.js'), T = '2027-01-15';
const person = (c) => { K.setCur(c); const s = K.fresh(); Object.assign(s, { setup: true, tx: [{ id: 'a', t: 'out', amt: 760, name: 'Grocery', cat: 'Food', d: '2027-01-10', src: 'chat', items: [['Milk', 1, 760]] }, { id: 'b', t: 'out', amt: 33, name: 'Chai', cat: 'Food', d: '2027-01-11', src: 'chat' }], bills: [{ id: 'r', name: 'Rent', amt: 30000, day: 5 }], extras: [{ id: 'e', name: 'Ghar', amt: 7600 }], plans: { '2026-12-01': { income: 76000, goal: 7600, more: 0 } } }); return s; };
test('currency: amounts are shown the way that money is written', () => {
  const f = (c, n) => { K.setCur(c); return K.fmt(n); };
  eq(f('PKR', 1234.5), 'Rs 1,235'); eq(f('USD', 4.5), '$4.50'); eq(f('USD', -3), '-$3'); eq(f('AED', 1250), 'AED 1,250'); eq(f('KWD', 1.25), 'KWD 1.250'); eq(f('JPY', 900.4), '¥900'); K.setCur('USD'); eq(B.hide('Gone: $4.50, really'), 'Gone: $••••, really'); K.setCur('nope'); eq(K.cur().code, 'PKR');
});
test('currency: small money is heard, and words for it are left out of the name', () => {
  const g = (c, t) => { K.setCur(c); const r = K.parse(t, person(c), T); return (r.items || []).map((x) => x.amt + ' ' + x.name).join(', '); };
  eq(g('AED', '50 dirham grocery'), '50 Grocery'); eq(g('USD', '$5 coffee'), '5 Coffee'); eq(g('USD', 'chai 5 aur burger 25'), '5 Chai, 25 Burger'); eq(g('USD', '2 burgers 25'), '25 Burger'); eq(g('GBP', '4.50 coffee'), '4.5 Coffee'); eq(g('PKR', '2 burgers 900'), '900 Burger'); K.setCur('PKR');
});
test('currency: converting changes everything, and undo brings back every rupee', () => {
  const s = person('PKR'), was = JSON.stringify([s.income, s.goal, s.tx, s.bills, s.extras, s.plans, s.calc]), z = K.switchCur(s, 'AED', 1 / 76);
  eq([s.cur, s.tx[0].amt, s.tx[1].amt, s.tx[0].items[0][2], s.bills[0].amt, s.extras[0].amt, s.plans['2026-12-01'].income, s.income], ['AED', 10, 0.43, 10, 394.74, 100, 1000, 1052.63]);
  s.tx.push({ id: 'n', t: 'out', amt: 2, name: 'Pani', cat: 'Food', d: T }); ok(K.undoCur(s, JSON.parse(JSON.stringify(z)))); eq(s.tx.pop().amt, 152); eq(JSON.stringify([s.income, s.goal, s.tx, s.bills, s.extras, s.plans, s.calc]), was); eq(K.undoCur(s, z), false);
  const y = person('PKR'); K.switchCur(y, 'SAR', 0); eq([y.cur, y.tx[0].amt, K.fmt(y.tx[0].amt)], ['SAR', 760, 'SAR 760']); eq(K.valid(JSON.parse(JSON.stringify(y))).cur, 'SAR'); eq(K.valid({ tx: [] }).cur, 'PKR'); K.setCur('PKR');
});
test('currency: money of another country is noticed, and ordinary words are not', () => {
  const g = (c, t) => { const s = person(c), r = M.money(t, s, T); eq(K.cur().code, c); return r && r.do === 'currency' ? r.cur + ' ' + (r.list || []).map((x) => x.amt + ' ' + x.name).join(', ') + (r.inn ? ' in' : '') : null; };
  eq(g('PKR', '20 dollars ka game'), 'USD 20 Game'); eq(g('PKR', '$5 coffee and $12 lunch'), 'USD 5 Coffee, 12 Lunch'); eq(g('AED', '500 rs chai'), 'PKR 500 Chai'); eq(g('PKR', 'upwork se 200 dollars mile'), 'USD 200 Upwork in'); eq(g('AED', '30 aed taxi'), null); eq(g('PKR', 'sar dard ki dawai 200'), null); eq(g('PKR', '500 ki chai'), null); K.setCur('PKR');
});
test('currency: every reply of the phone uses the chosen money only', () => {
  const Q = ['roast me', 'make a budget', 'how am i doing', 'joke sunao', 'help', 'kya khaun', 'kitne bache', 'zakat kitni hai', 'save kaise karun', 'petrol kaise kam karun', 'kahani sunao', 'sab se zyada kharch kahan'];
  for (const c of ['USD', 'AED', 'KWD', 'JPY']) for (const lang of ['ur', 'en']) for (const q of Q) for (let n = 0; n < 4; n++) { const s = person(c); s.lang = lang; const o = { used: [], seed: n, hour: 14 }, r = K.parse(q, s, T), a = [M.topic(q, s, T, o), B.talk(q, r, s, T, o)].filter(Boolean).map((x) => x.text).concat(K.answer(r, s, T, n) || '').map(K.unit).join(' '); ok(!/\bRs\b|\brupees?\b|\brupay\b|NaN|undefined/.test(a), c + ' ' + q + ': ' + a); } K.setCur('PKR');
});
