const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TEACHER = window.TEACHER || null;
let KEY = TEACHER ? 'class1-teacher' : 'class1';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" fill="currentColor"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
let S = { name: '', codes: {}, solved: {}, picks: {}, ran: {}, quiz: {}, size: 15, clock: 0 };
let cur = null, view = null, tr = null, at = 0, timer = 0, busy = false, cm, results = {}, hints = {}, marks = [];

const load = () => { try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} window.LIVE?.push(); };
const problems = STEPS.filter(s => s.tests), solvedCount = () => problems.filter(s => S.solved[s.id]).length;

// ---------- The wall ----------
function drawWall(cv, cells, spot, dark) {
  const w = cv.clientWidth; if (!w) return;
  const dpr = devicePixelRatio || 1, L = 24, T = 22, z = (w - L) / Engine.COLS, h = T + z * Engine.ROWS;
  cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
  const g = cv.getContext('2d'), cs = getComputedStyle(cv); g.scale(dpr, dpr);
  g.font = '600 13px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cs.color;
  for (let x = 0; x < Engine.COLS; x++) g.fillText(x, L + z * (x + .5), T / 2);
  for (let y = 0; y < Engine.ROWS; y++) g.fillText(y, L / 2 - 2, T + z * (y + .5));
  for (let y = 0; y < Engine.ROWS; y++) for (let x = 0; x < Engine.COLS; x++) {
    const k = cells[y * Engine.COLS + x], a = [L + z * x + 1, T + z * y + 1, z - 2, z - 2];
    g.beginPath(); g.roundRect(...a, 3);
    if (k) { g.fillStyle = k; g.fill(); } else { g.globalAlpha = dark ? .22 : .28; g.strokeStyle = cs.color; g.lineWidth = 1; g.stroke(); g.globalAlpha = 1; }
    if (spot && spot[0] === x && spot[1] === y) { g.strokeStyle = cs.color; g.lineWidth = 3; g.stroke(); }
  }
}
const wallAt = (cmds, n) => { let c = []; for (let i = 0; i < n; i++) { const m = cmds[i]; if (m) c[m[1] * Engine.COLS + m[0]] = m[2]; else c = []; } return c; };
const cellOf = (cv, e) => { const r = cv.getBoundingClientRect(), z = (r.width - 24) / Engine.COLS, x = Math.floor((e.clientX - r.left - 24) / z), y = Math.floor((e.clientY - r.top - 22) / z); return x >= 0 && y >= 0 && x < Engine.COLS && y < Engine.ROWS ? [x, y] : null; };

// ---------- Cover ----------
const CART = ['............', 'tt..........', '.tgggggggggg', '.tgwgwgwgwg.', '.tggggggggg.', '..tttttttt..', '...s....s...', '............'];
const INKS = { t: 'tomato', g: 'gold', w: 'white', s: 'skyblue' };
let coverCells = [], coverN = 0;
function setupCover() {
  const all = []; CART.forEach((r, y) => [...r].forEach((k, x) => INKS[k] && all.push([x, y, INKS[k]])));
  const cv = $('coverWall'), put = n => { coverCells = []; all.slice(0, n).forEach(([x, y, k]) => coverCells[y * 12 + x] = k); };
  const line = (x, y, k) => $('coverLine').textContent = `paint(${x}, ${y}, "${k}")`;
  const draw = () => drawWall(cv, coverCells, null, true);
  coverN = all.length; put(coverN); line(...all[coverN - 1]);
  if (!calm) { let n = 0; const tick = () => { if (n > all.length || cv.dataset.used) return; put(n); draw(); if (n) line(...all[n - 1]); n++; setTimeout(tick, 45); }; tick(); }
  cv.onclick = e => { const c = cellOf(cv, e); if (!c) return;
    if (!cv.dataset.used) { put(all.length); cv.dataset.used = 1; }
    const inks = ['tomato', 'gold', 'white', 'skyblue', 'hotpink'], i = c[1] * 12 + c[0], k = inks[(inks.indexOf(coverCells[i]) + 1) % inks.length];
    coverCells[i] = k; draw(); line(...c, k); };
  setupCover.draw = draw;
  $('classes').innerHTML = CLASSES.map(([t, d], i) => `<li><button ${i ? `data-lock="${i + 1}" aria-disabled="true"` : 'class="open" data-start'}><b>${i + 1}</b><strong>${t}</strong>${i ? LOCK : '<i></i>'}<span>${i ? d : S.name ? `${solvedCount()} of ${problems.length} problems solved` : d}</span></button></li>`).join('');
}

