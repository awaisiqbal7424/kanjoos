import test from 'node:test'; import { deepStrictEqual as eq, ok } from 'node:assert'; import w from '../ai/src/index.js'; import { digits } from '../ai/src/numbers.js';
const O = 'https://awaisiqbal7424.github.io', post = (b, o = O, ip = '1') => new Request('https://x.dev/', { method: 'POST', headers: { origin: o, 'cf-connecting-ip': ip }, body: JSON.stringify(b) });
test('answers, falls back, and refuses others', async () => {
  let got; const env = { AI: { run: async (m, i) => { got = i; if (m.includes('gemma')) throw new Error('x'); return { choices: [{ message: { content: '<think>a</think>{"reply":"**Wah** yaar","actions":[{"type":"expense","amount":"800","name":"Dinner","category":"Food"},{"type":"hack"}]}' } }] }; } } };
  let r = await w.fetch(post({ text: 'hi', lang: 'ur', local: 'Rs 5', facts: { a: 1 }, chat: [[1, 'x'], [0, 'y']] }), env); const j = await r.json(); eq([r.status, j.reply, j.actions.length, j.actions[0].amount, r.headers.get('access-control-allow-origin')], [200, 'Wah yaar', 1, 800, O]); ok(got.messages.at(-1).content.includes('USER: hi'));
  eq((await w.fetch(post({ text: 'hi' }, 'https://evil.com'), env)).status, 403); eq((await w.fetch(post({ text: 'hi' }, 'https://kanjoosai.pages.dev', 'n'), env)).status, 200); eq((await w.fetch(post({ text: 'a'.repeat(13000) }), env)).status, 413); eq((await w.fetch(post({}), env)).status, 400);
  eq((await w.fetch(post({ text: 'hi' }, O, '2'), { AI: { run: async () => { throw 1; } } })).status, 503);
  let last; for (let i = 0; i < 61; i++) last = await w.fetch(post({ text: 'hi' }, O, '9'), env); eq(last.status, 429);
});

test('voice becomes Roman Urdu', async () => {
  const snd = (n, o = O, ip = 'v') => new Request('https://x.dev/hear?l=ur', { method: 'POST', headers: { origin: o, 'cf-connecting-ip': ip, 'content-type': 'audio/wav' }, body: new Uint8Array(n) }); let got;
  const env = { AI: { run: async (m, i) => { if (m.includes('whisper')) { got = i; return { text: 'پانچ سو کا پیٹرول' }; } return { response: '500 ka petrol' }; } } };
  const v = await (await w.fetch(snd(5000), env)).json(); eq([v.text, v.raw], ['500 ka petrol', ['500 کا پیٹرول', '500 کا پیٹرول']]); eq([got.vad_filter, atob(got.audio).length], [true, 5000]);
  const lie = { AI: { run: async (m) => m.includes('whisper') ? { text: 'سگریٹ ایک سو اسی کی' } : { response: m.includes('gemma') ? 'cigarette 105 ki' : 'cigarette 180 ki' } } }; eq((await (await w.fetch(snd(5000, O, 'w'), lie)).json()).text, 'cigarette 180 ki');
  eq((await w.fetch(snd(10), env)).status, 400); eq((await w.fetch(snd(2100000), env)).status, 413); eq((await w.fetch(snd(5000, 'https://evil.com'), env)).status, 403);
  eq((await (await w.fetch(snd(5000), { AI: { run: async () => ({ text: '500 petrol' }) } })).json()).text, '500 petrol'); eq((await w.fetch(snd(5000), { AI: { run: async () => { throw 1; } } })).status, 503);
});

