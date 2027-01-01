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

test('learning: what to remember, what to forget, own words', () => {
  const r = (t) => { const f = B.remember(t); return f && (f.no ? 'no' : [f.k, f.w]); };
  eq(r('yaad rakhna main friday ko bahar khata hoon'), ['day', '']); eq(r('main friday ko bahar khata hoon'), ['day', '']); eq(r('gaari ke liye bacha raha hoon'), ['save', 'gaari']); eq(r('i am saving for a car'), ['save', 'car']); eq(r('mujhe karahi bohat pasand hai'), ['like', 'karahi']); eq(r('remember my committee ends in june'), ['', '']);
  eq(r('yaad rakhna mera pin 4455 hai'), 'no'); eq(r('remember my account 0123 4567 8901 23'), 'no');
  for (const t of ['burger 900', 'friday ko kitna kharch hua?', 'i love you', 'kya yaad hai', 'salam', 'friday ko 500 ki chai pi', 'gaari ke liye 500000 bacha raha hoon']) eq(r(t), null, t);
  eq(B.taught('sutta matlab cigarette'), ['sutta', 'cigarette']); eq(B.taught('scene on ka matlab hai kitne paise bache hain'), ['scene on', 'kitne paise bache hain']); for (const t of ['kya matlab', 'is ka matlab kya hai', 'matlab kya', 'mera matlab chai 50', 'iska matlab nahi pata']) eq(B.taught(t), null, t);
  const w = { dhuan: 'cigarette', 'scene on': 'kitne paise bache hain' }; eq(B.swap('dhuan 200', w), 'cigarette 200'); eq(B.swap('Scene on?', w), 'kitne paise bache hain'); eq(B.swap('burger 900', w), 'burger 900'); eq(B.swap('chai 1,200 aur dhuan 50', w), 'chai 1,200 aur cigarette 50');
  eq(B.mask('Awais ne 0300-1234567 pe 5,000 bheje a@b.com https://x.y', 'Awais Iqbal'), '... ne # pe # bheje'); ok(B.recall('tumhe mere bare mein kya pata hai')); ok(!B.recall('kya pata hai')); eq(B.forgetWhat('bhool jao gaari'), 'gaari'); eq(B.forgetWhat('forget it'), '');
});
test('learning: hello on that day brings it up', () => { const s = person('ur', { know: [{ id: '2', text: 'main wednesday ko bahar khata hoon', k: 'day', w: '' }] }); ok(B.talk('salam', { do: 'hello' }, s, T, { used: [], hour: 14 }).text.endsWith('"main wednesday ko bahar khata hoon".')); });
test('learning: it is used, kept, synced, and jokes can be rated', () => {
  const s = person('ur', { know: [{ id: '1', text: 'gaari ke liye bacha raha hoon', k: 'save', w: 'Gaari' }], words: { dhuan: 'cigarette' }, taste: {} });
  ok(/Gaari/.test(B.spend(s, T, [s.put('Shoes', 2000)], { used: [], hour: 14 }).text)); ok(!/Gaari/.test(B.spend(s, T, [s.put('Dawai', 2000)], { used: [], hour: 14 }).text));
  for (let i = 0; i < 4; i++) s.taste['p-chai' + i] = -1; for (let i = 0; i < 6; i++) { const picked = []; B.spend(s, T, [s.put('Chai', 50)], { used: [], hour: 14, picked, seed: i }); ok(picked.includes('p-chai4'), picked.join()); }
  const v = K.valid(JSON.parse(JSON.stringify(s))); eq([v.know.length, v.words.dhuan, v.taste['p-chai0']], [1, 'cigarette', -1]); eq(K.valid(Object.assign({}, s, { know: 'x', words: [1], taste: { a: 7 } })).know, []);
  const a = K.strip(s), b = K.strip(s); a.words.x = 'chai'; b.know = []; const m = K.merge(K.strip(s), a, b); eq([m.words.x, m.know.length], ['chai', 0]);
});

