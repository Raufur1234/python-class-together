// One shared class. Everyone with the class link is in the same page: same step, same code, same runs, same answers.
// Browser to browser (PeerJS), text merging by Yjs. No server of our own and no login.
window.LIVE = (() => {
  const { Y, CodemirrorBinding, Awareness, encodeAwarenessUpdate, applyAwarenessUpdate, removeAwarenessStates } = YLive;
  const OPTS = window.PEER_OPTS || {}, AZ = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', tidy = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const code = tidy(new URLSearchParams(location.search).get('class')), on = code.length === 6, hosting = on && get('class1-host-' + code) === '1';
  const page = q => location.pathname + q, ID = 'pyclass1-' + code.toLowerCase();
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  let box, doc, ui, aw, peer, conns = new Set(), bound = null, under = null, state = 'joining', timer = 0, keep = 0, quiet = false, loaded = false, note = '';
  const key = 'class1-live-' + code;

  // ---------- Shared state ----------
  const GROUPS = ['picks', 'ran', 'quiz', 'puz', 'solved', 'cards', 'ex', 'asks'], ONE = ['os', 'hello', 'draft'];
  const flat = () => { const o = {}; for (const g of GROUPS) for (const k in S[g] || {}) o[g + '.' + k] = S[g][k]; for (const k of ONE) if (S[k] != null) o[k] = S[k]; for (const k in hints) o['hints.' + k] = hints[k]; for (const k in results) o['results.' + k] = results[k]; return o; };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), ready = () => on && ui?.get('init');
  function push() {
    if (!ready() || quiet || !loaded) return; // before this page has read the class's work, saving would erase it
    const now = flat();
    doc.transact(() => { for (const k in now) if (!same(ui.get(k), now[k])) ui.set(k, now[k]); for (const k of [...ui.keys()]) if (/\./.test(k) && !(k in now)) ui.delete(k); });
  }
  function pull() { // replace what this browser holds with what the class holds
    for (const g of GROUPS) S[g] = {}; for (const k in hints) delete hints[k]; for (const k in results) delete results[k];
    ui.forEach((v, k) => { const i = k.indexOf('.'); if (i > 0) { const g = k.slice(0, i), n = k.slice(i + 1), t = g === 'hints' ? hints : g === 'results' ? results : GROUPS.includes(g) ? S[g] : null; if (t && STEPS.some(s => s.id === n.replace(/~.*/, '')) || t && g === 'quiz') t[n] = v; } else if (ONE.includes(k)) S[k] = v; });
  }
  function remote(keys) {
    quiet = true; pull(); store(); quiet = false;
    if (keys.includes('step') || keys.includes('init')) follow();
    if (view === 'bench') lesson(); else if (view === 'read') readRefresh(keys); else if (view === 'cover') setupCover();
    bar();
  }
  const follow = () => { const s = ui.get('step'); if (s != null && s !== location.hash.slice(1) && (s === '' || STEPS.some(x => x.id === s))) go(s); };
  function moved() { if (!ready()) return; const h = location.hash.slice(1); if (ui.get('step') !== h) ui.set('step', h); who(); }

  // ---------- Shared editor ----------
  function bind(id) {
    bound?.destroy(); under?.destroy(); bound = under = null; cm.state.keyMaps.length = 0;
    if (!on) return false;
    if (!ready()) { cm.setValue('# Joining the class…'); cm.setOption('readOnly', true); return true; }
    cm.setOption('readOnly', false); const t = doc.getText('code:' + id); under = new Y.UndoManager(t); bound = new CodemirrorBinding(t, cm, aw, { yUndoManager: under }); return true;
  }

  // ---------- Shared actions: the host puts them in one order, so every browser plays the same thing ----------
  const send = (m, not) => { for (const c of conns) if (c !== not && c.open) c.send(m); };
  function act(type, data) {
    if (!on) return ACTS[type](data);
    if (type === 'tick') return send({ act: 'at', data });
    if (type === 'at') { ACTS.at(data); return send({ act: type, data }); } // moving the timeline feels instant for whoever drags
    if (hosting || !conns.size) { ACTS[type](data); send({ act: type, data }); } else send({ act: type, data });
  }
  function heard(m, c) {
    if (!m || typeof m !== 'object') return;
    if (m.sv) c.send({ y: Y.encodeStateAsUpdate(doc, new Uint8Array(m.sv)), full: true });
    if (m.y) { const had = ready(); Y.applyUpdate(doc, new Uint8Array(m.y), c); if (m.full) { c.synced = true; if (hosting) { if (!had) return; ACTS.sync(); send({ act: 'sync' }); } else if (!had || !bound) route(); state = 'on'; draw(); } }
    if (m.aw) applyAwarenessUpdate(aw, new Uint8Array(m.aw), c);
    if (typeof m.act === 'string' && Object.hasOwn(ACTS, m.act)) {
      if (m.act === 'at') { ACTS.at(m.data); if (hosting) send(m, c); } else { ACTS[m.act](m.data); if (hosting) send(m); }
    }
  }
  function wire(c) {
    c.on('open', () => { conns.add(c); c.send({ sv: Y.encodeStateVector(doc) }); c.send({ aw: encodeAwarenessUpdate(aw, [doc.clientID]) }); state = hosting ? 'on' : state; draw(); });
    c.on('data', m => heard(m, c));
    c.on('close', () => { conns.delete(c); const gone = [...aw.getStates().keys()].filter(k => k !== doc.clientID); if (!conns.size) removeAwarenessStates(aw, gone, 'left'); if (hosting) { state = conns.size ? 'on' : 'alone'; draw(); } else redo(); });
  }
  const redo = () => { state = 'joining'; draw(); clearTimeout(timer); timer = setTimeout(connect, 3000); };
  function connect() {
    clearTimeout(timer); peer?.destroy(); conns.clear(); const me = peer = hosting ? new Peer(ID, OPTS) : new Peer(OPTS);
    if (hosting) {
      peer.on('open', () => { state = conns.size ? 'on' : 'alone'; draw(); }); peer.on('connection', wire);
      peer.on('disconnected', () => setTimeout(() => { if (peer === me && !me.destroyed && me.disconnected) me.reconnect(); }, 2000));
      peer.on('error', e => { if (peer !== me || conns.size) return; state = e.type === 'unavailable-id' ? 'busy' : 'joining'; draw(); clearTimeout(timer); timer = setTimeout(connect, 4000); });
    } else {
      peer.on('open', () => { const c = me.connect(ID, { reliable: true }); wire(c); timer = setTimeout(() => { if (peer === me && !c.open) { note = 'Still looking. Is the person who started the class on the page?'; redo(); } }, 12000); });
      peer.on('error', () => { if (peer === me && !conns.size) redo(); });
    }
  }

  // ---------- Starting, joining, leaving ----------
  const solo = () => { const o = JSON.parse(JSON.stringify(S)); return o; };
  const LAST = 'class1-last', put1 = (k, v) => { put(k, v); return get(k) === v; };
  const keepName = c => { let o = {}; try { o = JSON.parse(get('class1-live-' + c + '-s') || '{}'); } catch {} put('class1-live-' + c + '-s', JSON.stringify({ ...o, name: S.name || o.name || '', size: S.size })); };
  // The only way into the lessons: carry on with the class this browser was in, or make a new one. False means "already in a class".
  function open(step) {
    if (on) return false;
    let c = tidy(get(LAST));
    if (c.length === 6) keepName(c);
    else {
      c = [...crypto.getRandomValues(new Uint8Array(6))].map(n => AZ[n % AZ.length]).join('');
      if (!put1('class1-live-' + c + '-s', JSON.stringify(solo())) || !put1('class1-host-' + c, '1')) return false; // storage is blocked: work alone on this page
      put(KEY, JSON.stringify({ name: S.name, size: S.size, os: S.os })); // earlier work moved into this class, so the next one starts clean
    }
    location.replace(page('?class=' + c) + '#' + step); return true;
  }
  function leave() { put(LAST, ''); put('class1-left', code); location.href = page(''); }
  const enter = c => { keepName(c); location.href = page('?class=' + c); };
  const store = () => save();
  function who() { if (aw) aw.setLocalStateField('user', { name: S.name || (hosting ? 'Teacher' : 'Student'), color: hosting ? '#ff8a70' : '#8fe3ff' }); }
  function draw() {
    if (!box) return; if (document.activeElement?.id === 'room') return;
    if (!on) { const left = tidy(get('class1-left')); if (tidy(get(LAST)).length === 6) document.querySelector('#hello .go').textContent = 'Continue class 1'; box.innerHTML = `<form id="lvJoin"><label for="room">Joining someone? Type their class code or link</label><input id="room" autocomplete="off"><button>Join</button></form><span id="lvNote">${left ? `You left class ${left}. Type that code to go back.` : ''}</span>`; return; }
    const names = [...aw.getStates()].filter(([k]) => k !== doc.clientID).map(([, v]) => v.user?.name).filter(Boolean).map(n => esc(String(n).slice(0, 30)));
    const say = state === 'on' ? `Together with ${names.join(', ') || '…'}. You share this page and its code.` : state === 'alone' ? 'Send the link. The other person joins as soon as they open it.' : state === 'busy' ? 'This class is open in another window here. Close one of them.' : note || 'Connecting…';
    box.innerHTML = `<span>Class <b class="code">${code}</b></span><span class="grow ${state === 'on' ? 'good' : ''}">${say}</span><button id="lvLink">Copy class link</button><button id="lvLeave">Leave</button>`;
  }
  function boot() { // before the page draws: choose the right saved work
    if (!on) return; KEY = key + '-s'; doc = new Y.Doc(); ui = doc.getMap('ui'); aw = new Awareness(doc);
    const old = get(key); if (old) try { Y.applyUpdate(doc, un(old)); } catch {}
  }
  function start() {
    box = document.createElement('div'); box.className = 'live-bar'; document.querySelector('.top').after(box);
    box.addEventListener('submit', e => { e.preventDefault(); const c = tidy($('room').value.replace(/^.*class=/i, '')); if (c.length === 6) enter(c); else $('lvNote').textContent = 'The code has 6 letters and numbers.'; });
    box.addEventListener('click', e => { const id = e.target.closest('button')?.id; if (id === 'lvLink') copy(location.origin + page('?class=' + code), e.target); else if (id === 'lvLeave') leave(); });
    if (!on) return draw();
    put(LAST, code); put('class1-left', '');
    const want = location.hash.slice(1), saved = ui.get('step'); if (hosting && ready() && want && want !== STEPS[0].id || hosting && ready() && want && !saved) ui.set('step', want);
    if (hosting && !ready()) doc.transact(() => { for (const s of STEPS) if (s.code != null) doc.getText('code:' + s.id).insert(0, S.codes[s.id] ?? s.code); ui.set('init', 1); ui.set('step', location.hash.slice(1)); const f = flat(); for (const k in f) ui.set(k, f[k]); });
    else if (ready()) { quiet = true; pull(); quiet = false; if (location.hash.slice(1) !== ui.get('step') && ui.get('step') != null) history.replaceState(null, '', '#' + ui.get('step')); }
    loaded = true;
    doc.on('update', (u, from) => { send({ y: u }, from); clearTimeout(keep); keep = setTimeout(() => put(key, b64(Y.encodeStateAsUpdate(doc))), 400); });
    ui.observe((e, tx) => { if (!tx.local) remote([...e.keysChanged]); });
    aw.on('update', ({ added, updated, removed }, from) => { send({ aw: encodeAwarenessUpdate(aw, [...added, ...updated, ...removed]) }, from); if (added.length || removed.length || updated.length) draw(); });
    addEventListener('pagehide', () => { put(key, b64(Y.encodeStateAsUpdate(doc))); peer?.destroy(); });
    who(); connect(); draw();
  }
  return { on, boot, start, open, moved, push, act, bind, who: () => { who(); draw(); } };
})();
