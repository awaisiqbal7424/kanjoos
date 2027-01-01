import { nice } from './stats.js';
/* Kanjoos accounts. Google says who the person is; each person gets one private storage box (a Durable Object) that holds
   their name, email and one copy of their Kanjoos records. No passwords and no secret keys are kept anywhere. */
export const GOOGLE = '117899371790-0v1q0tljq83cc0tr3crudkq0nck12sl9.apps.googleusercontent.com';   /* the Google client ID. It is public. The same one goes in docs/ai.js */
/* who may open the Stats page: the SHA-256 of 'owner:' + their Google email in small letters */
export const OWNER = 'fba4504179a5709b04b441f67f4cb9e748ead5b0ceffa0dc768021a5591023c3';
const MAX = 1500000, DAY = 86400000, te = new TextEncoder(), td = new TextDecoder();
const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (t) => hex(await crypto.subtle.digest('SHA-256', te.encode(t)));
const un64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export class Account {
  constructor(state) { this.s = state.storage; }
  async fetch(req) {
    const b = await req.json(), out = (o, status = 200) => new Response(JSON.stringify(o), { status }), now = Date.now(), s = this.s;
    let keys = ((await s.get('keys')) || []).filter((k) => now - k.at < 180 * DAY);
    const doc = async () => { const d = await s.get('doc'); return d ? { v: d.v, data: td.decode(d.data) } : { v: 0, data: '' }; };
    if (b.op === 'in') {
      const key = hex(crypto.getRandomValues(new Uint8Array(32)));
      await s.put('who', { name: b.name, email: b.email, at: now }); await s.put('keys', keys.concat({ h: await sha(key), at: now }).slice(-10));
      return out({ key, ...(await doc()) });
    }
    const h = await sha(b.key), k = keys.find((x) => x.h === h); if (!k) return out({ error: 'login' }, 401);
    if (now - k.at > 7 * DAY) { k.at = now; await s.put('keys', keys); }
    if (b.op === 'out') { await s.put('keys', keys.filter((x) => x !== k)); return out({ ok: true }); }
    if (b.op === 'gone') { await s.deleteAll(); return out({ ok: true }); }
    if (b.op === 'who') return out({ email: ((await s.get('who')) || {}).email || '' });
    const d = await s.get('doc'), v = d ? d.v : 0;
    if (b.op === 'pull') return b.v === v ? out({ v, same: true }) : out(await doc());
    /* another phone saved first: send its copy back, so nothing is written over */
    if (b.v !== v) return out(await doc(), 409);
    const data = te.encode(b.data); if (data.length > MAX) return out({ error: 'too long' }, 413);
    await s.put('doc', { v: v + 1, at: now, data }); return out({ v: v + 1 });
  }
}

let certs = null, got = 0;
async function key(kid) {
  const find = () => certs && certs.find((k) => k.kid === kid), old = Date.now() - got;
  if (!certs || old > 3600000 || (!find() && old > 60000)) { const r = await fetch('https://www.googleapis.com/oauth2/v3/certs'); if (!r.ok) throw new Error('certs'); certs = (await r.json()).keys; got = Date.now(); }
  return find();
}
/* returns the person, or null when the Google login is not genuine, not for Kanjoos, or old */
export async function person(jwt, nonce, id) {
  let head, p, sig; const x = String(jwt || '').split('.'); if (x.length !== 3 || !id || !nonce) return null;
  try { head = JSON.parse(td.decode(un64(x[0]))); p = JSON.parse(td.decode(un64(x[1]))); sig = un64(x[2]); } catch (e) { return null; }
  if (!head || !p || head.alg !== 'RS256') return null; const jwk = await key(head.kid); if (!jwk) return null;
  const k = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, sig, te.encode(x[0] + '.' + x[1])))) return null;
  const now = Date.now() / 1000;
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(p.iss) || p.aud !== id || !p.sub || p.nonce !== nonce || !(p.exp > now - 60) || !(p.iat > now - 900)) return null;
  return { sub: String(p.sub), name: String(p.given_name || p.name || '').slice(0, 40), email: p.email_verified === true ? String(p.email || '').slice(0, 120) : '' };
}