// ---------- Moving around ----------
let routed = null;
function go(id) { if (location.hash.slice(1) !== id) location.hash = id; route(); }
function route() {
  const h = routed = location.hash.slice(1), step = STEPS.find(s => s.id === h);
  if (step && window.LIVE?.open(h)) return; // lessons always open inside a class
  view = TEACHER && h.startsWith('script') ? 'script' : step ? step.read ? 'read' : 'bench' : 'cover';
  $('cover').hidden = view !== 'cover'; $('bench').hidden = view !== 'bench'; $('read').hidden = view !== 'read'; if (view !== 'read') $('read').innerHTML = ''; else $('lesson').innerHTML = ''; if (TEACHER) $('script').hidden = view !== 'script';
  halt();
  if (view === 'read') { cur = step; readPage(step); $('read').scrollTop = 0; scrollTo(0, 0); } else if (step) openStep(step);
  if (view === 'cover') { cur = null; setupCover(); setupCover.draw(); scrollTo(0, 0); }
  if (view === 'script') TEACHER.show(h.slice(7));
  bar();
  window.LIVE?.moved();
}
function bar() {
  $('parts').innerHTML = PARTS.map(p => `<button data-part="${p.id}" aria-current="${/bench|read/.test(view) && cur?.part === p.id}">${p.name}</button>`).join('');
  $('parts').querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  $('score').textContent = `${solvedCount()} of ${problems.length} solved`;
}
function openStep(s) {
  const fresh = cur !== s; cur = s;
  if (fresh || window.LIVE?.on) { tr = null; clearMarks(); window.LIVE?.bind(s.id) || cm.setValue(S.codes[s.id] ?? s.code); cm.clearHistory(); showError(); }
  cm.refresh(); lesson(); render(); if (fresh) { $('lesson').scrollTop = 0; if (innerWidth <= 1100) scrollTo(0, 0); }
}

// ---------- Lesson column ----------
function lesson() {
  const s = cur, i = STEPS.indexOf(s), pick = S.picks[s.id], shown = pick != null && S.ran[s.id], r = results[s.id], h = hints[s.id] || 0;
  const guess = s.guess ? `<div class="guess"><p>${s.guess.q}</p><div class="opts">${s.guess.options.map((o, n) => `<button data-pick="${n}" aria-pressed="${pick === n}" ${shown ? 'disabled' : ''} class="${shown ? n === s.guess.a ? 'right' : pick === n ? 'wrong' : '' : ''}">${esc(o)}</button>`).join('')}</div>
    <div class="why">${shown ? s.guess.why : pick != null ? 'Locked in. Now press Run and find out.' : 'Pick one before you press Run.'}</div></div>` : '';
  const quiz = s.quiz ? s.quiz.map((q, n) => { const p = S.quiz[n]; return `<div class="guess"><p>${q.q}</p><div class="opts">${q.options.map((o, k) => `<button data-quiz="${n}-${k}" aria-pressed="${p === k}" class="${p === k ? k === q.a ? 'right' : 'wrong' : ''}">${esc(o)}</button>`).join('')}</div></div>`; }).join('') : '';
  const solve = s.tests ? `<div class="row"><button class="go" id="check">Check my answer</button>${h < s.hints.length ? `<button id="hint">${h ? 'Another hint' : 'Hint'}</button>` : ''}</div>
    ${r ? `<ul class="results">${r.map(x => `<li class="${x.ok ? 'ok' : ''}"><b>${x.ok ? '✓' : '✗'}</b> ${esc(x.label)}${x.ok ? '' : `<br>${esc(x.why)}`}</li>`).join('')}</ul>${r.every(x => x.ok) ? '<div class="won">Solved. It is on your receipt.</div>' : ''}` : S.solved[s.id] ? '<div class="won">You solved this one.</div>' : ''}${s.wonder && S.solved[s.id] ? `<div class="guess"><p>Now think about this</p>${esc(s.wonder)}</div>` : ''}` : '';
  const tips = (s.hints || []).slice(0, h).map(t => `<div class="hint">${esc(t)}</div>`).join('');
  $('lesson').innerHTML = `<div class="body">${STEPS.some(x => x.read && x.part === (s.from || s.part)) ? '<button class="lookback" id="theory">Look back at the theory</button>' : ''}<span class="kind">${s.kind}</span><h1>${s.title}</h1>${s.text}${guess}${shown || !s.guess ? s.after || '' : ''}${quiz}${tips}${solve}${s.recap ? slip() : ''}</div>
    <div class="pager"><button id="prev">Back</button><span>${i + 1} of ${STEPS.length}</span><button id="next" class="go" ${i === STEPS.length - 1 ? 'disabled' : ''}>Next</button></div>`;
}
function slip() {
  const d = new Date();
  return `<div class="slip"><h3>Class 1 receipt</h3><div><span>${esc(S.name || 'Customer')}</span><span>${d.toLocaleDateString()}</span></div><br>
    ${problems.map(p => `<div><span>${esc(p.title)}</span><span>${S.solved[p.id] ? 'SOLVED' : '- - -'}</span></div>`).join('')}
    <div class="sum"><span>TOTAL</span><span>${solvedCount()} of ${problems.length}</span></div></div>
    <button id="copyAll">Copy all my code</button><p style="margin-top:10px">Your work is saved in this browser only. Copy it and send it to your teacher when you finish the take-home problems.</p>`;
}

