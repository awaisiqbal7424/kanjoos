/* Reads spoken amounts in Urdu and Hindi script, so no AI has to do the maths. */
const UR = 'صفر|ایک|دو|تین|چار|پانچ|چھ,چھے,چھہ|سات|آٹھ,اٹھ|نو|دس|گیارہ|بارہ|تیرہ|چودہ|پندرہ|سولہ|سترہ|اٹھارہ|انیس|بیس|اکیس|بائیس|تئیس,تیئیس|چوبیس|پچیس|چھبیس|ستائیس|اٹھائیس|انتیس|تیس|اکتیس|بتیس|تینتیس|چونتیس|پینتیس|چھتیس|سینتیس|اڑتیس|انتالیس|چالیس|اکتالیس|بیالیس|تینتالیس|چوالیس|پینتالیس|چھیالیس|سینتالیس|اڑتالیس|انچاس|پچاس|اکیاون|باون|ترپن|چون|پچپن|چھپن|ستاون|اٹھاون|انسٹھ|ساٹھ|اکسٹھ|باسٹھ|تریسٹھ|چونسٹھ|پینسٹھ|چھیاسٹھ|سڑسٹھ|اڑسٹھ|انہتر|ستر|اکہتر|بہتر|تہتر|چوہتر|پچہتر,پچھتر|چھہتر|ستتر|اٹھہتر|اناسی|اسی|اکیاسی|بیاسی|تراسی|چوراسی|پچاسی|چھیاسی|ستاسی|اٹھاسی|نواسی|نوے|اکیانوے|بانوے|ترانوے|چورانوے|پچانوے|چھیانوے|ستانوے|اٹھانوے|ننانوے';
const HI = 'शून्य|एक|दो|तीन|चार|पांच,पाच|छह,छः,छे,छ|सात|आठ|नौ,नो|दस|ग्यारह|बारह|तेरह|चौदह|पंद्रह,पन्द्रह|सोलह|सत्रह|अठारह|उन्नीस|बीस|इक्कीस|बाईस|तेईस|चौबीस|पच्चीस|छब्बीस|सत्ताईस|अट्ठाईस,अठाईस|उनतीस|तीस|इकतीस|बत्तीस|तैंतीस|चौंतीस|पैंतीस|छत्तीस|सैंतीस|अडतीस|उनतालीस|चालीस|इकतालीस|बयालीस|तैंतालीस|चवालीस|पैंतालीस|छियालीस|सैंतालीस|अडतालीस|उनचास|पचास|इक्यावन|बावन|तिरपन|चौवन|पचपन|छप्पन|सत्तावन|अट्ठावन,अठावन|उनसठ|साठ|इकसठ|बासठ|तिरसठ|चौंसठ|पैंसठ|छियासठ|सडसठ|अडसठ|उनहत्तर|सत्तर|इकहत्तर|बहत्तर|तिहत्तर|चौहत्तर|पचहत्तर|छिहत्तर|सतहत्तर|अठहत्तर|उन्यासी|अस्सी,अस्सि|इक्यासी|बयासी|तिरासी|चौरासी|पचासी|छियासी|सत्तासी|अट्ठासी,अठासी|नवासी|नब्बे|इक्यानवे|बानवे|तिरानवे|चौरानवे|पचानवे|छियानवे|सत्तानवे|अट्ठानवे,अठानवे|निन्यानवे';
/* one spelling for letters that look or sound the same */
const flat = (w) => w.normalize('NFD').replace(/[\u093c\u064b-\u0652\u0654\u0655]/g, '').replace(/\u0901/g, '\u0902').normalize('NFC').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[ةۃ]/g, 'ہ').replace(/ئ/g, 'ی').replace(/آ/g, 'ا');
const ONE = new Map(), MUL = new Map(), FRAC = new Map();
[UR, HI].forEach((l) => l.split('|').forEach((v, n) => v.split(',').forEach((w) => ONE.set(flat(w), n))));
[['سو', 100], ['سؤ', 100], ['सौ', 100], ['सो', 100], ['ہزار', 1000], ['हजार', 1000], ['لاکھ', 1e5], ['लाख', 1e5], ['کروڑ', 1e7], ['करोड', 1e7]].forEach((x) => MUL.set(flat(x[0]), x[1]));
[['ڈھائی', 'dhai'], ['دھائی', 'dhai'], ['ढाई', 'dhai'], ['ڈیڑھ', 'derh'], ['دیڑھ', 'derh'], ['डेढ', 'derh'], ['ساڑھے', 'half'], ['साढे', 'half'], ['पौने', 'less'], ['پونے', 'less'], ['सवा', 'more'], ['سوا', 'more']].forEach((x) => FRAC.set(flat(x[0]), x[1]));

