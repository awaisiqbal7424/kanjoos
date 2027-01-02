/* Kanjoos: the screens. Money logic is in core.js. Everything is saved on this device, and in the person's account if they log in. */
(function () {
'use strict';
const K = window.K, N = window.KanjoosNative || null, NA = N && N.takeAlerts ? N : null, KEY = 'kanjoos', $ = (s) => document.querySelector(s);
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const BG = { Food: '#FFD02E', Transport: '#BFE3FF', Bills: '#0B6B4F', Shopping: '#FFB199', Family: '#E3D7FF', Health: '#BDEBD3', Personal: '#FFC2D9', Other: '#D9DCE3' };
document.documentElement.classList.toggle('ios', iOS && standalone);
let st = load(), tab = 'chat', calc = 'in', back = 0, pick = '', yearSeen = 0, busy = false, draft = '', saveOk = true;
const today = () => K.day(new Date());

function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return money0((s && K.valid(s)) || K.fresh()); } catch (e) { return K.fresh(); } }
/* the money logic counts in this person's currency from now on */
function money0(s) { K.setCur(s.cur); return s; }
/* every saved change to salary, goal, limit, bills or an old expense goes into the History by itself */
let shot = null;
function record() { K.setCur(st.cur); if (!st.setup) { shot = null; return; } const now = K.snap(st); if (shot) K.note(st, K.changes(shot, now), Date.now()); shot = now; }
function save() {
  record();
  st.chat = st.chat.slice(-200);
  if (st.setup) K.keepPlan(st, today());
  try { localStorage.setItem(KEY, JSON.stringify(st)); saveOk = true; }
  catch (e) { st.chat.forEach((m) => { delete m.img; }); try { localStorage.setItem(KEY, JSON.stringify(st)); saveOk = true; } catch (e2) { if (saveOk) toast('This phone could not save. Export a backup now.'); saveOk = false; } }
  later();
}
/* small helper: builds elements, always as text, never as HTML */
function h(tag, p, ...kids) {
  const e = document.createElement(tag);
  for (const k in p || {}) { const v = p[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v); }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
const P = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.500"/>', coin: '<circle cx="12" cy="12" r="8"/><path d="M9.500 8v8M14.500 8l-4.500 4 4.500 4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5h4"/>', spark: '<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z"/>', folder: '<path d="M5 7.5A2.5 2.5 0 0 1 7.5 5H10l2 2.5h4.5A2.5 2.5 0 0 1 19 10v6.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 16.5z"/>', lock: '<rect x="5.5" y="11" width="13" height="9" rx="3"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  out: '<path d="M13 5H8a2.5 2.5 0 0 0-2.5 2.5v9A2.5 2.5 0 0 0 8 19h5M11 12h9M17 8.5l3.5 3.5-3.5 3.5"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', down: '<path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 20h14"/>', upl: '<path d="M12 16V5M7.5 9L12 4.5 16.5 9M5 20h14"/>', grid: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M5 10h14M5 15h14M11 10v10"/>', bin: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>',
  chat: '<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/>', month: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 13h.01M12 13h.01M15 13h.01M9 17h.01M12 17h.01M15 17h.01"/>', set: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  up1: '<path d="M7 11v9M7 20H5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h2l4-7a2.2 2.2 0 0 1 2.2 2.6L12.6 10H18a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 16.800 20H7"/>', dn1: '<path d="M17 13V4M17 4h2a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-2l-4 7a2.2 2.2 0 0 1-2.2-2.600L11.400 14H6a2 2 0 0 1-2-2.400l1.200-6A2 2 0 0 1 7.200 4H17"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', menu: '<path d="M4 9h16M4 15h10"/>', pause: '<path d="M9 6v12M15 6v12" stroke-width="3.4"/>', pen: '<path d="M12 5H7.5A3.5 3.5 0 0 0 4 8.5v8A3.5 3.5 0 0 0 7.5 20h8a3.5 3.5 0 0 0 3.5-3.5V12"/><path d="M17.6 4.4a1.7 1.7 0 0 1 2.4 2.4l-7.6 7.6-3.1.7.7-3.1z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  cam: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.3-2h5.4L16 6h1.5A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M18.4 5.6l-1 1M6.6 17.4l-1 1"/>', moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  dots: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.6"/>', more: '<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3.6"/>', lines: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>', page: '<path d="M4.5 7h15M4.5 12h15M4.5 17h9"/>', add: '<rect x="4.5" y="4.5" width="15" height="15" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>', home: '<path d="M5 11l7-6 7 6v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18z"/>', globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.6 2.4 3.6 5 3.6 8s-1 5.6-3.6 8c-2.6-2.4-3.6-5-3.6-8s1-5.6 3.6-8z"/>', copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="3"/><path d="M15.5 8.5V7a2.5 2.5 0 0 0-2.5-2.5H7A2.5 2.5 0 0 0 4.5 7v6A2.5 2.5 0 0 0 7 15.5h1.5"/>',
  turn: '<path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7"/><path d="M19.5 4v4.5H15"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', flag: '<path d="M6 20.5V4.5M6 5c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>', send: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>', share: '<path d="M12 15V4M8 7.5L12 4l4 3.5M7 11H5.5v9h13v-9H17"/>'
};
function svg(inner, size, box) { const t = document.createElement('template'); t.innerHTML = '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 ' + (box || 24) + ' ' + (box || 24) + '" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; return t.content.firstChild; }
const ic = (n, s) => svg(P[n], s || 24);
/* the zipped wallet */
const WALLET = "<g stroke=\"none\"><path d=\"M112 168Q112 112 168 112H330Q378 112 384 160Z\" fill=\"#0A7A4D\"/><rect x=\"66\" y=\"146\" width=\"368\" height=\"272\" rx=\"74\" fill=\"#0FCB7B\"/></g><g transform=\"translate(176 226) rotate(8)\" stroke=\"none\"><path d=\"M-45.3 -8A46 46 0 1 0 45.3 -8Z\" fill=\"#fff\"/><path d=\"M-0.2 -8A23 23 0 1 0 36.2 -8Z\" fill=\"#15171C\"/><path d=\"M-50 -8H50\" stroke=\"#15171C\" stroke-width=\"15\" stroke-linecap=\"round\"/></g><g transform=\"translate(316 226) rotate(-8)\" stroke=\"none\"><path d=\"M-45.3 -8A46 46 0 1 0 45.3 -8Z\" fill=\"#fff\"/><path d=\"M-0.2 -8A23 23 0 1 0 36.2 -8Z\" fill=\"#15171C\"/><path d=\"M-50 -8H50\" stroke=\"#15171C\" stroke-width=\"15\" stroke-linecap=\"round\"/></g><g stroke=\"none\"><rect x=\"102\" y=\"296\" width=\"262\" height=\"46\" rx=\"23\" fill=\"#15171C\"/><rect x=\"118\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"139\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"160\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"181\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"202\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"223\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"244\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"265\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"286\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"307\" y=\"303\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"328\" y=\"317\" width=\"12\" height=\"18\" rx=\"4\" fill=\"#FFC400\"/><rect x=\"340\" y=\"288\" width=\"46\" height=\"62\" rx=\"16\" fill=\"#FFC400\" stroke=\"#15171C\" stroke-width=\"10\"/><path d=\"M363 350V372\" stroke=\"#15171C\" stroke-width=\"12\"/><circle cx=\"363\" cy=\"414\" r=\"56\" fill=\"#FFC400\" stroke=\"#15171C\" stroke-width=\"11\"/></g><g transform=\"translate(363 414) scale(2.55)\" fill=\"none\" stroke=\"#15171C\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M-6 -9V9M7 -9L-6 1.5M-1.5 -2.5L7 9\"/><path d=\"M0.5 -14.5V-11M0.5 11V14.5\"/></g>";
function face(size) { const e = svg(WALLET, size); e.setAttribute('viewBox', '56 96 388 388'); return e; }
let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3200); }

