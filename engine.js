// Runs Python in the page (Skulpt) and records every step, so the page can replay it.
const Engine = (() => {
  const FILE = '<stdin>.py', MAX_STEPS = 6000, COLS = 12, ROWS = 8;
  let cmds = [], out = '', stopFlag = false;

  // The "stage" module: paint(col, row, color) and clear().
  window.__stage = {
    COLS, ROWS,
    paint(c, r, color) {
      const whole = (v, what) => {
        if (!(v instanceof Sk.builtin.int_)) throw new Sk.builtin.TypeError(`${what} must be a whole number`);
        return Sk.ffi.remapToJs(v);
      };
      const x = whole(c, 'col'), y = whole(r, 'row'), k = Sk.ffi.remapToJs(color);
      if (x < 0 || x >= COLS) throw new Sk.builtin.IndexError(`there is no column ${x}: columns go from 0 to ${COLS - 1}`);
      if (y < 0 || y >= ROWS) throw new Sk.builtin.IndexError(`there is no row ${y}: rows go from 0 to ${ROWS - 1}`);
      if (typeof k !== 'string' || !CSS.supports('color', k)) throw new Sk.builtin.ValueError(`I don't know the color ${JSON.stringify(k)}`);
      cmds.push([x, y, k]);
    },
    clear() { cmds.push(null); }
  };
  Sk.builtinFiles.files['src/lib/stage.js'] = `var $builtinmodule=function(){return{
    paint:new Sk.builtin.func(function(c,r,k){Sk.builtin.pyCheckArgsLen("paint",arguments.length,3,3);window.__stage.paint(c,r,k);return Sk.builtin.none.none$}),
    clear:new Sk.builtin.func(function(){window.__stage.clear();return Sk.builtin.none.none$}),
    WIDTH:new Sk.builtin.int_(${COLS}),HEIGHT:new Sk.builtin.int_(${ROWS})}};`;

  // window.__seed makes random give the same numbers in both browsers of a shared class
  for (const f in Sk.builtinFiles.files) if (/\/random\.js$/.test(f)) Sk.builtinFiles.files[f] = Sk.builtinFiles.files[f].replace('e=new MersenneTwister,f=', 'e=new MersenneTwister(window.__seed),f=');

  const clean = n => n.replace(/_\$rw\$$/, '');
  function encode(v) {
    const repr = x => { let s; try { s = Sk.misceval.objectRepr(x); } catch { s = '…'; } s = String(s.v ?? s); if (/^'[^"]*'$/.test(s) && !s.includes('\\')) s = `"${s.slice(1, -1)}"`; return s.length > 80 ? s.slice(0, 78) + '…' : s; };
    const t = Sk.abstr.typeName(v);
    if (t === 'list' || t === 'tuple') return { t, r: repr(v), n: v.v.length, items: v.v.slice(0, 40).map(repr) };
    return { t, r: repr(v) };
  }
  const HIDE = /^(function|builtin_function_or_method|module|type|method|str_iterator)$/;
  function vars(obj) {
    const o = {};
    for (const k in obj || {}) {
      const v = obj[k];
      if (k.startsWith('__') || k.startsWith('$') || v === undefined || v === null || v.ob$type === undefined) continue;
      if (HIDE.test(Sk.abstr.typeName(v)) || v instanceof Sk.builtin.func) continue;
      o[clean(k)] = encode(v);
    }
    return o;
  }
  function frames(susp) {
    const list = [];
    for (let s = susp; s; s = s.child) if (s.$filename === FILE) list.push(s);
    return list;
  }

  async function run(src, { input, trace = true, onWait } = {}) {
    cmds = []; out = ''; stopFlag = false;
    const events = [];
    Sk.configure({
      output: s => { out += s; },
      read: f => { const x = Sk.builtinFiles.files[f]; if (x === undefined) throw `File not found: '${f}'`; return x; },
      __future__: Sk.python3,
      debugging: trace,
      breakpoints: f => trace && f === FILE,
      execLimit: trace ? Infinity : 3000,
      yieldLimit: 200,
      inputfunTakesPrompt: true,
      inputfun: prompt => {
        if (trace) out += prompt;
        if (onWait) onWait(result('wait'));
        return Promise.resolve(input(prompt)).then(v => { if (stopFlag) throw new Halt('stopped'); if (trace) out += v + '\n'; return String(v); });
      }
    });
    Sk.execStart = Date.now(); Sk.globals = undefined;
    const result = (status, error) => ({ status, error, out, cmds: cmds.slice(), events, globals: vars(Sk.globals), src });
    const record = s => {
      if (stopFlag) return Promise.reject(new Halt('stopped'));
      const fs = frames(s), top = fs[fs.length - 1];
      if (events.length >= MAX_STEPS) return Promise.reject(new Halt('limit'));
      const fr = [{ name: '', vars: vars(fs[0].$gbl) }];
      if (fs.length > 1) fr.push({ name: 'inside a function', vars: vars({ ...top.$loc, ...top.$cell, ...top.$tmps }) });
      events.push({ k: s.data.type === 'Sk.delay' ? 'd' : 's', line: top.$lineno, depth: fs.length, frames: fr, out: out.length, cmds: cmds.length });
      if (events.length % 400 === 0) return new Promise(r => setTimeout(r)).then(() => s.resume());
      return Promise.resolve(s.resume());
    };
    try {
      await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, src + '\n', true), { 'Sk.debug': record, 'Sk.delay': record });
      return result('done');
    } catch (e) {
      const halt = [e, e?.nativeError].find(x => x instanceof Halt);
      if (halt) return result(halt.why);
      return result('error', describe(e, src));
    }
  }
  class Halt { constructor(why) { this.why = why; } toString() { return this.why; } }

  // ---------- Errors in plain words ----------
  function strip(line) { // blank out strings and comments, keep length
    let r = '', q = '';
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '\\') { r += '__'; i++; continue; } r += '_'; if (c === q) q = ''; }
      else if (c === '"' || c === "'") { q = c; r += '_'; }
      else if (c === '#') break;
      else r += c;
    }
    return { text: r, open: q };
  }
  function syntaxHint(src, line) {
    const L = src.split('\n'), indent = s => s.match(/^\s*/)[0].length;
    let depth = 0, openAt = 0;
    for (let i = 0; i < L.length && i <= line; i++) {
      if (/"""|'''/.test(L[i])) break;
      const { text, open } = strip(L[i]), t = text.trim(), n = i + 1;
      if (!t && !open) continue;
      if (open) return [n, `A piece of text starts with ${open} but never ends. Add the closing ${open}.`];
      const startDepth = depth;
      for (const c of text) {
        if ('([{'.includes(c)) { if (!depth++) openAt = n; }
        else if (')]}'.includes(c) && --depth < 0) return [n, `There is one closing ${c} too many on this line.`];
      }
      if (startDepth) continue;
      if (/^print\s+[^(\s=]/.test(t)) return [n, 'print needs round brackets: print("hello").'];
      if (/^else\s*if\b/.test(t)) return [n, 'Python spells "else if" as one word: elif.'];
      if (/^else\b\s*[^:\s]/.test(t)) return [n, 'else never has a condition. Use elif if you want to check something here.'];
      if (/^(if|elif|while)\b/.test(t) && !depth && /[^=!<>:]=(?!=)/.test(t)) return [n, 'One = stores a value. To compare two values, use ==.'];
      if (/^(if|elif|else|for|while|def|class|try|except|finally)\b/.test(t) && !depth) {
        if (!t.includes(':')) return [n, 'This line needs a colon : at the end.'];
        if (t.endsWith(':')) {
          let j = i + 1; while (j < L.length && !strip(L[j]).text.trim()) j++;
          if (j >= L.length || indent(L[j]) <= indent(L[i])) return [j < L.length ? j + 1 : n, `Line ${n} ends with a colon, so the line after it must be pushed in by 4 spaces.`];
        }
      } else {
        let j = i + 1; while (j < L.length && !strip(L[j]).text.trim()) j++;
        if (!depth && j < L.length && j < line && indent(L[j]) > indent(L[i])) return [j + 1, 'This line is pushed in, but nothing above it asks for that. Remove the extra spaces.'];
      }
    }
    if (depth > 0) return [openAt, 'A bracket opens on this line and never closes.'];
    return [line, 'Python could not read this line. Compare it with a line that works: brackets, quotes, colons, spelling.'];
  }
  function near(name, known) {
    const d = (a, b) => { const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= b.length; j++) m[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1].toLowerCase() !== b[j - 1].toLowerCase() ? 1 : a[i - 1] !== b[j - 1] ? .5 : 0)); return m[a.length][b.length]; };
    return known.map(k => [d(name, k), k]).filter(x => x[0] <= 2 && x[0] < name.length).sort((a, b) => a[0] - b[0])[0]?.[1];
  }
  function describe(e, src) {
    if (!(e instanceof Sk.builtin.BaseException) || e instanceof Sk.builtin.ExternalError)
      return { line: 0, type: 'Not supported', msg: '', hint: 'This practice editor does not support something in this program. Try it in Python on your computer.' };
    const type = Sk.abstr.typeName(e), msg = String(Sk.ffi.remapToJs(e.args)?.[0] ?? '');
    let line = [...(e.traceback || [])].find(t => t.filename === FILE)?.lineno || 0, hint = '';
    if (type === 'SyntaxError' || type === 'IndentationError' || type === 'TokenError') {
      [line, hint] = syntaxHint(src, line || src.split('\n').length);
      return { line, type: 'SyntaxError', msg: '', hint };
    }
    if (type === 'NameError') {
      const n = msg.match(/'(.+?)'/)?.[1] || '', g = near(n, [...Object.keys(vars(Sk.globals)), 'print', 'input', 'range', 'int', 'str', 'float', 'len', 'True', 'False', 'paint']);
      hint = g ? `Did you mean ${g}?` : `Python has not met ${n || 'this name'} yet. Create it above this line, or put quotes around it if it is text.`;
    } else if (type === 'TypeError' && /str/.test(msg) && /int|float/.test(msg)) hint = 'This line mixes text and a number. Use int(...) to turn text into a number, or str(...) for the other way.';
    else if (type === 'ValueError' && /int\(\)|float/.test(msg)) hint = 'That text does not look like a number, so it can\'t be turned into one.';
    else if (type === 'ZeroDivisionError') hint = 'Something was divided by zero.';
    else if (type === 'IndexError' && /list/.test(msg)) hint = 'The list has no item at that position. Positions start at 0.';
    else if (type === 'TimeLimitError') return { line: 0, type: 'Still running', msg: '', hint: 'The program did not finish. Is there a loop that never ends?' };
    return { line, type, msg, hint };
  }

  // ---------- Reading the shape of the code ----------
  function shape(src) {
    const L = src.split('\n'), B = {}, ind = s => s.match(/^\s*/)[0].length, blank = s => !strip(s).text.trim() && !strip(s).open;
    L.forEach((s, i) => {
      const m = strip(s).text.match(/^\s*(if|elif|else|for|while|def)\b/);
      if (!m) return;
      let end = i + 1;
      for (let j = i + 1; j < L.length; j++) { if (blank(L[j])) continue; if (ind(L[j]) <= ind(s)) break; end = j + 1; }
      const code = s.slice(0, strip(s).text.length).trim(), colon = strip(code).text.lastIndexOf(':');
      B[i + 1] = { line: i + 1, kw: m[1], end, ind: ind(s), cond: code.slice(m[1].length, colon < 0 ? undefined : colon).trim() };
    });
    const chains = [];
    for (const b of Object.values(B)) if (b.kw === 'if') {
      const c = [b]; let last = b;
      for (;;) {
        let j = last.end; while (j < L.length && blank(L[j])) j++;
        const n = B[j + 1];
        if (!n || n.ind !== b.ind || !/^(elif|else)$/.test(n.kw)) break;
        c.push(n); last = n; if (n.kw === 'else') break;
      }
      chains.push({ from: b.line, to: last.end, parts: c });
    }
    return { L, B, chains };
  }
  function fill(cond, fr) { // put the current values into a condition
    const all = Object.assign({}, ...fr.map(f => f.vars)), mask = strip(cond).text;
    let r = '', i = 0;
    for (const m of mask.matchAll(/[A-Za-z_]\w*/g)) {
      if (/^_+$/.test(m[0]) || !all[m[0]] || mask[m.index - 1] === '.') continue;
      r += cond.slice(i, m.index) + all[m[0]].r; i = m.index + m[0].length;
    }
    return r + cond.slice(i);
  }

  // ---------- Raw events -> steps a person can follow ----------
  function steps(res) {
    const { events: E } = res, S = shape(res.src), { B, L } = S, list = [];
    const last = E[E.length - 1];
    if (!last) return { steps: [], shape: S };
    const end = { k: 'end', line: Infinity, depth: 1, frames: [{ name: '', vars: res.globals }], out: res.out.length, cmds: res.cmds.length };
    const add = (line, st, extra) => list.push({ line, frames: st.frames, depth: st.depth, out: st.out, cmds: st.cmds, ...extra });
    // A "next round" event already holds the loop variable's new value. The line before it must not show that early.
    const settle = (n, e) => {
      const h = n.k === 'd' && n.depth === e.depth && B[n.line];
      if (!h || h.kw !== 'for' || (e.line === n.line && e.k === 's')) return n;
      const names = strip(h.cond).text.split(/\bin\b/)[0].match(/\w+/g) || [];
      return { ...n, frames: n.frames.map((f, d) => { const v = { ...f.vars }; for (const k of names) { const o = e.frames[d]?.vars[k]; if (o) v[k] = o; } return { ...f, vars: v }; }) };
    };
    E.forEach((e, i) => {
      const n = settle(E[i + 1] || end, e), b = B[e.line], loop = b && /for|while/.test(b.kw), final = !E[i + 1];
      if (e.k === 'd') add(e.line, e, { kind: b?.kw, yes: true, cond: b && fill(b.cond, e.frames) });
      else if (loop && n.k === 'd' && n.line === e.line) return;
      else if (final && res.status !== 'done') { add(e.line, res.status === 'wait' ? { ...end, frames: e.frames, depth: e.depth } : { ...end, depth: e.depth, frames: e.depth > 1 ? e.frames : end.frames }, { kind: res.status }); return; }
      else if (b && /if|while/.test(b.kw)) {
        let j = i + 1; while (E[j] && E[j].depth > e.depth) j++;
        const t = E[j];
        add(e.line, { ...n, frames: e.frames, depth: e.depth }, { kind: b.kw, cond: fill(b.cond, e.frames), yes: !!t && t.depth === e.depth && t.line > e.line && t.line <= b.end });
      } else add(e.line, n, { kind: loop ? 'for' : 'line', yes: !loop });
      if (n.depth !== e.depth || (final && res.status !== 'done')) return;
      let broke = /^\s*break\b/.test(L[e.line - 1]);
      const around = Object.values(B).filter(x => /for|while/.test(x.kw) && e.line >= x.line && e.line <= x.end).sort((a, c) => c.line - a.line);
      for (const x of around) {
        if (x.line === e.line && e.k === 's') continue;
        if ((n.line > x.line && n.line <= x.end) || (n.k === 'd' && n.line === x.line)) break;
        if (broke) { broke = false; continue; }
        add(x.line, n, { kind: x.kw, yes: false, exit: true, cond: fill(x.cond, n.frames) });
      }
    });
    // what changed at each step, and each variable's history
    const hist = {};
    list.forEach((s, i) => {
      const prev = list[i - 1]; s.changed = {};
      s.frames.forEach((f, d) => {
        for (const k in f.vars) {
          const old = prev?.frames[d]?.vars[k]?.r, now = f.vars[k].r;
          if (old !== now) { s.changed[d + k] = old ?? null; (hist[d + k] ??= []).push([i, now]); }
        }
      });
      s.say = narrate(s, prev, res, L);
    });
    return { steps: list, shape: S, hist };
  }
  function narrate(s, prev, res, L) {
    const src = (L[s.line - 1] || '').trim();
    if (s.kind === 'wait') return 'Waiting for you to type an answer.';
    if (s.kind === 'error') return `${res.error.type} on line ${res.error.line || s.line}.`;
    if (s.kind === 'limit') return 'Stopped here: the program was still going.';
    if (s.kind === 'stopped') return 'You stopped the program here.';
    if (s.kind === 'while' && s.cond === 'True') return 'while True always goes around again. Only break can stop it.';
    if (s.kind === 'while') return s.yes ? `${s.cond} is True, so go around again.` : `${s.cond} is False, so the loop ends.`;
    if (s.kind === 'for') {
      if (!s.yes) return 'No more values, so the loop ends.';
      const v = src.match(/^for\s+(\w+)/)?.[1], x = s.frames[s.frames.length - 1].vars[v];
      return x ? `Next round: ${v} is now ${x.r}.` : 'Next round of the loop.';
    }
    if (s.kind === 'if' || s.kind === 'elif') return s.yes ? `${s.cond} is True, so go inside.` : `${s.cond} is False, so skip that block.`;
    const parts = Object.entries(s.changed).map(([k, old]) => {
      const d = +k[0], n = k.slice(1);
      return old === null ? `${n} is created and holds ${s.frames[d].vars[n].r}.` : `${n} was ${old}. Now it is ${s.frames[d].vars[n].r}.`;
    });
    if (parts.length) return parts.slice(0, 2).join(' ');
    const c = res.cmds[s.cmds - 1];
    if (s.cmds > (prev?.cmds || 0) && c) return `Paints column ${c[0]}, row ${c[1]} ${c[2]}.`;
    const text = res.out.slice(prev?.out || 0, s.out).trimEnd();
    if (text) return `Prints: ${text.split('\n').pop().slice(0, 80)}`;
    if (/^(from|import)\b/.test(src)) return 'Brings in extra tools for this program.';
    if (/^def\b/.test(src)) return 'Remembers this function for later.';
    if (/^break\b/.test(src)) return 'Leaves the loop right away.';
    return 'Runs this line.';
  }
  return { run, steps, stop() { stopFlag = true; }, COLS, ROWS };
})();
