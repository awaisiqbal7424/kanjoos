/* The picture people share: one insult, or the monthly report. Drawn on the phone, nothing is sent anywhere.
   1080 x 1920, the size of a WhatsApp status or an Instagram story. Words stay out of the top and bottom strips those apps cover. */
(function (root) {
'use strict';
const W = 1080, H = 1920, X = 84, LINK = 'kanjoosai.pages.dev';
/* paper, words, bubble, words in the bubble */
const SKIN = { y: ['#FFD02E', '#15171C', '#15171C', '#FFFFFF'], k: ['#15171C', '#FFFFFF', '#FFD02E', '#15171C'], w: ['#FFFFFF', '#15171C', '#15171C', '#FFFFFF'] };
let pic = null;
function wallet(inner) {
  return pic = pic || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pic = null; no(new Error('wallet')); };
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="980" height="980" viewBox="56 96 388 388" fill="none" stroke-linejoin="round">' + inner + '</svg>'); });
}
const font = (g, w, s) => { g.font = w + ' ' + s + 'px Rubik, system-ui, sans-serif'; };
function wrap(g, text, max) {
  const out = []; let l = '';
  for (let w of String(text).split(/\s+/)) {
    while (g.measureText(w).width > max && w.length > 1) { let n = w.length; while (n > 1 && g.measureText(w.slice(0, n)).width > max) n--; if (l) out.push(l); l = ''; out.push(w.slice(0, n)); w = w.slice(n); }
    const t = l ? l + ' ' + w : w; if (l && g.measureText(t).width > max) { out.push(l); l = w; } else l = t;
  }
  if (l) out.push(l); return out;
}
/* the biggest size at which the words fit in the space */
function fit(g, text, weight, from, to, max, high, lead) { let s = from, l; for (; ; s -= 4) { font(g, weight, s); l = wrap(g, text, max); if (l.length * s * lead <= high || s <= to) return { s, l }; } }
function put(g, r, y, lead) { r.l.forEach((t, i) => g.fillText(t, X, y + r.s * 0.84 + i * r.s * lead)); return y + r.l.length * r.s * lead; }
/* o: {skin, text, tag} or {skin, rep: {title, n, name, line, more}} */
async function draw(c, o, inner) {
  const img = await wallet(inner); if (document.fonts && document.fonts.load) await Promise.all(['500', '600', '700'].map((w) => document.fonts.load(w + ' 60px Rubik').catch(() => { })));
  c.width = W; c.height = H; const g = c.getContext('2d'), S = SKIN[o.skin] || SKIN.y, max = W - X * 2; g.textBaseline = 'alphabetic'; g.fillStyle = S[0]; g.fillRect(0, 0, W, H);
  g.fillStyle = S[1]; let y = 250;
  if (o.rep) {
    const r = o.rep; font(g, 500, 46); g.fillText(r.title, X, y + 40); y += 84;
    font(g, 700, 330); const n = String(r.n), nw = g.measureText(n).width; g.fillText(n, X - 12, y + 236);
    const room = max - nw - 20; let s = 92; font(g, 600, s); let nm = wrap(g, r.name, room); while (s > 44 && (nm.length > 2 || nm.join(' ') !== r.name)) { s -= 4; font(g, 600, s); nm = wrap(g, r.name, room); } nm = nm.slice(0, 2); nm.forEach((t, i) => g.fillText(t, X + nw + 16, y + 236 - (nm.length - 1 - i) * s * 1.05)); y += 300;
    y = put(g, fit(g, r.line, 600, 88, 56, max, 290, 1.12), y, 1.12) + 30; if (r.more) y = put(g, fit(g, r.more, 500, 46, 34, max, 66, 1.4), y, 1.4); put(g, fit(g, r.end, 500, 46, 34, max, 66, 1.4), y, 1.4);
  } else {
    if (o.tag) {
      font(g, 500, 54); let t = o.tag; while (t.length > 3 && g.measureText(t).width > max - 92) t = t.slice(0, -2).replace(/…$/, '').trimEnd() + '…';
      const w = g.measureText(t).width + 92, h = 120, r = 58, x = W - X - w; g.fillStyle = S[2]; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); g.fillStyle = S[3]; g.fillText(t, x + 46, y + 79); g.fillStyle = S[1]; y += 184;
    }
    put(g, fit(g, o.text, 600, 118, 56, max, 1090 - y, 1.1), y, 1.1);
  }
  font(g, 600, 46); g.fillStyle = S[1]; g.fillText(LINK, X, 1164);
  g.save(); g.translate(540, 1725); g.rotate(-7 * Math.PI / 180); g.drawImage(img, -490, -490, 980, 980); g.restore();
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
root.Card = { draw, LINK, W, H };
})(window);
