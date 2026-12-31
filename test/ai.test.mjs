import test from 'node:test'; import { deepStrictEqual as eq, ok } from 'node:assert'; import w from '../ai/src/index.js';
const O = 'https://awaisiqbal7424.github.io', post = (b, o = O, ip = '1') => new Request('https://x.dev/', { method: 'POST', headers: { origin: o, 'cf-connecting-ip': ip }, body: JSON.stringify(b) });
test('answers, falls back, and refuses others', async () => {
  let got; const env = { AI: { run: async (m, i) => { got = i; if (m.includes('gemma')) throw new Error('x'); return { choices: [{ message: { content: '<think>a</think>{"reply":"**Wah** yaar","actions":[{"type":"expense","amount":"800","name":"Dinner","category":"Food"},{"type":"hack"}]}' } }] }; } } };
  let r = await w.fetch(post({ text: 'hi', lang: 'ur', local: 'Rs 5', facts: { a: 1 }, chat: [[1, 'x'], [0, 'y']] }), env); const j = await r.json(); eq([r.status, j.reply, j.actions.length, j.actions[0].amount, r.headers.get('access-control-allow-origin')], [200, 'Wah yaar', 1, 800, O]); ok(got.messages.at(-1).content.includes('USER: hi'));
  eq((await w.fetch(post({ text: 'hi' }, 'https://evil.com'), env)).status, 403); eq((await w.fetch(post({ text: 'a'.repeat(13000) }), env)).status, 413); eq((await w.fetch(post({}), env)).status, 400);
  eq((await w.fetch(post({ text: 'hi' }, O, '2'), { AI: { run: async () => { throw 1; } } })).status, 503);
  let last; for (let i = 0; i < 13; i++) last = await w.fetch(post({ text: 'hi' }, O, '9'), env); eq(last.status, 429);
});