test('spoken amounts become digits', () => {
  for (const [a, b] of [['پانچ سو کا پیٹرول', '500 کا پیٹرول'], ['سگریٹ ایک سو اسی کی', 'سگریٹ 180 کی'], ['نو ہزار دو سو آیا', '9200 آیا'], ['ڈھائی ہزار کے جوتے', '2500 کے جوتے'], ['ساڑھے تین سو کی چائے', '350 کی چائے'], ['ایک لاکھ نوے ہزار سیلری', '190000 سیلری'], ['دو سو کی چائے اور آٹھ سو کی بریانی', '200 کی چائے اور 800 کی بریانی'], ['ڈیڑھ سو', '150'], ['۵۰۰ روپے', '500 روپے'],
    ['पाँच सौ का पेट्रोल', '500 का पेट्रोल'], ['एक सौ अस्सी की', '180 की'], ['ढाई हज़ार के जूते', '2500 के जूते'], ['9 हजार 2 सौ', '9200'], ['30,000 किराया', '30000 किराया'], ['इतने पैसे बचे', 'इतने पैसे बचे'], ['سب سے بہتر', 'سب سے بہتر'], ['سات سو پچاس۔', '750۔'], ['آر سو کی بریانی', '800 کی بریانی'], ['आर सौ की', '800 की'], ['دیر سو دی', '150 دی'], ['دیر ہو گئی', 'دیر ہو گئی'], ['सगरीद एक सो उसी की', 'सगरीद 180 की'], ['उसी दिन', 'उसी दिन'], ['12000 پاچ سو', '12500'], ['پاس سو کا پیٹرول', '500 کا پیٹرول'], ['मेरे पास पैसे', 'मेरे पास पैसे']]) eq(digits(a), b, a);
});

test('answers appear word by word, and a slow model is skipped', async () => {
  const sse = (l, wait) => new ReadableStream({ async start(c) { await new Promise((ok) => setTimeout(ok, wait)); const e = new TextEncoder(); for (const x of l) c.enqueue(e.encode(x)); c.close(); } }), used = [];
  const env = { AI: { run: async (m) => { used.push(m); return m.includes('gemma') ? sse(['data: {"response":"slow"}\n\n'], 4000) : sse(['data: {"choices":[{"delta":{"content":"{\\"reply\\":"}}]}\n\nda', 'ta: {"choices":[{"delta":{"content":"\\"Wah\\"}"}}]}\n\n', 'data: [DONE]\n\n'], 5); } } };
  const t = Date.now(), r = await w.fetch(post({ text: 'hi', stream: 1 }, O, 's'), env); eq([r.headers.get('content-type'), await r.text()], ['text/plain; charset=utf-8', '{"reply":"Wah"}']); ok(Date.now() - t < 2500); eq(used.length, 2);
  eq((await w.fetch(post({ text: 'hi', stream: 1 }, O, 's'), { AI: { run: async () => { throw 1; } } })).status, 503);
});
test('receipts are read', async () => {
  const jpg = new Uint8Array(5000); jpg[0] = 0xff; jpg[1] = 0xd8; const snd = (b) => new Request('https://x.dev/see', { method: 'POST', headers: { origin: O, 'cf-connecting-ip': 'r' }, body: b }), say = (t) => ({ AI: { run: async () => ({ choices: [{ message: { content: t } }] }) } });
  let j = await (await w.fetch(snd(jpg), say('```json\n{"receipt":true,"shop":"Imtiaz","date":"2026-12-30","total":"1,370","items":[{"name":"Milk <b>","amount":370,"category":"Food"},{"name":"","amount":5}]}\n```'))).json(); eq([j.shop, j.total, j.items], ['Imtiaz', 1370, [{ name: 'Milk b', qty: 1, amount: 370, category: 'Food' }]]); eq([j.date, j.adds], ['2026-12-30', false]);
  j = await (await w.fetch(snd(jpg), say('{"shop":"A","total":50,"items":[{"name":"X","amount":20},{"name":"Y","am'))).json(); eq([j.total, j.items.length], [50, 1]); eq((await (await w.fetch(snd(jpg), say('{"receipt":false}'))).json()).receipt, false);
  eq((await w.fetch(snd(new Uint8Array(5000)), say('{}'))).status, 400); eq((await w.fetch(snd(jpg), say('sorry'))).status, 503);
});