// ---------- Running ----------
// Everything two people can do together goes through act(). Alone it just happens; in a shared class every browser does it in the same order.
let pending = null, runId = 0, waitingRun = null, answers = [], seekTo = null;
const act = (type, data) => window.LIVE ? LIVE.act(type, data) : ACTS[type](data);
const ACTS = {
  run(d) { if (!cur || view !== 'bench' || typeof d?.src !== 'string') return; if (busy) { waitingRun = d; Engine.stop(); pending?.(''); } else run(d.src, d.rid); },
  answer(d) { if (d?.rid !== (waitingRun?.rid ?? runId)) return; if (pending && !waitingRun) pending(String(d.v)); else answers.push(String(d.v)); },
  stop() { if (view === 'read') return window.termStop?.(); Engine.stop(); pending?.(''); },
  at(d) { if (!d || d.rid !== runId) return; if (busy || !tr) { seekTo = d.at; return; } if (!d.mine) { clearInterval(timer); timer = 0; } show(+d.at || 0); },
  tick() {},
  term(d) { window.termLine?.(String(d?.v ?? '')); },
  play() { window.termPlay?.(); },
  sync() { route(); }
};
const seek = n => { if (tr) act('at', { rid: runId, at: Math.max(0, Math.min(n, tr.steps.length - 1)) }); };
const pressRun = () => { if (!busy) act('run', { src: cm.getValue(), rid: 1 + Math.floor(Math.random() * 1e9) }); };
function halt() { clearInterval(timer); timer = 0; waitingRun = null; if (busy) { Engine.stop(); pending?.(''); } }
async function run(src, rid) {
  clearInterval(timer); timer = 0; runId = rid; answers = []; seekTo = null; window.__seed = rid;
  const step = cur; busy = true; showError(); clearMarks(); let asked = false;
  $('run').textContent = 'Running…'; $('run').disabled = true; $('check') && ($('check').disabled = true); $('stop').hidden = false;
  const res = await Engine.run(src, { input: ask, onWait: r => { asked = true; use(r); show(tr.steps.length - 1); } });
  busy = false; pending = null; $('stop').hidden = true; $('run').textContent = 'Run'; $('run').disabled = false; $('check') && ($('check').disabled = false);
  if (cur !== step || view !== 'bench') return;
  if (waitingRun) { const w = waitingRun, a = answers; waitingRun = null; run(w.src, w.rid); answers = a; return; }
  use(res); S.ran[step.id] = 1; save();
  const end = tr.steps.length - 1;
  const finish = () => { show(end); if (res.error) showError(res.error); if (res.status === 'limit') showError({ type: 'Stopped after 6,000 steps', line: 0, msg: '', hint: 'This loop may never end. Which line inside it can make the condition False?' }); if (S.picks[step.id] != null) lesson(); };
  if (seekTo != null) { finish(); show(seekTo); return; }
  if (asked || calm || end < 2) return finish();
  const per = Math.max(1, Math.ceil(end / 70)), gap = Math.min(220, 2400 / Math.min(end, 70)); let n = 0; show(0);
  timer = setInterval(() => { n += per; if (n >= end) { clearInterval(timer); timer = 0; finish(); } else show(n); }, gap);
}
function use(res) { tr = { ...Engine.steps(res), res }; }
function ask() { if (answers.length) return Promise.resolve(answers.shift()); return new Promise(r => { pending = v => { pending = null; r(v); }; render(); const f = $('typed'); if (f) { f.focus(); } }); }

