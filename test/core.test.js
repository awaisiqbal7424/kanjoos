const test = require('node:test'), eq = require('node:assert').deepStrictEqual, ok = require('node:assert').ok;
const K = require('../docs/core.js'); const T = '2027-01-12';
const st = Object.assign(K.fresh(), { tx: [{ id: 'a', t: 'out', amt: 650, name: 'Foodpanda', cat: 'Food', d: T }] });
const sp = (t) => K.parse(t, st, T).items.map((x) => [x.amt, x.name, x.cat]);
const cases = {
  '500 ka petrol aur 200 chai': [[500, 'Petrol', 'Transport'], [200, 'Chai', 'Food']],
  '500 ka petrol, 200 chai': [[500, 'Petrol', 'Transport'], [200, 'Chai', 'Food']],
  'chai 200 petrol 500': [[200, 'Chai', 'Food'], [500, 'Petrol', 'Transport']],
  'I spent 500 on petrol and 200 on chai': [[500, 'Petrol', 'Transport'], [200, 'Chai', 'Food']],
  'bijli ka bill 5,200': [[5200, 'Bijli bill', 'Bills']],
  'rs. 1250 burger': [[1250, 'Burger', 'Food']],
  '1.5k shoes': [[1500, 'Shoes', 'Shopping']],
  '2 hazar 5 sau ka petrol': [[2500, 'Petrol', 'Transport']],
  'paanch sau ka petrol': [[500, 'Petrol', 'Transport']],
  'dhai sau ki chai': [[250, 'Chai', 'Food']],
  'saadhe teen hazar ke jootay': [[3500, 'Jootay', 'Shopping']],
  '3 burger 900': [[900, 'Burger', 'Food']],
  '2 litre doodh 440': [[440, 'Doodh', 'Food']],
  'پانچ سو کا پٹرول': [[500, 'پٹرول', 'Transport']],
  '۲۰۰ کی چائے': [[200, 'چائے', 'Food']],
  'ali ko 2000 diye': [[2000, 'Ali', 'Other']],
  '300': [[300, 'Expense', 'Other']],
  '10 ka biscuit': [[10, 'Biscuit', 'Food']]
};
for (const t in cases) test(t, () => eq(sp(t), cases[t]));
test('yesterday', () => eq(K.parse('kal 800 ka khana', st, T).items[0].d, '2027-01-11'));
test('intents', () => {
  const p = (t) => { const r = K.parse(t, st, T); return [r.do, r.kind || r.span || '', r.amt || r.cat || r.name || 0]; };
  eq(p('salary 80,000 aa gayi'), ['income', 'salary', 80000]); eq(p('freelance se 15,000 mile'), ['income', 'extra', 15000]);
  eq(p('Can I afford 3,000 shoes?'), ['afford', '', 3000]); eq(p('is mahine khane pe kitna laga?'), ['total', 'month', 'Food']);
  eq(p('foodpanda pe kitna gaya'), ['total', 'month', 'foodpanda']); eq(p('aaj kitna kharch hua'), ['total', 'today', 0]);
  eq(p('kitna bacha hai'), ['left', '', 0]); eq(p('undo'), ['undo', '', 0]); eq(p('save 5000'), ['save', '', 5000]); eq(p('hello'), ['hello', '', 0]); eq(p('blah blah'), ['unsure', '', 0]);
  eq(K.parse('freelance se 15,000 mile', st, T).name, 'Freelance');
});
test('alerts', () => {
  const a = (t) => { const r = K.parseAlert(t); return r && [r.dir, r.amt, r.name, r.own, r.cash]; };
  eq(a('Dear Customer, PKR 1,250.00 has been debited from your account at FOODPANDA on 12-01-27. Avl Bal PKR 40,000.00'), ['out', 1250, 'Foodpanda', false, false]);
  eq(a('You have paid Rs. 650 to Foodpanda via Easypaisa. Trx ID 123'), ['out', 650, 'Foodpanda', false, false]);
  eq(a('Rs 80,000 has been credited to your account from CHIP TRAINING. Balance Rs 90,000'), ['in', 80000, 'Chip Training', false, false]);
  eq(a('PKR 5,000 transferred to Easypaisa account from A/C 123'), ['out', 5000, 'Easypaisa account', true, false]);
  eq(a('Avl Bal: PKR 9,000. PKR 2,000 withdrawn from ATM'), ['out', 2000, '', false, true]);
  eq(a('Your OTP is 4432 for payment of Rs 500'), null); eq(a('Win up to Rs 5000! payment of dreams'), null);
  ok(K.looksLikeAlert('PKR 1,250 debited from your account')); ok(!K.looksLikeAlert('I paid rs 500 for petrol'));
});
test('receipt', () => {
  const r = K.parseReceipt('Al Madina Store\nMain Bazar\nInvoice 2231 Date 12/01/27\nMilk 2 x 220 440.00\nEggs 330\nBread 180\nShampoo 420\nSub Total 1,370\nGST 0\nTotal 1,370.00\nCash 1500\nChange 130');
  eq([r.shop, r.total, r.groups.map((g) => [g.cat, g.amt])], ['Al Madina Store', 1370, [['Food', 950], ['Shopping', 420]]]);
  eq(K.parseReceipt('blurry ??').total, 0);
});
test('month from payday', () => {
  const s = Object.assign(K.fresh(), { payday: 25, byPay: true }); eq(K.cycle(s, T, 0), { start: '2026-12-25', end: '2027-01-25', name: 'January', year: 2027, days: 31 });
  s.payday = 31; eq([K.cycle(s, '2027-02-28', 0).start, K.cycle(s, '2027-02-27', 0).start], ['2027-02-28', '2027-01-31']);
});
test('sums', () => {
  const s = Object.assign(K.fresh(), { tx: [{ t: 'out', amt: 24400, cat: 'Food', d: '2027-01-05' }, { t: 'out', amt: 1350, cat: 'Food', d: T }] });
  let r = K.summary(s, T, 0); eq([r.income, r.spent, r.saved, r.left, r.daysLeft, r.perDay, r.leftToday], [80000, 25750, 20000, 34250, 20, 1780, 430]);
  s.tx.push({ t: 'in', kind: 'extra', use: 'spend', amt: 2000, d: T }); eq(K.summary(s, T, 0).leftToday, 530);
  s.tx[2].use = 'save'; r = K.summary(s, T, 0); eq([r.leftToday, r.saved, r.income], [430, 22000, 82000]);
});
test('calculators', () => { eq(K.big(K.future(10000, 5, 12)), 'Rs 803,400'); eq(K.future(10000, 1, 0), 120000); });
test('backup is checked', () => { eq(K.valid({ a: 1 }), null); const v = K.valid({ tx: [{ t: 'out', amt: 5, d: T, cat: '<img>' }, { t: 'x' }], payday: 99 }); eq([v.tx.length, v.tx[0].cat, v.payday], [1, 'Other', 31]); ok(K.csv({ tx: [{ t: 'out', d: T, name: '=1+1', cat: 'Food', amt: 5 }] }).includes("'=1+1")); });
test('real messages from the first phone test', () => {
  const s = K.fresh(); const f = (t) => { const r = K.parse(t, s, T); return r.items ? r.items.map((x) => [x.amt, x.name, x.cat]) : r; };
  eq(f('3000 ki cigrate peya ach'), [[3000, 'Cigarette', 'Personal']]);
  eq(f('petorl 500'), [[500, 'Petrol', 'Transport']]);
  eq(f('पांच सौ का पेट्रोल और दो सौ की चाय'), [[500, 'Petrol', 'Transport'], [200, 'Chai', 'Food']]);
  eq(f('आज 3000 की सिगरेट पी'), [[3000, 'Cigarette', 'Personal']]);
  eq(f('ali ko 500 diye'), [[500, 'Ali', 'Other']]); eq(f('hassan 700'), [[700, 'Hassan', 'Other']]);
});
test('conversation', () => {
  const s = Object.assign(K.fresh(), { tx: [{ id: 'a', t: 'out', amt: 200, name: 'Chai', cat: 'Food', d: T, src: 'chat' }, { id: 'b', t: 'out', amt: 500, name: 'Petrol', cat: 'Transport', d: T, src: 'chat' }] });
  const d = (t) => { const r = K.parse(t, s, T); return r.do + (r.id ? ':' + r.id : '') + (r.k ? ':' + r.k : '') + (r.amt ? ':' + r.amt : ''); };
  const want = { 'chai 300 kar do': 'edit:a:300', 'actually 600': 'edit:b:600', 'delete chai': 'delete:a', 'petrol hata do': 'delete:b', 'sab se zyada kahan gaya?': 'top', 'where is my money going': 'top', 'paise kaise bachaun': 'advice', 'how can I save more?': 'advice', 'will I last till month end?': 'forecast',
    'I want to buy a phone for 50,000 in 5 months': 'plan:50000', '5 mahine mein 50000 jama karne hain': 'coach', 'thank you': 'say:thanks', 'tum kaun ho': 'say:who', 'how are you': 'say:fine', 'help': 'say:help', 'compare with last month': 'compare', 'summary': 'summary', 'how am i doing': 'summary', 'kitni bachat hui': 'savings', 'petrol': 'askamount', 'hi': 'hello', 'kitna bacha hai?': 'left', 'chai pe kitna gaya': 'total', '500 petrol': 'spend', 'salary 80000 aa gayi': 'income:80000', 'Can I afford 3,000 shoes?': 'afford:3000', 'is mahine kitna kharch hua': 'total', 'save 5000': 'save:5000' };
  for (const t in want) eq([t, d(t)], [t, want[t]]);
  s.ctx = { ask: 'amount', name: 'Petrol' }; eq(K.parse('700', s, T).items[0].name, 'Petrol');
  s.ctx = { ask: 'name', id: 'b' }; eq(K.parse('mechanic ko', s, T), { do: 'rename', id: 'b', name: 'Mechanic' });
  s.ctx = { total: { span: 'month', cat: 'Food' } }; eq(K.parse('aur kal?', s, T).span, 'yesterday');
  for (const k of ['top', 'advice', 'forecast', 'average', 'compare', 'summary', 'savings', 'earned', 'hello']) { const a = K.answer({ do: k }, s, T, 1); ok(a.length > 20 && !/NaN|undefined|Infinity/.test(a), k + a); const b = K.answer({ do: k }, K.fresh(), T, 1); ok(!/NaN|undefined|Infinity/.test(b), k + b); }
});
test('second phone test', () => {
  const s = K.fresh(); const f = (t) => K.parse(t, s, T).items.map((x) => [x.amt, x.name, x.cat])[0];
  eq(f('hi so aaj 5000 khana khaya tha'), [5000, 'Khana', 'Food']); eq(f('salam yaar aaj maine 1200 ka petrol dalwaya'), [1200, 'Petrol', 'Transport']);
  eq(f('dost ke sath raat ko 2500 ka dinner kiya tha'), [2500, 'Dost dinner', 'Food']); eq(f('hello maine aaj 800 rupay ki dawai li'), [800, 'Dawai', 'Health']);
  const l = Object.assign(K.fresh(), { tx: [{ t: 'out', amt: 5000, cat: 'Food', d: '2026-12-31' }] }), r = K.summary(l, '2026-12-31', 0);
  eq([r.left, r.daysLeft, Math.round(r.perDay), r.leftToday], [55000, 1, 1935, -3065]);
});
test('third phone test: food, income changes, language', () => {
  const s = Object.assign(K.fresh(), { income: 190000, goal: 50000 }); const p = (t) => K.parse(t, s, T);
  let r = p('aaj khana khaya'); eq([r.do, r.name], ['askamount', 'Khana']); eq(p('aaj khana khaya 800 ka').items[0].cat, 'Food'); ok(K.plainFood('Khana')); ok(!K.plainFood('Khana kfc'));
  s.ctx = { ask: 'meal', id: 'a' }; eq(p('dinner tha'), { do: 'meal', id: 'a', meal: 'Dinner' }); eq(p('kfc se'), { do: 'place', id: 'a', place: 'Kfc' });
  s.ctx = { ask: 'place', id: 'a' }; eq(p('ghar pe').place, 'Ghar'); eq(p('200 chai').do, 'spend'); s.ctx = null;
  const w = { 'salary 10,000 barh gayi': 'up:10000', 'meri salary 5000 kam ho gayi': 'down:5000', 'my salary is now 200000': 'set:200000', 'salary 2 lakh hai': 'set:200000', 'salary barh ke 220000 ho gayi': 'set:220000', 'har mahine 20,000 rent aata hai': 'monthly:20000', 'I earn 30000 every month from freelancing': 'monthly:30000' };
  for (const t in w) { r = p(t); eq([t, r.mode + ':' + r.amt], [t, w[t]]); } eq(p('har mahine 20,000 rent aata hai').name, 'Rent');
  eq(p('kahin aur se 20000 aaye the').do, 'income'); eq(p('salary 80,000 aa gayi').do, 'income'); eq(p('salary aa gayi 190000').do, 'income'); eq(p('bijli ka bill 5200').do, 'spend');
  eq([K.lang('aaj khana khaya'), K.lang('how much did I spend'), K.lang('500 petrol')], ['ur', 'en', '']);
  s.extras = [{ id: 'x', name: 'Rent', amt: 20000 }]; r = K.summary(s, T, 0); eq([r.income, r.left], [210000, 160000]);
  for (const l of ['ur', 'en']) { s.lang = l; for (const k of ['top', 'advice', 'forecast', 'average', 'compare', 'summary', 'savings', 'earned', 'hello']) for (let i = 0; i < 3; i++) ok(!/NaN|undefined|Infinity/.test(K.answer({ do: k }, s, T, i))); }
});