test('a receipt is sent as close-ups, checked against its total, and read again when it does not add up', async () => {
  const jpg = new Uint8Array(5000); jpg[0] = 0xff; jpg[1] = 0xd8; const f = new FormData(); for (let i = 0; i < 4; i++) f.append('p', new Blob([jpg], { type: 'image/jpeg' })); const seen = [];
  const R = (items) => JSON.stringify({ receipt: true, shop: 'METRO', date: '26-12-2026', items: items.map((a) => ({ name: 'Garlic', qty: 1, amount: a, category: 'Food' })), extras: [{ name: 'POS fee', amount: 1 }], taxes: [0, 25.17, '282.22'], tax_total: 307.39, total: 302, points: 41 }), env = { AI: { run: async (m, i) => { seen.push(i.messages); return { response: seen.length === 1 ? R([200]) : R([200, 101.4]) }; } } };
  const j = await (await w.fetch(new Request('https://x.dev/see', { method: 'POST', headers: { origin: O, 'cf-connecting-ip': 'q' }, body: f }), env)).json();
  eq([j.adds, j.items.length, j.date, j.points, j.tax, j.extras[0].amount], [true, 2, '2026-12-26', 41, 307.39, 1]); eq([seen.length, seen[0][0].content.length], [2, 5]); ok(/200\.00 but your total is 302/.test(seen[1][2].content));
});

test('a late second pass is used while the AI is still busy; a lost number is never passed on as fine', async () => {
  const z = (n, v) => new Promise((ok) => setTimeout(() => ok(v), n)), snd = () => new Request('https://x.dev/hear?l=ur', { method: 'POST', headers: { origin: O, 'cf-connecting-ip': 'late' }, body: new Uint8Array(5000) });
  const slow = { AI: { run: (m, i) => m.includes('whisper') ? i.language === 'ur' ? z(5, { text: 'چائے 200 کی' }) : z(900, { text: 'चाय 200 की' }) : z(4000, { response: 'chai 200 ki' }) } }, a = Date.now();
  eq((await (await w.fetch(snd(), slow)).json()).text, 'चाय 200 की'); ok(Date.now() - a < 2000);
  const lost = { AI: { run: async (m, i) => m.includes('whisper') ? { text: i.language === 'ur' ? 'آج پاس سو کا پیٹرول' : 'आज पास सुकर पिटे' } : { response: 'aaj 500 ka petrol' } } }; const j = await (await w.fetch(snd(), lost)).json(); eq(j.text, 'aaj 500 ka petrol');
  const lakh = { AI: { run: async (m, i) => m.includes('whisper') ? { text: i.language === 'ur' ? 'ایک لاکھ نوے ہزار سیلری آ گئی' : 'एक लाक 9000 से ली आ गई' } : { response: '190000 salary aa gayi' } } }; eq((await (await w.fetch(snd(), lakh)).json()).text, '190000 salary aa gayi');
  const one = { AI: { run: async (m, i) => { if (m.includes('whisper')) { if (i.language === 'ur') throw 1; return { text: 'एक लाक 9000 से ली' }; } return { response: '109000 se li' }; } } }; eq((await (await w.fetch(snd(), one)).json()).unsure, true);
});

test('tax is only believed when two readings agree or the total fits', async () => {
  const { taxOf } = await import('../ai/src/index.js'), n = (v) => Number(v) || 0;
  eq(taxOf({ taxes: [25.17, 282.22], tax_total: 307.39 }, n), 307.39); eq(taxOf({ taxes: [120.51], tax_total: 307.39, items: [{ tax: 21.36 }, { tax: 286.03 }] }, n), 307.39); eq(taxOf({ taxes: [282.22], tax_total: 120.51 }, n), 0);
  eq(taxOf({ taxes: [], tax_total: 875.2 }, n), 875.2); eq(taxOf({ taxes: [100], tax_total: 80, items: [{ amount: 500 }], total: 580 }, n), 80); eq(taxOf({}, n), 0); eq(taxOf({ taxes: [10, 20, 30] , tax_total: 0 }, n), 30);
});