/* what these words sound like when they are misheard, only trusted right before "sau" or "hazar" */
const ALIKE = new Map([['آر', 'آٹھ'], ['آٹ', 'آٹھ'], ['دیر', 'ڈیڑھ'], ['دیڑ', 'ڈیڑھ'], ['ڈیر', 'ڈیڑھ'], ['پان', 'پانچ'], ['پاچ', 'پانچ'], ['پاس', 'پانچ'], ['पास', 'पांच'], ['पान', 'पांच'], ['پانج', 'پانچ'], ['نوہ', 'نو'], ['ساڑے', 'ساڑھے'], ['آر'.normalize(), 'آٹھ'], ['आर', 'आठ'], ['आट', 'आठ'], ['दीर', 'डेढ'], ['देर', 'डेढ'], ['डेड', 'डेढ'], ['थाई', 'ढाई'], ['धाई', 'ढाई'], ['नौए', 'नौ'], ['साहे', 'साढे']].map((x) => [flat(x[0]), x[1]]));
/* English number words: "two hundred thousand", "eight hundred and fifty", also mixed ones like "twelve hazar" */
const EN1 = new Map('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((w, i) => [w, i]).concat('twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').map((w, i) => [w, 20 + i * 10]))), ENM = new Map([['hundred', 100], ['thousand', 1000], ['grand', 1000], ['lakh', 1e5], ['lac', 1e5], ['million', 1e6], ['crore', 1e7]]);
function english(t) {
  if (!/\b(ten|eleven|twelve|\w+teen|\w+ty|hundred|thousand|lakh|lac|million|crore|one|two|three|four|five|six|seven|eight|nine)\b/i.test(t)) return t;
  const p = t.replace(/\b(\w+ty)-(\w+)/gi, '$1 $2').split(/(\s+)/), W = (i) => (p[i] || '').toLowerCase().replace(/[,.!?।]+$/, ''), stop = (i) => /[,.!?।]$/.test(p[i] || ''), out = [];
  for (let i = 0; i < p.length; i++) {
    if (!(EN1.has(W(i)) || (/^\d+$/.test(W(i)) && ENM.has(W(i + 2))) || (/^an?$/.test(W(i)) && ENM.has(W(i + 2))))) { out.push(p[i]); continue; }
    let total = 0, part = 0, j = i, last = i, mul = false, prev = 0;
    for (; j < p.length; j += 2) {
      const w = W(j), one = EN1.has(w) ? EN1.get(w) : j === i && /^an?$/.test(w) ? 1 : j === i && /^\d+$/.test(w) ? Number(w) : null;
      if (one !== null) { if (j > i && !(ENM.has(W(j - 2)) || W(j - 2) === 'and' || (prev >= 20 && prev < 100 && one > 0 && one < 10))) break; part += one; prev = one; } else if (ENM.has(w)) { const m = ENM.get(w); mul = true; prev = 0; if (m === 100) part *= 100; else { total += part * m; part = 0; } } else if (w === 'and' && ENM.has(W(j - 2)) && EN1.has(W(j + 2))) continue; else break;
      last = j; if (stop(j)) break;
    }
    const v = total + part, next = flat(W(last + 2)); if (mul || v >= 10 || MUL.has(next)) { out.push(String(v) + ((p[last] || '').match(/[,.!?।]+$/) || [''])[0]); i = last; } else out.push(p[i]);
  }
  return out.join('');
}
export function digits(text) {
  const t = english(String(text)).replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6f0).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660).replace(/[०-९]/g, (c) => c.charCodeAt(0) - 0x966).replace(/(\d),(?=\d{2,3}(\D|$))/g, '$1').replace(/(\d)(?=[\u0600-\u06ff\u0900-\u097f])/g, '$1 ');
  const p = t.split(/(\s+)/), W = (i) => flat((p[i] || '').replace(/[،۔,.!?؟।]+$/, '')), num = (i) => /^\d+(\.\d+)?$/.test(W(i)) ? Number(W(i)) : ONE.has(W(i)) ? ONE.get(W(i)) : null, stop = (i) => /[،۔,.!?؟।]$/.test(p[i] || '');
  for (let i = 0; i < p.length; i += 2) if (ALIKE.has(W(i)) && (MUL.has(W(i + 2)) || MUL.has(W(i + 4)))) p[i] = ALIKE.get(W(i));
  /* "aik sau usi ki" is 180 */
  for (let i = 4; i < p.length; i += 2) if (/^(उसी|उस्सी|असी|اوسی|اسی)$/.test(W(i)) && MUL.get(W(i - 2)) === 100) p[i] = 'اسی';
  const out = [];
  for (let i = 0; i < p.length; i++) {
    /* one part: "paanch sau", "dhai hazar", "saadhe teen sau" */
    const part = (j, max) => {
      const f = FRAC.get(W(j)); let v = null, k = j;
      if (f === 'dhai' || f === 'derh') { v = f === 'dhai' ? 2.5 : 1.5; k = j + 2; }
      else if (f && num(j + 2) !== null) { v = num(j + 2) + (f === 'half' ? 0.5 : f === 'more' ? 0.25 : -0.25); k = j + 4; }
      else if (f === 'more' && MUL.has(W(j + 2))) { v = 1.25; k = j + 2; }
      else if (num(j) !== null) { v = num(j); k = j + 2; }
      if (v === null || stop(k - 2)) return null; const m = MUL.get(W(k)); return m && m < max ? { v: v * m, m, e: k } : null;
    };
    /* "12000 paanch sau": the thousands came as digits already */
    if (/^\d+000$/.test(p[i]) && !stop(i)) { const b = part(i + 2, 1000); if (b && b.v < 1000) { out.push(String(Number(p[i]) + b.v) + ((p[b.e] || '').match(/[،۔,.!?؟।]+$/) || [''])[0]); i = b.e; continue; } }
    let a = part(i, Infinity); if (!a) { out.push(p[i]); continue; }
    let sum = a.v, e = a.e; while (!stop(e)) { const b = part(e + 2, a.m); if (!b) break; sum += b.v; a = b; e = b.e; }
    if (!stop(e) && a.m >= 100) { const n = num(e + 2); if (n !== null && n >= 10 && n < 100 && !MUL.has(W(e + 4))) { sum += n; e += 2; } }
    out.push(String(Math.round(sum)) + ((p[e] || '').match(/[،۔,.!?؟।]+$/) || [''])[0]); i = e;
  }
  return out.join('');
}
export const amounts = (t) => (String(t).replace(/(\d),(?=\d{2,3}(\D|$))/g, '$1').match(/\d+/g) || []).map(Number);
