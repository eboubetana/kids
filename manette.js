/* Xbox controller, TV remote and keyboard arrows, for all the games (made for Amazon Silk on Fire TV).
   Load it BEFORE pause.js. In menus a ring moves from button to button; the parents' lock screen works too.

   Manette.start({screen, first, only, play, press, stick, keys, act, nav, back, menu, other, wake})   everything is optional
     screen()        a text that changes when the screen changes: the ring then goes to the main button
     first()         selectors of the main button, best first          only()   selector: the ring can only go there
     play()          true while the game itself uses the controller; then press(name, down) and stick(x, y, dt) are called
     keys            true: arrows and OK of a remote are also given to press/stick while playing
     hold()          true while nothing can be chosen (a transition): no ring
     act(el)         A on a button; return true if the game did it     nav(dir, el)  same for a direction
     back() menu()   B and the ☰ button                                other(name)   X, Y, LB, RB… in menus
     wake()          first use of the controller or the remote
   Names: a b x y lb rb lt rt select start up down left right */
window.Manette = (() => {
  const NAMES = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'select', 'start', 'ls', 'rs', 'up', 'down', 'left', 'right'], DIRS = ['up', 'down', 'left', 'right'], ARROW = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }, born = performance.now();
  const TV = /Silk|\bAFT|Web0S|webOS|SMART-TV|SmartTV|Tizen|BRAVIA|CrKey|Android TV|GoogleTV/i.test(navigator.userAgent), COLOR = { 403: 'b', 404: 'a', 405: 'y', 406: 'x' };                  // the coloured keys of a TV remote are the colours of the Xbox buttons
  let o = {}, started = false, active = false, pad = false, cur = null, at = null, seenKey = null, ring = null, last = 0, busyAt = -1e9, told = false, guard = false, backAt = -1e9, was = {}, first = true, frameNo = 0, wasPlaying = false, calm = -1e9; const next = {}, held = {}, dead = {}, still = () => performance.now() - calm < 300;
  const locked = () => !!window.Pause?.locked, playing = () => !locked() && !!o.play?.(), holding = () => !locked() && !!o.hold?.();

  /* ---------- reading the controllers ---------- */
  function read() {
    const s = { h: 0, v: 0, n: 0, any: false }; let list = []; try { list = navigator.getGamepads?.() || [] } catch {}
    for (const g of list) {
      if (!g || !g.connected) continue; s.n++; const ax = i => { const v = g.axes[i]; return v === undefined || Math.abs(v) < .3 || Math.abs(v) > 1.01 ? 0 : v };
      g.buttons.forEach((b, i) => { if (NAMES[i] && (b.pressed || b.value > .5)) s[NAMES[i]] = true }); let x = ax(0), y = ax(1);
      if (g.mapping !== 'standard') {                                                  // unknown model: the arrows can be axes
        if (g.axes.length > 9 && Math.abs(g.axes[9]) <= 1.01) { const a = Math.round((g.axes[9] + 1) * 3.5); if (a === 7 || a === 0 || a === 1) y = -1; if (a >= 1 && a <= 3) x = 1; if (a >= 3 && a <= 5) y = 1; if (a >= 5 && a <= 7) x = -1 }
        else if (g.axes.length > 7) { x ||= ax(6); y ||= ax(7) }
      }
      if (Math.abs(x) > Math.abs(s.h)) s.h = x; if (Math.abs(y) > Math.abs(s.v)) s.v = y;
    }
    if (s.left) s.h = -1; if (s.right) s.h = 1; if (s.up) s.v = -1; if (s.down) s.v = 1; const on = (n, v, w) => { if (v > (was[n] ? .4 : .55) && v >= w * .8) s[n] = true }; on('left', -s.h, Math.abs(s.v)); on('right', s.h, Math.abs(s.v)); on('up', -s.v, Math.abs(s.h)); on('down', s.v, Math.abs(s.h));
    s.any = NAMES.some(n => s[n]) || !!s.h || !!s.v; return s;
  }
  const busy = () => { const s = read(); if (s.any) busyAt = performance.now(); return performance.now() - busyAt < 250 };
  /* Some TV browsers also move a mouse cursor or send keys for the same button: the controller already did the job, so that echo is dropped. */
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'pointermove', 'mousemove']) addEventListener(t, e => {
    if (!e.isTrusted) return; if (busy()) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault() } else if (t === 'pointerdown') { rest(); if (TV) hold() }
  }, true);

  /* ---------- the ring ---------- */
  const rect = e => e.getBoundingClientRect(), mid = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  const scroller = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p } return null };
  const under = (x, y, e) => { const h = document.elementFromPoint(x, y); return !!h && (e.contains(h) || h.contains(e) && h !== document.body && h !== document.documentElement && h.tagName !== 'MAIN' && h.tagName !== 'SECTION') };
  function ok(e) {
    if (!e || !e.isConnected || e.disabled || e.closest('[inert],[hidden]')) return false; const only = !locked() && o.only?.(); if (only && !e.matches(only)) return false; const r = rect(e); if (r.width < 4 || r.height < 4 || getComputedStyle(e).visibility === 'hidden') return false;
    const m = mid(r); if (under(m.x, m.y, e) || under(m.x, r.top + r.height * .25, e)) return true; const s = scroller(e); if (!s) return false; const q = rect(s), out = m.x < q.left || m.x > q.right || m.y < q.top + 4 || m.y > q.bottom - 4 || m.x < 0 || m.x > innerWidth || m.y > innerHeight; if (!out) return false; const c = mid(q), h = document.elementFromPoint(c.x, c.y); return !!h && s.contains(h);
  }
  const all = () => [...(locked() ? document.getElementById('pz') : document).querySelectorAll('button,a[href]')].filter(ok);
  function focus(e, quiet) { if (typeof e === 'string') e = document.querySelector(e); if (!ok(e)) return false; cur = e; at = mid(rect(e)); try { e.focus({ preventScroll: true }) } catch {} if (scroller(e)) e.scrollIntoView({ block: 'center', inline: 'center', behavior: quiet ? 'auto' : 'smooth' }); return true }
  function settle() {
    if (holding()) { cur = null; seenKey = null; return }                                                                   // keeps the ring on something useful
    const key = locked() ? 'pz' : '' + (o.screen?.() ?? ''); let moved = false; if (key !== seenKey) { seenKey = key; cur = null; moved = true } if (cur && ok(cur)) return; const l = all(); if (!l.length) { cur = null; if (moved) seenKey = key + '…'; return }
    if (moved || !at) { for (const s of locked() ? ['[data-k="5"]'] : o.first?.() || []) { const e = typeof s === 'string' ? l.find(e => e.matches(s)) : ok(s) && s; if (e) return void focus(e, true) } }
    if (!at) return void focus(l[0], true); focus(l.reduce((b, e) => { const m = mid(rect(e)), d = Math.hypot(m.x - at.x, m.y - at.y); return d < b[1] ? [e, d] : b }, [l[0], 1e9])[0], true);
  }
  function go(dir) {
    settle(); if (!cur) return; if (!locked() && o.nav?.(dir, cur)) return; const a = rect(cur), h = dir === 'left' || dir === 'right', s = dir === 'left' || dir === 'up' ? -1 : 1; let best = null, cost = 1e9;
    for (const e of all()) {
      if (e === cur) continue; const b = rect(e), m = mid(a), n = mid(b), along = (h ? n.x - m.x : n.y - m.y) * s; if (along < 6) continue; const gap = Math.max(0, h ? (s > 0 ? b.left - a.right : a.left - b.right) : (s > 0 ? b.top - a.bottom : a.top - b.bottom)), side = Math.max(0, h ? Math.max(b.top - a.bottom, a.top - b.bottom) : Math.max(b.left - a.right, a.left - b.right)), off = Math.abs(h ? n.y - m.y : n.x - m.x);
      if (side > gap * 1.6 + along + 40) continue; const c = gap + side * 2.4 + off * .45 + along * .15; if (c < cost) { cost = c; best = e }
    }
    if (best) return void focus(best); const box = [...document.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(e).overflowY) && rect(e).height > 80 && !e.closest('[hidden]')).pop(); if (box && !h) box.scrollBy({ top: s * box.clientHeight * .6, behavior: 'smooth' });
  }
  function act() { settle(); if (!cur) return; const e = cur; ring?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(.93)' }, { transform: 'scale(1)' }], 160); if (!locked() && o.act?.(e)) return; e.click() }
  function back() { backAt = performance.now(); if (locked()) return void document.querySelector('#pz [data-k="x"]')?.click(); return o.back?.() }

  /* ---------- buttons ---------- */
  function emit(n, down) {
    const asleep = !active; if (down) wake(); if (down && n === 'b') backAt = performance.now(); if (playing()) return void o.press?.(n, down); if (holding() || down && still()) return; if (!down) { if (!locked()) o.press?.(n, false); return }
    if (DIRS.includes(n)) { next[n] = performance.now() + 380; asleep ? settle() : go(n) } else if (n === 'a') act(); else if (n === 'b') { if (back() === false) document.querySelector('a.home')?.click() } else if (locked()) return; else if (n === 'start' || n === 'select') o.menu?.(); else o.other?.(n);
  }
  function wake() {
    if (!ring) { ring = document.createElement('div'); ring.id = 'mf'; const s = document.createElement('style'); s.textContent = '.mf-on :focus-visible{outline-color:transparent!important}#mf{position:fixed;z-index:120;pointer-events:none;border:5px solid #fff;box-shadow:0 0 0 5px #2b1240,0 0 26px 8px #ffffffb0;transition:left .09s,top .09s,width .09s,height .09s;left:0;top:0}#mf[hidden]{display:none}#mfh{position:fixed;z-index:119;left:50%;top:70px;translate:-50% 0;display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;width:max-content;max-width:96vw;padding:7px 18px;border-radius:26px;background:#2b1240e8;color:#fff;font-size:17px;line-height:1.3;pointer-events:none;transition:opacity .4s}.mb{display:inline-grid;place-items:center;min-width:1.45em;height:1.45em;padding:0 .3em;border-radius:1em;font:800 .86em/1 system-ui,sans-serif;color:#fff;background:#3b2a5f;border:2px solid #0004;vertical-align:-.25em}.mb.A{background:#1f9d3a}.mb.B{background:#d8322b}.mb.X{background:#1f74d8}.mb.Y{background:#e0a100}'; document.head.append(s); document.body.append(ring) }
    if (!active) { active = true; document.documentElement.classList.add('mf-on'); seenKey = null; o.wake?.() } if (!told) { told = true; help() }
    hold();
  }
  function hold() { if (!guard && started && document.querySelector('a.home')) { guard = true; try { history.pushState({ mf: 1 }, '') } catch { guard = false } } }              // the TV's back key then closes a panel instead of the game
  function rest() { if (!active) return; active = false; pad = false; document.documentElement.classList.remove('mf-on'); if (ring) ring.hidden = true }
  const glyph = n => pad || n !== 'A' ? `<b class="mb ${n}">${n}</b>` : '<b class="mb A">OK</b>';
  function help() {
    const d = document.createElement('div'); d.id = 'mfh'; const mute = navigator.userActivation && !navigator.userActivation.hasBeenActive; d.innerHTML = `<span>${glyph('A')} choisir</span>${pad ? `<span>${glyph('B')} retour</span>` : ''}${pad && o.help ? o.help : ''}${mute ? '<span>Pas de son ? Appuie une fois sur le rond de la télécommande.</span>' : ''}`; document.body.append(d); setTimeout(() => d.style.opacity = 0, mute ? 7000 : 4500); setTimeout(() => d.remove(), 7600);
  }
  addEventListener('popstate', () => { if (!guard) return; guard = false; const mine = performance.now() - backAt < 700; if (!mine && back() === false) return void history.back(); setTimeout(() => { try { history.pushState({ mf: 1 }, ''); guard = true } catch {} }, 0) });

  /* ---------- remote and keyboard ---------- */
  addEventListener('keydown', e => {
    if (!started) return; const co = COLOR[e.keyCode]; if (co) { e.preventDefault(); if (!e.repeat) emit(co, true); return } const d = ARROW[e.key], enter = e.key === 'Enter' || e.key === 'Select' || e.keyCode === 23, bk = e.key === 'GoBack' || e.key === 'BrowserBack' || e.keyCode === 4 || e.keyCode === 461 || e.keyCode === 10009; if (!d && !enter && !bk && e.key !== 'Escape') return; if (busy()) { e.preventDefault(); e.stopImmediatePropagation(); return }
    if (playing() && !o.keys) return; if (e.key === 'Escape' && o.esc) return; e.preventDefault(); e.stopImmediatePropagation(); const n = d || (enter ? 'a' : 'b'); if (e.repeat && (n === 'a' || n === 'b')) return; const asleep = !active; wake(); if (d) { if (!held[d] || !playing()) { held[d] = true; if (playing()) o.press?.(d, true); else if (!dead[d] && !still()) asleep ? settle() : go(d) } } else emit(n, true);
  }, true);
  addEventListener('keyup', e => { if (started && COLOR[e.keyCode]) emit(COLOR[e.keyCode], false); const d = ARROW[e.key]; if (d) dead[d] = false; if (d && held[d]) { held[d] = false; if (o.keys && playing()) o.press?.(d, false) } }, true);
  addEventListener('blur', () => { for (const k in held) held[k] = false });

  function buttons(s) { if (s.any && !pad) { pad = true; if (active) o.wake?.() } const old = was; was = s; for (const n of NAMES) if (!!s[n] !== !!old[n]) emit(n, !!s[n]) }
  setInterval(() => { if (started && !first) buttons(read()) }, 15);                      // a slow TV draws few pictures per second: short presses must not be lost
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!started) return; const s = read();
    if (s.any) busyAt = performance.now(); if (first && s.n) { first = false; if (performance.now() - born < 700) was = s }                                  // a button still held from the page before
    buttons(s); const p = playing(); if (wasPlaying && !p) { calm = performance.now(); for (const d of DIRS) { next[d] = Infinity; dead[d] = held[d] } } wasPlaying = p;             // the stick is often still pushed when a step ends: the ring must not run away
    if (!p) for (const d of DIRS) if (s[d] && performance.now() > next[d]) { next[d] = performance.now() + 130; go(d) }
    if (p && o.stick) { let x = s.h, y = s.v; if (held.left) x = -1; if (held.right) x = 1; if (held.up) y = -1; if (held.down) y = 1; o.stick(x, y, dt) }
    if (!active || !ring) return; if (p || holding()) { if (p && document.activeElement !== document.body) document.activeElement?.blur?.(); ring.hidden = true; seenKey = null; return } if (frameNo++ % 5 === 0 || !cur) settle(); if (!cur || !cur.isConnected) { ring.hidden = true; return }
    const r = rect(cur), g = 7, q = parseFloat(getComputedStyle(cur).borderTopLeftRadius) || 14; ring.hidden = false; Object.assign(ring.style, { left: r.left - g + 'px', top: r.top - g + 'px', width: r.width + 2 * g + 'px', height: r.height + 2 * g + 'px', borderRadius: Math.min(q, r.height / 2) + g + 'px' }); at = mid(r);
  }
  requestAnimationFrame(frame);
  return { start(options) { o = options || {}; started = true }, focus, glyph, read, tv: TV, get active() { return active }, get pad() { return pad }, get guard() { return guard }, get cur() { return cur } };
})();
