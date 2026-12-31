/* Kanjoos: money logic. No screen code here, so it can be tested on its own. */
(function (root) {
'use strict';
const CATS = ['Food', 'Transport', 'Bills', 'Shopping', 'Family', 'Health', 'Personal', 'Other'];
const WORDS = {
  Food: 'chai tea coffee food khana khaana lunch dinner breakfast nashta burger biryani pizza sabzi sabzee grocery groceries foodpanda milk doodh egg eggs anday anda bread roti naan atta flour rice chawal daal meat gosht chicken fruit phal cake mithai shawarma karahi snacks juice pani water restaurant cafe hotel dahi yogurt cheeni sugar ghee butter cheese biscuit biscuits chips cola pepsi kfc mcdonalds kulfi icecream ice samosa pakora paratha daig nihari haleem sweets tiffin چائے کھانا کھانے سبزی دودھ روٹی انڈے گوشت ناشتہ پھل پانی',
  Transport: 'petrol fuel diesel cng careem uber indrive yango bus metro rickshaw taxi cab kiraya fare parking toll train ticket bike car gari driver service tyre puncture mechanic پٹرول پیٹرول رکشہ کرایہ گاڑی بس',
  Bills: 'bill bills bijli electricity gas sui internet wifi ptcl rent load balance recharge jazz zong ufone telenor netflix youtube spotify subscription iesco lesco بل بجلی گیس کرایہ_مکان',
  Shopping: 'shoes jootay joote kapray kapre clothes clothing shirt pant jeans suit daraz shopping shampoo soap sabun mobile phone charger watch bag perfume makeup detergent surf toothpaste tissue کپڑے جوتے شاپنگ',
  Family: 'ammi abbu mama papa behen bhai sister brother family ghar school fees fee kids bacha bachay gift eidi shaadi امی ابو بہن بھائی گھر فیس',
  Personal: 'cigarette cigarettes sutta smoke smoking vape paan pan naswar salon barber haircut parlour parlor cinema movie film game games pubg party outing trip hotel_stay سگریٹ پان',
  Health: 'doctor medicine dawai dawa hospital clinic pharmacy test gym dvago panadol checkup dentist tablets injection دوائی ڈاکٹر ہسپتال'
};
const LOOK = {};
for (const c in WORDS) for (const w of WORDS[c].split(' ')) if (!LOOK[w]) LOOK[w] = c;
const FILL = new Set(('i we me my hi hello hey hii helo salam salaam assalam alaikum aoa sir bro bhai_jan sath saath raat subah dopahar shaam sham tonight morning evening night around almost taqreeban approx taqriban sirf_ hum humne ham hamne maine_ kiye_ khatam_ apne apni apna liay lya piyi pii kha pi_ lay leay thaa thi_ raha rahi gya gyi kr kar krdiye krdia diay dye piya. piya peya pia pi piye pee piyi khaya khaai khai khaye khayi kharida khareeda khareedi khareede kharidi liye karwaya karwai bharwaya dalwaya ach aj aaj ajj yaar bhai_ please plz ok okay so then it is was were are am been this that there some more im jo woh wo ye yeh ab phir tou toh to_ na nahi han haan ji put record write likho likh note log have had with bheje bheja bheji sent cheez cheezein  mera meri mere maine mene ne ka ki ke ko k ky rs rs. pkr rupay rupaye rupees rupee rupiya pe par per mein main me in for on at of the a an to from se say tak spent spend paid pay bought buy got gave diya diye diyay dia de di kharch kharcha kharche kiya kiye kia kie laga lage lagay hua hue huay gaye gaya gayi gai ho hai hain tha the thi aur and or plus add save_it wala wali walay liya liye lia li aaj today kal yesterday abhi now just only sirf bhi worth cost costs costed total amount '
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
  /* never more than a normal day's share, so money left at month end is not "free to spend today" */
  const perDay = daysLeft ? Math.max(0, Math.min((left + spentToday) / daysLeft, spendable / c.days)) : 0;
  return { c, tx, income, spent, left, saved, cats, daysLeft, spentToday, perDay, leftToday: now ? Math.floor(perDay - spentToday) : 0, spendable, any: tx.length > 0 || !!plan };
}
function keepPlan(st, today) { const c = cycle(st, today, 0); st.plans[c.start] = { income: st.income, goal: st.goal }; }

const DV = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h', 'ञ': 'n', 'ङ': 'n' };
const DN = { 'क': 'q', 'ख': 'kh', 'ग': 'g', 'ज': 'z', 'ड': 'r', 'ढ': 'rh', 'फ': 'f' };
const DM = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' };
const DI = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o' };
const DW = { 'पेट्रोल': 'petrol', 'चाय': 'chai', 'खाना': 'khana', 'खाने': 'khane', 'दूध': 'doodh', 'अंडे': 'anday', 'रोटी': 'roti', 'सब्जी': 'sabzi', 'सब्ज़ी': 'sabzi', 'सिगरेट': 'cigarette', 'सौ': 'sau', 'हजार': 'hazar', 'हज़ार': 'hazar', 'लाख': 'lakh', 'एक': 'ek', 'दो': 'do', 'तीन': 'teen', 'चार': 'char', 'पांच': 'panch', 'पाँच': 'panch', 'छह': 'chay', 'छः': 'chay', 'छे': 'chay', 'सात': 'saat', 'आठ': 'aath', 'नौ': 'nau', 'दस': 'das', 'डेढ़': 'dedh', 'ढाई': 'dhai', 'साढ़े': 'saadhe', 'और': 'aur', 'में': 'mein', 'बिल': 'bill', 'बिजली': 'bijli', 'किराया': 'kiraya', 'तनख्वाह': 'tankhwa', 'तनखा': 'tankhwa', 'सैलरी': 'salary', 'कल': 'kal', 'आज': 'aaj', 'कितना': 'kitna', 'कितने': 'kitne', 'बचा': 'bacha', 'जूते': 'jootay', 'कपड़े': 'kapray', 'दवाई': 'dawai', 'बर्गर': 'burger', 'शॉपिंग': 'shopping', 'रिक्शा': 'rickshaw', 'रुपये': 'rupay', 'रुपए': 'rupay', 'रूपये': 'rupay' };
function roman(t) {
  t = String(t).normalize('NFC'); if (!/[\u0900-\u097f]/.test(t)) return t;
  return t.replace(/[०-९]/g, (c) => c.charCodeAt(0) - 0x966).replace(/।/g, ' ').replace(/[\u0900-\u097f]+/g, (w) => {
    const k = w.normalize('NFC'); for (const d in DW) if (d.normalize('NFC') === k) return DW[d];
    let o = ''; const c = Array.from(k.normalize('NFD'));
    for (let i = 0; i < c.length; i++) {
      const x = c[i]; if (DI[x]) { o += DI[x]; continue; } if (x === 'ं' || x === 'ँ') { o += 'n'; continue; } if (!DV[x]) continue;
      let j = i + 1, l = DV[x]; if (c[j] === '़') { l = DN[x] || l; j++; } o += l;
      if (DM[c[j]]) { o += DM[c[j]]; j++; } else if (c[j] === '्') j++; else if (j < c.length) o += 'a';
      i = j - 1;
    }
    return o;
  });
}
function clean(t) {
  return roman(t).toLowerCase().replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6F0).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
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
  const known = new Set(Object.keys(st.learn || {}).concat(st.tx.slice(-300).filter((x) => x.src !== 'alert').flatMap((x) => clean(x.name).split(' '))));
  const word = (o) => o.w && !o.q && o.w !== ',' && !FILL.has(o.w) && !MULT[o.w];
  const names = (a, b) => tk.slice(a, b).filter(word).map((o) => known.has(o.w) && (st.learn || {})[o.w] ? o.w : spell(o.w));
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
/* Everything that is not simply "I spent this" */
function findTx(st, words) { for (let i = st.tx.length - 1; i >= Math.max(0, st.tx.length - 60); i--) { const nm = clean(st.tx[i].name).split(' '); if (words.some((w) => nm.includes(w) || nm.includes(spell(w)))) return st.tx[i]; } return null; }
function converse(t, n, it, st, today) {
  const c = st.ctx || {}, q = /\?|^(what|how|why|when|where|which|who|is|am|are|do|does|did|will|can|should|kya|kyun|kaise|kaisa|kab|kahan|kitn|show|tell|give|batao|dikhao)\b/.test(t);
  const plain = t.split(/[\s,.?!]+/).filter((w) => w && !FILL.has(w) && !/^\d/.test(w) && !NUMW[w] && !MULT[w]);
  if (c.ask === 'amount' && it.length === 1 && it[0].name === 'Expense') return { do: 'spend', items: [{ amt: n, name: c.name, cat: category(c.name, st.learn), d: c.d || today }] };
  if (c.ask === 'name' && !n && !q && plain.length && plain.length <= 4 && !/^(undo|hi|hello|thanks|shukriya|ok|cancel|delete|nothing|skip|pata)\b/.test(t)) return { do: 'rename', id: c.id, name: cap(plain.map(spell).join(' ')) };
  const mo = t.match(/(\d+|[a-z]+)\s*(months?|mahin[ae]y?|mahinon|saal|years?|weeks?|haft[ae]y?)\b/);
  if (n >= 100 && mo && /\b(buy|save|jama|jma|lena|leni|lene|khareed\w*|kharid\w*|chahiye|chahta|chahti|want|need|goal|target)\b/.test(t)) { const k = Number(mo[1]) || NUMW[mo[1]] || 0; if (k) return { do: 'plan', amt: n, months: k * (/saal|year/.test(mo[2]) ? 12 : /week|haft/.test(mo[2]) ? 1 / 4.345 : 1) }; }
  if (/\b(delete|remove|hata|hatao|hata do|mita|nikal|nikalo)\b/.test(t)) { const ws = plain.filter((w) => !/^(delete|remove|hata|hatao|mita|nikal|nikalo|last|wala|do|kar|karo|entry|expense)$/.test(w)); if (ws.length) { const x = findTx(st, ws); return { do: 'delete', id: x && x.id, name: cap(ws[0]) }; } return { do: 'undo' }; }
  if (n && st.tx.length && /\b(change|make it|update|badal\w*|theek kar|correct|actually|asal|instead|nahi|galat|ghalat|wrong|tha nahi|kar do|kardo)\b/.test(t) && !/\b(can i|afford)\b/.test(t)) { const ws = plain.filter((w) => !/^(change|make|update|badal\w*|theek|kar|karo|kardo|correct|actually|asal|instead|nahi|galat|ghalat|wrong)$/.test(w)); const x = ws.length ? findTx(st, ws) : st.tx[st.tx.length - 1]; if (x) return { do: 'edit', id: x.id, amt: n }; }
  if (n) return null;
  if (/\b(thanks|thank you|thankyou|shukriya|shukria|jazak\w*|meherbani|great|nice|good job|zabardast|shabash|love you|best)\b/.test(t)) return { do: 'say', k: 'thanks' };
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
  if (!q && plain.length && plain.length <= 3 && !/kitn|how much|total|bach|left|baqi|baaki|hisa/.test(t)) { const w = plain.map(spell); if (w.some((x) => LOOK[x] || (st.learn || {})[x])) return { do: 'askamount', name: cap(w.join(' ')), d: when(t, today) }; }
  return null;
}
const pick = (a, seed) => a[Math.abs(seed) % a.length];
/* Answers in words. All numbers come from the user's own records. */
function answer(r, st, today, seed) {
  const s = summary(st, today, 0), p = summary(st, today, -1), out = s.tx.filter((x) => x.t === 'out' && x.src !== 'setup'), day1 = out.length ? out.reduce((a, x) => x.d < a ? x.d : a, today) : today, days = diff(day1, today) + 1;
  const daily = out.filter((x) => x.cat !== 'Bills').reduce((a, x) => a + x.amt, 0) / days, tops = {}; out.forEach((x) => { const k = clean(x.name); (tops[k] = tops[k] || { name: x.name, n: 0, sum: 0, cat: x.cat }); tops[k].n++; tops[k].sum += x.amt; });
  const top = Object.values(tops).sort((a, b) => b.sum - a.sum), cat = Object.entries(s.cats).sort((a, b) => b[1] - a[1]), day = (n) => n + (n === 1 ? ' day' : ' days'), pct = (a, b) => Math.round(a / b * 100);
  const r10 = (n) => fmt(Math.floor(Math.max(0, n) / 10) * 10);
  if (r.do === 'say') {
    if (r.k === 'thanks') return pick(['Koi baat nahi. Paisa bachao, yehi shukriya hai.', 'Anytime. Saying thanks is free, so say it often.', 'Welcome! Now close the wallet.'], seed);
    if (r.k === 'who') return 'I am Kanjoos. I live in this app and I watch your money. I understand short messages about spending, income and savings. I am not a big AI that knows everything, but I know your hisaab.';
    if (r.k === 'fine') return pick(['I am fine as long as you are not spending.', 'Bilkul theek. My zip is closed.'], seed) + ' ' + (s.leftToday >= 0 ? 'You have ' + fmt(s.leftToday) + ' left for today.' : 'But you are ' + fmt(-s.leftToday) + ' over for today.');
    if (r.k === 'joke') return pick(['Why do I love the free Wi-Fi at the cafe? Because I never buy the coffee.', 'My wallet is like an onion. When I open it, I cry.', 'I went window shopping. Best trip ever, zero rupees.', 'Doctor said I need change. I said I keep all my change.'], seed);
    return 'You can tell me things like:\n"500 petrol aur 200 chai"\n"salary 80,000 aa gayi"\n"chai 300 kar do" or "delete chai"\n\nOr ask me:\n"Sab se zyada kahan gaya?"\n"Paise kaise bachaun?"\n"I want to save 50,000 in 5 months"\n"Will I last till month end?"';
  }
  if (r.do === 'hello') { const left = s.leftToday >= 0 ? 'You have ' + fmt(s.leftToday) + ' left for today.' : 'You are already ' + fmt(-s.leftToday) + ' over for today.'; return pick(['Walaikum salam! ', 'Hello! ', 'Hi! '], seed) + left + (s.spentToday ? ' So far today you spent ' + fmt(s.spentToday) + '.' : ' Nothing spent yet today. I am proud.') + ' What did you buy?'; }
  if (r.do === 'plan') { const per = r.amt / r.months, free = s.left / Math.max(1, s.daysLeft) * 30, m = Math.round(r.months * 10) / 10; return 'For ' + fmt(r.amt) + ' in ' + m + (m === 1 ? ' month' : ' months') + ', save ' + fmt(Math.ceil(per)) + ' a month, about ' + fmt(Math.ceil(per / 30)) + ' a day. ' + (per <= st.goal ? 'Your savings goal of ' + fmt(st.goal) + ' already covers it.' : 'Your goal now is ' + fmt(st.goal) + ', so you need ' + fmt(Math.ceil(per - st.goal)) + ' more each month.' + (per > st.income ? ' That is more than your whole income, so take more time.' : '')); }
  if (r.do === 'savings') return 'This month ' + fmt(s.saved) + ' is set aside' + (s.left > 0 ? '. If you stop spending now, it becomes ' + fmt(s.saved + s.left) + '.' : ', but you are ' + fmt(-s.left) + ' over your limit, so that eats into it.') + (st.goal > 0 ? ' At this goal you save ' + fmt(st.goal * 12) + ' a year.' : '');
  if (r.do === 'earned') return 'Your income this month is ' + fmt(s.income) + '. ' + fmt(s.saved) + ' is for savings and ' + fmt(s.spent) + ' is spent.';
  if (r.do === 'compare') { if (!p.any || !p.spent) return 'I have no records for last month yet. Ask me again next month and I will compare.'; const gone = diff(s.c.start, today) + 1, then = p.tx.filter((x) => x.t === 'out' && diff(p.c.start, x.d) < gone).reduce((a, x) => a + x.amt, 0), d = s.spent - then; return 'By this day last month you had spent ' + fmt(then) + '. Now it is ' + fmt(s.spent) + '. ' + (d > 0 ? 'That is ' + fmt(d) + ' more. Haath rok lo.' : d < 0 ? 'That is ' + fmt(-d) + ' less. Shabash!' : 'Exactly the same.'); }
  if (!out.length) return 'I have no expenses from you yet this month. Tell me what you spent, like "200 chai", and I can answer this.';
  if (r.do === 'top') return 'Most of your money went to ' + cat[0][0].toLowerCase() + ': ' + fmt(cat[0][1]) + ', which is ' + pct(cat[0][1], s.spent) + '% of this month. The biggest item is ' + top[0].name + ', ' + fmt(top[0].sum) + (top[0].n > 1 ? ' over ' + top[0].n + ' times.' : '.') + (cat[1] ? ' Next is ' + cat[1][0].toLowerCase() + ' with ' + fmt(cat[1][1]) + '.' : '');
  if (r.do === 'average') return 'You spend about ' + fmt(daily) + ' a day, without bills' + (days < 4 ? ' (only ' + day(days) + ' of records so far)' : '') + '. Your limit from now is ' + r10(s.perDay) + ' a day.';
  if (r.do === 'forecast') { if (s.left < 0) return 'You are already ' + fmt(-s.left) + ' over, with ' + day(s.daysLeft) + ' to go. Only spend on what you must.'; const rest = s.left - daily * (s.daysLeft - 1); return (days < 4 ? 'I have only ' + day(days) + ' of records, so this is a rough guess. ' : '') + 'You spend about ' + fmt(daily) + ' a day and have ' + fmt(s.left) + ' for ' + day(s.daysLeft) + '. ' + (rest >= 0 ? 'Yes, you will make it, with about ' + r10(rest) + ' to spare.' : 'At this speed it runs out in about ' + day(Math.max(1, Math.floor(s.left / daily))) + '. Stay under ' + r10(s.perDay) + ' a day.'); }
  if (r.do === 'advice') {
    const tips = [], often = top.filter((x) => x.n >= 2 && x.cat !== 'Bills')[0], big = top.filter((x) => x.cat !== 'Bills' && x.cat !== 'Family' && x.cat !== 'Health')[0];
    if (often) tips.push('You bought ' + often.name + ' ' + often.n + ' times for ' + fmt(often.sum) + '. Half of that puts ' + fmt(often.sum / 2) + ' back in your pocket.');
    if (big && big !== often) tips.push(big.name + ' took ' + fmt(big.sum) + '. If you had skipped it, that is ' + fmt(big.sum / Math.max(1, s.daysLeft)) + ' more for each day left.');
    tips.push('Stay under ' + r10(s.perDay) + ' a day and you will finish the month inside your limit.'); return tips.join('\n\n');
  }
  return 'This month: ' + fmt(s.income) + ' in, ' + fmt(s.spent) + ' spent, ' + fmt(s.saved) + ' saved. ' + (s.left >= 0 ? fmt(s.left) + ' left for ' + day(s.daysLeft) + ', about ' + r10(s.perDay) + ' a day.' : 'You are ' + fmt(-s.left) + ' over.') + ' Most went to ' + cat[0][0].toLowerCase() + '.';
}
function parse(text, st, today) {
  const t = clean(text), it = items(text, st, today), n = it.length ? it[0].amt : 0;
  if (!t) return { do: 'none' };
  if (looksLikeAlert(text)) { const a = parseAlert(text); if (a) return { do: 'alert', a }; }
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
root.K = { CATS, fresh, cycle, summary, keepPlan, parse, items, category, looksLikeAlert, parseAlert, parseReceipt, answer, roman, spell, future, big, fmt, cap, day, toDate, addDays, diff, uid, csv, valid, clean };
if (typeof module !== 'undefined') module.exports = root.K;
})(typeof window !== 'undefined' ? window : globalThis);
