/* Kanjoos: the screens. Money logic is in core.js. Everything is saved on this device only. */
(function () {
'use strict';
const K = window.K, N = window.KanjoosNative || null, KEY = 'kanjoos', $ = (s) => document.querySelector(s);
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const BG = { Food: '#FFD02E', Transport: '#BFE3FF', Bills: '#0B6B4F', Shopping: '#FFB199', Family: '#E3D7FF', Health: '#BDEBD3', Personal: '#FFC2D9', Other: '#D9DCE3' };
document.documentElement.classList.toggle('ios', iOS && standalone);
let st = load(), tab = 'chat', calc = 'grow', back = 0, busy = false, draft = '', saveOk = true;
const today = () => K.day(new Date());

function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return (s && K.valid(s)) || K.fresh(); } catch (e) { return K.fresh(); } }
function save() {
  st.chat = st.chat.slice(-200);
  if (st.setup) K.keepPlan(st, today());
  try { localStorage.setItem(KEY, JSON.stringify(st)); saveOk = true; }
  catch (e) { st.chat.forEach((m) => { delete m.img; }); try { localStorage.setItem(KEY, JSON.stringify(st)); saveOk = true; } catch (e2) { if (saveOk) toast('This phone could not save. Export a backup now.'); saveOk = false; } }
}
/* small helper: builds elements, always as text, never as HTML */
function h(tag, p, ...kids) {
  const e = document.createElement(tag);
  for (const k in p || {}) { const v = p[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v); }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
const P = {
  chat: '<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/>', month: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 13h.01M12 13h.01M15 13h.01M9 17h.01M12 17h.01M15 17h.01"/>', set: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  cam: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.3-2h5.4L16 6h1.5A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M18.4 5.6l-1 1M6.6 17.4l-1 1"/>', moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', share: '<path d="M12 15V4M8 7.5L12 4l4 3.5M7 11H5.5v9h13v-9H17"/>'
};
function svg(inner, size, box) { const t = document.createElement('template'); t.innerHTML = '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 ' + (box || 24) + ' ' + (box || 24) + '" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; return t.content.firstChild; }
const ic = (n, s) => svg(P[n], s || 24);
/* the zipped wallet */
const WALLET = "<g stroke=\"none\"><path d=\"M112 168Q112 112 168 112H330Q378 112 384 160Z\" fill=\"#0A7A4D\"/><rect x=\"66\" y=\"146\" width=\"368\" height=\"272\" rx=\"74\" fill=\"#0FCB7B\"/></g><g transform=\"translate(176 226) rotate(8)\" stroke=\"none\"><path d=\"M-45.3 -8A46 46 0 1 0 45.3 -8Z\" fill=\"#fff\"/><path d=\"M-0.2 -8A23 23 0 1 0 36.2 -8Z\" fill=\"#15171C\"/><path d=\"M-50 -8H50\" stroke=\"#15171C\" stroke-width=\"15\" stroke-linecap=\"round\"/></g><g transform=\"translate(316 226) rotate(-8)\" stroke=\"none\"><path d=\"M-45.3 -8A46 46 0 1 0 45.3 -8Z\" fill=\"#fff\"/><path d=\"M-0.2 -8A23 23 0 1 0 36.2 -8Z\" fill=\"#15171C\"/><path d=\"M-50 -8H50\" stroke=\"#15171C\" stroke-width=\"15\" stroke-linecap=\"round\"/></g><g stroke=\"none\"><rect x=\"102\" y=\"296\" width=\"262\" height=\"46\" rx=\"23\" fill=\"#15171C\"/><rect x=\"118\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"139\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"160\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"181\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"202\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"223\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"244\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"265\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"286\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"307\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"328\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"340\" y=\"288\" width=\"46\" height=\"62\" rx=\"16\" fill=\"#FFC400\" stroke=\"#15171C\" stroke-width=\"10\"/><path d=\"M363 350V372\" stroke=\"#15171C\" stroke-width=\"12\"/><circle cx=\"363\" cy=\"414\" r=\"56\" fill=\"#FFC400\" stroke=\"#15171C\" stroke-width=\"11\"/></g><g transform=\"translate(363 414) scale(2.55)\" fill=\"none\" stroke=\"#15171C\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M-6 -9V9M7 -9L-6 1.5M-1.5 -2.5L7 9\"/><path d=\"M0.5 -14.5V-11M0.5 11V14.5\"/></g>";
function face(size) { const e = svg(WALLET, size); e.setAttribute('viewBox', '56 96 388 388'); return e; }
let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3200); }