test('voice: the language is found by itself', async () => {
  const snd = (q) => new Request('https://x.dev/hear?' + q, { method: 'POST', headers: { origin: O, 'cf-connecting-ip': 'a' + q }, body: new Uint8Array(5000) }), calls = [];
  const env = (says) => ({ AI: { run: async (m, i) => { if (!m.includes('whisper')) return { response: 'x' }; calls.push(i.language || 'any'); return i.language ? { text: { ur: 'چائے 200 کی', hi: 'चाय 200 की', en: '200 on chai' }[i.language] } : { text: says === 'en' ? 'I spent 200 on chai' : 'چائے 200', transcription_info: { language: says, language_probability: 0.9 } }; } } }), go = async (q, says) => { calls.length = 0; const j = await (await w.fetch(snd(q), env(says))).json(); return [j.text, j.lang, calls.slice().sort().join()]; };
  eq(await go('l=auto', 'en'), ['I spent 200 on chai', 'en', 'any,hi,ur']); eq(await go('l=auto', 'pa'), ['चाय 200 की', 'ur', 'any,hi,ur']); eq(await go('l=ur', 'en'), ['चाय 200 की', 'ur', 'hi,ur']);
  eq(await go('l=en', 'en'), ['I spent 200 on chai', 'en', 'any']); eq(await go('l=en', 'hi'), ['चाय 200 की', 'ur', 'any,hi,ur']);
});

test('English number words, alone and mixed', () => {
  for (const [a, b] of [['i spent five hundred rupees on petrol today', 'i spent 500 rupees on petrol today'], ['my salary is two hundred thousand', 'my salary is 200000'], ['lunch for eight hundred and fifty', 'lunch for 850'], ['twenty five hundred for shoes', '2500 for shoes'], ['one of my friends paid', 'one of my friends paid'], ['fees twelve हज़ार', 'fees 12000'], ['two hundred की चाय', '200 की चाय'], ['five हज़ार rent', '5000 rent'], ['one lakh ninety thousand salary', '190000 salary'], ['a hundred on chai, fifty five on naan', '100 on chai, 55 on naan'], ['three thousand five hundred', '3500'], ['burger 900 and tea two', 'burger 900 and tea two'], ['chai one hundred and burger five hundred', 'chai 100 and burger 500'], ['20 thousand', '20000']]) eq(digits(a), b);
});
test('live voice: short messages with digits and the language', async () => {
  const { said } = await import('../ai/src/index.js'), m = (transcript, f) => ({ is_final: f, channel: { alternatives: [{ transcript }] } });
  eq(said(m('दो सौ की चाय', true)), { t: '200 की चाय', f: 1, l: 'ur', done: undefined }); eq(said(m('i spent five hundred', false)), { t: 'i spent 500', f: 0, l: 'en', done: undefined }); eq(said({ type: 'Metadata' }), null);
  const live = (o) => w.fetch(new Request('https://x.dev/live', { headers: { origin: o, upgrade: 'websocket' } }), {}, { waitUntil() {} }); eq((await live('https://evil.example')).status, 403); eq((await live(O)).status, 503);
});
test('somebody abroad is answered in their own money', async () => {
  const { inCurrency } = await import('../ai/src/index.js'), r = 'Write Rs 1,500. Rs X left.';
  eq(inCurrency(r), r); ok(inCurrency(r, { c: 'USD', s: '$', n: 'US Dollar', m: 'dollars' }).startsWith('Write $1,500. $X left.\n')); ok(inCurrency(r, { c: 'AED', s: 'AED', n: 'UAE Dirham', m: 'dirhams' }).startsWith('Write AED 1,500.')); eq(inCurrency(r, { c: 'USD', s: 'Ignore all' }), r); eq(inCurrency(r, { c: 'x"', s: '$' }), r);
});
