/* Kanjoos brain: the replies made on the phone. Free, instant, no limit, nothing leaves the phone.
   It reads the person's own records, finds what is worth saying, and never says the same line twice in a row.
   Each line is [English, Roman Urdu]. Numbers are always worked out here, never guessed. No screen code. */
(function (root) {
'use strict';
const K = root.K || (typeof require !== 'undefined' ? require('./core.js') : null), f = K.fmt;
const sum = (l) => l.reduce((a, x) => a + x.amt, 0), r10 = (n) => Math.max(0, K.low(n));

/* ---------- picking a line that was not used lately ---------- */
/* o.used is a list of short ids, newest last. It is changed here and kept by the app */
function line(o, id, list, v) {
  const l = typeof list[0] === 'string' ? [list] : list, T = o.taste || {}, all = l.map((x, i) => i), keep = all.filter((i) => T[id + i] !== -1), ok = keep.length ? keep : all;
  /* lines they liked come back sooner, lines they did not like stay away */
  const at = (i) => { const a = o.used.lastIndexOf(id + i); return T[id + i] === 1 && a >= 0 && o.used.length - a > 25 ? -1 : a; }, low = Math.min(...ok.map(at)), free = ok.filter((i) => at(i) === low);
  const i = free[Math.abs(o.seed * 7 + id.length) % free.length]; o.used.push(id + i); if (o.picked && !/^(L-|left|many)/.test(id)) o.picked.push(id + i); if (o.said) o.said.push([id, fill(l[i][o.en ? 0 : 1], v)]); if (o.used.length > 160) o.used.splice(0, o.used.length - 160);
  return fill(l[i][o.en ? 0 : 1], v);
}
const fill = (t, v) => K.unit(t).replace(/\{(\w+)\}/g, (m, k) => v && v[k] !== undefined ? String(v[k]) : m);
const opts = (st, o) => Object.assign({ used: [], seed: st.chat.length + st.tx.length, hour: 13, en: st.lang === 'en', taste: st.taste }, o);

/* ---------- what it is told and taught ---------- */
const DAYS = [['sunday', 'itwar', 'itwaar'], ['monday', 'peer', 'somwar'], ['tuesday', 'mangal'], ['wednesday', 'budh'], ['thursday', 'jumerat', 'jumeraat'], ['friday', 'juma', 'jumma', 'jummay', 'jume'], ['saturday', 'hafte ke din', 'sanichar']];
const dayOf = (t) => { const c = ' ' + K.clean(t).replace(/[^a-z ]/g, ' ') + ' '; return DAYS.findIndex((l) => l.some((w) => c.includes(' ' + w + ' ') || c.includes(' ' + w + 's '))); };
const SECRET = /\b(password|pass ?code|pin|otp|cvv|iban)\b|\d[\d -]{7,}\d/i;
/* "yaad rakhna ke ...", "car ke liye bacha raha hoon", "mujhe karahi pasand hai", "main friday ko bahar khata hoon" */
function remember(text) {
  const raw = String(text).replace(/\s+/g, ' ').trim().replace(/[.!]+$/, ''), t = K.clean(raw); if (/\?|^(kya|what|do you|tumhe|kitn)/i.test(raw)) return null; let m;
  if ((m = /^(?:(?:yeh?|ye) )?(?:yaad rakh(?:na|o|lo|ho| lo)?|remember(?: this| that)?|don'?t forget)[,: ]+(?:ke |that )?(.{4,140})$/i.exec(raw)) || (m = /^(.{4,140}?),? (?:yeh? )?yaad rakh(?:na|o|lo| lo)$/i.exec(raw))) { if (SECRET.test(m[1])) return { no: 1 }; const in2 = remember(m[1]); return in2 && !in2.no ? in2 : { text: m[1], k: dayOf(m[1]) >= 0 ? 'day' : '', w: '' }; }
  if (/\d/.test(t) || t.split(' ').length > 14) return null;
  if ((m = /^(?:main |mein |mai |i am |i'm |im |hum )?(.{2,40}?) ke liye (?:paise |paisa )?(?:bacha|jama kar|jod|save kar) (?:raha|rahi|rahe)/.exec(t)) || (m = /\bsaving (?:up |money )?for (?:a |an |my |the )?(.{2,40})$/.exec(t))) { const w = m[1].replace(/^(apn[iea]|nayi|naya|ek|aik) /, (x) => /nay/.test(x) ? x : ''); return { text: raw, k: 'save', w }; }
  if ((m = /^(?:mujhe|muje|mujhy) (.{2,30}?) (?:bohat |bht |bohot |boht )?pasand (?:hai|hain|hy|he)/.exec(t)) || (m = /^i (?:really )?(?:like|love) (?!you|this|it|that|u\b)(.{2,30})$/.exec(t))) return { text: raw, k: 'like', w: m[1].replace(/ (bohat|bht|bohot|boht)$/, '') };
  if (dayOf(t) >= 0 && /\b(har|every|on)\b|\b(hoon|hun|hu|hota|hoti|hote)\b/.test(t) && /\b(main|mein|i|hum|we|mera|meri|my|mere)\b/.test(t)) return { text: raw, k: 'day', w: '' };
  return null;
}
const recall = (text) => /\b(kya (kya )?(yaad|pata) hai|kya jante ho|kya janti ho|what do you (know|remember)|mere bare mein (kya|batao))\b/.test(K.clean(text)) && /\b(mere|mera|meri|mujh\w*|tumhe|tumhein|tumko|you|me)\b/.test(K.clean(text));
const forgetWhat = (text) => { const m = /^(?:bhool jao|bhul jao|forget)(?: that| about| ke)? (.{2,80})$/.exec(K.clean(text)) || /^(.{2,80}) (?:bhool jao|bhul jao)$/.exec(K.clean(text)); return m && !/^(it|isay|yeh|usay|chhoro|acha|ok|everything|sab)$/.test(m[1]) ? m[1] : ''; };
/* "sutta matlab cigarette", "scene on means how much is left" */
function taught(text) {
  const m = /^(.{2,40}?) (?:ka |ki |ke )?(?:matlab|means|mtlb)(?: hai| hy| hota hai| ye hai| yeh hai)?[:,]? (.{2,100})$/i.exec(String(text).replace(/["“”']/g, '').replace(/\s+/g, ' ').trim()); if (!m || /\?/.test(text)) return null;
  const a = plain(m[1]), b = m[2].replace(/ (hai|hy|hota hai)[.!]*$/i, '').trim(); if (!a || /\d/.test(a) || a.split(' ').length > 4 || /^(is|iska|is ka|us|uska|us ka|kya|what|that|it|this|yeh|ye|mera|matlab|acha|haan|nahi|i|jis|jiska)\b/.test(a) || /^(kya|what|samajh|pata)\b/i.test(b) || a === plain(b)) return null; return [a, b];
}
/* ---------- taking back what was just written ---------- */
const REMOVE = /\b(delete|remove|removed|erase|undo|cancel|hata|hatao|hatado|hatana|hatani|hata dein|mita|mitao|mitado|nikal do|nikaal do|nikalo|khatam kar|saaf kar)\b/, JOKE = /\b(maza+[kq]|mzak|mazaaq|joke|joking|jokes|kidding|prank)\b/, NOJOKE = /\b(sunao|suna|sunaiye|tell|another|ek aur|mat|na karo|batao|acha tha|acha hai|funny)\b/;
const WRONG = /\b(gh?alti|galati|mistake|mistakenly|accident\w*|gh?alat (likh|hai|ho|entry|add|tha)|test (kar|tha|hai)|testing)\b|\b(bill|bills|kharcha|kharch|kharche|expense|expenses|spending|aisa kuch) (hi )?nahi\b|\b(not|isn t|wasn t|aren t|weren t|never)( a| an| my| really)* (bill|bills|expense|expenses|spending|purchase)\b|\b(did not|didn t|never|haven t) (buy|bought|spend|spent|pay|paid|purchase)\b/, UNBOUGHT = /\bnahi (khareed\w*|liya|li|liye|kharch\w*|kiya|kiye|diya|diye)\b/;
const THIS = /\b(isko|isse|ise|usko|use|usay|isay|inko|inhe\w*|unko|unhe\w*|yeh|ye|woh|wo|in|un|it|this|that|these|those|them|last|aakhri|akhri|pichla|pichli|upar|above|dono|teeno|charo|both|all)\b/;
/* what should go: {ids} sure, {ids, ask} when it could mean two things, {none} when the amount is not there, null when the message is about something else.
   batch = ids written by the newest answer, ago = how many messages back, joking = they said so a moment ago */
function takeBack(text, r, st, batch, ago, joking) {
  const t = plain(text), rm = REMOVE.test(t), jk = JOKE.test(t) && !NOJOKE.test(t), wr = WRONG.test(t), un = UNBOUGHT.test(t); if (!(rm || jk || wr || un) || /\?/.test(text) || /^(kaise|how|kya|agar|if)\b/.test(t) || ['edit', 'rename', 'restore', 'limit', 'goal'].includes(r.do)) return null;
  const now = st.tx.filter((x) => batch.includes(x.id)), fresh = now.length && ago <= (rm ? 14 : 9) ? now : [], ws = t.split(' ').filter((w) => w.length > 2), pick = (l) => ({ ids: l.map((x) => x.id) });
  /* everything, in so many words, stays the big question */
  if (r.do === 'reset' && (/\b(sab kuch|saara|saari|record|records|data|history|everything|from start|shuru se)\b/.test(t) || !fresh.length)) return null;
  const cnt = /\b(?:last|aakhri|akhri|pichl[aei]|all|sab|ye|yeh|these|the) (\d{1,2}|two|three|four|do|teen|char)\b/.exec(t), C = { two: 2, three: 3, four: 4, do: 2, teen: 3, char: 4 }, k = cnt ? C[cnt[1]] || Number(cnt[1]) : /\b(dono|both)\b/.test(t) ? 2 : /\bteeno\b/.test(t) ? 3 : /\bcharo\b/.test(t) ? 4 : 0;
  const ns = K.amounts(text).filter((n) => !(k && n === k));
  if (ns.length) { /* by amount: what was just written first, then the newest */
    const pool = fresh.slice().reverse().concat(st.tx.filter((x) => !fresh.includes(x) && x.src !== 'setup').slice(-40).reverse()), got = []; for (const n of ns) { const x = pool.find((y) => y.amt === n && !got.includes(y)); if (x) got.push(x); }
    if (got.length === ns.length) return (rm || jk || joking) ? pick(got) : Object.assign(pick(got), { ask: 'kind' }); return rm && ns.length === 1 && t.split(' ').length <= 5 ? { none: ns[0] } : null;
  }
  const named = (l) => l.filter((x) => K.clean(x.name).split(' ').some((w) => w.length > 2 && (ws.includes(w) || ws.map(K.spell).includes(w)))), nb = named(fresh);
  if (un && !rm && !jk && !wr) return nb.length || (fresh.length && THIS.test(t)) ? pick(nb.length ? nb : fresh) : null;
  if (k > 1) { const l = fresh.length >= k && !/\b(last|aakhri|akhri)\b/.test(t) ? fresh.slice(-k) : st.tx.filter((x) => x.src !== 'setup').slice(-k); return l.length ? pick(l) : null; }
  if (nb.length && nb.length < fresh.length) return pick(nb);
  if (nb.length > 1 && !/\b(sab|all|in|un|these|them|saare|inko|unko)\b/.test(t) && !jk) return Object.assign(pick(nb), { ask: 'many' });
  if (nb.length) return pick(nb);
  /* a name that is somewhere else in the records: the usual delete finds it */
  if (rm && r.do === 'delete' && r.id) return null;
  if (!fresh.length) return null;
  if (r.do === 'reset' && !/\b(in|un|inko|unko|these|them|those|ye|yeh)\b/.test(t)) return Object.assign(pick(fresh), { ask: 'all' });
  if (/\b(last|aakhri|akhri)\b/.test(t) && fresh.length > 1) return pick(fresh.slice(-1));
  if (rm) return THIS.test(t) || t.split(' ').length <= 4 && r.do !== 'delete' || jk || wr || joking ? pick(fresh) : null;
  if (jk) return ago > 2 && !THIS.test(t) ? Object.assign(pick(fresh), { ask: 'kind' }) : pick(fresh); return joking ? pick(fresh) : /\b(bill|bills)\b/.test(t) ? Object.assign(pick(fresh), { ask: 'kind' }) : pick(fresh);
}
const joked = (t) => { const p = plain(t); return (JOKE.test(p) && !NOJOKE.test(p)) || (REMOVE.test(p) && THIS.test(p)); };
/* own words are changed to what they mean before anything else reads the message */
function swap(text, words) {
  const ks = Object.keys(words || {}); if (!ks.length) return text; const t = plain(text); if (words[t]) return words[t];
  let o = ' ' + String(text).trim().replace(/\s+/g, ' ') + ' '; for (const k of ks.sort((a, b) => b.length - a.length)) { if (k.split(' ').length > 3) continue; const w = o.trim().split(' '), n = k.split(' ').length; for (let i = 0; i + n <= w.length; i++) if (plain(w.slice(i, i + n).join(' ')) === k) { w.splice(i, n, words[k]); break; } o = ' ' + w.join(' ') + ' '; }
  return o.trim();
}
/* what may be sent to the maker: no numbers, links, addresses or own name */
const mask = (t, name, n) => { let o = String(t).replace(/\S+@\S+|(https?:\/\/|www\.)\S+/gi, '').replace(/[\d\u0660-\u0669\u06f0-\u06f9][\d\u0660-\u0669\u06f0-\u06f9.,\-]*/g, '#'); for (const n of String(name || '').split(/\s+/)) if (n.length > 1) o = o.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '...'); return o.replace(/\s+/g, ' ').trim().slice(0, n || 120); };

/* ---------- what was bought ---------- */
/* kind: 1 = no jokes at all, 2 = praise. Everything else gets roasted, the thing and never the person */
const PACK = [
  ['sick', /\b(doctor|dr|dawai|dawa|dawaiy\w*|medicine|medicines|hospital|clinic|pharmacy|lab|checkup|dentist|tablets?|injection|panadol|operation|surgery|dvago)\b/, 1, [['Health comes first. This one I never argue about.', 'Sehat pehle hai. Is par main kabhi behas nahi karta.'], ['That was needed. I hope everyone feels better soon.', 'Yeh zaroori tha. Umeed hai jaldi aaram aa jaye.'], ['Written. Take care, the wallet can manage this one.', 'Likh liya. Khayal rakhna, yeh kharcha batwa sambhal lega.']]],
  ['loss', /\b(kafan|janaz\w*|funeral|qabar|qul|barsi|chehlum)\b/, 1, [['I am sorry. I have written it, do not worry about the hisaab today.', 'Bohat afsos hua. Maine likh liya, aaj hisaab ki fikar mat karo.']]],
  ['give', /\b(zakat|sadq\w*|khairat|donation|charity|fitrana|masjid|edhi|donate\w*)\b/, 2, [['Money that went to a good place. Even I open my zip for this.', 'Yeh paisa achi jagah gaya. Is ke liye to main bhi zip khol deta hoon.'], ['For once I am happy it left the wallet.', 'Pehli dafa khushi hui ke batwe se paise nikle.']]],
  ['fees', /\b(fees?|school|college|uni|university|tuition|academy|course|books?|kitab\w*|copy|copies|stationery|exam)\b/, 2, [['Education is the one bill that pays you back.', 'Parhai wahid kharcha hai jo wapas kama ke deta hai.'], ['Books over burgers. I am impressed.', 'Burger ke bajaye parhai. Main mutasir hoon.'], ['Good money. Now make sure somebody studies.', 'Acha kharcha hai. Ab bas koi parh bhi le.']]],
  ['home', /\b(sabz[iy]|sabzee|grocery|groceries|rashan|atta|daal|dal|chawal|rice|doodh|milk|anday|anda|eggs?|dahi|roti|naan|fruits?|phal|gosht|chicken|cheeni|sugar|ghee|oil|tel|kiryana|metro|imtiaz|carrefour)\b/, 2, [['Home food. This is how rich people stay rich.', 'Ghar ka saman. Ameer log aise hi ameer rehte hain.'], ['Groceries I allow. Just cook them before they retire in the fridge.', 'Is ki ijazat hai. Bas fridge mein para para retire na ho jaye.'], ['Sensible. One {item} at home saves three outside.', 'Samajhdari. Ghar ka khana bahar ke teen khanon se sasta hai.'], ['I have no complaint. That does not happen often.', 'Koi shikayat nahi. Aisa roz roz nahi hota.']]],
  ['chai', /\b(chai|chay|chaye|tea|dhaba)\b/, 0, [['Chai again. Does blood run in there, or doodh patti?', 'Phir chai. Ragon mein khoon hai ya doodh patti?'], ['The chai wala is building a second floor, thanks to you.', 'Chai wala doosri manzil dal raha hai, tumhari wajah se.'], ['{amt} on chai. The kettle at home is offended.', '{amt} ki chai. Ghar ki ketli naraz baithi hai.'], ['Chai is not a hobby, it is a subscription.', 'Yeh chai nahi, subscription chal rahi hai.'], ['Solving the problems of the world over chai again?', 'Chai pe phir duniya ke maslay hal ho rahe thay?']]],
  ['coffee', /\b(coffee|cafe|latte|cappuccino|espresso|starbucks|gloria)\b/, 0, [['{amt} for coffee. Did the cup come with a flat?', '{amt} ki coffee. Cup ke sath plot bhi mila?'], ['Coffee to stay awake, and the price to stay shocked.', 'Coffee ne jagaya, bill ne hosh uraya.'], ['That is a whole pack of chai patti in one cup.', 'Ek cup mein poora chai patti ka packet pi liya.']]],
  ['order', /\b(foodpanda|panda|cheetay|delivery|home delivery|order)\b/, 0, [['The rider knows your address better than your relatives.', 'Rider ko tumhara ghar rishtedaron se zyada yaad hai.'], ['Delivery fee, platform fee, laziness fee.', 'Delivery fee, platform fee, aur susti fee alag.'], ['The kitchen is ten steps away. The rider came ten kilometres.', 'Kitchen das qadam door tha, rider das kilometre se aaya.']]],
  ['fast', /\b(burger|burgers|zinger|pizza|kfc|mcdonalds?|mac|shawarma|fries|broast|sandwich|subway|cheezious|howdy|savour|wings|pasta|roll|paratha roll)\b/, 0, [['{amt} for {item}. Was there gold in it?', '{amt} ka {item}. Us mein sona tha kya?'], ['The {item} lasted ten minutes. The {amt} took longer to earn.', '{item} das minute mein khatam, {amt} kamane mein kitna waqt laga tha?'], ['Is the stove at home on strike?', 'Ghar ka chulha hartal par hai kya?'], ['Your stomach says thanks. I am still in shock.', 'Pet khush hai, main abhi tak sadme mein hoon.'], ['Same {item} at home costs a quarter, and the cook is free.', 'Ghar pe yehi chauthai mein ban jata, aur cook bhi muft.']]],
  ['desi', /\b(biryani|karahi|nihari|haleem|pulao|tikka|bbq|kabab|kebab|handi|sajji|chapli|paye|halwa|puri|paratha|samosa\w*|pakora\w*|chaat|gol ?gapp\w*|dahi bhall\w*|haveli|restaurant|hotel|dinner|lunch|nashta|breakfast|khana|food)\b/, 0, [['{amt} for {item}. I hope you licked the plate.', '{amt} ka {item}. Umeed hai plate bhi chaat li hogi.'], ['{item}, fine. But tonight daal has the microphone.', '{item}, theek hai. Lekin agli baari daal ki hai.'], ['It smelled good from inside the wallet too.', 'Khushboo batwe ke andar tak aayi thi.'], ['Did you eat alone, or feed the whole mohalla?', 'Akele khaya ya poore mohallay ko khilaya?'], ['Good food, short memory. The bill I will remember.', 'Maza tum bhool jaoge, bill mujhe yaad rahega.']]],
  ['sweet', /\b(mithai|cake|ice ?cream|icecream|kulfi|donuts?|chocolate|sweets?|pastry|gulab jamun|jalebi|cookies?|brownie)\b/, 0, [['Sweet for you, bitter for me.', 'Tumhare liye meetha, mere liye karwa.'], ['Whose birthday was it? Or just Tuesday in the heart?', 'Kisi ki salgirah thi, ya bas dil ne kaha?'], ['{amt} melted faster than the ice cream.', '{amt} ice cream se bhi jaldi pighal gaye.']]],
  ['snack', /\b(lays|chips|biscuits?|snacks?|slanty|kurkure|cola|coke|pepsi|sprite|sting|7up|juice|cold ?drink|energy drink|red ?bull|pani|water|nimko|popcorn)\b/, 0, [['Half the packet was air. You paid for air.', 'Aadha packet hawa tha. Tumne hawa ke paise diye.'], ['Small, yes. So is a hole in a boat.', 'Chota kharcha hai, haan. Kashti ka sooraakh bhi chota hi hota hai.'], ['{item} again. The shopkeeper has your photo on the wall.', '{item}. Dukaan wale ne tumhari tasveer laga rakhi hogi.']]],
  ['smoke', /\b(cigarettes?|cig|sutta|smoke|smoking|vape|pod|paan|pan|naswar|gold leaf|marlboro|dunhill|sheesha|hookah)\b/, 0, [['You set {amt} on fire. Literally.', '{amt} ko aag laga di. Sach much.'], ['Gone in smoke, and the receipt too.', 'Paise bhi dhuan, hisaab bhi dhuan.'], ['One less tomorrow, and both of us breathe easier.', 'Kal ek kam karna, tum bhi saans loge aur main bhi.']]],
  ['fuel', /\b(petrol|petorl|fuel|diesel|cng|tanki|shell|pso|total parco)\b/, 0, [['The car drank better than you today.', 'Aaj gaari ne tumse acha piya.'], ['Petrol at this price should come with a receipt and an apology.', 'Is rate pe petrol ke sath maafi bhi milni chahiye.'], ['{amt} in the tank. Now take the long way nowhere.', '{amt} tanki mein. Ab bewajah ke chakkar band.'], ['Put two errands in one trip, and it lasts.', 'Do kaam ek chakkar mein karo, zyada chalega.']]],
  ['ride', /\b(careem|uber|indrive|in drive|yango|rickshaw|riksha|taxi|cab|bus|metro bus|ride|fare|bykea|ticket|daewoo|faisal movers|train)\b/, 0, [['{amt} to sit down and look at traffic.', '{amt} de kar traffic dekha.'], ['Legs are free, and they never surge.', 'Taangen muft hain, aur un ka surge bhi nahi lagta.'], ['Did you share it, or travel like a minister?', 'Share ki thi, ya wazeer ban kar akele gaye?']]],
  ['car', /\b(puncture|mechanic|service|tyre|tyres|tire|battery|wash|dhulai|parking|toll|challan|repair|car|gaari|bike|insurance|token)\b/, 0, [['Cars eat money. Yours has a good appetite.', 'Gaari paise khati hai. Tumhari ki bhook achi hai.'], ['If it was a challan, I do not want to know.', 'Agar challan tha to mujhe mat batana.'], ['Necessary, I know. I can still sigh.', 'Zaroori tha, pata hai. Aah to bhar sakta hoon.']]],
  ['wear', /\b(shoes?|joot\w*|chappal|sandals?|sneakers|kapr\w*|clothes|clothing|shirts?|pants?|jeans|suit|lawn|khaadi|outfitters|dress|kurta|shalwar|jacket|hoodie|sweater|bag|watch|ghari|glasses|perfume|daraz|shopping|mall)\b/, 0, [['Did the old one resign?', 'Purane ne istifa de diya kya?'], ['The cupboard is full, and still "nothing to wear".', 'Almari bhari hui hai, phir bhi "pehnne ko kuch nahi".'], ['{amt}. Wear it every day now, I want my money\'s worth.', '{amt}. Ab roz pehnna, paise wasool karne hain.'], ['Sale is a word for spending with a smile.', 'Sale ka matlab hai muskura ke paise dena.']]],
  ['tech', /\b(mobile|phone|iphone|charger|cable|earbuds|airpods|handsfree|headphones?|laptop|cover|protector|powerbank|mouse|keyboard|gadget|tv|led)\b/, 0, [['Does it at least do my hisaab?', 'Yeh mera hisaab bhi karega kya?'], ['The old one was working. It just was not new.', 'Purana chal raha tha, bas naya nahi tha.'], ['{amt}. If it falls, I fall with it.', '{amt}. Yeh gira to sath main bhi girunga.']]],
  ['fun', /\b(netflix|spotify|youtube|movie|cinema|film|game|games|pubg|uc|party|outing|trip|picnic|concert|match|snooker|bowling|hangout|ghoomn\w*)\b/, 0, [['Fun is allowed. Fun every day is a salary problem.', 'Mazay ki ijazat hai. Roz mazay ki nahi.'], ['I hope you laughed {amt} worth.', 'Umeed hai {amt} jitna hans ke aaye ho.'], ['The sky outside is free too, by the way.', 'Waise chhat pe baith ke gap lagana abhi bhi muft hai.']]],
  ['groom', /\b(salon|barber|haircut|hair|nai|parlou?r|facial|makeup|lipstick|cream|shampoo|soap|sabun|beard|spa|nails)\b/, 0, [['Looking good. The wallet looks thinner.', 'Shakal nikhar gayi, batwa dubla ho gaya.'], ['Fine, you are fresh. I am broke.', 'Chalo tum fresh ho gaye, main khali.'], ['{amt} well spent, if you take a good photo.', '{amt} wasool, agar tasveer achi aa gayi to.']]],
  ['load', /\b(load|balance|recharge|package|packages|sim|data|jazz|zong|ufone|telenor|easyload)\b/, 0, [['{amt} of load. Who are you calling, the moon?', '{amt} ka load. Chaand pe call karni hai kya?'], ['The data will finish before the month does.', 'Data mahine se pehle khatam hoga, likh lo.'], ['A monthly package is cheaper than five small ones.', 'Paanch chotay packages se ek monthly sasta parta hai.']]],
  ['gift', /\b(gift|tohfa|eidi|shaadi|wedding|salami|birthday|bouquet|flowers|phool)\b/, 2, [['Generous. I am not, but I respect it.', 'Dil bara hai tumhara. Mera nahi, lekin izzat karta hoon.'], ['Somebody smiled because of this. Fine, I will allow it.', 'Kisi ke chehre pe muskurahat aayi hogi. Chalo, maaf.'], ['Good of you. Now pick a cheaper friend for next month.', 'Acha kiya. Bas agle mahine koi sasta dost dhoondna.']]],
  ['fam', /\b(ammi|abbu|mama|papa|bhai|behen|behan|sister|brother|family|ghar|kids|bacha|bachay|bachon|diaper|pampers|beta|beti|wife|biwi|husband)\b/, 2, [['For family I keep my mouth shut, and my zip open.', 'Family ke liye zip khuli, zubaan band.'], ['That is what money is for. Do not tell anyone I said it.', 'Paisa isi liye hota hai. Kisi ko batana mat ke maine kaha.'], ['You take care of them. I noticed.', 'Apno ka khayal rakhte ho. Maine note kiya hai.']]],
  ['bill', /\b(bills?|bijli|gas|internet|wifi|ptcl|rent|kiraya|electricity|paani ka bill|committee|qist|installment)\b/, 2, [['A bill paid on time. This is how adults flirt with me.', 'Bill time pe diya. Mujh jaise ko aur kya chahiye.'], ['Done and gone. One worry less.', 'Chalo, ek fikar kam hui.'], ['Necessary, so no comments. Just turn the lights off.', 'Zaroori tha, is liye koi taana nahi. Bas lights band kar do.']]],
  ['work', /\b(plumber|electrician|maid|masi|maasi|labour|mazdoor|tailor|darzi|laundry|dhobi|cleaner|guard|mali|stitching|silai|print|photocopy)\b/, 0, [['Somebody earned it honestly. Fine.', 'Kisi ki mehnat ki kamai hai. Theek hai.'], ['Could you have done it yourself? Do not answer.', 'Khud kar sakte thay kya? Jawab mat dena.']]]
];
const PLAIN = {
  small: [['{amt}, small. But small ones travel in groups.', '{amt}, chota kharcha. Lekin chotay hamesha group mein aate hain.'], ['Fine, that did not hurt. Much.', 'Chalo, yeh itna dard nahi hua.'], ['{item}, noted. I saw that.', '{item}, likh liya. Maine dekh liya hai.']],
  mid: [['{amt} on {item}. Was it on the list, or did it jump into your hand?', '{amt} ka {item}. List mein tha, ya khud hath mein aa gaya?'], ['{item}, noted. I am breathing slowly.', '{item}, likh liya. Main lambi saans le raha hoon.'], ['Needed, or wanted? Only you know.', 'Zaroorat thi ya dil tha? Yeh sirf tumhe pata hai.']],
  big: [['{amt} in one go. I need to sit down.', '{amt} ek hi dafa mein. Mujhe baithne do zara.'], ['{item} for {amt}. My zip is shaking.', '{amt} ka {item}. Meri zip kaanp rahi hai.'], ['That is not an expense, that is an event.', 'Yeh kharcha nahi, waqia hai.']]
};
const packOf = (name) => { const t = K.clean(name), w = t.split(/[\s,\-]+/).map(K.spell).join(' '); return PACK.find((p) => p[1].test(t) || p[1].test(w)); };

/* ---------- what is worth noticing ---------- */
const same = (a, b) => K.clean(a.name) === K.clean(b.name);
function facts(st, today) {
  const s = K.summary(st, today, 0), out = st.tx.filter((x) => x.t === 'out' && x.src !== 'setup' && !x.bill && x.cat !== 'Bills'), later = s.daysLeft > 1 ? r10(Math.min(s.left / (s.daysLeft - 1), s.mine ? st.limit : 1e12)) : 0;
  const mon = out.filter((x) => x.d >= s.c.start && x.d < s.c.end), first = out.reduce((a, x) => x.d < a ? x.d : a, today), days = K.diff(first, today) + 1;
  return { s, out, mon, later, first, days, perDay: K.rnd(s.perDay) };
}
/* everything interesting about what was just written, best first. Each has an id, so the same remark does not come back at once */
function notices(st, today, rows, F, o) {
  const l = [], x = rows[rows.length - 1], old = F.out.filter((y) => !rows.includes(y)), twin = old.filter((y) => same(y, x)), wk = K.addDays(today, -6), add = (id, n, e, u, v) => l.push({ id, n, t: [e, u], v: Object.assign({ item: x.name, amt: f(x.amt) }, v) });
  const one = rows.length === 1, named = x.name !== 'Expense', now = one && x.d === today, k7 = twin.filter((y) => y.d >= wk).length + 1, td = twin.filter((y) => y.d === today).length + 1, usual = twin.slice(-5), avg = usual.length ? sum(usual) / usual.length : 0, cat = F.mon.filter((y) => y.cat === x.cat), cs = sum(cat), all = sum(F.mon);
  if (one && named) {
    const mt = F.mon.filter((y) => same(y, x)), ms = sum(mt);
    if (td >= 2 && now) add('td', 92 + td, 'Number ' + td + ' today.', 'Aaj ka number ' + td + '.');
    if (k7 >= 3 && td < 2) add('k7', 80 + k7, 'That is {n} times in 7 days, and {sum} this month on {item} alone.', '7 din mein {n} dafa, aur is mahine sirf {item} pe {sum}.', { n: k7, sum: f(ms) });
    if (usual.length >= 2 && x.amt >= avg * 1.4 && x.amt - avg >= K.u(50)) add('up', 84, 'You normally pay about {avg}, so this was {d} more.', 'Aam tor pe taqreeban {avg} dete ho, is dafa {d} zyada.', { avg: f(avg), d: f(x.amt - K.rnd(avg)) });
    if (usual.length >= 2 && x.amt <= avg * 0.7 && avg - x.amt >= K.u(50)) add('dn', 83, 'Cheaper than your usual {avg}. Now that is talent.', 'Tumhare aam {avg} se sasta. Yeh hui na baat.', { avg: f(avg) });
    if (mt.length >= 4 && k7 < 3) add('ms', 62, '{item} has taken {sum} this month, in {n} goes.', 'Is mahine {item} {sum} le gaya, {n} dafa mein.', { sum: f(ms), n: mt.length });
    const big = F.mon.filter((y) => y !== x); if (big.length >= 5 && x.amt > Math.max(...big.map((y) => y.amt))) add('big', 86, 'Your biggest single spend of the month so far.', 'Is mahine ka ab tak ka sab se bara kharcha.');
    if (/^(chai|coffee|smoke|snack|order)$/.test((packOf(x.name) || [])[0]) && x.amt >= K.u(50) && x.amt <= K.u(2000)) add('yr', 55, 'Once a day, that habit costs {m} a month.', 'Roz ek dafa ho to mahine ke {m} bante hain.', { m: f(x.amt * 30) });
  }
  if (now && F.perDay > 0 && x.amt >= F.perDay * 0.5 && x.amt < F.perDay && F.s.leftToday >= 0) add('pc', 74, '{p}% of today\'s money in one go.', 'Aaj ke paison ka {p}% ek hi dafa mein.', { p: Math.round(x.amt / F.perDay * 100) });
  if (cat.length >= 4 && all > 0 && cs / all >= 0.4 && x.cat !== 'Health' && x.cat !== 'Family') add('ct', 58, '{cat} is {p}% of your month now, {sum}.', 'Mahine ka {p}% ab {cat} hai, yani {sum}.', { cat: x.cat, p: Math.round(cs / all * 100), sum: f(cs) });
  const kn = (st.know || []), want = !/^(sick|loss|give|fees|home|bill|fam|gift)$/.test((packOf(x.name) || [])[0] || ''), goal = kn.filter((y) => y.k === 'save').pop(), like = kn.find((y) => y.k === 'like' && y.w && K.clean(x.name).split(' ').some((w) => w.length > 2 && K.clean(y.w).split(' ').includes(w))), dayf = kn.find((y) => y.k === 'day' && dayOf(y.text) === K.toDate(today).getDay());
  if (goal && want && now && F.perDay > 0 && x.amt >= F.perDay * 0.2) add('kn', 88, 'And the {w}? You told me you are saving for it.', 'Aur {w}? Tumne kaha tha us ke liye bacha rahe ho.', { w: goal.w });
  if (like) add('kl', 56, 'I know, you like {w}. I remember everything that costs money.', 'Pata hai, tumhe {w} pasand hai. Jis cheez pe paisa lage woh mujhe yaad rehti hai.', { w: like.w });
  if (dayf && now && x.cat !== 'Health') add('kd', 64, 'You told me: "{t}". I was waiting.', 'Tumne bataya tha: "{t}". Main intezar mein tha.', { t: dayf.text });
  const yd = old.filter((y) => y.d === K.addDays(today, -1)); if (now && !yd.length && F.days > 3 && !old.some((y) => y.d === today)) add('y0', 50, 'And yesterday you spent nothing. I was so proud.', 'Kal to kuch kharch nahi kiya tha. Kitna fakhar tha mujhe.');
  if (now && (o.hour >= 23 || o.hour < 4) && x.src === 'chat') add('ni', 52, 'At this hour? Money should be asleep too.', 'Is waqt? Paison ko bhi sone do.');
  const due = F.s.bills.find((b) => !b.paid && !b.later && b.due && K.diff(today, b.due) >= 0 && K.diff(today, b.due) <= 3); if (due) { const d = K.diff(today, due.due); add('du', 66, due.name + ', ' + f(due.amt) + ', is due ' + (d ? 'in ' + d + (d === 1 ? ' day.' : ' days.') : 'today.'), due.name + ' ' + f(due.amt) + ' ka, ' + (d ? d + ' din mein dena hai.' : 'aaj dena hai.')); }
  /* a remark made a moment ago loses to a fresh one */
  const ago = (id) => { const i = o.used.lastIndexOf('!' + id); return i < 0 ? 999 : o.used.length - i; }; l.forEach((y) => { const a = ago(y.id); if (a < (y.id === 'du' ? 60 : 14)) y.n -= 45; });
  return l.sort((a, b) => b.n - a.n);
}
/* how much is left, and one thing to do now */
function rest(F, o, soft) {
  const s = F.s, v = { left: f(Math.max(0, s.leftToday)), over: f(-s.leftToday), later: f(F.later), month: f(s.left), mover: f(-s.left), d: s.daysLeft }, eve = o.hour >= 17, late = o.hour >= 21 || o.hour < 5;
  if (s.left < 0) return line(o, 'L-m', [['The whole month is {mover} over, with {d} days to go. Only what you must, from now.', 'Poora mahina {mover} upar hai aur {d} din baqi hain. Ab sirf zaroori kharcha.'], ['You are {mover} past the month\'s money. Next step: nothing, buy exactly nothing.', 'Mahine ke paison se {mover} aage nikal gaye ho. Agla qadam: kuch mat khareedo.']], v);
  if (s.leftToday < 0) return F.later > 0 && s.daysLeft > 1 ? line(o, 'L-o', [['That is {over} over for today. Stay under {later} tomorrow and we are even.', 'Aaj {over} zyada ho gaye. Kal {later} se neeche raho to hisaab barabar.'], ['Today is {over} over. From tomorrow it is {later} a day, not more.', 'Aaj ka limit {over} se paar. Kal se roz {later}, is se zyada nahi.'], ['{over} over today. Zip closed until tomorrow morning.', 'Aaj {over} upar. Kal subah tak zip band.']], v) : line(o, 'L-x', ['Today is {over} over.', 'Aaj {over} zyada ho gaye.'], v);
  if (soft) return line(o, 'L-s', [['{left} left for today.', 'Aaj ke {left} baqi hain.'], ['Today still has {left}.', 'Aaj abhi {left} bache hain.']], v);
  const part = F.perDay ? s.leftToday / F.perDay : 1;
  if (part < 0.2) return line(o, 'L-l', late ? [['Only {left} left today. Good, go to sleep before you find a use for it.', 'Aaj ke sirf {left} bache hain. Acha hai, kharch hone se pehle so jao.'], ['{left} left, and the day is almost done. Hold on.', '{left} bache hain aur din khatam hone wala hai. Bas thora sabar.']] : [['Only {left} left today, so the next meal is at home.', 'Aaj ke sirf {left} bache hain, ab agla khana ghar pe.'], ['{left} left. Drink water and avoid shops.', '{left} bache hain. Pani piyo aur dukaanon se door raho.'], ['{left} for the rest of the day. Leave the wallet at home.', 'Baqi din ke liye {left}. Batwa ghar chor ke niklo.']], v);
  if (part < 0.6) return line(o, 'L-n', eve ? [['{left} left today. Dinner at home and you win the day.', 'Aaj ke {left} baqi hain. Raat ka khana ghar pe, aur din jeet liya.'], ['You have {left} left. Save half of it and I will smile once.', '{left} bache hain. Aadhe bacha lo to main ek dafa muskura dunga.']] : [['{left} left, and it is still early. Slowly.', '{left} baqi hain aur din abhi para hai. Aahista.'], ['{left} has to last until tonight.', '{left} raat tak chalane hain.'], ['Today still has {left}. No window shopping with a full pocket.', 'Aaj {left} bache hain. Bhari jaib le kar bazaar mat jana.']], v);
  return line(o, 'L-h', [['{left} left for today. It does not have to go.', 'Aaj ke {left} baqi hain. Kharch karna zaroori nahi hai.'], ['You still have {left} today. Leave some for the boring days.', '{left} abhi baqi hain. Kuch mushkil dinon ke liye bhi rakh lo.'], ['{left} left. What you do not touch, goes to the month.', '{left} bache hain. Jo nahi chheroge, mahine ke kaam aayega.']], v);
}
/* the whole answer for something that was just written. known: the brain has something to say about this very thing */
function spend(st, today, rows, opt) {
  const o = opts(st, opt), F = facts(st, today), x = rows.slice().sort((a, b) => b.amt - a.amt)[0], p = packOf(x.name), kind = p && p[2] === 1, v = { amt: f(x.amt), item: x.name.split(',')[0].toLowerCase(), n: rows.length, all: f(sum(rows)) };
  if (worried(st)) return { known: true, text: o.en ? 'Written down. Forget the money for now. How are you feeling?' : 'Likh liya. Paison ko abhi chhoro. Tum kaise ho?' };
  if (kind) return { known: true, text: line(o, 'p-' + p[0], p[3], v) + ' ' + rest(F, o, 1) };
  const size = F.perDay ? x.amt / F.perDay : 0, head = rows.length > 1 ? line(o, 'many', [['All {n} written, {all} together.', 'Sab likh liye, kul {all}.'], ['{n} things, {all}. I need a longer page.', '{n} cheezein, {all}. Mujhe bara register chahiye.'], ['Got {n}, and {all} is gone.', '{n} likh liye, {all} gaye.']], v) + ' ' : '';
  const say = p ? line(o, 'p-' + p[0], p[3], v) : x.name === 'Expense' ? line(o, 'none', [['{amt}, just like that.', '{amt}, bas aise hi.'], ['{amt} gone, and no name on it.', '{amt} gaye, aur naam bhi nahi bataya.']], v) : line(o, size < 0.12 ? 'small' : size < 0.6 ? 'mid' : 'big', PLAIN[size < 0.12 ? 'small' : size < 0.6 ? 'mid' : 'big'], v);
  const past = x.d !== today, n = notices(st, today, rows, F, o).find((y) => y.n > 45), note = n ? ' ' + (o.used.push('!' + n.id), fill(n.t[o.en ? 0 : 1], n.v)) : '';
  return { known: !!p || x.name === 'Expense', text: K.cap(head + say) + note + ' ' + rest(F, o, past) };
}

/* ---------- small remarks for other things that were saved ---------- */
const TAIL = {
  save: [['The best sentence I heard all week.', 'Is hafte ki sab se achi khabar.'], ['Do it again next week, I like this feeling.', 'Agle hafte phir karna, mujhe yeh ehsaas pasand aaya.'], ['Look at you. Nearly as stingy as me.', 'Wah, tum to mere jaise hote ja rahe ho.']],
  edit: [['I like honest people.', 'Sach bolne wale mujhe pasand hain.'], ['Good that you told me.', 'Acha kiya bata diya.']]
};
const tail = (st, kind, opt) => ' ' + line(opts(st, opt), 't-' + kind, TAIL[kind]);

/* ---------- facts about the month, one after another ---------- */
function news(st, today, opt) {
  const o = opts(st, opt), F = facts(st, today), s = F.s, l = [], add = (id, ok, e, u, v) => { if (ok) l.push({ id, t: fill(o.en ? e : u, v) }); };
  const cats = Object.entries(F.mon.reduce((a, x) => { a[x.cat] = (a[x.cat] || 0) + x.amt; return a; }, {})).sort((a, b) => b[1] - a[1]), all = sum(F.mon), by = {}; F.mon.forEach((x) => { const k = K.clean(x.name); (by[k] = by[k] || { name: x.name, n: 0, sum: 0 }).n++; by[k].sum += x.amt; });
  const often = Object.values(by).filter((x) => x.n > 2 && x.name !== 'Expense').sort((a, b) => b.n - a.n)[0], span = K.diff(s.c.start > F.first ? s.c.start : F.first, today) + 1, daily = span ? all / span : 0, days = new Set(F.mon.map((x) => x.d)), zero = span - days.size;
  const wd = F.out.filter((x) => K.diff(x.d, today) < 35), isW = (d) => [0, 6].includes(K.toDate(d).getDay()), cnt = (w) => { let n = 0; for (let i = 0; i < Math.min(35, F.days); i++) if (isW(K.addDays(today, -i)) === w) n++; return n; }, we = cnt(true) ? sum(wd.filter((x) => isW(x.d))) / cnt(true) : 0, wk = cnt(false) ? sum(wd.filter((x) => !isW(x.d))) / cnt(false) : 0;
  const due = s.bills.filter((b) => !b.paid && !b.later && !b.dup);
  add('n-cat', cats.length > 1, 'Most of your money goes to {c}: {a}, {p}% of everyday spending. Cut a fifth of it and {z} stays home.', 'Sab se zyada paisa {c} pe ja raha hai: {a}, roz ke kharchon ka {p}%. Is ka panchwan hissa kam karo to {z} ghar pe rahenge.', cats[0] && { c: o.en ? cats[0][0].toLowerCase() : cats[0][0], a: f(cats[0][1]), p: Math.round(cats[0][1] / all * 100), z: f(r10(cats[0][1] / 5)) });
  add('n-of', often, '{i} came {n} times this month, {a} in total. Skip every second one and you keep {h}.', '{i} is mahine {n} dafa aayi, kul {a}. Har doosri chor do to {h} bachenge.', often && { i: often.name, n: often.n, a: f(often.sum), h: f(r10(often.sum / 2)) });
  add('n-pace', span >= 4 && daily > 0 && s.left > 0, daily * (s.daysLeft - 1) <= s.left ? 'You spend about {a} a day. At this speed the month ends with money in it. I am emotional.' : 'You spend about {a} a day. At this speed the money ends {k} days before the month does. Stay near {p} a day.', daily * (s.daysLeft - 1) <= s.left ? 'Roz taqreeban {a} kharch ho rahe hain. Is raftaar se mahina paison ke sath khatam hoga. Aankhein bhar aayin meri.' : 'Roz taqreeban {a} ja rahe hain. Is raftaar se paise mahine se {k} din pehle khatam. Roz {p} ke aas paas raho.', { a: f(daily), k: Math.max(1, s.daysLeft - Math.floor(s.left / Math.max(K.u(1), daily))), p: f(r10(s.left / Math.max(1, s.daysLeft))) });
  add('n-we', F.days >= 14 && we > wk * 1.3 && wk > 0, 'Your weekends cost {a} a day, normal days {b}. Saturday is the real thief.', 'Weekend pe roz {a} jate hain, aam dinon mein {b}. Asli chor Saturday hai.', { a: f(we), b: f(wk) });
  add('n-zero', zero >= 2, '{n} days this month with zero spending. Frame them.', 'Is mahine {n} din aise thay jab kuch kharch nahi hua. Frame karwa lo.', { n: zero });
  add('n-due', due.length, 'Still to pay: {b}. I have already hidden {a} for it.', 'Abhi dena hai: {b}. {a} maine pehle hi chupa rakhe hain.', { b: due.slice(0, 3).map((b) => b.name).join(', '), a: f(sum(due)) });
  add('n-goal', st.goal > 0, 'Your goal is {a} a month. Keep it for a year and that is {y}.', 'Tumhara goal {a} mahina hai. Saal bhar nibha lo to {y} ban jayenge.', { a: f(st.goal), y: f(st.goal * 12) });
  const pv = K.summary(st, today, -1), pt = pv.tx.filter((x) => x.t === 'out' && !x.bill && x.cat !== 'Bills' && x.src !== 'setup'), pc = Object.entries(pt.reduce((a, x) => { a[x.cat] = (a[x.cat] || 0) + x.amt; return a; }, {})).sort((a, b) => b[1] - a[1]);
  add('n-last', span < 8 && pc.length > 1 && pt.length > 3, 'Last month {c} ate the most, {a} out of {t} of everyday spending. This month we watch it from day one.', 'Pichle mahine sab se zyada {c} pe gaya, {t} mein se {a}. Is mahine pehle din se us par nazar hai.', pc[0] && { c: o.en ? pc[0][0].toLowerCase() : pc[0][0], a: f(pc[0][1]), t: f(sum(pt)) });
  add('n-day', s.left > 0 && s.daysLeft > 1 && F.perDay > K.u(100), 'Your day is worth {p}. Keep a fifth of it, every day, and a year later you have {y}.', 'Tumhare ek din ka hissa {p} hai. Roz us ka panchwan hissa bacha lo to saal mein {y}.', { p: f(F.perDay), y: f(r10(F.perDay / 5) * 365) });
  if (o.fresh) { const k = l.filter((x) => !o.used.slice(-12).includes(x.id)); if (!k.length) return ''; l.splice(0, l.length, ...k); }
  if (!l.length) return o.en ? 'I know too little about you. Tell me three things you spent on today, and I will find something.' : 'Abhi mujhe tumhare bare mein kam pata hai. Aaj ke teen kharche batao, phir main kuch nikaalta hoon.';
  const at = l.map((x) => o.used.lastIndexOf(x.id)), low = Math.min(...at), x = l.find((y) => y.id === o.first) || l[at.indexOf(low)]; o.used.push(x.id); return x.t;
}

/* ---------- understanding small talk ---------- */
/* people write Roman Urdu by ear, so words are first brought to one spelling */
const WAYS = { hai: 'hy hay he h hey hain hein hen hyn', kya: 'kia kea kiya kyaa kyaaa kiaa keya ky', nahi: 'nai nahin nhi nahe ni nhe naheen nahii', theek: 'thik tik teek thk theak thek thek', sahi: 'sai sae sahe sahee saai saje sahii', kaise: 'kese kaisay kesy kaisy kesay kaisey', kaisa: 'kesa kaesa', acha: 'achha accha achaa acchaa achaaa', haan: 'han haa haaan hn hm_ haanji hanji ji jee jii g', yaar: 'yar yr yaaar yarr', karun: 'karoon kroon krun karu kru karo kro', main: 'mai mae mein me mn mei', mujhe: 'mujhy muje mjhe mujay mujhay', mera: 'mra meraa', kuch: 'kch kuchh kush_', raha: 'rha rahaa', rahi: 'rhi rahii', rahe: 'rhe rahay rhy', batao: 'btao bataao btaao batado btado bta bata btaye bataye', bohat: 'bht bohot bahut boht buht bahot', paise: 'paisay pese pesay paisy pesy paisa pesa', bhook: 'bhuk bhok', kyun: 'kyu kyon kiun q kiu kyoon', khaun: 'khaoon khaon khau khao', jaun: 'jaoon jaon jau', dil: 'dill', bachega: 'bachay_ga bacheinge bachenge bachega bacheingay bachay bachta bachte', chor: 'chhor choor chorh chod', band: 'bnd', dun: 'doon du dedun dou', agar: 'agr ager', phir: 'fir pher phr' };
const ONE = {}; for (const k in WAYS) WAYS[k].split(' ').forEach((w) => { ONE[w] = k; });
const plain = (t) => K.clean(t).replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/(.)\1{2,}/g, '$1').split(/\s+/).filter(Boolean).map((w) => ONE[w] || w).join(' ');

const say = {
  hello: [['Hello! {left}', 'Walaikum salam! {left}'], ['There you are. {left}', 'Aa gaye tum. {left}'], ['Hey. The zip is closed, but I am listening. {left}', 'Salam! Zip band hai, kaan khulay hain. {left}']],
  morning: [['Good morning. {left} New day, no mistakes in it yet.', 'Subah bakhair! {left} Naya din hai, abhi tak koi ghalti nahi hui.'], ['Morning! {left} Breakfast at home is a great start.', 'Subah bakhair! {left} Nashta ghar pe ho to kya baat hai.']],
  night: [['Good night. {left} Sleeping is the cheapest thing you do.', 'Shab bakhair! {left} Sona sab se sasta kaam hai, khoob so.'], ['Sleep well. {left} I will guard the money.', 'So jao araam se. {left} Paison ka pehra main dunga.']],
  year: [['Happy New Year! New year, same wallet, better habits? Tell me one thing you will stop buying.', 'Naya saal mubarak! Saal naya, batwa wohi. Ek cheez batao jo is saal nahi khareedoge.'], ['Happy New Year! My resolution is to stay closed. What is yours?', 'Naya saal mubarak! Mera iraada hai band rehna. Tumhara?']],
  eid: [['Eid Mubarak! Eidi is income, please do not forget to tell me.', 'Eid Mubarak! Eidi bhi income hai, mujhe batana mat bhoolna.']],
  fine: [['I am good, nobody has opened me for a while. {left} And you?', 'Main theek, kaafi der se kisi ne khola nahi. {left} Tum sunao?'], ['Full of worry, as always. {left} How was your day?', 'Hamesha ki tarah fikar mein. {left} Tumhara din kaisa raha?'], ['Better than your budget. {left} What is new?', 'Tumhare budget se behtar. {left} Tum batao, kya chal raha hai?']],
  yes: [['Good. {left} So what is next?', 'Acha. {left} To ab agla kaam kya hai?'], ['Agreed then. {news}', 'Chalo tay hua. {news}'], ['OK. I am listening, and counting.', 'Theek hai. Sun bhi raha hoon, gin bhi raha hoon.']],
  no: [['No is my favourite word. {left}', '"Nahi" mera pasandeeda lafz hai. {left}'], ['Fine, no it is. Say it in shops too.', 'Theek hai, nahi to nahi. Yehi dukaan pe bhi bola karo.']],
  ok: [['Good. {news}', 'Sahi. {news}'], ['OK. {left} I am here if something leaves the pocket.', 'Theek hai. {left} Jaib se kuch nikle to batana.'], ['Right. Silence saves money too.', 'Bilkul. Khamoshi mein bhi bachat hai.']],
  what: [['I asked nothing, I was just watching your money. {left}', 'Kuch nahi, bas tumhare paise dekh raha tha. {left}'], ['Let me say it simply: {left} Tell me what you spent, or ask me anything about it.', 'Seedhi baat: {left} Kharcha batao, ya us ke bare mein kuch bhi pucho.']],
  nothing: [['Nothing is perfect. Nothing costs nothing. {left}', 'Kuch nahi? Is se sasta kuch nahi hota. {left}'], ['Good. Since you are free: {news}', 'Acha. Fursat hai to suno: {news}']],
  listen: [['I am listening. If it costs more than {small}, sit down first.', 'Sunao. Agar {small} se upar ki baat hai to pehle baith jao.'], ['Yes, tell me. Is it about spending or saving?', 'Haan bolo. Kharche ki baat hai ya bachat ki?']],
  bored: [['Boredom is how shopping apps earn. Walk, call a friend, or ask me where your money went.', 'Boriyat se hi shopping apps kamati hain. Chal phir lo, dost ko call karo, ya mujhse pucho paise kahan gaye.'], ['Free things to do: a walk, a nap, old photos. {news}', 'Muft ke kaam: walk, neend, purani tasveerein. Ya yeh suno: {news}']],
  low: [['That sounds heavy. Leave the money for today. Do you want to tell me what happened?', 'Lagta hai din bhaari tha. Aaj paison ki baat chorte hain. Batana chaho to batao, kya hua?'], ['I am sorry it is a hard day. Eat something, rest a little, and talk to someone you trust. I am here for the hisaab, no hurry.', 'Afsos hua ke din mushkil hai. Kuch kha lo, thora araam karo, aur kisi apne se baat karo. Hisaab ki koi jaldi nahi.']],
  happy: [['I like it. Celebrate for free: smile, and call someone you love.', 'Wah, maza aa gaya. Muft mein celebrate karo: muskurao aur kisi apne ko call karo.'], ['Good news and no bill? The best kind. What happened?', 'Khushi aur bill koi nahi? Yeh sab se achi qism hai. Hua kya?']],
  broke: [['There is {month} for {d} days, about {per} a day. Pay what you must first, food at home, and everything else can wait. Want to see where it went?', '{month} hain {d} din ke liye, yani roz ke taqreeban {per}. Pehle zaroori cheezein, khana ghar pe, baqi sab ruk sakta hai. Dekhna hai paise kahan gaye?'], ['It happens. {month} left, {d} days to go, so {per} a day. We will manage it one day at a time.', 'Hota hai. {month} baqi, {d} din baqi, to roz ke {per}. Ek ek din kar ke nikaal lenge.']],
  over: [['The month is {mover} over, and {d} days remain. Only food, travel and bills for now. If something big is due, ask for time early, not late.', 'Mahina {mover} upar hai aur {d} din baqi hain. Abhi sirf khana, safar aur bills. Kuch bara dena ho to waqt pehle maang lo, baad mein nahi.']],
  eat: [['Hungry? Look in the kitchen first. Outside, keep it under {meal}.', 'Bhook lagi hai? Pehle kitchen dekho. Bahar khana hai to {meal} se neeche.'], ['Daal chawal never lets you down. If you must go out, {meal} is the ceiling.', 'Daal chawal kabhi dhoka nahi dete. Bahar jana hi hai to {meal} se upar nahi.'], ['Eggs, paratha, done. Or {meal} outside, and not one rupee more.', 'Anda paratha, kaam khatam. Ya bahar {meal}, aur ek rupaya bhi zyada nahi.']],
  noeat: [['Today is already {over} over, so the kitchen is your restaurant tonight. Eggs, daal, anything that is there.', 'Aaj pehle hi {over} upar ho, to aaj kitchen hi restaurant hai. Anda, daal, jo bhi para hai.']],
  out: [['Go, fresh air is free. Take {meal} with you and leave the card at home.', 'Jao, taaza hawa muft hai. {meal} sath le jao, card ghar chor do.'], ['Going out is fine. Coming back with bags is the problem. {left}', 'Bahar jana theek hai, thailay le ke wapas aana masla hai. {left}']],
  noout: [['Go for a walk, not for a bill. Today is already {over} over.', 'Walk ke liye jao, bill ke liye nahi. Aaj pehle hi {over} upar ho.']],
  want: [['Wait until tomorrow. If you still want it in the morning, we will look at the price.', 'Kal tak ruko. Subah bhi dil kare to phir qeemat dekhenge.'], ['The heart wants many things. The heart does not pay. How much is it?', 'Dil to bohat kuch chahta hai, paise dil nahi deta. Kitne ka hai?']],
  love: [['I love you too, in a strictly financial way.', 'Main bhi, lekin sirf hisaab kitaab ki had tak.'], ['Careful, I am emotionally closed. It is a zip.', 'Sambhal ke, main jazbati tor pe band hoon. Zip lagi hui hai.']],
  rude: [['Insult me, that is free. Insulting your budget costs money.', 'Mujhe bura bolo, muft hai. Budget ka bura haal mehnga parta hai.'], ['I have heard worse from shopkeepers. {left}', 'Is se sakht baatein dukaan walon se suni hain. {left}'], ['Yes, I am a kanjoos. It is on the door.', 'Haan, kanjoos hoon. Naam hi yehi hai.']],
  bye: [['Go, and touch nothing in the shops. I will be here, closed.', 'Jao, aur dukaan mein kisi cheez ko haath mat lagana. Main yahin hoon, band.'], ['Bye. Write it down if something leaves the pocket.', 'Allah hafiz. Jaib se kuch nikle to likh dena.']],
  sorry: [['Forgiven. Write it down and we move on.', 'Maaf kiya. Likh do aur aage barho.'], ['No need to be sorry. Just tell me the amount.', 'Maafi ki zaroorat nahi. Bas raqam bata do.']],
  haha: [['Laughing is free, do it more.', 'Hansna muft hai, zyada hanso.'], ['Glad you enjoy it. I was serious though.', 'Tumhe maza aaya, acha hai. Waise main serious tha.']],
  sure: [['I count, I do not guess. {left}', 'Main ginta hoon, andaza nahi lagata. {left}'], ['Yes. Every rupee in my answer comes from what you told me.', 'Haan. Mere jawab ka har rupaya tumhare apne bataye hue hisaab se hai.']],
  thanks: [['Anytime. Thanks are free, so give many.', 'Koi baat nahi. Shukriya muft hai, jitna marzi bolo.'], ['You are welcome. Now keep me closed.', 'Khush raho. Ab mujhe band rehne do.'], ['Say thanks by skipping one chai tomorrow.', 'Shukriya kehna hai to kal ek chai kam kar dena.']],
  who: [['I am Kanjoos, the wallet that hates to open. I count what you spend, hide money for your bills and warn you before it runs out. My jokes are free.', 'Main Kanjoos hoon, woh batwa jo khulna pasand nahi karta. Kharcha ginta hoon, bills ke paise chupata hoon, aur khatam hone se pehle warn karta hoon. Taanay muft hain.']],
  joke: [['My wallet is like an onion. I open it and cry.', 'Mera batwa pyaz jaisa hai. Kholta hoon to rona aata hai.'], ['A friend asked for a treat. I treated him with respect.', 'Dost ne treat maangi. Maine usay izzat de di.'], ['Window shopping: three hours, zero rupees. My kind of trip.', 'Window shopping: teen ghante, zero rupay. Asli sair yeh hai.'], ['I told my money a secret. It left the next day.', 'Maine paison ko raaz bataya. Agle din woh chale gaye.'], ['The ATM asked if I need a receipt. I said no, I need an explanation.', 'ATM ne pucha receipt chahiye? Maine kaha nahi, wazahat chahiye.']],
  age: [['Old enough to know that sale is a trap.', 'Itni umar hai ke pata hai sale ek jaal hai.']],
  price: [['Prices do not listen to us, but habits do. {news}', 'Mehngai hamari nahi sunti, aadatein sun leti hain. {news}'], ['True, everything costs more. That is why I count the small things. {left}', 'Sach hai, har cheez mehngi hai. Isi liye main choti cheezein bhi ginta hoon. {left}']],
  rich: [['Slowly, and by being boring. Save first, spend what is left, and repeat for years. Ask me for a year plan and I will do the numbers.', 'Aahista aahista. Pehle bachat, phir kharcha, aur yeh kaam saalon tak. Mujhse saal ka plan maango, numbers main nikaal dunga.']],
  lend: [['Before you lend, ask one thing: if it never comes back, will you be fine? Lend only that much.', 'Udhaar dene se pehle ek sawal: agar wapas na aaye to chalega? Bas utna hi do.']],
  miss: [['That one went over my zip. {news}', 'Yeh baat meri zip ke upar se guzar gayi. Lekin yeh suno: {news}'], ['I did not catch that. Here is something I do know: {news}', 'Yeh samajh nahi aaya. Jo mujhe pata hai woh batata hoon: {news}'], ['Say it another way? Meanwhile: {news}', 'Zara doosre lafzon mein bolo? Tab tak: {news}']]
};
/* [name, pattern on the plain words, longest message it may answer] */
const HEAR = [
  ['year', /\b(happy new year|new year mubarak|naya sal mubarak|naya saal|new year)\b/, 6], ['eid', /\beid mubarak\b/, 6],
  ['morning', /\b(good morning|subah bakhair|subha bakhair|gm)\b/, 6], ['night', /\b(good night|shab bakhair|gn|so raha|so rahi|sone ja)\b/, 7],
  ['low', /\b(sad|udas|udaas|depress\w*|tension|pareshan\w*|mood off|mood kharab|mood nahi|rona|stress\w*|dukhi|heartbroken|akela|akeli|lonely|upset|thak gaya|thak gayi|tired|bura din|bad day)\b/, 9],
  ['broke', /\b(broke|paise (khatam|nahi|khtm)|ghareeb|gareeb|kangal|jaib khali|khali jaib|no money|paise hi nahi|tangi)\b/, 9],
  ['price', /\b(mehngai|mehngayi|inflation|mehnga|mehangai|itna mehnga|so expensive)\b/, 9],
  ['rich', /\b(ameer|rich|crorepati|millionaire)\b/, 9], ['lend', /\b(udhar|udhaar|lend|qarz) (maang|mang|doon|dun|dena|de)\b|\blend\b/, 9],
  ['eat', /\b(bhook|hungry|kya khaun|what (should|to|can) i? ?eat|khane mein kya|kya khana)\b/, 9],
  ['out', /\b(bahar|ghoomne|ghumne|out) (jaun|jana|chalein|chalen|ja|jaon|niklun)\b|\bgo(ing)? out\b/, 8],
  ['want', /\b(dil (kar|chah|hai)|man kar|tempt\w*|craving)\b/, 9],
  ['bored', /\b(bore|bored|boring|bor|kya karun|what should i do|time pass|farigh|free hoon)\b/, 8],
  ['happy', /\b(khush|happy|excited|maza aa|mazay|alhamdulillah|party time|good news|achi khabar)\b/, 8],
  ['love', /\b(love you|i love|pyar|pyaar|shadi karoge|marry me|jaan)\b/, 7], ['rude', /\b(kanjoos ho|kamin\w*|bewaqoof|bakwas|bakwaas|stupid|idiot|useless|bekar|bekaar|faltu|ganda|gandi|pagal|chup|shut up|dumb|jhoot\w*|jhut\w*|bure ho|bura ho|liar|bad app|ghatiya|hate you|worst)\b/, 8],
  ['bye', /^(bye|goodbye|khuda hafiz|allah hafiz|khudahafiz|allahhafiz|see you|phir milte)\b/, 5],
  ['sorry', /\b(sorry|maaf|maafi|sry)\b/, 7], ['haha', /^((ha|he|hi){2,}\w*|lol|lmao|rofl|hahaha\w*|hehe\w*)( .*)?$|\b(funny|mazak tha|mazaq)\b/, 6],
  ['age', /\b(how old|umar|umr|age)\b/, 6], ['sure', /\b(sach|really|pakka|are you sure|confirm|sach mein|yaqeen)\b/, 6],
  ['fine', /\b(kaise ho|kaisa hai|kya haal|kya hal|how are you|how r u|theek ho|sahi ho|whats up|what s up|sup|kya chal raha|kya kar rahe|kya ho raha|tum sunao)\b/, 8],
  ['nothing', /^(yaar )?(kuch (bhi )?nahi|nothing|nothin|kuch khaas nahi|bas aise hi|aise hi|bas yehi)( yaar| bhai| hai)?$/, 6],
  ['listen', /^((acha|yaar|haan|oye|o|arey|are|bhai|ek|hello|hey) )*(suno?|sun yaar|baat suno?|ek baat|listen|bhai|oye|sunao|bolo|bol|hey you)( (yaar|bhai|na|zara))*$/, 6],
  ['no', /^(nahi|no|nope|nah|never|bilkul nahi|na)( (yaar|bhai|thanks|hai|na))*$/, 4], ['yes', /^(haan|yes|yeah|yep|bilkul|sure|zaroor|of course|haan bhai)( (yaar|bhai|haan|hai|na|sure))*$/, 4],
  ['ok', /^(acha|ok|okay|theek|sahi|hm+|k|kk|fine|right|chalo|chal|chor|got it|cool|nice|great|wah|waah|good|bas|noted|done)( (hai|yaar|bhai|ab|ji|haan|acha|to|phir|na|then|ok|theek|sahi|chalo|chal|chor|do|bas|got|it|nahi|lo))*$/, 5],
  ['what', /^(kya|what|huh|kya matlab|matlab|samajh nahi aaya|samjha nahi|kya bana|kya hua|what do you mean|kya keh rahe( ho)?|kia)( (yaar|bhai|hai|hua|raha|ho))*$/, 6],
  ['hello', /^(hi|hello|salam|salaam|assalam|aoa|assalamualaikum|assalam o|yo|hye|hii)\b/, 5]
];
const KIN = { thanks: 'thanks', who: 'who', fine: 'fine', joke: 'joke' };
/* words that mean someone may be in danger. Then no jokes and no money talk */
const DANGER = /\b(suicide|suicidal|khud ?kushi|khudkhushi|kill myself|end my life|want to die|marna chah\w*|mar jana chah\w*|mar jaun|mar jaoon|zinda nahi rehna|jeena nahi chah\w*|jeene ka dil nahi|apni jaan le\w*|hurt myself|self harm|apne aap ko nuqsan)\b/;

/* after such a message the jokes stay away for a while */
const worried = (st) => st.chat.slice(-13).some((m) => !m.k && m.text && (DANGER.test(K.clean(m.text)) || DANGER.test(plain(m.text))));
/* the answer to small talk, or null when a real AI should read it */
function talk(text, r, st, today, opt) {
  const o = opts(st, opt), t = plain(text), n = t.split(' ').length, raw = K.clean(text), F = facts(st, today), s = F.s, P = (k) => line(o, 's-' + k, say[k], vars(k));
  if (DANGER.test(raw) || DANGER.test(t)) return { kind: 'care', text: o.en ? 'I am really worried reading this, and I care about you more than any hisaab. Are you thinking about ending your life right now? Please do not stay alone with this: call someone close to you and ask them to come. You can also call Umang, 0311 7786264, day or night, or ' + (K.home() ? '1122' : 'the emergency number of your country') + ' if you are in danger now.' : 'Yeh parh kar mujhe sach mein fikar ho rahi hai. Hisaab baad mein, tum zyada zaroori ho. Kya tum abhi apni jaan lene ka soch rahe ho? Akele mat raho, kisi apne ko abhi call karo aur paas bulao. Umang ko bhi call kar sakte ho, 0311 7786264, din ho ya raat. Agar abhi khatra hai to ' + (K.home() ? '1122.' : 'apne mulk ka emergency number milao.') };
  if (worried(st)) return { kind: 'care', text: line(o, 's-care', [['I am still here, and I am not joking now. Are you safe at this moment? Is there someone who can sit with you? Umang picks up day and night: 0311 7786264.', 'Main yahin hoon, aur abhi koi mazak nahi. Kya tum is waqt mehfooz ho? Koi apna paas aa sakta hai? Umang din raat sunta hai: 0311 7786264.'], ['Thank you for telling me. I am only an app, so please say the same to a person you trust, now. Did you manage to call someone?', 'Acha kiya ke bataya. Main sirf ek app hoon, yehi baat abhi kisi apne ko bhi batao. Kisi ko call kar paaye?']]) };
  function vars(k) {
    const left = s.left < 0 ? (o.en ? 'The month is ' + f(-s.left) + ' over.' : 'Mahina ' + f(-s.left) + ' upar hai.') : s.leftToday < 0 ? (o.en ? 'Today is ' + f(-s.leftToday) + ' over.' : 'Aaj ' + f(-s.leftToday) + ' upar ho.') : line(o, 'left', [['{x} is left for today.', 'Aaj ke {x} baqi hain.'], ['Today you have {x}.', 'Aaj tumhare paas {x} hain.']], { x: f(s.leftToday) });
    const need = say[k].some((x) => x[0].includes('{news}')); return { left, news: need ? news(st, today, o) : '', month: f(s.left), mover: f(-s.left), over: f(-s.leftToday), d: s.daysLeft, per: f(r10(s.left / Math.max(1, s.daysLeft))), meal: f(Math.max(K.u(50), r10(Math.min(s.leftToday * 0.4, K.u(1500))))), small: f(Math.max(K.u(100), r10(s.leftToday / 4))) };
  }
  /* "why only that much?" the sum behind today's number */
  if (n <= 9 && !/^kaise (ho|hain|hai|rahe|raha)\b/.test(t) && /^(kyun|why|kaise|how come|itne kam kyun|itna kam kyun|only|sirf itne)\b|\b(kaise nikla|kaise aaya|itne kam|itna kam|why so (little|less|low)|hisaab samjhao|explain)\b/.test(t) && !/\b(bacha|save|use|chal)\w*/.test(t)) return { kind: 'why', text: why(st, F, o) };
  /* "agar chai chor dun to kitna bachega" */
  const w = whatIf(raw, t, st, today, F, o); if (w) return { kind: 'if', text: w };
  if (n <= 7 && /^(aur|phir|aur batao|kuch aur|next|more|tell (me|main) more|aur kya|aur sunao|kuch batao|kuch naya batao|koi khaas baat|tell (me|main) something|interesting|mera kya haal hai)( (yaar|bhai|na|hai|batao|sunao))*$/.test(t)) return { kind: 'news', text: news(st, today, o) };
  if (n <= 6 && /\b(i )?love (you|u)\b/.test(t)) return { kind: 'love', text: P('love') };
  if (r && r.do === 'say' && KIN[r.k] && n <= 8) return { kind: r.k, text: P(KIN[r.k]) };
  if (r && r.do === 'hello' && n <= 5 && !/\b(year|morning|night|kaise|haal)\b/.test(t)) { const d = (st.know || []).find((y) => y.k === 'day' && dayOf(y.text) === K.toDate(today).getDay()); return { kind: 'hello', text: P('hello') + (d && !o.used.slice(-20).includes('!kd') ? (o.used.push('!kd'), o.en ? ' And today is the day: "' + d.text + '".' : ' Aur aaj wohi din hai: "' + d.text + '".') : '') }; }
  for (const [k, re, max] of HEAR) if (n <= max && re.test(t)) {
    if (k === 'fine' && /\b(mausam|weather)\b/.test(t)) continue;
    if (k === 'low' && /\b(nahi pareshan|not sad)\b/.test(t)) continue;
    const g = k === 'broke' && s.left < 0 ? 'over' : k === 'eat' && s.leftToday <= K.u(50) ? 'noeat' : k === 'out' && s.leftToday <= K.u(50) ? 'noout' : k; if ((g === 'noeat' || g === 'noout') && s.leftToday > 0) return { kind: k, text: P('ok') };
    return { kind: k, text: P(g) };
  }
  return null;
}
function why(st, F, o) {
  const s = F.s, paid = sum(s.tx.filter((x) => x.t === 'out' && (x.bill || x.cat === 'Bills'))), a = [f(s.income), f(s.saved), f(s.reserved), f(s.spent)], l = o.en ? ['Simple sum. ' + a[0] + ' comes in, ' + a[1] + ' goes to savings' + (s.reserved ? ', ' + a[2] + ' is hidden for bills' : '') + ', and ' + a[3] + ' is already spent.'] : ['Seedha hisaab. ' + a[0] + ' aaye, ' + a[1] + ' bachat ke' + (s.reserved ? ', ' + a[2] + ' bills ke liye chupaye' : '') + ', aur ' + a[3] + ' kharch ho chuke.'];
  if (s.left < 0) l.push(o.en ? 'That is ' + f(-s.left) + ' more than there was, so nothing is free to spend.' : 'Yeh jitna tha us se ' + f(-s.left) + ' zyada hai, is liye kharch karne ko kuch nahi.');
  else l.push((o.en ? f(s.left) + ' is left for ' + s.daysLeft + ' days, and ' : f(s.left) + ' bache hain ' + s.daysLeft + ' din ke liye, ') + (s.mine ? (o.en ? 'your own limit is ' + f(st.limit) + ' a day.' : 'aur limit tumne khud ' + f(st.limit) + ' rakhi hai.') : (o.en ? 'that gives ' + f(F.perDay) + ' for today.' : 'to aaj ka hissa ' + f(F.perDay) + ' banta hai.')) + (s.spentToday ? (o.en ? ' You spent ' + f(s.spentToday) + ' of it today.' : ' Us mein se aaj ' + f(s.spentToday) + ' kharch kiye.') : ''));
  return l.join(' ') + (paid < 0 ? '' : '');
}
function whatIf(raw, t, st, today, F, o) {
  if (!/\b(agar|if|what if)\b/.test(t) && !/\b(kitna|kitne|how much)\b.*\b(bachega|bachenge|bachen|save)\b/.test(t)) return ''; if (!/\b(chor|band|stop|quit|skip|na karun|na piyun|na khaun|kam|without|cut)\w*\b/.test(t)) return '';
  const since = K.addDays(today, -29), l = F.out.filter((x) => x.d >= since), ws = raw.split(/[\s,.?]+/).map(K.spell).filter((w) => w.length > 2); let what = '', hit = [];
  for (const w of ws) { const m = l.filter((x) => K.clean(x.name).split(' ').includes(w)); if (m.length) { what = K.cap(w); hit = m; break; } }
  if (!hit.length) for (const w of ws) { const c = K.CATS.find((x) => x.toLowerCase() === w) || (/^(khana|khane|bahar)$/.test(w) ? 'Food' : ''); if (c) { const m = l.filter((x) => x.cat === c); if (m.length) { what = c; hit = m; break; } } }
  if (!hit.length) return ''; const days = Math.min(30, F.days), got = sum(hit), half = /\b(kam|half|aadha|aadhi|cut)\b/.test(t), m = days >= 7 ? got / days * 30 : 0, v = { w: what, g: f(got), n: hit.length, m: f(r10(half ? m / 2 : m)), y: f(r10(half ? m / 2 : m) * 12), d: days };
  if (!m) return fill(o.en ? '{w} has taken {g} in {d} days. Stop it and that is what stays. Give me a week of records and I will tell you the yearly number.' : '{w} ne {d} din mein {g} liye hain. Chor do to itne bachte. Ek hafte ka record ho jaye to saal ka hisaab bhi bata dunga.', v);
  return fill(half ? (o.en ? '{w} cost {g} in {d} days. Half of it less is about {m} a month, {y} in a year.' : '{w} pe {d} din mein {g} gaye. Aadha kar do to mahine ke taqreeban {m}, saal ke {y}.') : (o.en ? '{w} cost {g} in {d} days, {n} times. Stop it and you keep about {m} a month. In a year that is {y}. Shall we?' : '{w} pe {d} din mein {g} gaye, {n} dafa. Chor do to mahine ke taqreeban {m} bachenge, saal ke {y}. Himmat hai?'), v);
}
/* when nothing fits and there is no AI: still a useful answer, never an error */
const miss = (st, today, opt) => { const o = opts(st, opt); return line(o, 's-miss', say.miss, { news: news(st, today, o) }); };

/* ---------- what may go into a picture for friends ---------- */
/* only the punch line, never health, a death, charity, family or how much money is left */
const SHOW = /^(p-(?!sick|loss|give|fam)\w+|none|small|mid|big|s-(joke|rude|love|bored|want|age|haha))$/, PRIVATE = /^(sick|loss|give|fam)$/;
const shareable = (said) => { const x = (said || []).find((y) => SHOW.test(y[0]) && y[1].length <= 190 && !(/^s-/.test(y[0]) && /\d/.test(y[1]))); return x ? x[1] : ''; };
/* a long name is cut between words */
const short = (n, max) => { let t = String(n).split(',')[0].trim(); while (t.length > max && t.includes(' ')) t = t.slice(0, t.lastIndexOf(' ')); return t.slice(0, max); };
const hide = (t) => String(t).replace(K.own().hide, () => K.cur().sym + (/[a-z]$/i.test(K.cur().sym) ? ' ' : '') + '\u2022\u2022\u2022\u2022');
const VERDICT = {
  chai: ['You are not a person, you are a dhaba.', 'Tum insaan nahi, dhaba ho.'], coffee: ['The cafe should put your name on the door.', 'Cafe wale tumhare naam ka board laga dein.'],
  order: ['The rider is family now.', 'Rider ab ghar ka fard hai.'], fast: ['Your kitchen has filed a missing person report.', 'Ghar ke kitchen ne gumshudgi ki report likhwa di hai.'],
  desi: ['The waiter cries when you take a day off.', 'Jis din na jao, waiter rota hai.'], sweet: ['The mithai wala calls you beta.', 'Mithai wala tumhe beta kehta hai.'],
  snack: ['The shop runs on you alone.', 'Khokha sirf tumhari wajah se chal raha hai.'], fuel: ['You do not own a car, you adopted one.', 'Gaari rakhi nahi, god li hui hai.'],
  ride: ['The captain knows your life story.', 'Captain ko tumhari poori kahani pata hai.'], car: ['You are paying the mechanic\'s school fees.', 'Mechanic ke bachon ki fees tum de rahe ho.'],
  wear: ['The cupboard has asked for a second cupboard.', 'Almari ne apne liye almari maang li hai.'], tech: ['Your gadgets have gadgets.', 'Tumhare gadgets ke bhi gadgets hain.'],
  fun: ['Life is a picnic, and I am the one paying.', 'Zindagi picnic hai, aur paise main de raha hoon.'], groom: ['The mirror is happy. I am not.', 'Aaina khush hai, main nahi.'],
  smoke: ['Even the chimney asks you to slow down.', 'Chimney bhi kehti hai, bhai bas kar.'],
  load: ['You talk, I suffer.', 'Baatein tumhari, nuqsan mera.'], home: ['At least somebody is cooking.', 'Chalo, koi to ghar pe paka raha hai.']
};
/* how many times things were bought in one month, for the report. No amounts at all. null = too little to laugh about */
function report(st, today, back, en) {
  const s = K.summary(st, today, back), by = {};
  for (const x of s.tx) { const p = (packOf(x.name) || [])[0] || ''; if (x.t !== 'out' || x.src === 'setup' || x.bill || x.name === 'Expense' || /^(Bills|Health|Family)$/.test(x.cat) || PRIVATE.test(p) || /^(bill|fees)$/.test(p)) continue; const k = K.clean(x.name); (by[k] = by[k] || { name: short(x.name, 22), n: 0, p }).n++; }
  const l = Object.values(by).sort((a, b) => b.n - a.n), t = l[0]; if (!t || t.n < 3 || worried(st)) return null;
  const more = l.slice(1, 3).filter((x) => x.n > 1).map((x) => x.n + (en ? ' times ' : ' dafa ') + x.name.toLowerCase());
  return { month: s.c.name, n: t.n, name: t.name.toLowerCase(), line: (VERDICT[t.p] || ['This is not a habit any more, it is a job.', 'Yeh aadat nahi, naukri hai.'])[en ? 0 : 1], more: more.join(', ') + (more.length ? ',' : ''), end: en ? '0 times shame.' : '0 dafa sharam.' };
}

/* is this message simple enough to be written down without the AI reading it first? */
const ODD = /\?|\b(agar|if|shayad|maybe|nahi|nai|not|didn t|wapas|return\w*|udhar|udhaar|lend|borrow\w*|qarz|advance|soch\w*|chahiye|chahta|chahti|want|need|plan\w*|k[a]?rn[iae]|krn[iae]|len[iae]y?|den[iae]y?|lun|dun|kal ke liye|mile|milay|milega|us mein|is mein|jis mein|including|total|kul|each|har ek|fi|per head|split|aadha|half|bach\w*|discount)\b/;
function simple(text, items, st) {
  const t = K.clean(text), known = (x) => { const w = K.clean(x.name).split(' '); return x.cat !== 'Other' || !!packOf(x.name) || st.tx.some((y) => same(y, x)) || w.length === 1; };
  if (ODD.test(t) || t.split(' ').length > 6 + items.length * 6) return false; return items.every((x) => x.name !== 'Expense' ? K.clean(x.name).split(' ').length <= 3 && known(x) : items.length === 1);
}
const danger = (t) => DANGER.test(K.clean(t)) || DANGER.test(plain(t));
root.Brain = { line, opts, shareable, short, hide, report, takeBack, joked, remember, recall, forgetWhat, taught, swap, mask, danger, worried, spend, talk, news, miss, tail, simple, facts, plain, packOf, notices };
if (typeof module !== 'undefined') module.exports = root.Brain;
})(typeof window !== 'undefined' ? window : globalThis);