/* ---------- chat ---------- */
const say = (text, o) => { st.chat.push(Object.assign({ k: 1, text, d: today() }, o)); };
const mine = (text, o) => { st.chat.push(Object.assign({ text, d: today() }, o)); };
function addTx(x) { const t = Object.assign({ id: K.uid(), d: today(), src: 'chat' }, x); st.tx.push(t); return t; }
function leftLine() { const s = K.summary(st, today(), 0); return s.leftToday >= 0 ? K.fmt(s.leftToday) + ' left for today.' : 'You are ' + K.fmt(-s.leftToday) + ' over for today' + (s.left > 0 ? ', but ' + K.fmt(s.left) + ' is left this month.' : '.'); }
function tease(list) {
  const from = K.addDays(today(), -6);
  for (const x of list) { if (x.name === 'Expense') continue; const n = st.tx.filter((t) => t.t === 'out' && t.d >= from && K.clean(t.name) === K.clean(x.name)).length; if (n >= 3 && x.cat !== 'Bills') return ' ' + x.name + ' phir? That is ' + n + ' times in 7 days.'; }
  return '';
}
function spend(list, src, lead) {
  const add = list.map((x) => addTx({ t: 'out', amt: x.amt, name: x.name, cat: x.cat, d: x.d || today(), src: src || 'chat' }));
  const past = add.every((x) => x.d !== today());
  say((lead || (add.length > 1 ? 'Saved ' + add.length + '. ' : 'Saved. ')) + (past ? 'Added to ' + niceDay(add[0].d) + '. ' : '') + leftLine() + tease(add), { rows: add.map((x) => x.id) });
}
function niceDay(d) { const n = K.diff(d, today()); return n === 0 ? 'today' : n === 1 ? 'yesterday' : K.toDate(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); }
function same(a, src) { return st.tx.find((x) => x.t === a.t && x.amt === a.amt && Math.abs(K.diff(x.d, today())) <= 1 && x.src !== src); }
function onAlert(a, app, d) {
  d = d || today(); const from = app ? ' on ' + app : '';
  if (a.dir === 'in') return say(K.fmt(a.amt) + ' came in' + from + (a.name ? ' from ' + a.name : '') + '. What is it?', { acts: [['Salary', 'inc', { amt: a.amt, d, kind: 'salary' }], ['Extra income', 'inc', { amt: a.amt, d, kind: 'extra', name: a.name }], ['My own transfer', 'skip']] });
  const x = { amt: a.amt, name: a.name || app || 'Payment', d }, twin = same({ t: 'out', amt: a.amt }, 'alert');
  if (twin) return say('I found ' + K.fmt(a.amt) + from + '. You already have ' + twin.name + ' for the same amount. Is it the same payment?', { acts: [['Same one', 'skip'], ['Different', 'count', x]] });
  if (a.own || a.cash) return say(K.fmt(a.amt) + (a.cash ? ' cash was taken out' : ' went to your own account') + from + '. I will not count it, because it is not spent yet.', { acts: [['OK', 'skip'], ['Count it', 'count', x]] });
  x.cat = K.category(x.name, st.learn);
  const t = addTx({ t: 'out', amt: x.amt, name: x.name, cat: x.cat, d, src: 'alert' });
  say('I found this payment' + from + '. ' + (x.cat === 'Other' ? 'What was it for?' : leftLine()), { rows: [t.id], acts: x.cat === 'Other' ? K.CATS.map((c) => [c, 'cat', { id: t.id, c }]) : null });
}
let thinking = 0;
function send(text) {
  text = K.roman(text).trim(); if (!text) return;
  mine(text); thinking++; save(); render(true);
  setTimeout(() => { thinking--; reply(text); }, 420);
}
const ASK = [['How am I doing?', 'ask', 'How am I doing?'], ['Where does my money go?', 'ask', 'Where does my money go?'], ['How can I save more?', 'ask', 'How can I save more?']];
function reply(text) {
  const r = K.parse(text, st, today()), s = K.summary(st, today(), 0), seed = st.chat.length + st.tx.length; st.ctx = null;
  const find = (id) => st.tx.find((x) => x.id === id);
  if (r.do === 'spend') {
    spend(r.items, 'chat', /^\s*(hi+|hello|hey|salam|salaam|assalam|aoa)\b/i.test(text) ? 'Hello! Saved. ' : ''); const last = st.tx[st.tx.length - 1];
    if (r.items.length === 1 && last.name === 'Expense') { st.chat[st.chat.length - 1].text += ' What was it for?'; st.ctx = { ask: 'name', id: last.id }; }
    else if (r.items.length === 1 && last.cat === 'Other' && !st.learn[K.clean(last.name).split(' ')[0]]) { const m = st.chat[st.chat.length - 1]; m.text += ' Where should I put ' + last.name + '?'; m.acts = K.CATS.map((c) => [c, 'cat', { id: last.id, c }]); }
  }
  else if (r.do === 'askamount') { say(r.name + ', how much?'); st.ctx = { ask: 'amount', name: r.name, d: r.d }; }
  else if (r.do === 'rename') { const x = find(r.id); if (x) { x.name = r.name; x.cat = K.category(r.name, st.learn); say('Got it, ' + r.name + '. ' + leftLine(), { rows: [x.id] }); } }
  else if (r.do === 'edit') { const x = find(r.id), was = x.amt; x.amt = r.amt; say('Changed ' + x.name + ' from ' + K.fmt(was) + ' to ' + K.fmt(r.amt) + '. ' + leftLine(), { rows: [x.id] }); }
  else if (r.do === 'delete') { const x = r.id && find(r.id); if (x) { st.tx = st.tx.filter((y) => y !== x); say('Deleted ' + x.name + ', ' + K.fmt(x.amt) + '. ' + leftLine()); } else say('I could not find ' + r.name + ' in your records.'); }
  else if (['say', 'hello', 'top', 'advice', 'forecast', 'average', 'compare', 'summary', 'savings', 'earned', 'plan'].includes(r.do)) say(K.answer(r, st, today(), seed), r.do === 'hello' || r.k === 'who' ? { acts: ASK } : null);
  else if (r.do === 'list') { const l = st.tx.slice(-5).reverse(); say(l.length ? 'Your last ' + l.length + '. Tap one to change it.' : 'Nothing written yet.', { rows: l.map((x) => x.id) }); }
  else if (r.do === 'alert') onAlert(r.a, '');
  else if (r.do === 'income') income(r);
  else if (r.do === 'save') { const x = addTx({ t: 'save', amt: r.amt, name: 'Saved', d: r.d }); say('Shabash. ' + K.fmt(r.amt) + ' moved to savings. ' + leftLine(), { rows: [x.id] }); }
  else if (r.do === 'undo') { const x = st.tx.pop(); say(x ? 'Removed ' + x.name + ', ' + K.fmt(x.amt) + '. ' + leftLine() : 'There is nothing to remove.'); }
  else if (r.do === 'left') say(s.left < 0 ? 'Nothing. You are ' + K.fmt(-s.left) + ' over until ' + niceDay(s.c.end) + '.' : K.fmt(s.left) + ' left until ' + niceDay(s.c.end) + '. ' + (s.leftToday >= 0 ? K.fmt(s.leftToday) + ' of it is for today.' : 'Today you went ' + K.fmt(-s.leftToday) + ' over your daily limit, so stop now.'));
  else if (r.do === 'afford') {
    const after = s.left - r.amt, per = Math.max(0, after / s.daysLeft), full = s.left / s.daysLeft;
    if (after < 0) say('No. You have only ' + K.fmt(s.left) + ' left until ' + niceDay(s.c.end) + '.');
    else say((per < full * 0.6 ? 'You can, but it will hurt. ' : 'Yes. ') + 'After that you have ' + K.fmt(after) + ' left' + (s.daysLeft === 1 ? '. Your new month starts tomorrow, so what you do not spend is saved.' : ', about ' + K.fmt(Math.floor(per / 10) * 10) + ' a day for ' + s.daysLeft + ' days.'));
  }
  else if (r.do === 'total') {
    const t = today(), a = r.span === 'today' ? t : r.span === 'yesterday' ? K.addDays(t, -1) : r.span === 'week' ? K.addDays(t, -6) : s.c.start, b = r.span === 'yesterday' ? a : t;
    const l = st.tx.filter((x) => x.t === 'out' && x.d >= a && x.d <= b && (!r.cat || x.cat === r.cat) && (!r.name || K.clean(x.name).includes(r.name))), sum = l.reduce((q, x) => q + x.amt, 0);
    say(K.fmt(sum) + (r.cat ? ' on ' + r.cat.toLowerCase() : r.name ? ' on ' + K.cap(r.name) : '') + { today: ' today', yesterday: ' yesterday', week: ' in the last 7 days', month: ' this month' }[r.span] + (l.length ? ', ' + l.length + (l.length === 1 ? ' time.' : ' times.') : '.')); st.ctx = { total: { span: r.span, cat: r.cat, name: r.name } };
  }
  else say('I did not understand that one. I know about your spending, income and savings. Tell me an amount, like "500 petrol", or try one of these.', { acts: ASK });
  save(); render(true);
}
function income(r) {
  if (r.kind === 'salary') { const x = addTx({ t: 'in', kind: 'salary', amt: r.amt, name: 'Salary', d: r.d }); const s = K.summary(st, today(), 0); say('Salary added. ' + K.fmt(st.goal) + ' is set aside for savings. ' + K.fmt(s.left) + ' left to spend until ' + niceDay(s.c.end) + '.', { rows: [x.id] }); }
  else { const x = addTx({ t: 'in', kind: 'extra', use: 'spend', amt: r.amt, name: r.name || 'Extra income', d: r.d }); say('Nice, ' + K.fmt(r.amt) + ' extra. What should I do with it?', { rows: [x.id], acts: [['Save it', 'use', { id: x.id, u: 'save' }], ['Spend it', 'use', { id: x.id, u: 'spend' }]] }); }
}
function act(m, a, p) {
  if (a === 'ask') { m.acts = null; return send(p); }
  m.acts = null; const x = p && p.id && st.tx.find((t) => t.id === p.id);
  if (a === 'use' && x) { x.use = p.u; say(p.u === 'save' ? 'Done. It is in your savings.' : 'Done. ' + leftLine()); }
  if (a === 'cat' && x) { x.cat = p.c; learn(x.name, p.c); say('Got it, ' + p.c + '. I will remember ' + x.name + '. ' + leftLine()); }
  if (a === 'inc') income({ kind: p.kind, amt: p.amt, d: p.d, name: p.name });
  if (a === 'count') spend([Object.assign({ cat: K.category(p.name, st.learn) }, p)], 'alert');
  if (a === 'skip') say('OK, not counted.');
  if (a === 'rec') { const twin = same({ t: 'out', amt: p.total }, 'receipt'); if (twin && !p.sure) say('You already have ' + twin.name + ' for ' + K.fmt(p.total) + '. Is it the same purchase?', { acts: [['Same one', 'skip'], ['Different', 'rec', Object.assign({ sure: 1 }, p)]] }); else spend(p.groups, 'receipt'); }
  if (a === 'fix') { m.acts = null; return fixReceipt(p); }
  if (a === 'app') { st.apps[p.pkg] = p.on ? 1 : 0; if (N) N.setAlertApp(p.pkg, p.on); say(p.on ? 'OK. I will read payment alerts from ' + p.label + ' from now on.' : 'OK. I will ignore ' + p.label + '.'); }
  save(); render(true);
}
function learn(name, c) { K.clean(name).split(' ').forEach((w) => { if (w.length > 2) st.learn[w] = c; }); }
function reminder() {
  if (!st.setup || !st.remind.on) return; const n = new Date(), t = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  if (t < st.remind.time || st.lastRemind === today()) return; st.lastRemind = today();
  const l = st.tx.filter((x) => x.t === 'out' && x.d === today()), sum = l.reduce((a, x) => a + x.amt, 0);
  say(l.length ? 'Today I have ' + K.fmt(sum) + ': ' + l.slice(-4).map((x) => x.name).join(', ') + (l.length > 4 ? ' and more' : '') + '. Did I miss anything?' : 'Nothing written today. Did you really spend nothing?'); save(); return true;
}

