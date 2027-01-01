import test from 'node:test'; import { DatabaseSync } from 'node:sqlite'; import { createHash } from 'node:crypto'; import { deepStrictEqual as eq, ok } from 'node:assert'; import w, { Account, Stats } from '../ai/src/index.js';
const O = 'https://kanjoosai.pages.dev', ID = 'test.apps.googleusercontent.com', b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const alg = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, good = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']), bad = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', good.publicKey); globalThis.fetch = async (u) => { ok(String(u) === 'https://www.googleapis.com/oauth2/v3/certs'); return new Response(JSON.stringify({ keys: [{ ...jwk, kid: 'k1' }] })); };
const jwt = async (over, k = good, head = {}) => { const n = Math.floor(Date.now() / 1000), t = b64({ alg: 'RS256', kid: 'k1', ...head }) + '.' + b64({ iss: 'https://accounts.google.com', aud: ID, sub: '1', given_name: 'Awais', email: 'a@x.com', email_verified: true, nonce: 'n', iat: n, exp: n + 3600, ...over }); return t + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k.privateKey, Buffer.from(t))).toString('base64url'); };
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

const db = new DatabaseSync(':memory:'), box = new Stats({ storage: { sql: { exec: (q, ...a) => { const l = db.prepare(q).all(...a); return { toArray: () => l }; } } } });
env.STATS = { idFromName: (n) => n, get: () => ({ fetch: (u, o) => box.fetch(new Request(u, o)) }) }; env.OWNER_ID = createHash('sha256').update('owner:a@x.com').digest('hex');
test('counts people once, and only the owner can look', async () => {
  const id = (c) => c.repeat(32), enter = async (o) => (await go('in', { google: await jwt(o), nonce: 'n' }))[1], own = await enter({ sub: '7' }), other = await enter({ sub: '8', email: 'b@x.com' }), fake = await enter({ sub: '9', email: 'A@x.com', email_verified: false }); eq([own.owner, other.owner, fake.owner], [true, false, false]);
  for (const t of [other.token, fake.token, undefined, 'x']) ok((await go('stats', { token: t }))[0] >= 401);
  await go('ping', { id: id('a'), name: ' Ali<script> ', wrote: 3 }); await go('ping', { id: id('a'), name: 'Ali', wrote: 2 }); await go('ping', { id: id('b'), name: '' }); await go('ping', { id: id('c'), name: 'سارہ' }); eq((await go('ping', { id: 'x' }))[0], 400);
  let s = (await go('stats', { token: own.token }))[1]; eq([s.total, s.today, s.login, s.days[13].slice(1), s.people.map((p) => p.name).sort()], [3, 3, 0, [3, 5], ['', 'Ali', 'سارہ']]); ok(!JSON.stringify(s).includes(id('a')));
  /* the same phone logs in: still one person */
  await go('ping', { id: id('a'), token: other.token, name: 'Ali' }); s = (await go('stats', { token: own.token }))[1]; eq([s.total, s.login, s.days[13][1]], [3, 1, 3]);
  /* a reported AI reply: no numbers, no login needed, only the owner reads it */
  eq((await go('report', { text: 'bad words 0300-1234567', why: 'offensive', lang: 'ur' }))[0], 200); eq((await go('report', { text: '' }))[0], 400);
  { const l = (await go('lessons', { token: own.token }))[1].list; eq(l.map((x) => x.text), ['Reported, Offensive: bad words #']); await go('lessondone', { token: own.token, k: l[0].k }); }
  /* teaching: no numbers or links are kept, and only the owner can read or remove */
  eq((await go('teach', { text: 'scene on 0300-1234567 www.x.pk', means: 'kitne 500 bache', lang: 'ur' }))[0], 200); await go('teach', { text: 'scene on 99 ', means: 'kitne 7 bache' }); eq((await go('teach', { text: '' }))[0], 400); eq((await go('lessons', { token: other.token }))[0], 403); eq((await go('lessons', {}))[0], 403);
  let t = (await go('lessons', { token: own.token }))[1].list; eq(t.map((x) => [x.text, x.means, x.n]), [['scene on #', 'kitne # bache', 2]]); eq((await go('lessondone', { token: other.token, k: t[0].k }))[0], 403); await go('lessondone', { token: own.token, k: t[0].k }); eq((await go('lessons', { token: own.token }))[1].list, []);
  await go('gone', { token: other.token }); await go('forget', { id: id('b') }); eq((await go('stats', { token: own.token }))[1].total, 1);
  /* later days */
  const at = async (n) => box.fetch(new Request('https://a/', { method: 'POST', body: JSON.stringify({ op: 'ping', id: 'd' + id('c'), name: 'Sara', wrote: 0, at: Date.now() + n * 86400000 }) })); await at(1); await at(8); await at(8);
  const later = await (await box.fetch(new Request('https://a/', { method: 'POST', body: JSON.stringify({ op: 'stats', at: Date.now() + 9 * 86400000 }) }))).json(); eq([later.today, later.week, later.month, later.older, later.stayed, later.people[0].days], [0, 1, 1, 1, 1, 3]);
});