test('friendly words stay out of the name', () => {
  const n = (t) => K.items(t, K.fresh(), '2027-01-12').map((x) => [x.name, x.amt]);
  eq(n('bhai woh jo party thi us mein 3500 ura diye'), [['Party', 3500]]);
  eq(n('bhai ko 500 diye'), [['Bhai', 500]]);
});

test('a restaurant bill is food', () => {
  eq([K.category('Kfc bill'), K.category('Bijli bill'), K.category('Bill')], ['Food', 'Bills', 'Bills']);
});

test('parts inside a total are not counted twice', () => {
  const n = (t) => K.items(t, K.fresh(), T).map((x) => [x.name, x.amt, x.cat]);
  const l = n('yar pasia lagy ach lays laya bachu ko 500 gaya tha us mae 180 ki cigrates thi aur 100 ki sting');
  eq(l.map((x) => x[1]), [220, 180, 100]); ok(/^Lays/.test(l[0][0])); eq(l[1][0], 'Cigarettes');
  eq(n('chai 200 aur petrol 500').map((x) => x[1]), [200, 500]);
});

test('a plan is not an expense', () => {
  const f = K.fresh(), p = (t, c) => { f.ctx = c; const r = K.parse(t, f, T); return [r.do, r.name, r.amt]; };
  eq(p('party krni hy'), ['askplan', 'Party', undefined]); eq(p('10000', { ask: 'plan', name: 'Party' }), ['plan', 'Party', 10000]);
  eq(p('5000 ke shoes lene hain'), ['plan', 'Shoes', 5000]); eq(p('I want to buy a phone for 40000'), ['plan', 'Phone', 40000]);
  eq(p('party ki 3000')[0], 'spend'); eq(p('paise save karne hain')[0] !== 'askplan', true);
});