async function check() {
  if (busy) return; const s = cur, src = cm.getValue(); busy = true; $('check').disabled = $('run').disabled = true; $('check').textContent = 'Checking…'; showError();
  const list = [];
  if (s.keep && !s.keep[0].test(src)) list.push({ label: 'The print line', ok: false, why: s.keep[1] });
  else for (const t of s.tests) {
    const inp = (t.input || []).slice(); let over = false;
    const r = await Engine.run(src, { trace: false, input: () => { if (inp.length) return inp.shift(); over = true; Engine.stop(); return ''; } });
    list.push({ label: t.label, ...judge(t, r, over, inp.length) });
    if (r.error) { if (r.error.line) showError(r.error); if (r.error.type === 'SyntaxError') break; }
  }
  busy = false; $('run').disabled = false; if (cur !== s) return;
  results[s.id] = list; if (list.every(x => x.ok) && list.length === s.tests.length) S.solved[s.id] = 1; save(); lesson(); bar();
  $('lesson').querySelector('.results')?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
}
function judge(t, r, over, left) {
  const no = why => ({ ok: false, why });
  if (over) return no('Your program kept asking for input after it should have finished.');
  if (r.error) return no(`${r.error.type}${r.error.line ? ' on line ' + r.error.line : ''}. ${r.error.hint || r.error.msg}`);
  if (t.wall) {
    const c = wallAt(r.cmds, r.cmds.length), at = (x, y) => c[y * 12 + x], all = [...Array(96)].map((_, i) => [i % 12, i / 12 | 0]);
    if (t.wall === 'frame') {
      const edge = (x, y) => !x || !y || x === 11 || y === 7, a = at(0, 0), b = at(5, 3);
      const e = all.find(([x, y]) => !at(x, y)); if (e) return no(`The square at column ${e[0]}, row ${e[1]} is empty.`);
      if (a === b) return no('The edge and the inside are the same color.');
      const w = all.find(([x, y]) => at(x, y) !== (edge(x, y) ? a : b)); return w ? no(`Look at column ${w[0]}, row ${w[1]}. It is ${at(...w)}, but it is ${edge(...w) ? 'on the edge' : 'inside'}.`) : { ok: true };
    }
    const want = t.wall === 'stairs' ? (x, y) => x <= y : (x, y) => y <= 5 && x >= 5 - y && x <= 6 + y;
    const w = all.find(([x, y]) => !!at(x, y) !== want(x, y)); return w ? no(`Column ${w[0]}, row ${w[1]} should be ${want(...w) ? 'painted' : 'empty'}.`) : { ok: true };
  }
  const out = r.out.trim(), got = out ? `It printed: ${out.length > 120 ? '…' + out.slice(-120) : out}` : 'It printed nothing.';
  if (left) return no(`Your program stopped before reading every answer. ${got}`);
  if (t.seq) { const said = out.toLowerCase().match(/too high|too low|got it/g) || []; return said.join() === t.seq.join() ? { ok: true } : no(`Expected: ${t.seq.join(', ')}. ${got}`); }
  if (t.nums) { const g = (out.match(/-?\d+(\.\d+)?/g) || []).slice(-t.nums.length).map(Number); return g.join() === t.nums.join() ? { ok: true } : no(`Expected: ${t.nums.join(' ')}. ${got}`); }
  if (t.text) return t.text.test(out) && !t.not.test(out) ? { ok: true } : no(`Expected: ${t.say}. ${got}`);
  const n = (out.match(/-?\d+(\.\d+)?/g) || []).pop(); return n !== undefined && Math.abs(n - t.want) < .005 ? { ok: true } : no(`Expected ${t.want}. ${got}`);
}

