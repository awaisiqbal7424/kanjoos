import test from 'node:test'; import { deepStrictEqual as eq, ok } from 'node:assert'; import w, { Account } from '../ai/src/index.js';
const O = 'https://kanjoosai.pages.dev', ID = 'test.apps.googleusercontent.com', b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const alg = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, good = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']), bad = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', good.publicKey); globalThis.fetch = async (u) => { ok(String(u) === 'https://www.googleapis.com/oauth2/v3/certs'); return new Response(JSON.stringify({ keys: [{ ...jwk, kid: 'k1' }] })); };
const jwt = async (over, k = good, head = {}) => { const n = Math.floor(Date.now() / 1000), t = b64({ alg: 'RS256', kid: 'k1', ...head }) + '.' + b64({ iss: 'https://accounts.google.com', aud: ID, sub: '1', given_name: 'Awais', email: 'a@x.com', nonce: 'n', iat: n, exp: n + 3600, ...over }); return t + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k.privateKey, Buffer.from(t))).toString('base64url'); };
const boxes = new Map(), env = { GOOGLE_ID: ID, ACCOUNT: { idFromName: (n) => n, get: (n) => { if (!boxes.has(n)) { const m = new Map(); boxes.set(n, new Account({ storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => void m.set(k, structuredClone(v)), deleteAll: async () => m.clear() } })); } return { fetch: (u, o) => boxes.get(n).fetch(new Request(u, o)) }; } } };
let ip = 0; const go = async (op, b, o = O) => { const r = await w.fetch(new Request('https://x.dev/me/' + op, { method: 'POST', headers: { origin: o, 'cf-connecting-ip': String(++ip) }, body: JSON.stringify(b) }), env); return [r.status, await r.json()]; };
test('only a real Google login for Kanjoos gets in', async () => {
  const n = Math.floor(Date.now() / 1000), tries = [await jwt({}, bad), await jwt({ aud: 'other' }), await jwt({ iss: 'https://evil.com' }), await jwt({ exp: n - 100 }), await jwt({ iat: n - 5000 }), await jwt({ nonce: 'x' }), await jwt({}, good, { alg: 'none' }), await jwt({}, good, { kid: 'zz' }), 'a.b.c', '', null];
  for (const t of tries) eq((await go('in', { google: t, nonce: 'n' }))[0], 401);
  eq((await go('in', { google: await jwt({}), nonce: 'n' }, 'https://evil.com'))[0], 403); eq((await go('steal', {}))[0], 404);
  eq((await w.fetch(new Request('https://x.dev/me/in', { method: 'POST', headers: { origin: O, 'cf-connecting-ip': 'q' }, body: JSON.stringify({ google: await jwt({ aud: '' }), nonce: 'n' }) }), { ...env, GOOGLE_ID: '' })).status, 401);
});
test('records are saved, kept apart, and deleted', async () => {
  const enter = async (sub) => (await go('in', { google: await jwt({ sub }), nonce: 'n' }))[1], a = await enter('1'); eq([a.name, a.email, a.v, a.data], ['Awais', 'a@x.com', 0, '']);
  eq(await go('push', { token: a.token, v: 0, data: 'سب 1' }), [200, { v: 1 }]); const phone2 = await enter('1'); eq([phone2.v, phone2.data], [1, 'سب 1']); eq((await go('pull', { token: a.token, v: 1 }))[1], { v: 1, same: true });
  eq((await go('push', { token: phone2.token, v: 1, data: 'two' }))[0], 200); eq(await go('push', { token: a.token, v: 1, data: 'old' }), [409, { v: 2, data: 'two' }]);
  const b = await enter('2'); eq(b.data, ''); eq((await go('pull', { token: a.token.split('.')[0] + '.' + b.token.split('.')[1], v: 0 }))[0], 401); eq((await go('pull', { token: 'x', v: 0 }))[0], 401);
  eq((await go('push', { token: a.token, v: 2, data: 'x'.repeat(1600000) }))[0], 413);
  eq((await go('out', { token: a.token }))[0], 200); eq((await go('pull', { token: a.token, v: 0 }))[0], 401); eq((await go('pull', { token: phone2.token, v: 0 }))[1].data, 'two');
  eq((await go('gone', { token: phone2.token }))[0], 200); eq((await go('pull', { token: phone2.token, v: 0 }))[0], 401); eq((await enter('1')).data, '');
});