test('monthly bills are set aside until paid', () => {
  const f = Object.assign(K.fresh(), { income: 100000, goal: 20000, bills: [{ id: 'r', name: 'Rent', amt: 30000, day: 5 }, { id: 'b', name: 'Bijli bill', amt: 8000, day: 20 }, { id: 'c', name: 'Card bill', amt: 15000, day: 25, dup: true }] });
  let s = K.summary(f, T, 0); eq([s.reserved, s.left], [38000, 42000]); eq(s.bills.map((b) => b.due), ['2027-01-05', '2027-01-20', '2027-01-25']); ok(s.bills[0].late === 7);
  eq(K.billFor(f, T, 'Ghar ka kiraya', 30000, T).id, 'r'); eq(K.billFor(f, T, 'Electricity bill', 9500, T).id, 'b'); eq(K.billFor(f, T, 'Burger', 900, T), null); eq(K.billFor(f, T, 'Bijli bill', 100, T), null);
  f.tx.push({ id: '1', t: 'out', amt: 9500, name: 'Bijli', cat: 'Bills', d: T, bill: 'b' }); s = K.summary(f, T, 0); eq([s.reserved, s.left, s.spentToday], [30000, 40500, 0]); eq(K.billFor(f, T, 'Bijli bill', 9500, T), null);
  f.tx.push({ id: '2', t: 'pay', amt: 15000, name: 'Card bill', d: T, bill: 'c' }); eq(K.summary(f, T, 0).left, 40500);
  f.payday = 25; f.byPay = true; eq(K.summary(f, '2027-01-28', 0).bills.find((b) => b.id === 'r').due, '2027-02-05');
});
test('bills and limit by chat', () => {
  const f = K.fresh(), p = (t, c) => { f.ctx = c; const r = K.parse(t, f, T); return [r.do, r.name, r.amt, r.day].filter((x) => x !== undefined); };
  eq(p('har mahine 30000 rent dena hota hai'), ['billadd', 'Rent', 30000, 0]); eq(p('monthly bijli bill 8000 20 tareekh ko'), ['billadd', 'Bijli bill', 8000, 20]);
  eq(p('gas ka bill har mahine 3000 aata hai'), ['billadd', 'Gas bill', 3000, 0]); eq(p('har mahine 20,000 rent aata hai')[0], 'incomeplan');
  eq(p('5', { ask: 'billday', id: 'x' }), ['billday', 5]); eq(p('daily limit 1500 kar do'), ['limit', 1500]); eq(p('limit hata do'), ['limit', 0]); eq(p('mere bills dikhao'), ['bills']);
  f.bills = [{ id: 'r', name: 'Rent', amt: 30000, day: 5 }]; eq(p('rent de diya'), ['billpaid']); eq(p('30000 rent')[0], 'spend'); eq(p('bijli bill 4000')[0], 'spend');
});
test('my own daily limit', () => {
  const f = Object.assign(K.fresh(), { income: 60000, goal: 0, limit: 1000 }); let s = K.summary(f, T, 0); eq([s.leftToday, s.mine, s.short], [1000, true, 0]);
  f.limit = 5000; s = K.summary(f, T, 0); eq(s.short, 8); f.limit = 0; eq(K.summary(f, T, 0).mine, false);
});
test('history keeps what changed', () => {
  const f = K.fresh(); f.tx = [{ id: 'a', t: 'out', amt: 500, name: 'Chai', d: T }]; let a = K.snap(f); f.income = 85000; K.note(f, K.changes(a, K.snap(f)), 1000); a = K.snap(f); f.income = 90000; K.note(f, K.changes(a, K.snap(f)), 2000);
  eq(f.log, [{ at: 2000, what: 'Salary', from: 'Rs 80,000', to: 'Rs 90,000' }]); a = K.snap(f); f.tx = []; f.bills = [{ id: 'r', name: 'Rent', amt: 30000, day: 5 }]; f.limit = 1500; K.note(f, K.changes(a, K.snap(f)), 3000);
  eq(f.log.slice(1).map((x) => [x.what, x.from, x.to]), [['Daily limit', 'Auto', 'Rs 1,500'], ['Bill: Rent', '', 'Rs 30,000'], ['Expense: Chai', 'Rs 500', 'Deleted']]); eq(K.valid(JSON.parse(JSON.stringify(f))).log.length, 4);
});

