import test from 'node:test'; import { deepStrictEqual as eq, ok } from 'node:assert'; import w from '../ai/src/index.js'; import { digits } from '../ai/src/numbers.js';
const O = 'https://awaisiqbal7424.github.io', post = (b, o = O, ip = '1') => new Request('https://x.dev/', { method: 'POST', headers: { origin: o, 'cf-connecting-ip': ip }, body: JSON.stringify(b) });
test('answers, falls back, and refuses others', async () => {
  let got; const env = { AI: { run: async (m, i) => { got = i; if (m.includes('gemma')) throw new Error('x'); return { choices: [{ message: { content: '<think>a</think>{"reply":"**Wah** yaar","actions":[{"type":"expense","amount":"800","name":"Dinner","category":"Food"},{"type":"hack"}]}' } }] }; } } };
  let r = await w.fetch(post({ text: 'hi', lang: 'ur', local: 'Rs 5', facts: { a: 1 }, chat: [[1, 'x'], [0, 'y']] }), env); const j = await r.json(); eq([r.status, j.reply, j.actions.length, j.actions[0].amount, r.headers.get('access-control-allow-origin')], [200, 'Wah yaar', 1, 800, O]); ok(got.messages.at(-1).content.includes('USER: hi'));
  eq((await w.fetch(post({ text: 'hi' }, 'https://evil.com'), env)).status, 403); eq((await w.fetch(post({ text: 'hi' }, 'https://kanjoosai.pages.dev', 'n'), env)).status, 200); eq((await w.fetch(post({ text: 'a'.repeat(13000) }), env)).status, 413); eq((await w.fetch(post({}), env)).status, 400);
  eq((await w.fetch(post({ text: 'hi' }, O, '2'), { AI: { run: async () => { throw 1; } } })).status, 503);
  let last; for (let i = 0; i < 21; i++) last = await w.fetch(post({ text: 'hi' }, O, '9'), env); eq(last.status, 429);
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
    ['पाँच सौ का पेट्रोल', '500 का पेट्रोल'], ['एक सौ अस्सी की', '180 की'], ['ढाई हज़ार के जूते', '2500 के जूते'], ['9 हजार 2 सौ', '9200'], ['30,000 किराया', '30000 किराया'], ['इतने पैसे बचे', 'इतने पैसे बचे'], ['سب سے بہتر', 'سب سے بہتر'], ['سات سو پچاس۔', '750۔'], ['آر سو کی بریانی', '800 کی بریانی'], ['आर सौ की', '800 की'], ['دیر سو دی', '150 دی'], ['دیر ہو گئی', 'دیر ہو گئی'], ['सगरीद एक सो उसी की', 'सगरीद 180 की'], ['उसी दिन', 'उसी दिन']]) eq(digits(a), b, a);
});
