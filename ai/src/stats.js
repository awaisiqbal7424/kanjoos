/* Counts the people who use Kanjoos. One row per person: a random ID, the name they chose, and the days they opened the app.
   Never what they spend. Only the owner can read it. */
const DAY = 86400000, pk = (t) => new Date(t + 5 * 3600000).toISOString().slice(0, 10), ago = (d, n) => new Date(Date.parse(d) - n * DAY).toISOString().slice(0, 10);
export const nice = (n) => ((String(n || '').normalize('NFC').match(/[\p{L}\p{M}' .-]+/u) || [''])[0]).trim().slice(0, 20);

export class Stats {
  constructor(state) {
    this.q = (s, ...a) => state.storage.sql.exec(s, ...a).toArray();
    this.q('CREATE TABLE IF NOT EXISTS people (id TEXT PRIMARY KEY, name TEXT, login INTEGER, first TEXT, last TEXT, days INTEGER)'); this.q('CREATE TABLE IF NOT EXISTS daily (d TEXT PRIMARY KEY, active INTEGER, wrote INTEGER)'); this.q('CREATE TABLE IF NOT EXISTS voice (d TEXT PRIMARY KEY, sec INTEGER)'); this.q('CREATE TABLE IF NOT EXISTS taught (k TEXT PRIMARY KEY, text TEXT, means TEXT, lang TEXT, n INTEGER, d TEXT)');
  }
  async fetch(req) {
    const b = await req.json(), d = pk(b.at || Date.now()), q = this.q, row = (id) => q('SELECT * FROM people WHERE id = ?', id)[0], out = (o) => new Response(JSON.stringify(o));
    /* seconds of live voice used today by everyone together. The free allowance starts again at midnight UTC */
    if (b.op === 'voice') { const u = new Date().toISOString().slice(0, 10), s = Math.min(60, Math.max(0, Math.round(Number(b.sec)) || 0)); if (s) { q('DELETE FROM voice WHERE d < ?', u); q('INSERT INTO voice VALUES (?, ?) ON CONFLICT(d) DO UPDATE SET sec = sec + excluded.sec', u, s); } return out({ used: (q('SELECT sec FROM voice WHERE d = ?', u)[0] || { sec: 0 }).sec }); }
    /* what people chose to teach. No ID, no name, no numbers. Limited, so nobody can fill it up */
    if (b.op === 'teach') { if (b.means) q('DELETE FROM taught WHERE k = ?', (b.text + '|').toLowerCase()); const k = (b.text + '|' + b.means).toLowerCase(), had = q('SELECT n FROM taught WHERE k = ?', k)[0]; if (!had && (q('SELECT COUNT(*) AS n FROM taught')[0].n >= 1000 || q('SELECT COUNT(*) AS n FROM taught WHERE d = ?', d)[0].n >= 200)) return out({ ok: true }); q('INSERT INTO taught VALUES (?, ?, ?, ?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1', k, b.text, b.means, b.lang, d); return out({ ok: true }); }
    if (b.op === 'lessons') return out({ list: q('SELECT k, text, means, lang, n, d FROM taught ORDER BY n DESC, d DESC LIMIT 300') });
    if (b.op === 'lessondone') { q('DELETE FROM taught WHERE k = ?', String(b.k || '')); return out({ ok: true }); }
    if (b.op === 'forget') { b.ids.forEach((i) => q('DELETE FROM people WHERE id = ?', i)); return out({ ok: true }); }
    if (b.op === 'ping') {
      /* someone who logs in on this phone is the same person as before */
      const was = b.was ? row(b.was) : null, r = row(b.id), last = [r, was].map((x) => x ? x.last : '').sort()[1], first = [r, was].filter(Boolean).map((x) => x.first).sort()[0] || d;
      if (was) q('DELETE FROM people WHERE id = ?', b.was);
      q('INSERT OR REPLACE INTO people VALUES (?, ?, ?, ?, ?, ?)', b.id, b.name, b.login ? 1 : 0, first, d, Math.max(r ? r.days : 0, was ? was.days : 0) + (last === d ? 0 : 1));
      q('INSERT INTO daily VALUES (?, ?, ?) ON CONFLICT(d) DO UPDATE SET active = active + excluded.active, wrote = wrote + excluded.wrote', d, last === d ? 0 : 1, b.wrote); return out({ ok: true });
    }
    const n = (w, ...a) => q('SELECT COUNT(*) AS n FROM people WHERE ' + w, ...a)[0].n, old = ago(d, 7), daily = new Map(q('SELECT * FROM daily WHERE d > ?', ago(d, 14)).map((x) => [x.d, x]));
    return out({ total: n('1'), login: n('login = 1'), fresh: n('first > ?', old), today: n('last = ?', d), week: n('last > ?', old), month: n('last > ?', ago(d, 30)), older: n('first <= ?', old), stayed: n("first <= ? AND last >= date(first, '+7 days')", old),
      days: Array.from({ length: 14 }, (x, i) => { const k = ago(d, 13 - i), v = daily.get(k); return [k, v ? v.active : 0, v ? v.wrote : 0]; }), people: q('SELECT name, login, first, last, days FROM people ORDER BY last DESC, days DESC LIMIT 200') });
  }
}