test('start again and settings by chat', () => {
  const f = K.fresh(), p = (t, c) => { f.ctx = c; const r = K.parse(t, f, T); return [r.do, r.amt, r.only, r.day].filter((x) => x !== undefined); };
  for (const x of ['sab kuch zero kar do', 'reset', 'mujhe sari chizon ko dobara set karana hai sab kuchh', 'delete everything', 'sab delete karo', 'naye sire se shuru karo']) eq(p(x), ['reset', false], x);
  eq(p('saare kharche delete kar do'), ['reset', true]); eq(p('sab kuch theek hai')[0] !== 'reset', true); eq(p('sab paise khatam ho gaye')[0] !== 'reset', true); eq(p('chai delete karo')[0], 'delete');
  eq(p('goal 30000 kar do'), ['goal', 30000]); eq(p('payday 25'), ['payday', 25]); eq(p('200000', { ask: 'salary' }), ['incomeplan', 200000]);
  f.trash = { at: 1, data: { tx: [] } }; eq(p('wapas lao'), ['restore']); eq(K.valid(JSON.parse(JSON.stringify(f))).trash.data.tx.length, 0);
});

test('a bill whose date has passed starts next month', () => {
  const f = Object.assign(K.fresh(), { income: 100000, goal: 0 }), D = '2026-12-31'; eq([K.startsWhen(f, D, 5), K.startsWhen(f, D, 31), K.startsWhen(f, D, 0)], ['2027-01-01', '', '']);
  f.bills = [{ id: 'r', name: 'Rent', amt: 30000, day: 5, from: '2027-01-01' }]; let s = K.summary(f, D, 0); eq([s.reserved, s.bills[0].later, s.bills[0].due, s.bills[0].late], [0, true, '2027-01-05', -99]);
  s = K.summary(f, '2027-01-01', 0); eq([s.reserved, s.bills[0].later, s.bills[0].due, s.bills[0].late], [30000, false, '2027-01-05', -4]);
});

test('which day cost the most, and one date', () => {
  const f = K.fresh(); f.tx = [['2027-01-03', 900, 'Food'], ['2027-01-08', 500, 'Food'], ['2027-01-08', 700, 'Transport'], ['2027-01-05', 30000, 'Bills']].map((x, i) => ({ id: '' + i, t: 'out', d: x[0], amt: x[1], cat: x[2], name: 'A' }));
  const b = K.byDay(f, T, 0); eq([b.top, b.amt], ['2027-01-08', 1200]); const p = (t) => { const r = K.parse(t, f, T); return [r.do, r.d].filter(Boolean); };
  for (const x of ['kis din sab se zyada kharcha hua', 'which date was most expensive', 'mera sabse mehnga din kaunsa tha', 'kis date ko zyada paise gaye']) eq(p(x), ['topday'], x);
  eq(p('5 tareekh ko kitna kharch kiya'), ['onday', '2027-01-05']); eq(p('28 december ko kitna kharch hua'), ['onday', '2026-12-28']); eq(p('25 tareekh ko kitna kharch hua'), ['onday', '2026-12-25']);
  eq(p('sab se zyada kharcha kahan hua')[0] !== 'topday', true); eq(p('200 chai')[0], 'spend'); eq(p('5 tareekh ko 900 burger')[0], 'spend');
});

test('two phones, one account', () => {
  const tx = (id, amt, name) => ({ id, t: 'out', amt, name, cat: 'Food', d: '2026-12-30', src: 'chat' }), base = Object.assign(K.fresh(), { setup: true, tx: [tx('a', 100, 'Chai'), tx('b', 200, 'Burger'), tx('c', 300, 'Pizza')] }), copy = (x) => JSON.parse(JSON.stringify(x));
  const B = K.strip(base), A = copy(B), C = copy(B);
  A.tx = A.tx.filter((x) => x.id !== 'a').concat(tx('d', 400, 'Fuel')); A.income = 90000;
  C.tx[1].amt = 250; C.tx.push(tx('e', 500, 'Shoes')); C.goal = 30000;
  const m = K.merge(B, A, C); eq(m.tx.map((x) => x.id + x.amt).sort(), ['b250', 'c300', 'd400', 'e500']); eq([m.income, m.goal], [90000, 30000]);
  /* the same result whichever phone does it, and nothing left to send after */
  eq(K.same(K.merge(B, C, A).tx.map((x) => x.id).sort()), K.same(m.tx.map((x) => x.id).sort())); eq(K.same(K.strip(m)), K.same(K.strip(K.merge(K.strip(m), K.strip(m), K.strip(m)))));
  /* deleted here but changed there: keep it. First login: keep both, account settings win */
  const D = copy(B); D.tx = []; eq(K.merge(B, D, C).tx.map((x) => x.id), ['b', 'e']);
  const F = K.merge(null, Object.assign(copy(B), { income: 5, tx: [tx('z', 9, 'Pan')] }), C); eq([F.tx.length, F.income], [5, 80000]);
  /* two open chats: neither is lost */
  A.chat = [{ text: 'mine', d: '2026-12-30' }]; C.chat = [{ text: 'other', d: '2026-12-30' }]; const G = K.merge(B, A, C); eq([G.chat[0].text, G.old[0].title], ['mine', 'Other']);
  /* private things never leave the phone */
  const S = K.strip(Object.assign(copy(base), { theme: 'dark', apps: { x: 1 }, chat: [{ text: 'HBL alert', secret: 1 }, { img: 'data:x' }, { text: 'hi', d: '2026-12-30' }], old: [{ at: 1, title: 'x', m: [{ text: 'HBL', secret: 1, d: '' }] }] })); eq([S.chat.length, S.old.length, S.theme, S.apps], [1, 0, undefined, undefined]);
});