/* ---------- chat ---------- */
const say = (text, o) => { st.chat.push(Object.assign({ k: 1, text: K.unit(text), d: today() }, o)); };
const mine = (text, o) => { st.chat.push(Object.assign({ text, d: today() }, o)); };
function addTx(x) {
  const t = Object.assign({ id: K.uid(), d: today(), src: 'chat' }, x), b = t.t === 'out' && !t.bill && t.src !== 'setup' ? K.billFor(st, today(), t.name, t.amt, t.d) : null;
  if (b) { t.bill = b.id; if (b.dup) { t.t = 'pay'; delete t.cat; } }
  if (t.src !== 'setup' && t.t === 'out') kept('-n', (kept('-n') || 0) + 1);
  st.tx.push(t); return t;
}
const L = (e, u) => K.pick([].concat(st.lang === 'en' ? e : u), st.chat.length + st.tx.length);
function leftLine() {
  const s = K.summary(st, today(), 0);
  if (s.leftToday >= 0) return L([K.fmt(s.leftToday) + ' left for today.', 'Today you still have ' + K.fmt(s.leftToday) + '.'], ['Aaj ke liye ' + K.fmt(s.leftToday) + ' baqi hain.', 'Ab aaj ' + K.fmt(s.leftToday) + ' bache hain.']);
  return s.left > 0 ? L('That is ' + K.fmt(-s.leftToday) + ' over for today. The month still has ' + K.fmt(s.left) + '.', 'Aaj ' + K.fmt(-s.leftToday) + ' zyada ho gaye. Mahine ke ' + K.fmt(s.left) + ' baqi hain.') : L('You are over your whole month by ' + K.fmt(-s.left) + '.', 'Pura mahina ' + K.fmt(-s.left) + ' se over hai.');
}
function tease(list) {
  const from = K.addDays(today(), -6);
  for (const x of list) { if (x.name === 'Expense') continue; const n = st.tx.filter((t) => t.t === 'out' && t.d >= from && K.clean(t.name) === K.clean(x.name)).length; if (n >= 3 && x.cat !== 'Bills') return ' ' + L(x.name + ' again? That is ' + n + ' times in 7 days.', x.name + ' phir se? 7 din mein ' + n + ' dafa ho gaya.'); }
  return '';
}
/* a little sarcasm, never about health or family */
const JABS = { Food: [['Is the kitchen at home broken?', 'Ghar ka chulha kharab hai kya?'], ['Tomorrow, eat at home.', 'Kal ghar ka khana, theek hai?']], Transport: [['Walking is still free, you know.', 'Paidal chalna abhi bhi free hai.'], ['Where next, Dubai?', 'Agla stop kahan, Dubai?']], Shopping: [['Is there still space in your cupboard?', 'Almari mein jagah bachi hai?'], ['No more shopping this week.', 'Is hafte ab koi shopping nahi.']], Personal: [['Money well burned.', 'Wah, paison ko aag laga di.'], ['What is next, a yacht?', 'Agla plan kya hai, yacht?']], Other: [['Was that really needed?', 'Yeh waqai zaroori tha?']] };
function jab(x) { const l = JABS[x.cat]; return l && x.name !== 'Expense' ? ' ' + L(l.map((y) => y[0]), l.map((y) => y[1])) : ''; }
/* the phone's own replies (brain.js): which lines were used lately, and the hour of the day */
let usedLines = null, picked = [], said = [], aiSaid = false;
const mind = () => { if (!usedLines) { usedLines = kept('-said'); if (!Array.isArray(usedLines)) usedLines = []; } picked = []; said = []; return { used: usedLines, hour: new Date().getHours(), picked, said }; };
/* the last reply remembers which lines it was made of, for the thumbs */
const keepMind = () => { kept('-said', usedLines); };
const thumbs = () => { const m = st.chat[st.chat.length - 1]; if (m && m.k && picked.length) { m.l = picked.slice(0, 4); const j = roastOf(m); if (j) m.j = j; } if (m && m.k && aiSaid) m.ai = 1; aiSaid = false; picked = []; said = []; };
/* the punch line of this answer, if it is one to laugh about */
function roastOf(m) {
  const t = Brain.shareable(said), x = (m.rows || []).map((id) => st.tx.find((y) => y.id === id)).filter(Boolean).sort((a, b) => b.amt - a.amt)[0]; if (!t || Brain.worried(st) || (x && /^(Health|Family)$/.test(x.cat))) return null;
  const you = st.chat.slice(0, -1).reverse().find((y) => !y.k), own = x && m.rows.length === 1 && you && you.text && you.text.length <= 26 && /\d/.test(you.text) ? you.text : '';
  return x && x.name !== 'Expense' ? { t, n: Brain.short(x.name, 24).toLowerCase(), a: own || Brain.short(x.name, 16) + ', ' + K.fmt(x.amt) } : { t };
}
/* ---------- what it is told and taught, kept with the person's own records ---------- */
const keepKnow = (f) => { const x = { id: K.uid(), text: f.text.slice(0, 140), k: f.k, w: f.w ? K.cap(f.w) : '', at: today() }; st.know = st.know.filter((y) => K.clean(y.text) !== K.clean(x.text) && !(f.k === 'save' && y.k === 'save' && K.clean(y.w) === K.clean(f.w))).concat(x).slice(-60); return x; };
const teachWord = (a, b) => { delete st.words[a]; st.words[a] = b.slice(0, 120); };
/* true when the message was about remembering, forgetting or teaching */
function memory(text) {
  const w = Brain.taught(text); if (w) { teachWord(w[0], w[1]); say(L('Learned. "' + w[0] + '" means "' + w[1] + '". Use it any time.', 'Seekh liya. "' + w[0] + '" yani "' + w[1] + '". Ab aise bhi bol sakte ho.'), { acts: [[L('Undo', 'Wapas karo'), 'unteach', { a: w[0] }]] }); return true; }
  if (Brain.recall(text)) { const l = st.know.map((x) => x.text), n = Object.keys(st.words).length; say(l.length || n ? (l.length ? L('You told me:\n', 'Tumne mujhe bataya:\n') + l.slice(-10).map((x) => '- ' + x).join('\n') : '') + (n ? (l.length ? '\n' : '') + L('And I learned ' + n + (n === 1 ? ' word' : ' words') + ' from you.', 'Aur tumse ' + n + ' lafz seekhe.') : '') : L('Not much yet. Tell me things like "remember I eat out on Fridays" or "I am saving for a car".', 'Abhi zyada nahi. Mujhe batao, jaise "yaad rakhna main Friday ko bahar khata hoon" ya "gaari ke liye bacha raha hoon".'), l.length || n ? { acts: [[L('See or delete', 'Dekho ya hatao'), 'know']] } : null); return true; }
  const g = Brain.forgetWhat(text); if (g) { const k = K.clean(g).split(' ').filter((x) => x.length > 2), hit = st.know.filter((x) => k.length && k.every((y) => K.clean(x.text).includes(y))), pw = Brain.plain(g); if (hit.length || st.words[pw]) { st.know = st.know.filter((x) => !hit.includes(x)); delete st.words[pw]; say(L('Forgotten. I never heard it.', 'Bhool gaya. Jaise kabhi suna hi nahi.')); return true; } }
  const f = Brain.remember(text); if (!f) return false; if (f.no) { say(L('Please do not tell me that. Passwords, PINs and account numbers stay with you.', 'Yeh mujhe mat batao. Password, PIN aur account number sirf apne paas rakho.')); const u = st.chat[st.chat.length - 2]; if (u && !u.k) u.secret = 1; return true; }
  const x = keepKnow(f); say(f.k === 'save' ? L(x.w + '? Good. Next time you open me for nothing, I will mention it.', x.w + '? Acha hai. Ab faltu kharche pe main yaad dilaunga.') : f.k === 'like' ? L('Noted, you like ' + x.w.toLowerCase() + '. My zip is worried.', 'Yaad rakh liya, ' + x.w.toLowerCase() + ' pasand hai. Meri zip pareshan ho gayi.') : L('I will remember that.', 'Yaad rakh liya.'), { acts: [[L('Forget it', 'Bhool jao'), 'unknow', { id: x.id }]] }); return true;
}
/* "Kanjoos ko sikhao". Off until the person turns it on. Then a message it does not understand also goes to the maker, without name, numbers or links */
const myNames = () => (st.name || '') + ' ' + (me ? me.name : '');
function tellMaker(text, means) { if (!AI || !st.teach || !navigator.onLine || Brain.danger(text)) return; const x = Brain.mask(text, myNames()); if (x.length > 1) api('teach', { text: x, means: Brain.mask(means || '', myNames()), lang: st.lang }); }
function teachSwitch(v) {
  if (!v) { st.teach = false; save(); return render(); } render();
  sheet('Kanjoos ko sikhao?', (close) => [h('div', {}, 'When Kanjoos does not understand something you write, that one message goes to the maker, so it can learn for everyone.'), h('div', { class: 'mut sm' }, 'Your name, numbers and links are taken out. Names of other people can stay in, so be careful with those. Nothing else from your chats is sent. You can turn it off any time.'),
    h('button', { class: 'bigb', onclick: () => { st.teach = true; save(); close(); render(); } }, 'Turn it on')], 'Not now');
}
/* the person explains what they meant; it is remembered for them */
function teachSheet(text) {
  sheet(L('Teach Kanjoos', 'Kanjoos ko sikhao'), (close) => {
    const a = h('input', { value: text.slice(0, 120), maxlength: '120' }), b = h('input', { placeholder: L('for example: how much is left', 'jaise: kitne paise bache hain'), maxlength: '120' });
    return [field(L('You wrote', 'Tumne likha'), a), field(L('What it means, in simple words', 'Iska matlab, aasan lafzon mein'), b),
      h('button', { class: 'bigb', onclick: () => { const k = Brain.plain(a.value), v = b.value.trim(), t = a.value; if (!v) return b.focus(); if (!k || k === Brain.plain(v)) return toast(L('Write the meaning in other words.', 'Matlab doosre lafzon mein likho.')); teachWord(k, v); save(); tellMaker(t, v); close(); toast(L('Learned.', 'Seekh liya.')); send(t); } }, L('Remember it', 'Yaad rakho')),
      st.teach ? h('div', { class: 'mut sm' }, L('Teaching is on, so this also goes to the maker, without your name and numbers.', 'Sikhana on hai, is liye yeh Kanjoos banane wale ko bhi jayega, tumhare naam aur numbers ke baghair.')) : null];
  });
}
/* Settings: everything it knows, each with its own delete */
function knowSheet() {
  sheet('What Kanjoos learned', (close) => { const w = h('div', {}); const draw = () => { const ws = Object.keys(st.words), t = Object.keys(st.taste).length, row = (x, d) => h('div', { class: 'line' }, h('span', { style: 'overflow-wrap:anywhere;min-width:0' }, x), h('button', { class: 'pill', 'aria-label': 'Delete ' + x, onclick: () => { d(); save(); draw(); } }, 'Delete'));
    w.replaceChildren(...[st.know.length ? h('div', { class: 'b' }, 'You told me') : null, ...st.know.map((x) => row(x.text, () => { st.know = st.know.filter((y) => y !== x); })), ws.length ? h('div', { class: 'b', style: 'margin-top:12px' }, 'Your words') : null, ...ws.map((k) => row(k + ' = ' + st.words[k], () => { delete st.words[k]; })), t ? h('div', { class: 'b', style: 'margin-top:12px' }, 'Your taste in jokes') : null, t ? row(t + (t === 1 ? ' joke rated' : ' jokes rated'), () => { st.taste = {}; }) : null, !st.know.length && !ws.length && !t ? h('div', { class: 'mut' }, 'Nothing yet. Tell it "yaad rakhna main Friday ko bahar khata hoon", or rate a joke with the thumbs in the chat.') : null].filter(Boolean)); }; draw(); return [h('div', { class: 'mut sm' }, 'Saved with your own records, only for you.'), w]; }, 'Close');
}
/* only for the maker, inside Kanjoos stats: what it did not understand */
function lessons() {
  const w = h('div', {}, h('div', { class: 'b' }, 'Not understood, and reported replies'), h('div', { class: 'mut sm' }, 'Loading...')); let l = [];
  const draw = () => w.replaceChildren(...[h('div', { class: 'b' }, 'Not understood, and reported replies'), l.length ? null : h('div', { class: 'mut sm' }, 'Nothing yet. It fills up when people turn on "Kanjoos ko sikhao".'), ...l.map((x) => h('div', { class: 'line', style: 'min-height:60px' }, h('span', { style: 'overflow-wrap:anywhere;min-width:0' }, x.text, x.means || x.n > 1 ? [h('br'), h('span', { class: 'mut sm' }, (x.means ? 'means: ' + x.means : '') + (x.n > 1 ? (x.means ? ', ' : '') + x.n + ' times' : ''))] : null), h('button', { class: 'pill', 'aria-label': 'Remove ' + x.text, onclick: async () => { const q = await api('lessondone', { token: me.token, k: x.k }); if (q.s !== 200) return toast('Could not remove it. Try again.'); l = l.filter((y) => y !== x); draw(); } }, 'Remove')))].filter(Boolean));
  api('lessons', { token: me.token }).then((r) => { l = r.s === 200 ? r.j.list : []; draw(); if (r.s !== 200) w.lastChild.textContent = 'Could not load this. Check your internet.'; }); return w;
}
function spend(list, src, lead) {
  const add = list.map((x) => addTx({ t: 'out', amt: x.amt, name: x.name, cat: x.cat, d: x.d || today(), src: src || 'chat', items: x.items, rc: x.rc }));
  const paid = add.length === 1 && add[0].bill && st.bills.find((b) => b.id === add[0].bill); if (paid) return say(billLine(add[0], paid), { rows: [add[0].id] });
  if (src === 'chat') { const b = Brain.spend(st, today(), add, mind()); keepMind(); return say((lead || '') + b.text, { rows: add.map((x) => x.id), ask: b.known ? undefined : 1 }); }
  const past = add.every((x) => x.d !== today());
  say((lead || '') + (add.length > 2 ? L('Got all ' + add.length + '. ', 'Sab likh liye. ') : add.length > 1 ? L(['Got both. ', 'Wrote them down. '], ['Dono likh liye. ', 'Theek hai, likh liya. ']) : L(['Got it. ', 'Written down. ', 'OK, noted. '], ['Likh liya. ', 'Theek hai, note kar liya. ', 'Ho gaya. '])) + (past ? L('I put it on ' + niceDay(add[0].d) + '. ', niceDay(add[0].d) + ' mein daal diya. ') : '') + leftLine() + (tease(add) || (src === 'chat' && add.length === 1 ? jab(add[0]) : '')), { rows: add.map((x) => x.id) });
}
/* ---------- monthly bills and daily limit ---------- */
const nth = (d) => d + (d > 3 && d < 21 ? 'th' : ['th', 'st', 'nd', 'rd'][d % 10] || 'th');
function billLine(x, b) {
  const s = K.summary(st, today(), 0), gap = x.amt - b.amt, rest = s.bills.filter((y) => !y.paid && !y.dup && !y.later);
  return L(b.name + ' paid, ' + K.fmt(x.amt) + '. ' + (b.dup ? 'I did not count it again, your card shopping is already written. ' : gap > 0 ? 'That is ' + K.fmt(gap) + ' more than planned, who left the lights on? ' : gap < 0 ? K.fmt(-gap) + ' less than planned, I am proud. ' : 'It was already set aside, so today is safe. '), b.name + ' ho gaya, ' + K.fmt(x.amt) + '. ' + (b.dup ? 'Dobara nahi gina, card ki shopping pehle hi likhi hui hai. ' : gap > 0 ? K.fmt(gap) + ' zyada aaya, AC ne maza kiya lagta hai. ' : gap < 0 ? K.fmt(-gap) + ' kam aaya, shabash! ' : 'Pehle hi alag rakha tha, aaj ka budget safe hai. '))
    + (rest.length ? L('Still to pay: ', 'Abhi baqi: ') + rest.map((y) => y.name).join(', ') + '.' : L('All bills are done this month.', 'Is mahine ke saare bills khatam.'));
}
function payBill(id, amt) { const b = st.bills.find((x) => x.id === id); if (!b) return null; return addTx({ t: b.dup ? 'pay' : 'out', amt, name: b.name, cat: b.dup ? undefined : K.category(b.name, st.learn) === 'Family' ? 'Family' : 'Bills', bill: b.id }); }
function billAdded(b) {
  /* already written this month? then it is paid */
  const c = K.cycle(st, today(), 0), old = st.tx.find((x) => x.t === 'out' && !x.bill && x.d >= c.start && x.d < c.end && (K.billFor(st, today(), x.name, x.amt, x.d) || {}).id === b.id); if (old) old.bill = b.id; b.from = old ? '' : K.startsWhen(st, today(), b.day); return old;
}
/* asks for rent and bills in one go, saves what is told, asks for what is missing, then goes on with the plan */
const low = (l) => { const a = l.map((x) => (x === 'Rent' ? 'rent' : x.replace(/ bill$/, '').toLowerCase())); return a.length > 1 ? a.slice(0, -1).join(', ') + L(' and ', ' aur ') + a[a.length - 1] : a[0]; };
function askBills(want, any, plan, lead) {
  const eg = K.eg(L('Write them together, like "rent 30000, bijli 8000, gas 2000". A guess is fine.', 'Ek saath likh do, jaise "rent 30000, bijli 8000, gas 2000". Andaza bhi chalega.')), rent = want.includes('Rent') || (any && !want.length && !st.bills.some((b) => b.name === 'Rent')), rest = want.filter((x) => x !== 'Rent');
  say((lead || '') + (any || (rent && !want.length) ? (rent ? L('How much is the rent? And which bills do you pay: ', 'Rent kitna hai? Aur bills kaun kaun se hain: ') : L('Which bills do you pay: ', 'Bills kaun kaun se hain: ')) + (rest.length ? low(rest) : L('electricity, gas, internet, phone', 'bijli, gas, internet, phone')) + '? ' + eg : want.length > 1 ? L('How much is each every month: ' + low(want) + '? ', 'Har mahine kitna jata hai: ' + low(want) + '? ') + eg : L('How much is the ' + low(want) + ' every month? A guess is fine.', K.cap(low(want)) + ' har mahine kitna jata hai? Andaza bhi chalega.')), { acts: want.length && !any ? undefined : [[L('I have no bills', 'Koi bill nahi'), 'ask', L('no bills', 'koi bill nahi')]] });
  st.ctx = { ask: 'bills', want: rent && !want.includes('Rent') ? ['Rent'].concat(want) : want, plan };
}
function setBills(r, ctx) {
  const got = r.list.map((x) => { const old = st.bills.find((b) => K.clean(b.name) === K.clean(x.name)), b = old || { id: K.uid(), name: x.name, amt: x.amt, day: 0 }; if (old) old.amt = x.amt; else st.bills.push(b); billAdded(b); return b; }), all = st.bills.filter((b) => !b.dup).reduce((a, b) => a + b.amt, 0), names = got.map((b) => b.name), want = [...new Set((ctx.want || []).concat(r.more || []))].filter((k) => !names.includes(k)), free = ['Bijli bill', 'Gas bill', 'Internet bill', 'Phone bill', 'School fees'].filter((k) => !st.bills.some((b) => K.kindsIn(K.clean(b.name)).includes(k))).slice(0, 3);
  const rich = st.income + K.extra(st), head = L('Written: ', 'Likh liya: ') + (r.pay ? 'Salary ' + K.fmt(r.pay) + ', ' : '') + got.map((b) => b.name + ' ' + K.fmt(b.amt)).join(', ') + '. ' + (rich && all > rich ? L('That is more than you earn, ' + K.fmt(all) + ' a month. Check the numbers.', 'Yeh to income se bhi zyada hai, ' + K.fmt(all) + ' mahina. Zara numbers dekh lo.') : L('I hide ' + K.fmt(all) + ' every month for bills, do not even look at it.', 'Har mahine ' + K.fmt(all) + ' bills ke liye chupa ke rakhunga, udhar dekhna bhi mat.')) + ' ';
  if (want.length) say(head + L('And the ' + low(want) + ', how much?', 'Aur ' + low(want) + ' kitna?')); else say(head + (free.length ? L('Any other bill: ' + low(free) + '?', 'Aur koi bill hai: ' + low(free) + '?') : L('Any other bill?', 'Aur koi bill hai?')), { acts: [[L('That is all', 'Bas itne hi'), 'ask', L('that is all', 'bas itne hi')]] });
  st.ctx = { ask: 'bills', want, plan: ctx.plan };
}
function billsSay() {
  const s = K.summary(st, today(), 0); if (!s.bills.length) return L('You have no monthly bills yet. Say it like this: "har mahine 30000 rent".', 'Abhi koi monthly bill nahi likha. Aise bolo: "har mahine 30000 rent dena hota hai".');
  const no = s.bills.filter((b) => !b.paid && !b.later);
  return no.length ? L('Still to pay: ', 'Yeh baqi hain: ') + no.map((b) => b.name + ' ' + K.fmt(b.amt) + (b.day ? ' (' + (st.lang === 'en' ? nth(b.day) : b.day + ' tareekh') + ')' : '')).join(', ') + '. ' + (s.reserved ? L('I have set aside ' + K.fmt(s.reserved) + ' for them, hands off.', 'In ke liye ' + K.fmt(s.reserved) + ' alag rakhe hain, haath mat lagana.') : '') : L('All bills are paid. Who are you?', 'Saare bills de diye. Yeh tum hi ho na?');
}
const longDay = (d) => K.toDate(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
function topDaySay() {
  let o = 0, b = K.byDay(st, today(), 0); if (!b.top) { o = -1; b = K.byDay(st, today(), -1); } if (!b.top) return say(L('Nothing written yet, so no day to blame.', 'Abhi kuch likha hi nahi, kis din ko ilzaam doon?'));
  const l = st.tx.filter((x) => x.t === 'out' && x.d === b.top && !x.bill && x.cat !== 'Bills').sort((x, y) => y.amt - x.amt), n = Object.keys(b.days).length;
  say(L((o ? 'Last month: ' : '') + longDay(b.top) + '. You burned ' + K.fmt(b.amt) + ', mostly on ' + l[0].name + (n === 1 ? '. It is the only day you wrote anything.' : '.'), (o ? 'Pichle mahine: ' : '') + longDay(b.top) + '. Us din ' + K.fmt(b.amt) + ' uraye, sab se zyada ' + l[0].name + ' par' + (n === 1 ? '. Waise abhi yehi aik din likha hua hai.' : '.')), { rows: l.slice(0, 3).map((x) => x.id) });
}
function onDaySay(d) {
  const l = st.tx.filter((x) => x.t === 'out' && x.d === d), sum = l.reduce((a, x) => a + x.amt, 0);
  say(l.length ? L('On ' + longDay(d) + ' you spent ' + K.fmt(sum) + (l.length > 1 ? ', in ' + l.length + ' goes.' : '.'), longDay(d) + ' ko ' + K.fmt(sum) + ' kharch kiye' + (l.length > 1 ? ', ' + l.length + ' dafa mein.' : '.')) : L('Nothing written for ' + longDay(d) + '.', longDay(d) + ' ko kuch nahi likha.'), { rows: l.slice(-6).map((x) => x.id) });
}
/* the month as a calendar: darker means more spent */
function dayCard() {
  const b = K.byDay(st, today(), back), t = today(), first = (K.toDate(b.c.start).getDay() + 6) % 7, n = b.c.days, short = (v) => v >= 100000 ? Math.round(v / 1000) + 'k' : v >= 1000 ? (v / 1000).toFixed(v < 10000 ? 1 : 0).replace('.0', '') + 'k' : String(Math.round(v)); if (!b.top) return null;
  const open = (d) => sheet(longDay(d), () => { const l = st.tx.filter((x) => x.d === d); return [l.length ? h('div', {}, txList(l)) : h('div', {}, 'Nothing written on this day.')]; }, 'Close');
  return h('div', { class: 'due', style: 'padding:14px 12px' }, h('div', { style: 'display:flex;justify-content:space-between;padding:0 6px 8px' }, h('span', { class: 'b' }, 'Day by day'), h('span', { class: 'mut sm' }, 'without monthly bills')),
    h('div', { class: 'cal' }, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => h('span', { class: 'cw' }, x)), Array.from({ length: first }, () => h('span')), Array.from({ length: n }, (_, i) => { const d = K.addDays(b.c.start, i), v = b.days[d] || 0; return h('button', { class: 'cd' + (d === b.top ? ' best' : v ? ' has' : '') + (d === t ? ' now' : ''), disabled: d > t, style: v && d !== b.top ? 'background:color-mix(in srgb,var(--y) ' + Math.round(18 + 62 * v / b.amt) + '%,var(--bg))' + (v / b.amt > 0.45 ? ';color:#15171C' : '') : '', 'aria-label': longDay(d) + (v ? ', ' + K.fmt(v) : ', nothing'), onclick: () => open(d) }, h('span', {}, K.toDate(d).getDate()), h('small', {}, v ? short(v) : '')); })),
    h('button', { class: 'line', style: 'padding:0 6px', onclick: () => open(b.top) }, h('span', {}, h('span', { class: 'mut sm' }, 'Most expensive day'), h('br'), longDay(b.top)), h('span', { class: 'b' }, K.fmt(b.amt))));
}
function limitSay() {
  const s = K.summary(st, today(), 0); if (!s.mine) return L('Your daily limit is on Auto, about ' + K.fmt(K.low(s.auto)) + ' a day.', 'Daily limit Auto par hai, roz ke taqreeban ' + K.fmt(K.low(s.auto)) + '.');
  return L('Your daily limit is ' + K.fmt(st.limit) + '. ', 'Daily limit ' + K.fmt(st.limit) + ' hai. ') + (s.short ? L('But at that speed your money ends ' + s.short + (s.short === 1 ? ' day' : ' days') + ' before ' + (st.byPay ? 'payday' : 'the month does') + '.', 'Lekin is speed se paise ' + (st.byPay ? 'payday' : 'mahine') + ' se ' + s.short + ' din pehle khatam ho jayenge.') : L('Now stay under it.', 'Ab is ke andar rehna.'));
}
/* when a bill is due in the next 2 days or late, ask once a month */
function nudge() {
  if (!st.setup) return false; const s = K.summary(st, today(), 0), b = s.bills.find((x) => !x.paid && x.due && x.late >= -2 && st.nudged[x.id] !== s.c.start); if (!b) return false;
  st.nudged[b.id] = s.c.start; const w = b.late > 0 ? L('was due ' + b.late + (b.late === 1 ? ' day' : ' days') + ' ago', b.late + ' din pehle dena tha') : b.late === 0 ? L('is due today', 'aaj dena hai') : L('is due ' + (b.late === -1 ? 'tomorrow' : 'in 2 days'), b.late === -1 ? 'kal dena hai' : '2 din mein dena hai');
  say(L(b.name + ' ' + w + ', about ' + K.fmt(b.amt) + '. Paid it?', b.name + ' ' + w + ', taqreeban ' + K.fmt(b.amt) + '. De diya?'), { acts: billActs(b) }); return true;
}
const billActs = (b) => [[L('Paid ' + K.fmt(b.amt), 'Haan, ' + K.fmt(b.amt)), 'paybill', { bill: b.id, amt: b.amt }], [L('Different amount', 'Amount alag hai'), 'askbill', { bill: b.id }], [L('Not yet', 'Abhi nahi'), 'hide']];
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
let spokeIn = '', watch = null, thinking = 0, asked = false, halt = null;
function send(text) {
  text = K.roman(text).trim(); if (!text) return;
  st.lang = K.lang(text) || spokeIn || st.lang; st.voice = st.lang === 'en' ? 'en-PK' : 'ur-PK'; spokeIn = ''; mine(text); thinking++; asked = false; save(); render(true);
  setTimeout(async () => { picked = []; said = []; aiSaid = false; try { await reply(text); } finally { thumbs(); thinking--; save(); render(true); } }, AI && st.ai ? 30 : 380);
}
const YES = /^(yes|yep|yeah|ok|okay|sure|do it|han|haan|haa|ha|hanji|haanji|han ji|haan ji|ji|ji haan|ji han|theek hai|kar do|kardo|kar de|confirm|pakka|bilkul)\b[ .!]*(kar do|kardo|kar de|ji|please|delete|hatao)?[.! ]*$/i, NO = /^(no|nope|nah|nahi|nahin|nai|na|rehne do|cancel|mat karo|chhoro|choro)\b[ .!]*(rehne do|mat karo)?[.! ]*$/i;
async function reply(text) {
  /* "han" or "nahi" answers the buttons of the last message, like tapping them */
  const q = st.chat.slice(0, -1).reverse().find((x) => x.text), acts = q && q.k && q.acts;
  if (acts) {
    const go = ['reset', 'restore', 'del', 'did', 'paybill', 'report'].includes(acts[0][1]) ? acts[0] : null, stop = acts.find((a) => a[1] === 'hide' || a[1] === 'nope');
    const pick = go && YES.test(text.trim()) ? go : go && stop && NO.test(text.trim()) ? stop : null;
    if (pick) { const n = st.chat.length; act(q, pick[1], pick[2]); if (st.chat.length === n) say(L('OK, nothing changed.', 'Theek hai, kuch nahi badla.')); return; }
  }
  const n = st.chat.length, r = await replyLocal(text);
  /* the record is already saved by the app; the AI only words the answer */
  if (r && r !== 'talk' && st.chat.length > n && st.chat[n].ask) { const m = st.chat[n]; delete m.ask; if (!canAI()) return; if (AI && st.ai && !asked && navigator.onLine) { m.wait = 1; save(); render(true); } const a = await askAI(text, m.text); delete m.wait; if (a && noAsk(a.reply)) { m.text = noAsk(a.reply); picked = []; said = []; } }
}
/* ---------- start again, with a way back ---------- */
function askReset(only) {
  const n = st.tx.length;
  if (only) return say(L('Delete all ' + n + ' records? Your salary, goal and bills stay.', 'Saare ' + n + ' records hata doon? Salary, goal aur bills rahenge.'), { acts: [[L('Yes, delete records', 'Haan, records hatao'), 'reset', 'tx'], [L('No', 'Nahi'), 'hide']] });
  say(L('Everything to zero? Salary, savings goal, bills, limit and ' + n + (n === 1 ? ' record' : ' records') + ', all gone. Sure?', 'Sab kuch zero? Salary, goal, bills, limit aur ' + n + (n === 1 ? ' record' : ' records') + ', sab. Pakka?'), { acts: [[L('Yes, all to zero', 'Haan, sab zero'), 'reset', 'all'], [L('Only my records', 'Sirf records'), 'reset', 'tx'], [L('No', 'Nahi'), 'hide']] });
}
function reset(what) {
  const c = (x) => JSON.parse(JSON.stringify(x)), a = K.snap(st), sum = st.tx.filter((x) => x.t === 'out').reduce((q, x) => q + x.amt, 0), n = st.tx.length;
  st.trash = { at: Date.now(), data: c({ tx: st.tx, income: st.income, goal: st.goal, extras: st.extras, bills: st.bills, limit: st.limit, plans: st.plans, nudged: st.nudged }) };
  st.tx = []; st.plans = {}; if (what === 'all') Object.assign(st, { income: 0, goal: 0, extras: [], bills: [], limit: 0, nudged: {} });
  a.t = []; const b = K.snap(st); K.note(st, (n ? [['All ' + n + ' records', K.fmt(sum) + ' spent', 'Deleted']] : []).concat(K.changes(a, b)), Date.now()); shot = b;
  say(what === 'all' ? L('Done, everything is zero now. A clean wallet, let us keep it that way. What is your salary?', 'Ho gaya, ab sab kuch zero hai. Bilkul saaf batwa! Ab batao, salary kitni hai?') : L('Done. All ' + n + ' records are gone. Salary, goal and bills are the same.', 'Ho gaya. Saare ' + n + ' records hata diye. Salary, goal aur bills wahi hain.'), { acts: [[L('Bring it back', 'Wapas lao'), 'restore']] });
  st.ctx = what === 'all' ? { ask: 'salary' } : null;
}
function restore() {
  if (!st.trash) return say(L('There is nothing to bring back.', 'Wapas lane ko kuch nahi hai.'));
  const v = K.valid(Object.assign({}, st, st.trash.data, { trash: null })), a = K.snap(st); if (!v) return;
  /* anything written after the reset is kept too */
  const ids = new Set(v.tx.map((x) => x.id)), later = st.tx.filter((x) => !ids.has(x.id));
  for (const k of ['income', 'goal', 'extras', 'bills', 'limit', 'plans', 'nudged']) st[k] = v[k]; delete st.asked; st.tx = v.tx.concat(later); delete st.trash; st.ctx = null;
  const b = K.snap(st); a.t = b.t = []; K.note(st, [['Records brought back', '', v.tx.length + ' records']].concat(K.changes(a, b)), Date.now()); shot = K.snap(st);
  say(L('Everything is back, all ' + v.tx.length + ' records. ', 'Sab kuch wapas aa gaya, ' + v.tx.length + ' records. ') + leftLine());
}
/* ---------- chats ---------- */
const titleOf = (m) => K.cap(((m.find((x) => !x.k && x.text) || {}).text || 'New chat').replace(/\s+/g, ' ').slice(0, 60));
/* the open chat goes into the list, so nothing is lost */
function shelve() {
  const m = st.chat.filter((x) => x.text).map((x) => ({ k: x.k, secret: x.secret, text: x.text, d: x.d, rows: x.rows }));
  if (m.some((x) => !x.k)) { st.old.push({ at: Date.now(), title: titleOf(m), m: m.slice(-60) }); st.old = st.old.slice(-40); }
  stopVoice('drop'); if (writing) writing.stop(); st.chat = []; st.ctx = null; draft = '';
}
function newChat() { if (thinking || busy) return toast('One moment, Kanjoos is still answering.'); shelve(); tab = 'chat'; save(); render(true); }
function openChat(c) { if (thinking || busy) return toast('One moment, Kanjoos is still answering.'); shelve(); st.old = st.old.filter((x) => x !== c); st.chat = c.m; tab = 'chat'; save(); render(true); }
let shutDrawer = null;
function drawer() {
  if ($('#layer').firstChild) return; const root = document.documentElement, layer = $('#layer'); let find = '', del = false, x0 = null; const list = h('div', { class: 'dlist' });
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const shut = (then) => { shutDrawer = null; document.removeEventListener('keydown', esc); root.classList.replace('drawer', 'dend'); setTimeout(() => { root.classList.remove('dend'); layer.replaceChildren(); if (then) then(); }, 280); };
  const esc = (e) => { if (e.key === 'Escape') shut(); }, hit = (c) => !find || (c.title + ' ' + c.m.map((x) => x.text).join(' ')).toLowerCase().includes(find);
  const draw = () => {
    const now = st.chat.some((x) => !x.k) && hit({ title: '', m: st.chat.filter((x) => x.text) }) ? h('button', { class: 'dc on', 'aria-current': 'true', onclick: () => shut() }, titleOf(st.chat)) : null;
    const old = st.old.slice().reverse().filter(hit).map((c) => h('div', { class: 'dr' }, h('button', { class: 'dc', onclick: () => shut(() => openChat(c)) }, c.title), del ? h('button', { class: 'ic', 'aria-label': 'Delete ' + c.title, onclick: () => { st.old = st.old.filter((x) => x !== c); if (!st.old.length) del = false; save(); draw(); } }, ic('x', 20)) : null));
    list.replaceChildren(h('div', { class: 'dh' }, h('span', {}, 'Recents'), st.old.length ? h('button', { onclick: () => { del = !del; draw(); } }, del ? 'Done' : 'Edit') : null), ...[now].concat(old).filter(Boolean), ...(now || old.length ? [] : [h('div', { class: 'mut', style: 'padding:10px 8px' }, find ? 'No chat has these words.' : 'Your chats will show here.')]));
  };
  const q = h('input', { placeholder: 'Search', 'aria-label': 'Search chats', enterkeyhint: 'search', autocomplete: 'off', oninput: (e) => { find = e.target.value.trim().toLowerCase(); draw(); } });
  const box = h('div', { class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Chats', tabindex: '-1' }, h('div', { class: 'dt' }, h('span', {}, 'Kanjoos'), h('button', { class: 'mode', 'aria-label': isDark() ? 'Switch to light mode' : 'Switch to dark mode', onclick: (e) => { const b = e.currentTarget; st.theme = isDark() ? 'light' : 'dark'; save(); render(); b.firstChild.replaceChildren(ic(isDark() ? 'sun' : 'moon', 19)); } }, h('span', {}, ic(isDark() ? 'sun' : 'moon', 19)))), list,
    h('div', { class: 'db' }, h('button', { class: 'rb', 'aria-label': 'Open settings', onclick: () => shut(() => { tab = 'set'; back = 0; render(); }) }, ic('set', 22)), q, h('button', { class: 'rb pen', 'aria-label': 'New chat', onclick: () => shut(newChat) }, ic('pen', 22))));
  const wrap = h('div', { class: 'dwrap', onclick: (e) => { if (e.target === wrap) shut(); } }, box);
  wrap.addEventListener('touchstart', (e) => { x0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  wrap.addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (x0 && x0[0] - t.clientX > 60 && Math.abs(t.clientY - x0[1]) < 50) shut(); x0 = null; }, { passive: true });
  draw(); layer.replaceChildren(wrap); shutDrawer = shut; document.addEventListener('keydown', esc); void box.offsetWidth; root.classList.add('drawer'); box.focus({ preventScroll: true });
}
/* swipe right on the chat opens the list too */
let sw0 = null;
addEventListener('touchstart', (e) => { const t = e.touches[0]; sw0 = tab === 'chat' && st.setup && e.target.closest && e.target.closest('.body') ? [t.clientX, t.clientY] : null; }, { passive: true });
addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (sw0 && t.clientX - sw0[0] > 70 && Math.abs(t.clientY - sw0[1]) < 45) drawer(); sw0 = null; }, { passive: true });
const ASK = () => [[L('How am I doing?', 'Mera kya haal hai?'), 'ask', L('How am I doing?', 'mera hisab batao')], [L('Where does my money go?', 'Paise kahan ja rahe hain?'), 'ask', L('Where does my money go?', 'paise kahan ja rahe hain?')], [L('How can I save more?', 'Kaise bachaun?'), 'ask', L('How can I save more?', 'paise kaise bachaun?')]];
const find = (id) => st.tx.find((x) => x.id === id);
const last = () => st.chat[st.chat.length - 1];
/* after saving, ask one small question so the record is useful */
function follow(x) {
  if (x.bill) return;
  const m = last();
  if (x.name === 'Expense') { m.text += ' ' + L('What was it for?', 'Kis cheez ka tha?'); st.ctx = { ask: 'name', id: x.id }; }
  else if (x.cat === 'Food' && K.plainFood(x.name)) { m.text += ' ' + L('Was it lunch or dinner?', 'Lunch tha ya dinner?'); m.acts = ['Nashta', 'Lunch', 'Dinner', 'Snacks'].map((k) => [k === 'Nashta' ? L('Breakfast', k) : k, 'meal', { id: x.id, meal: k }]); st.ctx = { ask: 'meal', id: x.id }; }
  else if (x.cat === 'Food' && K.onlyMeal(x.name)) askPlace(x);
  else if (x.cat === 'Other' && !st.learn[K.clean(x.name).split(' ')[0]]) { m.text += ' ' + L('Where should I put ' + x.name + '?', x.name + ' ko kis mein daalun?'); m.acts = K.CATS.map((c) => [c, 'cat', { id: x.id, c }]); }
}
function askPlace(x) { const m = last(); m.text += ' ' + L('Where did you eat?', 'Kahan khaya?'); m.acts = [[L('Home', 'Ghar'), 'place', { id: x.id, place: 'Ghar' }], ['Restaurant', 'place', { id: x.id, place: 'Restaurant' }], ['Foodpanda', 'place', { id: x.id, place: 'Foodpanda' }], ['Office', 'place', { id: x.id, place: 'Office' }], [L('Skip', 'Rehne do'), 'hide']]; st.ctx = { ask: 'place', id: x.id }; }
function setMeal(id, meal) { const x = find(id); if (!x) return; x.name = meal; x.cat = 'Food'; say(L(meal + ', nice.', 'Acha, ' + meal.toLowerCase() + '.'), { rows: [x.id] }); askPlace(x); }
function setPlace(id, place) { const x = find(id); if (!x) return; place = place.replace(/\b[bcdfghjklmnpqrstvwxz]{2,4}\b/gi, (w) => w.toUpperCase()); x.name = (K.plainFood(x.name) ? 'Khana' : x.name.split(',')[0]) + ', ' + place; st.ctx = null; say(place === 'Ghar' ? L('Home food, my favourite. Cheap!', 'Ghar ka khana, sab se acha aur sasta!') : L('OK, ' + place + '. ', 'Theek hai, ' + place + '. ') + leftLine(), { rows: [x.id] }); }
const TALK = ['say', 'hello', 'top', 'advice', 'forecast', 'average', 'compare', 'summary', 'savings', 'earned', 'plan'];
/* the newest answer that wrote something, and how long ago */
function lastBatch() { for (let i = st.chat.length - 1, n = 0; i >= 0 && n < 16; i--, n++) { const m = st.chat[i]; if (!m.k) continue; const rows = (m.rows || []).filter((id) => find(id)); if (rows.length && !m.list) return { rows, ago: n }; if (m.bl && st.bills.some((b) => b.id === m.bl)) return { rows: [], bill: m.bl, ago: n }; } return { rows: [], ago: 99 }; }
/* out of the records, with one tap to bring it back */
function dropRows(ids, joke) {
  const l = st.tx.filter((x) => ids.includes(x.id)); if (!l.length) return false; st.tx = st.tx.filter((x) => !l.includes(x)); const sum = l.reduce((a, x) => a + x.amt, 0), what = l.length === 1 ? l[0].name + ', ' + K.fmt(sum) : '';
  say((joke ? L('Ha ha. My zip nearly broke. ', 'Ha ha, meri to zip hi kaanp gayi thi. ') : '') + (l.length === 1 ? L('Removed ' + what + '. ', what + ', hata diya. ') : L('Removed all ' + l.length + ', ' + K.fmt(sum) + ' together. ', l.length + ' cheezein hata di, kul ' + K.fmt(sum) + '. ')) + leftLine(), { acts: [[L('Bring it back', 'Wapas lao'), 'putback', { tx: l }]] }); return true;
}
function dropBill(b) { st.bills = st.bills.filter((x) => x !== b); say(L('Removed ' + b.name + ' from your bills. ', b.name + ' bills se hata diya. ') + leftLine(), { acts: [[L('Bring it back', 'Wapas lao'), 'putback', { tx: [], bill: b }]] }); }
/* "mazak tha", "isko hata do", "these 400 200 are not bills" */
function takenBack(text, r) {
  const b = lastBatch(), mine = st.chat.filter((m) => !m.k && m.text).slice(-4, -1), joking = b.ago <= 9 && mine.some((m) => st.chat.length - 1 - st.chat.indexOf(m) < b.ago && Brain.joked(m.text)), q = Brain.takeBack(text, r, st, b.rows, b.ago, joking);
  if (q && q.none) { say(L('I cannot find ' + K.fmt(q.none) + ' in your records. Here are the newest ones, tap one to change or delete it.', K.fmt(q.none) + ' wala kuch nahi mila. Yeh aakhri wale hain, jis ko hatana ho us par tap karo.'), { rows: st.tx.slice(-5).reverse().map((x) => x.id), list: 1 }); return true; }
  if (q && q.ask) { const n = q.ids.length, v = K.fmt(st.tx.filter((x) => q.ids.includes(x.id)).reduce((a, x) => a + x.amt, 0)), yes = [n > 1 ? L('Remove these ' + n, 'Yeh ' + n + ' hata do') : L('Remove it', 'Hata do'), 'drop', { ids: q.ids }];
    if (q.ask === 'kind') say(L('Should I remove ' + (n > 1 ? 'these ' + n : 'it') + ', ' + v + ', or is only the category wrong?', (n > 1 ? 'Yeh ' + n + ' cheezein' : 'Yeh') + ', ' + v + ', hata doon, ya sirf category galat hai?'), { rows: q.ids, acts: [yes, [L('Only the category', 'Sirf category'), 'cathelp']] });
    else if (q.ask === 'many') say(L('There are ' + n + ' of these, ' + v + ' together. All of them?', 'Yeh ' + n + ' hain, kul ' + v + '. Sab hata doon?'), { acts: [yes, [L('Only the last one', 'Sirf aakhri'), 'drop', { ids: q.ids.slice(-1) }]] });
    else say(L('Only what we just wrote, ' + v + ', or your whole record?', 'Sirf jo abhi likha, ' + v + ', ya poora record?'), { acts: [yes, [L('The whole record', 'Poora record'), 'askall']] });
    return true; }
  if (q) return dropRows(q.ids, /\b(maza+[kq]|jok|kidding)/i.test(text));
  /* a bill that was just added, or one named here */
  if (b.bill && b.ago <= 8 && !/\?/.test(text) && Brain.joked(text) && !(r.do === 'delete' && r.id)) { dropBill(st.bills.find((x) => x.id === b.bill)); return true; }
  if (r.do === 'delete' && !r.id) { const t = ' ' + K.clean(text) + ' ', hit = st.bills.filter((x) => K.clean(x.name).split(' ').some((w) => w.length > 2 && w !== 'bill' && t.includes(' ' + w + ' ')) || K.kindsIn(t).includes(x.name)); if (hit.length === 1) { dropBill(hit[0]); return true; } }
  return false;
}
/* questions about the records, corrections, and money that came from or went to somebody: the phone answers, with or without AI */
function own(text, busyAsk) {
  const q = /^(bills|billday|salary)$/.test(busyAsk || '') ? null : Mind.record(text, st, today(), st.lang === 'en'); if (q) { st.ctx = null; say(q.text, q.rows ? { rows: q.rows, list: 1 } : null); return true; } if (busyAsk) return false;
  if (/\b(aaj|today)\b/i.test(text) && /\b(kuch (bhi )?nahi|koi kharcha nahi|nothing|no spending|zero)\b/i.test(text) && /\b(kharch\w*|spen[dt]\w*|liya|kiya|khareeda)\b/i.test(text) && !K.amounts(text).length) { const s = K.summary(st, today(), 0); st.ctx = null; say(s.spentToday ? L('Really? I have ' + K.fmt(s.spentToday) + ' written for today. If something is wrong, say "delete chai".', 'Sach? Mere paas aaj ke ' + K.fmt(s.spentToday) + ' likhe hain. Kuch ghalat hai to kaho "chai hata do".') : L('A zero day! Frame it. ' + K.fmt(Math.max(0, s.left)) + ' is still yours this month.', 'Zero wala din! Frame karwa lo. Mahine ke ' + K.fmt(Math.max(0, s.left)) + ' abhi bhi tumhare hain.')); return true; }
  const x = Mind.fixed(text, st), y = x && find(x.id);
  if (x && x.none) { st.ctx = null; say(L('I cannot find ' + K.fmt(x.none) + ' anywhere, so I changed nothing. Tap the one to fix.', K.fmt(x.none) + ' mujhe kahin nahi mila, is liye kuch nahi badla. Jo theek karna hai us par tap karo.'), { rows: st.tx.slice(-5).reverse().map((z) => z.id), list: 1 }); return true; }
  if (y) { st.ctx = null; y.amt = x.now; say(L('Fixed. ' + y.name + ' is now ' + K.fmt(x.now) + ', not ' + K.fmt(x.was) + '. ', 'Theek kar diya. ' + y.name + ' ab ' + K.fmt(x.now) + ' hai, ' + K.fmt(x.was) + ' nahi. ') + leftLine(), { rows: [y.id] }); return true; }
  const m = Mind.money(text, st, today()); if (!m) return false; st.ctx = null;
  if (m.do === 'currency') { askRate(m); return true; }
  if (m.do === 'have') { const d = Math.max(1, K.summary(st, today(), 0).daysLeft), per = K.fmt(K.low(m.amt / d)), meal = K.fmt(Math.max(K.u(50), Math.min(K.u(800), K.low(m.amt * 0.1)))); say(m.food ? L('With ' + K.fmt(m.amt) + ' in hand, keep the meal under ' + meal + '. Anda paratha at home costs less than the ride to the restaurant.', K.fmt(m.amt) + ' hain to khana ' + meal + ' se neeche rakho. Ghar ka anda paratha restaurant ke rickshaw se bhi sasta hai.') : L(K.fmt(m.amt) + ' for ' + d + ' days is about ' + per + ' a day. Bills first, food second, wishes last. I have not written it anywhere.', K.fmt(m.amt) + ', ' + d + ' din ke liye, yani roz ke taqreeban ' + per + '. Pehle bills, phir khana, shauq sab se aakhir mein. Maine yeh kahin likha nahi hai.')); return true; }
  if (m.do === 'lent') { const z = addTx({ t: 'out', amt: m.amt, name: m.name, cat: 'Other' }); say(L('Written. ' + K.fmt(m.amt) + ' is with ' + m.who + ' now, and I am not sleeping until it is back. When it comes, say "' + m.who + ' returned ' + m.amt + '". ', 'Likh liya. ' + K.fmt(m.amt) + ' ab ' + m.who + ' ke paas hain, wapas aane tak mujhe neend nahi aayegi. Mil jayen to kehna "' + m.who + ' ne ' + m.amt + ' wapas kiye". ') + leftLine(), { rows: [z.id] }); return true; }
  const z = addTx({ t: 'in', kind: 'extra', use: 'spend', amt: m.amt, name: m.name });
  say(m.debt ? L(K.fmt(m.amt) + ' from ' + m.who + ', written. This is not income, it goes back one day.', m.who + ' se ' + K.fmt(m.amt) + ', likh liya. Yeh kamai nahi, ek din wapas jayegi.') : m.back ? L('It came back! ' + K.fmt(m.amt) + ' from ' + m.who + '. Save it or spend it?', 'Wapas aa gaye! ' + m.who + ' se ' + K.fmt(m.amt) + '. Bachayen ya kharch karen?') : L(K.fmt(m.amt) + ' from ' + m.who + '. Very nice. Save it or spend it?', m.who + ' ne ' + K.fmt(m.amt) + ' diye. Kya baat hai. Bachayen ya kharch karen?'), { rows: [z.id], acts: m.debt ? undefined : [[L('Save it', 'Bachao'), 'use', { id: z.id, u: 'save' }], [L('Spend it', 'Kharch karo'), 'use', { id: z.id, u: 'spend' }]] }); return true;
}
/* "20 dollars ka game": written in the person's own currency, with the rate they give */
const urdu = (c) => c.one === 'rupee' ? 'rupay' : c.one, tell = (text, o) => { st.chat.push(Object.assign({ k: 1, text, d: today() }, o)); };
function askRate(m) {
  const c = K.CUR[m.cur], o = K.cur(), list = m.list || [], n = list.reduce((a, x) => a + x.amt, 0); if (!list.length) { st.ctx = null; tell(L('That is in ' + c.many + ', and I count in ' + o.many + '. Tell me the amount in ' + o.many + '.', 'Yeh ' + urdu(c) + ' mein hai, aur main ' + urdu(o) + ' ginta hoon. Amount ' + urdu(o) + ' mein batao.')); return; }
  const r = st.rates[m.cur], flip = c.r < o.r; st.ctx = { ask: 'rate', cur: m.cur, list, inn: m.inn, flip };
  tell(flip ? L('I count in ' + o.many + '. How many ' + c.many + ' for 1 ' + o.one + '? Or tell me what it cost in ' + o.many + '.', 'Main ' + urdu(o) + ' ginta hoon. 1 ' + o.one + ' ke kitne ' + urdu(c) + ' thay? Ya seedha ' + urdu(o) + ' mein batao kitne lage.') : L('I count in ' + o.many + '. What was 1 ' + c.one + ' worth? Or tell me the whole amount in ' + o.many + '.', 'Main ' + urdu(o) + ' ginta hoon. 1 ' + c.one + ' kitne ' + urdu(o) + ' ka tha? Ya seedha batao kul kitne ' + urdu(o) + ' bane.'), r ? { acts: [[L('Same as last time, ', 'Pichli dafa wala, ') + (flip ? '1 ' + o.code + ' = ' + K.rnd2(1 / r) + ' ' + c.code : '1 ' + c.code + ' = ' + K.rnd2(r) + ' ' + o.code), 'rate', { r }]] } : null);
}
function gotRate(c, r) {
  const k = K.CUR[c.cur], rows = []; st.ctx = null; if (!(r > 0)) return; st.rates[c.cur] = r;
  c.list.forEach((x) => { const amt = K.rnd(x.amt * r); if (amt > 0) rows.push(addTx(c.inn ? { t: 'in', kind: 'extra', use: 'spend', amt, name: x.name === 'Expense' ? 'Extra income' : x.name, d: x.d || today() } : { t: 'out', amt, name: x.name, cat: x.cat || K.category(x.name, st.learn), d: x.d || today() })); });
  const n = c.list.reduce((a, x) => a + x.amt, 0), v = K.fmt(rows.reduce((a, x) => a + x.amt, 0)), w = K.rnd2(n) + ' ' + (n === 1 ? k.one : k.many), wu = K.rnd2(n) + ' ' + urdu(k); tell(c.inn ? L(w + ' is ' + v + '. Written as income. ', wu + ' yani ' + v + '. Income mein likh diya. ') + leftLine() : L(w + ' is ' + v + '. Written. ', wu + ' yani ' + v + '. Likh liya. ') + leftLine(), { rows: rows.map((x) => x.id) });
}
/* a rate or the whole amount? Whichever is nearer to what that money is roughly worth */
function rateFrom(c, v) { const rough = K.CUR[c.cur].r / K.cur().r, n = c.list.reduce((a, x) => a + x.amt, 0), one = c.flip ? 1 / v : v, far = (a, b) => Math.abs(Math.log(a / b)); return far(one, rough) <= far(v / n, rough) ? one : v / n; }
async function replyLocal(text) {
  text = Brain.swap(Mind.urdu(text), st.words);
  if (/^(meri |mera |my |monthly |kanjoos |last month |pichle mahine ki )*(report|wrapped)( dikhao| dikha do| do| share karo)?$/.test(K.clean(text))) { const off = !/last|pichl/.test(K.clean(text)) && reportOf(0) ? 0 : reportOf(-1) ? -1 : null; if (off !== null) { const q = reportOf(off); st.ctx = null; say(L(q.month + ': ' + q.n + ' times ' + q.name + '. Make a picture of it?', q.month + ': ' + q.n + ' dafa ' + q.name + '. Tasveer bana dun?'), { acts: [[L('Show my report', 'Report dikhao'), 'report', { d: K.cycle(st, today(), off).start }]] }); return 'talk'; } }
  if (st.ctx && st.ctx.ask === 'rate') { const c = st.ctx, v = K.amounts(text); if (v.length && text.trim().split(/\s+/).length < 8 && !K.items(text, st, today()).some((x) => K.category(x.name, st.learn) !== 'Other')) { gotRate(c, rateFrom(c, v[v.length - 1])); return 'talk'; } st.ctx = null; }
  if (Brain.danger(text)) { st.ctx = null; say(Brain.talk(text, null, st, today(), mind()).text); keepMind(); return 'talk'; }
  if (!(st.ctx && /^(amount|bill|billday|bills|salary|name|place|meal)$/.test(st.ctx.ask)) && !Brain.worried(st) && memory(text)) { st.ctx = null; return 'talk'; }
  if (!Brain.worried(st) && own(text, st.ctx && st.ctx.ask)) return 'talk';
  const ctx = st.ctx;
  if (ctx && ctx.ask === 'when') { const n = /^\D{0,14}?(\d{1,2})(?:st|nd|rd|th)?\D{0,16}$/.exec(K.clean(text)), d = n && +n[1] >= 1 && text.trim().split(/\s+/).length < 5 ? K.addDays(ctx.start, +n[1] - K.toDate(ctx.start).getDate()) : ''; if (d && d >= ctx.start && d < ctx.end && d <= today()) { st.ctx = null; const l = ctx.ids.map(find).filter(Boolean); l.forEach((x) => { x.d = d; }); if (l.length) { say(L('Got it, ' + longDay(d) + '.', 'Theek hai, ' + longDay(d) + '.'), { rows: l.map((x) => x.id) }); return 'talk'; } } if (/^(yaad nahi|pata nahi|nahi pata|no idea|don t know|do not know|i do not remember|nahi yaad)\b/.test(Brain.plain(text))) { st.ctx = null; say(L('No problem, the month is right.', 'Koi baat nahi, mahina to theek hai.')); return 'talk'; } }
  let r = K.parse(text, st, today()); if (takenBack(text, r)) { st.ctx = null; return 'talk'; } const s = K.summary(st, today(), 0), seed = st.chat.length + st.tx.length; st.ctx = null;
  /* something bigger than this month's money needs months of saving, not a yes or no for today */
  if (r.do === 'plan' && ((ctx && ctx.year) || r.amt > Math.max(s.left, (st.income + K.extra(st)) * 0.6))) r = { do: 'coach', target: r.amt, months: Math.round(r.months || 0), thisYear: !!(ctx && ctx.year), name: r.name };
  if (r.do === 'askplan') r.name = K.cap(r.name.replace(/\b(is|this|saal|sal|year)\b/gi, '').replace(/\s+/g, ' ').trim()) || r.name;
  if (r.name && /^(mujhe|mujhay|maine|main|mein|hamein) \S/i.test(r.name)) r.name = K.cap(r.name.replace(/^\S+ /, ''));
  if (r.do === 'reset') { askReset(r.only); return 'talk'; }
  if (r.do === 'restore') { restore(); return 'talk'; }
  if (r.do === 'billask') { askBills(r.want, r.any, ctx && ctx.plan, L('Right, fixed costs first. ', 'Acha, pehle pakke kharche. ')); return 'talk'; }
  if (r.do === 'billset') { if (r.pay) { st.income = r.pay; st.goal = Math.min(st.goal, st.income + K.extra(st)); } setBills(r, ctx || {}); return 'talk'; }
  if (r.do === 'billguess' && !ctx.guess) { say(L('Then use last month\'s amount, or your best guess. You can change it later.', 'To pichle mahine jitna aaya tha woh likh do, ya andaza. Baad mein badal lena.')); st.ctx = Object.assign({}, ctx, { guess: 1 }); return 'talk'; }
  if (r.do === 'billguess' || r.do === 'billdone') { st.asked = 1; if (ctx.plan) return replyLocal(ctx.plan); say(L('OK. ', 'Theek hai. ') + leftLine()); return 'talk'; }
  /* far more than a month's income: ask before writing it down */
  if (r.do === 'spend' && r.items.length === 1 && r.items[0].amt > Math.max(50000, st.income + K.extra(st)) * 1.5 && !/\b(paid|spent|bought|diye|diya|liye|liya|kharch|khareed\w*|gaye|gaya)\b/i.test(text)) { const x = r.items[0], nm = x.name === 'Expense' ? '' : x.name; say(L(K.fmt(x.amt) + '? Is it already spent, or are you saving for it?', K.fmt(x.amt) + '? Kharch ho gaye, ya is ke liye bachana hai?'), { acts: [[L('Saving for it', 'Bachana hai'), 'ask', L('i want to save ' + x.amt + (nm ? ' for ' + nm : '') + ', how', (nm ? nm + ' ke liye ' : '') + x.amt + ' jama karne hain, kaise')], [L('Already spent', 'Kharch ho gaye'), 'did', { amt: x.amt, name: nm || 'Expense' }]] }); return 'talk'; }
  if (r.rest) text = r.rest;
  if (r.items) r.items.forEach((x) => { const n = x.name.replace(/^(kilo|kg|litre|liter|packet|dozen|darjan|plate|cup) (?=\S{3})/i, ''); if (n !== x.name) { x.name = K.cap(n); x.cat = K.category(n, st.learn); } });
  /* written for a month that is over: say where it went, and ask the day when only the month was named */
  if ((r.do === 'spend' || r.do === 'income') && r.d && r.d < K.cycle(st, today(), 0).start) {
    const c = K.cycle(st, r.d, 0), where = c.name + ' ' + c.year, rows = (r.do === 'income' ? [{ t: 'in', kind: r.kind, use: 'spend', amt: r.amt, name: r.name || 'Income', d: r.d }] : r.items.map((x) => ({ t: 'out', amt: x.amt, name: x.name, cat: x.cat, d: r.d }))).map((x) => addTx(x)), v = K.fmt(rows.reduce((a, x) => a + x.amt, 0)), sp = K.summary(st, r.d, 0).spent;
    say(r.do === 'income' ? L('Written, ' + v + ' came in during ' + where + '. This month does not change.', 'Likh liya, ' + where + ' mein ' + v + ' aaye thay. Is mahine ka hisaab wahi hai.') : L(v + ' written in ' + where + '. That month is at ' + K.fmt(sp) + ' now, and this month does not change.', v + ', ' + where + ' mein likh diya. Us mahine ka kharcha ab ' + K.fmt(sp) + ' hai, is mahine par koi asar nahi.') + (r.noDay && r.do === 'spend' ? L(' Which date was it?', ' Kis tareekh ko tha?') : ''), { rows: rows.map((x) => x.id), acts: r.noDay && r.do === 'spend' ? [[L('I do not remember', 'Yaad nahi'), 'hide']] : undefined });
    if (r.noDay && r.do === 'spend') st.ctx = { ask: 'when', ids: rows.map((x) => x.id), start: c.start, end: c.end }; return 'talk';
  }
  if (r.do === 'spend') { if (!Brain.simple(text, r.items, st) && await readSpend(text, r.items)) return 'talk'; spend(r.items, 'chat', /^\s*(hi+|hello|hey|salam|salaam|assalam|aoa)\b/i.test(text) ? L('Hello! ', 'Salam! ') : ''); if (r.items.length === 1) follow(st.tx[st.tx.length - 1]); }
  else if (r.do === 'askamount') { say(K.category(r.name, st.learn) === 'Food' ? L(['Yum. How much was it?', 'Nice! How much did it cost?'], ['Wah! Kitne ka tha?', 'Acha, ' + r.name.toLowerCase() + '! Kitne lage?']) : L(r.name + ', how much?', r.name + ' kitne ka tha?')); st.ctx = { ask: 'amount', name: r.name, d: r.d }; }
  else if (r.do === 'meal') setMeal(r.id, r.meal);
  else if (r.do === 'place') setPlace(r.id, r.place);
  else if (r.do === 'incomeplan') { incomePlan(r); if (ctx && ctx.ask === 'salary') { if (!st.bills.length && !st.asked) { askBills([], true, ctx.plan, st.chat.pop().text.replace(/ (Do not spend it all|Sab kharch mat kar dena)\.$/, '') + ' '); return 'talk'; } if (ctx.plan) return replyLocal(ctx.plan); } }
  else if (r.do === 'rename') { const x = find(r.id); if (x) { x.name = r.name; x.cat = K.category(r.name, st.learn); say(L('Got it, ' + r.name + '. ', 'Acha, ' + r.name + '. ') + leftLine(), { rows: [x.id] }); follow(x); } }
  else if (r.do === 'edit') { const x = find(r.id), was = x.amt; x.amt = r.amt; say(L('Fixed. ' + x.name + ' is now ' + K.fmt(r.amt) + ', not ' + K.fmt(was) + '. ', 'Theek kar diya. ' + x.name + ' ab ' + K.fmt(r.amt) + ' hai, pehle ' + K.fmt(was) + ' tha. ') + leftLine(), { rows: [x.id] }); }
  else if (r.do === 'delete') { if (!(r.id && dropRows([r.id]))) say(L('I cannot find ' + r.name + '. Here are the newest ones, tap one to change or delete it.', r.name + ' mujhe nahi mila. Yeh aakhri wale hain, jis ko hatana ho us par tap karo.'), { rows: st.tx.slice(-5).reverse().map((x) => x.id), list: 1 }); }
  else if (r.do === 'list') { const l = st.tx.slice(-5).reverse(); say(l.length ? L('Here are the last ' + l.length + '. Tap one to change it.', 'Yeh lo, aakhri ' + l.length + '. Badalna ho to us par tap karo.') : L('Nothing written yet.', 'Abhi kuch nahi likha.'), { rows: l.map((x) => x.id), list: 1 }); }
  else if (r.do === 'alert') { const u = st.chat[st.chat.length - 1]; if (!u.k) u.secret = 1; onAlert(r.a, ''); return ''; }
  else if (r.do === 'goal') { st.goal = Math.min(r.amt, st.income + K.extra(st)); say(L('Savings goal is now ' + K.fmt(st.goal) + ' a month. ', 'Bachat ka goal ab ' + K.fmt(st.goal) + ' mahina hai. ') + leftLine()); }
  else if (r.do === 'payday') { st.payday = r.day; say(L('OK, salary on the ' + nth(r.day) + '. Your month still counts from the 1st. ', 'Theek hai, salary ' + r.day + ' tareekh ko. Mahina 1 tareekh se hi ginunga. ') + leftLine(), r.day > 1 && !st.byPay ? { acts: [[L('Count my month from payday', 'Mahina salary se ginno'), 'bypay', { on: 1 }], [L('Keep the 1st', 'Nahi, 1 tareekh theek hai'), 'hide']] } : null); }
  else if (r.do === 'topday') topDaySay();
  else if (r.do === 'onday') onDaySay(r.d);
  else if (r.do === 'limit') { st.limit = r.amt; say(limitSay()); }
  else if (r.do === 'limit?') say(limitSay());
  else if (r.do === 'bills') { const no = s.bills.filter((b) => !b.paid && !b.later); say(billsSay(), no.length === 1 ? { acts: billActs(no[0]) } : null); }
  else if (r.do === 'billadd') billIn(r);
  else if (r.do === 'billday') { const b = st.bills.find((x) => x.id === r.id); if (b) { b.day = r.day; billAdded(b); say(L('Got it, ' + b.name + ' on the ' + nth(r.day) + '. I will remind you 2 days before. ', 'Theek hai, ' + b.name + ' har ' + r.day + ' tareekh ko. 2 din pehle yaad dilaunga. ') + leftLine()); } }
  else if (r.do === 'billpaid') { const b = st.bills.find((x) => x.id === r.id); say(L('Finally! Was it ' + K.fmt(b.amt) + '?', 'Shukar hai! ' + K.fmt(b.amt) + ' hi tha?'), { acts: billActs(b).slice(0, 2) }); st.ctx = { ask: 'bill', id: b.id }; }
  else if (r.do === 'billpay') { const x = payBill(r.id, r.amt); if (x) say(billLine(x, st.bills.find((b) => b.id === r.id)), { rows: [x.id] }); }
  else if (r.do === 'income') income(r);
  else if (r.do === 'save') { const x = addTx({ t: 'save', amt: r.amt, name: 'Saved', d: r.d }); say(L('Well done! ' + K.fmt(r.amt) + ' is safe in savings. ', 'Shabash! ' + K.fmt(r.amt) + ' bachat mein chale gaye. ') + leftLine() + Brain.tail(st, 'save', mind()), { rows: [x.id] }); }
  else if (r.do === 'undo') { const b = lastBatch(), x = st.tx[st.tx.length - 1]; if (b.bill && b.ago <= 8) dropBill(st.bills.find((y) => y.id === b.bill)); else if (!dropRows(b.rows.length && b.ago <= 14 ? b.rows : x ? [x.id] : [])) say(L('There is nothing to remove.', 'Hatane ko kuch nahi hai.')); }
  else {
    const local = r.do === 'left' ? (s.left < 0 ? L('Nothing. You are ' + K.fmt(-s.left) + ' over.', 'Kuch nahi. Tum ' + K.fmt(-s.left) + ' upar ho.') : L('You have ' + K.fmt(s.left) + ' until ' + niceDay(s.c.end) + '. ', niceDay(s.c.end) + ' tak ' + K.fmt(s.left) + ' hain. ') + (s.leftToday >= 0 ? L(K.fmt(s.leftToday) + ' of it is for today.', 'Us mein se aaj ke ' + K.fmt(s.leftToday) + '.') : L('But today you went ' + K.fmt(-s.leftToday) + ' over, so stop now.', 'Lekin aaj ' + K.fmt(-s.leftToday) + ' zyada ho gaye, ab bas karo.')))
      : r.do === 'askplan' ? L(r.name + '? Fancy. How much will it cost?', r.name + '? Bari baat hai. Kitne ka plan hai?') : r.do === 'plan' ? planText(r, s) : r.do === 'afford' ? afford(r, s) : r.do === 'total' ? total(r, s) : ['top', 'summary', 'average', 'forecast'].includes(r.do) && !s.tx.some((x) => x.t === 'out' && x.src !== 'setup') && st.tx.length > 3 ? L('Nothing written this month yet. ', 'Is mahine abhi kuch nahi likha. ') + Brain.news(st, today(), Object.assign(mind(), { first: 'n-last' })) : TALK.includes(r.do) ? K.answer(r, st, today(), seed) : '';
    /* small talk, "why only that much?" and "what if I stop chai?" need no AI. While a plan is discussed, a short yes or what belongs to the plan */
    const tp = (ctx && ctx.ask) || Brain.worried(st) ? null : Mind.topic(text, st, today(), mind()), tpSaid = [said, picked], chat = ['unsure', 'say', 'hello', 'forecast'].includes(r.do), b0 = (tp && !/^(agar|if|what if)\b/.test(Brain.plain(text))) || (ctx && ctx.ask === 'bills' && r.do === 'unsure') ? null : Brain.talk(text, r, st, today(), mind()), deep = st.chat.filter((x) => x.k && x.text).slice(-1).some((x) => x.coach);
    if (b0 && (chat ? !(deep && /^(yes|no|ok|what|sure|listen|nothing|fine)$/.test(b0.kind)) : /^(why|if|care|news)$/.test(b0.kind))) { keepMind(); say(b0.text, b0.kind === 'who' || b0.kind === 'miss' ? { acts: ASK() } : null); return 'talk'; }
    /* topics the phone knows by heart. Asked twice in a row, the online AI may say it in its own way */
    const lastTopic = st.chat.slice(-5).some((x) => x.k && tp && x.tp === tp.id);
    if (tp) { [said, picked] = tpSaid; const a = (tp.hard || lastTopic) && !tp.roast ? await askAI(text, tp.text) : null; keepMind(); if (a && a.reply && !(a.actions || []).length) { say(a.reply, { tp: tp.id }); picked = []; said = []; } else say(tp.text, { tp: tp.id }); return 'talk'; }
    /* planning: also while the talk about the plan goes on */
    const talking = st.chat.filter((x) => x.k && x.text).slice(-1).some((x) => x.coach), plan = r.do === 'coach' || r.do === 'advice' || (talking && ['unsure', 'savings', 'hello', 'left'].includes(r.do)) ? K.yearPlan(st, today(), r) : null;
    if (r.do === 'coach' && !plan.income) { say(K.planWords(plan, st.lang)); st.ctx = { ask: 'salary', plan: text }; return 'talk'; }
    /* a plan without the rent in it is no plan */
    if (r.do === 'coach' && !r.tip && !st.bills.length && !st.asked) { askBills([], true, text, L('Before the plan, your fixed costs. ', 'Plan se pehle pakke kharche batao. ')); return 'talk'; }
    if (plan) {
      const told = st.chat.filter((x) => x.coach).length, again = st.chat.slice(-9).some((x) => x.coach), words = r.do !== 'coach' && r.do !== 'advice' ? '' : r.do === 'advice' || r.tip || (again && !r.target && !r.year) ? K.tipWords(plan, st.lang, told) : K.planWords(plan, st.lang), a = await askAI(text, '', null, plan), reply = (a && a.reply) || words || local, amt = plan.target ? (plan.possible ? plan.neededEachMonth : plan.suggestedSaving) : plan.suggestedSaving;
      if (reply) { say(reply, { coach: 1, acts: r.do === 'coach' && !r.tip && amt > st.goal ? [[L('Make ' + K.fmt(amt) + ' my goal', K.fmt(amt) + ' ko goal bana do'), 'goal', { amt }], [L('Not now', 'Abhi nahi'), 'hide']] : undefined }); return 'talk'; }
    }
    if (ctx && ctx.ask === 'bills' && r.do === 'unsure' && !(ctx.side > 1)) st.ctx = Object.assign({}, ctx, { side: (ctx.side || 0) + 1 });
    const t0 = Date.now(); /* numbers from the records: the phone knows them best, and at once */
    const quick = local && ['left', 'total', 'top', 'forecast', 'average', 'compare', 'summary', 'savings', 'earned', 'afford'].includes(r.do); let smart = quick ? null : await askAI(text, local); if (!smart && !local && canAI() && Date.now() - t0 < 8000) { await new Promise((ok) => setTimeout(ok, 700)); asked = false; smart = await askAI(text, local); } if (r.do === 'askplan') st.ctx = { ask: 'plan', name: r.name, year: talking || /\b(saal|sal|year)\b/i.test(text) ? 1 : undefined }; const more = r.do === 'plan' ? { acts: planActs(r.amt, r.name) } : r.do === 'hello' || r.k === 'who' ? { acts: ASK() } : null; if (r.do === 'total') st.ctx = { total: { span: r.span, cat: r.cat, name: r.name } };
    if (smart && smart.reply && !(/^(ask)?plan$/.test(r.do) && /likh (liya|di)|note kar|not(ed|ing it)|written|saved it/i.test(smart.reply))) {
      if (local) { say(smart.reply, r.do === 'plan' ? more : null); return 'talk'; }
      const n = st.chat.length; say(smart.reply); const did = runActions(smart.actions, text, st.chat[n]);
      /* the AI offers to wipe everything: show the real question with buttons */
      if (!did && /\?/.test(smart.reply) && /\b(sab|saara|saare|saari|everything|all)\b[\s\S]{0,40}\b(mita|delete|hata|zero|saaf|reset|clear|erase|wipe)/i.test(smart.reply)) { st.chat.splice(n, 1); askReset(false); return 'talk'; }
      if (!did && CLAIM.test(smart.reply)) { st.chat.splice(n, 1); if (/\b(sab|saare|saari|sara|zero|saaf|everything|all)\b/i.test(smart.reply)) askReset(false); else say(L('I have not changed anything yet. Tell me exactly, like "salary 90000", "goal 20000", "delete chai" or "limit 1500".', 'Maine abhi kuch nahi badla. Seedha batao, jaise "salary 90000", "goal 20000", "chai delete karo" ya "limit 1500".')); }
      return 'talk';
    }
    if (local) { const plus = ['left', 'total', 'savings', 'earned'].includes(r.do) ? Brain.news(st, today(), Object.assign(mind(), { fresh: 1 })) : ''; keepMind(); say((local + ' ' + plus).replace(/\s+$/, '').replace(/  +/g, ' '), more); return 'talk'; }
    tellMaker(text); const again = canAI(); say(Brain.miss(st, today(), mind()), { acts: (again ? [[L('Ask again', 'Dobara pucho'), 'ask', text]] : []).concat([[L('Teach Kanjoos', 'Kanjoos ko sikhao'), 'teach', { t: text }]], ASK().slice(0, 1)) }); keepMind(); return 'talk';
  }
  return r.do;
}
function planText(r, s) {
  const over = r.amt - Math.max(0, s.leftToday), left = s.left - r.amt, per = s.daysLeft > 1 ? K.fmt(Math.max(0, K.low(left / (s.daysLeft - 1)))) : '';
  if (left < 0) return L(r.name + ' for ' + K.fmt(r.amt) + '? You only have ' + K.fmt(s.left) + '. Dreams are free, enjoy those.', r.name + ' ' + K.fmt(r.amt) + ' ki? Jeb mein sirf ' + K.fmt(s.left) + ' hain. Khwab dekho, woh free hain.');
  return L(r.name + ' for ' + K.fmt(r.amt) + '? ' + (over > 0 ? 'That is ' + K.fmt(over) + ' over today. ' : '') + 'You would have ' + K.fmt(left) + ' left' + (per ? ', about ' + per + ' a day. ' : '. ') + 'Still doing it?', r.name + ' ' + K.fmt(r.amt) + ' ki? ' + (over > 0 ? 'Aaj ka budget ' + K.fmt(over) + ' se phat jayega. ' : '') + 'Baad mein ' + K.fmt(left) + ' bachenge' + (per ? ', yani roz ke ' + per + '. ' : '. ') + 'Phir bhi karna hai?');
}
function afford(r, s) {
  const after = s.left - r.amt, per = Math.max(0, after / s.daysLeft), p = K.fmt(K.low(per));
  if (after < 0) return L('No way. You only have ' + K.fmt(s.left) + ' until ' + niceDay(s.c.end) + '.', 'Bilkul nahi. ' + niceDay(s.c.end) + ' tak sirf ' + K.fmt(s.left) + ' hain.');
  const end = s.daysLeft === 1 ? L(' The new month starts tomorrow, so whatever you do not spend is saved.', ' Kal naya mahina hai, jo nahi kharcha woh bachat.') : L(' That leaves about ' + p + ' a day for ' + s.daysLeft + ' days.', ' Phir roz ke taqreeban ' + p + ' bachenge, ' + s.daysLeft + ' din ke liye.');
  return (per < s.left / s.daysLeft * 0.6 ? L('You can, but it will hurt. ', 'Le sakte ho, lekin dard hoga. ') : L('Yes, you can. ', 'Haan, le sakte ho. ')) + L('You would have ' + K.fmt(after) + ' left.', 'Baad mein ' + K.fmt(after) + ' bachenge.') + end + L(' But do you need it?', ' Waise zaroorat hai kya?');
}
function total(r, s) {
  const t = today(), a = r.span === 'today' ? t : r.span === 'yesterday' ? K.addDays(t, -1) : r.span === 'week' ? K.addDays(t, -6) : s.c.start, b = r.span === 'yesterday' ? a : t;
  const l = st.tx.filter((x) => x.t === 'out' && x.d >= a && x.d <= b && (!r.cat || x.cat === r.cat) && (!r.name || K.clean(x.name).includes(r.name))), sum = l.reduce((q, x) => q + x.amt, 0), what = r.cat ? r.cat.toLowerCase() : r.name ? K.cap(r.name) : '';
  const eu = { today: ['today', 'Aaj'], yesterday: ['yesterday', 'Kal'], week: ['in the last 7 days', 'Pichle 7 din mein'], month: ['this month', 'Is mahine'] }[r.span];
  if (!l.length) return L('Nothing' + (what ? ' on ' + what : '') + ' ' + eu[0] + '. I like that.', eu[1] + (what ? ' ' + what + ' par' : '') + ' kuch nahi. Yeh hui na baat!');
  return L('You spent ' + K.fmt(sum) + (what ? ' on ' + what : '') + ' ' + eu[0] + (l.length > 1 ? ', in ' + l.length + ' goes.' : '.'), eu[1] + (what ? ' ' + what + ' par ' : ' ') + K.fmt(sum) + ' gaye' + (l.length > 1 ? ', ' + l.length + ' dafa mein.' : '.'));
}
/* a bill that comes every month: a new one, or a new amount for one that is already there */
function putBill(r) {
  const old = st.bills.find((b) => K.clean(b.name) === K.clean(r.name)), b = old || { id: K.uid(), name: r.name, amt: r.amt, day: r.day }; if (old) Object.assign(old, { amt: r.amt, day: r.day || old.day }); else { if (/\bcard\b/i.test(b.name)) b.dup = true; st.bills.push(b); } return [b, billAdded(b)];
}
function billIn(r) {
  const [b, done] = putBill(r);
  say(L(b.name + ', ' + K.fmt(b.amt) + ' every month. ' + (done ? 'You already paid it this month. ' : b.from ? 'Its date has passed, so I start next month. ' : b.dup ? 'I will remind you, and not count your card shopping twice. ' : 'I am hiding that money from you now. '), b.name + ', har mahine ' + K.fmt(b.amt) + '. ' + (done ? 'Is mahine ka de chuke ho. ' : b.from ? 'Is mahine ki tareekh guzar gayi, agle mahine se shuru. ' : b.dup ? 'Yaad dilaunga, aur card ki shopping dobara nahi ginunga. ' : 'Yeh paise abhi se chupa diye, tumhari nazar se door. ')) + (b.day ? leftLine() : L('Which date is it due?', 'Kis tareekh ko dena hota hai?'))); if (!b.day) st.ctx = { ask: 'billday', id: b.id };
  st.chat[st.chat.length - 1].bl = b.id;
}
/* ---------- optional online AI ---------- */
const AI = window.KANJOOS_AI || '';
/* words that say something was changed; only allowed when the app really changed it */
const CLAIM = /\b(mita|hata|saaf kar|delete kar|zero kar|reset kar|badal|change kar|update kar|set kar|note kar|likh|save kar|add kar|jama kar|wapas kar) ?(diya|diye|di|liya|liye|li|deta|dunga|doonga|raha)\b|\b(deleted|removed|erased|cleared|updated|have (changed|added|saved|set|reset)|is now set|written (it )?down|(did not|didn'?t|haven'?t|have not) (record|write|save|add|log)\w*)\b|\b(record|likha|save|note|add) (kuch )?nahi (kiya|hua|tha|ki)\b|\bkuch (bhi )?(record |note |save )?nahi (likha|kiya)\b/i;
const tidy = (n) => K.cap(String(n || '').replace(/[^\p{L}\p{N} ,&'-]/gu, '').trim().slice(0, 40));
/* longer or mixed messages: the AI reads them, the app checks that the amounts add up */
const planActs = (amt, name) => [[L('I did it, write it', 'Kar liya, likh do'), 'did', { amt, name }], [L('I will skip it', 'Rehne diya'), 'nope', { amt }]];
/* it is written already, so a question like "sab record kar loon?" would be wrong */
const noAsk = (t) => String(t || '').replace(/[^.!?\n]*\b(record|likh|note|save|add|likhna|darj)( kar)? ?(loon|lun|lu|doon|dun|karoon|karun|karna hai)\b[^.!?\n]*\?/gi, '').replace(/[^.!?\n]*\b(should i|shall i|want me to|do you want me to) (record|save|add|write|note|log)\b[^.!?\n]*\?/gi, '').replace(/ {2,}/g, ' ').trim();
async function readSpend(text, items) {
  if (items.length < 2 && text.trim().split(/\s+/).length < 5) return false;
  const a = await askAI(text, '', items), said = K.amounts(text), l = a && a.actions.filter((y) => y.type === 'expense').map((y) => ({ amt: Number(y.amount), name: tidy(y.name), cat: y.category, d: items[0].d }));
  const p = a && a.actions.find((y) => y.type === 'plan' && said.includes(Number(y.amount)));
  const mb = a && !l.length && !p && a.intent !== 'spent' && a.actions.find((y) => y.type === 'bill' && said.includes(Number(y.amount)) && tidy(y.name));
  if (mb) { billIn({ name: tidy(mb.name), amt: Number(mb.amount), day: 0 }); return true; }
  if (a && a.reply && !l.length && CLAIM.test(a.reply)) return false;
  if (a && a.reply && !l.length && (p || a.intent === 'plan' || a.intent === 'unclear' || a.intent === 'chat')) { say(a.reply, p ? { acts: planActs(Number(p.amount), tidy(p.name) || items[0].name) } : null); return true; }
  if (!l || !l.length || l.some((y) => !(y.amt > 0) || !y.name)) return false;
  const sum = l.reduce((q, y) => q + y.amt, 0), odd = l.filter((y) => !said.includes(y.amt)), top = Math.max(...said);
  if (odd.length > 1 || (odd.length && sum !== top) || (sum !== top && sum !== items.reduce((q, y) => q + y.amt, 0))) return false;
  l.forEach((y) => { if (!K.CATS.includes(y.cat)) y.cat = K.category(y.name, st.learn); });
  const ids = l.map((y) => addTx({ t: 'out', amt: y.amt, name: y.name, cat: y.cat, d: y.d, src: 'chat' }).id);
  const own = sum === items.reduce((q, y) => q + y.amt, 0) && noAsk(a.reply);
  say(own ? own : L('Got it. ', 'Likh liya. ') + leftLine() + tease(l), { rows: ids });
  if (ids.length === 1) follow(find(ids[0])); return true;
}
/* some amounts are fine to say even if they are not in the records: years, and simple sums from the plan */
const planNums = (p) => { const o = []; for (const k in p) if (typeof p[k] === 'number') o.push(p[k], p[k] * 12, p[k] * 6, p[k] * 3, p[k] * 2, Math.round(p[k] / 2)); return K.home() ? o : o.concat(o.map(K.rnd)); };
/* keep every sentence whose amounts are known, and drop only the others */
function honest(t, ok) {
  let n = 0; return t.split('\n').map((l) => { const list = /^\s*(\d+[.)]|[-•])\s+/.exec(l), body = list ? l.slice(list[0].length) : l, keep = body.replace(/([.!?])\s+/g, '$1\u0001').split('\u0001').filter(ok).join(' ').trim(); return !keep ? '' : list && /\d/.test(list[1]) ? ++n + '. ' + keep : list ? '- ' + keep : keep; }).filter(Boolean).join('\n');
}
/* real line breaks, one step on each line */
const lines = (t) => t.replace(K.home() ? /(Rs\.?\s?-?|PKR\s?)?\b(\d{1,3}(?:,\d{3})+)\b/gi : K.own().bare, (m, a, b) => a ? m : K.fmt(Number(b.replace(/,/g, '')))).replace(/\\+n/g, '\n').replace(/([.!?:])\s+(?=\d[.)]\s+\S)/g, '$1\n').replace(/\n{2,}/g, '\n');
/* the free AI is one daily amount for everybody, so each person gets a fair share of it. The phone's own replies have no limit */
const SHARE = 30, VOICE = 60, utc = () => new Date().toISOString().slice(0, 10), boss = () => !!(me && me.owner);
const usedToday = (k) => { const v = kept(k); return v && v.d === utc() ? v.n : 0; }, useUp = (k, n) => kept(k, { d: utc(), n: usedToday(k) + n });
const dry = () => { const v = kept('-dry'); return !!v && v.d === utc() && Date.now() - v.at < 3600000; };
const canAI = () => !!AI && !!st.ai && navigator.onLine && !dry() && (boss() || usedToday('-ai') < SHARE);
const SLOW = /^(My brain is slow|Dimagh thora slow|The free AI did not|AI ne is baar jawab)/;
const tidyNums = (o) => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? K.rnd2(v) : v));
async function askAI(text, local, guess, plan) {
  if (asked || !canAI()) return null; asked = true; useUp('-ai', 1);
  const s = K.summary(st, today(), 0), stop = new AbortController(); let t = setTimeout(() => stop.abort(), /* the app has its own answer for these, so do not wait long */ local || guess || plan ? 7000 : 13000); live = ''; halt = () => stop.abort();
  const g = guess ? K.summary(Object.assign({}, st, { tx: st.tx.concat(guess.map((y) => { const b = K.billFor(st, today(), y.name, y.amt); return { t: b && b.dup ? 'pay' : 'out', amt: y.amt, cat: y.cat, name: y.name, d: y.d || today(), bill: b ? b.id : undefined }; })) }), today(), 0) : null, later = (left) => s.daysLeft > 1 ? Math.max(0, K.low(left / (s.daysLeft - 1))) : 0, often = {};
  st.tx.forEach((x) => { if (x.t === 'out' && x.d >= K.addDays(today(), -30)) { const k = x.name, o = often[k] = often[k] || [0, 0]; o[0]++; o[1] += x.amt; } });
  const habits = Object.keys(often).filter((k) => often[k][0] > 1).sort((x, y) => often[y][0] - often[x][0]).slice(0, 5).map((k) => k + ': ' + often[k][0] + ' times, ' + often[k][1]);
  const facts = { currency: K.home() ? undefined : K.cur().code, name: first() || undefined, alreadySaved: lastBatch().ago < 12 && lastBatch().rows.length ? lastBatch().rows.map((id) => find(id)).map((x) => x.name + ' ' + K.fmt(x.amt)) : undefined, remember: st.know.length ? st.know.slice(-8).map((x) => x.text) : undefined, today: today(), newMonthStarts: s.c.end, perDayFromTomorrow: later(s.left), habits, afterGuess: g ? { leftToday: g.leftToday, leftThisMonth: g.left, perDayFromTomorrow: later(g.left) } : undefined, billsSetAside: s.reserved, mostExpensiveDay: (() => { const b = K.byDay(st, today(), 0); return b.top ? { date: longDay(b.top), amount: b.amt } : null; })(), bills: s.bills.map((b) => ({ name: b.name, amount: b.amt, due: b.due, paid: !!b.paid, startsNextMonth: b.later })), dailyLimitIsMine: s.mine, income: s.income, savingsGoal: st.goal, spent: s.spent, saved: s.saved, leftThisMonth: s.left, leftToday: s.leftToday, dailyLimit: K.rnd(s.perDay), daysLeft: s.daysLeft, byCategory: s.cats, yearPlan: plan || undefined, recent: s.tx.slice(-10).map((x) => [x.d, x.t === 'out' ? x.cat : x.t === 'in' ? 'Income' : x.t === 'pay' ? 'Card payment' : 'Saved', x.name, x.amt]) };
  const chat = st.chat.filter((m) => m.text && !m.secret && !SLOW.test(m.text)).slice(-14).filter((m) => m.text !== text && m.text !== local).slice(-8).map((m) => [m.k ? 1 : 0, m.text.slice(0, 240)]);
  try {
    const a = await fetch(AI, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: stop.signal, body: JSON.stringify({ cur: K.home() ? undefined : { c: K.cur().code, s: K.cur().sym, n: K.cur().name, m: K.cur().many }, text: text.slice(0, 400), lang: st.lang, local, facts: K.home() ? facts : tidyNums(facts), chat, stream: 1, coach: plan ? 1 : undefined, guess: guess ? guess.map((y) => [y.amt, y.name, y.cat]) : undefined }) });
    if (!a.ok) { const why = await a.json().catch(() => ({})); if (why.error === 'limit') kept('-dry', { d: utc(), at: Date.now() }); return null; } aiSaid = true; const nums = (x) => (String(x).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g) || []).map(Number);
    /* a reply with a money figure the app does not know is thrown away */
    const known = new Set(nums(JSON.stringify(K.home() ? facts : tidyNums(facts)) + ' ' + local + ' ' + text + ' ' + chat.map((m) => m[1]).join(' '))); K.items(text, st, today()).forEach((x) => known.add(x.amt));
    if (plan) planNums(plan).forEach((n) => known.add(n)); for (let y = 2024; y < 2040; y++) known.add(y); known.delete(NaN); const fine = (x) => !nums(x).some((n) => n >= 100 && !known.has(n)) && (K.home() || !nums((String(x).match(K.own().tag) || []).join(' ')).some((n) => !known.has(n)));
    /* show the words as they come, but only while every amount in them is known and nothing false is claimed */
    let all = ''; const plain = () => !/^\s*(```\w*\s*)?\{/.test(all);
    /* the AI is asked for a fixed form, but in a long chat it may simply talk. That is an answer too */
    const part = () => { if (plain()) return lines(K.wordsOnly(all.replace(/^\s*["`]+/, ''))); const m = /"reply"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(all); return m ? lines(m[1]).replace(/\\(.)/g, '$1') : ''; };
    const read = a.body.getReader(), dec = new TextDecoder(); clearTimeout(t); t = setTimeout(() => stop.abort(), 12000);
    for (;;) { const c = await read.read(); if (c.done) break; all += dec.decode(c.value, { stream: true }); const p = part().replace(/\s*\S*$/, ''); if (p && (local || plan || !CLAIM.test(p))) { const q = fine(p) ? p : honest(p, fine); if (q) paint(q); } }
    const x0 = all.indexOf('{'), x1 = all.lastIndexOf('}'); let j; if (plain()) { let f = null; try { f = JSON.parse(all.slice(x0, x1 + 1)); } catch (e) { /* only words */ } j = { reply: K.wordsOnly(all.replace(/^[\s"`]+/, '')).replace(/[\s"`]+$/, '') || (f && f.reply) || '', intent: (f && f.intent) || 'chat', actions: f && f.actions }; } else try { j = JSON.parse(all.slice(x0, x1 + 1)); } catch (e) { const p = part().trim(); if (!p || !/[.!?]$/.test(p)) return null; j = { reply: p }; }
    if (typeof j.reply !== 'string' || !j.reply.trim()) return null; const reply = lines(j.reply).replace(/[*#`]/g, '').trim().slice(0, plan ? 1500 : 700); const bad = !fine(reply);
    if (bad && !guess) { const kept = honest(reply, fine); return kept.length > (plan ? 140 : 35) ? { reply: kept, intent: j.intent, actions: [] } : null; }
    return { reply: bad ? '' : reply, intent: j.intent, actions: Array.isArray(j.actions) ? j.actions.filter((x) => x && typeof x.type === 'string').slice(0, 4) : [] };
  } catch (e) { return null; } finally { clearTimeout(t); halt = null; live = ''; }
}
/* what the AI may do: only amounts the user really said, and deleting always asks first */
function runActions(list, text, m) {
  const near = [text].concat(st.chat.filter((x) => !x.k && x.text).slice(-3).map((x) => x.text)), said = new Set(near.flatMap((x) => K.amounts(x).concat(K.items(x, st, today()).map((y) => y.amt)))), rows = [], acts = []; let did = 0;
  if (/\b(zero|0)\b/i.test(text)) said.add(0);
  const by = (n) => { const w = K.clean(n || ''); return w && st.tx.slice().reverse().find((x) => K.clean(x.name).includes(w)); };
  for (const a of list) {
    const amt = Number(a && a.amount), name = tidy(a && a.name), has = said.has(amt), ok = amt > 0 && has, what = K.clean((a && a.name) || '');
    if (a.type === 'expense' && ok) { rows.push(addTx({ t: 'out', amt, name: name || 'Expense', cat: K.CATS.includes(a.category) ? a.category : K.category(name, st.learn) }).id); did++; }
    else if (a.type === 'income' && ok && a.monthly) { st.extras.push({ id: K.uid(), name: name || 'Other income', amt }); did++; }
    else if (a.type === 'income' && ok) { rows.push(addTx({ t: 'in', kind: 'extra', use: 'spend', amt, name: name || 'Extra income' }).id); did++; }
    else if (a.type === 'change' && ok) { const x = by(name); if (x) { x.amt = amt; rows.push(x.id); did++; } }
    else if (a.type === 'set' && has) {
      if (/salary|income/.test(what)) { st.income = amt; st.goal = Math.min(st.goal, amt + K.extra(st)); did++; } else if (/goal|sav/.test(what)) { st.goal = Math.min(amt, st.income + K.extra(st)); did++; } else if (/limit/.test(what)) { st.limit = amt; did++; } else if (/pay ?day/.test(what) && amt >= 1 && amt <= 31) { st.payday = Math.round(amt); did++; }
    }
    else if (a.type === 'bill' && ok && name) { const d = Math.round(Number(a.day)) || 0; /* the AI likes to make up a date */ putBill({ name, amt, day: d >= 1 && d <= 31 && new RegExp('\\b' + d + '(?!\\d)').test(near.join(' ')) ? d : 0 }); did++; }
    else if (a.type === 'delete' && /^(last|these|this|it|all|jus\w* written)$/i.test(name) && lastBatch().rows.length) { const ids = lastBatch().rows; acts.push([ids.length > 1 ? L('Yes, remove these ' + ids.length, 'Haan, yeh ' + ids.length + ' hata do') : L('Yes, remove it', 'Haan, hata do'), 'drop', { ids }], [L('No', 'Nahi'), 'hide']); did++; }
    else if (a.type === 'delete') { const x = by(name); if (x) { acts.push([L('Yes, delete ' + x.name, 'Haan, ' + x.name + ' hatao'), 'del', { id: x.id }], [L('No', 'Nahi'), 'hide']); m.text = L('Delete ' + x.name + ', ' + K.fmt(x.amt) + '?', x.name + ', ' + K.fmt(x.amt) + ', hata doon?'); did++; } }
    else if (a.type === 'reset') { st.chat.splice(st.chat.indexOf(m), 1); askReset(false); return 1; }
  }
  if (rows.length) m.rows = rows; if (acts.length) m.acts = acts.slice(0, 2); return did;
}
/* one question, once: chat, voice and receipts all use the same AI */
const aiReady = () => !!AI && !!st.ai && st.see !== undefined && navigator.onLine;
function offerAI(then) {
  sheet('Turn on Kanjoos AI?', (close) => [h('div', {}, 'It lets me chat properly, understand your voice in Urdu and English, and read your receipts.'), h('div', { class: 'mut sm' }, 'For this, your first name, messages, voice, receipt photos, totals and recent expenses go to a free online AI run by Cloudflare. Kanjoos does not keep the voice or photos there. Bank messages you paste are never sent. You can turn it off in Settings.'),
    h('button', { class: 'bigb', onclick: () => { st.ai = true; st.see = true; save(); close(); if (then) then(); } }, 'Turn it on'), then ? h('button', { class: 'bigb soft', onclick: () => { st.ai = !!st.ai; st.see = false; save(); close(); then(); } }, 'Use only my phone') : null], then ? 'Cancel' : 'Not now');
}
function offerOnce() { if (AI && st.setup && st.see === undefined && !st.offered && !logging && calm()) { st.offered = 1; save(); offerAI(); } }
/* words appear as the AI writes them */
let live = '';
function paint(t) { if (live === t) return; live = t; const e = $('.live'), b = $('.body'); if (!e) return; const low = b && b.scrollHeight - b.scrollTop - b.clientHeight < 60; e.className = 'live'; e.textContent = t; if (low) b.scrollTop = b.scrollHeight; }

/* ---------- income ---------- */
function incomePlan(r) {
  const was = st.income;
  if (r.mode === 'monthly') { st.extras.push({ id: K.uid(), name: r.name, amt: r.amt }); return say(L('Nice! ' + r.name + ', ' + K.fmt(r.amt) + ' every month. Added to your income. ', 'Wah! ' + r.name + ' ke ' + K.fmt(r.amt) + ' har mahine. Income mein jama kar diye. ') + leftLine()); }
  st.income = Math.max(0, r.mode === 'set' ? r.amt : r.mode === 'up' ? was + r.amt : was - r.amt); st.goal = Math.min(st.goal, st.income + K.extra(st));
  const now = K.fmt(st.income);
  say(st.income > was ? L('Mubarak! Your salary is now ' + now + '. Do not spend it all.', 'Mubarak ho! Salary ab ' + now + ' hai. Sab kharch mat kar dena.') : st.income < was ? L('Noted. Your salary is now ' + now + '. We will be careful.', 'Acha, salary ab ' + now + ' hai. Koi baat nahi, sambhal ke chalenge.') : L('Your salary is ' + now + ' already.', 'Salary pehle hi ' + now + ' hai.'));
}
function income(r) {
  if (r.kind === 'salary') { const x = addTx({ t: 'in', kind: 'salary', amt: r.amt, name: 'Salary', d: r.d }); const s = K.summary(st, today(), 0); say(L('Salary is here! I put ' + K.fmt(st.goal) + ' aside before you see it. You have ' + K.fmt(s.left) + ' until ' + niceDay(s.c.end) + '.', 'Salary aa gayi! ' + K.fmt(st.goal) + ' bachat ke liye alag kar diye, tumhari nazar parne se pehle. ' + niceDay(s.c.end) + ' tak ' + K.fmt(s.left) + ' hain.'), { rows: [x.id] }); }
  else { const x = addTx({ t: 'in', kind: 'extra', use: 'spend', amt: r.amt, name: r.name || 'Extra income', d: r.d }); say(L('Nice, ' + K.fmt(r.amt) + ' extra! Save it or spend it?', 'Wah, ' + K.fmt(r.amt) + ' extra! Bachayen ya kharch karen?'), { rows: [x.id], acts: [[L('Save it', 'Bachao'), 'use', { id: x.id, u: 'save' }], [L('Spend it', 'Kharch karo'), 'use', { id: x.id, u: 'spend' }]] }); }
}
function act(m, a, p) {
  if (a === 'ask') { m.acts = null; return send(p); }
  if (a === 'report') { for (let i = 0; i > -13; i--) if (K.cycle(st, today(), i).start === p.d) return openReport(i); return toast('That month is too far back.'); }
  if (a === 'teach') return teachSheet(p.t); if (a === 'know') return knowSheet();
  const acts = m.acts; m.acts = null; const x = p && p.id && st.tx.find((t) => t.id === p.id);
  if (a === 'rate' && st.ctx && st.ctx.ask === 'rate') gotRate(st.ctx, p.r);
  if (a === 'use' && x) { x.use = p.u; say(p.u === 'save' ? L('Good choice. It is locked in savings.', 'Yeh hui na baat! Bachat mein band kar diye.') : L('OK, OK. ', 'Chalo theek hai. ') + leftLine()); }
  if (a === 'cat' && x) { x.cat = p.c; learn(x.name, p.c); say(L('OK, ' + p.c + '. I will remember ' + x.name + '. ', 'Theek hai, ' + p.c + '. ' + x.name + ' ab yaad rahega. ') + leftLine()); }
  if (a === 'inc') income({ kind: p.kind, amt: p.amt, d: p.d, name: p.name });
  if (a === 'count') spend([Object.assign({ cat: K.category(p.name, st.learn) }, p)], 'alert');
  if (a === 'meal') { st.ctx = null; setMeal(p.id, p.meal); }
  if (a === 'place') setPlace(p.id, p.place);
  if (a === 'del' && x) { st.tx = st.tx.filter((y) => y !== x); say(L('Gone. ', 'Hata diya. ') + leftLine()); }
  if (a === 'did') spend([{ amt: p.amt, name: p.name, cat: K.category(p.name, st.learn) }], 'chat');
  if (a === 'nope') say(L('That is my friend! ' + K.fmt(p.amt) + ' stays in the pocket.', 'Yeh hui na baat! ' + K.fmt(p.amt) + ' jeb mein hi rahe.'));
  if (a === 'paybill') { st.ctx = null; const y = payBill(p.bill, p.amt); if (y) say(billLine(y, st.bills.find((b) => b.id === p.bill)), { rows: [y.id] }); }
  if (a === 'askbill') { say(L('How much was it?', 'Kitna aaya?')); st.ctx = { ask: 'bill', id: p.bill }; }
  if (a === 'goal') { const was = st.goal; st.goal = Math.min(p.amt, st.income + K.extra(st)); say(L('Done. ' + K.fmt(st.goal) + ' is locked away every month, before you can touch it. ', 'Ho gaya. Har mahine ' + K.fmt(st.goal) + ' pehle hi alag, haath bhi mat lagana. ') + leftLine(), was !== st.goal ? { acts: [[L('Undo', 'Wapas karo'), 'goalback', { amt: was }]] } : null); }
  if (a === 'goalback') { st.goal = p.amt; say(L('OK, back to ' + K.fmt(p.amt) + '.', 'Theek hai, wapas ' + K.fmt(p.amt) + '.')); }
  if (a === 'reset') reset(p);
  if (a === 'restore') restore();
  if (a === 'unknow') { st.know = st.know.filter((y) => y.id !== p.id); say(L('Forgotten.', 'Bhool gaya.')); }
  if (a === 'unteach') { delete st.words[p.a]; say(L('OK, forgotten.', 'Theek hai, bhool gaya.')); }
  if (a === 'bypay') { st.byPay = true; say(L('OK. Your month now runs from payday to payday. ', 'Theek hai. Ab mahina salary se salary tak. ') + leftLine()); }
  if (a === 'duebill') addDue(p);
  if (a === 'drop') dropRows(p.ids);
  if (a === 'askall') askReset(false);
  if (a === 'cathelp') say(L('Tap the one that is wrong and pick its category.', 'Jo galat hai us par tap karo aur category chun lo.'));
  if (a === 'putback') { p.tx.forEach((y) => { if (!find(y.id)) st.tx.push(y); }); if (p.bill && !st.bills.some((y) => y.id === p.bill.id)) st.bills.push(p.bill); say(L('Back in the record. ', 'Wapas likh diya. ') + leftLine(), p.tx.length ? { rows: p.tx.map((y) => y.id) } : { bl: p.bill.id }); }
  if (a === 'hide') st.ctx = null;
  if (a === 'ai') { st.ai = st.see = !!p; say(p ? L('Done. Now ask me anything about your money.', 'Ho gaya. Ab paison ke bare mein kuch bhi pucho.') : L('Fine, everything stays on this phone.', 'Theek hai, sab kuch isi phone par rahega.')); }
  if (a === 'skip') say('OK, not counted.');
  if (a === 'rec') { if (p.lines) saveBill(p); else spend(p.groups, 'receipt'); }
  if (a === 'fix') { m.acts = acts; return fixReceipt(p.lines ? p : { shop: p.shop, lines: (p.groups || []).map((g) => ({ n: g.name, q: 1, a: g.amt, c: g.cat })) }, m); }
  if (a === 'app') { st.apps[p.pkg] = p.on ? 1 : 0; if (NA) N.setAlertApp(p.pkg, p.on); say(p.on ? 'OK. I will read payment alerts from ' + p.label + ' from now on.' : 'OK. I will ignore ' + p.label + '.'); }
  save(); render(true);
}
function learn(name, c) { K.clean(name).split(' ').forEach((w) => { if (w.length > 2) st.learn[w] = c; }); }
function reminder() {
  if (!st.setup || !st.remind.on) return; const n = new Date(), t = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  if (t < st.remind.time || st.lastRemind === today()) return; st.lastRemind = today();
  const l = st.tx.filter((x) => x.t === 'out' && x.d === today()), sum = l.reduce((a, x) => a + x.amt, 0);
  const nm = l.slice(-4).map((x) => x.name).join(', ');
  say(l.length ? L('Today I have ' + K.fmt(sum) + ': ' + nm + (l.length > 4 ? ' and more' : '') + '. Did I miss anything?', 'Aaj ' + K.fmt(sum) + ' likhe hain: ' + nm + (l.length > 4 ? ' wagera' : '') + '. Kuch reh to nahi gaya?') : L('Nothing written today. Did you really spend nothing?', 'Aaj kuch nahi likha. Sach mein kuch kharch nahi kiya?')); save(); return true;
}

/* ---------- receipts ---------- */
let worker;
async function readText(canvas) {
  if (N && N.readReceipt) return new Promise((ok, no) => { window.onReceiptText = (t, err) => err ? no(new Error('native')) : ok(t); N.readReceipt(canvas.toDataURL('image/jpeg', 0.9)); });
  if (!window.Tesseract) await new Promise((ok, no) => { const s = h('script', { src: 'ocr/tesseract.min.js' }); s.onload = ok; s.onerror = () => no(new Error('net')); document.head.append(s); });
  if (!worker) { const base = new URL('ocr/', location.href).href; worker = await window.Tesseract.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true, cacheMethod: 'none', workerBlobURL: false }); await worker.setParameters({ tessedit_pageseg_mode: '4', preserve_interword_spaces: '1' }); }
  return (await worker.recognize(canvas)).data.text;
}
/* the AI reads the photo; without it, the reader inside the phone does its best */
async function readPhoto(p) {
  if (aiReady() && st.see) try {
    const f = new FormData(), stop = new AbortController(), t = setTimeout(() => stop.abort(), 50000); p.pics.forEach((b, i) => f.append('p', b, i + '.jpg'));
    try { const a = await fetch(AI + 'see' + (K.home() ? '' : '?c=' + K.cur().code), { method: 'POST', body: f, signal: stop.signal }); if (a.ok) { const o = await a.json(); if (o.receipt === false) return { none: true }; const r = K.photoReceipt(o, st.learn); if (r.total) { r.d = o.date; r.due = o.due || ''; r.unpaid = !!o.unpaid; return r; } } } finally { clearTimeout(t); }
  } catch (e) { /* the phone tries */ }
  return K.parseReceipt(await readText(p.whole), st.learn);
}
async function receipt(file, hint) {
  if (!file || busy) return; if (AI && st.see === undefined && navigator.onLine) return offerAI(() => receipt(file, hint));
  tab = 'chat'; let p;
  try { const got = await Paper.edit(await Paper.load(file), { x: ic('x', 22), turn: ic('turn', 22) }); if (!got) return; busy = true; p = await Paper.ready(got.c, got.q); } catch (e) { busy = false; say(L('I could not open that photo. Try another one.', 'Yeh photo nahi khuli. Doosri try karo.')); save(); return render(true); }
  try {
    mine('', { img: p.thumb }); render(true); const r = await readPhoto(p), n = r.d ? K.diff(r.d, today()) : -1, d = n >= 0 && n <= 4000 ? r.d : hint;
    if (r.none) say(L('That does not look like a receipt. Try another photo, or just tell me what you spent.', 'Yeh receipt to nahi lag rahi. Doosri photo do, ya bas bata do kitna kharcha hua.'));
    else if (r.total && isDue(r)) { const due = r.due || (r.d > today() ? r.d : ''), b = { shop: r.shop, lines: r.lines, total: r.total, paid: r.paid, due, name: dueName(r) };
      say(L(b.name + ', ' + K.fmt(b.paid) + (due ? ', due ' + niceDay(due) : '') + '. Not paid yet. Shall I put it in your bills?', b.name + ', ' + K.fmt(b.paid) + (due ? ', ' + niceDay(due) + ' tak dena hai' : '') + '. Abhi diya nahi. Bills mein daal doon?'), { bill: Object.assign({ d: due || undefined, isDue: 1 }, b), acts: [[L('Add to my bills', 'Haan, bills mein daalo'), 'duebill', b], [L('Already paid', 'Yeh de diya'), 'rec', Object.assign({}, b, { d: today() })], [L('Fix it', 'Theek karo'), 'fix', b]] }); }
    else if (r.total) { const b = { shop: r.shop, d, lines: r.lines, total: r.total, paid: r.paid, tax: r.taxIn ? r.tax : 0 }, count = r.lines.filter((x) => !x.x).length;
      say((r.ok ? L('I read ' + K.fmt(r.total) + (r.shop ? ' from ' + r.shop : '') + (count > 1 ? ', ' + count + ' items' : '') + '.', (r.shop ? r.shop + ' ka ' : '') + K.fmt(r.total) + ' ka bill' + (count > 1 ? ', ' + count + ' cheezein' : '') + '.') : L('I read ' + K.fmt(r.total) + (r.shop ? ' from ' + r.shop : '') + ', but one line is not clear. Please check it.', (r.shop ? r.shop + ' ka ' : '') + K.fmt(r.total) + ' ka bill, lekin ek line saaf nahi parhi gayi. Zara dekh lo.')) + ' ' + (d ? L('Is this right?', 'Theek hai?') : L('I cannot see the date. Was it today?', 'Tareekh nazar nahi aayi. Aaj ka hai?')),
        { bill: b, acts: [[d ? L('Looks right', 'Haan, theek hai') : L('Yes, today', 'Haan, aaj ka'), 'rec', b], [d ? L('Fix it', 'Theek karo') : L('Fix it or set the date', 'Tareekh ya kuch aur theek karo'), 'fix', b]] }); }
    else say(L('I could not find the total. Try a flat, bright photo, or type it like "' + K.eg('1,370') + ' groceries".', 'Total nahi mila. Seedhi aur roshan photo lo, ya likh do, jaise "' + K.eg('1,370') + ' groceries".'), { acts: [[L('Type the total', 'Total likho'), 'fix', { lines: [], total: 0, shop: r.shop }]] });
  } catch (e) { say(navigator.onLine ? L('I could not read that photo. Type it instead, like "' + K.eg('1,370') + ' groceries".', 'Yeh photo nahi parh saka. Likh do, jaise "' + K.eg('1,370') + ' groceries".') : L('No internet right now. Type it, like "' + K.eg('1,370') + ' groceries".', 'Abhi internet nahi hai. Likh do, jaise "' + K.eg('1,370') + ' groceries".')); }
  busy = false; save(); render(true);
}
const money = (v) => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: v % 1 ? 2 : 0 });
/* the bill as it was read: every line, then fees, tax and points */
function billCard(b) {
  const li = (n, q, a, c) => h('div', { class: 'bl' + (c ? ' ' + c : '') }, h('span', {}, n, q && q !== 1 ? h('span', { class: 'mut' }, ' × ' + q) : null), h('span', {}, money(a))), got = b.lines.filter((x) => !x.x), more = b.lines.filter((x) => x.x && x.n !== 'Loyalty points'), pts = b.lines.find((x) => x.n === 'Loyalty points');
  return h('div', { class: 'bill' }, h('div', { class: 'bl b' }, h('span', {}, b.shop || 'Bill'), h('span', { class: 'mut' }, b.d ? (b.isDue ? 'Due ' : '') + niceDay(b.d) : 'No date')), got.map((x) => li(x.n, x.q, x.a)), more.length ? h('div', { class: 'hr' }) : null, more.map((x) => li(x.n, 0, x.a, x.n === 'Not read clearly' ? 'warn' : '')), h('div', { class: 'hr' }), li('Total', 0, b.total, 'b'), b.tax ? h('div', { class: 'mut sm' }, 'Sales tax ' + money(b.tax) + ' is inside the prices') : null, pts ? [li('Loyalty points', 0, pts.a), li('You paid', 0, b.paid, 'b')] : null);
}
/* a bill that still has to be paid is not an expense yet: it goes to Monthly bills with its date */
const isDue = (r) => r.unpaid || (r.due && r.due >= today()) || (!!r.d && r.d > today() && (r.lines || []).every((x) => x.c === 'Bills'));
const dueName = (r) => { const k = K.kindsIn(K.clean([r.shop].concat((r.lines || []).map((x) => x.n)).join(' '))); return k.length ? k[0] : K.cap(r.shop || 'Bill'); };
function addDue(p, quiet) {
  const day = p.due ? Number(p.due.slice(8)) : 0, [b] = putBill({ name: p.name || dueName(p), amt: p.paid, day }), c = K.cycle(st, today(), 0);
  /* the date on the bill decides the month, also when it is already late */
  b.from = p.due && p.due >= c.end ? c.end : ''; const paid = K.summary(st, today(), 0).bills.find((x) => x.id === b.id).paid; if (quiet) return b;
  say(L(b.name + ', ' + K.fmt(b.amt) + ', is in your bills' + (p.due ? ', due ' + niceDay(p.due) + '. I will remind you 2 days before. ' : '. ') + (paid ? '' : 'I have hidden that money from you. ') + 'If next month is a different amount, just tell me. ', b.name + ', ' + K.fmt(b.amt) + ', bills mein daal diya' + (p.due ? ', ' + niceDay(p.due) + ' tak dena hai. 2 din pehle yaad dilaunga. ' : '. ') + (paid ? '' : 'Yeh paise abhi se chupa diye. ') + 'Agle mahine alag aaye to bata dena. ') + leftLine());
  st.chat[st.chat.length - 1].bl = b.id; if (!b.day) { st.chat[st.chat.length - 1].text += ' ' + L('Which date is it due?', 'Kis tareekh ko dena hota hai?'); st.ctx = { ask: 'billday', id: b.id }; } return b;
}
/* before this was fixed, an unpaid bill was written as spent on a day that has not come yet */
function repairDue() {
  const l = st.tx.filter((x) => x.t === 'out' && x.cat === 'Bills' && x.d > today()); if (!l.length) return;
  st.tx = st.tx.filter((x) => !l.includes(x)); const names = l.map((x) => addDue({ shop: x.name, lines: [{ n: (x.items || []).map((y) => y[0]).join(' '), c: 'Bills' }], paid: x.amt, due: x.d }, 1)).map((b) => b.name + ', ' + K.fmt(b.amt));
  say(L('I had written ' + names.join(' and ') + ' as already spent, but it is not due yet. I moved it to your bills.', names.join(' aur ') + ' ko maine kharch likh diya tha, lekin woh abhi dena hai. Ab bills mein daal diya.')); save();
}
function saveBill(b) {
  const d = b.d && b.d <= today() ? b.d : today(), rc = [K.clean(b.shop || ''), d, b.paid].join('|'); if (!b.sure && st.tx.some((x) => x.rc === rc)) return say(L('This bill is already written. Count it again?', 'Yeh bill pehle se likha hua hai. Dobara ginun?'), { acts: [[L('No', 'Nahi'), 'skip'], [L('Count it again', 'Haan, dobara'), 'rec', Object.assign({}, b, { sure: 1 })]] });
  spend(K.billGroups(b.lines, b.shop).map((g) => Object.assign(g, { d, rc })), 'receipt');
}
/* every line can be changed, removed or added, and the total follows */
function fixReceipt(p, m) {
  const lines = (p.lines || []).map((x) => Object.assign({}, x)), name = h('input', { value: p.shop || '', placeholder: 'Shop', maxlength: '32' }), d = h('input', { type: 'date', value: p.due || p.d || today(), max: p.due ? '' : today() }), list = h('div', { class: 'fl' }), sum = h('b'), num = (i) => { const v = Number(i.value.replace(/,/g, '').replace('−', '-')); return isFinite(v) ? Math.round(v * 100) / 100 : 0; }; if (!lines.length) lines.push({ n: '', q: 1, a: 0, c: 'Food' });
  const add = () => { sum.textContent = money(Math.round(lines.reduce((v, x) => v + x.a, 0) * 100) / 100); }, row = (x) => {
    const n = h('input', { value: x.n, maxlength: '48', placeholder: 'Item', 'aria-label': 'Item', oninput: () => { x.n = n.value; } }), a = h('input', { class: 'fa', inputmode: 'decimal', value: x.a ? String(x.a) : '', placeholder: '0', 'aria-label': 'Amount', oninput: () => { x.a = num(a); add(); } }), c = h('select', { 'aria-label': 'Category', onchange: () => { x.c = c.value; } }, K.CATS.map((k) => h('option', { value: k }, k))); c.value = x.c;
    return h('div', { class: 'fr' }, h('div', {}, n, x.x ? null : c), a, h('button', { class: 'ic', type: 'button', 'aria-label': 'Remove ' + (x.n || 'line'), onclick: () => { lines.splice(lines.indexOf(x), 1); draw(); } }, ic('x', 20)));
  }, draw = () => { list.replaceChildren(...lines.map(row)); add(); }; draw();
  sheet('Fix the bill', (close) => [field('Shop', name), field(p.due ? 'Due date' : 'Date', d), list, h('button', { class: 'pill', type: 'button', onclick: () => { lines.push({ n: '', q: 1, a: 0, c: (lines[0] || {}).c || 'Food' }); draw(); const i = list.lastChild.querySelector('input'); if (i) i.focus(); } }, 'Add a line'), h('div', { class: 'line b' }, h('span', {}, p.due ? 'To pay' : 'You paid'), sum),
    h('button', { class: 'bigb', onclick: () => { const ok = lines.filter((x) => x.a), v = Math.round(ok.reduce((t, x) => t + x.a, 0) * 100) / 100; if (!(v > 0)) return toast('Write an amount first.'); if (m) m.acts = null; close(); if (p.due) addDue({ shop: name.value.trim(), name: name.value.trim() === (p.shop || '') ? p.name : K.cap(name.value.trim()), lines: ok, paid: v, due: d.value || p.due }); else saveBill({ shop: name.value.trim(), d: d.value || today(), lines: ok.map((x) => Object.assign(x, { n: x.n.trim() || 'Item' })), paid: v, total: v, sure: 1 }); save(); render(true); } }, 'Save')]);
}
/* ---------- voice ---------- */
let rec = null, heard = '', typed = '', hush = 0;
function voiceHelp() {
  sheet('Speak with your keyboard', (close) => [h('div', {}, 'Your phone did not let Kanjoos use the mic directly. The keyboard mic works just as well:'),
    ['Tap the message box.', 'Tap the mic on your keyboard and speak.', 'Tap the arrow to send.'].map((x, i) => h('div', { class: 'row', style: 'justify-content:flex-start' }, h('b', {}, i + 1), h('span', { style: 'font-weight:400;white-space:normal' }, x))),
    iOS ? h('div', { class: 'mut sm' }, 'To speak Urdu on iPhone, add the Hindi keyboard: Settings > General > Keyboard > Keyboards. Spoken Hindi and Urdu sound the same, and Kanjoos turns it into Roman Urdu.') : null,
    h('button', { class: 'bigb', onclick: () => { close(); const i = $('#say'); if (i) i.focus({ preventScroll: true }); } }, 'Open the keyboard')]);
}
function voice() {
  if (rec) return stopVoice('keep');
  /* the better listener is chosen by itself: the speech AI when there is internet, the phone's own voice reader otherwise */
  if (AI && navigator.onLine && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && !noMic) { if (st.see === undefined) return offerAI(voice); if (st.ai && st.see) return record2(); }
  if (N) return N.startVoice(st.voice);
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return voiceHelp();
  typed = draft.trim();
  /* iPhone has no Urdu voice, but its Hindi voice understands spoken Urdu */
  listen(R, st.voice === 'ur-PK' ? (iOS ? ['hi-IN', 'en-IN'] : ['ur-PK', 'hi-IN']) : ['en-IN', 'en-US'], 0);
}
/* ---------- voice: the sound is kept as raw samples, and sent while you pause, so the words are ready when you finish ---------- */
let writing = null, noMic = false;
async function record2() {
  typed = draft.trim(); heard = ''; const r = rec = { mic: 1, how: '', typed, pcm: [], n: 0, spoke: 0, quiet: 0, tries: 0, live: { on: false, fin: '', cur: '', text: '', lang: '', wait: [], rest: 0, peak: 0.08, shown: [] } }; redraw(); liveOpen(r);
  try {
    const C = window.AudioContext || window.webkitAudioContext, ctx = r.ctx = new C(); if (ctx.state !== 'running') ctx.resume().catch(() => { });
    const stream = r.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    if (rec !== r) { liveShut(r); return shutMic(r); } if (ctx.state !== 'running') ctx.resume().catch(() => { });
    const src = ctx.createMediaStreamSource(stream), hp = ctx.createBiquadFilter(), sp = r.sp = ctx.createScriptProcessor(4096, 1, 1), rate = ctx.sampleRate; hp.type = 'highpass'; hp.frequency.value = 80; r.rate = rate; let floor = 0.012;
    sp.onaudioprocess = (e) => {
      if (rec !== r) return; const x = e.inputBuffer.getChannelData(0), ms = x.length / rate * 1000; r.pcm.push(new Float32Array(x)); r.n += x.length; stream1(r, x);
      let q = 0; for (let i = 0; i < x.length; i++) q += x[i] * x[i]; const lv = Math.sqrt(q / x.length), loud = lv > Math.max(0.012, floor * 2.4), sec = Math.floor(r.n / rate);
      if (loud) { r.spoke += ms; r.quiet = 0; } else { r.quiet += ms; floor = Math.min(0.06, floor * 0.95 + lv * 0.05); }
      const w = $('.wave'), t = $('.heard'); if (w) Array.from(w.children).forEach((i, k) => { i.style.height = Math.min(24, 5 + lv * 160 * (0.6 + 0.4 * Math.sin(r.n / 9000 + k * 1.7))) + 'px'; });
      const lv1 = r.live, got = lv1.text || (r.try && r.try.at === r.spoke && r.try.text), clock = '0:' + String(sec).padStart(2, '0'), s1 = $('.sec'); if (s1) s1.textContent = clock; if (!lv1.text && got) wordsIn(r, got); if (t && !got) t.textContent = (r.spoke ? 'Listening ' : 'Speak now ') + clock;
      /* a short pause: the careful look starts already. With live words it is only needed to check amounts */
      if (r.spoke > 250 && r.quiet > 330 && r.tries < 5 && (!r.try || r.try.at !== r.spoke) && (!lv1.on || /\d/.test(lv1.text))) { r.tries++; hearIt(r); }
      if ((r.spoke > 250 && r.quiet > (got ? 1700 : 2300)) || sec >= 30) stopVoice('send'); else if (r.spoke <= 250 && sec >= 9) { stopVoice('drop'); toast('I heard nothing. Tap the mic and try again.'); }
    };
    src.connect(hp); hp.connect(sp); sp.connect(ctx.destination);
    r.tick = setTimeout(() => { if (rec === r && !r.n) { stopVoice('drop'); noMic = true; toast('Using your phone\'s own voice reader.'); voice(); } }, 3500);
  } catch (e) { shutMic(r); liveShut(r); if (rec === r) { rec = null; draft = typed; typed = ''; redraw(); } if (e && e.name === 'NotAllowedError') toast('Allow the microphone for Kanjoos in your phone settings, then try again.'); else { noMic = true; voice(); } }
}
/* the live line: sound goes out as it is spoken, words come back about every second */
function liveOpen(r) {
  /* past their share the words come after speaking, from the careful look, which costs far less */
  const v = r.live; let ws; if (usedToday('-vo') >= (boss() ? VOICE * 3 : VOICE)) return; try { ws = v.ws = new WebSocket(new URL(AI + 'live', location.href).href.replace(/^http/, 'ws')); } catch (e) { return; } ws.binaryType = 'arraybuffer';
  ws.onopen = () => { v.on = true; v.wait.splice(0).forEach((b) => ws.send(b)); };
  ws.onmessage = (e) => { let o; try { o = JSON.parse(e.data); } catch (x) { return; } if (o.f) { v.fin = (v.fin + ' ' + o.t).trim(); v.cur = ''; } else v.cur = o.t; if (o.l) v.lang = v.lang === 'ur' ? 'ur' : o.l; v.text = K.roman((v.fin + ' ' + v.cur).trim()).replace(/\s+/g, ' ').trim(); if (v.text) wordsIn(r, v.text); if (v.ended && (o.done || o.f)) v.ended(); };
  ws.onclose = ws.onerror = () => { v.on = false; v.off = true; v.wait = []; if (v.ended) v.ended(); };
}
/* the sound as small 16 kHz pieces. Silence before the first word is not sent */
function stream1(r, x) {
  const v = r.live; if (!v.ws || v.off) return; const k = r.rate / 16000, out = []; let a = v.rest; for (; a + k <= x.length; a += k) { let q = 0, n = 0; for (let j = Math.floor(a); j < Math.floor(a + k) || !n; j++) { q += x[j]; n++; } out.push(q / n); if (Math.abs(q / n) > v.peak) v.peak = Math.abs(q / n); } v.rest = Math.max(0, a - x.length);
  const g = Math.min(8, 0.7 / v.peak), b = new Int16Array(out.length); for (let i = 0; i < b.length; i++) b[i] = Math.max(-1, Math.min(1, out[i] * g)) * 32767;
  if (v.go) v.sec = (v.sec || 0) + b.length / 16000;
  if (v.on && v.go) return v.ws.send(b.buffer); v.wait.push(b.buffer); if (!v.go) { if (r.spoke > 60) v.go = true; else { if (v.wait.length > 6) v.wait.shift(); return; } } if (v.on) v.wait.splice(0).forEach((y) => v.ws.send(y));
}
/* after the last word: the line gives its final version, usually within a quarter of a second */
function liveEnd(r) { const v = r.live; if (!v.on || !v.go) return Promise.resolve(); return new Promise((ok) => { v.ended = ok; try { v.ws.send('end'); } catch (e) { ok(); } setTimeout(ok, 900); }); }
function liveShut(r) { const v = r.live; if (v.sec) { useUp('-vo', Math.ceil(v.sec)); v.sec = 0; } v.off = true; v.on = false; clearInterval(v.tick); if (v.ws) try { v.ws.onclose = v.ws.onerror = v.ws.onmessage = null; v.ws.close(); } catch (e) { } }
/* words arrive a few at a time and are shown one by one, so it reads like writing */
function wordsIn(r, text) {
  const v = r.live; v.want = ((r.typed ? r.typed + ' ' : '') + text).split(' '); if (v.tick) return; let k = 0;
  const step = () => { const t = $('.heard'), f = $('.comp form'); if (rec !== r && writing !== r.me) return; if (k < v.want.length) k++; else if (k > v.want.length) k = v.want.length; if (!t || !f) return; const now = v.want.slice(0, k).join(' '); f.classList.add('say'); t.classList.remove('mut'); if (t.textContent !== now) { t.textContent = now; t.scrollTop = t.scrollHeight; } }; step(); v.tick = setInterval(step, 65);
}
function shutMic(r) { clearTimeout(r.tick); if (r.sp) { r.sp.onaudioprocess = null; r.sp.disconnect(); } if (r.stream) r.stream.getTracks().forEach((t) => t.stop()); if (r.ctx) r.ctx.close().catch(() => { }); }
/* a clear, even-volume 16 kHz sound file, the size the speech AI likes best */
function wav(r) {
  const all = new Float32Array(r.n); let o = 0; for (const p of r.pcm) { if (o + p.length > r.n) break; all.set(p, o); o += p.length; } const k = r.rate / 16000, n = Math.floor(o / k), d = new Float32Array(n); let top = 0;
  for (let i = 0; i < n; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.floor((i + 1) * k)); let q = 0; for (let j = a; j < b; j++) q += all[j]; d[i] = q / (b - a); top = Math.max(top, Math.abs(d[i])); } if (top < 0.004) return null;
  const g = Math.min(12, 0.9 / top), v = new DataView(new ArrayBuffer(44 + n * 2)), T = (at, x) => { for (let i = 0; i < x.length; i++) v.setUint8(at + i, x.charCodeAt(i)); };
  T(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); T(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); T(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * g)) * 32767, true); return v.buffer;
}
function hearIt(r) {
  if (r.try) r.try.stop.abort(); const y = r.try = { at: r.spoke, lang: '', stop: new AbortController(), text: '', unsure: false }, f = wav(r); if (!f) { y.p = Promise.resolve(); return y; }
  const t = setTimeout(() => y.stop.abort(), 15000);
  y.p = fetch(AI + 'hear?l=' + (r.live.lang || 'auto'), { method: 'POST', headers: { 'content-type': 'audio/wav' }, body: f, signal: y.stop.signal }).then((a) => { if (!a.ok) throw 0; return a.json(); }).then((j) => { y.text = K.roman(String(j.text || '')).replace(/\s+/g, ' ').trim(); y.unsure = !!j.unsure; y.lang = j.lang || ''; }).catch(() => { y.bad = true; }).finally(() => clearTimeout(t)); return y;
}
const sums = (t) => (String(t).replace(/(\d),(?=\d{2,3}(\D|$))/g, '$1').match(/\d+/g) || []).sort().join();
async function written(r) {
  const how = r.how, before = r.typed; if (r.sp) r.sp.onaudioprocess = null; if (how === 'drop') { shutMic(r); liveShut(r); if (r.try) r.try.stop.abort(); return; }
  /* the careful look, only when it is needed: no live words, or an amount that must be right */
  const near = () => (r.try && r.try.at === r.spoke && !r.try.bad ? r.try : hearIt(r)); let y = null, stopped = false, need = how === 'send' && /\d/.test(r.live.text); if (!r.live.text || need) y = near();
  const me = writing = r.me = { text: r.live.text ? (before + ' ' + r.live.text).trim() : '', stop: () => { stopped = true; if (r.try) r.try.stop.abort(); liveShut(r); if (writing === me) { writing = null; draft = before; redraw(); } } }; redraw(); if (r.live.tick) { clearInterval(r.live.tick); r.live.tick = 0; }
  const line = liveEnd(r); shutMic(r); await line; let t = r.live.text; if (stopped) return; if (t) { me.text = (before + ' ' + t).trim(); redraw(); } liveShut(r); let sure = true, lang = r.live.lang;
  if (t && how === 'send' && /\d/.test(t)) { y = y || near(); await Promise.race([y.p, new Promise((ok) => setTimeout(ok, 2600))]); if (y.text && sums(y.text) !== sums(t)) { if (y.unsure) sure = false; else { t = y.text; lang = y.lang || lang; } } }
  if (!t) { y = y || near(); await y.p; if (!stopped && y.bad && !y.text) { y = hearIt(r); await y.p; } t = y.text; lang = y.lang; sure = !y.unsure; }
  if (stopped || writing !== me) return; writing = null; const all = (before + ' ' + t).trim(); spokeIn = lang || '';
  if (!t) { draft = before; redraw(); return toast(y && y.bad ? 'The speech AI did not answer. Try again, or type it.' : 'I heard nothing. Tap the mic and try again.'); }
  if (how === 'send' && sure && tab === 'chat') { draft = ''; return send(all); }
  draft = all; if (tab === 'chat') redraw(); if (!sure) toast('I am not sure about the amount. Check it, then send.');
}
const redraw = () => { const c = $('.comp'); if (c) c.replaceWith(composer()); };
const spoken = () => (typed + ' ' + K.roman(heard)).trim();
/* send: send what was heard now. keep: put it in the box to edit. drop: forget it. */
function stopVoice(how) {
  const r = rec, t = spoken(); if (!r) return; rec = null;
  if (r.mic) { r.how = how; r.typed = typed; typed = ''; draft = how === 'drop' ? r.typed : ''; redraw(); if (r.n) written(r); else { shutMic(r); liveShut(r); draft = r.typed; redraw(); } return; }
  clearTimeout(hush); clearTimeout(r.late); try { if (how === 'drop') r.abort(); else r.stop(); } catch (e) { }
  heard = ''; draft = how === 'keep' ? t : how === 'drop' ? typed : ''; typed = '';
  if (how === 'send' && t) return send(t); redraw(); if (how === 'send') toast('I heard nothing. Tap the mic and try again.');
}
function listen(R, langs, n) {
  let started = false, failed = ''; const r = rec = new R(); heard = '';
  const show = (t) => { const i = $('.heard'); if (i) { i.textContent = t; i.classList.toggle('mut', !heard); } };
  r.lang = langs[n]; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onstart = r.onaudiostart = () => { if (rec !== r) return; started = true; clearTimeout(r.late); if (!heard) show('Listening, speak now'); };
  r.onresult = (e) => {
    if (rec !== r) return; const l = Array.from(e.results); heard = l.map((x) => x[0].transcript).join(' ').trim(); show(spoken());
    /* do not wait for the phone: send when it says it is final, or after a short silence */
    clearTimeout(hush); if (heard) hush = setTimeout(() => { if (rec === r) stopVoice('send'); }, l[l.length - 1].isFinal ? 250 : 1800);
  };
  r.onerror = (e) => { failed = e.error; };
  r.onend = () => {
    if (rec !== r) return; clearTimeout(r.late); clearTimeout(hush); if (heard) return stopVoice('send');
    if (failed === 'language-not-supported' && n + 1 < langs.length) return listen(R, langs, n + 1);
    rec = null; draft = typed; typed = ''; redraw();
    if (failed === 'no-speech' || (started && !failed)) return toast('I heard nothing. Tap the mic and try again.');
    if (failed !== 'aborted') voiceHelp();
  };
  r.late = setTimeout(() => { if (!started && rec === r) { stopVoice('drop'); voiceHelp(); } }, 6000);
  redraw(); try { r.start(); } catch (e) { stopVoice('drop'); voiceHelp(); }
}
window.onVoice = (t) => { if (t) { tab = 'chat'; send(t); } };

