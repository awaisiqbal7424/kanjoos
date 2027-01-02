/* Kanjoos: money logic. No screen code here, so it can be tested on its own. */
(function (root) {
'use strict';
const CATS = ['Food', 'Transport', 'Bills', 'Shopping', 'Family', 'Health', 'Personal', 'Other'];
const WORDS = {
  Food: 'lays sting chai tea coffee food khana khaana lunch dinner breakfast nashta burger biryani pizza sabzi sabzee grocery groceries foodpanda milk doodh egg eggs anday anda bread roti naan atta flour rice chawal daal meat gosht chicken fruit phal cake mithai shawarma karahi snacks juice pani water restaurant cafe hotel dahi yogurt cheeni sugar ghee butter cheese biscuit biscuits chips cola pepsi kfc mcdonalds kulfi icecream ice samosa pakora paratha daig nihari haleem sweets tiffin چائے کھانا کھانے سبزی دودھ روٹی انڈے گوشت ناشتہ پھل پانی',
  Transport: 'petrol fuel diesel cng careem uber indrive yango bus metro rickshaw taxi cab kiraya fare parking toll train ticket bike car gari driver service tyre puncture mechanic پٹرول پیٹرول رکشہ کرایہ گاڑی بس',
  Bills: 'bill bills bijli electricity gas sui internet wifi ptcl rent load balance recharge jazz zong ufone telenor netflix youtube spotify subscription iesco lesco بل بجلی گیس کرایہ_مکان',
  Shopping: 'shoes jootay joote kapray kapre clothes clothing shirt pant jeans suit daraz shopping shampoo soap sabun mobile phone charger watch bag perfume makeup detergent surf toothpaste tissue کپڑے جوتے شاپنگ',
  Family: 'ammi abbu mama papa behen bhai sister brother family ghar school fees fee kids bacha bachay gift eidi shaadi امی ابو بہن بھائی گھر فیس',
  Personal: 'cigarette cigarettes sutta smoke smoking vape paan pan naswar salon barber haircut parlour parlor cinema movie film game games pubg party outing trip hotel_stay سگریٹ پان',
  Health: 'doctor medicine dawai dawa hospital clinic pharmacy test gym dvago panadol checkup dentist tablets injection دوائی ڈاکٹر ہسپتال'
};
const LOOK = {};
for (const c in WORDS) for (const w of WORDS[c].split(' ')) if (!LOOK[w]) LOOK[w] = c;
const FILL = new Set(('karni karna karne krni krna krne krny leni lena lene deni dena dene hy laga lagi lagay want wanna going gonna plan planning soch sochraha tum itna itni mazak chahta chahti yar mae ach pasia lagy lagay laya layi laye lae woh wo jo yeh ye us uss iss yaar ura uraa uda udaa uraye udaye i we me my hi hello hey hii helo salam salaam assalam alaikum aoa sir bro bhai_jan sath saath raat subah dopahar shaam sham tonight morning evening night around almost taqreeban approx taqriban sirf_ hum humne ham hamne maine_ kiye_ khatam_ apne apni apna liay lya piyi pii kha pi_ lay leay thaa thi_ raha rahi gya gyi kr kar krdiye krdia diay dye kahin kisi jagah kahi aata aati aate karta karti karte chala chali piya. piya peya pia pi piye pee piyi khaya khaai khai khaye khayi kharida khareeda khareedi khareede kharidi liye karwaya karwai bharwaya dalwaya ach aj aaj ajj yaar bhai_ please plz ok okay so then it is was were are am been this that there some more im jo woh wo ye yeh ab phir tou toh to_ na nahi han haan ji put record write likho likh note log have had with bheje bheja bheji sent cheez cheezein  mera meri mere maine mene ne ka ki ke ko k ky rs rs. pkr rupay rupaye rupees rupee rupiya pe par per mein main me in for on at of the a an to from se say tak spent spend paid pay bought buy got gave diya diye diyay dia de di kharch kharcha kharche kiya kiye kia kie laga lage lagay hua hue huay gaye gaya gayi gai ho hai hain tha the thi aur and or plus add save_it wala wali walay liya liye lia li aaj today kal yesterday abhi now just only sirf bhi worth cost costs costed total amount '
  + 'کا کی کے کو پر میں سے اور نے دیا دیے دی خرچ کیا کیے ہوا ہوئے گئے گیا روپے روپیہ لیا لی آج کل تک ہے ہیں تھا').split(/\s+/));
const NUMW = { ek: 1, aik: 1, one: 1, do: 2, two: 2, teen: 3, three: 3, char: 4, chaar: 4, four: 4, panch: 5, paanch: 5, five: 5, che: 6, chay: 6, chhe: 6, six: 6, saat: 7, sat: 7, seven: 7, aath: 8, ath: 8, eight: 8, nau: 9, no: 9, nine: 9, das: 10, dus: 10, ten: 10, gyara: 11, barah: 12, bara: 12, pandra: 15, pandrah: 15, fifteen: 15, bees: 20, bis: 20, twenty: 20, pachees: 25, pachis: 25, tees: 30, thirty: 30, chalis: 40, chalees: 40, forty: 40, pachas: 50, pachaas: 50, fifty: 50, dedh: 1.5, dhai: 2.5, adha: 0.5,
  'ایک': 1, 'دو': 2, 'تین': 3, 'چار': 4, 'پانچ': 5, 'چھ': 6, 'سات': 7, 'آٹھ': 8, 'نو': 9, 'دس': 10, 'پندرہ': 15, 'بیس': 20, 'پچیس': 25, 'تیس': 30, 'چالیس': 40, 'پچاس': 50, 'ڈیڑھ': 1.5, 'ڈھائی': 2.5 };
const MULT = { sau: 100, so: 100, hundred: 100, hazar: 1000, hazaar: 1000, hzar: 1000, thousand: 1000, k: 1000, lakh: 100000, lac: 100000, lacs: 100000, crore: 10000000, 'سو': 100, 'ہزار': 1000, 'لاکھ': 100000 };
const UNIT = 'kg|kgs|g|gm|gram|grams|l|ltr|litre|litres|liter|liters|ml|km|pcs|pc|piece|pieces|dozen|darjan|min|mins|minutes|hours|am|pm|baje|%|percent|din|days|mahine|months';

const cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
const MONEY = /(?:pkr|rs\.?|rupees)\s*:?\s*(\d[\d,]*(?:\.\d{1,2})?)|(\d[\d,]*(?:\.\d{1,2})?)\s*(?:pkr|rs\b|rupees)/gi;
/* ---------- the currency the person counts in ---------- */
/* code: [name, symbol, feel, rough rate in PKR, decimals, words people use, unit, units]
   feel: what costs 100 in Pakistan feels like 100 / feel here. Jokes, tips and limits are sized with it. The rough rate is never used for money, only to
   show an example and to tell "280" (a rate) from "5600" (a total) */
const MANY = {
  PKR: ['Pakistani Rupee', 'Rs', 1, 1, 0, 'rs pkr rupay rupaye rupaya rupees rupee', 'rupee', 'rupees'],
  AED: ['UAE Dirham', 'AED', 20, 76, 2, 'aed dhs dh dirham dirhams', 'dirham', 'dirhams'], SAR: ['Saudi Riyal', 'SAR', 20, 75, 2, 'sar sr riyal riyals', 'riyal', 'riyals'],
  QAR: ['Qatari Riyal', 'QAR', 20, 77, 2, 'qar qr riyal riyals', 'riyal', 'riyals'], OMR: ['Omani Rial', 'OMR', 200, 730, 3, 'omr rial rials', 'rial', 'rials'],
  KWD: ['Kuwaiti Dinar', 'KWD', 200, 910, 3, 'kwd kd dinar dinars', 'dinar', 'dinars'], BHD: ['Bahraini Dinar', 'BHD', 200, 745, 3, 'bhd bd dinar dinars', 'dinar', 'dinars'],
  USD: ['US Dollar', '$', 100, 281, 2, 'usd dollar dollars bucks', 'dollar', 'dollars'], GBP: ['British Pound', '£', 100, 375, 2, 'gbp pound pounds quid', 'pound', 'pounds'], EUR: ['Euro', '€', 100, 328, 2, 'eur euro euros', 'euro', 'euros'],
  CAD: ['Canadian Dollar', 'C$', 100, 203, 2, 'cad dollar dollars', 'dollar', 'dollars'], AUD: ['Australian Dollar', 'A$', 100, 186, 2, 'aud dollar dollars', 'dollar', 'dollars'], NZD: ['New Zealand Dollar', 'NZ$', 100, 163, 2, 'nzd dollar dollars', 'dollar', 'dollars'],
  INR: ['Indian Rupee', '₹', 2, 3.1, 0, 'inr rs rupay rupaye rupaya rupees rupee', 'rupee', 'rupees'], BDT: ['Bangladeshi Taka', '৳', 2, 2.3, 0, 'bdt tk taka', 'taka', 'taka'], NPR: ['Nepali Rupee', 'NPR', 2, 1.95, 0, 'npr rs rupay rupaye rupaya rupees rupee', 'rupee', 'rupees'], LKR: ['Sri Lankan Rupee', 'LKR', 1, 0.92, 0, 'lkr rs rupay rupaye rupaya rupees rupee', 'rupee', 'rupees'], AFN: ['Afghan Afghani', 'AFN', 2, 4.2, 0, 'afn afghani afghanis', 'afghani', 'afghanis'],
  MYR: ['Malaysian Ringgit', 'RM', 20, 68, 2, 'myr rm ringgit', 'ringgit', 'ringgit'], SGD: ['Singapore Dollar', 'S$', 100, 218, 2, 'sgd dollar dollars', 'dollar', 'dollars'], THB: ['Thai Baht', '฿', 5, 8.8, 0, 'thb baht', 'baht', 'baht'],
  CNY: ['Chinese Yuan', 'CN¥', 20, 40, 2, 'cny rmb yuan', 'yuan', 'yuan'], HKD: ['Hong Kong Dollar', 'HK$', 20, 36, 2, 'hkd dollar dollars', 'dollar', 'dollars'], JPY: ['Japanese Yen', '¥', 1, 1.8, 0, 'jpy yen', 'yen', 'yen'], KRW: ['South Korean Won', '₩', 0.1, 0.2, 0, 'krw', 'won', 'won'],
  TRY: ['Turkish Lira', '₺', 5, 6.6, 2, 'try lira liras tl', 'lira', 'lira'], CHF: ['Swiss Franc', 'CHF', 100, 350, 2, 'chf franc francs', 'franc', 'francs'], SEK: ['Swedish Krona', 'SEK', 10, 30, 2, 'sek krona kronor', 'krona', 'kronor'], NOK: ['Norwegian Krone', 'NOK', 10, 28, 2, 'nok krone kroner', 'krone', 'kroner'], DKK: ['Danish Krone', 'DKK', 10, 44, 2, 'dkk krone kroner', 'krone', 'kroner'], ZAR: ['South African Rand', 'ZAR', 10, 17, 2, 'zar rand', 'rand', 'rand']
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), CUR = {};
for (const k in MANY) { const m = MANY[k]; CUR[k] = { code: k, name: m[0], sym: m[1], f: m[2], r: m[3], dec: m[4], words: m[5].split(' '), one: m[6], many: m[7] }; }
let C = CUR.PKR; const OWN = {};
/* every screen and both brains read the currency from here */
function setCur(code) {
  C = CUR[code] || CUR.PKR; if (OWN[C.code]) return C;
  const s = esc(C.sym.toLowerCase()), w = C.words.join('|'), letters = /^[a-z]+$/i.test(C.sym), sign = letters ? '' : '|' + s + (C.sym.length > 1 && /\$$/.test(C.sym) ? '|\\$' : '');
  OWN[C.code] = { pre: new RegExp('(?:\\b(?:' + w + ')\\b\\.?' + sign + ')\\s*(?=\\d)', 'g'), post: new RegExp('(\\d(?:[\\d.]*)(?: ?k\\b)?)\\s*(?:(?:' + w + ')\\b\\.?' + sign + ')', 'g'), word: new RegExp('^(?:' + w + ')$'), hide: new RegExp(esc(C.sym) + '\\s?-?\\d[\\d,.]*\\d|' + esc(C.sym) + '\\s?\\d', 'g'), bare: new RegExp('((?:' + esc(C.sym) + '|' + C.code + ')\\s?-?)?\\b(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?)\\b', 'gi'), tag: new RegExp('(?:' + esc(C.sym) + '|' + C.code + ')\\s?-?(\\d[\\d,]*(?:\\.\\d+)?)', 'gi'),
    money: C.code === 'PKR' ? MONEY : new RegExp('(?:\\b(?:' + w + ')\\b\\.?' + sign + ')\\s*:?\\s*(\\d[\\d,]*(?:\\.\\d{1,3})?)|(\\d[\\d,]*(?:\\.\\d{1,3})?)\\s*(?:(?:' + w + ')\\b' + sign + ')', 'gi') }; return C;
}
const ownCur = () => OWN[C.code], home = () => C.code === 'PKR', gap = () => /[a-z]$/i.test(C.sym) ? ' ' : '';
/* round to what can be paid: whole rupees, cents, or fils */
const rnd = (n) => { const p = Math.pow(10, C.dec); return Math.round(n * p) / p; }, exact = (n) => { const p = Math.pow(10, Math.max(2, C.dec)); return Math.round(n * p) / p; }, flo = (n) => C.dec ? Math.floor(exact(n) * Math.pow(10, C.dec)) / Math.pow(10, C.dec) : Math.floor(n);
/* u(500): what 500 rupees feels like in this currency */
const u = (n) => Math.round(n / C.f * 100) / 100, tick = () => C.f >= 200 ? 0.1 : C.f >= 10 ? 1 : C.f >= 2 ? 5 : 10 / C.f;
const low = (n) => exact(Math.floor(n / tick() + 1e-9) * tick()), near5 = (n, by) => { const s = Math.max(u(by), C.f >= 200 ? 0.5 : C.f >= 10 ? 1 : 0); return Math.max(0, exact(Math.round(n / s) * s)); }, up = (n, by) => { const s = Math.max(u(by), C.f >= 200 ? 0.1 : C.f >= 10 ? 1 : 0); return exact(Math.ceil(n / s - 1e-9) * s); };
const digits = (v) => v.toLocaleString('en-US', C.dec ? { minimumFractionDigits: Number.isInteger(v) ? 0 : C.dec, maximumFractionDigits: C.dec } : undefined), num = (n) => digits(rnd(n)), raw = (n) => C.dec ? num(n) : n.toLocaleString('en-US');
const fmt = (n) => { const v = rnd(Math.abs(n)); return (n < 0 && v ? '-' : '') + C.sym + gap() + digits(v); };
/* examples like "500 petrol" and words like "rupees" follow the currency */
const eg = (t) => home() ? t : String(t).replace(/\d[\d,]*/g, (m) => { const n = Number(m.replace(/,/g, '')); return n < 50 ? m : /,/.test(m) ? num(u(n)) : String(u(n)); });
const unit = (t) => C.one === 'rupee' ? t : String(t).replace(/\brupees\b/g, C.many).replace(/\b(rupee|rupaya|rupaye|rupay)\b/g, C.one).replace(/\bRupees\b/g, cap(C.many));
/* "20 dollars", "AED 50": money of another country. Codes count only beside the number, because "sar" is also a head */
function foreign(text) {
  const t = ' ' + String(text).toLowerCase() + ' ', O = ['USD', 'GBP', 'EUR', 'SAR', 'AED'].concat(Object.keys(CUR)), N = '\\d[\\d.,]*(?: ?k| hazar| sau)?';
  for (const k of O) { const c = CUR[k]; if (c === C) continue; const w = c.words.filter((x) => !C.words.includes(x) && !(x.length < 3 && !['rs', 'rm'].includes(x)) && x !== 'try'); if (!w.length) continue; const long = w.filter((x) => x.length > 4), s = /^[a-z]+$/i.test(c.sym) || (c.sym === '$' && /\$$/.test(C.sym)) ? '' : '|' + esc(c.sym.toLowerCase());
    if (new RegExp('(?:\\b(?:' + w.join('|') + ')\\b\\.?' + s + ') ?' + N + '|' + N + ' ?(?:(?:' + w.join('|') + ')\\b' + s + ')' + (long.length ? '|\\b(?:' + long.join('|') + ')\\b' : '')).test(t)) return c; }
  return null;
}
/* all money in the records, one amount after the other, each with its own key */
function walk(st, fn) {
  for (const k of ['income', 'goal', 'limit']) if (st[k]) st[k] = fn(k, st[k]); for (const k of ['save', 'price']) if (st.calc && st.calc[k]) st.calc[k] = fn('calc:' + k, st.calc[k]);
  for (const g of ['extras', 'bills', 'tx']) (st[g] || []).forEach((x) => { x.amt = fn(g + ':' + x.id, x.amt); (x.items || []).forEach((i, n) => { if (i[2]) i[2] = fn(g + ':' + x.id + ':' + n, i[2]); }); });
  for (const d in st.plans || {}) for (const k of ['income', 'goal', 'more']) if (st.plans[d] && st.plans[d][k]) st.plans[d][k] = fn('plan:' + d + ':' + k, st.plans[d][k]);
}
/* from now on everything is in another currency. by: 0 = the numbers stay, otherwise each amount is multiplied. Returns what is needed to undo it exactly */
function switchCur(st, code, by) {
  const was = st.cur || 'PKR', m = {}; st.cur = code; setCur(code); st.rates = {}; if (!by) return { was, now: code, by: 0 };
  const least = 1 / Math.pow(10, C.dec); walk(st, (k, v) => { const n = rnd(v * by) || (v < 0 ? -least : least); m[k] = [v, n]; return n; }); st.goal = Math.min(st.goal, st.income + extra(st)); delete st.trash; return { was, now: code, by, m };
}
function undoCur(st, z) { if (!z || !CUR[z.was] || (st.cur || 'PKR') !== z.now) return false; st.cur = z.was; setCur(z.was); st.rates = {}; if (z.by) { walk(st, (k, v) => z.m[k] && z.m[k][1] === v ? z.m[k][0] : rnd(v / z.by) || 1 / Math.pow(10, C.dec)); delete st.trash; } return true; }
setCur('PKR');

const pad = (n) => String(n).padStart(2, '0');
const day = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return day(d); };
const diff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function fresh() { const n = (v) => home() ? v : u(v * (C.f >= 10 ? 2.5 : 1)); return { v: 1, cur: C.code, rates: {}, setup: false, theme: '', income: n(80000), goal: n(20000), payday: 1, tx: [], plans: {}, chat: [], learn: {}, remind: { on: true, time: '21:30' }, lastRemind: '', calc: { save: n(20000), years: 5, rate: 12, price: u(650), times: 3 }, apps: {}, voice: 'ur-PK', lang: 'ur', extras: [], bills: [], limit: 0, log: [], nudged: {}, old: [], know: [], words: {}, taste: {}, years: [] }; }

/* The month is the calendar month. People who want it can count from payday to payday (byPay). offset 0 is now, -1 the one before. */
function paydayIn(y, m, p) { const last = new Date(y, m + 1, 0).getDate(); return new Date(y, m, Math.min(p, last)); }
function cycle(st, today, offset) {
  const p = st.byPay ? st.payday : 1, t = toDate(today); let y = t.getFullYear(), m = t.getMonth();
  if (paydayIn(y, m, p) > t) m--;
  m += offset || 0;
  const s = paydayIn(y, m, p), e = paydayIn(y, m + 1, p);
  const name = p <= 15 ? s : e;
  return { start: day(s), end: day(e), name: MONTHS[name.getMonth()], year: name.getFullYear(), days: diff(day(s), day(e)) };
}
function summary(st, today, offset) {
  const c = cycle(st, today, offset), now = !offset;
  const tx = st.tx.filter((x) => x.d >= c.start && x.d < c.end);
  const sum = (f) => tx.filter(f).reduce((a, x) => a + x.amt, 0);
  const plan = now ? st : (st.plans[c.start] || st.plans[Object.keys(st.plans).filter((k) => k >= c.start && k < c.end).sort().pop()] || null);
  const salary = sum((x) => x.t === 'in' && x.kind === 'salary');
  const expected = plan ? plan.income : 0, goal = plan ? plan.goal : 0;
  const extraSpend = sum((x) => x.t === 'in' && x.kind !== 'salary' && x.use !== 'save');
  const extraSave = sum((x) => x.t === 'in' && x.kind !== 'salary' && x.use === 'save');
  const setAside = sum((x) => x.t === 'save');
  const more = plan ? (now ? extra(st) : plan.more || 0) : 0;
  const base = (salary || expected) + more, spent = sum((x) => x.t === 'out');
  const income = base + extraSpend + extraSave;
  const spendable = base - goal + extraSpend - setAside;
  /* unpaid monthly bills are set aside first, so they never look free to spend */
  const bills = now ? billsNow(st, today, c, tx) : [], reserved = bills.reduce((a, b) => a + (b.paid || b.dup || b.later ? 0 : b.amt), 0);
  const billsPaid = sum((x) => x.t === 'out' && (x.bill || x.cat === 'Bills'));
  const left = spendable - spent - reserved;
  const saved = now ? goal + extraSave + setAside : income - spent;
  const cats = {}; tx.forEach((x) => { if (x.t === 'out') cats[x.cat] = (cats[x.cat] || 0) + x.amt; });
  const daysLeft = now ? diff(today, c.end) : 0;
  /* a big bill is spread over the rest of the month, not taken from today */
  const spentToday = now ? sum((x) => x.t === 'out' && x.d === today && x.cat !== 'Bills' && !x.bill) : 0;
  /* never more than a normal day's share, so money left at month end is not "free to spend today" */
  const auto = daysLeft ? Math.max(0, Math.min((left + spentToday) / daysLeft, (spendable - reserved - billsPaid) / c.days)) : 0;
  const pot = Math.max(0, left + spentToday), mine = now && st.limit > 0, perDay = mine ? Math.min(st.limit, pot) : auto;
  /* with your own limit: how many days before payday the money would run out */
  const short = mine && daysLeft ? Math.max(0, daysLeft - Math.floor(pot / st.limit)) : 0;
  return { c, tx, income, spent, left, saved, cats, daysLeft, spentToday, perDay, leftToday: now ? flo(perDay - spentToday) : 0, spendable, reserved, bills, auto, mine, short, any: tx.length > 0 || !!plan };
}
const SAME = { kiraya: 'rent', electricity: 'bijli', electric: 'bijli', light: 'bijli', iesco: 'bijli', lesco: 'bijli', kesc: 'bijli', sui: 'gas', wifi: 'internet', ptcl: 'internet', net: 'internet', credit: 'card', cc: 'card', fees: 'fee', kist: 'installment', qist: 'installment' };
const billWords = (n) => clean(n).split(/[\s,\-]+/).map((w) => SAME[w] || w).filter((w) => w.length > 2 && !/^(bill|bills|the|for|ghar|house|monthly)$/.test(w));
function billsNow(st, today, c, tx) {
  return (st.bills || []).map((b) => {
    const s = toDate(c.start), at = (m) => day(paydayIn(s.getFullYear(), s.getMonth() + m, b.day)); let due = '';
    if (b.day) { due = at(0); if (due < c.start) due = at(1); }
    const paid = tx.filter((x) => x.bill === b.id), /* with calendar months, "starts on the 7th of a month" from before means that month */
      from = b.from && !st.byPay ? b.from.slice(0, 8) + '01' : b.from, later = !paid.length && !!from && from > c.start;
    /* a bill added after its date starts next month */
    if (later && b.day) { const e = toDate(c.end), n = (m) => day(paydayIn(e.getFullYear(), e.getMonth() + m, b.day)); due = n(0) < c.end ? n(1) : n(0); }
    return Object.assign({}, b, { due, later, paid: paid.length ? paid[paid.length - 1] : null, late: !paid.length && !later && due ? diff(due, today) : -99 });
  }).sort((a, b) => (a.paid ? 1 : a.later ? 2 : 0) - (b.paid ? 1 : b.later ? 2 : 0) || (a.due || 'z').localeCompare(b.due || 'z'));
}
/* which unpaid bill does this name mean? With an amount, it must be near the usual one. */
function startsWhen(st, today, d) { if (!d) return ''; const c = cycle(st, today, 0), s = toDate(c.start), at = (m) => day(paydayIn(s.getFullYear(), s.getMonth() + m, d)); const due = at(0) < c.start ? at(1) : at(0); return due < today ? c.end : ''; }
function billFor(st, today, name, amt, d) {
  const c = cycle(st, today, 0); if (d && (d < c.start || d >= c.end)) return null;
  const w = billWords(name); if (!w.length) return null;
  return billsNow(st, today, c, st.tx.filter((x) => x.d >= c.start && x.d < c.end)).find((b) => !b.paid && billWords(b.name).some((x) => w.includes(x)) && (!amt || (amt >= b.amt * 0.25 && amt <= b.amt * 4))) || null;
}
/* the record of who changed what: money settings, and expenses that were edited or deleted */
const snap = (st) => ({ m: { Salary: st.income, 'Savings goal': st.goal, 'Daily limit': st.limit || 'Auto', Payday: 'Day ' + st.payday, 'Month counts from': st.byPay ? 'Payday' : 'The 1st' }, e: st.extras.map((x) => [x.id, x.name, x.amt]), b: st.bills.map((x) => [x.id, x.name, x.amt, x.day]), t: st.tx.map((x) => [x.id, x.name, x.amt, x.d]) });
function changes(a, b) {
  const o = [], n = (v) => typeof v === 'number' ? fmt(v) : v; for (const k in b.m) if (a.m[k] !== b.m[k]) o.push([k, n(a.m[k]), n(b.m[k])]);
  const list = (x, y, tag, add) => {
    const was = new Map(x.map((i) => [i[0], i])), is = new Map(y.map((i) => [i[0], i]));
    y.forEach((i) => { const w = was.get(i[0]); if (!w) { if (add) o.push([tag + i[1], '', fmt(i[2])]); return; } if (w[2] !== i[2]) o.push([tag + i[1], fmt(w[2]), fmt(i[2])]); else if (w[3] !== i[3]) o.push([tag + i[1] + (add ? ', due day' : ', date'), String(w[3] || 'none'), String(i[3] || 'none')]); });
    x.forEach((i) => { if (!is.has(i[0])) o.push([tag + i[1], fmt(i[2]), 'Deleted']); });
  };
  list(a.e, b.e, 'Income: ', true); list(a.b, b.b, 'Bill: ', true); list(a.t, b.t, 'Expense: ', false); return o;
}
function note(st, list, at) {
  for (const [what, from, to] of list) {
    /* several taps on + are one change */
    const l = st.log[st.log.length - 1]; if (l && l.what === what && l.to === from && at - l.at < 180000) { l.to = to; l.at = at; if (l.from === l.to) st.log.pop(); continue; }
    st.log.push({ at, what, from, to });
  }
  st.log = st.log.slice(-1000);
}
const extra = (st) => (st.extras || []).reduce((a, x) => a + x.amt, 0);
function keepPlan(st, today) { const c = cycle(st, today, 0); st.plans[c.start] = { income: st.income, goal: st.goal, more: extra(st) }; }

const DV = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h', 'ञ': 'n', 'ङ': 'n' };
const DN = { 'क': 'q', 'ख': 'kh', 'ग': 'g', 'ज': 'z', 'ड': 'r', 'ढ': 'rh', 'फ': 'f' };
const DM = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' };
const DI = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o' };
const DW = { 'जीरो': 'zero', 'ज़ीरो': 'zero', 'जेरो': 'zero', 'ज़ेरो': 'zero', 'कुछ': 'kuch', 'डिलीट': 'delete', 'डिलिट': 'delete', 'गैस': 'gas', 'फूडपांडा': 'Foodpanda', 'फ़ूडपांडा': 'Foodpanda', 'पार्टी': 'party', 'यार': 'yaar', 'ज्यादा': 'zyada', 'ज़्यादा': 'zyada', 'हुआ': 'hua', 'हुई': 'hui', 'हुए': 'hue', 'गई': 'gayi', 'गयी': 'gayi', 'गए': 'gaye', 'गये': 'gaye', 'आई': 'aayi', 'आयी': 'aayi', 'आए': 'aaye', 'दिए': 'diye', 'दिये': 'diye', 'दी': 'di', 'लिए': 'liye', 'लिये': 'liye', 'लिया': 'liya', 'तारीख': 'tareekh', 'तारीख़': 'tareekh', 'महीने': 'mahine', 'महीना': 'mahina', 'साथ': 'saath', 'बाद': 'baad', 'सगरेट': 'cigarette', 'सगरीद': 'cigarette', 'सिग्रेट': 'cigarette', 'बिरयानी': 'biryani', 'बिर्यानी': 'biryani', 'मैंने': 'maine', 'मैने': 'maine', 'मैं': 'main', 'नहीं': 'nahi', 'चाहिए': 'chahiye', 'करूं': 'karoon', 'करूँ': 'karoon', 'बचाऊं': 'bachaun', 'बचाऊँ': 'bachaun', 'मोबाइल': 'mobile', 'इंटरनेट': 'internet', 'लिमिट': 'limit', 'सेविंग': 'saving', 'सेविंग्स': 'savings', 'गोल': 'goal', 'होटल': 'hotel', 'रेस्टोरेंट': 'restaurant', 'कॉफी': 'coffee', 'पिज़्ज़ा': 'pizza', 'पिज्जा': 'pizza', 'ऑर्डर': 'order', 'ऊबर': 'Uber', 'उबर': 'Uber', 'करीम': 'Careem', 'इनड्राइव': 'inDrive', 'ट्रांसफर': 'transfer', 'ईजीपैसा': 'Easypaisa', 'ईज़ीपैसा': 'Easypaisa', 'जैज़कैश': 'JazzCash', 'जैजकैश': 'JazzCash', 'फीस': 'fees', 'फ़ीस': 'fees', 'स्कूल': 'school', 'दोस्त': 'dost', 'खर्चा': 'kharcha', 'ख़र्चा': 'kharcha', 'खर्च': 'kharch', 'पैसे': 'paise', 'कार्ड': 'card', 'टैक्सी': 'taxi', 'बस': 'bas', 'सब': 'sab', 'घर': 'ghar', 'बाल': 'baal', 'बाजार': 'bazaar', 'बाज़ार': 'bazaar', 'सामान': 'saman', 'राशन': 'rashan', 'कैंसल': 'cancel', 'हटा': 'hata', 'रिमूव': 'remove', 'पेट्रोल': 'petrol', 'चाय': 'chai', 'खाना': 'khana', 'खाने': 'khane', 'दूध': 'doodh', 'अंडे': 'anday', 'रोटी': 'roti', 'सब्जी': 'sabzi', 'सब्ज़ी': 'sabzi', 'सिगरेट': 'cigarette', 'सौ': 'sau', 'हजार': 'hazar', 'हज़ार': 'hazar', 'लाख': 'lakh', 'एक': 'ek', 'दो': 'do', 'तीन': 'teen', 'चार': 'char', 'पांच': 'panch', 'पाँच': 'panch', 'छह': 'chay', 'छः': 'chay', 'छे': 'chay', 'सात': 'saat', 'आठ': 'aath', 'नौ': 'nau', 'दस': 'das', 'डेढ़': 'dedh', 'ढाई': 'dhai', 'साढ़े': 'saadhe', 'और': 'aur', 'में': 'mein', 'बिल': 'bill', 'बिजली': 'bijli', 'किराया': 'kiraya', 'तनख्वाह': 'tankhwa', 'तनखा': 'tankhwa', 'सैलरी': 'salary', 'कल': 'kal', 'आज': 'aaj', 'कितना': 'kitna', 'कितने': 'kitne', 'बचा': 'bacha', 'जूते': 'jootay', 'कपड़े': 'kapray', 'दवाई': 'dawai', 'बर्गर': 'burger', 'शॉपिंग': 'shopping', 'रिक्शा': 'rickshaw', 'रुपये': 'rupay', 'रुपए': 'rupay', 'रूपये': 'rupay' };
function roman(t) {
  t = String(t).normalize('NFC'); if (!/[\u0900-\u097f]/.test(t)) return t;
  return t.replace(/[०-९]/g, (c) => c.charCodeAt(0) - 0x966).replace(/।/g, ' ').replace(/[\u0900-\u097f]+/g, (w) => {
    const k = w.normalize('NFC'); for (const d in DW) if (d.normalize('NFC') === k) return DW[d];
    let o = ''; const c = Array.from(k.normalize('NFD'));
    for (let i = 0; i < c.length; i++) {
      const x = c[i]; if (DI[x]) { o += DI[x]; continue; } if (x === 'ं' || x === 'ँ') { o += 'n'; continue; } if (!DV[x]) continue;
      let j = i + 1, l = DV[x]; if (c[j] === '़') { l = DN[x] || l; j++; } o += l;
      if (DM[c[j]]) { o += DM[c[j]]; j++; } else if (c[j] === '्') j++; else if (j < c.length) {
        /* the silent "a": karani is said karni, sabase is said sabse */
        const k2 = c[j + 1] === '़' ? j + 2 : j + 1; if (!(DV[c[j]] && DM[c[k2]] && /[aeiou]$/.test(o.slice(0, -l.length)))) o += 'a';
      }
      i = j - 1;
    }
    return o;
  });
}
function clean(t) {
  return roman(t).toLowerCase().replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6F0).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
    .replace(/(\d),(?=\d{2,3}(\D|$|,))/g, '$1').replace(/\/-|\/=/g, ' ').replace(home() ? /(rs\.?|pkr)\s*(?=\d)/g : ownCur().pre, ' ').replace(home() ? /^$/ : ownCur().post, '$1 ').replace(/[،؛!"“”()]/g, ' ').replace(/\s+/g, ' ').trim();
}
/* Turns text into words and amounts. "2 hazar 5 sau" becomes one amount, 2500. */
function tokens(t) {
  const raw = clean(t).replace(/(\d)([a-z\u0600-\u06ff%])/g, '$1 $2').replace(/([a-z\u0600-\u06ff$€£₹₩¥৳฿₺])(\d)/g, '$1 $2').replace(/(\d)([$€£₹₩¥৳฿₺])/g, '$1 $2').replace(/,/g, ' , ').split(/\s+/).filter(Boolean);
  const out = []; const unit = new RegExp('^(' + UNIT + ')$');
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i].replace(/^[.\-]+|[.?:;\-]+$/g, ''); if (!w) continue;
    const next = (raw[i + 1] || '').replace(/[.?]+$/, '');
    const isNum = /^\d+(\.\d+)?$/.test(w);
    const half = w === 'saadhe' || w === 'sadhe' || w === 'sarhe' || w === 'ساڑھے';
    let v = isNum ? Number(w) : null, j = i;
    if (half && NUMW[next] && MULT[(raw[i + 2] || '')]) { v = NUMW[next] + 0.5; j = i + 1; }
    else if (!isNum && NUMW[w] !== undefined && MULT[next]) v = NUMW[w];
    if (v === null && MULT[w] >= 100 && w !== 'so' && w !== 'k' && !out.some((o) => o.n !== undefined && o.i === i)) { v = 1; j = i - 1; }
    if (v !== null) {
      let total = 0, unitMult = Infinity, used = false;
      for (;;) {
        const m = MULT[(raw[j + 1] || '').replace(/[.?]+$/, '')];
        if (m && m < unitMult) { total += v * m; unitMult = m; used = true; j += 2; } else { if (!used) { total = v; j += 1; } else if (v < unitMult && /^\d+$/.test(raw[j] || '') && v >= 1) { total += v; j += 1; } break; }
        const nw = raw[j] || '', nv = /^\d+(\.\d+)?$/.test(nw) ? Number(nw) : (MULT[raw[j + 1]] && NUMW[nw] !== undefined ? NUMW[nw] : null);
        if (nv === null || !(MULT[raw[j + 1]] < unitMult)) break;
        v = nv;
      }
      const after = (raw[j] || '').replace(/[.?]+$/, '');
      if (unit.test(after) && !used) { out.push({ w: String(v) + ' ' + after, q: true }); i = j; continue; }
      out.push({ n: Math.round(total * 100) / 100, i }); i = j - 1; continue;
    }
    out.push({ w: w === ',' ? ',' : w });
  }
  if (C.f >= 10) { /* small numbers are real money here. One is only a count when there are more numbers than things: "2 burgers 25" */
    let runs = 0, on = false; out.forEach((o) => { if (o.n !== undefined || o.w === ',') on = false; else if (!o.q && !FILL.has(o.w) && !ownCur().word.test(o.w) && !on) { on = true; runs++; } });
    let more = out.filter((o) => o.n !== undefined).length - Math.max(1, runs); return out.filter((o) => !(more > 0 && o.n !== undefined && o.n <= 12 && Number.isInteger(o.n) && more--));
  }
  const big = out.some((o) => o.n >= 20);
  return out.filter((o) => !(big && o.n !== undefined && o.n <= 12));
}
const bones = (w) => w[0] + w.slice(1).replace(/ck/g, 'k').replace(/c/g, 'k').replace(/w/g, 'v').replace(/[aeiouyh]/g, '').replace(/(.)\1+/g, '$1');
const BONES = {}; for (const w in LOOK) if (/^[a-z]+$/.test(w)) { const b = bones(w); if (b.length >= 4 && !BONES[b]) BONES[b] = w; }
function near(a, b, max) { if (Math.abs(a.length - b.length) > max) return false; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length] <= max; }
/* "cigrate" is cigarette, "petorl" is petrol. Short words must match exactly. */
function spell(w) {
  if (LOOK[w] || FILL.has(w) || !/^[a-z]{5,}$/.test(w)) return w;
  const b = bones(w); if (BONES[b]) return BONES[b];
  for (const k in LOOK) if (k.length >= 5 && k[0] === w[0] && /^[a-z]+$/.test(k) && near(w, k, w.length >= 8 ? 2 : 1)) return k;
  return w;
}
function category(name, learn) {
  const ws = clean(name).split(/[\s,\-]+/);
  for (const w of ws) if (learn && learn[w]) return learn[w];
  if (/\b(ghar|makan|house|flat|hostel)\b.*\b(kiraya|rent)\b/.test(clean(name))) return 'Bills';
  for (const w of ws.slice().reverse()) if (LOOK[w] && !/^bills?$/.test(w)) return LOOK[w];
  for (const w of ws) if (w.length > 4 && w.endsWith('s') && LOOK[w.slice(0, -1)]) return LOOK[w.slice(0, -1)];
  /* "KFC bill" is food; a bare "bill" is a bill */
  return ws.some((w) => /^bills?$/.test(w)) ? 'Bills' : 'Other';
}
function when(t, today) {
  if (/\b(parson|parso)\b|پرسوں/.test(t)) return addDays(today, -2);
  if (/\b(kal|yesterday)\b|(^|\s)کل(\s|$)/.test(t)) return addDays(today, -1);
  return today;
}
function items(text, st, today) {
  text = String(text).replace(/^\s*(bhai|yaar)[\s,]+(?!ko\b|ke\b|ki\b|ka\b|\d)/i, '');
  const tk = tokens(text), d = when(clean(text), today);
  const at = tk.map((o, i) => o.n !== undefined ? i : -1).filter((i) => i >= 0); if (!at.length) return [];
  const known = new Set(Object.keys(st.learn || {}).concat(st.tx.slice(-300).filter((x) => x.src !== 'alert').flatMap((x) => clean(x.name).split(' '))));
  const word = (o) => o.w && !o.q && o.w !== ',' && !FILL.has(o.w) && !MULT[o.w] && !(!home() && ownCur().word.test(o.w));
  const names = (a, b) => tk.slice(a, b).filter(word).map((o) => known.has(o.w) && (st.learn || {})[o.w] ? o.w : spell(o.w));
  /* "500 gaye, us mein 180 ki cigarettes": the parts are inside the total, so the total becomes what is left */
  const inside = at.length > 1 && /^(us|is|jis|un|in|iss|uss) (mein|main|mai|mae|me|may)\b|\b(us|is|jis|un|iss|uss) (mein|main|mai|mae|me|may)\b|\b(of|out of) (which|that|it)\b|\bincluding\b/.test(tk.slice(at[0] + 1, at[1]).map((o) => o.w || '').join(' '));
  const rest = inside ? tk[at[0]].n - at.slice(1).reduce((a, p) => a + tk[p].n, 0) : -1;
  if (rest >= 0) return at.map((p, k) => { const n = k ? names(p + 1, at[k + 1] || tk.length) : names(0, p), name = cap(n.slice(0, 4).join(' ')) || (k ? 'Expense' : 'Other things'); return { amt: k ? tk[p].n : rest, name, cat: category(name, st.learn), d }; }).filter((x) => x.amt > 0);
  const before = names(0, at[0]).length > 0, last = names(at[at.length - 1] + 1, tk.length).length > 0;
  return at.map((p, k) => {
    let n;
    if (at.length === 1) n = names(0, tk.length);
    else if (before && !last) n = names(k ? at[k - 1] + 1 : 0, p);
    else n = names(p + 1, at[k + 1] || tk.length);
    const name = cap(n.slice(0, 4).join(' ')) || 'Expense';
    return { amt: tk[p].n, name, cat: category(name, st.learn), d };
  }).filter((x) => x.amt > 0 && x.amt < 1e9);
}
const amounts = (text) => tokens(text).filter((o) => o.n > 0).map((o) => o.n);
const has = (t, re) => re.test(t);
/* Everything that is not simply "I spent this" */
function findTx(st, words) { for (let i = st.tx.length - 1; i >= Math.max(0, st.tx.length - 60); i--) { const nm = clean(st.tx[i].name).split(' '); if (words.some((w) => nm.includes(w) || nm.includes(spell(w)))) return st.tx[i]; } return null; }
const MEALS = { nashta: 'Nashta', breakfast: 'Nashta', lunch: 'Lunch', dopahar: 'Lunch', dinner: 'Dinner', raat: 'Dinner', supper: 'Dinner', snack: 'Snacks', snacks: 'Snacks' };
const mealIn = (t) => { for (const w of t.split(/[\s,.?!]+/)) if (MEALS[w]) return MEALS[w]; return ''; };
const plainFood = (name) => clean(name).split(' ').every((w) => /^(khana|khaana|khane|food|meal|eating)$/.test(w));
const onlyMeal = (name) => clean(name).split(' ').every((w) => MEALS[w]);
/* salary went up or down, a new salary, or income that comes every month */
function incomePlan(t, n, it, st) {
  if (!n || /\b(paid|spent|diye|diya|kharch|kharcha)\b/.test(t)) return null;
  const sal = /\b(salary|tankhwa|tankha|pagaar|income|aamdani|amdani|kamai)\b/.test(t);
  if (/\b(ha?r (mahin\w*|month|maah|mah)|every month|monthly|per month|mahana|a month)\b/.test(t) && !/\b(save|bachat|salary|tankhwa)\b/.test(t) && (sal || /\b(aat[aei]|aatay|milt[aei]|miltay|earn\w*|kamat[aei]|receive|get|freelanc\w*)\b/.test(t))) { const nm = it[0].name.split(' ').filter((w) => !/^(har|mahin\w*|every|month|monthly|per|mahana|income|milt\w*|aat\w*|earn\w*|kamat\w*|receive|get|expense)$/i.test(w)).join(' '); return { do: 'incomeplan', mode: 'monthly', amt: n, name: cap(nm) || 'Other income' }; }
  if (!sal) return null;
  const up = /\b(barh\w*|badh\w*|increase\w*|raise\w*|increment|zyada ho\w*|up)\b/.test(t), down = /\b(kam ho\w*|kam kar\w*|decrease\w*|ghat\w*|cut|reduce\w*|down)\b/.test(t);
  if (up || down) return n >= st.income * 0.6 || /\b(to|tak)\b/.test(t) && n > u(1000) ? { do: 'incomeplan', mode: 'set', amt: n } : { do: 'incomeplan', mode: up ? 'up' : 'down', amt: n };
  if (/\b(is|hai|ab|now|set|change|update|kar do|kardo|ho gayi|hogayi)\b/.test(t) && !/\b(aa|aayi|aai|aagayi|mili|mil|received|credited|got)\b/.test(t)) return { do: 'incomeplan', mode: 'set', amt: n };
  return null;
}
/* saving for something, a plan for the year, or money advice: never a purchase */
const YEAR = /\b(saal|sal|year|years|yearly|annual\w*|salana|resolution)\b/, SAVE = /\b(bacha(na|ne|ni|un|oon|on|o|aye|ye)|bacha sak\w*|jama kar(na|ne|ni|un|oon)|jama ho\w*|ikath\w+|save|saving|savings|bachat)\b/;
function coach(t, n, it, st) {
  const c = st.ctx || {}; if (c.ask === 'amount' || c.ask === 'bill') return null;
  if (/\b(bacha (liye|liya|lie|chuk\w*)|jama (kiye|kiya|kar (diye|liye))|saved|rakh (diye|do)|dal (diye|do)|daal (diye|do))\b/.test(t) || (/\b(goal|limit|salary)\b/.test(t) && n && !YEAR.test(t))) return null;
  const mo = t.match(/(\d+|[a-z]+)\s*(months?|mahin[ae]y?|mahinon|mahino|saal|years?)\b/), k = mo ? Number(mo[1]) || NUMW[mo[1]] || (/^(is|this|next|agle|ek|a|one)$/.test(mo[1]) && /saal|year/.test(mo[2]) ? 1 : 0) : 0, months = k ? Math.min(120, k * (/saal|year/.test(mo[2]) ? 12 : 1)) : 0;
  if (n >= u(1000) && SAVE.test(t) && (months || YEAR.test(t) || /\b(kaise|kese|how|plan|want|need|chah\w*|hain?|hy|goal|target)\b/.test(t))) { const big = Math.max(...it.map((x) => x.amt), n); return { do: 'coach', target: big, months, thisYear: YEAR.test(t) && /\b(is|this)\b/.test(t) }; }
  if (n) return null;
  const talk = /\b(plan\w*|manage\w*|strateg\w*|goals?|targets?|resolution\w*|advi[cs]e|tips?|mashwar\w*|guide|improve|behtar|start|shuru|kya kar\w*|kia kar\w*|kaise|kese|how|should|chahiye|chahye|cheya|chaiye|kitn\w*|properly|sudhar\w*)\b/, money = /\b(sav\w*|bach\w*|paise|paisa|paison|money|budget\w*|financ\w*|kharch\w*|spend\w*|wealth|ameer|rich|invest\w*|emergency|qarz\w*|debt)\b/;
  if (/\b(kitni bachat|last month|pichl\w+)\b/.test(t)) return null;
  if (YEAR.test(t) && (talk.test(t) || SAVE.test(t))) return { do: 'coach', year: 1 };
  const tip = /\b(advi[cs]e|tips?|mashwar\w*|best|kaise bacha\w*|save more)\b/.test(t) && !/\bplan\w*\b/.test(t) ? 1 : undefined;
  if (money.test(t) && /\b(plan(ning|s)?|manage\w*|strateg\w*|advi[cs]e|tips?|mashwar\w*|guide|improve|behtar|properly|best|emergency|invest\w*|ameer|rich|qarz\w*|debt)\b/.test(t)) return { do: 'coach', tip };
  if (/\b(financial|money|budget|bachat|saving) (plan|planning|advice)|emergency fund|money manager\b/.test(t)) return { do: 'coach' };
  return null;
}
/* the numbers behind a plan, worked out from the person's own records, never by the AI */
function yearPlan(st, today, o) {
  o = o || {}; const s = summary(st, today, 0), r5 = (v) => near5(v, 500), income = st.income + extra(st), bills = (st.bills || []).filter((b) => !b.dup).reduce((a, b) => a + b.amt, 0), now = toDate(today);
  const out = st.tx.filter((x) => x.t === 'out' && x.d > addDays(today, -60) && x.d <= today && x.cat !== 'Bills' && !x.bill && x.src !== 'setup'), firstDay = out.reduce((a, x) => x.d < a ? x.d : a, today), days = diff(firstDay, today) + 1, sure = days >= 10 && out.length >= 8;
  const pace = sure ? r5(out.reduce((a, x) => a + x.amt, 0) / days * 30) : 0, by = {}; if (sure) out.forEach((x) => { by[x.cat] = (by[x.cat] || 0) + x.amt; });
  const top = Object.keys(by).filter((c) => !['Health', 'Family'].includes(c)).sort((a, b) => by[b] - by[a])[0], free = Math.max(0, income - bills), goal = st.goal;
  /* a hard but livable saving: at most half of what is left after bills */
  const cap2 = r5(free * 0.5), steps = { easy: Math.min(cap2, r5(income * 0.1)), good: Math.min(cap2, r5(income * 0.2)), strong: Math.min(cap2, r5(income * 0.3)) }, better = goal >= steps.strong ? goal : goal >= steps.good ? Math.min(cap2, Math.max(goal, r5(goal + income * 0.05))) : steps.good;
  const living = r5(bills + (pace || Math.max(0, free - goal))), fund = living * 3, months = 12 - now.getMonth();
  const p = { income, billsEachMonth: bills, savingNow: goal, savingNowInAYear: goal * 12, suggestedSaving: better, suggestedInAYear: better * 12, suggestedUntilDecember: better * months, monthsLeftThisYear: months, spendAfterSuggested: Math.max(0, free - better), spendPerDayAfterSuggested: low(Math.max(0, free - better) / 30), monthlyLiving: living, emergencyFundThreeMonths: fund, monthsToEmergencyFund: better ? Math.ceil(fund / better) : 0, percentSaved: income ? Math.round(better / income * 100) : 0 };
  if (top) { const m = r5(by[top] / days * 30), cut = r5(m * 0.2); if (cut) Object.assign(p, { biggestSpending: top, biggestPerMonth: m, cutTwentyPercent: cut, cutInAYear: cut * 12 }); }
  if (o.target) { const k = o.months || (o.thisYear ? months : 12), need = up(o.target / k, 100); Object.assign(p, { savingFor: o.name || undefined, target: o.target, targetMonths: k, neededEachMonth: need, neededEachDay: up(need / 30, 10), possible: need <= free * 0.6, monthsAtGoal: goal >= need ? Math.ceil(o.target / goal) : undefined, monthsAtSuggested: better ? Math.ceil(o.target / better) : 0 }); }
  return p;
}
/* the same plan in words, for when there is no AI */
function planWords(p, lg) {
  const L = (e, u) => lg === 'en' ? e : u, l = [];
  if (!p.income) return L('A plan needs a number to start with. What is your monthly income?', 'Plan banane ke liye pehle yeh batao, mahine ki income kitni hai?');
  if (p.target) {
    const what = p.savingFor ? p.savingFor + ', ' : ''; l.push(p.possible ? L(what + fmt(p.target) + ' in ' + p.targetMonths + ' months? Doable, if this wallet stays shut.', what + fmt(p.target) + ', ' + p.targetMonths + ' mahine mein? Ho jayega, bas batwa band rakhna.') : L(what + fmt(p.target) + ' in ' + p.targetMonths + ' months is a dream, not a plan. Here is the real one:', what + fmt(p.target) + ', ' + p.targetMonths + ' mahine mein? Yeh plan nahi, khwab hai. Asli hisaab yeh hai:'));
    l.push(p.possible ? L('1. Put away ' + fmt(p.neededEachMonth) + ' the day your salary comes. That is ' + fmt(p.neededEachDay) + ' a day.', '1. Salary aate hi ' + fmt(p.neededEachMonth) + ' alag karo. Yani roz ke ' + fmt(p.neededEachDay) + '.') : L('1. It would need ' + fmt(p.neededEachMonth) + ' a month. With ' + fmt(p.suggestedSaving) + ' a month you get there in ' + p.monthsAtSuggested + ' months.', '1. Is ke liye mahine ke ' + fmt(p.neededEachMonth) + ' chahiye. ' + fmt(p.suggestedSaving) + ' mahina rakho to ' + p.monthsAtSuggested + ' mahine mein ho jayega.'));
  } else {
    l.push(L('Finally, someone with a plan. Here is your year:', 'Shukar hai, plan ka khayal to aaya. Yeh raha saal ka hisaab:'));
    l.push(L('1. Save ' + fmt(p.suggestedSaving) + ' the day your salary comes, before spending anything. In a year that is ' + fmt(p.suggestedInAYear) + '.', '1. Salary aate hi ' + fmt(p.suggestedSaving) + ' alag, baqi kharcha baad mein. Saal mein ' + fmt(p.suggestedInAYear) + ' ban jayenge.'));
  }
  l.push(L('2. Build an emergency fund of ' + fmt(p.emergencyFundThreeMonths) + ' first, 3 months of living. It takes about ' + p.monthsToEmergencyFund + ' months.', '2. Pehle ' + fmt(p.emergencyFundThreeMonths) + ' ka emergency fund, yani 3 mahine ka kharcha. Taqreeban ' + p.monthsToEmergencyFund + ' mahine lagenge.'));
  l.push(p.cutTwentyPercent ? L('3. Cut ' + p.biggestSpending.toLowerCase() + ' by 20%. That is ' + fmt(p.cutTwentyPercent) + ' a month and ' + fmt(p.cutInAYear) + ' a year.', '3. ' + p.biggestSpending + ' ka kharcha 20% kam karo. Mahine ke ' + fmt(p.cutTwentyPercent) + ', saal ke ' + fmt(p.cutInAYear) + '.') : L('3. Keep each day under ' + fmt(p.spendPerDayAfterSuggested) + ' and tell me every expense, so I can find where it leaks.', '3. Roz ka kharcha ' + fmt(p.spendPerDayAfterSuggested) + ' se neeche rakho, aur har kharcha mujhe batao, phir main bataunga paisa kahan leak ho raha hai.'));
  if (p.target && p.monthsAtGoal) l.push(L('Good news: you already put away ' + fmt(p.savingNow) + ' a month. At that speed it takes ' + p.monthsAtGoal + ' months. Do not ruin it.', 'Achi khabar: tum pehle hi ' + fmt(p.savingNow) + ' mahina alag kar rahe ho. Isi speed se ' + p.monthsAtGoal + ' mahine lagenge. Bas kharab mat karna.'));
  else l.push(p.target ? L('Shall I set this as your goal?', 'Isi ko goal bana doon?') : L('What are you saving for this year?', 'Waise is saal bacha kis cheez ke liye rahe ho?')); return l.join('\n');
}
/* saving tips without the AI: a different set each time, with the person's own numbers */
function tipWords(p, lg, seed) {
  const L = (e, u) => lg === 'en' ? e : u, F = [
    L('Pay yourself first. ' + fmt(p.suggestedSaving) + ' goes to another account the day your salary lands. What you cannot see, you cannot spend.', 'Pehle khud ko pay karo. Salary aate hi ' + fmt(p.suggestedSaving) + ' doosre account mein. Jo nazar nahi aayega, wo kharch bhi nahi hoga.'),
    L('Wait 24 hours before any big buy. Most of the love is gone by morning.', 'Koi bari cheez lene se pehle 24 ghante ruko. Aksar subah tak ishq utar jata hai.'),
    L('Clear card debt and qarz first. Paying interest while saving is filling a bucket with a hole.', 'Card ka bill aur qarz pehle khatam karo. Sood dete hue bachat karna, sooraakh wali balti bharna hai.'),
    L('Put a little aside each month for Eid, weddings and school fees. They come every year, so stop acting surprised.', 'Eid, shaadiyon aur fees ke liye har mahine thora alag rakho. Har saal aati hain, phir bhi har saal jhatka lagta hai.'),
    L('Check your subscriptions and unused packages tonight. Cancel one.', 'Aaj raat apni subscriptions aur faltu packages dekho. Ek to abhi band karo.'),
    L('When your salary goes up, save half of the raise before your lifestyle hears about it.', 'Salary jitni barhe, us ka aadha seedha bachat mein, is se pehle ke shauq ko khabar ho.'),
    L('Cook at home on weekdays and keep one meal out for the weekend. Food leaks the most, quietly.', 'Hafte mein ghar ka khana, bahar sirf weekend pe ek dafa. Sab se zyada paisa khamoshi se khane mein jata hai.'),
    L('Keep each day under ' + fmt(p.spendPerDayAfterSuggested) + '. Small limits are easier to keep than big promises.', 'Roz ' + fmt(p.spendPerDayAfterSuggested) + ' se neeche raho. Chota limit nibhana, bare waade se asaan hai.')];
  if (p.cutTwentyPercent) F.unshift(L('Your biggest leak is ' + p.biggestSpending.toLowerCase() + '. 20% less there is ' + fmt(p.cutTwentyPercent) + ' a month, ' + fmt(p.cutInAYear) + ' a year.', 'Tumhara sab se bara leak ' + p.biggestSpending + ' hai. Wahan 20% kam karo to mahine ke ' + fmt(p.cutTwentyPercent) + ', saal ke ' + fmt(p.cutInAYear) + '.'));
  const k = Math.abs(seed) * 4 % F.length, four = [0, 1, 2, 3].map((i) => F[(k + i) % F.length]);
  return [L('Advice from a wallet that never opens:', 'Mashwara us batway se jo kabhi khulta hi nahi:')].concat(four.map((x, i) => (i + 1) + '. ' + x), L('Which one do you start with today?', 'Aaj kis se shuru karoge?')).join('\n');
}
function converse(t, n, it, st, today) {
  const inc = incomePlan(t, n, it, st); if (inc) return inc;
  const c = st.ctx || {}, q = /\?|^(what|how|why|when|where|which|who|is|am|are|do|does|did|will|can|should|kya|kyun|kaise|kaisa|kab|kahan|kitn|show|tell|give|batao|dikhao)\b/.test(t);
  const plain = t.split(/[\s,.?!]+/).filter((w) => w && !FILL.has(w) && !/^\d/.test(w) && !NUMW[w] && !MULT[w]);
  if (c.ask === 'amount' && it.length === 1 && it[0].name === 'Expense') return { do: 'spend', items: [{ amt: n, name: c.name, cat: category(c.name, st.learn), d: c.d || today }] };
  if (c.ask === 'name' && !n && !q && plain.length && plain.length <= 4 && !/^(undo|hi|hello|thanks|shukriya|ok|cancel|delete|nothing|skip|pata)\b/.test(t)) return { do: 'rename', id: c.id, name: cap(plain.map(spell).join(' ')) };
  if ((c.ask === 'meal' || c.ask === 'place') && !n && !q) {
    const m = mealIn(t); if (c.ask === 'meal' && m) return { do: 'meal', id: c.id, meal: m };
    const where = t.split(/[\s,.?!]+/).filter((w) => w && (!FILL.has(w) || /^(ghar)$/.test(w)) && !MEALS[w] && !/^(se|khaya|khana)$/.test(w));
    if (where.length && where.length <= 4 && !/^(undo|hi|hello|thanks|shukriya|cancel|delete|skip|help)$/.test(where[0])) return { do: 'place', id: c.id, place: cap(where.join(' ')) };
  }
  const mo = t.match(/(\d+|[a-z]+)\s*(months?|mahin[ae]y?|mahinon|saal|years?|weeks?|haft[ae]y?)\b/);
  if (n >= u(100) && mo && /\b(buy|save|jama|jma|lena|leni|lene|khareed\w*|kharid\w*|chahiye|chahta|chahti|want|need|goal|target)\b/.test(t)) { const k = Number(mo[1]) || NUMW[mo[1]] || 0; if (k) return { do: 'plan', amt: n, months: k * (/saal|year/.test(mo[2]) ? 12 : /week|haft/.test(mo[2]) ? 1 / 4.345 : 1) }; }
  if (/\b(mahin\w*|month)\b.*\b(nikal|chal|guzar) (ja\w*|payega|sak\w*)\b/.test(t) && !n) return { do: 'forecast' };
  if (/\b(delete|remove|hata|hatao|hata do|mita|nikal|nikalo)\b/.test(t)) { const ws = plain.filter((w) => !/^(delete|remove|hata|hatao|mita|nikal|nikalo|last|wala|do|kar|karo|entry|expense)$/.test(w)); if (ws.length) { const x = findTx(st, ws); return { do: 'delete', id: x && x.id, name: cap(ws[0]) }; } return { do: 'undo' }; }
  if (n && st.tx.length && /\b(change|make it|update|badal\w*|theek kar|correct|actually|asal|instead|nahi|galat|ghalat|wrong|tha nahi|kar do|kardo)\b/.test(t) && !/\b(can i|afford)\b/.test(t)) { const ws = plain.filter((w) => !/^(change|make|update|badal\w*|theek|kar|karo|kardo|correct|actually|asal|instead|nahi|galat|ghalat|wrong)$/.test(w)); const x = ws.length ? findTx(st, ws) : st.tx[st.tx.length - 1]; if (x) return { do: 'edit', id: x.id, amt: n }; }
  if (n) return null;
  if (/\b(thanks|thank you|thankyou|shukriya|shukria|jazak\w*|meherbani|great|nice|good job|zabardast|shabash|love you|you are (the )?best|best ho)\b/.test(t)) return { do: 'say', k: 'thanks' };
  if (/\b(who are you|what are you|tum kaun|aap kaun|kaun ho|your name|naam kya|are you (an? )?(ai|robot|bot)|kya ho tum)\b/.test(t)) return { do: 'say', k: 'who' };
  if (/\b(how are you|kaise ho|kese ho|kaisay ho|kya haal|kya hal|whats up|what's up|sup|theek ho)\b/.test(t)) return { do: 'say', k: 'fine' };
  if (/\b(joke|latifa|hasao|mazak|funny)\b/.test(t)) return { do: 'say', k: 'joke' };
  if (/\b(help|madad|what can you do|kya kar sakt\w*|how do(es)? (i|this|it)|kaise use|kaise chal\w*|commands?|options?)\b/.test(t)) return { do: 'say', k: 'help' };
  if (/\b(last month|pichl[ae]y? mahin\w*|previous month|compare|comparison|muqabl\w*)\b/.test(t)) return { do: 'compare' };
  if (/\b(advice|advise|tips?|mashwara|suggest\w*|how (can|do|should) i (save|reduce|cut)|save more|kaise (bacha\w*|kam|save)|bachat kaise|paise bacha\w*|kam kar\w*|control)\b/.test(t)) return { do: 'advice' };
  if (/\b(biggest|highest|most|top|sab se (zyada|ziada|bara)|zyada kahan|kahan (gay\w*|ja|zyada)|where .*(go|going|gone|spend|spent|money)|waste|fazool|zaya)\b/.test(t)) return { do: 'top' };
  if (/\b(month end|end of (the )?month|will i|last till|chal(ein|en)? ?ge|chal jay\w*|khatam|run out|predict|forecast|mahine ke (end|aakhir))\b/.test(t)) return { do: 'forecast' };
  if (/\b(average|avg|roz ka|rozana|per day|daily|ek din)\b/.test(t)) return { do: 'average' };
  if (/\b(kitni bachat|bachat kitni|how much.*sav(e|ed|ings)|savings?|my goal|goal)\b/.test(t)) return { do: 'savings' };
  if (/\b(income|kamay\w*|kamai|earned?|salary|tankhwa)\b/.test(t)) return { do: 'earned' };
  if (/\b(summary|report|overview|how am i doing|kaisa chal|hisaab|hisab|status|haal)\b/.test(t)) return { do: 'summary' };
  if (/\b(show|list|dikha\w*|what did i (buy|spend)|kya kya|recent|entries)\b/.test(t)) return { do: 'list' };
  if (c.total && /^(and|aur|what about|or|phir|then)\b|^(yesterday|kal|today|aaj|last week|is hafte|this week)\b/.test(t) && !/kitn|how much/.test(t)) {
    const r = { do: 'total', span: /\b(aaj|today)\b/.test(t) ? 'today' : /\b(kal|yesterday)\b/.test(t) ? 'yesterday' : /haft|week/.test(t) ? 'week' : c.total.span, cat: c.total.cat, name: c.total.name };
    for (const w of plain.map(spell)) { const k = CATS.find((x) => x.toLowerCase() === w); if (k || LOOK[w]) { r.name = null; r.cat = k || LOOK[w]; if (!k && st.tx.some((x) => clean(x.name).includes(w))) { r.name = w; r.cat = null; } break; } }
    return r;
  }
  /* "han bhai" is talk, not something they bought */
  if (!n && /\b(bhai|bhaijan|dost|jan[iu]?|boss|sir)\b/.test(t) && t.split(' ').every((w) => /^(ha+n?|ji+|jee|ok|okay|acha|achha|suno?|bhai|bhaijan|dost|jan[iu]?|boss|sir|yar|yaar|are|arey|oye|o|na|nahi|nai|theek|thik|sahi|hai|hy|chal|chalo|bolo?|kya|kia|kea|mere|meray|bas|hello|hi)$/.test(w))) return { do: 'unsure' };
  if (!q && plain.length && plain.length <= 3 && !/kitn|how much|total|bach|left|baqi|baaki|hisa/.test(t)) { const w = plain.map(spell); if (w.some((x) => LOOK[x] || (st.learn || {})[x])) return { do: 'askamount', name: cap(w.join(' ')), d: when(t, today) }; }
  return null;
}
const URDU = /\b(har|mahina|deta|deti|dete|kar|karun|pi|rakho|dena|lena|lagao|likho|hai|hain|tha|thi|the|ka|ki|ke|ko|aaj|kal|khana|khaya|gaya|gayi|gaye|kitna|kitni|kitne|kya|kaise|kaisay|kahan|mein|maine|mera|meri|mujhe|diye|diya|liya|liye|nahi|aur|kharch|kharcha|paisa|paise|bacha|bachat|bachaun|zyada|karo|kardo|do|se|ho|kaun|tum|yaar|salam|shukriya|mahine|hazar|sau|mile|aaye|chai|nashta|yar|kea|kia|krna|krni|karna|karni|karne|krte|karte|kro|sab|saal|hona|cheya|chahiye|chahye|chaiye|chaheye|banao|bana|bachane|bachana|hy|hay|hoon|hun|lekin|phir|abhi|batao|wala|bas|acha|theek|raha|rahi|rahe)\b|[\u0600-\u06ff]/i;
const ENG = /\b(the|is|are|what|how|much|did|i|my|can|spent|spend|bought|for|on|and|left|where|why|save|money|month|today|yesterday|please|thanks|hello)\b/i;
/* 'ur', 'en', or '' when the message could be either */
const ENGLISH = /\b(are|what|how|much|did|does|i|my|can|could|should|would|spent|spend|bought|buy|for|on|and|left|where|when|why|which|who|money|month|today|yesterday|tomorrow|please|thanks|hello|paid|pay|got|get|give|want|need|have|has|had|was|were|you|your|this|that|with|from|last|week|next|one|yes|no|not|am|we|our|some|more|less|good|morning|night|tell|show|remove|afford|about|been|will|it|there|any|many|too|went|took)\b/gi, BOTH = /^(the|do|to|is|me|so|hum|a|an|of|in|at)$/i;
function lang(t) {
  t = roman(t); if (/[\u0600-\u06ff]/.test(t)) return 'ur'; const u = (t.match(new RegExp(URDU, 'gi')) || []).filter((w) => !BOTH.test(w)).length, e = (t.match(ENGLISH) || []).length;
  /* one word like yes or thanks does not change the language */
  return u > e ? 'ur' : e > u ? (/\S\s+\S/.test(t.trim()) ? 'en' : '') : !u && /\b(the|to|a|an|of|at)\b/i.test(t) && t.trim().split(/\s+/).length > 2 ? 'en' : '';
}
const pick = (a, seed) => a[Math.abs(seed) % a.length];
/* Answers in words, in the user's own language. All numbers come from the user's own records. */
const DAYU = (n) => n + ' din';
function answer(r, st, today, seed) {
  const U = st.lang !== 'en', L = (e, u) => pick([].concat(U ? u : e), seed);
  const s = summary(st, today, 0), p = summary(st, today, -1), out = s.tx.filter((x) => x.t === 'out' && x.src !== 'setup'), day1 = out.length ? out.reduce((a, x) => x.d < a ? x.d : a, today) : today, days = diff(day1, today) + 1;
  const daily = out.filter((x) => x.cat !== 'Bills').reduce((a, x) => a + x.amt, 0) / days, tops = {}; out.forEach((x) => { const k = clean(x.name); (tops[k] = tops[k] || { name: x.name, n: 0, sum: 0, cat: x.cat }); tops[k].n++; tops[k].sum += x.amt; });
  const top = Object.values(tops).sort((a, b) => b.sum - a.sum), cat = Object.entries(s.cats).sort((a, b) => b[1] - a[1]), day = (n) => U ? DAYU(n) : n + (n === 1 ? ' day' : ' days'), pct = (a, b) => Math.round(a / b * 100);
  const r10 = (n) => fmt(low(Math.max(0, n)));
  if (r.do === 'say') {
    if (r.k === 'thanks') return L(['Anytime. Thanking me is free, so do it often.', 'Welcome! Now keep that wallet closed.', 'You are welcome. Your future self says thanks too.'], ['Arre koi baat nahi. Paisa bachao, wohi shukriya hai.', 'Khush raho. Bas wallet band rakhna!', 'Shukriya free hai, isliye jitna marzi bolo.']);
    if (r.k === 'who') return L('I am Kanjoos, the wallet that does not like to open. Tell me what you spend and earn, and I will keep the hisaab and warn you before the money is gone.', 'Main Kanjoos hoon, woh wallet jo khulna pasand nahi karta. Tum batao kya kharch kiya aur kya kamaya, hisaab main rakhunga. Paise khatam hone se pehle bata bhi dunga.');
    if (r.k === 'fine') return L(['Good, my zip is closed. ', 'I am great when nobody is shopping. '], ['Main theek, zip band hai. ', 'Bilkul theek, jab tak tum shopping nahi kar rahe. ']) + (s.leftToday >= 0 ? L('You still have ' + fmt(s.leftToday) + ' for today. And you?', 'Aaj ke liye ' + fmt(s.leftToday) + ' baqi hain. Tum sunao?') : L('But you went ' + fmt(-s.leftToday) + ' over today. What happened?', 'Lekin aaj tum ' + fmt(-s.leftToday) + ' zyada kharch kar chuke ho. Kya hua?'));
    if (r.k === 'joke') return L(['I went window shopping. Best trip ever, zero rupees.', 'My wallet is like an onion. When I open it, I cry.', 'The doctor said I need change. I said I keep all my change.'], ['Mera wallet pyaz jaisa hai. Kholta hoon to rona aa jata hai.', 'Dost ne kaha treat do. Maine kaha: beta, sehat ka khayal rakho.', 'Window shopping sab se achi shopping hai. Zero rupay!']);
    return eg(L('Just talk to me normally. Tell me "500 petrol and 200 chai", "salary came, 80,000", "make chai 300" or "delete chai". Or ask "where does my money go?", "how can I save?" or "I want to save 50,000 in 5 months".', 'Bas aam baat karo. Jaise "500 ka petrol aur 200 chai", "salary aa gayi 80,000", "chai 300 kar do" ya "chai hata do". Ya pucho "paise kahan gaye?", "kaise bachaun?" ya "5 mahine mein 50,000 jama karne hain".'));
  }
  if (r.do === 'hello') return L(['Hello! ', 'Hey! '], ['Walaikum salam! ', 'Salam! ', 'Aao ji! ']) + (s.leftToday >= 0 ? L('You have ' + fmt(s.leftToday) + ' for today.', 'Aaj ke liye ' + fmt(s.leftToday) + ' hain.') : L('You are already ' + fmt(-s.leftToday) + ' over today.', 'Aaj tum pehle hi ' + fmt(-s.leftToday) + ' zyada kharch kar chuke ho.')) + ' ' + (s.spentToday ? L('What else did you buy?', 'Aur kya liya?') : L('Nothing spent yet, I am proud. Or are you hiding something?', 'Abhi tak kuch kharch nahi, shabash. Ya chupa rahe ho?'));
  if (r.do === 'plan') { const per = r.amt / r.months, m = Math.round(r.months * 10) / 10, need = Math.ceil(per - st.goal); return L('For ' + fmt(r.amt) + ' in ' + m + (m === 1 ? ' month' : ' months') + ', put away ' + fmt(Math.ceil(per)) + ' a month, about ' + fmt(Math.ceil(per / 30)) + ' a day. ', fmt(r.amt) + ' ' + m + ' mahine mein chahiye to har mahine ' + fmt(Math.ceil(per)) + ' alag karo, yani roz ke ' + fmt(Math.ceil(per / 30)) + '. ') + (need <= 0 ? L('Your savings goal of ' + fmt(st.goal) + ' already covers it. Just do not touch it.', 'Tumhara savings goal ' + fmt(st.goal) + ' hai, is mein ho jayega. Bas haath mat lagana.') : L('That is ' + fmt(need) + ' more than you save now.', 'Abhi jitna bachate ho us se ' + fmt(need) + ' zyada.')) + (per > s.income ? L(' That is more than you earn, so give it more time.', ' Yeh to income se bhi zyada hai, thora time barhao.') : ''); }
  if (r.do === 'savings') return s.left >= 0 ? L(fmt(s.saved) + ' is set aside this month. Stop spending now and it becomes ' + fmt(s.saved + s.left) + '. Tempting, no?', 'Is mahine ' + fmt(s.saved) + ' alag rakhe hain. Abhi haath rok lo to ' + fmt(s.saved + s.left) + ' ban jayenge. Socho!') : L(fmt(s.saved) + ' is set aside, but you are ' + fmt(-s.left) + ' over your limit, so you are eating into it.', fmt(s.saved) + ' alag rakhe thay, lekin tum limit se ' + fmt(-s.left) + ' upar ho, yani bachat kha rahe ho.');
  if (r.do === 'earned') return L('You have ' + fmt(s.income) + ' coming in this month. ' + fmt(s.saved) + ' is for savings and ' + fmt(s.spent) + ' is already gone.', 'Is mahine ki income ' + fmt(s.income) + ' hai. ' + fmt(s.saved) + ' bachat ke liye, aur ' + fmt(s.spent) + ' kharch ho chuke hain.');
  if (r.do === 'compare') { if (!p.any || !p.spent) return L('I was not with you last month, so I cannot compare yet. Ask me next month.', 'Pichle mahine main tumhare sath nahi tha, isliye abhi muqabla nahi ho sakta. Agle mahine puchna.'); const gone = diff(s.c.start, today) + 1, then = p.tx.filter((x) => x.t === 'out' && diff(p.c.start, x.d) < gone).reduce((a, x) => a + x.amt, 0), d = s.spent - then; return L('By this day last month you had spent ' + fmt(then) + ', now it is ' + fmt(s.spent) + '. ', 'Pichle mahine is waqt tak ' + fmt(then) + ' kharch huay thay, ab ' + fmt(s.spent) + ' hain. ') + (d > 0 ? L(fmt(d) + ' more. Slow down.', fmt(d) + ' zyada. Haath rok lo.') : L(fmt(-d) + ' less. Well done!', fmt(-d) + ' kam. Shabash!')); }
  if (!out.length) return L('I have no expenses from you yet this month. Tell me what you spent today and I can answer this.', 'Is mahine abhi tak koi kharcha nahi likha. Pehle batao aaj kya kharch kiya, phir main bataunga.');
  if (r.do === 'top') return L('Mostly on ' + cat[0][0].toLowerCase() + ': ' + fmt(cat[0][1]) + ', ' + pct(cat[0][1], s.spent) + '% of everything. The big one is ' + top[0].name + ', ' + fmt(top[0].sum) + (top[0].n > 1 ? ' over ' + top[0].n + ' times.' : '.'), 'Sab se zyada ' + cat[0][0].toLowerCase() + ' par: ' + fmt(cat[0][1]) + ', yani ' + pct(cat[0][1], s.spent) + '%. Is mein bara kharcha ' + top[0].name + ' hai, ' + fmt(top[0].sum) + (top[0].n > 1 ? ', ' + top[0].n + ' dafa.' : '.')) + (cat[1] ? L(' Then ' + cat[1][0].toLowerCase() + ', ' + fmt(cat[1][1]) + '.', ' Us ke baad ' + cat[1][0].toLowerCase() + ', ' + fmt(cat[1][1]) + '.') : '');
  if (r.do === 'average') return L('About ' + fmt(daily) + ' a day, not counting bills.', 'Roz ka taqreeban ' + fmt(daily) + ', bills ke baghair.') + (days < 4 ? L(' I only have ' + day(days) + ' of records though.', ' Lekin mere paas sirf ' + day(days) + ' ka record hai.') : '') + L(' Try to stay under ' + r10(s.perDay) + '.', ' Koshish karo ' + r10(s.perDay) + ' se neeche raho.');
  if (r.do === 'forecast') { if (s.left < 0) return L('You are already ' + fmt(-s.left) + ' over with ' + day(s.daysLeft) + ' to go. Only spend on what you must.', 'Tum pehle hi ' + fmt(-s.left) + ' upar ho aur ' + day(s.daysLeft) + ' baqi hain. Ab sirf zaroori kharcha.'); const rest = s.left - daily * (s.daysLeft - 1); return (days < 4 ? L('Rough guess, I only know ' + day(days) + ' of you. ', 'Andaza hai, mere paas sirf ' + day(days) + ' ka record hai. ') : '') + (rest >= 0 ? L('Yes, you will make it. ' + fmt(s.left) + ' left for ' + day(s.daysLeft) + ', and about ' + r10(rest) + ' should survive.', 'Haan, mahina nikal jayega. ' + fmt(s.left) + ' hain ' + day(s.daysLeft) + ' ke liye, aur taqreeban ' + r10(rest) + ' bach bhi jayenge.') : L('Not at this speed. You spend ' + fmt(daily) + ' a day, so it is gone in about ' + day(Math.max(1, Math.floor(s.left / daily))) + '. Stay under ' + r10(s.perDay) + ' a day.', 'Is raftaar se nahi. Roz ' + fmt(daily) + ' ja rahe hain, ' + day(Math.max(1, Math.floor(s.left / daily))) + ' mein khatam. Roz ' + r10(s.perDay) + ' se neeche raho.')); }
  if (r.do === 'advice') {
    const often = top.filter((x) => x.n >= 2 && x.cat !== 'Bills')[0], big = top.filter((x) => !/Bills|Family|Health/.test(x.cat))[0], tips = [];
    if (often) tips.push(L(often.name + ', ' + often.n + ' times, ' + fmt(often.sum) + '. Do it half as often and ' + fmt(often.sum / 2) + ' stays with you.', often.name + ' ' + often.n + ' dafa, ' + fmt(often.sum) + '. Aadha kar do to ' + fmt(often.sum / 2) + ' tumhare paas rahenge.'));
    if (big && big !== often) tips.push(L(big.name + ' took ' + fmt(big.sum) + '. Was it worth it? Next time wait a day before you buy.', big.name + ' par ' + fmt(big.sum) + ' gaye. Kya waqai zaroori tha? Agli dafa lene se pehle ek din ruk jana.'));
    tips.push(L('And keep each day under ' + r10(s.perDay) + '.', 'Aur roz ka kharcha ' + r10(s.perDay) + ' se neeche rakho.')); return tips.join('\n\n');
  }
  return L(fmt(s.income) + ' came in, ' + fmt(s.spent) + ' went out, and ' + fmt(s.saved) + ' is saved. ', fmt(s.income) + ' aaye, ' + fmt(s.spent) + ' gaye, aur ' + fmt(s.saved) + ' bachat mein hain. ') + (s.left >= 0 ? L('You have ' + fmt(s.left) + ' for ' + day(s.daysLeft) + '. ', 'Ab ' + fmt(s.left) + ' hain ' + day(s.daysLeft) + ' ke liye. ') : L('You are ' + fmt(-s.left) + ' over. ', 'Tum ' + fmt(-s.left) + ' upar ho. ')) + L('Most of it went on ' + cat[0][0].toLowerCase() + '.', 'Zyada tar ' + cat[0][0].toLowerCase() + ' par gaya.');
}
const PLAN = /\b(ka?rn[iaey]|len[iae]|den[iae]|kh?aree?dn[iae]|jan[ae]|\w+wan[iae]) (hai|hain|hy|hay|he|h)\b|\b(want to|wanna|going to|gonna|planning|plan to|soch rah[aie]|(ka?rn[iae]|len[iae]|jana) chaht[aie])\b/;
const MONTHLY = /\b(ha?r (mahin\w*|month|maah|mah|mahe?ene?y?)|every month|monthly|per month|mahana|each month)\b/;
const dayIn = (t) => { const m = /\b(\d{1,2}) ?(?:st|nd|rd|th|tareekh|tarikh|tareek|tarik|date)\b|\b(?:day|on the|date) (\d{1,2})\b/.exec(t), n = m ? Number(m[1] || m[2]) : 0; return n >= 1 && n <= 31 ? n : 0; };
/* spending per day in one month, without monthly bills, and the highest day */
function byDay(st, today, offset) {
  const s = summary(st, today, offset), days = {}; let top = '';
  s.tx.forEach((x) => { if (x.t === 'out' && !x.bill && x.cat !== 'Bills' && x.src !== 'setup') days[x.d] = (days[x.d] || 0) + x.amt; });
  for (const d in days) if (!top || days[d] > days[top] || (days[d] === days[top] && d > top)) top = d;
  return { days, top, amt: top ? days[top] : 0, c: s.c };
}
const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
/* "5 tareekh", "31 december": the last time that date came */
function dateIn(t, today) {
  const m = new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)? ?(' + MON.join('|') + ')[a-z]*\\b').exec(t) || null, n = m ? Number(m[1]) : dayIn(t); if (!(n >= 1 && n <= 31)) return '';
  const now = toDate(today); let y = now.getFullYear(), k = m ? MON.indexOf(m[2]) : now.getMonth(); const at = () => { const last = new Date(y, k + 1, 0).getDate(); return n > last ? '' : day(new Date(y, k, n)); };
  if (at() > today) { if (m) y--; else k--; } return at();
}
/* monthly bills and the daily limit */
const ALL = /\b(sab|sabhi|saara|saare|sare|sari|saari|all|everything|every thing|poora|pura|poori|puri)\b/, WIPE = /\b(zero|delete|mita\w*|hata\w*|saaf|clear|reset|remove|erase|wipe|naye sire|(dobara|dubara|phir) se|(dobara|dubara) set)\b/;
/* "rent and bills deyny hy": the fixed bills of a month, asked for one after the other until all have an amount */
const KINDS = [['Rent', /\b(rent|kiray\w*|kiraa?ya|karaya|kraya)\b/], ['Bijli bill', /\b(bijl\w*|bijly|electric\w*|light|iesco|lesco|k-?electric|kesc|gepco|fesco|mepco|hesco|pesco)\b/], ['Gas bill', /\b(gas|sui|sngpl|ssgc)\b/], ['Internet bill', /\b(net|internet|wifi|wi-fi|ptcl)\b/], ['Paani bill', /\b(paani|pani|water)\b/], ['Phone bill', /\b(phone|mobile)\b/], ['School fees', /\b(fees?|school|tuition)\b/], ['Committee', /\b(com+[aei]t+(ee|e|i|y)|kamm?[aei]*t[iy]|kamm?[aei]*tee)\b/], ['Installment', /\b(qist\w*|kist|installments?|emi)\b/]];
const kindsIn = (t) => KINDS.filter((k) => k[1].test(t)).map((k) => k[0]), OWE = /\b(d[aei]+[iy]*n[iyae]+|dainy|bharn\w*|bhart\w*|pay|payable|due|owe|have to|need to|har mahin\w*|every month|monthly)\b/, PAID = /\b(paid|diya|diye|dia|dediya|dedia|de di\w*|bhar di\w*|bhara|ada|kar diy?a|ho gay?[aei]+|jama)\b/;
/* which amount belongs to which bill: "rent 45000 bijli 12000 aur gas bhi" and also "45000 rent, 12000 bijli" */
function billPairs(t, st, today) {
  const spots = []; KINDS.forEach((k) => { const m = k[1].exec(t); if (m) spots.push([m.index, m.index + m[0].length, k[0]]); }); spots.sort((a, b) => a[0] - b[0]); if (!spots.length) return [];
  const first = t.search(/\d/), nameFirst = first < 0 || spots[0][0] < first, out = [], num = (x) => amounts(home() ? x : x.replace(/\b\d{1,2} ?(st|nd|rd|th|tareekh|tarikh|tareek|tarik|date)\b/g, ' ')).filter((v) => v >= u(50))[0], other = (x) => { if (!num(x)) return; items(x, st, today).forEach((i) => { if (i.name !== 'Expense' && !kindsIn(clean(i.name)).length) out.push({ name: cap(i.name), amt: i.amt }); }); };
  if (nameFirst) other(t.slice(0, spots[0][0]));
  spots.forEach((p, i) => {
    const seg = nameFirst ? t.slice(p[1], (spots[i + 1] || [t.length])[0]) : t.slice(i ? spots[i - 1][1] : 0, p[0]), bits = seg.split(/,(?!\d{3}\b)|\baur\b|\band\b|;|\n/), at = nameFirst ? bits.findIndex((x) => num(x)) : bits.map((x) => !!num(x)).lastIndexOf(true);
    if (at >= 0) out.push({ name: p[2], amt: num(bits[at]) }); bits.forEach((x, j) => { if (j !== at) other(x); });
  });
  if (!nameFirst) other(t.slice(spots[spots.length - 1][1])); return out;
}
/* "salary 100000, rent 30000, bijli 8000": all of the month in one message */
const PAY1 = /\b(?:meri |my )?(?:monthly )?(?:salary|sallary|tankhwa|tankhuwa|tankha|income)\b(?: (?:is|hai|hy|h|=|:))? ?((?:rs\.? ?)?[\d,.]+ ?(?:k|hazar|hazaar|thousand|lakh|lac)?(?: \d+ ?(?:hazar|hazaar|thousand))?)\b,?/;
function wholeMonth(t, st, today) {
  if (PAID.test(t) || /\?/.test(t)) return null; const m = PAY1.exec(t), pay = m ? amounts(m[1]).filter((v) => v >= u(1000))[0] || 0 : 0, rest = pay ? t.replace(m[0], ' ').replace(/^[\s,]*(aur|and)?\s*/, '') : t, list = billPairs(rest.replace(MONTHLY, ' '), st, today), kinds = kindsIn(rest);
  if (!list.length || kinds.some((k) => (st.bills || []).some((b) => kindsIn(clean(b.name)).includes(k)))) return null;
  if (!pay && (kinds.filter((k) => list.some((x) => x.name === k)).length < 2)) return null;
  return { do: 'billset', list, more: kinds.filter((k) => !list.some((x) => x.name === k)), pay: pay || undefined };
}
function billTalk(text, t, st, today) {
  const month = wholeMonth(t, st, today); if (month && (month.pay || !(st.ctx && st.ctx.ask === 'bills'))) return month;
  const on = st.ctx && st.ctx.ask === 'bills' ? st.ctx : null, kinds = kindsIn(t), had = (k) => (st.bills || []).some((b) => (KINDS.find((x) => x[0] === k) || [0, /^$/])[1].test(clean(b.name))), asks = /\?|\b(kitn\w*|kab|kya|kaun|kon|kn|baqi|list|show|reh|bache|left|how|which|what|delete|hata\w*|remove|kaise|kyun)\b/.test(t);
  if (!on) {
    if (asks || PAID.test(t) || amounts(t).length || !OWE.test(t) || !(kinds.length || /\bbills?\b/.test(t))) return null;
    const want = kinds.filter((k) => !had(k)), any = /\bbills\b/.test(t) && !(st.bills || []).some((b) => clean(b.name) !== 'rent'); return want.length || any ? { do: 'billask', want, any } : { do: 'bills' };
  }
  const it = items(text, st, today), left = on.want || [];
  if (it.length && !PAID.test(t)) {
    const named = it.map((x) => ({ amt: x.amt, k: x.name === 'Expense' ? '' : kindsIn(clean(x.name))[0] || '', name: x.name, cat: x.cat })), bare = amounts(t).filter((v) => v >= u(100));
    /* only numbers: they belong to the bills just asked for, in the same order */
    if (!kinds.length && named.every((x) => x.name === 'Expense')) { if (left.length && bare.length <= left.length) return { do: 'billset', list: bare.map((a, i) => ({ name: left[i], amt: a })) }; if (!left.length) return null; }
    if (kinds.length) { const list = billPairs(t, st, today), got = list.map((x) => x.name); if (list.length) return { do: 'billset', list, more: kinds.filter((k) => !got.includes(k) && !had(k)) }; }
    else if (named.every((x) => x.name !== 'Expense' && !['Food', 'Transport', 'Shopping'].includes(x.cat))) return { do: 'billset', list: named.map((x) => ({ name: cap(x.name), amt: x.amt })), more: [] };
    return null;
  }
  if (/\b(pata nah\w*|pta n\w*|not sure|dont know|don't know|no idea|yaad nah\w*|maloom nah\w*|andaza nah\w*)\b/.test(t)) return { do: 'billguess' };
  if (/\bbills\b/.test(t) && !asks && OWE.test(t) && kinds.every((k) => k === 'Rent') && !(st.bills || []).some((b) => clean(b.name) !== 'rent')) return { do: 'billask', want: ['Rent'].filter((k) => !had(k) && (kinds.length || left.includes(k))), any: true };
  if (kinds.length && !asks) return { do: 'billask', want: [...new Set(left.concat(kinds))].filter((k) => !had(k)) };
  if (/^(aur )?(bas|bus|nah\w*|nai|no|nope|none|nothing|koi (aur )?(bill )?nah\w*|itne? hi|that ?i?s all|thats all|done|ho gay?a|skip|chh?or\w*|rehne do|baad me\w*|later)\b/.test(t) && t.split(' ').length < 7) return { do: 'billdone' };
  return null;
}
function plans(text, t, st, today) {
  const c = st.ctx || {};
  if (/\b(wapas la\w*|restore|undo reset|bring (it )?back)\b/.test(t) && st.trash) return { do: 'restore' };
  if (!/\b(limit|bills? (de|diy))\b/.test(t) && (/^(please )?reset\b|\b(start over|start fresh|start again|naye sire se|zero se shuru|reset (kar\w*|do|everything|all|app))\b/.test(t) || (ALL.test(t) && WIPE.test(t)))) return { do: 'reset', only: /\b(kharch\w*|expenses?|spending|records?|entries)\b/.test(t) && !/\b(salary|income|goal|sab kuch\w*|everything)\b/.test(t) };
  const bt = billTalk(text, t, st, today); if (bt) return bt;
  if (c.ask === 'billday') { const m = /^\D*(\d{1,2})\D*$/.exec(t); if (m && m[1] >= 1 && m[1] <= 31) return { do: 'billday', id: c.id, day: Number(m[1]) }; }
  const DAY = '(din|date|tareekh|tarikh|day|days)', MOST = '(sab ?se (zyada|ziada|zada|ziyada|mehnga|bara)|most|highest|biggest|expensive|max|maximum|zyada|mehnga|mehngi)';
  if (new RegExp('\\b' + MOST + '\\b.*\\b' + DAY + '\\b|\\b' + DAY + '\\b.*\\b' + MOST + '\\b').test(t) && !/\b(limit|bill|daily|kar do|kardo)\b/.test(t) && !amounts(t).some((x) => x > 31)) return { do: 'topday' };
  if (/\b(kitn\w*|kharch\w*|spent|spend|spending|how much|kya kya|what did)\b/.test(t) && !MONTHLY.test(t) && !amounts(t).some((x) => x > 31)) { const on = dateIn(t, today); if (on) return { do: 'onday', d: on }; }
  const d = dayIn(t), it = items(d ? t.replace(/\b\d{1,2} ?(st|nd|rd|th|tareekh|tarikh|tareek|tarik|date)\b( ko)?|\b(day|on the|date) \d{1,2}\b/, ' ') : text, st, today), n = it.length ? it[0].amt : 0;
  if (c.ask === 'bill' && n && it.length === 1 && it[0].name === 'Expense') return { do: 'billpay', id: c.id, amt: n };
  if (c.ask === 'salary' && n && it.length === 1 && it[0].name === 'Expense') return { do: 'incomeplan', mode: 'set', amt: n };
  if (/\b(goal|target)\b/.test(t) && (n || /\b(zero|0)\b/.test(t))) return { do: 'goal', amt: n };
  if (/\bpay ?day\b/.test(t) && (d || /\b\d{1,2}\b/.test(t))) { const p = d || Number(/\b(\d{1,2})\b/.exec(t)[1]); if (p >= 1 && p <= 31) return { do: 'payday', day: p }; }
  if (/\blimit\b/.test(t) && !/\b(credit|card)\b/.test(t)) return /\b(auto|automatic|hata\w*|remove|khatam|off)\b/.test(t) ? { do: 'limit', amt: 0 } : n ? { do: 'limit', amt: n } : { do: 'limit?' };
  const k1 = kindsIn(t); if (k1.length === 1 && /\b(bills?|due|rent|kiraya|committee|fees?|qist)\b/.test(t) && /\b(due|last date|unpaid|tak|den[aiey]+ (hai|hain|hy|h|he)|dena|bharna|(aaya|aya|aya hua|aaya hua) (hai|hy|h|he)|aa gaya|agaya)\b/.test(t) && !/\b(diya|diye|di|paid|bhar diya|kar diya|ho gaya|karna nahi)\b/.test(t) && !/\?/.test(text)) {
    const md = new RegExp('\\b(\\d{1,2}) ?(?:st|nd|rd|th)? ?(?:of )?(' + MON.join('|') + ')[a-z]*\\b').exec(t), dd = md ? Number(md[1]) : d, am = amounts((md ? t.replace(md[0], ' ') : t).replace(/\b\d{1,2} ?(st|nd|rd|th|tareekh|tarikh|tareek|tarik|date)\b/, ' ')).filter((x) => x >= u(50));
    if (am.length === 1) return { do: 'billadd', name: k1[0], amt: am[0], day: dd >= 1 && dd <= 31 ? dd : 0, due: 1 };
  }
  const billy = /\b(bills?|bijli|gas|internet|wifi|electricity)\b/.test(t);
  if (n && it.length === 1 && MONTHLY.test(t) && (billy || !/\b(aat[aei]|aatay|milt[aei]|miltay|earn\w*|kamat[aei]|receive|get|freelanc\w*|income|salary|tankhwa|save|bachat|bachan\w*)\b/.test(t))) {
    const nm = cap(it[0].name.toLowerCase().split(' ').filter((w) => !/^(ha?r|mahin\w*|maah|mah|every|month|monthly|per|mahana|each|ya+r|bhai|main|mein|me|mai|my|i|hun|hoon|hu|hon|hai|hy|h|ko|ki|ka|ke|dey?ta|dey?ti|dena|deni|deyna|jata|jati|jate|hota|hoti|hote|aata|aati|aate|deta|deti|dete|bharta|bharna|bharni|pay|due|bill|bills)$/.test(w)).join(' ')) || 'Bill', own = kindsIn(t).filter((k) => k === 'Rent' || k === 'Committee');
    if (own.length === 1 && kindsIn(t).length === 1) return { do: 'billadd', name: own[0], amt: n, day: d };
    return { do: 'billadd', name: billy && !/\brent|kiraya\b/i.test(nm) && nm !== 'Bill' ? nm + ' bill' : nm, amt: n, day: d };
  }
  if (!n && st.bills.length) {
    const b = billFor(st, today, t); if (b && /\b(paid|de di\w*|dediya|dedia|diya|bhar di\w*|ada|jama|pay kar\w*|kar diya|done)\b/.test(t)) return { do: 'billpaid', id: b.id };
  }
  if (!n && /\bbills\b|\bbill (kaun|kitn|baqi|list|reh)/.test(t) && !/\b(kharch\w*|spent|spend|gaye|gaya)\b/.test(t)) return { do: 'bills' };
  return null;
}
/* "20 december ko 5000 ki shopping", "pichle mahine 8000 ka bill diya", "15 tareekh ko 700 chai": the day is taken out first, so it is never read as money.
   {d, rest, month} month = only the month was said, d is then its last day */
function pastDate(text, today) {
  const t = clean(text).replace(/,(?=\d)/g, ''), T = toDate(today), y0 = T.getFullYear(), m0 = T.getMonth(), full = MONTHS.map((m) => m.toLowerCase()).join('|'), ab = MON.join('|') + '|sept'; let m, yy, mm, dd = 0, hit = '';
  if (MONTHLY.test(t) || /\b(due|tak|last date|unpaid|until|by)\b/.test(t)) return null;
  const idx = (w) => MON.indexOf(w.slice(0, 3)), yr = '(?:[ ,]*(20\\d\\d)\\b(?! ?(?:rs|rupay|rupees|rupaye|ka|ki|ke|wala)\\b))?', tail = '(?: ?(?:ko|ke din|ki|ka|ke|mein|main|me|pe|par|on|wale din)\\b)?';
  if ((m = new RegExp('\\b(?:on |the )*(\\d{1,2}) ?(?:st|nd|rd|th)? ?(?:of )?(' + full + '|' + ab + ')\\b' + yr + tail).exec(t)) && +m[1] >= 1 && +m[1] <= 31) { dd = +m[1]; mm = idx(m[2]); yy = +m[3] || 0; hit = m[0]; }
  else if ((m = new RegExp('\\b(?:on )?(' + full + '|' + ab + ') (\\d{1,2})(?:st|nd|rd|th)?\\b(?![\\d.])' + yr + tail).exec(t)) && +m[2] >= 1 && +m[2] <= 31 && amounts(t.replace(m[0], ' ')).length) { dd = +m[2]; mm = idx(m[1]); yy = +m[3] || 0; hit = m[0]; }
  else if ((m = /\b(?:on |the )*(\d{1,2}) ?(?:st|nd|rd|th)? ?(?:tareekh|tarikh|tareek|tarik|date)\b(?: ?(?:ko|ki|ka|ke|mein|pe|par))?/.exec(t)) && +m[1] >= 1 && +m[1] <= 31) { dd = +m[1]; hit = m[0]; mm = m0; yy = y0; if (/\b(pichl[aei] (mahin\w*|month)|last month)\b/.test(t) || dd > T.getDate()) { mm--; if (mm < 0) { mm = 11; yy--; } } }
  else if ((m = /\b(?:in )?(?:pichl[aei] (?:mahin\w*|month)|last month|guzish?ta mah)\b(?: ?(?:mein|main|me|ko|ki|ka|ke))?/.exec(t))) { mm = m0 - 1; yy = y0; if (mm < 0) { mm = 11; yy--; } hit = m[0]; }
  else if ((m = new RegExp('\\b(?:in |last |during |for )?(' + full.replace('|may|', '|') + ')\\b' + yr + tail).exec(t)) || (m = new RegExp('\\b(?:in |last )(may)\\b' + yr).exec(t)) || (m = new RegExp('\\b(may) (?:mein|main|ki|ka|ke)\\b').exec(t))) { mm = idx(m[1]); yy = +m[2] || 0; hit = m[0]; if (mm === m0 && !yy) return null; }
  else return null;
  if (/\b(pichl[aei]|last) (sal|saal|year)\b/.test(t) && !yy) { yy = y0 - 1; }
  if (!yy) { yy = y0; if (day(new Date(yy, mm, dd || 1)) > today) yy--; if (diff(day(new Date(yy, mm, dd || 28)), today) > 320) return null; }
  const last = new Date(yy, mm + 1, 0).getDate(), d = day(new Date(yy, mm, Math.min(dd || last, last))); if (d > today || yy < y0 - 10) return null;
  const rest = t.replace(hit, ' ').replace(/\b(pichl[aei]|last) (sal|saal|year|mahin\w*|month)\b( (ko|ki|ka|ke|mein))?/g, ' ').replace(/\s+/g, ' ').trim(); return amounts(rest).length ? { d, rest, month: !dd } : null;
}
function parse(text, st, today) {
  const w = looksLikeAlert(text) ? null : pastDate(text, today);
  if (w) { const r = parseNow(w.rest, st, today); if (['spend', 'income', 'save'].includes(r.do) || (r.do === 'incomeplan' && !r.mode.match(/monthly/) && w.d < cycle(st, today, 0).start)) { if (r.do === 'incomeplan') Object.assign(r, { do: 'income', kind: 'salary', name: 'Salary' }); r.d = w.d; if (r.items) r.items.forEach((x) => { x.d = w.d; }); return Object.assign(r, { rest: w.rest, noDay: w.month }); } }
  return parseNow(text, st, today);
}
function parseNow(text, st, today) {
  const t = clean(text), it = items(text, st, today), n = it.length ? it[0].amt : 0;
  if (!t) return { do: 'none' };
  if (looksLikeAlert(text)) { const a = parseAlert(text); if (a) return { do: 'alert', a }; }
  const pl = plans(text, t, st, today); if (pl) return pl;
  /* "party karni hai" is a plan, not money already spent */
  if (st.ctx && st.ctx.ask === 'plan' && it.length === 1 && it[0].name === 'Expense') return { do: 'plan', amt: n, name: st.ctx.name };
  const co = coach(t, n, it, st); if (co) return co;
  if (PLAN.test(t) && !/\b(sav\w*|bach\w*|salary|tankhwa|delete|hata\w*|change|edit|remove|kitn\w*|kya|kaise|how)\b/.test(t)) { const nm = (n ? it[0] : items(text + ' 1', st, today)[0] || {}).name || ''; if (nm && nm !== 'Expense') return n ? { do: 'plan', amt: n, name: nm } : { do: 'askplan', name: nm }; }
  const talk = converse(t, n, it, st, today); if (talk) return talk;
  if (/^(undo|remove last|delete last|galat|ghalat|wapas|cancel|واپس|غلط)\b/.test(t)) return { do: 'undo' };
  if (!n && has(t, /^(hi|hello|hey|salam|salaam|assalam|aoa|السلام|سلام)/)) return { do: 'hello' };
  if (n && has(t, /\b(can i|afford|should i|le s[au]k|kar s[au]k|kharee?d s[au]k|le lun|lelun|le loon|kharee?d lun)/)) return { do: 'afford', amt: n };
  if (!n && has(t, /(kitn|how much|total|bacha|bache|left|remaining|baaki|baqi|summary|hisaab|hisab|kahan|where|کتن|حساب|باقی)/)) {
    const span = has(t, /\b(aaj|today)\b|آج/) ? 'today' : has(t, /\b(kal|yesterday)\b/) ? 'yesterday' : has(t, /haft|week|ہفت/) ? 'week' : 'month';
    if (has(t, /bacha|bache|left|remaining|baaki|baqi|باقی|can i spend/)) return { do: 'left' };
    let cat = null, name = null;
    for (const w of t.split(/[\s?]+/)) { const c = CATS.find((k) => k.toLowerCase() === w); if (c) { cat = c; break; } }
    if (!cat) for (const w of t.split(/[\s?]+/)) { if (/^(khane|khaane|khana)$/.test(w)) { cat = 'Food'; break; } if (LOOK[w] && !FILL.has(w)) { if (st.tx.some((x) => clean(x.name).includes(w))) name = w; else cat = LOOK[w]; break; } }
    if (!cat && !name) for (const w of t.split(/[\s?]+/)) if (w.length > 3 && !FILL.has(w) && st.tx.some((x) => clean(x.name).split(' ').includes(w))) { name = w; break; }
    return { do: 'total', span, cat, name };
  }
  if (n && has(t, /\b(salary|tankhwa|tankhuwa|tankha|pagaar)\b|تنخواہ/)) return { do: 'income', kind: 'salary', amt: n, name: 'Salary', d: it[0].d };
  if (n && has(t, /\b(income|freelance|freelancing|bonus|received|receive|got|mile|milay|mila|mili|aaye|aa ?gay[ei]?|aa ?gai|profit|commission|refund)\b|ملے|ملا|آئے/) && !has(t, /\b(paid|spent|diye|diya|bought)\b/)) {
    const nm = it[0].name.split(' ').filter((w) => !/^(mile|milay|mila|mili|got|aaye|aa|received|income|gay)$/i.test(w)).join(' ');
    return { do: 'income', kind: 'extra', amt: n, name: cap(nm && nm !== 'Expense' ? nm : 'Extra income'), d: it[0].d };
  }
  if (n && has(t, /^(save|saved|bachat|bachaye|bachaya)\b|\b(save kiy|save kar|bachat mein|bachat me|bachaye|savings|bacha (liye|liya|lie)|jama (kiye|kiya|kar diye|kar liye))\b|بچت/)) return { do: 'save', amt: n, d: it[0].d };
  if (n) return { do: 'spend', items: it };
  return { do: 'unsure' };
}

/* Payment messages from banks and wallets */
const SECRET = /\b(otp|one[- ]?time|verification code|security code|pin code|password|passcode|cvv|do not share)\b/i;
const OUT = /\b(debited|debit|spent|purchase|paid|payment (?:of|to|made)|sent|transferred|withdrawn|withdrawal|charged|deducted|bill pay)/i;
const IN = /\b(credited|received|deposited|cash ?back|refund(?:ed)?|has sent you|sent you)\b/i;
function looksLikeAlert(t) { t = String(t); if (SECRET.test(t)) return false; const M = ownCur().money; M.lastIndex = 0; return M.test(t) && (OUT.test(t) || IN.test(t)) && (/\b(a\/c|account|acct|card|ending|iban|raast|trx|txn|tid|ref|avl|balance|wallet|dear customer|via|has been|successful|successfully)\b/i.test(t)); }
function parseAlert(t) {
  t = String(t).replace(/\s+/g, ' ').trim(); if (SECRET.test(t)) return null;
  let m, amt = 0; const M = ownCur().money; M.lastIndex = 0;
  while ((m = M.exec(t))) { const pre = t.slice(Math.max(0, m.index - 24), m.index); if (/(bal|balance|limit|fee|charges|tax)\D*$/i.test(pre)) continue; const v = Number((m[1] || m[2]).replace(/,/g, '')); if (v > 0) { amt = v; break; } }
  if (!amt || !(OUT.test(t) || IN.test(t))) return null;
  if (/\b(win|won|offer|discount|up ?to|flat|apply now|loan)\b/i.test(t) && !/\b(debited|credited|a\/c|account|card)\b/i.test(t)) return null;
  const inn = IN.test(t) && !/\b(debited|deducted|you (?:have )?(?:paid|sent)|purchase)\b/i.test(t);
  const re = inn ? /\bfrom\s+(.+)/i : /\b(?:at|to)\s+(.+)/i;
  let name = ''; const r = re.exec(t);
  if (r) name = r[1].split(/\s+(?:on|via|from|using|through|dated|has|is|was|successfully|successful|ref|trx|txn|tid|for|with|your|in)\b|[.,;:]|\s-\s|\s\d{2}[-\/]/i)[0].trim();
  if (/^(your|a\/c|account|acct|iban|\*|x{2,}|\d)/i.test(name)) name = '';
  const cash = /\b(atm|cash withdraw)/i.test(t);
  const own = /\b(own account|self transfer)\b/i.test(t) || /^(easypaisa|jazzcash|jazz cash|nayapay|sadapay)( (account|wallet))?$/i.test(name);
  if (name && name === name.toUpperCase()) name = name.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
  return { dir: inn ? 'in' : 'out', amt, name: name.slice(0, 32), cash, own, salary: inn && /\b(salary|payroll)\b/i.test(t) };
}

/* Printed receipts, after the photo has been turned into text */
/* what the AI saw on a receipt, line by line. Every line is kept, and the lines always add up to what was paid.
   a line: n name, q quantity, a amount, c category, x 1 when it is not a bought thing (tax, fee, discount) */
const cents = (v) => Math.round(v * 100) / 100, closeTo = (a, b) => Math.abs(a - b) <= Math.max(1.5, b * 0.002);
function photoReceipt(o, learn) {
  const shop = String(o.shop || '').slice(0, 32), n = (v) => (isFinite(v) && v > 0 ? Number(v) : 0), read = (o.items || []).filter((x) => x.name && x.amount > 0).map((x) => ({ n: neat(x.name), q: n(x.qty) || 1, a: cents(x.amount), c: CATS.includes(x.category) ? x.category : category(x.name, learn) }));
  const more = (o.extras || []).filter((x) => x.name && x.amount > 0).map((x) => ({ n: neat(x.name), a: cents(x.amount), x: 1 })), off = n(o.discount), tax = n(o.tax), sum = (l) => cents(l.reduce((v, x) => v + x.a, 0)), base = cents(sum(read) + sum(more) - off), total = n(o.total) || base, out = { shop, total, paid: total, tax, taxIn: true, points: 0, lines: [], ok: true, sure: !!n(o.total) }; if (!total) return Object.assign(out, { groups: [], sure: false });
  const sc = category(shop, learn), by = {}; read.forEach((x) => { by[x.c] = (by[x.c] || 0) + x.a; }); const main = Object.keys(by).sort((a, b) => by[b] - by[a])[0] || (sc !== 'Other' ? sc : 'Shopping');
  let lines = read.concat(more); if (off) lines.push({ n: 'Discount', a: -off, x: 1 });
  if (tax && !closeTo(base, total) && closeTo(base + tax, total)) { lines.push({ n: 'Sales tax', a: tax, x: 1 }); out.taxIn = false; }
  let gap = cents(total - sum(lines)); if (!read.length || gap < -total * 0.35 || gap > total * 0.5) { lines = [{ n: shop || 'Receipt', q: 1, a: total, c: main }]; out.ok = !read.length; gap = 0; }
  /* never hide a difference: a few paisa is rounding, more than that is a line that was not read well */
  if (gap) { const small = closeTo(cents(total - gap), total); lines.push({ n: small ? 'Rounding' : 'Not read clearly', a: gap, x: 1 }); if (!small) out.ok = false; }
  const pts = n(o.points); if (pts && pts < total) { out.points = pts; out.paid = cents(total - pts); lines.push({ n: 'Loyalty points', a: -pts, x: 1 }); }
  lines.forEach((x) => { if (x.x) x.c = main; }); out.lines = lines; out.groups = billGroups(lines, shop); return out;
}
/* short capitals like OK or 1KG stay as printed, SHOUTING does not */
function neat(s) { return String(s).replace(/\s+/g, ' ').trim().slice(0, 48).split(' ').map((w) => /[a-z]/.test(w) || !/\d|[A-Z]{3}/.test(w) ? w : /\d/.test(w) ? w.toLowerCase().replace(/(\d)l$/, '$1L') : /^(POS|FBR|GST|TV|LED|USB)$/.test(w) ? w : w.charAt(0) + w.slice(1).toLowerCase()).join(' '); }
/* one record for each category, with its own lines inside */
function billGroups(lines, shop) {
  const by = {}, out = []; lines.forEach((x) => { (by[x.c] = by[x.c] || []).push(x); });
  for (const c in by) out.push({ cat: c, amt: cents(by[c].reduce((v, x) => v + x.a, 0)), name: shop || by[c].filter((x) => !x.x).map((x) => x.n).slice(0, 3).join(', ').slice(0, 40) || 'Receipt', items: by[c].map((x) => [x.n, x.x ? 0 : x.q || 1, x.a]) });
  /* a discount bigger than its category goes to the biggest one */
  out.sort((a, b) => b.amt - a.amt); while (out.length > 1 && out[out.length - 1].amt <= 0) { const l = out.pop(); out[0].amt = cents(out[0].amt + l.amt); out[0].items.push(...l.items); } return out.filter((g) => g.amt > 0);
}
function parseReceipt(text, learn) {
  const lines = String(text).split(/\n+/).map((l) => l.replace(/[|_~]+/g, ' ').replace(/\s+/g, ' ').trim()).filter((l) => l.length > 2);
  const num = (l) => { const m = l.replace(/(\d)\s*,\s*(\d{3})/g, '$1$2').replace(/(\d)\s*\.\s*(\d{2})\b/g, '$1.$2').match(/(\d+(?:\.\d{1,2})?)\s*(?:\/-|rs|pkr|=)?\s*$/i); return m ? Number(m[1]) : 0; };
  const skip = /(sub ?-?total|tax|gst|fbr|pos fee|cash|change|discount|saving|invoice|receipt|bill ?no|date|time|tel|phone|ph[:.]|ntn|strn|cashier|counter|customer|qty|items?\b|thank|visit|www|balance|card|tender|paid|address|road|street)/i;
  let shop = '', total = 0, best = 0;
  for (const l of lines) if (/[a-z]{3}/i.test(l) && !/\d{4,}/.test(l) && !/(receipt|invoice|welcome|tax|date)/i.test(l)) { shop = l.replace(/[^a-z0-9 &'.\-]/gi, '').trim(); break; }
  for (const l of lines) { const v = num(l); if (!v) continue; let s = 0; if (/(grand|net)\s*(total|amount|payable)|amount\s*(due|payable)|payable|total\s*(bill|payable|amount)/i.test(l)) s = 3; else if (/\btotal\b/i.test(l) && !/sub ?-?total|total\s*(items?|qty|tax|disc|sav)/i.test(l)) s = 2; else if (/sub ?-?total/i.test(l)) s = 1; if (s && s >= best) { best = s; total = v; } }
  const got = [];
  for (const l of lines) { if (skip.test(l) || /total|payable/i.test(l)) continue; const v = num(l), name = l.replace(/[\d.,x*@\/\-=]+\s*(rs|pkr)?\s*/gi, ' ').replace(/[^a-z ]/gi, ' ').replace(/\s+/g, ' ').trim(); if (v >= u(5) && name.length >= 3 && (!total || v <= total)) got.push({ name: cap(name.toLowerCase()).slice(0, 28), amt: v, cat: category(name, learn) }); }
  const s = got.reduce((a, x) => a + x.amt, 0), ok = total && got.length && Math.abs(s - total) <= Math.max(2, total * 0.02);
  const groups = [];
  if (ok) { const by = {}; got.forEach((x) => { (by[x.cat] = by[x.cat] || []).push(x); }); for (const c in by) groups.push({ cat: c, amt: by[c].reduce((a, x) => a + x.amt, 0), name: by[c].map((x) => x.name).slice(0, 3).join(', ') }); const gap = Math.round((total - s) * 100) / 100; if (gap) groups.sort((a, b) => b.amt - a.amt)[0].amt += gap; }
  else if (total) { const c = {}; got.forEach((x) => { if (x.cat !== 'Other') c[x.cat] = (c[x.cat] || 0) + 1; }); const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; const sc = category(shop, learn); groups.push({ cat: sc !== 'Other' ? sc : top || 'Shopping', amt: total, name: shop || 'Receipt' }); }
  const kept = ok ? got.map((x) => ({ n: x.name, q: 1, a: x.amt, c: x.cat })) : total ? [{ n: shop.slice(0, 32) || 'Receipt', q: 1, a: total, c: groups[0].cat }] : [], gap = ok ? cents(total - s) : 0; if (gap) kept.push({ n: 'Tax and rounding', a: gap, x: 1, c: groups[0].cat });
  return { shop: shop.slice(0, 32), total, paid: total, groups: total ? billGroups(kept, shop.slice(0, 32)) : [], items: ok ? got : [], lines: kept, ok: true };
}

function future(m, years, rate) { const i = Math.pow(1 + rate / 100, 1 / 12) - 1; return i ? m * (Math.pow(1 + i, years * 12) - 1) / i : m * years * 12; }
function big(n) { const s = C.sym + gap(); return C.one === 'rupee' ? (n >= 1e7 ? s + (n / 1e7).toFixed(2) + ' crore' : s + (Math.round(n / 100) * 100).toLocaleString('en-US')) : n >= 1e6 ? s + (n / 1e6).toFixed(2) + ' million' : fmt(near5(n, 100)); }
function csv(st) { const q = (s) => { s = String(s == null ? '' : s); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; return 'Date,Type,Name,Category,Amount' + (home() ? '' : ' (' + C.code + ')') + ',Items\n' + st.tx.slice().sort((a, b) => a.d < b.d ? -1 : 1).map((x) => [x.d, { out: 'Spent', in: 'Income', save: 'Saved', pay: 'Card payment' }[x.t], q(x.name), x.cat || '', x.amt, q((x.items || []).map((i) => i[0] + (i[1] && i[1] !== 1 ? ' x' + i[1] : '') + ' ' + i[2]).join('; '))].join(',')).join('\n'); }
/* the AI sometimes talks first and then adds its form with { }. People must only ever see the words */
const wordsOnly = (t) => String(t).split(/```|\{|"(?:intent|reply|actions)"\s*:/)[0].trim();
const tidyChat = (l) => l.map((m) => { if (!m || !m.k || typeof m.text !== 'string' || !/\{\s*"|"(intent|reply|actions)"\s*:/.test(m.text)) return m; const f = /"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(m.text), w = wordsOnly(m.text) || (f ? f[1].replace(/\\n/g, '\n').replace(/\\(.)/g, '$1') : ''); return w ? Object.assign({}, m, { text: w }) : null; }).filter(Boolean);
function valid(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.tx)) return null;
  const s = Object.assign(fresh(), o); const N = (v, d, a, b) => { v = Number(v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  s.cur = CUR[o.cur] ? o.cur : 'PKR'; s.rates = {}; if (o.rates && typeof o.rates === 'object') for (const k in o.rates) if (CUR[k] && o.rates[k] > 0 && isFinite(o.rates[k])) s.rates[k] = Number(o.rates[k]);
  s.income = N(s.income, 80000, 0, 1e9); s.extras = (Array.isArray(o.extras) ? o.extras : []).filter((x) => x && isFinite(x.amt) && x.amt > 0).map((x) => ({ id: String(x.id || uid()), name: String(x.name || 'Other income').slice(0, 40), amt: Number(x.amt) }));
  if (typeof o.name === 'string') s.name = o.name.trim().slice(0, 20); else delete s.name;
  s.goal = N(s.goal, 0, 0, s.income + extra(s)); s.lang = o.lang === 'en' ? 'en' : 'ur'; s.payday = Math.round(N(s.payday, 1, 1, 31)); s.byPay = o.byPay === true;
  s.tx = o.tx.filter((x) => x && ['out', 'in', 'save', 'pay'].includes(x.t) && isFinite(x.amt) && x.amt > 0 && /^\d{4}-\d{2}-\d{2}$/.test(x.d)).map((x) => ({ id: String(x.id || uid()), t: x.t, amt: Number(x.amt), name: String(x.name || '').slice(0, 60), cat: x.t === 'out' ? (CATS.includes(x.cat) ? x.cat : 'Other') : undefined, d: x.d, src: String(x.src || ''), kind: x.kind, use: x.use, bill: x.bill ? String(x.bill) : undefined, rc: x.rc ? String(x.rc).slice(0, 80) : undefined, items: Array.isArray(x.items) ? x.items.filter((y) => Array.isArray(y) && isFinite(y[2])).slice(0, 70).map((y) => [String(y[0]).slice(0, 48), Number(y[1]) || 0, Number(y[2])]) : undefined }));
  const A = (v) => Array.isArray(v) ? v : []; s.limit = N(s.limit, 0, 0, 1e8); s.nudged = o.nudged && typeof o.nudged === 'object' ? o.nudged : {};
  s.bills = A(o.bills).filter((x) => x && isFinite(x.amt) && x.amt > 0).map((x) => ({ id: String(x.id || uid()), name: String(x.name || 'Bill').slice(0, 40), amt: Number(x.amt), day: Math.round(N(x.day, 0, 0, 31)), dup: !!x.dup, from: /^\d{4}-\d{2}-\d{2}$/.test(x.from) ? x.from : '' }));
  /* what it was told and taught: facts, own words, and which jokes they like */
  s.teach = o.teach === true; s.years = A(o.years).map(Number).filter((y) => y > 1990 && y < 2100).slice(0, 20); s.know = A(o.know).filter((x) => x && typeof x.text === 'string' && x.text).slice(-60).map((x) => ({ id: String(x.id || uid()), text: x.text.slice(0, 140), k: ['save', 'like', 'day'].includes(x.k) ? x.k : '', w: String(x.w || '').slice(0, 40), at: String(x.at || '') }));
  const O = (v, f) => { const r = {}; if (v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).slice(-300).forEach((k) => { const y = f(v[k]); if (y && k.length < 90 && k !== '__proto__') r[k] = y; }); return r; };
  s.words = O(o.words, (x) => typeof x === 'string' ? x.slice(0, 120) : ''); s.taste = O(o.taste, (x) => x === 1 || x === -1 ? x : 0);
  s.old = A(o.old).filter((x) => x && Array.isArray(x.m)).slice(-40).map((x) => ({ at: Number(x.at) || 0, title: String(x.title || 'Chat').slice(0, 60), m: x.m.filter((y) => y && typeof y.text === 'string').slice(-60).map((y) => ({ k: y.k ? 1 : undefined, secret: y.secret ? 1 : undefined, text: y.text.slice(0, 2000), d: String(y.d || ''), rows: Array.isArray(y.rows) ? y.rows.map(String).slice(0, 12) : undefined })) }));
  if (o.trash && o.trash.data && Array.isArray(o.trash.data.tx)) s.trash = { at: Number(o.trash.at) || 0, data: o.trash.data }; else delete s.trash;
  s.log = A(o.log).filter((x) => x && isFinite(x.at)).slice(-1000).map((x) => ({ at: Number(x.at), what: String(x.what || '').slice(0, 80), from: String(x.from || '').slice(0, 40), to: String(x.to || '').slice(0, 40) }));
  s.chat = Array.isArray(o.chat) ? tidyChat(o.chat.slice(-200)) : []; s.old.forEach((x) => { x.m = tidyChat(x.m); }); for (const k of ['plans', 'learn', 'apps']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  s.remind = Object.assign(fresh().remind, o.remind); s.calc = Object.assign(fresh().calc, o.calc); return s;
}
/* the twelve months of one year, and the years a person has */
function yearOf(st, today, y) { const c = cycle(st, today, 0), m0 = MONTHS.indexOf(c.name); return MONTHS.map((name, m) => { const off = (y - c.year) * 12 + m - m0; return Object.assign({ m, off, name, ahead: off > 0 }, off > 0 ? { any: false, income: 0, spent: 0, saved: 0 } : summary(st, today, off)); }); }
function yearsOf(st, today) { const now = cycle(st, today, 0).year, l = new Set([now].concat(st.years || [])); st.tx.forEach((x) => l.add(cycle(st, x.d, 0).year)); Object.keys(st.plans).forEach((k) => l.add(cycle(st, k, 0).year)); return Array.from(l).filter((y) => y <= now).sort(); }
/* what came in during a month that is over. Only that month changes */
function setPastIncome(st, today, off, v) {
  const s = summary(st, today, off), c = s.c, sal = s.tx.filter((x) => x.t === 'in' && x.kind === 'salary'), more = s.tx.filter((x) => x.t === 'in' && x.kind !== 'salary').reduce((a, x) => a + x.amt, 0), base = Math.max(0, v - more), key = st.plans[c.start] ? c.start : Object.keys(st.plans).filter((k) => k >= c.start && k < c.end).sort().pop() || c.start;
  if (sal.length) { const drop = new Set(sal.slice(base ? 1 : 0).map((x) => x.id)); st.tx = st.tx.filter((x) => !drop.has(x.id)); if (base) sal[0].amt = base; }
  st.plans[key] = { income: base, goal: (st.plans[key] || {}).goal || 0, more: 0 }; return s.income;
}
/* ---------- one account on two phones ---------- */
const same = (x) => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, i) => { o[i] = v[i]; return o; }, {}) : v);
/* what goes to the account: no photos, no pasted bank messages, nothing that belongs to this phone only */
function strip(st) {
  const s = valid(JSON.parse(JSON.stringify(st))); if (!s) return null; for (const k of ['theme', 'apps', 'ctx', 'lastRemind']) delete s[k];
  s.chat = s.chat.filter((m) => m && m.text && !m.secret && !m.wait).map((m) => { delete m.img; return m; });
  s.old = s.old.map((c) => Object.assign(c, { m: c.m.filter((m) => !m.secret) })).filter((c) => c.m.length); return JSON.parse(JSON.stringify(s));
}
/* base is the copy both sides last agreed on. Whatever only one side changed is taken; if both changed it, this phone wins */
function merge(base, mine, theirs) {
  const eq = (a, b) => same(a) === same(b), KEYS = { tx: (x) => x.id, bills: (x) => x.id, extras: (x) => x.id, know: (x) => x.id, old: (x) => x.at + x.title, log: (x) => x.at + x.what + x.to }, out = {};
  const pick = (b, m, t) => eq(m, t) || !eq(m, b) ? (m === undefined && !eq(t, b) ? t : m) : t;
  if (!base) base = {}; const first = !base.tx;
  for (const k of new Set(Object.keys(theirs).concat(Object.keys(mine)))) {
    const b = base[k], m = mine[k], t = theirs[k];
    if (KEYS[k]) {
      const map = (l) => new Map((l || []).map((x) => [KEYS[k](x), x])), B = map(b), M = map(m), T = map(t); out[k] = [];
      for (const i of new Set([...T.keys(), ...M.keys()])) { const v = pick(B.get(i), M.get(i), T.get(i)); if (v !== undefined) out[k].push(v); }
      if (k === 'old' || k === 'log') out[k].sort((x, y) => x.at - y.at);
    } else if (k === 'plans' || k === 'nudged' || k === 'learn' || k === 'words' || k === 'taste') {
      out[k] = {}; for (const i of new Set(Object.keys(t || {}).concat(Object.keys(m || {})))) { const v = pick((b || {})[i], (m || {})[i], (t || {})[i]); if (v !== undefined) out[k][i] = v; }
    } else if (k !== 'chat') out[k] = first ? (t === undefined ? m : t) : pick(b, m, t);
  }
  const b = base.chat || [], m = mine.chat || [], t = theirs.chat || []; out.chat = eq(m, t) || !eq(m, b) ? m : t;
  /* two different open chats: this phone's stays open, the other goes to the list */
  if (!eq(m, t) && !eq(m, b) && !eq(t, b)) { const q = t.find((x) => !x.k && x.text); if (q) { out.old = (out.old || []).concat({ at: Date.now(), title: cap(q.text.slice(0, 60)), m: t }); } }
  return valid(out);
}
/* which phone and browser is this, and how does Kanjoos get on the Home Screen from here?
   steps: [words, icon]. chrome: the link should be opened in Chrome instead. copy: it has to be opened in Safari */
function where(ua, touch, mac) {
  const iOS = /iPhone|iPad|iPod/.test(ua) || (!!mac && touch > 1), android = /Android/.test(ua), pad = iOS && !/iPhone|iPod/.test(ua), o = { os: iOS ? 'ios' : android ? 'android' : 'desk', phone: iOS ? (pad ? 'iPad' : 'iPhone') : 'phone', app: '', steps: [] }, has = (x) => x.test(ua), v = (x) => { const m = x.exec(ua); return m ? Number(m[1]) : 0; };
  if (o.os === 'desk') return o;
  const ADD = ['Tap "Add to Home Screen", then "Add"', 'add'], OPEN = ['Open Kanjoos from your Home Screen', 'home'], SCROLL = ['Scroll down, tap "Add to Home Screen", then "Add"', 'add'];
  /* a small browser inside another app cannot add anything */
  const inApp = [[/Instagram/, 'Instagram'], [/FBAN\/Messenger|FB_IAB\/Orca|MessengerForiOS|FBAN\/MessengerLite/, 'Messenger'], [/FBAN|FBAV|FB_IAB/, 'Facebook'], [/musical_ly|BytedanceWebview|TikTok|trill/i, 'TikTok'], [/Snapchat/, 'Snapchat'], [/LinkedInApp/, 'LinkedIn'], [/Twitter/, 'X'], [/WhatsApp/, 'WhatsApp'], [/Telegram/, 'Telegram'], [/Pinterest/, 'Pinterest'], [/\bGSA\//, 'the Google app']].find((x) => has(x[0])), view = iOS ? !/Safari\//.test(ua) : /; wv\)/.test(ua);
  if (inApp || view) {
    o.app = inApp ? inApp[1] : 'another app'; o.inside = true;
    if (iOS) { o.copy = true; o.steps = [['Copy the link with the button below', 'copy'], ['Open Safari and paste it in the address bar', 'globe'], ['Safari will show you the next step', 'home']]; } else { o.chrome = true; o.steps = [['Tap the button below to open Kanjoos in Chrome', 'globe'], ['Then tap "Install Kanjoos"', 'add']]; }
    return o;
  }
  if (iOS) {
    const old = v(/OS (\d+)_/) && v(/OS (\d+)_/) < 16;
    if (has(/CriOS\//)) { o.app = 'Chrome'; o.steps = [['Tap the Share button in the address bar', 'share'], SCROLL, OPEN]; }
    else if (has(/FxiOS\/|Focus\//)) { o.app = 'Firefox'; o.steps = [['Tap the menu, then "Share"', 'lines'], SCROLL, OPEN]; }
    else if (has(/EdgiOS\//)) { o.app = 'Edge'; o.steps = [['Tap the menu at the bottom, then "Share"', 'lines'], SCROLL, OPEN]; }
    else if (has(/OPiOS\/|OPT\/|OPX\//)) { o.app = 'Opera'; o.steps = [['Tap the menu, then "Share"', 'dots'], SCROLL, OPEN]; }
    else if (has(/DuckDuckGo\//)) { o.app = 'DuckDuckGo'; o.steps = [['Tap the menu, then "Share"', 'dots'], SCROLL, OPEN]; }
    else if (has(/YaBrowser|UCBrowser|Brave\//)) { o.app = has(/Brave/) ? 'Brave' : has(/UC/) ? 'UC Browser' : 'Yandex'; o.steps = [['Tap the menu, then "Share"', 'dots'], SCROLL, OPEN]; }
    else {
      const n = v(/Version\/(\d+)/); o.app = 'Safari'; o.safari = true;
      o.steps = [pad || (n && n < 26) ? [pad ? 'Tap the Share button at the top' : 'Tap the Share button at the bottom', 'share'] : n >= 27 ? ['Tap the menu button beside the address, then "Share"', 'page'] : ['Tap the three dots beside the address, then "Share"', 'dots'], SCROLL, OPEN]; if (!pad && n >= 26) o.tip = 'If you see the Share button already, just tap that.';
    }
    if (old && !o.safari) { o.copy = true; o.steps = [['Copy the link with the button below', 'copy'], ['Open Safari and paste it in the address bar', 'globe'], ['Safari will show you the next step', 'home']]; }
    return o;
  }
  if (has(/SamsungBrowser\//)) { o.app = 'Samsung Internet'; o.steps = [['Tap the menu at the bottom', 'lines'], ['Tap "Add to", then "Home screen"', 'add'], OPEN]; }
  else if (has(/Firefox\//)) { o.app = 'Firefox'; o.steps = [['Tap the three dots beside the address', 'more'], ['Tap "Add app to Home screen" or "Install"', 'add'], OPEN]; }
  else if (has(/EdgA\//)) { o.app = 'Edge'; o.steps = [['Tap the menu at the bottom', 'lines'], ['Tap "Add to phone"', 'add'], OPEN]; }
  else if (has(/OPR\/|Opera/)) { o.app = 'Opera'; o.steps = [['Tap the three dots beside the address', 'more'], ['Tap "Add to", then "Home screen"', 'add'], OPEN]; }
  else if (has(/MiuiBrowser|HeyTapBrowser|VivoBrowser|HuaweiBrowser|UCBrowser|UCWEB|TranssionBrowser|PhoenixBrowser|Phoenix\/|DuckDuckGo|YaBrowser|QQBrowser/i)) { o.app = has(/Miui/i) ? 'Mi Browser' : has(/UC/) ? 'UC Browser' : has(/Phoenix/i) ? 'Phoenix' : has(/DuckDuckGo/) ? 'DuckDuckGo' : 'this browser'; o.chrome = true; o.steps = [['Tap the button below to open Kanjoos in Chrome', 'globe'], ['Then tap "Install Kanjoos"', 'add'], OPEN]; }
  else { o.app = 'Chrome'; o.steps = [['Tap the three dots at the top right', 'more'], ['Tap "Add to Home screen", then "Install"', 'add'], OPEN]; }
  return o;
}
root.K = { rnd2: exact, CUR, setCur, cur: () => C, own: ownCur, home, rnd, low, near: near5, up, u, num, raw, eg, unit, foreign, switchCur, undoCur, yearOf, yearsOf, setPastIncome, pastDate, strip, merge, same, CATS, byDay, billFor, startsWhen, snap, changes, note, fresh, cycle, summary, keepPlan, parse, items, category, looksLikeAlert, parseAlert, parseReceipt, photoReceipt, billGroups, where, kinds: KINDS.map((k) => k[0]), kindsIn, yearPlan, planWords, tipWords, answer, lang, pick, amounts, plainFood, onlyMeal, mealIn, extra, roman, spell, future, big, fmt, cap, day, toDate, addDays, diff, uid, csv, valid, wordsOnly, clean };
if (typeof module !== 'undefined') module.exports = root.K;
})(typeof window !== 'undefined' ? window : globalThis);
