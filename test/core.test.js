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
  const s = Object.assign(K.fresh(), { payday: 25 }); eq(K.cycle(s, T, 0), { start: '2026-12-25', end: '2027-01-25', name: 'January', year: 2027, days: 31 });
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