// ---------- The replay ----------
function clearMarks() { marks.forEach(([n, c]) => cm.removeLineClass(n, 'wrap', c)); marks = []; cm.clearGutter('counts'); }
const mark = (n, c) => { if (n > 0 && n <= cm.lineCount()) { cm.addLineClass(n - 1, 'wrap', c); marks.push([n - 1, c]); } };
function showError(e) {
  $('err').hidden = !e; if (!e) return;
  $('err').innerHTML = `<b>${esc(e.type)}${e.line ? ` on line ${e.line}` : ''}</b>${esc(e.hint || '')}${e.msg ? `<code>${esc(e.msg)}</code>` : ''}`; if (e.line) mark(e.line, 'bad');
}
function show(i) {
  at = Math.max(0, Math.min(i, tr.steps.length - 1)); clearMarks();
  const s = tr.steps[at]; if (s) {
    mark(s.line, 'now'); const cnt = {}; for (let k = 0; k <= at; k++) if (!tr.steps[k].exit) cnt[tr.steps[k].line] = (cnt[tr.steps[k].line] || 0) + 1;
    for (const l in cnt) { const d = document.createElement('div'); d.className = 'cnt'; d.textContent = '×' + cnt[l]; cm.setGutterMarker(l - 1, 'counts', d); }
    if (at === tr.steps.length - 1 && tr.res.status === 'done') tr.shape.L.forEach((t, n) => { if (t.trim() && !cnt[n + 1] && !/^\s*(#|else\b)/.test(t)) mark(n + 1, 'never'); });
    if (!busy || pending) cm.scrollIntoView({ line: s.line - 1, ch: 0 }, 60);
  }
  render();
}
function play() {
  if (timer) { clearInterval(timer); timer = 0; return render(); }
  if (at >= tr.steps.length - 1) seek(0);
  timer = setInterval(() => { if (at >= tr.steps.length - 1) { clearInterval(timer); timer = 0; render(); } else { ACTS.at({ rid: runId, at: at + 1, mine: 1 }); window.LIVE?.act('tick', { rid: runId, at }); } }, +$('speed').value); render();
}
const TYPES = { int: 'whole number', float: 'decimal', str: 'text', bool: 'True/False', list: 'list', dict: 'dictionary', NoneType: 'nothing' };
function render() {
  const has = tr && tr.steps.length, s = has ? tr.steps[at] : null, last = has ? tr.steps.length - 1 : 0;
  for (const id of ['back', 'fwd', 'play', 'scrub', 'first']) $(id).disabled = !has || busy;
  $('scrub').max = last; $('scrub').value = has ? at : 0; $('play').textContent = timer && !busy ? 'Pause' : 'Play';
  $('count').textContent = has ? `Step ${at + 1} of ${last + 1}` : '';
  $('say').textContent = s ? s.say : 'Press Run, then drag this bar to move through time.';
  // output
  const pre = $('out'); pre.textContent = has ? tr.res.out.slice(0, s.out) : '';
  if (pending && has && at === last) { const f = document.createElement('form'); f.innerHTML = '<input id="typed" autocomplete="off" aria-label="Type your answer"> <button class="go">Enter</button>'; f.onsubmit = e => { e.preventDefault(); act('answer', { rid: runId, v: $('typed').value }); }; pre.append(f); }
  else if (!pre.textContent) pre.textContent = has ? '(nothing printed yet)' : '';
  pre.scrollTop = 1e6;
  // memory
  const boxes = []; s?.frames.forEach((f, d) => Object.entries(f.vars).forEach(([k, v]) => {
    const past = (tr.hist[d + k] || []).filter(h => h[0] <= at).map(h => h[1]), isNew = d + k in s.changed;
    boxes.push(`<div class="box ${isNew ? 'new' : ''}"><header><span>${esc(k)}</span><small>${esc(TYPES[v.t] || v.t)}${d ? ', in function' : ''}</small></header><div class="val">${v.items ? `<div class="cells">${v.items.map((x, i) => `<i>${esc(x)}<small>${i}</small></i>`).join('') || '[ ]'}</div>` : esc(v.r)}</div>${past.length > 1 && !v.items ? `<div class="was">${past.length > 9 ? '… ' : ''}${past.slice(-9).map(esc).join(' → ')}</div>` : ''}</div>`);
  }));
  $('mem').innerHTML = boxes.join('') || `<p class="empty">${has ? 'No variables yet.' : 'Each variable shows up here as a box, with its type and its history.'}</p>`;
  fork(s); wall(s);
}
function fork(s) {
  const el = $('forkBox'); el.hidden = true; if (!s) return;
  const c = tr.shape.chains.filter(c => s.line >= c.from && s.line <= c.to).sort((a, b) => b.from - a.from)[0], b = tr.shape.B[s.line];
  if (b?.kw === 'while' && s.kind === 'while') {
    el.hidden = false; $('fork').innerHTML = `<li class="cur ${s.yes ? 'taken' : 'no'}"><span>while ${esc(b.cond)}<s>${esc(s.cond)}</s></span><em>${s.yes ? 'True: go around' : 'False: stop'}</em></li>`; return;
  }
  if (!c) return;
  let start = at; while (start >= 0 && !(tr.steps[start].line === c.from && tr.steps[start].depth === s.depth)) start--;
  if (start < 0) return;
  const seen = {}; for (let k = start; k <= at; k++) { const x = tr.steps[k]; if (x.depth === s.depth && c.parts.some(p => p.line === x.line)) seen[x.line] = x; }
  let taken = false; el.hidden = false;
  $('fork').innerHTML = c.parts.map(p => {
    const x = seen[p.line], head = p.kw === 'else' ? 'else' : `${p.kw} ${p.cond}`; let cls = '', word = 'not checked yet', sub = '';
    if (x) { cls = x.yes ? 'taken' : 'no'; word = x.yes ? 'True: this path' : 'False'; sub = `<s>${esc(x.cond)}</s>`; if (x.yes) taken = true; }
    else if (taken) { cls = 'skip'; word = 'never checked'; }
    else if (p.kw === 'else' && c.parts.every(q => q === p || seen[q.line] && !seen[q.line].yes)) { cls = 'taken'; word = 'this path'; }
    return `<li class="${cls} ${s.line === p.line ? 'cur' : ''}"><span>${esc(head)}${sub}</span><em>${word}</em></li>`;
  }).join('');
}
let spot = null;
function wall(s) {
  const on = /\bfrom\s+stage\b|\bimport\s+stage\b/.test(cm.getValue()); $('wallBox').hidden = !on; if (!on) return;
  const n = s ? s.cmds : 0, c = s && tr.res.cmds[n - 1]; drawWall($('wall'), s ? wallAt(tr.res.cmds, n) : [], spot || (s && at < tr.steps.length - 1 ? c : null));
  $('cell').textContent = spot ? `Column ${spot[0]}, row ${spot[1]}` : 'Point at a square to see where it is.';
}

// ---------- Wiring ----------
async function copy(text, btn) { const t = btn.textContent; try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Copy was blocked'; } setTimeout(() => btn.textContent = t, 1500); }
function setCode(id, code) { S.codes[id] = code; save(); if (cur?.id === id) { cm.setValue(code); } }
function size(d) { S.size = Math.max(13, Math.min(26, S.size + d)); document.documentElement.style.setProperty('--fs', S.size + 'px'); cm.refresh(); save(); }

function start(data) {
  window.LIVE?.boot(); load(); if (data && data.codes) Object.assign(S, data);
  cm = CodeMirror($('ed'), { mode: { name: 'python', version: 3 }, theme: 'shop', lineNumbers: true, lineWrapping: true, indentUnit: 4, tabSize: 4, matchBrackets: true, autoCloseBrackets: true, gutters: ['CodeMirror-linenumbers', 'counts'],
    extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    '), 'Shift-Tab': c => c.indentSelection('subtract'), 'Ctrl-Enter': pressRun, 'Cmd-Enter': pressRun, 'Ctrl-/': 'toggleComment', Esc: c => c.getInputField().blur() } });
  cm.getInputField().setAttribute('aria-label', 'Python code');
  cm.on('change', (c, e) => { if (e.origin === 'setValue') { tr = null; clearMarks(); render(); return; } S.codes[cur.id] = cm.getValue(); save(); delete results[cur.id]; if (busy) Engine.stop(), pending?.(''); clearInterval(timer); timer = 0; if (tr || !$('err').hidden) { tr = null; showError(); clearMarks(); } render(); });
  size(0);
  $('run').onclick = pressRun; $('stop').onclick = () => act('stop');
  $('reset').onclick = () => { const mine = cm.getValue(); if (mine === cur.code) return; delete S.codes[cur.id]; save(); cm.setValue(cur.code); showError(); const b = $('undo'); b.hidden = false; b.onclick = () => { setCode(cur.id, mine); b.hidden = true; }; const id = cur.id; setTimeout(() => { if (b.hidden === false && cur?.id === id) b.hidden = true; }, 8000); };
  $('first').onclick = () => seek(0); $('back').onclick = () => seek(at - 1); $('fwd').onclick = () => seek(at + 1);
  $('play').onclick = play; $('scrub').oninput = e => seek(+e.target.value);
  $('speed').onchange = () => { if (timer) { play(); play(); } };
  $('smaller').onclick = () => size(-2); $('bigger').onclick = () => size(2);
  $('wall').onmousemove = $('wall').onclick = e => { const c = cellOf($('wall'), e); if (String(c) !== String(spot)) { spot = c; wall(tr?.steps[at]); } }; $('wall').onmouseleave = () => { spot = null; wall(tr?.steps[at]); };
  $('who').value = S.name; $('who').oninput = e => { S.name = e.target.value.trim(); save(); window.LIVE?.who(); };
  $('hello').onsubmit = e => { e.preventDefault(); go(STEPS[0].id); };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('start' in d) go(STEPS[0].id);
    else if (d.part) go(STEPS.find(s => s.part === d.part).id);
    else if (d.lock) { const sp = b.querySelector('span'), i = d.lock - 1; sp.textContent = `Locked. Opens when you reach class ${d.lock}.`; setTimeout(() => sp.textContent = CLASSES[i][1], 2200); }
    else if (d.pick) { S.picks[cur.id] = +d.pick; delete S.ran[cur.id]; save(); lesson(); }
    else if (d.quiz) { const [n, k] = d.quiz.split('-'); S.quiz[n] = +k; save(); lesson(); }
    else if (b.id === 'prev') { const i = STEPS.indexOf(cur); go(i ? STEPS[i - 1].id : ''); }
    else if (b.id === 'next') go(STEPS[STEPS.indexOf(cur) + 1].id);
    else if (b.id === 'theory') go(STEPS.find(x => x.read && x.part === (cur.from || cur.part)).id);
    else if (d.tour) tour(d.tour);
    else if (d.os) { S.os = d.os; save(); const y = $('read').scrollTop, w = scrollY; halt(); readPage(cur); $('read').scrollTop = y; scrollTo(0, w); }
    else if (b.id === 'hint') { hints[cur.id] = (hints[cur.id] || 0) + 1; save(); lesson(); }
    else if (b.id === 'check') check();
    else if (b.id === 'copyAll') copy(STEPS.filter(s => S.codes[s.id]).map(s => `# ===== ${s.title}${s.tests ? S.solved[s.id] ? ' (solved)' : ' (not solved yet)' : ''} =====\n${S.codes[s.id]}`).join('\n\n') || 'No code yet', b);
  });
  $('homeBtn').onclick = () => go('');
  addEventListener('hashchange', () => { if (location.hash.slice(1) !== routed) route(); });
  const ro = new ResizeObserver(() => { if (view === 'cover') setupCover.draw?.(); else if (view === 'bench') wall(tr?.steps[at]); }); ro.observe($('coverWall').parentElement); ro.observe($('wallBox'));
  if (TEACHER) TEACHER.init();
  window.LIVE?.start();
  route();
  window.claude?.hot?.snapshot?.(() => S);
}
