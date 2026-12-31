/* Kanjoos: money logic. No screen code here, so it can be tested on its own. */
(function (root) {
'use strict';
const CATS = ['Food', 'Transport', 'Bills', 'Shopping', 'Family', 'Health', 'Other'];
const WORDS = {
  Food: 'chai tea coffee food khana khaana lunch dinner breakfast nashta burger biryani pizza sabzi sabzee grocery groceries foodpanda milk doodh egg eggs anday anda bread roti naan atta flour rice chawal daal meat gosht chicken fruit phal cake mithai shawarma karahi snacks juice pani water restaurant cafe hotel dahi yogurt cheeni sugar ghee butter cheese biscuit biscuits chips cola pepsi kfc mcdonalds kulfi icecream ice samosa pakora paratha daig nihari haleem sweets tiffin چائے کھانا کھانے سبزی دودھ روٹی انڈے گوشت ناشتہ پھل پانی',
  Transport: 'petrol fuel diesel cng careem uber indrive yango bus metro rickshaw taxi cab kiraya fare parking toll train ticket bike car gari driver service tyre puncture mechanic پٹرول پیٹرول رکشہ کرایہ گاڑی بس',
  Bills: 'bill bills bijli electricity gas sui internet wifi ptcl rent load balance recharge jazz zong ufone telenor netflix youtube spotify subscription iesco lesco بل بجلی گیس کرایہ_مکان',
  Shopping: 'shoes jootay joote kapray kapre clothes clothing shirt pant jeans suit daraz shopping shampoo soap sabun mobile phone charger watch bag perfume makeup detergent surf toothpaste tissue کپڑے جوتے شاپنگ',
  Family: 'ammi abbu mama papa behen bhai sister brother family ghar school fees fee kids bacha bachay gift eidi shaadi امی ابو بہن بھائی گھر فیس',
  Health: 'doctor medicine dawai dawa hospital clinic pharmacy test gym dvago panadol دوائی ڈاکٹر ہسپتال'
};
const LOOK = {};
for (const c in WORDS) for (const w of WORDS[c].split(' ')) if (!LOOK[w]) LOOK[w] = c;
const FILL = new Set(('i we me my have had with bheje bheja bheji sent cheez cheezein  mera meri mere maine mene ne ka ki ke ko k ky rs rs. pkr rupay rupaye rupees rupee rupiya pe par per mein main me in for on at of the a an to from se say tak spent spend paid pay bought buy got gave diya diye diyay dia de di kharch kharcha kharche kiya kiye kia kie laga lage lagay hua hue huay gaye gaya gayi gai ho hai hain tha the thi aur and or plus add save_it wala wali walay liya liye lia li aaj today kal yesterday abhi now just only sirf bhi worth cost costs costed total amount '
  + 'کا کی کے کو پر میں سے اور نے دیا دیے دی خرچ کیا کیے ہوا ہوئے گئے گیا روپے روپیہ لیا لی آج کل تک ہے ہیں تھا').split(/\s+/));
const NUMW = { ek: 1, aik: 1, one: 1, do: 2, two: 2, teen: 3, three: 3, char: 4, chaar: 4, four: 4, panch: 5, paanch: 5, five: 5, che: 6, chay: 6, chhe: 6, six: 6, saat: 7, sat: 7, seven: 7, aath: 8, ath: 8, eight: 8, nau: 9, no: 9, nine: 9, das: 10, dus: 10, ten: 10, gyara: 11, barah: 12, bara: 12, pandra: 15, pandrah: 15, fifteen: 15, bees: 20, bis: 20, twenty: 20, pachees: 25, pachis: 25, tees: 30, thirty: 30, chalis: 40, chalees: 40, forty: 40, pachas: 50, pachaas: 50, fifty: 50, dedh: 1.5, dhai: 2.5, adha: 0.5,
  'ایک': 1, 'دو': 2, 'تین': 3, 'چار': 4, 'پانچ': 5, 'چھ': 6, 'سات': 7, 'آٹھ': 8, 'نو': 9, 'دس': 10, 'پندرہ': 15, 'بیس': 20, 'پچیس': 25, 'تیس': 30, 'چالیس': 40, 'پچاس': 50, 'ڈیڑھ': 1.5, 'ڈھائی': 2.5 };
const MULT = { sau: 100, so: 100, hundred: 100, hazar: 1000, hazaar: 1000, hzar: 1000, thousand: 1000, k: 1000, lakh: 100000, lac: 100000, lacs: 100000, crore: 10000000, 'سو': 100, 'ہزار': 1000, 'لاکھ': 100000 };
const UNIT = 'kg|kgs|g|gm|gram|grams|l|ltr|litre|litres|liter|liters|ml|km|pcs|pc|piece|pieces|dozen|darjan|min|mins|minutes|hours|am|pm|baje|%|percent|din|days|mahine|months';

const fmt = (n) => { const s = n < 0 ? '-' : ''; return s + 'Rs ' + Math.round(Math.abs(n)).toLocaleString('en-US'); };
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
const pad = (n) => String(n).padStart(2, '0');
const day = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return day(d); };
const diff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function fresh() { return { v: 1, setup: false, theme: '', income: 80000, goal: 20000, payday: 1, tx: [], plans: {}, chat: [], learn: {}, remind: { on: true, time: '21:30' }, lastRemind: '', calc: { save: 20000, years: 5, rate: 12, price: 650, times: 3 }, apps: {}, voice: 'ur-PK' }; }

/* The month runs from payday to payday. offset 0 is now, -1 the one before. */
function paydayIn(y, m, p) { const last = new Date(y, m + 1, 0).getDate(); return new Date(y, m, Math.min(p, last)); }
function cycle(st, today, offset) {
  const t = toDate(today); let y = t.getFullYear(), m = t.getMonth();
  if (paydayIn(y, m, st.payday) > t) m--;
  m += offset || 0;
  const s = paydayIn(y, m, st.payday), e = paydayIn(y, m + 1, st.payday);
  const name = st.payday <= 15 ? s : e;
  return { start: day(s), end: day(e), name: MONTHS[name.getMonth()], year: name.getFullYear(), days: diff(day(s), day(e)) };
}
function summary(st, today, offset) {
  const c = cycle(st, today, offset), now = !offset;
  const tx = st.tx.filter((x) => x.d >= c.start && x.d < c.end);
  const sum = (f) => tx.filter(f).reduce((a, x) => a + x.amt, 0);
  const plan = now ? st : (st.plans[c.start] || null);
  const salary = sum((x) => x.t === 'in' && x.kind === 'salary');
  const expected = plan ? plan.income : 0, goal = plan ? plan.goal : 0;
  const extraSpend = sum((x) => x.t === 'in' && x.kind !== 'salary' && x.use !== 'save');
  const extraSave = sum((x) => x.t === 'in' && x.kind !== 'salary' && x.use === 'save');
  const setAside = sum((x) => x.t === 'save');
  const base = salary || expected, spent = sum((x) => x.t === 'out');
  const income = base + extraSpend + extraSave;
  const spendable = base - goal + extraSpend - setAside;
  const left = spendable - spent;
  const saved = now ? goal + extraSave + setAside : income - spent;
  const cats = {}; tx.forEach((x) => { if (x.t === 'out') cats[x.cat] = (cats[x.cat] || 0) + x.amt; });
  const daysLeft = now ? diff(today, c.end) : 0;
  /* a big bill is spread over the rest of the month, not taken from today */
  const spentToday = now ? sum((x) => x.t === 'out' && x.d === today && x.cat !== 'Bills') : 0;
  const perDay = daysLeft ? Math.max(0, (left + spentToday) / daysLeft) : 0;
  return { c, tx, income, spent, left, saved, cats, daysLeft, spentToday, perDay, leftToday: now ? Math.floor(perDay - spentToday) : 0, spendable, any: tx.length > 0 || !!plan };
}
function keepPlan(st, today) { const c = cycle(st, today, 0); st.plans[c.start] = { income: st.income, goal: st.goal }; }

function clean(t) {
  return String(t).toLowerCase().replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6F0).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
    .replace(/(\d),(?=\d{2,3}(\D|$|,))/g, '$1').replace(/\/-|\/=/g, ' ').replace(/(rs\.?|pkr)\s*(?=\d)/g, ' ').replace(/[،؛!"“”()]/g, ' ').replace(/\s+/g, ' ').trim();
}
/* Turns text into words and amounts. "2 hazar 5 sau" becomes one amount, 2500. */
function tokens(t) {
  const raw = clean(t).replace(/(\d)([a-z\u0600-\u06ff%])/g, '$1 $2').replace(/([a-z\u0600-\u06ff])(\d)/g, '$1 $2').replace(/,/g, ' , ').split(/\s+/).filter(Boolean);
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
  const big = out.some((o) => o.n >= 20);
  return out.filter((o) => !(big && o.n !== undefined && o.n <= 12));
}
function category(name, learn) {
  const ws = clean(name).split(/[\s,\-]+/);
  for (const w of ws) if (learn && learn[w]) return learn[w];
  if (/\b(ghar|makan|house|flat|hostel)\b.*\b(kiraya|rent)\b/.test(clean(name))) return 'Bills';
  for (const w of ws.slice().reverse()) if (LOOK[w]) return LOOK[w];
  for (const w of ws) if (w.length > 4 && w.endsWith('s') && LOOK[w.slice(0, -1)]) return LOOK[w.slice(0, -1)];
  return 'Other';
}
function when(t, today) {
  if (/\b(parson|parso)\b|پرسوں/.test(t)) return addDays(today, -2);
  if (/\b(kal|yesterday)\b|(^|\s)کل(\s|$)/.test(t)) return addDays(today, -1);
  return today;
}
function items(text, st, today) {
  const tk = tokens(text), d = when(clean(text), today);
  const at = tk.map((o, i) => o.n !== undefined ? i : -1).filter((i) => i >= 0); if (!at.length) return [];
  const word = (o) => o.w && !o.q && o.w !== ',' && !FILL.has(o.w) && !MULT[o.w];
  const names = (a, b) => tk.slice(a, b).filter(word).map((o) => o.w);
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
const has = (t, re) => re.test(t);
function parse(text, st, today) {
  const t = clean(text), it = items(text, st, today), n = it.length ? it[0].amt : 0;
  if (!t) return { do: 'none' };
  if (looksLikeAlert(text)) { const a = parseAlert(text); if (a) return { do: 'alert', a }; }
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
  if (n && has(t, /^(save|saved|bachat|bachaye|bachaya)\b|\b(save kiy|save kar|bachat mein|bachat me|bachaye|savings)\b|بچت/)) return { do: 'save', amt: n, d: it[0].d };
  if (n) return { do: 'spend', items: it };
  return { do: 'unsure' };
}

/* Payment messages from banks and wallets */
const SECRET = /\b(otp|one[- ]?time|verification code|security code|pin code|password|passcode|cvv|do not share)\b/i;
const OUT = /\b(debited|debit|spent|purchase|paid|payment (?:of|to|made)|sent|transferred|withdrawn|withdrawal|charged|deducted|bill pay)/i;
const IN = /\b(credited|received|deposited|cash ?back|refund(?:ed)?|has sent you|sent you)\b/i;
const MONEY = /(?:pkr|rs\.?|rupees)\s*:?\s*(\d[\d,]*(?:\.\d{1,2})?)|(\d[\d,]*(?:\.\d{1,2})?)\s*(?:pkr|rs\b|rupees)/gi;
function looksLikeAlert(t) { t = String(t); if (SECRET.test(t)) return false; MONEY.lastIndex = 0; return MONEY.test(t) && (OUT.test(t) || IN.test(t)) && (/\b(a\/c|account|acct|card|ending|iban|raast|trx|txn|tid|ref|avl|balance|wallet|dear customer|via|has been|successful|successfully)\b/i.test(t)); }
function parseAlert(t) {
  t = String(t).replace(/\s+/g, ' ').trim(); if (SECRET.test(t)) return null;
  let m, amt = 0; MONEY.lastIndex = 0;
  while ((m = MONEY.exec(t))) { const pre = t.slice(Math.max(0, m.index - 24), m.index); if (/(bal|balance|limit|fee|charges|tax)\D*$/i.test(pre)) continue; const v = Number((m[1] || m[2]).replace(/,/g, '')); if (v > 0) { amt = v; break; } }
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
function parseReceipt(text, learn) {
  const lines = String(text).split(/\n+/).map((l) => l.replace(/[|_~]+/g, ' ').replace(/\s+/g, ' ').trim()).filter((l) => l.length > 2);
  const num = (l) => { const m = l.replace(/(\d)\s*,\s*(\d{3})/g, '$1$2').replace(/(\d)\s*\.\s*(\d{2})\b/g, '$1.$2').match(/(\d+(?:\.\d{1,2})?)\s*(?:\/-|rs|pkr|=)?\s*$/i); return m ? Number(m[1]) : 0; };
  const skip = /(sub ?-?total|tax|gst|fbr|pos fee|cash|change|discount|saving|invoice|receipt|bill ?no|date|time|tel|phone|ph[:.]|ntn|strn|cashier|counter|customer|qty|items?\b|thank|visit|www|balance|card|tender|paid|address|road|street)/i;
  let shop = '', total = 0, best = 0;
  for (const l of lines) if (/[a-z]{3}/i.test(l) && !/\d{4,}/.test(l) && !/(receipt|invoice|welcome|tax|date)/i.test(l)) { shop = l.replace(/[^a-z0-9 &'.\-]/gi, '').trim(); break; }
  for (const l of lines) { const v = num(l); if (!v) continue; let s = 0; if (/(grand|net)\s*(total|amount|payable)|amount\s*(due|payable)|payable|total\s*(bill|payable|amount)/i.test(l)) s = 3; else if (/\btotal\b/i.test(l) && !/sub ?-?total|total\s*(items?|qty|tax|disc|sav)/i.test(l)) s = 2; else if (/sub ?-?total/i.test(l)) s = 1; if (s && s >= best) { best = s; total = v; } }
  const got = [];
  for (const l of lines) { if (skip.test(l) || /total|payable/i.test(l)) continue; const v = num(l), name = l.replace(/[\d.,x*@\/\-=]+\s*(rs|pkr)?\s*/gi, ' ').replace(/[^a-z ]/gi, ' ').replace(/\s+/g, ' ').trim(); if (v >= 5 && name.length >= 3 && (!total || v <= total)) got.push({ name: cap(name.toLowerCase()).slice(0, 28), amt: v, cat: category(name, learn) }); }
  const s = got.reduce((a, x) => a + x.amt, 0), ok = total && got.length && Math.abs(s - total) <= Math.max(2, total * 0.02);
  const groups = [];
  if (ok) { const by = {}; got.forEach((x) => { (by[x.cat] = by[x.cat] || []).push(x); }); for (const c in by) groups.push({ cat: c, amt: by[c].reduce((a, x) => a + x.amt, 0), name: by[c].map((x) => x.name).slice(0, 3).join(', ') }); const gap = Math.round((total - s) * 100) / 100; if (gap) groups.sort((a, b) => b.amt - a.amt)[0].amt += gap; }
  else if (total) { const c = {}; got.forEach((x) => { if (x.cat !== 'Other') c[x.cat] = (c[x.cat] || 0) + 1; }); const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; const sc = category(shop, learn); groups.push({ cat: sc !== 'Other' ? sc : top || 'Shopping', amt: total, name: shop || 'Receipt' }); }
  return { shop: shop.slice(0, 32), total, groups, items: ok ? got : [] };
}

function future(m, years, rate) { const i = Math.pow(1 + rate / 100, 1 / 12) - 1; return i ? m * (Math.pow(1 + i, years * 12) - 1) / i : m * years * 12; }
function big(n) { return n >= 1e7 ? 'Rs ' + (n / 1e7).toFixed(2) + ' crore' : 'Rs ' + (Math.round(n / 100) * 100).toLocaleString('en-US'); }
function csv(st) { const q = (s) => { s = String(s == null ? '' : s); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; return 'Date,Type,Name,Category,Amount\n' + st.tx.slice().sort((a, b) => a.d < b.d ? -1 : 1).map((x) => [x.d, { out: 'Spent', in: 'Income', save: 'Saved' }[x.t], q(x.name), x.cat || '', x.amt].join(',')).join('\n'); }
function valid(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.tx)) return null;
  const s = Object.assign(fresh(), o); const N = (v, d, a, b) => { v = Number(v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  s.income = N(s.income, 80000, 0, 1e9); s.goal = N(s.goal, 0, 0, s.income); s.payday = Math.round(N(s.payday, 1, 1, 31));
  s.tx = o.tx.filter((x) => x && ['out', 'in', 'save'].includes(x.t) && isFinite(x.amt) && x.amt > 0 && /^\d{4}-\d{2}-\d{2}$/.test(x.d)).map((x) => ({ id: String(x.id || uid()), t: x.t, amt: Number(x.amt), name: String(x.name || '').slice(0, 60), cat: x.t === 'out' ? (CATS.includes(x.cat) ? x.cat : 'Other') : undefined, d: x.d, src: String(x.src || ''), kind: x.kind, use: x.use }));
  s.chat = Array.isArray(o.chat) ? o.chat.slice(-200) : []; for (const k of ['plans', 'learn', 'apps']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  s.remind = Object.assign(fresh().remind, o.remind); s.calc = Object.assign(fresh().calc, o.calc); return s;
}
root.K = { CATS, fresh, cycle, summary, keepPlan, parse, items, category, looksLikeAlert, parseAlert, parseReceipt, future, big, fmt, cap, day, toDate, addDays, diff, uid, csv, valid, clean };
if (typeof module !== 'undefined') module.exports = root.K;
})(typeof window !== 'undefined' ? window : globalThis);
