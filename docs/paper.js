/* Finds the paper in a receipt photo and cuts it into close-ups.
   The AI shrinks every picture it gets, so small print on a long bill is only readable when each part is sent big. */
(function (root) {
'use strict';
/* g: brightness of each pixel. Print is many small dark marks on something light, so look for that, not for colour or edges of the paper */
function find(g, w, h) {
  const n = Math.max(6, Math.round(Math.max(w, h) / 150)), cw = Math.floor(w / n), ch = Math.floor(h / n), N = cw * ch, ink = new Float32Array(N), lum = new Float32Array(N), XY = (c) => [c % cw, Math.floor(c / cw)];
  for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
    let e = 0, s = 0, k = 0; for (let y = cy * n; y < cy * n + n; y++) for (let x = cx * n; x < cx * n + n && x < w - 2; x++) { const p = y * w + x, v = g[p], d = Math.abs(v - g[p + 2]); e += d > 13 ? d - 13 : 0; s += v; k++; }
    lum[cy * cw + cx] = k ? s / k : 0; ink[cy * cw + cx] = k ? e / k : 0;
  }
  /* dark parts of the photo are not paper; what is left is measured against how bright that spot is */
  const light = Array.from(lum).sort((a, b) => b - a)[Math.floor(N * 0.03)]; for (let i = 0; i < N; i++) ink[i] = lum[i] > Math.max(40, light * 0.32) ? Math.min(0.1, ink[i] / lum[i]) : 0;
  /* smooth, so the gaps between words and lines do not split the paper */
  const soft = new Float32Array(N), R = 2; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { let s = 0, k = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= cw || b >= ch) continue; s += ink[b * cw + a]; k++; } soft[y * cw + x] = s / k; }
  const top = Array.from(soft).sort((a, b) => b - a)[Math.floor(N * 0.02)] || 0, cut = Math.max(0.004, top * 0.35), seen = new Uint8Array(N), all = [];
  for (let i = 0; i < N; i++) {
    if (seen[i] || soft[i] < cut) continue; const q = [i]; seen[i] = 1; let sum = 0;
    for (let a = 0; a < q.length; a++) { const c = q[a], [x, y] = XY(c); sum += soft[c]; for (const [u, v] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const d = v * cw + u; if (u < 0 || v < 0 || u >= cw || v >= ch || seen[d] || soft[d] < cut) continue; seen[d] = 1; q.push(d); } }
    if (q.length > 7) all.push({ sum, q });
  }
  if (!all.length) return null; all.sort((a, b) => b.sum - a.sum); const main = all[0].q.slice(), pl = main.map((c) => lum[c]).sort((a, b) => a - b)[main.length >> 1];
  /* a price column or a last line can stand apart: it is the same paper when the way to it is all bright and empty */
  let rest = all.slice(1), more = true; while (more) {
    more = false; rest = rest.filter((o) => {
      let best = [1e9]; const A = main.length > 900 ? main.filter((c, i) => i % 3 === 0) : main; for (const c of A) { const [x, y] = XY(c); for (let i = 0; i < o.q.length; i += o.q.length > 60 ? 4 : 1) { const [u, v] = XY(o.q[i]), d = (u - x) * (u - x) + (v - y) * (v - y); if (d < best[0]) best = [d, x, y, u, v]; } }
      const [d, x, y, u, v] = best, L = Math.ceil(Math.sqrt(d)); if (L > Math.max(cw, ch) * 0.45) return true; for (let i = 0; i <= L; i++) { const t = lum[Math.round(y + (v - y) * i / L) * cw + Math.round(x + (u - x) * i / L)]; if (t < pl * 0.62 || t > pl * 1.7) return true; }
      main.push(...o.q); more = true; return false;
    });
  }
  if (main.length < N * 0.006) return null;
  const rows = []; main.forEach((c) => { const [x, y] = XY(c), r = rows[y] || (rows[y] = [x, x]); r[0] = Math.min(r[0], x); r[1] = Math.max(r[1], x); });
  return { n, rows: rows.map((r, y) => r && { y: y * n, l: r[0] * n, r: (r[1] + 1) * n }).filter(Boolean) };
}
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
/* one straight, leaning box around the print: centre line x = a + b*y, and a width */
function box(f, w, h) {
  const rows = f.rows, wide = pct(rows.map((r) => r.r - r.l), 0.75), ok = rows.filter((r) => r.r - r.l > wide * 0.75 && r.r - r.l < wide * 1.35); if (ok.length < 4) return null;
  /* the lean is the middle of all the leans between far away rows, so a hand or a logo cannot pull it */
  const c = ok.map((r) => [r.y, (r.l + r.r) / 2]), s = []; for (let i = 0; i < c.length; i++) for (let j = i + Math.max(3, c.length >> 2); j < c.length; j += 2) s.push((c[j][1] - c[i][1]) / (c[j][0] - c[i][0]));
  const tall = (ok[ok.length - 1].y - ok[0].y + f.n) / wide, b = s.length && tall > 1.3 ? Math.max(-0.45, Math.min(0.45, pct(s, 0.5))) : 0;
  const lo = pct(rows.map((r) => r.l - b * r.y), 0.04), hi = pct(rows.map((r) => r.r - b * r.y), 0.96);
  return { a: (lo + hi) / 2, b, half: (hi - lo) / 2 + f.n * 2, y0: Math.max(0, rows[0].y - f.n * 3), y1: Math.min(h, rows[rows.length - 1].y + f.n * 4) };
}
/* where each close-up is: they overlap a little, so no line is cut in two */
function parts(f, w, h, most) {
  const b = f && box(f, w, h); if (!b) return null; const wide = b.half * 2, tall = (b.y1 - b.y0) * Math.sqrt(1 + b.b * b.b), step = Math.max(wide * 0.8, tall / (most - 0.15 * (most - 1))), n = Math.max(1, Math.ceil((tall - step * 0.15) / (step * 0.85) - 0.02)), out = [];
  for (let i = 0; i < n; i++) out.push({ at: i * step * 0.85, tall: Math.min(step, tall - i * step * 0.85) });
  return { b, wide, tall, parts: out };
}
/* the four corners of the print, in the order top left, top right, bottom right, bottom left */
function corners(g, w, h) {
  const f = find(g, w, h), b = f && box(f, w, h); if (!b || b.half * 2 < w * 0.06) return null; const k = Math.sqrt(1 + b.b * b.b), X = (y) => b.a + b.b * y, P = (y, s) => [Math.max(0, Math.min(w, X(y) + s * b.half / k)), Math.max(0, Math.min(h, y - s * b.half * b.b / k))];
  return [P(b.y0, -1), P(b.y0, 1), P(b.y1, 1), P(b.y1, -1)];
}
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/* pulls the four corners into a straight picture W wide, only the part from y0 to y1, with even light and strong print */
function warp(g, w, h, q, W, H, y0, y1) {
  const [A, B, C, D] = q, dx1 = B[0] - C[0], dy1 = B[1] - C[1], dx2 = D[0] - C[0], dy2 = D[1] - C[1], sx = A[0] - B[0] + C[0] - D[0], sy = A[1] - B[1] + C[1] - D[1], det = dx1 * dy2 - dx2 * dy1 || 1e-9, G = (sx * dy2 - dx2 * sy) / det, I = (dx1 * sy - sx * dy1) / det;
  const a = B[0] - A[0] + G * B[0], b = D[0] - A[0] + I * D[0], d = B[1] - A[1] + G * B[1], e = D[1] - A[1] + I * D[1], T = y1 - y0, out = new Uint8ClampedArray(W * T);
  for (let y = 0; y < T; y++) { const v = (y + y0 + 0.5) / H; for (let x = 0; x < W; x++) { const u = (x + 0.5) / W, z = G * u + I * v + 1, px = Math.max(0, Math.min(w - 1.01, (a * u + b * v + A[0]) / z - 0.5)), py = Math.max(0, Math.min(h - 1.01, (d * u + e * v + A[1]) / z - 0.5)), ix = px | 0, iy = py | 0, fx = px - ix, fy = py - iy, i = iy * w + ix; out[y * W + x] = (g[i] * (1 - fx) + g[i + 1] * fx) * (1 - fy) + (g[i + w] * (1 - fx) + g[i + w + 1] * fx) * fy; } }
  /* how bright the paper is in each spot, so shadows and folds do not hide the print */
  const n = 50, cw = Math.ceil(W / n), ch = Math.ceil(T / n), l = new Float32Array(cw * ch), hist = new Uint32Array(256);
  for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) { hist.fill(0); let k = 0; for (let y = cy * n; y < Math.min(T, cy * n + n); y += 2) for (let x = cx * n; x < Math.min(W, cx * n + n); x += 2) { hist[out[y * W + x]]++; k++; } let t = 255, c = 0; while (t > 0 && (c += hist[t]) < k * 0.2) t--; l[cy * cw + cx] = Math.max(70, t); }
  for (let y = 0; y < T; y++) { const v = Math.max(0, Math.min(ch - 1, y / n - 0.5)), j = Math.min(ch - 1, v | 0), jj = Math.min(ch - 1, j + 1), fy = v - j; for (let x = 0; x < W; x++) { const u = Math.max(0, Math.min(cw - 1, x / n - 0.5)), i = Math.min(cw - 1, u | 0), ii = Math.min(cw - 1, i + 1), fx = u - i, m = (l[j * cw + i] * (1 - fx) + l[j * cw + ii] * fx) * (1 - fy) + (l[jj * cw + i] * (1 - fx) + l[jj * cw + ii] * fx) * fy, p = y * W + x; out[p] = out[p] * 238 / m; } }
  return out;
}
/* which close-ups to make from the four corners: at most 6, each overlaps the next a little */
function shots(q) {
  const wide = (far(q[0], q[1]) + far(q[3], q[2])) / 2, tall = (far(q[0], q[3]) + far(q[1], q[2])) / 2, W = Math.round(Math.max(1000, Math.min(1400, wide))), H = Math.round(W * tall / wide), step = Math.max(W * 0.8, H / 5.25), cuts = []; if (!(wide > 20 && tall > 20)) return null;
  for (let y = 0; ; y += step * 0.85) { const end = y + step >= H - step * 0.12; cuts.push([Math.round(y), end ? H : Math.round(y + step)]); if (end || cuts.length > 7) break; } return { W, H, cuts };
}
root.Paper = { find, parts, corners, warp, shots };