test('taking back: it knows what "this" is, and never touches anything else', () => {
  const mk = () => Object.assign(K.fresh(), { setup: true, tx: [['o1', 400, 'Lunch'], ['o2', 90, 'Chai'], ['s0', 400, 'Saman'], ['s1', 200, 'Saman'], ['s2', 400, 'Saman']].map(([id, amt, name]) => ({ id, t: 'out', amt, name, cat: 'Other', d: T, src: 'chat' })) });
  const s = mk(), B3 = ['s0', 's1', 's2'], q = (t, o = {}) => B.takeBack(t, K.parse(t, s, T), s, o.b || B3, o.ago === undefined ? 1 : o.ago, !!o.j), ids = (t, o) => { const r = q(t, o); return r && (r.ask ? [r.ask].concat(r.ids.slice().sort()) : r.none ? ['none', r.none] : r.ids.slice().sort()); };
  for (const t of ['yaar main mazak kar raha tha ye hamara extension list hai to isko remove kar do usko achchha', 'actually this not a bill i was joking', 'isko hata do', 'remove it', 'remove them all', 'delete these', 'yeh kharcha nahi tha', 'mazak tha', 'just kidding', 'ghalti se likh diya', 'undo', 'teeno hata do', 'i did not buy this', 'cancel karo', 'remove all 3', 'in sab ko hata do', 'remove 400 200 400', 'delete karo', 'galat hai yeh', 'yeh nahi khareeda']) eq(ids(t), B3, t);
  eq(ids('all the 400 200 400 are not bills', { ago: 5, j: 1 }), B3); eq(ids('all the 400 200 400 are not bills'), ['kind', ...B3]); eq(ids('ye bill nahi hai'), ['kind', ...B3]); eq(ids('sab hata do'), ['all', ...B3]); eq(ids('delete saman'), ['many', ...B3]);
  eq(ids('delete 200'), ['s1']); eq(ids('delete 90'), ['o2']); eq(ids('delete 777'), ['none', 777]); eq(ids('delete last 2'), ['s1', 's2']); eq(ids('last wala delete karo'), ['s2']);
  for (const t of ['sab kuch delete kar do', 'joke sunao', 'tell me a joke', 'chai 50', 'delete chai', 'isko kaise hataun?', 'mazak mat karo', 'salam', '500 nahi 300 tha', 'burger 900 aur chai 50', 'kitna bacha', 'mazak chhoro 300 ki coffee li', 'petrol nahi liya', 'bijli ka bill abhi nahi diya']) eq(ids(t), null, t);
  for (const t of ['mazak tha', 'yeh kharcha nahi tha']) eq(ids(t, { ago: 12 }), null, t); eq(ids('mazak tha', { b: [] }), null); eq(ids('mazak tha', { ago: 4 }), ['kind', ...B3]); eq(ids('isko hata do', { ago: 8 }), B3);
});

test('sharing: only the punch line, never private things, and no amounts unless asked', () => {
  const go = (name, amt) => { const s = person('ur'), said = [], r = B.spend(s, T, [s.put(name, amt)], { used: [], hour: 14, said }); return [B.shareable(said), r.text]; };
  for (const n of ['Chai', 'Petrol', 'Burger', 'Shoes', 'Lunch', 'Bijli bill', 'Xyzabc']) { const [t, all] = go(n, 300); ok(t && all.includes(t.slice(1)), n + ': ' + t); ok(!/baqi hain|bache hain|left/.test(t), t); ok(!/Rs \d/.test(B.hide(t)), t); }
  for (const n of ['Dawai', 'Hospital', 'Kafan', 'Zakat', 'Ammi', 'Cigarette']) eq(go(n, 300)[0], '', n);
  eq(B.hide('Rs 1,200 ki chai, Rs 5.'), 'Rs \u2022\u2022\u2022\u2022 ki chai, Rs \u2022\u2022\u2022\u2022.');
  eq(B.shareable([['s-love', 'Aaj ke Rs 400 baqi hain.']]), ''); eq(B.shareable([['s-care', 'x']]), '');
});
test('monthly report: counts, no amounts, no private names, nothing when there is too little', () => {
  const s = person('ur'); s.tx = []; eq(B.report(s, T, 0), null);
  for (let i = 0; i < 9; i++) s.put('Cigarette', 50); for (let i = 0; i < 8; i++) s.put('Dawai', 50); eq(B.report(s, T, 0), null);
  for (let i = 0; i < 5; i++) s.put(i % 2 ? 'chai' : 'Chai', 50); s.put('Petrol', 500); s.put('Petrol', 700); s.put('Shoes', 700);
  const r = B.report(s, T, 0); eq([r.n, r.name, r.line, r.more, r.end], [5, 'chai', 'Tum insaan nahi, dhaba ho.', '2 dafa petrol,', '0 dafa sharam.']); eq(B.report(s, T, 0, true).more, '2 times petrol,');
  s.chat.push({ text: 'main marna chahta hoon', d: T }); eq(B.report(s, T, 0), null);
});