const OPS = ['in', 'pull', 'push', 'out', 'gone', 'ping', 'forget', 'stats', 'teach', 'report', 'cfg', 'lessons', 'lessondone'];
/* true when com.kanjoosai.app is registered in Google Cloud, with the fingerprints of both keys. Then the app shows Android's own account window */
const APP_LOGIN = false;
const WHY = { offensive: 'Offensive', harmful: 'Harmful', wrong: 'Wrong', other: 'Other' };
/* numbers, links and addresses are taken out here too, whatever the app sent */
const bare = (t, n) => String(t || '').normalize('NFC').replace(/\S+@\S+|(https?:\/\/|www\.)\S+/gi, '').replace(/[\d\u0660-\u0669\u06f0-\u06f9][\d\u0660-\u0669\u06f0-\u06f9.,-]*/g, '#').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 120);
const owner = async (email, env) => { const o = env.OWNER_ID || OWNER; return !!o && !!email && (await sha('owner:' + email.toLowerCase())) === o; };
export async function account(req, env, send, op) {
  if (!OPS.includes(op) || !env.ACCOUNT) return send({ error: 'not found' }, 404);
  let b; try { const raw = await req.text(); if (raw.length > MAX * 1.6) return send({ error: 'too long' }, 413); b = JSON.parse(raw); } catch (e) { return send({ error: 'bad request' }, 400); }
  if (!b || typeof b !== 'object') return send({ error: 'bad request' }, 400);
  try {
    const ask = async (ns, name, m) => { const r = await ns.get(ns.idFromName(name)).fetch('https://account/', { method: 'POST', body: JSON.stringify(m) }); return [r.status, await r.json()]; };
    if (op === 'cfg') return send({ google: APP_LOGIN });
    if (op === 'teach') { const text = bare(b.text); if (!env.STATS) return send({ error: 'not found' }, 404); if (text.length < 2) return send({ error: 'bad request' }, 400); return send((await ask(env.STATS, 'all', { op, text, means: bare(b.means), lang: b.lang === 'en' ? 'en' : 'ur' }))[1]); }
    /* a reply of the AI that someone reported. Same rules: no ID, no numbers, only the owner reads it */
    if (op === 'report') { const text = bare(b.text, 400); if (!env.STATS) return send({ error: 'not found' }, 404); if (text.length < 2) return send({ error: 'bad request' }, 400); return send((await ask(env.STATS, 'all', { op: 'teach', text: 'Reported, ' + (WHY[b.why] || WHY.other) + ': ' + text, means: '', lang: b.lang === 'en' ? 'en' : 'ur' }))[1]); }
    if (['ping', 'forget', 'stats', 'lessons', 'lessondone'].includes(op)) {
      if (!env.STATS) return send({ error: 'not found' }, 404);
      const dev = /^[0-9a-f]{32}$/.test(b.id || '') ? 'd' + b.id : '', t = /^([0-9a-f]{64})\.([0-9a-f]{64})$/.exec(b.token || ''); let who = null;
      if (b.token) { const r = t ? await ask(env.ACCOUNT, t[1], { op: 'who', key: t[2] }) : [401]; if (r[0] !== 200) return send({ error: 'login' }, 401); who = r[1]; }
      if (op === 'stats' || op === 'lessons' || op === 'lessondone') return who && (await owner(who.email, env)) ? send((await ask(env.STATS, 'all', { op, k: String(b.k || '') }))[1]) : send({ error: 'not allowed' }, 403);
      if (!dev && !who) return send({ error: 'bad request' }, 400); const acc = who ? 'a' + t[1] : '';
      if (op === 'forget') return send((await ask(env.STATS, 'all', { op, ids: [dev, acc].filter(Boolean) }))[1]);
      return send((await ask(env.STATS, 'all', { op, id: acc || dev, was: acc && dev ? dev : '', name: nice(b.name), login: !!who, wrote: Math.min(500, Math.max(0, Math.round(Number(b.wrote)) || 0)) }))[1]);
    }
    let box, msg;
    if (op === 'in') {
      const who = await person(b.google, b.nonce, env.GOOGLE_ID || GOOGLE); if (!who) return send({ error: 'login' }, 401);
      box = await sha('kanjoos:' + who.sub); msg = { op, name: who.name, email: who.email };
    } else {
      const t = /^([0-9a-f]{64})\.([0-9a-f]{64})$/.exec(b.token || ''); if (!t) return send({ error: 'login' }, 401);
      if (op === 'push' && (typeof b.data !== 'string' || !b.data)) return send({ error: 'bad request' }, 400);
      box = t[1]; msg = { op, key: t[2], v: Number(b.v) || 0, data: op === 'push' ? b.data : undefined };
    }
    const r = await env.ACCOUNT.get(env.ACCOUNT.idFromName(box)).fetch('https://account/', { method: 'POST', body: JSON.stringify(msg) }), j = await r.json();
    if (op === 'gone' && r.status === 200 && env.STATS) await ask(env.STATS, 'all', { op: 'forget', ids: ['a' + box] });
    return send(op === 'in' ? { owner: await owner(msg.email, env), token: box + '.' + j.key, name: msg.name, email: msg.email, v: j.v, data: j.data } : j, r.status);
  } catch (e) { return send({ error: 'busy' }, 503); }
}