test('receipt from a photo', () => {
  const it = (n, a, c, q) => ({ name: n, amount: a, category: c, qty: q }), P = (o) => K.photoReceipt(o), g = (r) => r.groups.map((x) => [x.name, x.cat, x.amt]), L = (r) => r.lines.map((x) => [x.n, x.a]), sum = (r) => Math.round(r.groups.reduce((a, x) => a + x.amt, 0) * 100) / 100;
  /* the Metro bill: 13 lines, tax inside the prices, a POS fee, and part of it paid with points */
  const metro = P({ shop: 'METRO', date: '2026-12-26', total: 7667, tax: 307.39, points: 241, extras: [{ name: 'POS Service Fee', amount: 1 }], items: [['OK EGGS WHITE - NORTH X90', 2525.4], ['WALLS DOUBLE CHOCLATE 105ML', 140], ['WALLS CORNETTO CLASSIC 105ML', 280, 2], ['TOMATO PER KG', 185.65, 1.246], ['ONION LOOSE PER KG', 763.48, 5.124], ['PICKLE GARLIC -W-', 235.35, 0.248], ['PICKLE GARLIC -W-', 241.05, 0.254], ['FINE LIFE WHITE SUGAR 1KG', 165], ['MTCHELS JAM STRWBRY 950GM', 805], ['MC S.KERNL BASMTI RICE WH 5KG', 1725], ['NATIONAL BIRYANI MASALA 78G', 285], ['OK WAX POLISH BROWN 45G', 135, 1, 'Shopping'], ['OK SHOE SPONGE', 180, 1, 'Shopping']].map((x) => it(x[0], x[1], x[3] || 'Food', x[2])) });
  eq([metro.total, metro.paid, metro.ok, metro.taxIn, sum(metro)], [7667, 7426, true, true, 7426]); eq(metro.lines.filter((x) => !x.x).length, 13); eq(L(metro).slice(-3), [['POS Service Fee', 1], ['Rounding', 0.07], ['Loyalty points', -241]]); eq(g(metro), [['METRO', 'Food', 7111], ['METRO', 'Shopping', 315]]); eq(metro.groups[0].items[2], ['Walls Cornetto Classic 105ml', 2, 280]); eq(metro.lines[0].n, 'OK Eggs White - North x90');
  /* tax added at the end, service charges, a discount */
  const food = P({ shop: 'Desi Tarka', total: 6618.7, tax: 875.2, extras: [{ name: 'Service Charges', amount: 273.5 }], items: [it('Karahi', 5470, 'Food')] }); eq([food.taxIn, food.ok, L(food)], [false, true, [['Karahi', 5470], ['Service Charges', 273.5], ['Sales tax', 875.2]]]); eq(sum(food), 6618.7);
  eq(L(P({ total: 950, discount: 50, items: [it('Rice', 1000, 'Food')] })), [['Rice', 1000], ['Discount', -50]]);
  /* a line that was missed is said, never hidden */
  const miss = P({ shop: 'Imtiaz', total: 1000, items: [it('Milk', 440, 'Food'), it('Soap', 420, 'Personal')] }); eq([miss.ok, L(miss)[2], sum(miss)], [false, ['Not read clearly', 140], 1000]);
  /* lines that cannot be right are ignored; no total means the sum */
  eq(g(P({ shop: 'Shell', total: 500, items: [it('Petrol', 5000, 'Transport')] })), [['Shell', 'Transport', 500]]); eq(P({ total: 0, items: [it('Tea', 60, 'Odd')] }).total, 60); eq(P({ total: 0, items: [] }).total, 0); eq(g(P({ shop: 'Dvago Pharmacy', total: 900, items: [] }))[0][2], 900);
  /* the lines stay with the record, also after a backup, and go to Excel */
  const st = Object.assign(K.fresh(), { setup: true, tx: [{ id: 'a', t: 'out', amt: 315, name: 'METRO', cat: 'Shopping', d: '2026-12-26', src: 'receipt', rc: 'metro|x', items: metro.groups[1].items }] }), v = K.valid(JSON.parse(JSON.stringify(st))); eq([v.tx[0].items, v.tx[0].rc], [metro.groups[1].items, 'metro|x']); ok(/OK Wax Polish Brown 45g 135; OK Shoe Sponge 180/.test(K.csv(v)));
});
test('the paper is found in a photo, also when it leans and the prices stand apart', () => {
  const { corners, warp, shots } = require('../docs/paper.js'), w = 1200, h = 1500, g = new Uint8Array(w * h).fill(25), lean = 0.08;
  for (let y = 250; y < 1300; y++) for (let x = 0; x < w; x++) { const u = x - (300 + (y - 250) * lean); if (u > 0 && u < 560) g[y * w + x] = 200; if (y > 290 && y < 1260 && (y >> 4) % 2 && ((u > 40 && u < 250) || (u > 430 && u < 520)) && Math.floor(u / 3) % 3 === 0) g[y * w + x] = 60; }
  const q = corners(g, w, h); ok(q); const at = (p, x, y) => Math.abs(p[0] - x) < 60 && Math.abs(p[1] - y) < 90; ok(at(q[0], 330, 280) && at(q[1], 830, 280) && at(q[2], 910, 1270) && at(q[3], 410, 1270), JSON.stringify(q.map((p) => p.map(Math.round))));
  const s = shots(q); eq(s.W, 1000); ok(s.cuts.length >= 2 && s.cuts.length <= 6 && s.cuts[0][0] === 0 && s.cuts[s.cuts.length - 1][1] === s.H); for (let i = 1; i < s.cuts.length; i++) ok(s.cuts[i][0] < s.cuts[i - 1][1] - 40);
  const a = warp(g, w, h, q, 200, 300, 0, 300); eq(a.length, 60000); ok(a.filter((v) => v > 200).length > 30000); eq(corners(new Uint8Array(w * h).fill(120), w, h), null); ok(shots([[0, 0], [100, 0], [100, 3000], [0, 3000]]).cuts.length <= 6);
});
test('Hindi letters to Roman Urdu', () => { for (const [a, b] of [['सबसे ज़्यादा', 'sabse zyada'], ['करनी है', 'karni hai'], ['सब कुछ जीरो कर दो', 'sab kuch zero kar do'], ['आज 500 का पेट्रोल डलवाया', 'aaj 500 ka petrol dalwaya'], ['कितने पैसे बचे', 'kitne paise bache'], ['फूडपांडा से 850 का बर्गर मंगवाया', 'Foodpanda se 850 ka burger mangawaya']]) eq(K.roman(a).trim(), b); });