/* ---------- in the page ---------- */
const el = (t, c, a) => { const e = document.createElement(t); if (c) e.className = c; for (const k in a || {}) e.setAttribute(k, a[k]); return e; };
const load = (file) => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const s = Math.min(1, 3000 / Math.max(i.width, i.height)), c = el('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('image')); }; i.src = u; });
function gray(c) { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data, g = new Uint8Array(c.width * c.height); for (let k = 0, i = 0; k < g.length; k++, i += 4) g[k] = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10; return g; }
function show(a, W, H) { const c = el('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), m = x.createImageData(W, H), d = m.data; for (let k = 0, i = 0; k < a.length; k++, i += 4) { d[i] = d[i + 1] = d[i + 2] = a[k]; d[i + 3] = 255; } x.putImageData(m, 0, 0); return c; }
const small = (c, max) => { const s = Math.min(1, max / Math.max(c.width, c.height)), o = el('canvas'); o.width = Math.max(1, Math.round(c.width * s)); o.height = Math.max(1, Math.round(c.height * s)); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); return o; };
/* not toBlob: Android waits up to a second for each one */
const jpg = (c, q) => { const t = atob(c.toDataURL('image/jpeg', q).split(',')[1]), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i); return new Blob([u], { type: 'image/jpeg' }); };
/* what the AI gets: the whole paper small, then the close-ups. Also a picture for the chat, and one for the reader inside the phone */
async function ready(c, q) {
  const s = shots(q), g = gray(c); if (!s) throw new Error('image'); const a = warp(g, c.width, c.height, q, s.W, s.H, 0, s.H), whole = show(a, s.W, s.H), out = [jpg(small(whole, 1000), 0.8)];
  for (const [y0, y1] of s.cuts) out.push(jpg(show(a.subarray(y0 * s.W, y1 * s.W), s.W, y1 - y0), 0.82)); return { pics: out, whole: small(whole, 2600), thumb: small(whole, 420).toDataURL('image/jpeg', 0.6) };
}
/* the crop screen: corners start on the paper, and every corner and side can be dragged freely */
function edit(first, icons) {
  return new Promise((done) => {
    let c = first, q, held = null, box0 = null; const NS = 'http://www.w3.org/2000/svg', sv = (t) => document.createElementNS(NS, t);
    const full = () => [[0, 0], [c.width, 0], [c.width, c.height], [0, c.height]], auto = () => { try { return corners(gray(c), c.width, c.height); } catch (e) { return null; } };
    const root = el('div', 'crop', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Crop the receipt', tabindex: '-1' }), stage = el('div', 'cs'), pic = el('img', '', { alt: '', draggable: 'false' }), over = sv('svg'), dim = sv('path'), line = sv('path'), dots = [], lens = el('canvas', 'lens'); lens.width = lens.height = 240;
    dim.setAttribute('class', 'dim'); dim.setAttribute('fill-rule', 'evenodd'); line.setAttribute('class', 'ln'); over.append(dim, line); for (let i = 0; i < 8; i++) { const d = sv(i < 4 ? 'circle' : 'line'); d.setAttribute('class', i < 4 ? 'dot' : 'bar'); if (i < 4) d.setAttribute('r', 11); dots.push(d); over.append(d); }
    const B = (label, cls, inner, fn) => { const b = el('button', cls, { type: 'button', 'aria-label': label }); if (typeof inner === 'string') b.textContent = inner; else b.append(inner); b.onclick = fn; return b; }, tip = el('div', 'ct'); tip.textContent = 'Drag the corners to fit the bill';
    const top = el('div', 'ch'), low = el('div', 'cf'); top.append(B('Cancel', 'mode', wrapped(icons.x), () => finish(null)), tip, B('Turn the photo', 'mode', wrapped(icons.turn), turn)); const fit = B('Whole photo', 'pill', 'Whole photo', () => { const a = whole() ? auto() : null; q = a || full(); draw(); }), use = B('Read this bill', 'pill dk', 'Read this bill', () => finish(q)); low.append(fit, use);
    stage.append(pic, over, lens); root.append(top, stage, low); document.getElementById('layer').replaceChildren(root);
    function wrapped(i) { const s = el('span'); s.append(i); return s; } const whole = () => q.every((p, i) => far(p, full()[i]) < 2);
    function finish(v) { removeEventListener('resize', place); removeEventListener('keydown', esc); if (root.isConnected) root.remove(); done(v && { c, q: v }); } const esc = (e) => { if (e.key === 'Escape') finish(null); };
    function paint() { pic.src = small(c, 1600).toDataURL('image/jpeg', 0.85); place(); }
    function place() { if (!root.isConnected) return finish(null); const r = stage.getBoundingClientRect(), pad = 18, s = Math.min((r.width - pad * 2) / c.width, (r.height - pad * 2) / c.height); box0 = { s, x: (r.width - c.width * s) / 2, y: (r.height - c.height * s) / 2, l: r.left, t: r.top }; Object.assign(pic.style, { left: box0.x + 'px', top: box0.y + 'px', width: c.width * s + 'px', height: c.height * s + 'px' }); draw(); }
    const S = (p) => [box0.x + p[0] * box0.s, box0.y + p[1] * box0.s], M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    function draw() {
      const p = q.map(S), z = [[0, 0], [c.width, 0], [c.width, c.height], [0, c.height]].map(S), d = 'M' + p.map((a) => a.join(' ')).join('L') + 'Z'; dim.setAttribute('d', 'M' + z.map((a) => a.join(' ')).join('L') + 'Z' + d); line.setAttribute('d', d); fit.textContent = whole() ? 'Find the bill' : 'Whole photo';
      for (let i = 0; i < 4; i++) { dots[i].setAttribute('cx', p[i][0]); dots[i].setAttribute('cy', p[i][1]); const a = p[i], b = p[(i + 1) % 4], m = M(a, b), L = far(a, b) || 1, u = [(b[0] - a[0]) / L * 13, (b[1] - a[1]) / L * 13], e = dots[i + 4]; e.setAttribute('x1', m[0] - u[0]); e.setAttribute('y1', m[1] - u[1]); e.setAttribute('x2', m[0] + u[0]); e.setAttribute('y2', m[1] + u[1]); e.style.display = L < 70 ? 'none' : ''; }
      lens.style.display = held && held.i < 4 ? 'block' : 'none'; if (held && held.i < 4) { const [x, y] = q[held.i], r = 40 / box0.s, k = lens.getContext('2d'), far1 = S(q[held.i]); lens.style.left = far1[0] < 150 && far1[1] < 170 ? 'auto' : '10px'; lens.style.right = lens.style.left === 'auto' ? '10px' : 'auto'; k.fillStyle = '#000'; k.fillRect(0, 0, 240, 240); k.drawImage(c, x - r, y - r, r * 2, r * 2, 0, 0, 240, 240); k.strokeStyle = '#FFD02E'; k.lineWidth = 3; k.beginPath(); k.moveTo(120, 92); k.lineTo(120, 148); k.moveTo(92, 120); k.lineTo(148, 120); k.stroke(); }
    }
    /* corners may go anywhere, as long as the shape does not fold over itself */
    const fine = (n) => { for (let i = 0; i < 4; i++) { const a = n[i], b = n[(i + 1) % 4], d = n[(i + 2) % 4]; if ((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]) <= 0 || far(a, b) * box0.s < 24) return false; } return true; };
    stage.addEventListener('pointerdown', (e) => {
      const x = e.clientX - box0.l, y = e.clientY - box0.t, p = q.map(S), all = p.concat(p.map((a, i) => M(a, p[(i + 1) % 4]))); let best = [34, -1]; all.forEach((a, i) => { const d = far(a, [x, y]) + (i > 3 ? 5 : 0); if (d < best[0]) best = [d, i]; });
      let i = best[1]; if (i < 0) { let inside = true; for (let j = 0; j < 4; j++) { const a = p[j], b = p[(j + 1) % 4]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) inside = false; } if (!inside) return; i = 8; }
      held = { i, x, y, from: q.map((a) => a.slice()) }; try { stage.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } e.preventDefault(); draw();
    });
    stage.addEventListener('pointermove', (e) => {
      if (!held) return; const dx = (e.clientX - box0.l - held.x) / box0.s, dy = (e.clientY - box0.t - held.y) / box0.s, who = held.i > 7 ? [0, 1, 2, 3] : held.i > 3 ? [held.i - 4, (held.i - 3) % 4] : [held.i]; let mx = dx, my = dy;
      if (held.i > 7) { const f = held.from; mx = Math.max(-Math.min(...f.map((a) => a[0])), Math.min(c.width - Math.max(...f.map((a) => a[0])), dx)); my = Math.max(-Math.min(...f.map((a) => a[1])), Math.min(c.height - Math.max(...f.map((a) => a[1])), dy)); }
      const n = held.from.map((a, i) => (who.includes(i) ? [Math.max(0, Math.min(c.width, a[0] + mx)), Math.max(0, Math.min(c.height, a[1] + my))] : a.slice())); if (fine(n)) { q = n; draw(); }
    });
    const up = () => { if (held) { held = null; draw(); } }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    function turn() { const o = el('canvas'), H = c.height; o.width = c.height; o.height = c.width; const x = o.getContext('2d', { willReadFrequently: true }); x.translate(H, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); q = [q[3], q[0], q[1], q[2]].map((p) => [H - p[1], p[0]]); c = o; paint(); }
    addEventListener('resize', place); addEventListener('keydown', esc); q = auto() || full(); paint(); requestAnimationFrame(place); root.focus({ preventScroll: true });
    /* the back button of the phone empties the layer: that is a cancel too */
    new MutationObserver((_, o) => { if (!root.isConnected) { o.disconnect(); finish(null); } }).observe(document.getElementById('layer'), { childList: true });
  });
}
if (typeof document !== 'undefined') Object.assign(root.Paper, { load, ready, edit });
if (typeof module !== 'undefined') module.exports = root.Paper;
})(typeof window !== 'undefined' ? window : globalThis);