/* ---------- sheets ---------- */
function sheet(title, make, end) {
  const prev = document.activeElement, layer = $('#layer');
  const close = () => { layer.replaceChildren(); document.removeEventListener('keydown', esc); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); };
  const esc = (e) => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc);
  layer.replaceChildren(h('div', { class: 'veil', onclick: (e) => { if (e.target.className === 'veil') close(); } }, h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' }, h('h2', {}, title), make(close), h('button', { class: 'bigb soft', onclick: close }, end || 'Cancel'))));
  layer.querySelector('.sheet').focus({ preventScroll: true });
}
const field = (l, i) => h('label', { class: 'fld' }, l, i);
function chips(get, set) { const w = h('div', { class: 'wrap' }); const draw = () => w.replaceChildren(...K.CATS.map((c) => h('button', { class: 'pill' + (get() === c ? ' sel' : ''), 'aria-pressed': String(get() === c), onclick: () => { set(c); draw(); } }, c))); draw(); return w; }
function edit(x) {
  const amt = h('input', { inputmode: 'decimal', value: String(x.amt) }), name = h('input', { value: x.name, maxlength: '40' }), d = h('input', { type: 'date', value: x.d, max: today() }); let cat = x.cat;
  sheet(x.t === 'out' ? 'Edit expense' : x.t === 'in' ? 'Edit income' : x.t === 'pay' ? 'Edit card payment' : 'Edit saving', (close) => [field('Amount', amt), field('Name', name), field('Date', d), x.t === 'out' ? chips(() => cat, (c) => { cat = c; }) : null, x.items && x.items.length ? h('div', { class: 'bill' }, x.items.map((i) => h('div', { class: 'bl' }, h('span', {}, i[0], i[1] && i[1] !== 1 ? h('span', { class: 'mut' }, ' × ' + i[1]) : null), h('span', {}, money(i[2]))))) : null,
    h('button', { class: 'bigb', onclick: () => { const v = Number(amt.value.replace(/,/g, '')); if (!(v > 0)) return toast('Write an amount first.'); if (cat !== x.cat) learn(name.value, cat); Object.assign(x, { amt: v, name: name.value.trim() || x.name, d: d.value || x.d, cat }); close(); save(); render(); } }, 'Save'),
    h('button', { class: 'bigb red', onclick: () => { st.tx = st.tx.filter((t) => t !== x); close(); save(); render(); toast('Deleted.'); } }, 'Delete')]);
}
function typeNum(title, val, min, max, ok) { const i = h('input', { inputmode: 'decimal', value: String(val) }); sheet(title, (close) => [field('Number', i), h('button', { class: 'bigb', onclick: () => { const v = Number(i.value.replace(/,/g, '')); if (!isFinite(v) || i.value === '') return toast('Write a number.'); close(); ok(Math.min(max, Math.max(min, v))); } }, 'OK')]); }

/* ---------- pieces ---------- */
function slider(label, val, min, max, step, show, set, hard) {
  const b = h('button', { class: 'b', 'aria-label': label + ': type a number', onclick: () => typeNum(label, val, min, hard || max, (v) => { set(v); render(); }) }, h('b', {}, show(val)));
  const r = h('input', { type: 'range', min: String(min), max: String(Math.max(max, val)), step: String(step), 'aria-label': label, oninput: () => { val = Number(r.value); b.firstChild.textContent = show(val); set(val); } }); r.value = val;
  return h('div', { class: 'sl' }, h('span', {}, label, b), r);
}
function kbubble(m) {
  const rows = (m.rows || []).map((id) => st.tx.find((t) => t.id === id)).filter(Boolean);
  return h('div', { class: 'k' }, face(34), h('div', {}, (m.wait === 1 && (thinking || busy || !m.text)) ? live ? h('div', { class: 'live' }, live) : h('div', { class: 'live dots', 'aria-label': 'Kanjoos is thinking' }, h('i'), h('i'), h('i')) : m.j && m === st.chat[st.chat.length - 1] && !thinking ? h('div', { class: 'joke' }, h('div', {}, m.text), h('button', { class: 'shr', 'aria-label': 'Share this insult', onclick: () => shareSheet(m.j) }, h('span', {}, ic('send', 19)))) : h('div', {}, m.text),
    rows.map((x) => h('button', { class: 'row', 'aria-label': 'Edit ' + x.name, onclick: () => edit(x) }, h('span', {}, x.name + ' ', x.t === 'out' ? h('span', { class: 'mut' }, x.cat) : null), h('span', {}, K.raw(x.amt)))),
    m.bill ? billCard(m.bill) : null,
    (m.show || []).map((g) => h('div', { class: 'row' }, h('span', {}, g[0] + ' ', h('span', { class: 'mut' }, g[1])), h('span', {}, K.raw(g[2])))),
    m.acts ? h('div', { class: 'wrap' }, m.acts.map((a, i) => h('button', { class: 'pill' + (i === 0 && m.acts.length < 4 ? ' dk' : ''), onclick: () => act(m, a[1], a[2]) }, a[0]))) : null, m.l && m === st.chat[st.chat.length - 1] && !thinking ? rate(m) : m.ai && !m.wait ? h('div', { class: 'ths' }, flag(m)) : null));
}
/* every reply of the online AI can be reported, without leaving the app */
const flag = (m) => h('button', { class: 'th', 'aria-label': 'Report this AI reply', onclick: () => reportSheet(m) }, ic('flag', 18));
function reportSheet(m) {
  sheet('Report this AI reply', (close) => [h('div', { class: 'mut sm' }, 'The reply goes to the maker of Kanjoos, without your name and numbers, and disappears from your chat.'), ...[['offensive', 'Offensive or rude'], ['harmful', 'Harmful or unsafe'], ['wrong', 'Wrong information'], ['other', 'Something else']].map((w) => h('button', { class: 'bigb soft', onclick: async (e) => {
    const b = e.target; b.disabled = true; b.textContent = 'Sending...'; const r = await api('report', { text: Brain.mask(m.text, myNames(), 400), why: w[0], lang: st.lang }); if (r.s !== 200) { b.disabled = false; b.textContent = w[1]; return toast('Could not send it. Check your internet and try again.'); }
    close(); m.text = L('You reported this reply, so I removed it.', 'Tumne is jawab ki shikayat ki, is liye hata diya.'); delete m.ai; delete m.j; delete m.l; save(); render(); toast('Reported. Thank you.'); } }, w[1]))]);
}
/* thumbs: more jokes like this, or never this one again */
function rate(m) {
  const v = st.taste[m.l[0]] || 0, b = (n, label) => h('button', { class: 'th' + (v === n ? ' on' : ''), 'aria-label': label, 'aria-pressed': String(v === n), onclick: () => { m.l.forEach((k) => { if (v === n) delete st.taste[k]; else { delete st.taste[k]; st.taste[k] = n; } }); save(); render(); if (v !== n) toast(n > 0 ? L('More like this, then.', 'Theek hai, aise aur sunaunga.') : L('OK, not that one again.', 'Theek hai, yeh wali ab nahi.')); } }, ic(n > 0 ? 'up1' : 'dn1', 18));
  return h('div', { class: 'ths' }, b(1, 'I like this reply'), b(-1, 'I do not like this reply'), m.ai ? flag(m) : null);
}
/* ---------- the picture for friends (card.js draws it) ---------- */
function shareSheet(j, rep) {
  const amt = !rep && (j.a || Brain.hide(j.t) !== j.t); let skin = kept('-card') || 'y', show = false, file = null, turn = 0;
  const c = h('canvas', { class: 'pic', width: '1080', height: '1920', role: 'img', 'aria-label': rep ? 'Your monthly report' : Brain.hide(j.t) }), go = h('button', { class: 'bigb shg', disabled: true, onclick: () => sendPic(file, rep) }, ic('send', 20), 'Share');
  const draw = async () => { const me1 = ++turn; go.disabled = true; try { const b = await Card.draw(c, rep ? { skin, rep } : { skin, text: show ? j.t : Brain.hide(j.t), tag: show ? j.a : j.n }, WALLET); if (me1 !== turn || !b) return; file = new File([b], 'kanjoos.png', { type: 'image/png' }); go.disabled = false; } catch (e) { toast('The picture could not be made. Please try again.'); } };
  const dots = h('div', { class: 'skins' }), dot = () => dots.replaceChildren(...[['y', 'Yellow', '#FFD02E'], ['k', 'Black', '#15171C'], ['w', 'White', '#FFFFFF']].map((x) => h('button', { class: skin === x[0] ? 'on' : '', 'aria-label': x[1], 'aria-pressed': String(skin === x[0]), onclick: () => { skin = x[0]; kept('-card', skin); dot(); draw(); } }, h('i', { style: 'background:' + x[2] })))); dot(); draw();
  sheet(rep ? 'Share your report' : 'Share this insult', () => [c, h('div', { class: 'skrow' }, dots, h('button', { class: 'pill shb', onclick: () => { const ok = () => toast('Link copied. In an Instagram story, add it with the Link sticker.'), no = () => toast('Could not copy. The link is ' + Card.LINK); if (N && N.copy) { N.copy('https://' + Card.LINK); return ok(); } try { navigator.clipboard.writeText('https://' + Card.LINK).then(ok, no); } catch (e) { no(); } } }, ic('copy', 18), 'Copy link')), amt ? h('label', { class: 'amtsw' }, h('span', {}, 'Show the amount'), swI('Show the amount', false, (v) => { show = v; draw(); })) : null, go], 'Close');
}
async function sendPic(f, rep) {
  if (!f) return; const link = 'https://' + Card.LINK, d = { files: [f] };
  /* the link always goes along; it is also written inside the picture, for apps that drop the words */
  d.text = (rep ? L('My Kanjoos report.', 'Meri Kanjoos report.') : L('My expense app insults me.', 'Yeh app meri be-izzati karti hai.')) + ' ' + link;
  if (N) { if (!N.shareImage) return toast('Please update Kanjoos to share pictures.'); const r = new FileReader(); r.onload = () => N.shareImage(r.result, d.text); r.readAsDataURL(f); return; }
  if (navigator.canShare && navigator.canShare(d)) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); toast('Saved as a picture. Post it from your photos or downloads.');
}
const reportOf = (off) => { const r = Brain.report(st, today(), off, st.lang === 'en'); return r && Object.assign(r, { title: st.lang === 'en' ? 'My ' + r.month + ' Kanjoos report' : r.month + ' ki Kanjoos report' }); };
function openReport(off) { const r = reportOf(off); if (!r) return toast('Not enough written in that month yet.'); shareSheet(null, r); }
/* in the first week of a month, offer the report of the month that ended, once */
function monthly() {
  if (!st.setup) return false; const c = K.cycle(st, today(), 0); if (st.nudged.report === c.start || K.diff(c.start, today()) > 6) return false; const r = reportOf(-1); if (!r) return false;
  st.nudged.report = c.start; say(L('Your ' + r.month + ' report is ready. ' + r.n + ' times ' + r.name + '. Your friends should know.', r.month + ' ki report tayyar hai. ' + r.n + ' dafa ' + r.name + '. Doston ko bhi pata chalna chahiye.'), { acts: [[L('Show my report', 'Report dikhao'), 'report', { d: K.cycle(st, today(), -1).start }], [L('Not now', 'Abhi nahi'), 'hide']] }); return true;
}
function chatTab() {
  if (!st.chat.length && !busy) return h('div', { class: 'body' }, h('div', { class: 'hero' }, face(140), h('h1', {}, first() ? first() + ', what did you spend today?' : 'What did you spend today?'), h('div', { class: 'wrap' }, [K.eg('200 chai'), K.eg('500 petrol'), 'How can I save more?'].map((t) => h('button', { class: 'pill', onclick: () => { if (/afford|How/.test(t)) return send(t); const i = $('#say'); draft = t; render(); const j = $('#say'); j.focus({ preventScroll: true }); } }, t)))));
  let d = ''; const log = h('div', { class: 'log' });
  st.chat.slice(-60).forEach((m) => { if (m.d !== d) { d = m.d; log.append(h('div', { class: 'when' }, K.cap(niceDay(d)))); } log.append(m.k ? kbubble(m) : h('div', { class: 'me' }, m.img ? h('img', { src: m.img, alt: 'Your receipt photo' }) : m.text)); });
  if (busy || (thinking && !(st.chat[st.chat.length - 1] || {}).wait)) log.append(kbubble({ wait: 1 }));
  return h('div', { class: 'body', id: 'log' }, log);
}
function composer() {
  if (writing) return h('div', { class: 'comp' }, h('form', { class: 'rec' + (writing.text ? ' say' : ''), onsubmit: (e) => e.preventDefault() }, h('button', { class: 'rb', type: 'button', 'aria-label': 'Cancel', onclick: () => writing && writing.stop() }, ic('x', 22)), h('div', { class: 'dots', style: 'padding-left:6px' }, h('i'), h('i'), h('i')), h('div', { class: 'heard' + (writing.text ? '' : ' mut'), role: 'status' }, writing.text || 'Writing what you said')));
  if (rec) return h('div', { class: 'comp' }, h('form', { class: 'rec', onsubmit: (e) => { e.preventDefault(); stopVoice('send'); } }, h('button', { class: 'rb', type: 'button', 'aria-label': 'Cancel recording', onclick: () => stopVoice('drop') }, ic('x', 22)),
    h('div', { class: 'wave' + (rec.mic ? ' live' : ''), 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')), h('div', { class: 'sec', 'aria-hidden': 'true' }), h('div', { class: 'heard' + (heard ? '' : ' mut'), role: 'status' }, heard ? spoken() : 'Starting the mic'),
    h('button', { class: 'rb', type: 'button', 'aria-label': 'Pause and edit', onclick: () => stopVoice('keep') }, ic('pause', 22)), h('button', { class: 'go on', type: 'submit', 'aria-label': 'Send what I said' }, ic('up', 22))));
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; receipt(f); } });
  const go = h('button', { class: 'go', type: 'submit' }), inp = h('input', { id: 'say', autocomplete: 'off', autocapitalize: 'none', enterkeyhint: 'send', placeholder: 'Ask Kanjoos', 'aria-label': 'Say or type what you spent' });
  const sync = () => { draft = inp.value; const on = !!draft.trim(), wait = thinking && !on; go.replaceChildren(ic(wait ? 'stop' : 'up', 22)); go.className = on ? 'go on' : 'go'; go.disabled = !on && !wait; go.setAttribute('aria-label', wait ? 'Stop' : 'Send'); }; inp.value = draft; inp.addEventListener('input', sync); sync();
  const plus = () => sheet('Add', (close) => [h('button', { class: 'bigb', onclick: () => { close(); file.click(); } }, 'Photo of a receipt'), h('button', { class: 'bigb soft', onclick: () => { close(); addIncome(); } }, 'Other income'), h('div', { class: 'mut sm' }, 'You can also paste a bank message in the chat.')]);
  return h('div', { class: 'comp' }, h('form', { onsubmit: (e) => { e.preventDefault(); const t = inp.value; if (!t.trim()) { if (halt) halt(); return; } draft = ''; const f = document.activeElement === inp; send(t); if (f) $('#say').focus({ preventScroll: true }); } }, h('button', { class: 'rb', type: 'button', 'aria-label': 'Add a receipt or income', onclick: plus }, ic('plus', 24)), inp, file, h('button', { class: 'rb mic', type: 'button', 'aria-label': 'Speak', onclick: voice }, ic('mic', 23)), go));
}
/* ---------- month and year ---------- */
const capPill = (label, k, y) => h('button', { class: 'cap' + (pick === k ? ' on' : ''), 'aria-expanded': String(pick === k), 'aria-label': (k === 'm' ? 'Month: ' : 'Year: ') + label, onclick: () => { pick = pick === k ? '' : k; if (k === 'y') yearSeen = y; render(); } }, label, h('span', { class: 'chev' + (pick === k ? ' up' : '') }, ic('right', 16)));
const goMonth = (off) => { back = off; pick = ''; render(); };
function monthGrid() {
  const c = K.cycle(st, today(), back), l = K.yearOf(st, today(), c.year);
  return h('div', { class: 'mg' }, l.map((x) => h('button', { class: (x.off === back ? 'on' : '') + (x.any ? ' dot' : ''), disabled: x.ahead, 'aria-label': x.name + ' ' + c.year + (x.any ? ', has records' : ''), 'aria-pressed': String(x.off === back), onclick: () => goMonth(x.off) }, x.name.slice(0, 3))));
}
function yearView() {
  const q = K.num, years = K.yearsOf(st, today()), now = K.cycle(st, today(), 0).year, y = years.includes(yearSeen) ? yearSeen : now, l = K.yearOf(st, today(), y), some = l.filter((x) => x.any), real = some.filter((x) => x.spent > 0 || x.off === 0), sum = (k, a) => a.reduce((v, x) => v + x[k], 0), inc = sum('income', some), sp = sum('spent', some), sv = sum('saved', real), top = Math.max(1, ...l.map((x) => Math.max(x.income, x.spent)));
  /* the newest month of that year that has something in it */
  const go = (v) => { yearSeen = v; const m = K.yearOf(st, today(), v).filter((x) => !x.ahead), h2 = m.filter((x) => x.any).pop() || m[m.length - 1]; back = h2.off; render(); }, early = years[0] - 1;
  return h('div', { class: 'body' }, h('div', { class: 'yp' }, years.slice(-6).map((v) => h('button', { class: 'pill' + (v === y ? ' sel' : ''), 'aria-pressed': String(v === y), onclick: () => go(v) }, String(v))), early > now - 10 ? h('button', { class: 'pill add', 'aria-label': 'Add the year ' + early, onclick: () => { st.years = (st.years || []).concat(early); save(); go(early); } }, ic('plus', 16), String(early)) : null),
    h('div', { style: 'padding:0 4px' }, h('div', { class: 'mut' }, sp || y === now ? (sv < 0 ? 'You spent more than you earned by' : y === now ? 'Saved in ' + y + ', with this month\'s goal' : 'You saved in ' + y) : 'In ' + y), h('h1', { class: 'num', style: sp || y === now ? (sv < 0 ? 'color:var(--red)' : '') : 'font-size:34px;line-height:40px;letter-spacing:-.8px' }, sp || y === now ? K.fmt(Math.abs(sv)) : 'No expenses yet')),
    h('div', { class: 'key' }, [['Income', inc, 'var(--inc)'], ['Spent', sp, 'var(--y)'], ['Saved', Math.max(0, sv), 'var(--g)']].map((k) => h('div', {}, h('div', { class: 'mut sm' }, h('i', { style: 'background:' + k[2] }), k[0]), h('div', { class: 'b' }, q(k[1]))))),
    h('div', { class: 'hist' }, h('div', { style: 'display:flex;justify-content:space-between;padding:0 4px;font-size:15px;line-height:20px' }, h('span', { class: 'b' }, 'All of ' + y), h('span', { class: 'mut leg' }, h('i', { style: 'background:var(--inc)' }), 'Income', h('i', { style: 'background:var(--y)' }), 'Spent')),
      h('div', { class: 'bars b12' }, l.map((x) => h('button', { class: x.off === back ? 'on' : '', disabled: x.ahead, 'aria-label': x.name + ', income ' + q(x.income) + ', spent ' + q(x.spent), onclick: () => goMonth(x.off) }, h('span', { class: 'p' }, h('i', { style: 'height:' + (x.any ? x.income / top * 70 : 0) + 'px;background:' + (x.any ? 'var(--inc)' : 'var(--line)') }), h('i', { style: 'height:' + x.spent / top * 70 + 'px;background:' + (x.any ? 'var(--y)' : 'var(--line)') })), h('span', {}, x.name.slice(0, 1)))))),
    h('div', { class: 'mut sm', style: 'padding:0 4px' }, 'Tap a month to open it.'));
}
/* a month that is over can still be filled in and corrected */
const monthEnd = (c) => { const e = K.addDays(c.end, -1); return e > today() ? today() : e; };
function addPast(c) {
  const name = h('input', { placeholder: 'Shopping', maxlength: '40' }), amt = h('input', { inputmode: 'decimal', placeholder: K.eg('5000') }), d = h('input', { type: 'date', value: monthEnd(c), min: c.start, max: monthEnd(c) }); let cat = '';
  const pills = h('div'), draw = () => pills.replaceChildren(chips(() => cat || K.category(name.value, st.learn), (v) => { cat = v; })); name.oninput = draw; draw();
  sheet('Add to ' + c.name + ' ' + c.year, (close) => [field('What was it', name), field('Amount', amt), field('Date', d), pills,
    h('button', { class: 'bigb', onclick: () => { const v = Number(amt.value.replace(/,/g, '')), n = K.cap(name.value.trim()) || 'Expense'; if (!(v > 0)) return toast('Write an amount first.'); const day = d.value >= c.start && d.value <= monthEnd(c) ? d.value : monthEnd(c); if (cat && n !== 'Expense') learn(n, cat); addTx({ t: 'out', amt: v, name: n, cat: cat || K.category(n, st.learn), d: day, src: 'past' }); close(); save(); render(); toast('Saved in ' + c.name + '.'); } }, 'Save')]);
}
function pastIncome(c, was) {
  const i = h('input', { inputmode: 'decimal', value: was ? String(K.rnd(was)) : '', placeholder: String(K.fresh().income) });
  sheet('Income in ' + c.name + ' ' + c.year, (close) => [field('All income of that month', i), h('div', { class: 'mut sm' }, 'Only ' + c.name + ' ' + c.year + ' changes. Your salary now stays the same.'), h('button', { class: 'bigb', onclick: () => { const v = Number(i.value.replace(/,/g, '')); if (!isFinite(v) || v < 0 || i.value.trim() === '') return toast('Write an amount first.'); const old = K.setPastIncome(st, today(), back, v); K.note(st, [['Income, ' + c.name + ' ' + c.year, old ? K.fmt(old) : 'Not set', K.fmt(v)]], Date.now()); close(); save(); render(); toast('Saved.'); } }, 'Save')]);
}
function pastTools(s) {
  const c = s.c, file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; pick = ''; const end = monthEnd(c); back = 0; receipt(f, end); } });
  return [h('div', { style: 'display:flex;gap:8px' }, h('button', { class: 'pill dk past', onclick: () => addPast(c) }, 'Add expense'), h('button', { class: 'pill past', onclick: () => file.click() }, 'Add a bill photo'), file),
    h('div', { class: 'due', style: 'padding:4px 18px' }, h('div', { class: 'line', style: 'min-height:60px' }, h('span', {}, 'Income', h('br'), h('span', { class: 'mut sm' }, 'Only for ' + c.name + ' ' + c.year)), h('span', { style: 'display:flex;align-items:center;gap:12px' }, h('span', { class: s.income ? 'b' : 'mut', style: 'white-space:nowrap' }, s.income ? K.num(s.income) : 'Not set'), h('button', { class: 'pill', style: 'background:var(--bg)', 'aria-label': 'Edit income of ' + c.name, onclick: () => pastIncome(c, s.income) }, s.income ? 'Edit' : 'Add'))))];
}
function monthTab() {
  if (pick === 'y') return yearView();
  const t = today(), s = K.summary(st, t, back), q = K.num;
  const box = h('div', { class: 'body' }); if (pick === 'm') box.append(monthGrid());
  if (back && !s.spent) box.append(h('div', { style: 'padding:0 4px' }, h('h1', { style: 'font-size:34px;line-height:40px;letter-spacing:-.8px' }, 'Nothing written yet'), h('div', { class: 'mut', style: 'margin-top:6px' }, 'Add what you remember from ' + s.c.name + ' ' + s.c.year + '. ' + K.cycle(st, t, 0).name + ' does not change.')), ...pastTools(s));
  else {
    const over = s.left < 0;
    box.append(h('div', { style: 'padding:0 4px' }, h('div', { class: 'mut' }, back ? (!s.income ? 'You spent' : s.saved < 0 ? 'You spent more than you earned by' : 'You saved') : (over ? 'Over your limit, ' : 'Left to spend, ') + s.daysLeft + (s.daysLeft === 1 ? ' day to go' : ' days to go')), h('h1', { class: 'num', style: over && !back ? 'color:var(--red)' : '' }, K.fmt(Math.abs(back ? (s.income ? s.saved : s.spent) : s.left)))),
      h('div', { class: 'flow', role: 'img', 'aria-label': 'Income divided into spent, left and saved' }, [[s.spent, 'y'], [back ? 0 : s.left, 'line'], [s.reserved, 'bill'], [s.income || !back ? s.saved : 0, 'g']].filter((x) => x[0] > 0).map((x) => h('div', { style: 'flex:' + x[0] + ' 1 0;background:var(--' + x[1] + ')' }))),
      h('div', { class: 'key' }, [['Income', s.income, 'var(--inc)'], ['Spent', s.spent, 'var(--y)'], ...(s.reserved ? [['Bills', s.reserved, 'var(--bill)']] : []), ['Saved', back ? Math.max(0, s.saved) : s.saved, 'var(--g)']].map((k) => h('div', {}, h('div', { class: 'mut sm' }, k[2] ? h('i', { style: 'background:' + k[2] }) : null, k[0]), h('div', { class: 'b' }, q(k[1]))))));
    if (back) box.append(...pastTools(s));
    const mb = s.bills.filter((b) => !b.later); if (mb.length) box.append(h('div', { class: 'due' }, h('div', { style: 'display:flex;justify-content:space-between' }, h('span', { class: 'b' }, 'Bills this month'), h('span', { class: 'mut' }, mb.filter((b) => b.paid).length + ' of ' + mb.length + ' paid')),
      mb.map((b) => h('div', { class: 'line' }, h('span', { style: b.paid ? 'color:var(--mut)' : '' }, b.name, h('br'), h('span', { class: 'mut sm', style: !b.paid && b.late > 0 ? 'color:var(--red)' : '' }, billSub(b))), h('span', { style: 'display:flex;align-items:center;gap:12px' }, h('span', { class: b.paid ? 'mut' : 'b' }, q(b.paid ? b.paid.amt : b.amt)), b.paid ? null : h('button', { class: 'pill dk', 'aria-label': 'Pay ' + b.name, onclick: () => paySheet(b) }, 'Pay'))))));
    const cs = Object.keys(s.cats).map((c) => [c, s.cats[c]]).sort((a, b) => b[1] - a[1]);
    const blk = (c) => h('button', { class: 'blk', style: 'flex:' + Math.max(c[1], cs[0][1] * 0.45) + ' 1 0;background:' + BG[c[0]] + (c[0] === 'Bills' ? ';color:#fff' : ''), onclick: () => listCat(c[0], s) }, h('span', { class: 'n' }, c[0]), h('span', { class: 'v' }, q(c[1])));
    const pl = (c) => h('button', { class: 'pl', style: 'background:' + BG[c[0]] + (c[0] === 'Bills' ? ';color:#fff' : ''), onclick: () => listCat(c[0], s) }, h('span', {}, c[0]), h('span', { class: 'b' }, q(c[1])));
    if (cs.length) { box.append(h('div', { style: 'display:flex;gap:6px;height:' + (cs.length > 2 ? 126 : 110) + 'px' }, cs.slice(0, 2).map(blk))); if (cs.length > 5) box.append(h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:-8px' }, cs.slice(2).map(pl)));
      else if (cs.length > 2) box.append(h('div', { style: 'display:flex;gap:6px;margin-top:-8px;min-height:78px' }, blk(cs[2]), cs.length > 3 ? h('div', { style: 'flex:' + cs[0][1] * 0.6 + ' 1 0;min-width:142px;display:flex;flex-direction:column;gap:6px' }, cs.slice(3).map(pl)) : null)); }
  }
  if (reportOf(back)) box.append(h('button', { class: 'pill shb wide', onclick: () => openReport(back) }, ic('send', 18), 'Share ' + s.c.name + ' report'));
  const six = [5, 4, 3, 2, 1, 0].map((n) => K.summary(st, t, -n)), top = Math.max(1, ...six.map((x) => Math.max(x.any ? x.income : 0, x.spent)));
  box.append(h('div', { class: 'hist' }, h('div', { style: 'display:flex;justify-content:space-between;padding:0 4px;font-size:15px;line-height:20px' }, h('span', { class: 'b' }, 'Last 6 months'), h('span', { class: 'mut leg' }, h('i', { style: 'background:var(--inc)' }), 'Income', h('i', { style: 'background:var(--y)' }), 'Spent')),
    h('div', { class: 'bars' }, six.map((x, i) => h('button', { class: i - 5 === back ? 'on' : '', 'aria-label': x.c.name + ', income ' + q(x.any ? x.income : 0) + ', spent ' + q(x.spent), style: i && x.c.name === 'January' ? 'box-shadow:-1px 0 0 var(--line)' : '', onclick: () => goMonth(i - 5) }, h('span', { class: 'p' }, h('i', { style: 'height:' + (x.any ? x.income / top * 70 : 0) + 'px;background:' + (x.any ? 'var(--inc)' : 'var(--line)') }), h('i', { style: 'height:' + x.spent / top * 70 + 'px;background:' + (x.any ? 'var(--y)' : 'var(--line)') })), h('span', {}, x.c.name.slice(0, 3)))))));
  const dc = dayCard(); if (dc) box.append(dc);
  if (s.tx.length) box.append(h('div', {}, txList(s.tx)));
  return box;
}
function txList(tx) {
  let d = ''; const out = [];
  tx.map((x, i) => [x, i]).sort((a, b) => a[0].d === b[0].d ? b[1] - a[1] : a[0].d < b[0].d ? 1 : -1).forEach(([x]) => {
    if (x.d !== d) { d = x.d; const sum = tx.filter((y) => y.d === d && y.t === 'out').reduce((a, y) => a + y.amt, 0); out.push(h('div', { class: 'dayh' }, h('span', {}, (K.diff(d, today()) < 2 ? K.cap(niceDay(d)) + ', ' : '') + longDay(d)), h('span', {}, sum ? K.num(sum) : ''))); }
    out.push(h('button', { class: 'tx', 'aria-label': 'Edit ' + x.name, onclick: () => edit(x) }, h('span', {}, x.name, h('br'), h('span', { class: 'mut sm' }, x.t === 'out' ? x.cat : x.t === 'save' ? 'Moved to savings' : x.t === 'pay' ? 'Card payment, not counted again' : x.use === 'save' ? 'Income, saved' : 'Income')), h('span', { class: 'b', style: x.t === 'out' ? '' : x.t === 'pay' ? 'color:var(--mut)' : 'color:var(--g)' }, (x.t === 'in' ? '+' : '') + K.raw(x.amt))));
  });
  return out;
}
function listCat(c, s) { sheet(c + ', ' + K.fmt(s.cats[c]), () => [h('div', {}, txList(s.tx.filter((x) => x.cat === c)))]); }
/* the money plan: what comes in, what must go out, what is kept */
function calcTab() {
  const c = st.calc, sm = K.summary(st, today(), 0), box = h('div', { class: 'body' }), live = h('div', { style: 'display:flex;flex-direction:column;gap:14px' }), foot = h('div');
  const hero = (a, n, b) => h('div', {}, h('div', { class: 'mut' }, a), h('h1', { class: 'num' }, K.fmt(n)), b ? h('div', { class: 'mut sm' }, b) : null);
  box.append(h('div', { class: 'seg main' }, [['in', 'Income'], ['cost', 'Expenses'], ['grow', 'Savings']].map((x) => h('button', { class: calc === x[0] ? 'on' : '', 'aria-pressed': String(calc === x[0]), onclick: () => { calc = x[0]; $('.body').scrollTop = 0; render(); $('.body').scrollTop = 0; } }, x[1]))));
  if (calc === 'in') { box.append(hero('You earn this month', sm.income, K.fmt(st.goal) + ' is saved first' + (sm.bills.length ? ', ' + K.fmt(sm.bills.reduce((a, b) => a + (b.dup || b.later ? 0 : b.paid ? b.paid.amt : b.amt), 0)) + ' is for bills' : '')), incomeBox()); return box; }
  if (calc === 'cost') { const fix = st.bills.reduce((a, b) => a + (b.dup ? 0 : b.amt), 0); box.append(hero('Fixed every month', fix, sm.bills.length ? (sm.reserved ? K.fmt(sm.reserved) + ' still to pay' : sm.bills.some((b) => b.later) ? 'Nothing more to pay this month' : 'All paid this month') : 'Add your rent and bills below'), billsBox(), limitBox(), h('div', { class: 'b', style: 'padding-top:10px;margin-bottom:-6px' }, 'What a small habit costs')); }
  else box.append(h('div', {}, step('Savings goal', st.goal, K.u(5000), (v) => { st.goal = Math.min(v, st.income + K.extra(st)); if (st.goal) c.save = st.goal; })));
  box.append(live);
  const upd = (k) => (v) => { c[k] = v; draw(); clearTimeout(upd.t); upd.t = setTimeout(save, 300); };
  function draw() {
    if (calc === 'grow') {
      const T = K.future(c.save, c.years, c.rate), put = c.save * 12 * c.years;
      live.replaceChildren(h('div', {}, h('div', { class: 'mut' }, 'In ' + c.years + (c.years === 1 ? ' year' : ' years') + ' you could have'), h('h1', { class: 'num' }, K.big(T))),
        h('div', { class: 'chart' + (c.years > 10 ? ' many' : ''), role: 'img', 'aria-label': 'Savings growing every year' }, Array.from({ length: c.years }, (_, i) => { const t = K.future(c.save, i + 1, c.rate), p = c.save * 12 * (i + 1); return h('div', {}, h('span', { style: 'height:' + (T ? Math.max(0, t - p) / T * 148 : 0) + 'px;background:var(--g)' }), h('span', { style: 'height:' + (T ? Math.min(p, t) / T * 148 : 0) + 'px;background:var(--y)' })); })),
        h('div', { class: 'key' }, h('div', {}, h('div', { class: 'sm mut' }, h('i', { style: 'background:var(--y)' }), 'You put in'), h('div', { class: 'b' }, K.big(put))), h('div', {}, h('div', { class: 'sm mut' }, h('i', { style: 'background:var(--g)' }), 'It grew by'), h('div', { class: 'b' }, K.big(Math.max(0, T - put))))));
    } else {
      const n = c.times * 52, y = c.price * n, cols = Math.ceil(Math.sqrt(n * 2.1)), half = K.future(y / 24, 5, 12);
      live.replaceChildren(h('div', {}, h('div', { class: 'mut' }, 'In one year this costs you'), h('h1', { class: 'num' }, K.fmt(y)), h('div', {}, n + ' times a year, ' + K.fmt(y / 12) + ' every month')),
        h('div', { class: 'dotsg', role: 'img', 'aria-label': 'One dot for every time in a year. The green half is what you could skip.' }, Array.from({ length: n }, (_, i) => h('i', { style: 'width:' + 99.9 / cols + '%;aspect-ratio:1;max-height:' + 172 / Math.ceil(n / cols) + 'px;background:' + (i >= n / 2 ? 'var(--g)' : 'var(--y)') }))));
      foot.replaceChildren(h('div', { class: 'green' }, 'Do it half as often and invest the rest at 12%. In 5 years you could have', h('div', { style: 'font-size:28px;line-height:36px;font-weight:600' }, K.big(half))));
    }
  }
  if (calc === 'grow') { box.append(slider('I save every month', c.save, K.u(1000), K.u(100000), K.u(1000), K.fmt, upd('save'), 1e8), slider('For', c.years, 1, 30, 1, (v) => v + (v === 1 ? ' year' : ' years'), upd('years')), slider('Yearly return, like a mutual fund', c.rate, 0, 25, 1, (v) => v + '%', upd('rate'), 50), h('div', { class: 'mut', style: 'font-size:13px;line-height:18px;padding:0 4px' }, 'An estimate. Fund returns change and can be negative.')); }
  else box.append(slider('One time costs', c.price, K.u(50), K.u(5000), K.u(50), K.fmt, upd('price'), 1e6), slider('Times a week', c.times, 1, 7, 1, String, upd('times')), foot);
  draw(); return box;
}
function sw(label, sub, on, set) { return h('label', { class: 'line' }, h('span', {}, label, sub ? [h('br'), h('span', { class: 'mut sm' }, sub)] : null), h('input', { type: 'checkbox', class: 'sw', checked: !!on, onchange: (e) => { set(e.target.checked); save(); } })); }
const lineB = (t, f, red) => h('button', { class: 'line', style: red ? 'color:var(--red)' : '', onclick: f }, t);
function step(label, val, by, set) {
  const go = (v) => { set(Math.max(0, K.rnd2(v))); save(); render(); };
  return h('div', { class: 'line' }, h('span', {}, label), h('span', { class: 'stp' }, h('button', { 'aria-label': label + ' less', onclick: () => go(val - by) }, '\u2212'), h('button', { class: 'b v', 'aria-label': label + ': type a number', onclick: () => typeNum(label, val, 0, 1e8, go) }, K.raw(val)), h('button', { 'aria-label': label + ' more', onclick: () => go(val + by) }, '+')));
}
function addIncome(x) {
  const name = h('input', { value: x ? x.name : '', placeholder: 'Freelance, rent, family', maxlength: '40' }), amt = h('input', { inputmode: 'decimal', value: x ? String(x.amt) : '', placeholder: K.eg('20000') }), mon = h('input', { type: 'checkbox', class: 'sw', checked: !!x });
  sheet(x ? 'Edit monthly income' : 'Add other income', (close) => [field('From where', name), field('Amount', amt), x ? null : h('label', { class: 'line' }, h('span', {}, 'It comes every month', h('br'), h('span', { class: 'mut sm' }, 'Off means it came one time')), mon),
    h('button', { class: 'bigb', onclick: () => { const v = Number(amt.value.replace(/,/g, '')), nm = name.value.trim() || 'Other income'; if (!(v > 0)) return toast('Write the amount first.'); close(); if (x) Object.assign(x, { name: nm, amt: v }); else if (mon.checked) st.extras.push({ id: K.uid(), name: nm, amt: v }); else addTx({ t: 'in', kind: 'extra', use: 'spend', amt: v, name: nm }); save(); render(); toast('Saved.'); } }, 'Save'),
    x ? h('button', { class: 'bigb red', onclick: () => { st.extras = st.extras.filter((y) => y !== x); st.goal = Math.min(st.goal, st.income + K.extra(st)); close(); save(); render(); } }, 'Delete') : null]);
}
function limitBox() {
  const s = K.summary(st, today(), 0), go = (v) => { st.limit = Math.max(0, v); save(); render(); }, auto = Math.max(K.u(100), K.near(s.auto, 100));
  return h('div', {}, h('div', { class: 'b', style: 'padding-bottom:8px' }, 'Daily spending limit'), h('div', { class: 'seg' }, h('button', { class: s.mine ? '' : 'on', 'aria-pressed': String(!s.mine), onclick: () => go(0) }, 'Auto'), h('button', { class: s.mine ? 'on' : '', 'aria-pressed': String(s.mine), onclick: () => { if (!s.mine) go(auto); } }, 'My limit')),
    s.mine ? step('Each day', st.limit, K.u(100), (v) => { st.limit = Math.max(K.u(100), v); }) : null,
    h('div', { class: 'sm' + (s.short ? '' : ' mut'), style: 'padding-top:8px' + (s.short ? ';color:var(--red)' : '') }, !s.mine ? 'About ' + K.fmt(K.low(s.auto)) + ' a day. It changes with what is left ' + (st.byPay ? 'until payday.' : 'this month.') : s.short ? 'Spending this much every day, your money ends ' + s.short + (s.short === 1 ? ' day' : ' days') + ' before ' + (st.byPay ? 'payday' : 'the month does') + '. Auto says ' + K.fmt(K.low(s.auto)) + '.' : 'This fits. Your money lasts until payday.'));
}
function editBill(x) {
  const has = x && K.summary(st, today(), 0).bills.find((b) => b.id === x.id), name = h('input', { value: x ? x.name : '', placeholder: 'Rent, electricity, card bill', maxlength: '40' }), amt = h('input', { inputmode: 'decimal', value: x ? String(x.amt) : '', placeholder: K.eg('30000') }), d = h('input', { inputmode: 'numeric', value: x && x.day ? String(x.day) : '', placeholder: '5', maxlength: '2' });
  const dup = h('input', { type: 'checkbox', class: 'sw', checked: x ? !!x.dup : true }), paid = h('input', { type: 'checkbox', class: 'sw', checked: !!(has && has.paid) });
  const card = h('label', { class: 'line' }, h('span', {}, 'I write my card shopping in Kanjoos', h('br'), h('span', { class: 'mut sm' }, 'Then this bill is not counted a second time')), dup), show = () => { card.style.display = /\bcard\b/i.test(name.value) ? '' : 'none'; }; name.addEventListener('input', show); show();
  sheet(x ? 'Edit bill' : 'Add a monthly bill', (close) => [x ? null : h('div', { class: 'wrap' }, ['Rent', 'Electricity', 'Gas', 'Internet', 'Card bill', 'School fees'].map((n) => h('button', { class: 'pill', onclick: () => { name.value = n; show(); amt.focus({ preventScroll: true }); } }, n))), field('Name', name), field('About how much', amt), field('Due on day (1 to 31)', d), card, h('label', { class: 'line' }, h('span', {}, 'Paid this month'), paid),
    h('button', { class: 'bigb', onclick: () => {
      const v = Number(amt.value.replace(/,/g, '')), n = Number(d.value) || 0, nm = name.value.trim(); if (!nm) return toast('Write the name first.'); if (!(v > 0)) return toast('Write the amount first.'); if (n < 0 || n > 31) return toast('The day must be 1 to 31.');
      const b = x || { id: K.uid() }; Object.assign(b, { name: nm, amt: v, day: Math.round(n), dup: /\bcard\b/i.test(nm) && dup.checked }); if (!x) st.bills.push(b); const old = !x && billAdded(b), was = old || (has && has.paid);
      if (paid.checked && !was) payBill(b.id, v); if (!paid.checked && has && has.paid) { const y = st.tx.find((t) => t.id === has.paid.id); if (y) st.tx = st.tx.filter((t) => t !== y); }
      if (x && !paid.checked) b.from = K.startsWhen(st, today(), b.day) && (b.from || !has || !has.day || has.day !== b.day) ? K.cycle(st, today(), 0).end : ''; close(); save(); render(); toast('Saved.');
    } }, 'Save'),
    x ? h('button', { class: 'bigb red', onclick: () => { st.bills = st.bills.filter((b) => b !== x); close(); save(); render(); toast('Bill deleted.'); } }, 'Delete') : null]);
}
function paySheet(b) {
  const amt = h('input', { inputmode: 'decimal', value: String(b.amt) });
  sheet('Pay ' + b.name, (close) => [field('How much was it', amt), h('button', { class: 'bigb', onclick: () => { const v = Number(amt.value.replace(/,/g, '')); if (!(v > 0)) return toast('Write the amount first.'); payBill(b.id, v); close(); save(); render(); toast(b.name + ' paid.'); } }, 'Paid')]);
}
const billSub = (b) => b.later ? 'Starts ' + K.toDate(b.due || K.cycle(st, today(), 0).end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : b.paid ? 'Paid ' + niceDay(b.paid.d) : !b.due ? 'Not paid yet' : b.late > 0 ? 'Late by ' + b.late + (b.late === 1 ? ' day' : ' days') : b.late === 0 ? 'Due today' : 'Due ' + K.toDate(b.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
function billsBox() {
  const s = K.summary(st, today(), 0);
  return h('div', {}, h('div', { class: 'b' }, 'Monthly bills'), h('div', { class: 'mut sm' }, s.bills.length ? 'This money is set aside until you pay, so it never looks free to spend.' : 'Rent, electricity, gas, card bill. Kanjoos sets the money aside first and reminds you.'),
    s.bills.map((b) => h('button', { class: 'line', 'aria-label': 'Edit ' + b.name, onclick: () => editBill(st.bills.find((y) => y.id === b.id)) }, h('span', {}, b.name, h('br'), h('span', { class: 'mut sm', style: !b.paid && b.late > 0 ? 'color:var(--red)' : '' }, billSub(b))), h('span', { class: 'b' }, K.raw(b.paid ? b.paid.amt : b.amt)))),
    s.bills.length ? h('div', { class: 'line b' }, h('span', {}, 'Still set aside'), h('span', {}, K.fmt(s.reserved))) : null,
    h('div', { class: 'wrap', style: 'padding-top:8px' }, h('button', { class: 'pill dk', onclick: () => editBill() }, 'Add a bill'), s.bills.some((b) => b.day) && !N ? h('button', { class: 'pill', onclick: billCalendar }, 'Add to Calendar') : null));
}
function billCalendar() {
  const s = K.summary(st, today(), 0), e = (t) => t.replace(/[\\;,]/g, '\\$&').replace(/\n/g, ' '), now = today().replace(/-/g, '') + 'T000000Z';
  share('kanjoos-bills.ics', 'text/calendar', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kanjoos//EN'].concat(...s.bills.filter((b) => b.day).map((b) => ['BEGIN:VEVENT', 'UID:kanjoos-bill-' + b.id, 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + b.due.replace(/-/g, ''), 'RRULE:FREQ=MONTHLY;' + (b.day > 28 ? 'BYMONTHDAY=' + [28, 29, 30, 31].filter((n) => n <= b.day).join(',') + ';BYSETPOS=-1' : 'BYMONTHDAY=' + b.day), 'SUMMARY:' + e('Pay ' + b.name + ', about ' + K.fmt(b.amt)), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e('Pay ' + b.name), 'TRIGGER:-PT14H', 'END:VALARM', 'END:VEVENT']), ['END:VCALENDAR']).join('\r\n'));
}
function history() {
  let d = ''; const out = [];
  st.log.slice().reverse().forEach((x) => {
    const t = new Date(x.at), k = K.day(t); if (k !== d) { d = k; out.push(h('div', { class: 'dayh' }, h('span', {}, K.cap(niceDay(k))))); }
    out.push(h('div', { class: 'tx' }, h('span', {}, x.what, h('br'), h('span', { class: 'mut sm' }, t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))), h('span', { style: 'text-align:right' }, x.from ? h('span', { class: 'mut sm' }, x.from + ' \u2192') : null, x.from ? h('br') : null, h('span', { class: 'b', style: x.to === 'Deleted' ? 'color:var(--red)' : '' }, (x.from || /^Backup/.test(x.what) ? '' : 'Added ') + x.to))));
  });
  sheet('History', () => [h('div', { class: 'mut sm' }, 'Every change to your salary, goal, limit, payday, bills and other income, and every expense you edited or deleted. It cannot be edited.'), out.length ? h('div', {}, out) : h('div', {}, 'No changes yet.')], 'Close');
}
function incomeBox() {
  const s = K.summary(st, today(), 0), once = s.tx.filter((x) => x.t === 'in' && x.kind !== 'salary');
  return h('div', {}, step('Salary', st.income, K.u(5000), (v) => { st.income = v; st.goal = Math.min(st.goal, v + K.extra(st)); }),
    st.extras.map((x) => h('button', { class: 'line', 'aria-label': 'Edit ' + x.name, onclick: () => addIncome(x) }, h('span', {}, x.name, h('br'), h('span', { class: 'mut sm' }, 'Every month')), h('span', { class: 'b', style: 'color:var(--g)' }, '+' + K.raw(x.amt)))),
    once.map((x) => h('button', { class: 'line', 'aria-label': 'Edit ' + x.name, onclick: () => edit(x) }, h('span', {}, x.name, h('br'), h('span', { class: 'mut sm' }, 'One time, ' + niceDay(x.d))), h('span', { class: 'b', style: 'color:var(--g)' }, '+' + K.raw(x.amt)))),
    h('div', { class: 'line b' }, h('span', {}, 'Total this month'), h('span', {}, K.fmt(s.income))), h('div', { class: 'wrap' }, h('button', { class: 'pill dk', onclick: () => addIncome() }, 'Add other income'), h('button', { class: 'pill', onclick: () => { tab = 'setup'; render(); } }, 'Payday: day ' + st.payday)));
}
/* one line of the settings: icon, name, a short note, and a switch, a choice or an arrow */
function setRow(i, name, note, end, o) {
  o = o || {}; const inside = [h('span', { class: 'si' }, ic(i, 22)), h('span', { class: 'sn' }, h('span', {}, name), note ? h('span', { class: 'mut' }, note) : null), end === 'go' ? h('span', { class: 'mut si' }, ic('right', 18)) : end || null];
  if (o.tap && end && end.nodeType) return h('div', { class: 'sr' }, h('button', { class: 'sb', onclick: o.tap }, inside.slice(0, 2)), end);
  return o.tap ? h('button', { class: 'sr' + (o.red ? ' red' : ''), onclick: o.tap }, inside) : h('div', { class: 'sr' }, inside);
}
const setCard = (...l) => h('div', { class: 'sc' }, l.flat().filter(Boolean));
const swI = (name, on, set) => h('input', { type: 'checkbox', class: 'sw', 'aria-label': name, checked: !!on, onclick: (e) => e.stopPropagation(), onchange: (e) => set(e.target.checked) });
const page = (t) => () => { tab = t; render(); };
const niceTime = () => { const [H, M] = st.remind.time.split(':').map(Number); return (H % 12 || 12) + ':' + String(M).padStart(2, '0') + (H < 12 ? ' am' : ' pm'); };
function remindSheet() {
  const time = h('input', { type: 'time', value: st.remind.time, 'aria-label': 'Reminder time' });
  sheet('Daily reminder', (close) => [field('Time', time), N ? null : h('div', { class: 'mut sm' }, 'The web version cannot send alerts by itself. Add it to your calendar and your phone will remind you.'),
    h('button', { class: 'bigb', onclick: () => { if (time.value) { st.remind.time = time.value; st.lastRemind = ''; } st.remind.on = true; pushRemind(); save(); close(); render(); } }, 'Save'), N ? null : h('button', { class: 'bigb soft', onclick: () => { if (time.value) st.remind.time = time.value; save(); close(); render(); calendar(); } }, 'Save and add to Calendar')]);
}
function nameSheet() { sheet('What should I call you?', (close) => { const [i, b, t] = askName(() => { close(); render(); }); b.textContent = 'Save'; return [h('label', { class: 'fld' }, i), b, t]; }); }
/* who you are, at the top. No name yet: it asks here */
function meCard() {
  const n = first();
  if (n || me) return h('button', { class: 'mc', 'aria-label': 'Change your name', onclick: nameSheet }, h('span', { class: 'av' }, (n || me.email || '?').slice(0, 1).toUpperCase()), h('span', { class: 'mt' }, h('b', {}, n || 'Add your name'), me ? h('span', {}, me.email) : null, h('span', { class: 'synced' }, me ? syncText() : 'Records are only on this phone')), ic('pen', 20));
  const i = h('input', { placeholder: 'Your name', maxlength: '20', autocomplete: 'given-name', enterkeyhint: 'done', 'aria-label': 'Your name' }), go = (e) => { e.preventDefault(); if (!i.value.trim()) return i.focus({ preventScroll: true }); st.name = i.value.trim(); save(); render(); ping(); toast('Hello, ' + first() + '!'); };
  return h('div', { class: 'mc ask' }, h('div', {}, face(58), h('span', { class: 'mt' }, h('b', {}, 'What should I call you?'), h('span', {}, 'Records are only on this phone'))), h('form', { onsubmit: go }, i, h('button', { type: 'submit' }, 'Save')));
}
function setTab() {
  const flip = (v) => { st.remind.on = v; pushRemind(); save(); render(); }, ai = (v) => { if (v) { render(); return offerAI(() => render()); } st.ai = st.see = false; save(); render(); };
  return h('div', { class: 'body set' }, meCard(), canLogin && !me ? googB() : null,
    setCard(setRow('bell', 'Daily reminder', st.remind.on ? 'Every day at ' + niceTime() : 'Off', swI('Daily reminder', st.remind.on, flip), { tap: remindSheet }),
      AI ? setRow('spark', 'Kanjoos AI', 'Chat, voice and receipts', swI('Kanjoos AI', st.ai && st.see, ai)) : null,
      AI ? setRow('chat', 'Kanjoos ko sikhao', st.teach ? 'On. Thank you for helping' : 'Help it understand people better', swI('Kanjoos ko sikhao', !!st.teach, teachSwitch)) : null),
    setCard(setRow('coin', 'Currency', K.cur().sym + ', ' + K.cur().name, 'go', { tap: () => curSheet() })),
    canAdd && !added ? setCard(setRow('home', 'Add to Home Screen', 'Opens like an app, full screen', 'go', { tap: offer ? install : addSheet })) : null,
    NA ? h('div', { class: 'sc', style: 'padding-top:14px;padding-bottom:14px' }, nativeAlerts()) : null,
    setCard(setRow('folder', 'My data', 'History, backup, Excel, delete', 'go', { tap: page('data') }), setRow('spark', 'What Kanjoos learned', 'See it or delete it', 'go', { tap: knowSheet }), setRow('lock', 'Privacy', 'What is saved and who sees it', 'go', { tap: page('priv') }),
      me && me.owner ? setRow('month', 'Kanjoos stats', 'Only you can see this', 'go', { tap: stats }) : null, me ? setRow('out', 'Log out', '', '', { tap: logout }) : null));
}
/* ---------- currency ---------- */
const curName = (c) => c.sym + (c.sym === c.code ? '' : ' (' + c.code + ')');
function curSheet() {
  sheet('Currency', (close) => {
    const find = h('input', { placeholder: 'Search', 'aria-label': 'Search currencies', autocomplete: 'off', oninput: () => draw() }), list = h('div', { class: 'curs' }), all = Object.values(K.CUR);
    const draw = () => { const q = find.value.trim().toLowerCase(), l = all.filter((c) => !q || (c.code + ' ' + c.name + ' ' + c.words.join(' ')).toLowerCase().includes(q)); list.replaceChildren(...(l.length ? l.map((c) => h('button', { class: 'line', 'aria-pressed': String(c === K.cur()), onclick: () => { if (c === K.cur()) return close(); close(); newCur(c); } }, h('span', {}, c.name), h('span', { class: c === K.cur() ? 'b' : 'mut', style: 'display:flex;align-items:center;gap:8px' }, c.sym === c.code ? c.code : c.sym + '  ' + c.code, c === K.cur() ? ic('check', 18) : null))) : [h('div', { class: 'mut' }, 'Not in the list yet.')])); }; draw();
    const z = kept('-cur'); return [h('label', { class: 'fld' }, find), list, st.setup && z && z.now === st.cur ? h('button', { class: 'pill', style: 'align-self:flex-start', onclick: () => { close(); if (K.undoCur(st, z)) { kept('-cur', null); afterCur(z.now, z.was); toast('Back to ' + K.cur().name + '.'); } } }, 'Undo, back to ' + K.CUR[z.was].name) : null];
  }, 'Close');
}
function afterCur(was, now) { shot = null; st.ctx = null; st.chat.forEach((m) => { m.acts = null; }); K.note(st, [['Currency', K.CUR[was].name, K.CUR[now].name]], Date.now()); save(); render(); }
function newCur(c) {
  const o = K.cur(), set = (by) => { const z = K.switchCur(st, c.code, by); kept('-cur', z); afterCur(z.was, z.now); toast(by ? 'Done. Everything is in ' + c.many + ' now.' : 'Kanjoos counts in ' + c.many + ' now.'); };
  /* nothing written yet: only the starting numbers change */
  if (!st.setup) { const f = (K.setCur(c.code), K.fresh()); Object.assign(st, { cur: c.code, income: f.income, goal: f.goal, calc: f.calc }); save(); return render(); }
  sheet('Change to ' + c.name, (close) => [h('div', {}, 'What should happen to the amounts you already have?'),
    h('button', { class: 'bigb dk', onclick: () => { close(); convSheet(c, set); } }, 'Convert my records'), h('div', { class: 'mut sm', style: 'margin-top:-6px;text-align:center' }, 'You type the rate. For when you moved, or are paid in ' + c.many + ' now.'),
    h('button', { class: 'bigb soft', onclick: () => { close(); set(0); } }, 'Only change the symbol'), h('div', { class: 'mut sm', style: 'margin-top:-6px;text-align:center' }, show(o, 500) + ' becomes ' + show(c, 500) + '. For when the wrong currency was picked.')]);
}
const show = (c, n) => { const was = K.cur().code; K.setCur(c.code); const t = K.fmt(n); K.setCur(was); return t; };
function convSheet(c, set) {
  /* the dearer money is the 1, so the rate is a number people know: 1 AED = 76 Rs */
  const o = K.cur(), big = c.r >= o.r, a = big ? c : o, b = big ? o : c, rough = a.r / b.r, out = h('div', { class: 'mut' }), i = h('input', { inputmode: 'decimal', placeholder: 'For example ' + Number(rough.toPrecision(rough < 10 ? 2 : 3)), oninput: () => draw() });
  const rate = () => { const v = Number(i.value.replace(/,/g, '')); return v > 0 && isFinite(v) ? v : 0; }, by = () => big ? 1 / rate() : rate();
  const draw = () => { const r = rate(), odd = r && (r > rough * 3 || r < rough / 3); out.replaceChildren(...(r ? [h('div', {}, 'Your salary, ' + show(o, st.income) + ', becomes ', h('b', {}, show(c, st.income * by())), '.'), odd ? h('div', { style: 'color:var(--red);margin-top:6px' }, 'This looks far from the usual rate. Check it once more.') : ''] : ['Every expense, bill, income and your goal will be changed with this one rate. You can undo it.'])); }; draw();
  sheet('What is the rate?', (close) => [field('1 ' + a.code + ' = how many ' + b.code, i), out, h('button', { class: 'bigb', onclick: () => { if (!rate()) return toast('Write the rate first.'); close(); set(by()); } }, 'Convert')]); i.focus({ preventScroll: true });
}
function dataTab() {
  const file = restoreFile();
  return h('div', { class: 'body set' }, setCard(setRow('clock', 'History of changes', 'Everything you changed, by date', 'go', { tap: history }), setRow('down', 'Save a backup', 'One file with all your records', 'go', { tap: backup }), setRow('upl', 'Restore a backup', '', 'go', { tap: () => file.click() }), setRow('grid', 'Export for Excel', '', 'go', { tap: () => share('kanjoos-' + today() + '.csv', 'text/csv', '\ufeff' + K.csv(st)) })),
    setCard(setRow('bin', 'Delete everything', me ? 'Your account and all records' : 'All records on this phone', '', { red: 1, tap: deleteAll })), file);
}
function deleteAll() {
  sheet('Delete everything?', (close) => [h('div', {}, me ? 'This deletes your Kanjoos account and all your records, from our database and from this phone. You cannot undo this unless you have a backup.' : 'All expenses, income and chat will be gone from this phone. You cannot undo this unless you have a backup.'), h('button', { class: 'bigb red', onclick: async (e) => {
    if (me) { const b = e.target; b.disabled = true; b.textContent = 'Deleting...'; const r = await api('gone', { token: me.token }); if (r.s !== 200 && r.s !== 401) { close(); return toast('Nothing was deleted. Check your internet and try again.'); } } forget(); close(); wipe(); } }, me ? 'Delete my account and records' : 'Delete everything')]);
}
function privTab() {
  const t = (a, b) => h('div', { class: 'pv' }, h('b', {}, a), h('span', { class: 'mut' }, b));
  return h('div', { class: 'body set' }, setCard(t('Your records', me ? 'Saved on this phone and in your account. The maker of Kanjoos runs the database, and could technically open it. They are never sold or shared.' : 'Saved only on this phone. If you lose the phone, they are gone, so log in or save a backup.'),
    AI ? t('Kanjoos AI', st.ai && st.see ? 'On. Your first name, the messages the phone cannot answer itself, things you asked it to remember, voice, receipt photos, totals and recent expenses go to a free online AI run by Cloudflare. Pasted bank messages never do.' : 'Off. Nothing goes to the AI.') : null,
    t('What it learns', 'Your words, facts and taste in jokes are saved with your own records, only for you. If you turn on "Kanjoos ko sikhao", messages it does not understand also go to the maker, without your name and numbers.'),
    canCount ? t('Counting users', 'The maker sees your name, the day you started and the days you used Kanjoos. Never what you spend.') : null),
    setCard(canCount ? setRow('chat', 'Share my name and days used', '', swI('Share my name and days used', !st.uncount, (v) => { st.uncount = !v; save(); if (v) ping(); else forget(); })) : null, setRow('lock', 'Full privacy policy', '', 'go', { tap: () => N && N.openTab ? N.openTab('https://' + HOME + '/privacy') : open('privacy.html', '_blank', 'noopener') })));
}
async function share(name, type, text) {
  if (N) return N.shareFile(name, type, text);
  const f = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const u = URL.createObjectURL(f), a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
function calendar() { const t = st.remind.time.replace(':', '') + '00', d = today().replace(/-/g, ''); share('kanjoos-reminder.ics', 'text/calendar', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kanjoos//EN', 'BEGIN:VEVENT', 'UID:kanjoos-daily', 'DTSTAMP:' + d + 'T000000Z', 'DTSTART:' + d + 'T' + t, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:Kanjoos: what did you spend today?', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:What did you spend today?', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')); }

/* ---------- login: records also live in the person's own account ---------- */
const HOME = 'kanjoosai.pages.dev', GOOG = window.KANJOOS_GOOGLE || '', canLogin = (!N || !!N.openTab) && !!AI && !!GOOG && (location.host === HOME || location.hostname === 'localhost');
const kept = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY + k)); if (v === null) localStorage.removeItem(KEY + k); else localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { } return null; };
let me = canLogin ? kept('-me') : null, logging = false, syncing = false, soon = 0, sent = 0;
const first = () => st.name || me ? ((String(st.name || me.name || '').match(/[\p{L}\p{M}'-]+/u) || [''])[0]).slice(0, 20) : '';
async function api(op, b, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 20000), body = JSON.stringify(b);
  try { const r = await fetch(AI + 'me/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: c.signal, keepalive: body.length < 60000 }); return { s: r.status, j: await r.json() }; } catch (e) { return { s: 0, j: {} }; } finally { clearTimeout(t); }
}
function login() {
  if (!navigator.onLine) return toast('You need the internet to log in.');
  const r = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join(''), go = { state: (N ? 'app.' : '') + r(), nonce: r(), at: Date.now() }; kept('-go', go);
  const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: GOOG, redirect_uri: location.origin + '/', response_type: 'id_token', scope: 'openid email profile', nonce: go.nonce, state: go.state, prompt: 'select_account' });
  if (!N) { location.href = url; return; }
  /* in the app: the phone's own account window when the maker has set it up with Google, a browser tab otherwise */
  window.onGoogle = (t) => t ? window.onLogin(new URLSearchParams({ id_token: t, state: go.state }).toString()) : toast('Login was cancelled. You can try again.');
  logging = true; render(); api('cfg', {}, 6000).then((a) => { logging = false; render(); if (a.j.google && N.googleLogin) N.googleLogin(GOOG, go.nonce); else N.openTab(url); });
}
window.onLogin = (q) => { landed(q).catch(() => { logging = false; render(); toast('That login did not finish. Please try again.'); }); };
const googB = () => h('button', { class: 'bigb goog', disabled: logging, onclick: login }, h('span', {}, h('img', { src: 'https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg', alt: '', onerror: (e) => e.target.remove() })), logging ? 'Logging in...' : 'Continue with Google');
/* Google sends the person back here with the answer after the # */
async function landed(back) {
  const raw = back || location.hash.slice(1), q = new URLSearchParams(raw); if (!q.get('id_token') && !q.get('error')) return;
  if (!back) window.history.replaceState(null, '', location.pathname);
  /* this login was started in the Android app: hand the answer over */
  if (!N && /^app\./.test(q.get('state') || '')) { const to = 'intent://login?' + raw + '#Intent;scheme=kanjoos;package=com.kanjoosai.app;end'; sheet('Go back to the app', () => [h('div', {}, 'You are almost logged in.'), h('a', { class: 'bigb', href: to, style: 'display:flex;align-items:center;justify-content:center;text-decoration:none' }, 'Open Kanjoos')], 'Close'); return; }
  const go = kept('-go'); kept('-go', null); if (!canLogin) return;
  if (q.get('error')) return toast('Login was cancelled. You can try again.');
  if (!go || go.state !== q.get('state') || Date.now() - go.at > 900000) return toast('That login did not finish. Please try again.');
  logging = true; render(); const r = await api('in', { google: q.get('id_token'), nonce: go.nonce }); logging = false;
  if (r.s !== 200) { render(); return toast(r.s ? 'Google login did not work. Please try again.' : 'Could not reach Kanjoos. Check your internet and try again.'); }
  const who = { token: r.j.token, name: r.j.name, email: r.j.email, owner: r.j.owner }, there = r.j.data ? K.valid(JSON.parse(r.j.data)) : null, old = kept('-base');
  const enter = (base) => { me = who; kept('-me', me); kept('-base', base); if (!st.setup) tab = 'setup'; else if (tab === 'setup') tab = 'chat'; save(); render(true); sync(); ping(); toast(first() ? 'Logged in. Welcome, ' + first() + '!' : 'You are logged in.'); };
  const both = () => { const t = K.strip(there), m = K.strip(st), known = old && old.email === who.email && old.doc; adopt(K.merge(known || null, m, t), m); enter({ email: who.email, v: r.j.v, doc: t }); };
  if (!there) return enter({ email: who.email, v: r.j.v, doc: null });
  if (!st.setup) { adopt(there, K.strip(st)); return enter({ email: who.email, v: r.j.v, doc: K.strip(there) }); }
  if (!st.tx.length || (old && old.email === who.email)) return both();
  render(); sheet('You already have records', (close) => [h('div', {}, 'Your account has ' + there.tx.length + ' records and this phone has ' + st.tx.length + '. What should I keep?'), h('button', { class: 'bigb', onclick: () => { close(); both(); } }, 'Keep all of them'),
    h('button', { class: 'bigb soft', onclick: () => { close(); adopt(there, K.strip(st)); enter({ email: who.email, v: r.j.v, doc: K.strip(there) }); } }, 'Only the ones in my account')], 'Do not log in');
}
/* take a merged copy, but keep what belongs to this phone: theme, alerts, photos and pasted bank messages */
function adopt(m, was) {
  const s = K.valid(m); if (!s) return; for (const k of ['theme', 'apps', 'ctx', 'lastRemind']) s[k] = st[k]; if (K.same(K.strip(s).chat) === K.same(was.chat)) s.chat = st.chat; if (K.same(K.strip(s).old) === K.same(was.old)) s.old = st.old;
  st = s; shot = st.setup ? K.snap(st) : null; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { }
}
const calm = () => { const e = document.activeElement; return !busy && !thinking && !rec && !writing && !draft && !shutDrawer && !$('#layer').firstChild && !['setup', 'allow'].includes(tab) && !(e && /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)); };
function later(ms) { if (!me) return; clearTimeout(soon); soon = setTimeout(sync, ms || 2500); }
/* true when the account and this phone are the same */
async function sync() {
  if (!canLogin || syncing) return false; me = kept('-me'); if (!me || !st.setup || !navigator.onLine) return false;
  syncing = true; clearTimeout(soon); let ok = false;
  try {
    for (let i = 0; i < 4 && !ok; i++) {
      const base = kept('-base') || { email: me.email, v: 0, doc: null }, mine = K.strip(st), dirty = !base.doc || K.same(mine) !== K.same(base.doc), token = me.token;
      const r = dirty ? await api('push', { token, v: base.v, data: JSON.stringify(mine) }) : await api('pull', { token, v: base.v });
      if (!me || me.token !== token) break;
      if (r.s === 401) { me = null; kept('-me', null); if (calm()) render(); toast('You are logged out. Log in again in Settings.'); break; }
      if (r.s === 413) { toast('Your account is full. Delete some old chats.'); break; }
      if (r.s !== 200 && r.s !== 409) break;
      if (r.j.same) ok = true;
      else if (r.s === 200 && dirty) { kept('-base', { email: me.email, v: r.j.v, doc: mine }); ok = K.same(K.strip(st)) === K.same(mine); }
      else if (!r.j.data) kept('-base', { email: me.email, v: r.j.v, doc: null });
      else {
        const theirs = K.strip(JSON.parse(r.j.data)); if (!theirs) break;
        /* never change the screen under someone's fingers: try again in a few seconds */
        if (!calm()) { later(4000); break; }
        const now = K.strip(st); adopt(K.merge(base.doc, now, theirs), now); kept('-base', { email: me.email, v: r.j.v, doc: theirs }); render(tab === 'chat');
      }
    }
  } catch (e) { } finally { syncing = false; if (ok) sent = Date.now(); const e = $('.synced'); if (e) e.textContent = syncText(ok); }
  return ok;
}
const syncText = (ok) => ok || sent ? 'Records saved in your account' : navigator.onLine ? 'Saving to your account' : 'No internet, I will save later';
function wipe() { const th = st.theme; me = null; sent = 0; clearTimeout(soon); st = K.fresh(); shot = null; st.theme = th; for (const k of ['', '-me', '-base', '-go', '-id', '-ping', '-n', '-cur']) kept(k, null); if (N) N.clearAll(); tab = 'chat'; back = 0; render(); }
function logout() {
  sheet('Log out?', (close) => [h('div', {}, 'Your records stay in your account and are removed from this phone. Log in again to get them back.'), h('button', { class: 'bigb', onclick: async (e) => {
    const b = e.target; b.disabled = true; b.textContent = 'Saving first...'; for (let i = 0; i < 20 && syncing; i++) await new Promise((r) => setTimeout(r, 500));
    if (!(await sync())) { close(); return toast('I could not save your last changes, so I did not log you out. Check your internet.'); } const t = me.token; close(); wipe(); api('out', { token: t }); } }, 'Log out')]);
}
/* ---------- counting people: a random ID, the name they chose and the day. Never what they spend ---------- */
const canCount = !!AI && (!!N || location.host === HOME || location.hostname === 'localhost');
const myId = () => { let i = kept('-id'); if (!i) { i = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join(''); kept('-id', i); } return i; };
let pinging = false;
/* once a day, and again when closing the app if something new was written */
async function ping(closing) {
  if (!canCount || pinging || !navigator.onLine) return; const gone = kept('-gone'); if (gone) { const g = await api('forget', { id: gone }); if (g.s === 200) kept('-gone', null); }
  if (!st.setup || st.uncount || pinging) return; const name = first(), key = today() + '|' + name + '|' + (me ? 1 : 0), wrote = kept('-n') || 0; if (kept('-ping') === key && !(closing === true && wrote)) return;
  pinging = true; const r = await api('ping', { id: myId(), token: me ? me.token : undefined, name, wrote }); pinging = false;
  if (r.s === 200) { kept('-ping', key); kept('-n', Math.max(0, (kept('-n') || 0) - wrote)); }
}
async function forget() { const id = kept('-id'), token = me ? me.token : undefined; for (const k of ['-id', '-ping', '-n']) kept(k, null); if (!canCount || !id) return; kept('-gone', id); const r = await api('forget', { id, token }); if (r.s === 200) kept('-gone', null); }
function askName(done) {
  const i = h('input', { value: first(), placeholder: 'Your name', maxlength: '20', autocomplete: 'given-name', enterkeyhint: 'done', 'aria-label': 'Your name' }), go = () => { st.name = i.value.trim(); save(); done(); ping(); };
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  return [i, h('button', { class: 'bigb', onclick: go }, 'Continue'), h('div', { class: 'mut', style: 'font-size:13px;line-height:19px;text-align:center' }, 'Your name and a random ID go to the maker of Kanjoos, to count the people using it. Never what you spend. You can turn this off in Settings, Privacy. ', h('a', { href: 'privacy.html', target: '_blank', rel: 'noopener', style: 'color:inherit' }, 'Privacy'))];
}
function nameTab() {
  const go = () => { tab = 'setup'; render(); }, [i, b, t] = askName(go);
  return h('div', { class: 'body', style: 'padding-left:20px;padding-right:20px;padding-bottom:calc(16px + env(safe-area-inset-bottom))' }, h('div', { class: 'hero', style: 'width:100%' }, face(120), h('h1', {}, 'What should I call you?'), h('label', { class: 'fld', style: 'width:100%' }, i)), b, h('button', { class: 'pill', style: 'background:none;color:var(--mut)', onclick: () => { st.name = ''; save(); go(); } }, 'Skip'), t);
}
/* people who were here before this was added are asked once */
function nameOnce() { if (canCount && st.setup && !me && !logging && st.name === undefined && calm()) { st.name = ''; save(); sheet('What should I call you?', (close) => { const [i, b, t] = askName(() => { close(); render(); }); return [h('label', { class: 'fld' }, i), b, t]; }, 'Skip'); } }
async function stats() {
  const r = await api('stats', { token: me.token }); if (r.s !== 200) return toast(r.s === 403 ? 'Only the owner can see this.' : 'Could not load the numbers. Check your internet.');
  const j = r.j, top = Math.max(1, ...j.days.map((x) => x[1])), box = (n, t) => h('div', {}, h('b', {}, String(n)), h('span', { class: 'mut sm' }, t));
  sheet('Kanjoos stats', () => [h('div', { class: 'nums' }, box(j.total, 'people'), box(j.today, 'today'), box(j.week, 'last 7 days'), box(j.month, 'last 30 days'), box(j.fresh, 'new this week'), box(j.login, 'logged in')),
    h('div', { class: 'mut sm' }, j.older ? j.stayed + ' of ' + j.older + ' came back after their first week.' : 'After a week you will see how many people come back.'),
    h('div', {}, h('div', { class: 'b' }, 'People each day'), h('div', { class: 'dbars', role: 'img', 'aria-label': j.days.map((x) => niceDay(x[0]) + ' ' + x[1]).join(', ') }, j.days.map((x) => h('i', { style: 'height:' + Math.round(x[1] / top * 88) + 'px' }))), h('div', { class: 'mut sm', style: 'display:flex;justify-content:space-between' }, h('span', {}, niceDay(j.days[0][0])), h('span', {}, 'most: ' + top), h('span', {}, 'today'))),
    h('div', { class: 'mut sm' }, j.days.slice(-7).reduce((a, x) => a + x[2], 0) + ' expenses written in the last 7 days.'),
    lessons(),
    h('div', {}, h('div', { class: 'b' }, 'Who'), j.people.map((p) => h('div', { class: 'line', style: 'min-height:60px' }, h('span', {}, p.name || 'No name', h('br'), h('span', { class: 'mut sm' }, (p.login ? 'Logged in, since ' : 'Since ') + niceDay(p.first))), h('span', { class: 'mut sm', style: 'text-align:right' }, K.cap(niceDay(p.last)), h('br'), p.days + (p.days === 1 ? ' day' : ' days') + ' used'))))], 'Close');
}
/* the old address only points to the new one */
function moved() {
  if (location.host !== 'awaisiqbal7424.github.io') return;
  sheet('Kanjoos has a new home', () => [h('div', {}, h('b', {}, HOME)), st.setup ? h('div', {}, 'To bring your records: save a backup here, open the new address in Safari or Chrome, put it on your Home Screen, and tap "I have a backup" there.') : h('div', {}, 'Open the new address in Safari or Chrome.'), st.setup ? h('button', { class: 'bigb', onclick: backup }, '1. Save a backup') : null,
    h('button', { class: st.setup ? 'bigb soft' : 'bigb', onclick: () => { navigator.clipboard.writeText('https://' + HOME).then(() => toast('Address copied. Paste it in Safari or Chrome.'), () => toast('https://' + HOME)); } }, (st.setup ? '2. ' : '') + 'Copy the new address')], 'Later');
}
function backup() { return share('kanjoos-backup-' + today() + '.json', 'application/json', JSON.stringify(st)); }
function restoreFile() {
  return h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => { try { const v = K.valid(JSON.parse(await e.target.files[0].text())); if (!v) throw 0; sheet('Use this backup?', (close) => [h('div', {}, 'It has ' + v.tx.length + ' records. It will replace what is on this phone' + (me ? ' and in your account' : '') + ' now.'), h('button', { class: 'bigb', onclick: () => { close(); st = v; st.setup = true; shot = null; K.note(st, [['Backup restored', '', v.tx.length + ' records']], Date.now()); save(); pushRemind(); tab = 'month'; render(); toast('Backup restored.'); ping(); setTimeout(() => { nameOnce(); offerOnce(); }, 400); } }, 'Use it')]); } catch (x) { toast('That file is not a Kanjoos backup.'); } e.target.value = ''; } });
}

/* ---------- Android only ---------- */
function pushRemind() { if (N && st.remind.on && N.askNotifications) N.askNotifications(); if (N) N.setReminder(st.remind.on, ...st.remind.time.split(':').map(Number)); }
function nativeAlerts() {
  const on = N.alertsAllowed(), apps = JSON.parse(N.alertApps() || '[]');
  return h('div', {}, h('div', { class: 'b' }, 'Payment alerts'), on ? null : h('div', { class: 'mut sm', style: 'padding-bottom:8px' }, 'Kanjoos can write down payments from your bank and wallet alerts.'), on ? null : h('button', { class: 'pill dk', onclick: () => { tab = 'allow'; render(); } }, 'Turn on'),
    on && !apps.length ? h('div', { class: 'mut sm' }, 'On. When a bank or wallet app sends a payment alert, I will ask you in the chat before I read that app.') : null, apps.map((a) => sw(a.label, '', a.on, (v) => N.setAlertApp(a.pkg, v))), on ? lineB('Turn off alert reading', () => N.openAlertSettings()) : null);
}
function pull() {
  if (!NA || !st.setup) return; let any = false;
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

/* in the Android app the strip with the clock is outside the page, so it is told when a sheet makes the page darker */
if (N && N.setVeil) new MutationObserver(() => N.setVeil(!!$('#layer .veil'))).observe($('#layer'), { childList: true });

/* ---------- start ---------- */
let seen = false, offer = null, added = false;
const HERE = K.where(navigator.userAgent, navigator.maxTouchPoints, navigator.platform === 'MacIntel'), canAdd = !standalone && !N && HERE.os !== 'desk';
if (HERE.app === 'Chrome' && navigator.brave) HERE.app = 'Brave';
/* most Android browsers let the page itself start the install, with one tap */
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; if (!st.setup || tab === 'set') render(); }); addEventListener('appinstalled', () => { offer = null; added = true; if (!st.setup || tab === 'set') render(); });
async function install() { const e = offer; if (!e) return; offer = null; e.prompt(); const c = await e.userChoice.catch(() => ({})); if (c.outcome === 'accepted') added = true; render(); }
const LINK = 'https://kanjoosai.pages.dev/', inChrome = () => { location.href = 'intent://kanjoosai.pages.dev/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome') + ';end'; };
async function copyLink() { try { await navigator.clipboard.writeText(LINK); toast('Link copied. Now open Safari and paste it.'); } catch (e) { const i = h('input', { value: LINK, readonly: true }); sheet('Copy this link', () => [field('Link', i)], 'Close'); i.focus(); i.select(); } }
/* the right steps for this phone and this browser */
function howTo() {
  if (added) return [h('div', { class: 'mut', style: 'font-size:17px;line-height:25px;text-align:center' }, 'It is on your phone now. Close this page and open Kanjoos from your Home Screen.')];
  const w = HERE, step = (x, i) => h('div', { class: 'row', style: 'min-height:56px;border-radius:28px;justify-content:flex-start' }, h('b', { style: 'flex:none;width:14px' }, i + 1), h('span', { style: 'flex:1 1 0;font-weight:400;white-space:normal' }, x[0]), h('span', { style: 'flex:none;display:flex' }, ic(x[1], 24)));
  if (offer) return [h('button', { class: 'bigb', onclick: install }, 'Install Kanjoos'), h('div', { class: 'mut sm', style: 'text-align:center' }, 'One tap. It is free and takes almost no space.')];
  return [h('div', { style: 'text-align:left;display:flex;flex-direction:column;gap:10px;width:100%' }, w.steps.map(step)), w.chrome ? h('button', { class: 'bigb', onclick: inChrome }, 'Open in Chrome') : w.copy ? h('button', { class: 'bigb', onclick: copyLink }, 'Copy the link') : null, w.tip ? h('div', { class: 'mut sm', style: 'text-align:center' }, w.tip) : null].filter(Boolean);
}
function installTab() {
  const w = HERE, name = w.app.replace(/^the /, '');
  return h('div', { class: 'body' }, h('div', { class: 'hero', style: 'gap:14px' }, face(innerHeight < 720 ? 88 : 116), h('h1', {}, added ? 'Kanjoos is ready' : 'Put Kanjoos on your ' + w.phone), added ? null : h('div', { class: 'mut' }, w.inside ? 'You opened this inside ' + w.app + ', which cannot add apps.' : 'Steps for ' + name + (w.os === 'ios' ? ' on ' + w.phone : ' on Android')), howTo(), w.os === 'ios' && !w.copy ? h('div', { class: 'mut sm' }, 'Do this before you start. ' + name + ' and the Home Screen app keep separate records.') : null),
    h('button', { class: 'pill', style: 'background:none', onclick: () => { seen = true; render(); } }, added ? 'Continue here' : w.inside ? 'Use it here anyway' : 'Use it in ' + name + ' anyway'));
}
function addSheet() { sheet('Put Kanjoos on your ' + HERE.phone, () => [HERE.os === 'ios' && !me ? h('div', { class: 'mut sm' }, 'The Home Screen app starts empty. Log in first, or save a backup in My data and restore it there.') : null, ...howTo()], 'Close'); }
function welcomeTab() {
  const file = restoreFile(), go = () => { tab = canCount ? 'name' : 'setup'; render(); }, link = h('button', { class: 'pill', style: 'background:none;color:var(--mut)', onclick: () => file.click() }, 'I have a backup');
  return h('div', { class: 'body', style: 'padding-left:20px;padding-right:20px;padding-bottom:calc(16px + env(safe-area-inset-bottom))' }, h('div', { class: 'hero' }, face(canLogin ? 150 : 170), h('h1', {}, 'Paisa bachao,', h('br'), 'Kanjoos ban jao'), h('div', { class: 'mut', style: 'font-size:17px;line-height:25px' }, canLogin ? ['Log in and your hisaab stays safe,', h('br'), 'even if you lose your phone.'] : ['Just say what you spent.', h('br'), 'I keep the hisaab.'])),
    canLogin ? googB() : null, h('button', { class: canLogin ? 'bigb soft' : 'bigb', onclick: go }, canLogin ? 'Use without login' : 'Start'), link, canLogin ? h('div', { class: 'mut', style: 'font-size:13px;line-height:19px;text-align:center' }, 'If you log in, we save your name, email and records. You can delete them any time. ', h('a', { href: 'privacy.html', target: '_blank', rel: 'noopener', style: 'color:inherit' }, 'Privacy')) : null, file);
}
function setupTab() {
  const top = (n) => K.u(n) * (K.cur().f >= 10 ? 2 : 1), first = !st.setup, v = { income: st.income, goal: st.goal, payday: st.payday, byPay: !!st.byPay, spent: 0 }, out = h('div', { class: 'yel', style: 'display:flex;align-items:center;gap:16px' }), more = h('div');
  const calcu = () => Object.assign(K.fresh(), { extras: st.extras, bills: st.bills, income: v.income, goal: Math.min(v.goal, v.income + K.extra(st)), payday: v.payday, byPay: v.byPay, tx: first ? (v.spent ? [{ t: 'out', amt: v.spent, cat: 'Other', d: K.cycle(v, today(), 0).start }] : []) : st.tx });
  const draw = () => { const s = K.summary(calcu(), today(), 0); out.replaceChildren(face(84), h('div', {}, 'You can spend', h('div', { style: 'font-size:32px;line-height:38px;font-weight:600;letter-spacing:-.8px' }, K.fmt(s.left)), 'about ' + K.fmt(K.low(s.auto)) + ' a day until ' + niceDay(s.c.end))); };
  const set = (k) => (x) => { v[k] = x; if (k === 'payday') ask(); draw(); };
  const ask = () => { const gone = K.diff(K.cycle(v, today(), 0).start, today()); if (first && gone > 1) { if (!more.firstChild) more.replaceChildren(own(v.byPay ? 'Already spent since payday' : 'Already spent this month', 'spent', 0, top(200000), K.u(1000), K.fmt, 1e8)); } else { v.spent = 0; more.replaceChildren(); } };
  function own(l, k, a, b, s, f, hard) { const w = h('div'), mk = () => { const el = slider(l, v[k], a, b, s, f, set(k), hard); el.querySelector('button').onclick = null; return el; }; const put = () => { const el = mk(), old = el.querySelector('button'), nb = old.cloneNode(true); old.replaceWith(nb); el.querySelector('input').addEventListener('input', () => { nb.firstChild.textContent = f(v[k]); }); nb.addEventListener('click', () => typeNum(l, v[k], a, hard || b, (x) => { set(k)(x); put(); })); w.replaceChildren(el); }; put(); return w; }
  ask(); draw();
  return h('div', { class: 'body', style: 'gap:20px;padding-left:20px;padding-right:20px;padding-bottom:calc(24px + env(safe-area-inset-bottom))' }, h('h1', { style: 'font-size:32px;line-height:38px;letter-spacing:-.7px' }, 'Set up your month'), h('div', { class: 'mut sm', style: 'margin-top:-12px' }, 'Slide, or tap a number to type it.'), h('button', { class: 'line', onclick: () => curSheet() }, h('span', {}, 'Currency', h('br'), h('span', { class: 'mut sm' }, K.cur().name)), h('span', { class: 'b', style: 'display:flex;align-items:center;gap:6px' }, K.cur().sym, h('span', { class: 'mut', style: 'display:flex' }, ic('right', 18)))), own('I earn every month', 'income', K.u(10000), top(500000), K.u(5000), K.fmt, 1e8), own('I want to save', 'goal', 0, top(200000), K.u(5000), K.fmt, 1e8), own('My salary comes on day', 'payday', 1, 31, 1, String), h('div', { class: 'line', style: 'min-height:44px' }, h('span', {}, 'Count my month from payday', h('br'), h('span', { class: 'mut sm' }, 'Off: from the 1st, like the calendar')), swI('Count my month from payday', v.byPay, (x) => { v.byPay = x; more.replaceChildren(); ask(); draw(); })), more, out,
    h('button', { class: 'bigb dk', style: 'margin-top:auto', onclick: () => { st.income = v.income; st.goal = Math.min(v.goal, v.income + K.extra(st)); st.payday = v.payday; st.byPay = v.byPay; if (first && v.spent) addTx({ t: 'out', amt: v.spent, name: 'Before Kanjoos', cat: 'Other', d: K.cycle(st, today(), 0).start, src: 'setup' }); st.setup = true; if (first) { st.lastRemind = today(); st.calc.save = Math.min(100000, Math.max(1000, st.goal || 1000)); } save(); pushRemind(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); ping(); tab = N && first && !N.alertsAllowed() ? 'allow' : 'chat'; if (N && first) N.askNotifications(); render(); if (first) offerOnce(); } }, first ? 'Start' : 'Save'));
}
function isDark() { return st.theme ? st.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
/* the bar behind the clock takes the page colour, so there is no line between them */
let edged = null, edgeT = 0;
function edge(dark, again) {
  if (!iOS || !standalone || (edged === dark && !again)) return; edged = dark; document.querySelectorAll('.edge').forEach((e) => e.remove()); clearTimeout(edgeT);
  requestAnimationFrame(() => { const e = h('div', { class: 'edge', 'aria-hidden': 'true' }); document.body.append(e); edgeT = setTimeout(() => e.remove(), 600); });
}
function render(end) {
  K.setCur(st.cur);
  const app = $('#app'), old = $('.body'), at = old && old.dataset.tab === tab ? old.scrollTop : 0, dark = isDark();
  document.documentElement.classList.toggle('dark', dark); { const c = dark ? '#121317' : '#FFFFFF', o = $('meta[name=theme-color]'); if (o.content !== c) { const n = o.cloneNode(); n.content = c; o.replaceWith(n); } } if (N) N.setDark(dark); edge(dark);
  const s = K.summary(st, today(), 0), inApp = st.setup && ['chat', 'month', 'calc', 'set', 'data', 'priv'].includes(tab), sub = inApp && (tab === 'data' || tab === 'priv');
  const title = !st.setup ? '' : tab === 'chat' ? (s.leftToday >= 0 ? K.fmt(s.leftToday) + ' left today' : K.fmt(-s.leftToday) + ' over today') : { calc: 'Plan', set: 'Settings', data: 'My data', priv: 'Privacy' }[tab] || '';
  const m = K.cycle(st, today(), back);
  const head = tab === 'month' && inApp ? h('div', { class: 'two' }, capPill(m.name, 'm'), capPill(String(pick === 'y' && yearSeen ? yearSeen : m.year), 'y', m.year)) : title ? h('div', { class: 'cap' }, title) : h('span');
  const mode = h('button', { class: 'mode', 'aria-label': dark ? 'Switch to light mode' : 'Switch to dark mode', onclick: () => { st.theme = dark ? 'light' : 'dark'; save(); render(); } }, h('span', {}, ic(dark ? 'sun' : 'moon', 19)));
  const top = h('div', { class: 'top' }, inApp && tab === 'chat' ? h('button', { class: 'mode', 'aria-label': 'Chats', onclick: drawer }, h('span', {}, ic('menu', 20))) : sub ? h('button', { class: 'mode', 'aria-label': 'Back to settings', onclick: page('set') }, h('span', {}, ic('left', 20))) : h('span'), head, inApp && tab === 'chat' && st.chat.length ? h('button', { class: 'mode', 'aria-label': 'New chat', onclick: newChat }, h('span', {}, ic('pen', 19))) : mode);
  const body = !st.setup ? (canAdd && !seen && !me && !logging ? installTab() : tab === 'name' && !me ? nameTab() : tab === 'setup' || me ? setupTab() : welcomeTab()) : { chat: chatTab, month: monthTab, calc: calcTab, set: setTab, data: dataTab, priv: privTab, setup: setupTab, allow: allowTab }[tab]();
  body.dataset.tab = tab;
  /* the page runs under the chat box and tabs and fades out there */
  const dock = inApp ? h('div', { class: 'dock' }, tab === 'chat' ? composer() : null, h('div', { class: 'nav' }, h('nav', { 'aria-label': 'Main' }, [['chat', 'Chat'], ['month', 'Month'], ['calc', 'Plan'], ['set', 'Settings']].map((x) => h('button', { class: tab === x[0] || (sub && x[0] === 'set') ? 'on' : '', 'aria-label': x[1], 'aria-current': tab === x[0] ? 'page' : null, onclick: () => { tab = x[0]; back = 0; pick = ''; render(tab === 'chat'); } }, ic(x[0], 25)))))) : null;
  app.replaceChildren(top, body, ...(dock ? [dock] : []));
  if (watch) watch.disconnect();
  if (dock) { const fit = () => { const low = body.scrollHeight - body.scrollTop - body.clientHeight < 40; body.style.paddingBottom = dock.offsetHeight + 34 + 'px'; if (low && tab === 'chat') body.scrollTop = body.scrollHeight; }; fit(); if (window.ResizeObserver) { watch = new ResizeObserver(fit); watch.observe(dock); } }
  if (end || (tab === 'chat' && !old)) body.scrollTop = body.scrollHeight; else body.scrollTop = at;
}
/* ---------- the keyboard ----------
   iPhone does not make room for the keyboard: it slides the view down, and iOS 26 shrinks innerHeight at the same time.
   So the keyboard is noticed by comparing with the tallest this screen has been, and the app follows the part that can be seen. */
let tall = 0, wide = 0;
const typing = (e) => !!e && e.matches && e.matches('input:not([type=checkbox]):not([type=range]):not([type=file]):not([type=time]):not([type=date]),textarea');
function size() {
  const v = window.visualViewport, d = document.documentElement; if (!v) return; if (v.width !== wide) { wide = v.width; tall = 0; } tall = Math.max(tall, v.height, typing(document.activeElement) ? 0 : innerHeight);
  const kb = tall - v.height > 120, was = d.classList.contains('kb');
  d.style.setProperty('--vh', v.height + 'px'); d.style.setProperty('--vt', (kb ? Math.max(0, v.offsetTop) : 0) + 'px'); d.classList.toggle('kb', kb);
  if (!kb) { if (was) scrollTo(0, 0); return; }
  const l = $('#log'), e = document.activeElement; if (l && !was) l.scrollTop = l.scrollHeight;
  /* the box being typed in must be in view inside its own page or sheet */
  const p = typing(e) && e.closest('.sheet,.body'); if (p) { const r = e.getBoundingClientRect(), q = p.getBoundingClientRect(); if (r.bottom > q.bottom - 12) p.scrollTop += r.bottom - q.bottom + 24; else if (r.top < q.top + 60) p.scrollTop -= q.top + 60 - r.top; }
}
if (window.visualViewport && !N) {
  visualViewport.addEventListener('resize', size); visualViewport.addEventListener('scroll', size); addEventListener('resize', size); size();
  document.addEventListener('focusin', () => [60, 300, 600].forEach((t) => setTimeout(size, t))); document.addEventListener('focusout', () => setTimeout(() => { if (!typing(document.activeElement)) scrollTo(0, 0); size(); }, 80));
  /* open the keyboard ourselves, so iPhone has no reason to slide the page */
  let at = null; document.addEventListener('touchstart', (e) => { const t = e.touches[0]; at = [t.clientX, t.clientY]; }, { passive: true });
  document.addEventListener('touchend', (e) => { const el = e.target, t = e.changedTouches[0]; if (!iOS || !at || !typing(el) || el === document.activeElement || Math.abs(t.clientX - at[0]) + Math.abs(t.clientY - at[1]) > 12) return; e.preventDefault(); el.focus({ preventScroll: true }); }, { passive: false });
}
document.addEventListener('visibilitychange', () => { sync(); ping(document.hidden); if (!document.hidden) { edge(isDark(), true); pull(); const n = [nudge(), monthly()].some(Boolean), r = reminder() || n; if (n) save(); if (!$('#layer').firstChild && document.activeElement.id !== 'say' && !['setup', 'allow'].includes(tab)) render(r); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!st.theme) render(); });
addEventListener('storage', (e) => { if (e.key === KEY) { st = load(); shot = K.snap(st); render(); } });
setInterval(() => { if (!document.hidden && reminder() && tab === 'chat' && !$('#layer').firstChild && document.activeElement.id !== 'say') render(true); }, 30000);
window.goBack = () => { if (shutDrawer) { shutDrawer(); return true; } if ($('#layer').firstChild) { $('#layer').replaceChildren(); return true; } if (st.setup && (tab === 'data' || tab === 'priv')) { tab = 'set'; render(); return true; } if (st.setup && tab === 'month' && pick) { pick = ''; render(); return true; } if (st.setup && tab !== 'chat') { tab = 'chat'; back = 0; pick = ''; render(true); return true; } return false; };
try { if (st.setup) repairDue(); shot = st.setup ? K.snap(st) : null; reminder(); if ([nudge(), monthly()].some(Boolean)) save(); if (st.setup && location.hash === '#delete') { tab = 'data'; window.history.replaceState(null, '', location.pathname); } render(true); pull(); moved(); landed().catch(() => { logging = false; render(); toast('That login did not finish. Please try again.'); }); sync(); ping(); nameOnce(); offerOnce(); } catch (e) {
  /* never leave a blank screen */
  $('#app').replaceChildren(h('div', { class: 'body', style: 'justify-content:center;text-align:center;padding:24px' }, h('div', {}, 'Kanjoos could not open this screen. Your records are safe.'), h('button', { class: 'bigb', onclick: () => location.reload() }, 'Open again')));
}
document.documentElement.classList.add('ready');
if (!N && 'serviceWorker' in navigator && /^https:|^http:\/\/(localhost|127)/.test(location.href)) {
  /* a new version loads only as the app opens or comes back, before anything is touched, never with the keyboard open */
  const had = navigator.serviceWorker.controller; let fresh = false, used = false;
  const touch = () => { used = true; }; ['pointerdown', 'keydown', 'focusin'].forEach((n) => addEventListener(n, touch, true));
  const swap = () => { const e = document.activeElement; if (!fresh || used || document.hidden || draft || thinking || rec || writing || (e && /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) || $('#layer').firstChild || tab === 'setup' || tab === 'name') return; fresh = false; save(); location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; swap(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopVoice('keep'); const e = document.activeElement; if (e && e.blur) e.blur(); } else { used = false; setTimeout(swap, 60); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((g) => document.addEventListener('visibilitychange', () => { if (!document.hidden) g.update().catch(() => { }); })).catch(() => { });
}
})();