/* ---------- receipts ---------- */
function pic(file, max, q) { return new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const s = Math.min(1, max / Math.max(i.width, i.height)), c = h('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(q ? c.toDataURL('image/jpeg', q) : c); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('image')); }; i.src = u; }); }
let worker;
async function readText(canvas) {
  if (N && N.readReceipt) return new Promise((ok, no) => { window.onReceiptText = (t, err) => err ? no(new Error('native')) : ok(t); N.readReceipt(canvas.toDataURL('image/jpeg', 0.9)); });
  if (!window.Tesseract) await new Promise((ok, no) => { const s = h('script', { src: 'ocr/tesseract.min.js' }); s.onload = ok; s.onerror = () => no(new Error('net')); document.head.append(s); });
  if (!worker) { const base = new URL('ocr/', location.href).href; worker = await window.Tesseract.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true, cacheMethod: 'none', workerBlobURL: false }); await worker.setParameters({ tessedit_pageseg_mode: '4', preserve_interword_spaces: '1' }); }
  return (await worker.recognize(canvas)).data.text;
}
async function receipt(file) {
  if (!file || busy) return;
  busy = true; tab = 'chat';
  try { mine('', { img: await pic(file, 320, 0.6) }); render(true); const r = K.parseReceipt(await readText(await pic(file, 1800)), st.learn);
    if (r.total) say('I read ' + K.fmt(r.total) + (r.shop ? ' from ' + r.shop : '') + (r.groups.length > 1 ? ' and split it' : '') + '. Is this right?', { show: r.groups.map((g) => [g.name, g.cat, g.amt]), acts: [['Looks right', 'rec', { groups: r.groups, total: r.total }], ['Fix it', 'fix', { groups: r.groups, total: r.total, shop: r.shop }]] });
    else say('I could not find the total. Try a flat, bright photo, or type it like "1,370 groceries".', { acts: [['Type the total', 'fix', { groups: [], total: 0, shop: r.shop }]] });
  } catch (e) { say(navigator.onLine ? 'I could not read that photo. Type it instead, like "1,370 groceries".' : 'The first receipt needs internet, once. For now, type it like "1,370 groceries".'); }
  busy = false; save(); render(true);
}
function fixReceipt(p) {
  const amt = h('input', { inputmode: 'decimal', value: p.total ? String(p.total) : '', placeholder: '1370' }), name = h('input', { value: p.shop || '', placeholder: 'Shop or item', maxlength: '40' }); let cat = (p.groups[0] || {}).cat || 'Food';
  sheet('Fix the receipt', (close) => [field('Total', amt), field('Name', name), chips(() => cat, (c) => { cat = c; }), h('button', { class: 'bigb', onclick: () => { const v = Number(amt.value.replace(/,/g, '')); if (!(v > 0)) return toast('Write the total first.'); close(); spend([{ amt: v, name: name.value.trim() || 'Receipt', cat }], 'receipt'); save(); render(true); } }, 'Save')]);
}
/* ---------- voice ---------- */
let rec, heard = '';
function voiceHelp() {
  sheet('Speak with your keyboard', (close) => [h('div', {}, 'Your phone did not let Kanjoos use the mic directly. The keyboard mic works just as well:'),
    ['Tap the message box.', 'Tap the mic on your keyboard and speak.', 'Tap the send button.'].map((x, i) => h('div', { class: 'row', style: 'justify-content:flex-start' }, h('b', {}, i + 1), h('span', { style: 'font-weight:400;white-space:normal' }, x))),
    iOS ? h('div', { class: 'mut sm' }, 'To speak Urdu on iPhone, add the Hindi keyboard: Settings > General > Keyboard > Keyboards. Spoken Hindi and Urdu sound the same, and Kanjoos turns it into Roman Urdu.') : null,
    h('button', { class: 'bigb', onclick: () => { close(); const i = $('#say'); if (i) i.focus(); } }, 'Open the keyboard')]);
}
function voice() {
  if (N) return N.startVoice(st.voice);
  if (rec) { rec.stop(); return; }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return voiceHelp();
  /* iPhone has no Urdu voice, but its Hindi voice understands spoken Urdu */
  listen(R, st.voice === 'ur-PK' ? (iOS ? ['hi-IN', 'en-IN'] : ['ur-PK', 'hi-IN']) : ['en-IN', 'en-US'], 0);
}
function listen(R, langs, n) {
  let started = false, failed = '', wait; const r = rec = new R(); heard = '';
  const show = (t) => { const i = $('#say'), f = $('.comp form'); if (i) i.placeholder = t; if (f) f.classList.toggle('rec', !!rec); };
  r.lang = langs[n]; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onstart = r.onaudiostart = () => { started = true; clearTimeout(wait); show('Listening, speak now'); };
  r.onresult = (e) => { heard = Array.from(e.results).map((x) => x[0].transcript).join(' ').trim(); show(K.roman(heard) || 'Listening, speak now'); if (e.results[e.results.length - 1].isFinal) r.stop(); };
  r.onerror = (e) => { failed = e.error; };
  r.onend = () => {
    if (rec !== r) return; clearTimeout(wait); rec = null; show('Say or type what you spent');
    if (heard) { const t = heard; heard = ''; return send(t); }
    if (failed === 'language-not-supported' && n + 1 < langs.length) return listen(R, langs, n + 1);
    if (failed === 'no-speech' || (started && !failed)) return toast('I heard nothing. Tap the mic and try again.');
    if (failed !== 'aborted') voiceHelp();
  };
  wait = setTimeout(() => { if (!started && rec === r) { rec = null; try { r.abort(); } catch (e) { } show('Say or type what you spent'); voiceHelp(); } }, 6000);
  try { r.start(); show('Starting the mic'); } catch (e) { clearTimeout(wait); rec = null; voiceHelp(); }
}
window.onVoice = (t) => { if (t) { tab = 'chat'; send(t); } };