test('money planning is never written as spending', () => {
  const s = Object.assign(K.fresh(), { setup: true, income: 100000, goal: 10000, bills: [{ id: 'r', name: 'Rent', amt: 30000, day: 5 }] }), d = '2027-01-01', p = (t) => K.parse(t, s, d);
  for (const t of ['mew year ka plan kea hona cheya', 'new year ka plan kya hona chahiye', 'yar sab manage krna properly is saal', 'make me a plan for the year', 'best saving advice', 'is saal kitna bacha sakta hun', 'budget plan banao', 'emergency fund kaise banaun', 'paise kaise manage karun', 'give me the best money advice']) eq(p(t).do, 'coach', t);
  for (const [t, n, m] of [['mujhe 500000 bachane hain is saal', 500000, 12], ['umrah ke liye 400000 jama karne hain 10 mahine mein', 400000, 10], ['car leni hai 1500000 ki kaise bachaun', 1500000, 0], ['i want to save 60000 in 6 months', 60000, 6]]) { const r = p(t); eq([r.do, r.target, r.months], ['coach', n, m], t); }
  eq(p('save 5000').do, 'save'); eq(p('5000 bachat mein daal do').do, 'save'); eq(p('paise bacha liye 2000').do, 'save'); eq(p('new year party 5000').do, 'spend'); eq(p('saal ki fees 12000 di').do, 'spend'); eq(p('goal 30000 kar do').do, 'goal'); eq(p('kitni bachat hai').do, 'savings'); eq(p('laptop lena hai 150000').do, 'plan');
  const y = K.yearPlan(s, d, {}); eq([y.suggestedSaving, y.suggestedInAYear, y.billsEachMonth, y.monthsLeftThisYear, y.monthlyLiving, y.emergencyFundThreeMonths, y.monthsToEmergencyFund], [20000, 240000, 30000, 12, 90000, 270000, 14]);
  const g = K.yearPlan(s, d, { target: 60000, months: 6 }); eq([g.neededEachMonth, g.possible], [10000, true]); eq(K.yearPlan(s, d, { target: 1500000 }).possible, false);
  /* never more than half of what is left after bills */
  eq(K.yearPlan(Object.assign({}, s, { income: 40000, goal: 0 }), d, {}).suggestedSaving, 5000); for (let i = 0; i < 6; i++) for (const l of ['ur', 'en']) { const w = K.tipWords(y, l, i); if (/undefined|NaN/.test(w) || w.split('\n').length !== 6 || w === K.tipWords(y, l, i + 1)) throw new Error(w); } eq(p('best saving advice').tip, 1); eq(p('new year ka plan').tip, undefined);
  for (const l of ['ur', 'en']) for (const o of [{}, { target: 60000, months: 6 }, { target: 9e6 }]) { const w = K.planWords(K.yearPlan(s, d, o), l); if (/undefined|NaN|null/.test(w) || w.split('\n').length < 5) throw new Error(w); }
});

test('the language of a message is found by itself', () => {
  for (const t of ['I spent 500 on petrol', 'can I afford a new phone', 'paid rent 30000', 'delete the last one', 'uber to office 650', 'movie with friends 1500', 'give me a saving plan']) eq(K.lang(t), 'en', t);
  for (const t of ['aaj 500 ka petrol dalwaya', 'is saal kitna bacha', 'do chai 200 ki', 'kya scene hai', 'mera hisab batao', 'yar mood kharab hai', 'آج 500 کا پیٹرول', 'आज 500 का पेट्रोल', 'please chai delete kar do']) eq(K.lang(t), 'ur', t);
  for (const t of ['yes', 'ok', '500 petrol', 'thanks', 'hi']) eq(K.lang(t), '', t);
});

test('rent and bills are asked for, one answer can hold many, and nothing is written as spent', () => {
  const s = Object.assign(K.fresh(), { setup: true, income: 190000 }), p = (t, ctx, bills) => K.parse(t, Object.assign({}, s, { ctx, bills: bills || [] }), '2027-01-01'), ask = { ask: 'bills', want: ['Rent'] };
  eq(p('rent and bills deyny hy'), { do: 'billask', want: ['Rent'], any: true }); eq(p('bijli ka bill dena hai').want, ['Bijli bill']); eq(p('ghar ka kiraya dena hai har mahine').want, ['Rent']); eq(p('rent dena hai', null, [{ id: 'a', name: 'Rent', amt: 30000, day: 5 }]).do, 'bills');
  for (const t of ['bills kitne baqi hain', 'rent de diya', 'rent 30000', 'dost ko paise dene hain', 'gas dalwani hai']) ok(p(t).do !== 'billask', t);
  eq(p('rent 35 hazar bijli 9 hazar net 3000', ask).list, [{ name: 'Rent', amt: 35000 }, { name: 'Bijli bill', amt: 9000 }, { name: 'Internet bill', amt: 3000 }]); eq(p('30000', ask).list, [{ name: 'Rent', amt: 30000 }]); eq(p('30000 8000 2000', { ask: 'bills', want: ['Rent', 'Bijli bill', 'Gas bill'] }).list.map((x) => x.amt), [30000, 8000, 2000]);
  eq(p('kiraya 25000, bijli 7000, maid 4000', ask).list.map((x) => x.name), ['Rent', 'Bijli bill', 'Maid']); eq(p('rent 30k aur bijli bhi hai', ask).more, ['Bijli bill']); eq(p('bijli gas aur internet', ask).want, ['Rent', 'Bijli bill', 'Gas bill', 'Internet bill']);
  const pairs = (t) => p(t, ask).list.map((x) => x.name + ' ' + x.amt).join(', ');
  for (const [a, b] of [['rent 45000 bijli 12000 aur gas bhi hai', 'Rent 45000, Bijli bill 12000'], ['45000 rent, 12000 bijli', 'Rent 45000, Bijli bill 12000'], ['45000 rent 12000 bijli aur 3000 net', 'Rent 45000, Bijli bill 12000, Internet bill 3000'], ['ghar ka kiraya 45,000 hai aur bijli ka bill 12,000 aata hai', 'Rent 45000, Bijli bill 12000'], ['rent 45 hazar, bijli 12 hazar, maid 5 hazar', 'Rent 45000, Bijli bill 12000, Maid 5000'], ['bijli aur gas, rent 30000', 'Rent 30000'], ['rent 30k bijli 8k', 'Rent 30000, Bijli bill 8000'], ['rent is 50000 and electricity is 10000', 'Rent 50000, Bijli bill 10000'], ['school fees 12000 net 2500', 'School fees 12000, Internet bill 2500'], ['rent 30000 har mahine 5 tareekh ko', 'Rent 30000']]) eq(pairs(a), b, a);
  eq(p('bijli aur gas, rent 30000', ask).more, ['Bijli bill', 'Gas bill']); eq(p('rent and bills deyny hy', ask), { do: 'billask', want: ['Rent'], any: true });
  for (const t of ['bas itne hi', 'koi bill nahi', 'nahi', 'that is all']) eq(p(t, ask).do, 'billdone', t); eq(p('pata nahi', ask).do, 'billguess'); eq(p('burger 900 khaya', ask).do, 'spend'); eq(p('500 petrol', ask).do, 'spend');
});

const IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ', AN = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) ';
test('the right way to the Home Screen for every phone and browser', () => {
  const w = (ua, t, m) => K.where(ua, t || 5, m), s = (o) => o.steps[0][1];
  for (const [ua, app, icon] of [[IP + 'Version/27.1 Mobile/15E148 Safari/604.1', 'Safari', 'page'], [IP + 'Version/26.4 Mobile/15E148 Safari/604.1', 'Safari', 'dots'], [IP.replace('18_7', '17_5') + 'Version/17.5 Mobile/15E148 Safari/604.1', 'Safari', 'share'], [IP + 'CriOS/143.0.0.0 Mobile/15E148 Safari/604.1', 'Chrome', 'share'], [IP + 'FxiOS/146.0 Mobile/15E148 Safari/605.1.15', 'Firefox', 'lines'], [IP + 'Version/18.0 EdgiOS/143.0 Mobile/15E148 Safari/605.1.15', 'Edge', 'lines'], [IP + 'Version/18.0 Mobile/15E148 Safari/604.1 OPT/6.0', 'Opera', 'dots']]) { const o = w(ua); eq([o.os, o.app, s(o), !!o.copy], ['ios', app, icon, false], ua); }
  for (const [ua, app] of [[AN + 'Chrome/143.0.0.0 Mobile Safari/537.36', 'Chrome'], [AN + 'SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', 'Samsung Internet'], [AN + 'Chrome/143.0.0.0 Mobile Safari/537.36 EdgA/143.0', 'Edge'], [AN + 'Chrome/143.0.0.0 Mobile Safari/537.36 OPR/92.0', 'Opera'], ['Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0', 'Firefox']]) { const o = w(ua); eq([o.os, o.app, !!o.chrome, o.steps.length], ['android', app, false, 3], ua); }
  for (const [ua, app] of [[AN + 'Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 XiaoMi/MiuiBrowser/14.2', 'Mi Browser'], [AN.replace('; K)', '; Infinix X6; wv)') + 'Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 Instagram 400.0', 'Instagram'], [AN.replace('; K)', '; K; wv)') + 'Chrome/143 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/500]', 'Facebook'], [AN.replace('; K)', '; K; wv)') + 'Chrome/143 Mobile Safari/537.36', 'another app']]) { const o = w(ua); eq([o.app, o.chrome], [app, true], ua); }
  for (const [ua, app] of [[IP + 'Mobile/15E148 Instagram 400.0', 'Instagram'], [IP + 'Mobile/15E148 [FBAN/FBIOS;FBAV/500]', 'Facebook'], [IP + 'Mobile/15E148', 'another app'], [IP + 'GSA/400 Mobile/15E148 Safari/604.1', 'the Google app']]) { const o = w(ua); eq([o.app, o.copy, o.inside], [app, true, true], ua); }
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15'; eq([w(mac, 5, true).phone, s(w(mac, 5, true))], ['iPad', 'share']); eq(K.where(mac, 0, true).os, 'desk'); eq(w('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143 Safari/537.36').os, 'desk');
});

test('salary, rent and bills in one message', () => {
  const s = Object.assign(K.fresh(), { setup: true, income: 80000 }), p = (t, ctx, bills) => K.parse(t, Object.assign({}, s, { ctx, bills: bills || [] }), '2027-01-01'), f = (r) => [r.do, r.pay, (r.list || []).map((x) => x.name + ' ' + x.amt).join(', ')], ask = { ask: 'bills', want: ['Rent'] };
  for (const c of [null, ask]) for (const [t, pay, l] of [['salary 100000, rent 30000, bijli 8000', 100000, 'Rent 30000, Bijli bill 8000'], ['meri salary 1 lakh hai, rent 30000 aur bijli 8000', 100000, 'Rent 30000, Bijli bill 8000'], ['rent 30000, bijli 8000, salary 150,000', 150000, 'Rent 30000, Bijli bill 8000'], ['my salary is 200000 and rent is 50000', 200000, 'Rent 50000']]) eq(f(p(t, c)), ['billset', pay, l], t);
  for (const t of ['rent 30000, bijli 8000, gas 2000', 'rent 30000, bijli 8000, gas 2000 har mahine']) eq(f(p(t)), ['billset', undefined, 'Rent 30000, Bijli bill 8000, Gas bill 2000'], t);
  /* paid today, one bill only, or already known: as before */
  eq(p('rent 30000 aur bijli 8000 de diye').do, 'spend'); eq(p('rent 30000').do, 'spend'); eq(p('bijli 8000 gas 2000', null, [{ id: 'a', name: 'Bijli bill', amt: 8000, day: 5 }]).do, 'spend'); eq(p('salary 100000').do, 'income'); eq(p('salary aa gayi 100000').do, 'income'); eq(p('burger 900 aur petrol 500').do, 'spend');
});

test('a committee every month, and no code in the chat', () => {
  const s = Object.assign(K.fresh(), { setup: true }), p = (t) => K.parse(t, s, '2027-01-01'), f = (r) => [r.do, r.name, r.amt];
  for (const t of ['yar commette 20000 deyta har month', 'main 20000 committee deta hun har month', 'committee 20000 har mahine', 'kameti 20000 monthly', 'har mah 20000 ki comittee deta hoon']) eq(f(p(t)), ['billadd', 'Committee', 20000], t);
  eq(f(p('gym 3000 har month')), ['billadd', 'Gym', 3000]); eq(f(p('school van 5000 har mahine')), ['billadd', 'School van', 5000]); eq(p('committee 20000').do, 'spend'); eq(p('freelance se 20000 har month aate hain').do, 'incomeplan');
  const bad = 'Rs 20,000 ki committee? Wah.\n{"intent": "plan", "reply": "Rs 20,000", "actions": [{"type": "bill"}]}';
  eq(K.wordsOnly(bad), 'Rs 20,000 ki committee? Wah.'); eq(K.wordsOnly('Acha\n```json\n{"a"'), 'Acha'); eq(K.wordsOnly('Chai 50, theek hai?'), 'Chai 50, theek hai?');
  const v = K.valid(Object.assign({}, s, { chat: [{ text: 'hi {"reply": "x"}' }, { k: 1, text: bad }, { k: 1, text: '{"intent": "chat", "reply": "Salam\\nji"}' }], old: [{ at: 1, title: 'a', m: [{ k: 1, text: bad }] }] }));
  eq(v.chat.map((m) => m.text), ['hi {"reply": "x"}', 'Rs 20,000 ki committee? Wah.', 'Salam\nji']); eq(v.old[0].m[0].text, 'Rs 20,000 ki committee? Wah.');
});

