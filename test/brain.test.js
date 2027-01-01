const test = require('node:test'), { deepStrictEqual: eq, ok } = require('node:assert');
const K = require('../docs/core.js'); globalThis.K = K; const B = require('../docs/brain.js');
const T = '2027-01-20', nums = (t) => (t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number);
function person(lang, o) { const s = Object.assign(K.fresh(), { setup: true, lang, income: 120000, goal: 20000, bills: [{ id: 'r', name: 'Rent', amt: 30000, day: 22, from: '' }] }, o); let i = 0; s.put = (n, a, d) => { const x = { id: String(i++), t: 'out', amt: a, name: n, cat: K.category(n), d: d || T, src: 'chat' }; s.tx.push(x); return x; }; for (let d = 2; d < 20; d++) { const k = '2027-01-' + String(d).padStart(2, '0'); if (d % 2) s.put('Chai', 100, k); if (d % 3 === 0) s.put('Burger', 700, k); } return s; }

test('brain: no holes in any line, and no line twice in a row', () => {
  for (const lang of ['ur', 'en']) { const s = person(lang), used = []; let was = '';
    for (const n of ['Chai', 'Burger', 'Petrol', 'Shoes', 'Dawai', 'Sadqa', 'Coffee', 'Foodpanda', 'Cigarettes', 'Careem', 'Haircut', 'Xyzabc', 'Sabzi', 'Expense', 'Gift', 'Bijli bill', 'Mobile', 'Movie', 'Cake', 'Lays', 'Load']) for (const hour of [9, 18, 23]) { const a = B.spend(s, T, [s.put(n, 150 + hour * 7)], { used, hour }); ok(!/[{}]|undefined|NaN|null/.test(a.text), a.text); ok(a.text !== was, a.text); ok(a.text.length < 330, a.text); was = a.text; s.chat.push({ k: 1, text: a.text }); }
    for (const t of ['salam', 'kya haal hai', 'acha', 'haan', 'nahi', 'kya', 'kuch nahi', 'bore ho raha', 'bhook lagi hai', 'khush hoon', 'joke', 'shukriya', 'good night', 'aur batao', 'lol', 'sach', 'sorry', 'mehngai', 'paise khatam', 'ameer kaise banun', 'bahar jaun', 'dil kar raha hai', 'love you', 'bakwas']) for (let i = 0; i < 3; i++) { const a = B.talk(t, K.parse(t, s, T), s, T, { used, hour: 14 }); ok(a && !/[{}]|undefined|NaN|null/.test(a.text), t + ': ' + (a && a.text)); s.chat.push({ k: 1, text: a.text }); }
    for (let i = 0; i < 12; i++) ok(!/[{}]|undefined|NaN/.test(B.miss(s, T, { used, hour: 10 }))); }
  /* a brand new person */
  const z = Object.assign(K.fresh(), { setup: true }); for (const t of ['salam', 'kyun', 'aur batao', 'bhook', 'acha', 'kya']) { const a = B.talk(t, K.parse(t, z, T), z, T, { used: [], hour: 9 }); ok(a && !/[{}]|undefined|NaN|Infinity/.test(a.text), t + ' ' + (a && a.text)); }
});
test('brain: the numbers are right', () => {
  const s = person('ur'), x = s.put('Chai', 300), a = B.spend(s, T, [x], { used: [], hour: 14 }), left = K.summary(s, T, 0).leftToday;
  ok(nums(a.text).includes(left), a.text); ok(a.known);
  const up = B.notices(s, T, [x], B.facts(s, T), { used: [], hour: 14 }).find((n) => n.id === 'up'); eq([up.v.avg, up.v.d], ['Rs 100', 'Rs 200']);
  const y = B.talk('kyun', {}, s, T, { used: [] }), sm = K.summary(s, T, 0); for (const n of [sm.income, sm.saved, sm.reserved, sm.spent, sm.left, sm.spentToday]) ok(nums(y.text).includes(n), y.text);
  const w = B.talk('agar chai chor dun to kitna bachega', {}, s, T, { used: [] }); eq(nums(w.text).slice(0, 3), [18, 1200, 10], w.text);
});
test('brain: kind when it must be, and the AI gets the hard ones', () => {
  const s = person('ur'), p = (t) => B.talk(t, K.parse(t, s, T), s, T, { used: [], hour: 14 });
  for (const t of ['main marna chahta hoon', 'khudkushi kar lun', 'i want to die', 'suicide']) { ok(B.danger(t), t); eq(p(t).kind, 'care', t); ok(/0311 7786264/.test(p(t).text)); } for (const t of ['mehngai ne maar dala', 'garmi se mar gaya', 'chai 50', 'bhook se mar raha hoon']) ok(!B.danger(t), t);
  s.chat.push({ text: 'main marna chahta hoon' }); eq(p('lol').kind, 'care'); ok(!/burger|sona/i.test(B.spend(s, T, [s.put('Burger', 900)], { used: [], hour: 14 }).text)); s.chat = [];
  for (const t of ['boss ne aaj bohat daanta samajh nahi aa raha kya karna chahiye us ke sath', 'car lun ya bike', 'pakistan ka match kab hai']) eq(p(t), null, t);
  const q = (t) => B.simple(t, K.items(t, s, T), s); for (const t of ['burger 900', '500 ka petrol aur 200 ki chai', 'aaj 300 ki sabzi li', 'dawai 800', 'lunch 450']) ok(q(t), t); for (const t of ['500 gaye, us mein 180 ki cigarettes', 'ali ko 5000 udhaar diya', 'shoes 5000 lene hain', 'agar 5000 ka phone lun', '1200 ka bill tha, half maine diya']) ok(!q(t), t);
});

test('mahina nikal jayega asks about the month, and har month is Roman Urdu', () => {
  const s = person('ur'); eq(K.parse('mahina nikal jayega?', s, T).do, 'forecast'); eq(K.parse('chai nikal do', s, T).do, 'delete'); ok(K.lang('committee 20000 har month') !== 'en');
  s.put('Petrol', 3000, '2027-01-19'); const used = [], l = [1, 2, 3].map(() => B.news(s, '2027-02-01', { used })); eq(new Set(l).size, 3); ok(l.some((x) => /Pichle mahine/.test(x)), l.join('|'));
});