/* ---------- sheets ---------- */
function sheet(title, make) {
  const prev = document.activeElement, layer = $('#layer');
  const close = () => { layer.replaceChildren(); document.removeEventListener('keydown', esc); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); };
  const esc = (e) => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc);
  layer.replaceChildren(h('div', { class: 'veil', onclick: (e) => { if (e.target.className === 'veil') close(); } }, h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' }, h('h2', {}, title), make(close), h('button', { class: 'bigb soft', onclick: close }, 'Cancel'))));
  layer.querySelector('.sheet').focus();
}
const field = (l, i) => h('label', { class: 'fld' }, l, i);
function chips(get, set) { const w = h('div', { class: 'wrap' }); const draw = () => w.replaceChildren(...K.CATS.map((c) => h('button', { class: 'pill' + (get() === c ? ' sel' : ''), 'aria-pressed': String(get() === c), onclick: () => { set(c); draw(); } }, c))); draw(); return w; }
function edit(x) {
  const amt = h('input', { inputmode: 'decimal', value: String(x.amt) }), name = h('input', { value: x.name, maxlength: '40' }), d = h('input', { type: 'date', value: x.d, max: today() }); let cat = x.cat;
  sheet(x.t === 'out' ? 'Edit expense' : x.t === 'in' ? 'Edit income' : 'Edit saving', (close) => [field('Amount', amt), field('Name', name), field('Date', d), x.t === 'out' ? chips(() => cat, (c) => { cat = c; }) : null,
    h('button', { class: 'bigb', onclick: () => { const v = Number(amt.value.replace(/,/g, '')); if (!(v > 0)) return toast('Write an amount first.'); if (cat !== x.cat) learn(name.value, cat); Object.assign(x, { amt: v, name: name.value.trim() || x.name, d: d.value || x.d, cat }); close(); save(); render(); } }, 'Save'),
    h('button', { class: 'bigb red', onclick: () => { st.tx = st.tx.filter((t) => t !== x); close(); save(); render(); toast('Deleted.'); } }, 'Delete')]);
}
function typeNum(title, val, min, max, ok) { const i = h('input', { inputmode: 'numeric', value: String(val) }); sheet(title, (close) => [field('Number', i), h('button', { class: 'bigb', onclick: () => { const v = Number(i.value.replace(/,/g, '')); if (!isFinite(v) || i.value === '') return toast('Write a number.'); close(); ok(Math.min(max, Math.max(min, v))); } }, 'OK')]); }

/* ---------- pieces ---------- */
function slider(label, val, min, max, step, show, set, hard) {
  const b = h('button', { class: 'b', 'aria-label': label + ': type a number', onclick: () => typeNum(label, val, min, hard || max, (v) => { set(v); render(); }) }, h('b', {}, show(val)));
  const r = h('input', { type: 'range', min: String(min), max: String(Math.max(max, val)), step: String(step), 'aria-label': label, oninput: () => { val = Number(r.value); b.firstChild.textContent = show(val); set(val); } }); r.value = val;
  return h('div', { class: 'sl' }, h('span', {}, label, b), r);
}
function kbubble(m) {
  const rows = (m.rows || []).map((id) => st.tx.find((t) => t.id === id)).filter(Boolean);
  return h('div', { class: 'k' }, face(34), h('div', {}, m.wait ? h('div', { class: 'dots', 'aria-label': 'Kanjoos is thinking' }, h('i'), h('i'), h('i')) : h('div', {}, m.text),
    rows.map((x) => h('button', { class: 'row', 'aria-label': 'Edit ' + x.name, onclick: () => edit(x) }, h('span', {}, x.name + ' ', x.t === 'out' ? h('span', { class: 'mut' }, x.cat) : null), h('span', {}, x.amt.toLocaleString('en-US')))),
    (m.show || []).map((g) => h('div', { class: 'row' }, h('span', {}, g[0] + ' ', h('span', { class: 'mut' }, g[1])), h('span', {}, g[2].toLocaleString('en-US')))),
    m.acts ? h('div', { class: 'wrap' }, m.acts.map((a, i) => h('button', { class: 'pill' + (i === 0 && m.acts.length < 4 ? ' dk' : ''), onclick: () => act(m, a[1], a[2]) }, a[0]))) : null));
}
function chatTab() {
  if (!st.chat.length && !busy) return h('div', { class: 'body' }, h('div', { class: 'hero' }, face(140), h('h1', {}, 'What did you spend today?'), h('div', { class: 'wrap' }, ['200 chai', '500 petrol', 'How can I save more?'].map((t) => h('button', { class: 'pill', onclick: () => { if (/afford|How/.test(t)) return send(t); const i = $('#say'); draft = t; render(); const j = $('#say'); j.focus(); } }, t)))));
  let d = ''; const log = h('div', { class: 'log' });
  st.chat.slice(-60).forEach((m) => { if (m.d !== d) { d = m.d; log.append(h('div', { class: 'when' }, K.cap(niceDay(d)))); } log.append(m.k ? kbubble(m) : h('div', { class: 'me' }, m.img ? h('img', { src: m.img, alt: 'Your receipt photo' }) : m.text)); });
  if (busy || thinking) log.append(kbubble({ wait: 1 }));
  return h('div', { class: 'body', id: 'log' }, log);
}
function composer() {
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; receipt(f); } });
  const go = h('button', { class: 'go', type: 'submit' }), inp = h('input', { id: 'say', autocomplete: 'off', autocapitalize: 'none', enterkeyhint: 'send', placeholder: 'Say or type what you spent', 'aria-label': 'Say or type what you spent' });
  const sync = () => { draft = inp.value; go.replaceChildren(ic(draft.trim() ? 'up' : 'mic', 22)); go.setAttribute('aria-label', draft.trim() ? 'Send' : 'Speak'); }; inp.value = draft; inp.addEventListener('input', sync); sync();
  return h('div', { class: 'comp' }, h('form', { onsubmit: (e) => { e.preventDefault(); const t = inp.value; if (!t.trim()) return voice(); draft = ''; const f = document.activeElement === inp; send(t); if (f) $('#say').focus(); } }, inp, file, h('button', { class: 'ic', type: 'button', 'aria-label': 'Photo of a receipt', onclick: () => file.click() }, ic('cam', 25)), go));
}
function monthTab() {
  const t = today(), s = K.summary(st, t, back), q = (n) => Math.round(n).toLocaleString('en-US');
  const box = h('div', { class: 'body' });
  if (!s.any) box.append(h('div', { style: 'padding:24px 4px' }, h('h1', {}, 'Nothing here yet'), h('div', { class: 'mut' }, 'Kanjoos has no records for this month.')));
  else {
    const over = s.left < 0;
    box.append(h('div', { style: 'padding:0 4px' }, h('div', { class: 'mut' }, back ? (s.saved < 0 ? 'You spent more than you earned by' : 'You saved') : (over ? 'Over your limit, ' : 'Left to spend, ') + s.daysLeft + (s.daysLeft === 1 ? ' day to go' : ' days to go')), h('h1', { class: 'num', style: over && !back ? 'color:var(--red)' : '' }, K.fmt(Math.abs(back ? s.saved : s.left)))),
      h('div', { class: 'flow', role: 'img', 'aria-label': 'Income divided into spent, left and saved' }, h('div', { style: 'flex:' + Math.max(0, s.spent) + ' 1 0;background:var(--y)' }), back ? null : h('div', { style: 'flex:' + Math.max(0, s.left) + ' 1 0;background:var(--line)' }), h('div', { style: 'flex:' + Math.max(0, s.saved) + ' 1 0;background:var(--g)' })),
      h('div', { class: 'key' }, [['Income', s.income], ['Spent', s.spent, 'var(--y)'], ['Saved', s.saved, 'var(--g)']].map((k) => h('div', {}, h('div', { class: 'mut sm' }, k[2] ? h('i', { style: 'background:' + k[2] }) : null, k[0]), h('div', { class: 'b' }, q(k[1]))))));
    const cs = Object.keys(s.cats).map((c) => [c, s.cats[c]]).sort((a, b) => b[1] - a[1]);
    const blk = (c) => h('button', { class: 'blk', style: 'flex:' + Math.max(c[1], cs[0][1] * 0.45) + ' 1 0;background:' + BG[c[0]] + (c[0] === 'Bills' ? ';color:#fff' : ''), onclick: () => listCat(c[0], s) }, h('span', { class: 'n' }, c[0]), h('span', { class: 'v' }, q(c[1])));
    const pl = (c) => h('button', { class: 'pl', style: 'background:' + BG[c[0]] + (c[0] === 'Bills' ? ';color:#fff' : ''), onclick: () => listCat(c[0], s) }, h('span', {}, c[0]), h('span', { class: 'b' }, q(c[1])));
    if (cs.length) { box.append(h('div', { style: 'display:flex;gap:6px;height:' + (cs.length > 2 ? 126 : 110) + 'px' }, cs.slice(0, 2).map(blk))); if (cs.length > 5) box.append(h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:-8px' }, cs.slice(2).map(pl)));
      else if (cs.length > 2) box.append(h('div', { style: 'display:flex;gap:6px;margin-top:-8px;min-height:78px' }, blk(cs[2]), cs.length > 3 ? h('div', { style: 'flex:' + cs[0][1] * 0.6 + ' 1 0;min-width:142px;display:flex;flex-direction:column;gap:6px' }, cs.slice(3).map(pl)) : null)); }
  }
  const six = [5, 4, 3, 2, 1, 0].map((n) => K.summary(st, t, -n)), top = Math.max(1, ...six.map((x) => Math.max(x.any ? x.income : 0, x.spent)));
  box.append(h('div', { class: 'hist' }, h('div', { style: 'display:flex;justify-content:space-between;padding:0 4px;font-size:15px;line-height:20px' }, h('span', { class: 'b' }, 'Last 6 months'), h('span', { class: 'mut' }, 'green in, yellow out')),
    h('div', { class: 'bars' }, six.map((x, i) => h('button', { class: i - 5 === back ? 'on' : '', 'aria-label': x.c.name + ', income ' + q(x.any ? x.income : 0) + ', spent ' + q(x.spent), onclick: () => { back = i - 5; render(); } }, h('span', { class: 'p' }, h('i', { style: 'height:' + (x.any ? x.income / top * 70 : 0) + 'px;background:' + (x.any ? 'var(--g)' : 'var(--line)') }), h('i', { style: 'height:' + x.spent / top * 70 + 'px;background:' + (x.any ? 'var(--y)' : 'var(--line)') })), h('span', {}, x.c.name.slice(0, 3)))))));
  if (s.tx.length) box.append(h('div', {}, txList(s.tx)));
  return box;
}
function txList(tx) {
  let d = ''; const out = [];
  tx.map((x, i) => [x, i]).sort((a, b) => a[0].d === b[0].d ? b[1] - a[1] : a[0].d < b[0].d ? 1 : -1).forEach(([x]) => {
    if (x.d !== d) { d = x.d; const sum = tx.filter((y) => y.d === d && y.t === 'out').reduce((a, y) => a + y.amt, 0); out.push(h('div', { class: 'dayh' }, h('span', {}, K.cap(niceDay(d))), h('span', {}, sum ? Math.round(sum).toLocaleString('en-US') : ''))); }
    out.push(h('button', { class: 'tx', 'aria-label': 'Edit ' + x.name, onclick: () => edit(x) }, h('span', {}, x.name, h('br'), h('span', { class: 'mut sm' }, x.t === 'out' ? x.cat : x.t === 'save' ? 'Moved to savings' : x.use === 'save' ? 'Income, saved' : 'Income')), h('span', { class: 'b', style: x.t === 'out' ? '' : 'color:var(--g)' }, (x.t === 'in' ? '+' : '') + x.amt.toLocaleString('en-US'))));
  });
  return out;
}
function listCat(c, s) { sheet(c + ', ' + K.fmt(s.cats[c]), () => [h('div', {}, txList(s.tx.filter((x) => x.cat === c)))]); }
function calcTab() {
  const c = st.calc, box = h('div', { class: 'body' }), live = h('div', { style: 'display:flex;flex-direction:column;gap:14px' }), foot = h('div');
  box.append(h('div', { class: 'seg' }, [['grow', 'Savings'], ['cost', 'Expenses']].map((x) => h('button', { class: calc === x[0] ? 'on' : '', 'aria-pressed': String(calc === x[0]), onclick: () => { calc = x[0]; render(); } }, x[1]))), live);
  const upd = (k) => (v) => { c[k] = v; draw(); clearTimeout(upd.t); upd.t = setTimeout(save, 300); };
  function draw() {
    if (calc === 'grow') {
      const T = K.future(c.save, c.years, c.rate), put = c.save * 12 * c.years;
      live.replaceChildren(h('div', { style: 'padding:0 4px' }, h('div', { class: 'mut' }, 'In ' + c.years + (c.years === 1 ? ' year' : ' years') + ' you could have'), h('h1', { class: 'num' }, K.big(T))),
        h('div', { class: 'chart' + (c.years > 10 ? ' many' : ''), role: 'img', 'aria-label': 'Savings growing every year' }, Array.from({ length: c.years }, (_, i) => { const t = K.future(c.save, i + 1, c.rate), p = c.save * 12 * (i + 1); return h('div', {}, h('span', { style: 'height:' + (T ? Math.max(0, t - p) / T * 148 : 0) + 'px;background:var(--g)' }), h('span', { style: 'height:' + (T ? Math.min(p, t) / T * 148 : 0) + 'px;background:var(--y)' })); })),
        h('div', { class: 'key' }, h('div', {}, h('div', { class: 'sm mut' }, h('i', { style: 'background:var(--y)' }), 'You put in'), h('div', { class: 'b' }, K.big(put))), h('div', {}, h('div', { class: 'sm mut' }, h('i', { style: 'background:var(--g)' }), 'It grew by'), h('div', { class: 'b' }, K.big(Math.max(0, T - put))))));
    } else {
      const n = c.times * 52, y = c.price * n, cols = Math.ceil(Math.sqrt(n * 2.1)), half = K.future(y / 24, 5, 12);
      live.replaceChildren(h('div', { style: 'padding:0 4px' }, h('div', { class: 'mut' }, 'In one year this costs you'), h('h1', { class: 'num' }, K.fmt(y)), h('div', {}, n + ' times a year, ' + K.fmt(y / 12) + ' every month')),
        h('div', { class: 'dotsg', role: 'img', 'aria-label': 'One dot for every time in a year. The green half is what you could skip.' }, Array.from({ length: n }, (_, i) => h('i', { style: 'width:' + 99.9 / cols + '%;aspect-ratio:1;max-height:' + 172 / Math.ceil(n / cols) + 'px;background:' + (i >= n / 2 ? 'var(--g)' : 'var(--y)') }))));
      foot.replaceChildren(h('div', { class: 'green' }, 'Do it half as often and invest the rest at 12%. In 5 years you could have', h('div', { style: 'font-size:28px;line-height:36px;font-weight:600' }, K.big(half))));
    }
  }
  if (calc === 'grow') { box.append(slider('I save every month', c.save, 1000, 100000, 1000, K.fmt, upd('save'), 1e8), slider('For', c.years, 1, 30, 1, (v) => v + (v === 1 ? ' year' : ' years'), upd('years')), slider('Yearly return, like a mutual fund', c.rate, 0, 25, 1, (v) => v + '%', upd('rate'), 50), h('div', { class: 'mut', style: 'font-size:13px;line-height:18px;padding:0 4px' }, 'An estimate. Fund returns change and can be negative.')); }
  else box.append(slider('One time costs', c.price, 50, 5000, 50, K.fmt, upd('price'), 1e6), slider('Times a week', c.times, 1, 7, 1, String, upd('times')), foot);
  draw(); return box;
}
function sw(label, sub, on, set) { return h('label', { class: 'line' }, h('span', {}, label, sub ? [h('br'), h('span', { class: 'mut sm' }, sub)] : null), h('input', { type: 'checkbox', class: 'sw', checked: !!on, onchange: (e) => { set(e.target.checked); save(); } })); }
const lineB = (t, f, red) => h('button', { class: 'line', style: red ? 'color:var(--red)' : '', onclick: f }, t);
function setTab() {
  const box = h('div', { class: 'body' }), [H, M] = st.remind.time.split(':').map(Number), nice = (H % 12 || 12) + ':' + String(M).padStart(2, '0') + (H < 12 ? ' am' : ' pm');
  const time = h('input', { type: 'time', value: st.remind.time, 'aria-label': 'Reminder time', style: 'position:absolute;inset:0;opacity:0;width:100%;height:100%', onchange: (e) => { if (!e.target.value) return; st.remind.time = e.target.value; st.lastRemind = ''; pushRemind(); save(); render(); } });
  box.append(h('div', { class: 'yel' }, h('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, h('span', {}, 'Remind me every day at'), h('input', { type: 'checkbox', class: 'sw', 'aria-label': 'Daily reminder', checked: st.remind.on, onchange: (e) => { st.remind.on = e.target.checked; pushRemind(); save(); } })), h('div', { style: 'font-size:44px;line-height:52px;font-weight:600;letter-spacing:-1px' }, nice), h('div', { class: 'wrap', style: 'padding-top:6px' }, h('span', { class: 'pill', style: 'position:relative;background:#15171C;color:#fff;display:flex;align-items:center' }, 'Change time', time), N ? null : h('button', { class: 'pill', style: 'background:#15171C;color:#fff', onclick: calendar }, 'Add to Calendar'))));
  if (!N) box.append(h('div', { class: 'mut sm', style: 'padding:0 4px' }, 'The web version cannot send alerts. Tap "Add to Calendar" and your phone will remind you. Kanjoos also asks inside the chat.'));
  if (N) box.append(nativeAlerts());
  box.append(h('div', {}, h('div', { class: 'b' }, 'My month'), lineB('Change income, savings goal and payday', () => { tab = 'setup'; render(); })),
    h('div', {}, h('div', { class: 'b' }, 'My data'), h('div', { class: 'mut sm' }, 'It is only on this phone. Save a backup every week.'), lineB('Save a backup file', () => { share('kanjoos-backup-' + today() + '.json', 'application/json', JSON.stringify(st)); }), lineB('Restore from a backup', () => restore.click()), lineB('Export for Excel', () => share('kanjoos-' + today() + '.csv', 'text/csv', '\ufeff' + K.csv(st))),
      lineB('Delete everything', () => sheet('Delete everything?', (close) => [h('div', {}, 'All expenses, income and chat will be gone from this phone. You cannot undo this unless you have a backup.'), h('button', { class: 'bigb red', onclick: () => { close(); const th = st.theme; st = K.fresh(); st.theme = th; try { localStorage.removeItem(KEY); } catch (e) { } if (N) N.clearAll(); tab = 'chat'; back = 0; render(); } }, 'Delete everything')]), true)),
    h('div', {}, h('div', { class: 'b' }, 'Voice language'), h('div', { class: 'wrap', style: 'padding-top:8px' }, [['ur-PK', 'Urdu'], ['en-PK', 'English']].map((v) => h('button', { class: 'pill' + (st.voice === v[0] ? ' sel' : ''), 'aria-pressed': String(st.voice === v[0]), onclick: () => { st.voice = v[0]; save(); render(); } }, v[1])))));
  box.append(h('div', { class: 'mut sm', style: 'text-align:center;padding:8px 0' }, 'Kanjoos is for everyone.'));
  const restore = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => { try { const v = K.valid(JSON.parse(await e.target.files[0].text())); if (!v) throw 0; sheet('Use this backup?', (close) => [h('div', {}, 'It has ' + v.tx.length + ' records. It will replace what is on this phone now.'), h('button', { class: 'bigb', onclick: () => { close(); st = v; st.setup = true; save(); pushRemind(); tab = 'month'; render(); toast('Backup restored.'); } }, 'Use it')]); } catch (x) { toast('That file is not a Kanjoos backup.'); } e.target.value = ''; } });
  box.append(restore); return box;
}
async function share(name, type, text) {
  if (N) return N.shareFile(name, type, text);
  const f = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const u = URL.createObjectURL(f), a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
function calendar() { const t = st.remind.time.replace(':', '') + '00', d = today().replace(/-/g, ''); share('kanjoos-reminder.ics', 'text/calendar', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kanjoos//EN', 'BEGIN:VEVENT', 'UID:kanjoos-daily', 'DTSTAMP:' + d + 'T000000Z', 'DTSTART:' + d + 'T' + t, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:Kanjoos: what did you spend today?', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:What did you spend today?', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')); }

/* ---------- Android only ---------- */
function pushRemind() { if (N) N.setReminder(st.remind.on, ...st.remind.time.split(':').map(Number)); }
function nativeAlerts() {
  const on = N.alertsAllowed(), apps = JSON.parse(N.alertApps() || '[]');
  return h('div', {}, h('div', { class: 'b' }, 'Payment alerts'), on ? null : h('div', { class: 'mut sm', style: 'padding-bottom:8px' }, 'Kanjoos can write down payments from your bank and wallet alerts.'), on ? null : h('button', { class: 'pill dk', onclick: () => { tab = 'allow'; render(); } }, 'Turn on'),
    on && !apps.length ? h('div', { class: 'mut sm' }, 'On. When a bank or wallet app sends a payment alert, I will ask you in the chat before I read that app.') : null, apps.map((a) => sw(a.label, '', a.on, (v) => N.setAlertApp(a.pkg, v))), on ? lineB('Turn off alert reading', () => N.openAlertSettings()) : null);
}
function pull() {
  if (!N || !st.setup) return; let any = false;
  try { JSON.parse(N.newApps() || '[]').forEach((a) => { any = true; say(a.label + ' just sent a payment alert. Should I read payment alerts from it?', { acts: [['Yes, read them', 'app', { pkg: a.pkg, label: a.label, on: true }], ['No', 'app', { pkg: a.pkg, label: a.label, on: false }]] }); });
    JSON.parse(N.takeAlerts() || '[]').forEach((a) => { const p = K.parseAlert(a.text); if (p) { any = true; onAlert(p, a.label, K.day(new Date(a.time))); } }); } catch (e) { }
  if (any) { save(); if (!$('#layer').firstChild) render(true); }
}
window.onAlerts = pull;
function allowTab() {
  return h('div', { class: 'body' }, h('h1', { style: 'font-size:32px;line-height:38px;letter-spacing:-.7px;padding:0 4px' }, 'Let Kanjoos write down your payments'),
    [['What it reads', 'Kanjoos reads notifications from the bank and wallet apps you choose, to find the amount and shop. It does this even when the app is closed.'], ['What it skips', 'OTPs, personal messages and every app you do not choose are not saved.'], ['Where it stays', 'On this phone. Kanjoos does not send your alerts anywhere.']].map((x) => h('div', { style: 'background:var(--soft);border-radius:28px;padding:16px 20px' }, h('div', { class: 'b' }, x[0]), h('div', { class: 'mut' }, x[1]))),
    h('div', { style: 'margin-top:auto;display:flex;flex-direction:column;gap:8px' }, h('button', { class: 'bigb', onclick: () => { tab = 'chat'; N.openAlertSettings(); render(); } }, 'Agree and open settings'), h('button', { class: 'pill', style: 'background:none', onclick: () => { tab = 'chat'; render(); } }, 'Not now')));
}

/* ---------- start ---------- */
let seen = false;
function installTab() {
  return h('div', { class: 'body' }, h('div', { class: 'hero' }, face(130), h('h1', {}, 'Put Kanjoos on your iPhone'), h('div', { style: 'text-align:left;display:flex;flex-direction:column;gap:10px;width:100%' }, [['1', 'Tap the Share button in Safari', 'share'], ['2', 'Tap "Add to Home Screen"'], ['3', 'Open Kanjoos from your Home Screen']].map((x) => h('div', { class: 'row', style: 'min-height:56px;border-radius:28px;justify-content:flex-start' }, h('b', { style: 'width:20px' }, x[0]), h('span', { style: 'font-weight:400;white-space:normal;display:flex;align-items:center;gap:8px' }, x[1], x[2] ? ic(x[2], 22) : null)))), h('div', { class: 'mut sm' }, 'Do this before you start. Safari and the Home Screen app keep separate records.')), h('button', { class: 'pill', style: 'background:none', onclick: () => { seen = true; render(); } }, 'Use it in Safari anyway'));
}
function welcomeTab() { return h('div', { class: 'body', style: 'padding:0 20px calc(24px + env(safe-area-inset-bottom))' }, h('div', { class: 'hero' }, face(170), h('h1', {}, 'Paisa bachao, Kanjoos ban jao'), h('div', { class: 'mut', style: 'font-size:17px;line-height:25px' }, 'Just say what you spent.', h('br'), 'I keep the hisaab.')), h('button', { class: 'bigb', onclick: () => { tab = 'setup'; render(); } }, 'Start')); }
function setupTab() {
  const first = !st.setup, v = { income: st.income, goal: st.goal, payday: st.payday, spent: 0 }, out = h('div', { class: 'yel', style: 'display:flex;align-items:center;gap:16px' }), more = h('div');
  const calcu = () => Object.assign(K.fresh(), { income: v.income, goal: Math.min(v.goal, v.income), payday: v.payday, tx: first ? (v.spent ? [{ t: 'out', amt: v.spent, cat: 'Other', d: K.cycle(v, today(), 0).start }] : []) : st.tx });
  const draw = () => { const s = K.summary(calcu(), today(), 0); out.replaceChildren(face(84), h('div', {}, 'You can spend', h('div', { style: 'font-size:32px;line-height:38px;font-weight:600;letter-spacing:-.8px' }, K.fmt(s.left)), 'about ' + K.fmt(Math.floor(s.perDay / 10) * 10) + ' a day until ' + niceDay(s.c.end))); };
  const set = (k) => (x) => { v[k] = x; if (k === 'payday') ask(); draw(); };
  const ask = () => { const gone = K.diff(K.cycle(v, today(), 0).start, today()); if (first && gone > 1) { if (!more.firstChild) more.replaceChildren(own('Already spent since payday', 'spent', 0, 200000, 1000, K.fmt, 1e8)); } else { v.spent = 0; more.replaceChildren(); } };
  function own(l, k, a, b, s, f, hard) { const w = h('div'), mk = () => { const el = slider(l, v[k], a, b, s, f, set(k), hard); el.querySelector('button').onclick = null; return el; }; const put = () => { const el = mk(), old = el.querySelector('button'), nb = old.cloneNode(true); old.replaceWith(nb); el.querySelector('input').addEventListener('input', () => { nb.firstChild.textContent = f(v[k]); }); nb.addEventListener('click', () => typeNum(l, v[k], a, hard || b, (x) => { set(k)(x); put(); })); w.replaceChildren(el); }; put(); return w; }
  ask(); draw();
  return h('div', { class: 'body', style: 'gap:20px;padding:4px 20px calc(24px + env(safe-area-inset-bottom))' }, h('h1', { style: 'font-size:32px;line-height:38px;letter-spacing:-.7px' }, 'Set up your month'), h('div', { class: 'mut sm', style: 'margin-top:-12px' }, 'Slide, or tap a number to type it.'), own('I earn every month', 'income', 10000, 500000, 5000, K.fmt, 1e8), own('I want to save', 'goal', 0, 200000, 5000, K.fmt, 1e8), own('My salary comes on day', 'payday', 1, 31, 1, String), more, out,
    h('button', { class: 'bigb dk', style: 'margin-top:auto', onclick: () => { st.income = v.income; st.goal = Math.min(v.goal, v.income); st.payday = v.payday; if (first && v.spent) addTx({ t: 'out', amt: v.spent, name: 'Before Kanjoos', cat: 'Other', d: K.cycle(st, today(), 0).start, src: 'setup' }); st.setup = true; if (first) { st.lastRemind = today(); st.calc.save = Math.min(100000, Math.max(1000, st.goal || 1000)); } save(); pushRemind(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); tab = N && first && !N.alertsAllowed() ? 'allow' : 'chat'; if (N && first) N.askNotifications(); render(); } }, first ? 'Start' : 'Save'));
}
function isDark() { return st.theme ? st.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
function render(end) {
  const app = $('#app'), old = $('.body'), at = old && old.dataset.tab === tab ? old.scrollTop : 0, dark = isDark();
  document.documentElement.classList.toggle('dark', dark); $('meta[name=theme-color]').content = dark ? '#121317' : '#FFFFFF'; if (N) N.setDark(dark);
  const s = K.summary(st, today(), 0), inApp = st.setup && ['chat', 'month', 'calc', 'set'].includes(tab);
  const title = !st.setup ? '' : tab === 'chat' ? (s.leftToday >= 0 ? K.fmt(s.leftToday) + ' left today' : K.fmt(-s.leftToday) + ' over today') : { calc: 'Calculator', set: 'Settings' }[tab] || '';
  const m = K.cycle(st, today(), back);
  const head = tab === 'month' && inApp ? h('div', { class: 'months' }, h('button', { class: 'ic', 'aria-label': 'Month before', onclick: () => { back--; render(); } }, ic('left', 22)), h('div', { class: 't' }, m.name), h('button', { class: 'ic', 'aria-label': 'Month after', disabled: back >= 0, onclick: () => { back++; render(); } }, ic('right', 22))) : h('div', { class: 't' }, title);
  const top = h('div', { class: 'top' + (title || (tab === 'month' && inApp) ? '' : ' bare') }, head, h('button', { class: 'mode', 'aria-label': dark ? 'Switch to light mode' : 'Switch to dark mode', onclick: () => { st.theme = dark ? 'light' : 'dark'; save(); render(); } }, h('span', { class: dark ? '' : 'on' }, ic('sun', 20)), h('span', { class: dark ? 'on' : '' }, ic('moon', 20))));
  const body = !st.setup ? (iOS && !standalone && !seen && !N ? installTab() : tab === 'setup' ? setupTab() : welcomeTab()) : { chat: chatTab, month: monthTab, calc: calcTab, set: setTab, setup: setupTab, allow: allowTab }[tab]();
  body.dataset.tab = tab;
  app.replaceChildren(top, body, ...(inApp && tab === 'chat' ? [composer()] : []), ...(inApp ? [h('div', { class: 'nav' }, h('nav', { 'aria-label': 'Main' }, [['chat', 'Chat'], ['month', 'Month'], ['calc', 'Calculator'], ['set', 'Settings']].map((x) => h('button', { class: tab === x[0] ? 'on' : '', 'aria-label': x[1], 'aria-current': tab === x[0] ? 'page' : null, onclick: () => { tab = x[0]; back = 0; render(tab === 'chat'); } }, ic(x[0], 25)))))] : []));
  if (end || (tab === 'chat' && !old)) body.scrollTop = body.scrollHeight; else body.scrollTop = at;
}
function size() { const v = window.visualViewport; if (!v) return; const kb = innerHeight - v.height > 120; document.documentElement.style.setProperty('--vh', v.height + 'px'); document.documentElement.classList.toggle('kb', kb); if (kb) { scrollTo(0, 0); const l = $('#log'); if (l) l.scrollTop = l.scrollHeight; } }
if (window.visualViewport && !N) { visualViewport.addEventListener('resize', size); visualViewport.addEventListener('scroll', () => { if (document.documentElement.classList.contains('kb')) scrollTo(0, 0); }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { pull(); const r = reminder(); if (!$('#layer').firstChild && document.activeElement.id !== 'say' && !['setup', 'allow'].includes(tab)) render(r); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!st.theme) render(); });
addEventListener('storage', (e) => { if (e.key === KEY) { st = load(); render(); } });
setInterval(() => { if (!document.hidden && reminder() && tab === 'chat' && !$('#layer').firstChild && document.activeElement.id !== 'say') render(true); }, 30000);
window.goBack = () => { if ($('#layer').firstChild) { $('#layer').replaceChildren(); return true; } if (st.setup && tab !== 'chat') { tab = 'chat'; back = 0; render(true); return true; } return false; };
reminder(); render(true); pull();
if (!N && 'serviceWorker' in navigator && /^https:|^http:\/\/(localhost|127)/.test(location.href)) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