test('han bhai is talk, not a purchase', () => {
  const s = Object.assign(K.fresh(), { setup: true }); for (const t of ['han bhai', 'ok bhai', 'bhai', 'suno bhai', 'acha yar bhai']) eq(K.parse(t, s, '2027-01-01').do, 'unsure', t);
  eq(K.parse('bhai ko 500 diye', s, '2027-01-01').do, 'spend'); eq(K.parse('burger', s, '2027-01-01').do, 'askamount'); eq(K.parse('yar chai', s, '2027-01-01').do, 'askamount');
});

test('the month follows the calendar, whatever the payday is', () => {
  const s = Object.assign(K.fresh(), { setup: true, income: 190000, goal: 40000, payday: 7, plans: { '2026-12-07': { income: 190000, goal: 40000 } } });
  const c = K.cycle(s, '2027-01-01', 0); eq([c.name, c.start, c.end, c.days], ['January', '2027-01-01', '2027-02-01', 31]); eq(K.cycle(s, '2027-01-01', -1).name, 'December'); eq(K.cycle(s, '2026-12-31', 0).name, 'December');
  s.tx = [{ id: 'a', t: 'out', amt: 500, name: 'Chai', cat: 'Food', d: '2026-12-31' }]; eq([K.summary(s, '2027-01-01', 0).spent, K.summary(s, '2027-01-01', -1).spent, K.summary(s, '2027-01-01', -1).income], [0, 500, 190000]);
  /* a bill that was to start with the month of 7 January is for January now */
  s.bills = [{ id: 'b', name: 'Rent', amt: 30000, day: 5, from: '2027-01-07' }]; eq(K.summary(s, '2027-01-01', 0).bills[0].later, false); s.bills[0].from = '2027-02-01'; eq(K.summary(s, '2027-01-01', 0).bills[0].later, true);
  eq(K.valid(Object.assign({}, s, { byPay: 1 })).byPay, false);
});
test('a bill that is still to be paid goes to the bills', () => {
  const s = Object.assign(K.fresh(), { setup: true, income: 190000 }), f = (t) => { const r = K.parse(t, s, '2027-01-01'); return [r.do, r.name, r.amt, r.day]; };
  for (const t of ['bijli ka bill 36723 aaya hai 13 tareekh tak dena hai', 'iesco bill 36723 due 13 jan', 'electricity bill 36,723 due on 13 january', 'bijli bill 36723 last date 13 jan']) eq(f(t), ['billadd', 'Bijli bill', 36723, 13], t);
  eq(f('gas ka bill 5000 abhi dena hai'), ['billadd', 'Gas bill', 5000, 0]); for (const t of ['bijli ka bill 8000 diya', 'bijli bill 8000', 'gas bill 3000 paid', 'light 500']) eq(f(t)[0], 'spend', t); eq(f('bijli ka bill kitna dena hai?')[0] === 'billadd', false);
});

test('a day or month in the message is a date, never money', () => {
  const T1 = '2027-01-01', s = Object.assign(K.fresh(), { setup: true, income: 190000 }), f = (t, d) => { const r = K.parse(t, s, d || T1); return r.do === 'spend' ? [r.items.map((x) => [x.name, x.amt, x.d]), !!r.noDay] : [r.do, r.kind, r.amt, r.d]; };
  eq(f('20 december ko 5000 ki shopping'), [[['Shopping', 5000, '2026-12-20']], false]); eq(f('25 dec 900 burger'), [[['Burger', 900, '2026-12-25']], false]); eq(f('dec 25 burger 900'), [[['Burger', 900, '2026-12-25']], false]); eq(f('15 tareekh ko 700 chai'), [[['Chai', 700, '2026-12-15']], false]); eq(f('15 tareekh ko 700 chai', '2027-01-20'), [[['Chai', 700, '2027-01-15']], false]);
  eq(f('december mein 3000 petrol'), [[['Petrol', 3000, '2026-12-31']], true]); eq(f('last month 5000 shopping'), [[['Shopping', 5000, '2026-12-31']], true]); eq(f('5 november 2026 ko 1200 ki dawai'), [[['Dawai', 1200, '2026-11-05']], false]); eq(f('chai 50 aur petrol 2000 20 december ko'), [[['Chai', 50, '2026-12-20'], ['Petrol', 2000, '2026-12-20']], false]);
  const b = K.parse('pichle mahine 8000 ka bijli bill diya', s, T1); eq([b.do, b.items[0].amt, b.items[0].d], ['spend', 8000, '2026-12-31']); eq(f('december ki salary 150000 thi'), ['income', 'salary', 150000, '2026-12-31']);
  for (const t of ['burger 900', 'kal 300 ki sabzi', 'chai 50', 'salary 90000', 'committee 20000 har month 5 tareekh', 'bijli ka bill 36723 13 jan tak dena hai', 'pichle mahine kitna kharch hua', 'january mein 500 chai', 'mar gaya 500 ka petrol', 'may i buy shoes 3000']) eq(K.pastDate(t, T1), null, t);
  eq(K.parse('iesco bill 36723 due 13 jan', s, T1).do, 'billadd'); eq(K.parse('committee 20000 har month 5 tareekh', s, T1).do, 'billadd');
});
test('years, months and the income of a month that is over', () => {
  const T1 = '2027-01-01', s = Object.assign(K.fresh(), { setup: true, income: 190000, goal: 40000, plans: { '2026-12-07': { income: 190000, goal: 40000 } } });
  eq(K.yearsOf(s, T1), [2026, 2027]); eq(K.yearsOf(Object.assign(K.fresh(), {}), T1), [2027]); s.years = [2025]; eq(K.yearsOf(s, T1), [2025, 2026, 2027]);
  const y = K.yearOf(s, T1, 2026); eq([y.length, y[11].off, y[11].any, y[0].off, y[0].any], [12, -1, true, -12, false]); eq(K.yearOf(s, T1, 2027).map((x) => x.ahead), [false].concat(Array(11).fill(true)));
  K.setPastIncome(s, T1, -1, 150000); eq([K.summary(s, T1, -1).income, K.summary(s, T1, 0).income, s.income, Object.keys(s.plans)], [150000, 190000, 190000, ['2026-12-07']]); K.setPastIncome(s, T1, -3, 90000); eq([K.summary(s, T1, -3).income, K.summary(s, T1, -3).c.name], [90000, 'October']);
  s.tx = [{ id: 'q', t: 'in', kind: 'salary', amt: 1, name: 'Salary', d: '2026-12-05' }, { id: 'w', t: 'in', kind: 'extra', use: 'spend', amt: 10000, name: 'Bonus', d: '2026-12-06' }]; K.setPastIncome(s, T1, -1, 160000); eq([K.summary(s, T1, -1).income, s.tx.length, s.tx[0].amt], [160000, 2, 150000]);
});
