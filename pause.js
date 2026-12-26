/* Play time shared by all the games: 1 hour, then the parents' password opens 1 more.
   Only time spent playing counts. What is left is saved (cookie + localStorage) for the whole site, so closing a game,
   reloading it or switching to another one doesn't restart it.
   The password is kept as a fingerprint, not in clear. This stops a child; it is not real security, since this code is public.

   Pause.start({text, playing, warn, sound, lock, unlock})
     text     sentence shown on the lock screen          playing()  false while the game is paused
     warn(t)  shows "Encore 5 minutes !"                 sound(k)   'key' | 'bad' | 'ok'
     lock() / unlock()  the game stops / may go on
   Every element with class "clock" shows the minutes left; it gets class "soon" for the last five.
   A link with class "home" (href="../") goes back to the street of games without piling up pages behind the tablet's back button. */
window.Pause = (() => {
  const PLAY = 60 * 60, KEY = 'r0lfmjul3gkl', TIME = 'jeux-temps', WAIT = 'jeux-attente';
  const src = document.currentScript?.src, dir = src ? new URL('.', src).pathname : location.pathname.replace(/[^/]+\/[^/]*$/, '') || '/';            // the folder that holds all the games
  const cookie = k => { try { const m = document.cookie.split('; ').find(c => c.startsWith(k + '=')); return m ? m.slice(k.length + 1) : null } catch { return null } };
  const local = k => { try { return localStorage.getItem(k) } catch { return null } };
  const read = k => [cookie(k), local(k)].filter(v => v !== null && v !== '' && !isNaN(v)).map(Number);
  const write = (k, v) => { try { document.cookie = k + '=' + v + '; max-age=34560000; path=' + dir + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '') } catch {} try { localStorage.setItem(k, v) } catch {} };
  const stored = () => { let v = read(TIME); if (!v.length) v = read('squishis-temps'); return v.length ? Math.min(PLAY, Math.max(0, Math.min(...v))) : PLAY };   // squishis-temps: name used before the games shared their time
  const print4 = t => { let a = 0x9e3779b9 | 0, b = 0x51ed270b | 0; for (let r = 0; r < 4000; r++) for (const ch of 'slime:' + t) { a = Math.imul(a ^ ch.charCodeAt(0), 0x9e3779b1); b = Math.imul(b ^ (a >>> 13), 0x85ebca6b); a ^= b >>> 16 } return (a >>> 0).toString(36) + (b >>> 0).toString(36) };

  let o = {}, left = PLAY, locked = false, code = '', misses = 0, waitTo = 0, tickAt = 0, box, $;
  const save = () => write(TIME, Math.max(0, Math.round(left)));
  function clock() {
    const m = Math.max(0, Math.ceil(left / 60)); for (const e of document.querySelectorAll('.clock')) {
      if (e.dataset.m === '' + m) continue; e.dataset.m = m; e.classList.toggle('soon', m <= 5); e.setAttribute('role', 'img'); e.setAttribute('aria-label', m + ' minutes de jeu restantes');
      e.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><circle cx="12" cy="12" r="9.500" fill="#fff"/><path d="M12 6.500V12l4 2.500"/></svg><span>' + m + ' min</span>';
    }
  }
  const others = on => { for (const e of document.body.children) if (e !== box) e.inert = on };
  function lock() { if (locked) return; left = 0; save(); locked = true; code = ''; $('.pz-pin').classList.remove('bad'); $('.pz-msg').textContent = ''; box.hidden = false; others(true); show(); clock(); o.lock?.() }
  function open(quiet) { locked = false; misses = 0; box.hidden = true; others(false); clock(); if (!quiet) o.sound?.('ok'); o.unlock?.() }
  function show() {
    const w = Math.ceil((waitTo - Date.now()) / 1000), msg = $('.pz-msg');[...$('.pz-dots').children].forEach((d, i) => d.classList.toggle('f', i < code.length)); for (const b of $('.pz-keys').children) b.disabled = w > 0;
    if (w > 0) msg.textContent = "Trop d'essais. Attends " + w + ' s.'; else if (/^Trop/.test(msg.textContent)) msg.textContent = '';
  }
  function digit(k) {
    if (!locked || waitTo > Date.now()) return; const pin = $('.pz-pin'); pin.classList.remove('bad'); $('.pz-msg').textContent = ''; if (k === 'x') code = code.slice(0, -1); else if (code.length < 4) code += k; o.sound?.('key'); show(); if (code.length < 4) return;
    const ok = print4(code) === KEY; code = ''; if (ok) { left = PLAY; save(); open(); return }
    misses++; o.sound?.('bad'); void pin.offsetWidth; pin.classList.add('bad'); $('.pz-msg').textContent = 'Mauvais mot de passe'; if (misses >= 5) { misses = 0; waitTo = Date.now() + 60000; write(WAIT, waitTo) } setTimeout(show, 350);
  }
  function sync() { left = stored(); waitTo = Math.max(0, ...read(WAIT)); if (left <= 0) lock(); else if (locked) open(true); clock() }      // another game was played or unlocked meanwhile

  function start(options) {
    o = options; const css = document.createElement('style'); css.textContent = `
.clock.soon{background:#ff9ed0;color:#4b2fb0}
#pz[hidden]{display:none}
#pz{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;gap:clamp(20px,6vw,80px);padding:16px;overflow:auto;background:#4b2fb0;color:#fff;font-size:clamp(19px,3.400vmin,28px);line-height:1.200;user-select:none;-webkit-user-select:none}
#pz .pz-t{max-width:420px;text-align:center}#pz .pz-t svg{display:block;margin:0 auto 12px;width:clamp(74px,20vmin,150px)}
#pz h2{margin:0;font-size:clamp(34px,7vmin,60px);line-height:1;font-weight:inherit;color:#fff;-webkit-text-stroke:0;text-wrap:balance}#pz p{margin:14px 0 0;color:#fff}
#pz .pz-pin{display:flex;flex-direction:column;align-items:center;gap:clamp(8px,2vmin,16px)}
#pz .pz-dots{display:flex;gap:14px}#pz .pz-dots i{width:26px;height:26px;border:4px solid #fff;border-radius:50%}#pz .pz-dots i.f{background:#ffd23f}
#pz .bad .pz-dots{animation:pz-no .4s}@keyframes pz-no{25%{transform:translateX(-12px)}50%{transform:translateX(12px)}75%{transform:translateX(-8px)}}
#pz .pz-msg{min-height:1.200em;font-size:clamp(18px,3vmin,24px)}
#pz .pz-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(7px,1.800vmin,14px)}
#pz button{width:clamp(58px,14vmin,92px);height:clamp(48px,12vmin,80px);padding:0;font:inherit;font-size:clamp(26px,6vmin,42px);color:#4b2fb0;background:#fffdf6;border:4px solid #2c1a78;border-radius:22px;cursor:pointer;touch-action:manipulation}
#pz button:active{background:#ffd23f}#pz button:disabled{opacity:.35}#pz .w{grid-column:span 2;width:auto;font-size:clamp(20px,3.600vmin,26px)}
@media(orientation:portrait){#pz{flex-direction:column}}
@media(prefers-reduced-motion:reduce){#pz .bad .pz-dots{animation:none}}`; document.head.append(css);
    box = document.createElement('div'); box.id = 'pz'; box.hidden = true; for (const [k, v] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-labelledby', 'pz-h']]) box.setAttribute(k, v);
    box.innerHTML = `<div class="pz-t"><svg viewBox="0 0 100 80" aria-hidden="true"><path d="M12 52C8 18 34 8 52 10s42 12 38 42c-1 16-12 20-40 20S13 68 12 52z" fill="#ff9ed0" stroke="#2c1a78" stroke-width="5"/><path d="M28 44q7 7 14 0M56 44q7 7 14 0M44 57q6 5 12 0" fill="none" stroke="#2c1a78" stroke-width="4.500" stroke-linecap="round"/><path d="M76 4h12L76 18h12" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h2 id="pz-h">C'est l'heure de la pause !</h2><p></p></div>
<div class="pz-pin"><div>Mot de passe des parents</div><div class="pz-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="pz-msg" role="status"></div><div class="pz-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button class="w" data-k="x">Effacer</button></div></div>`;
    $ = q => box.querySelector(q); $('p').textContent = (o.text ? o.text + ' ' : '') + 'Pour rejouer 1 heure, un parent doit entrer le mot de passe.'; document.body.append(box);
    $('.pz-keys').onclick = e => { const b = e.target.closest('button'); if (b) digit(b.dataset.k) };
    addEventListener('keydown', e => { if (!locked) return; e.stopImmediatePropagation(); if (/^\d$/.test(e.key)) { e.preventDefault(); if (!e.repeat) digit(e.key) } else if (e.key === 'Backspace') { e.preventDefault(); digit('x') } }, true);
    addEventListener('pagehide', () => { if (!locked) save() }); addEventListener('pageshow', e => { if (e.persisted) sync() });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!locked) save() } else { tickAt = performance.now(); sync() } });
    addEventListener('storage', e => { if (e.key === TIME || e.key === WAIT) sync() });
    for (const a of document.querySelectorAll('a.home')) a.addEventListener('click', e => { e.preventDefault(); if (document.referrer === a.href && history.length > 1) history.go(window.Manette?.guard ? -2 : -1); else location.replace(a.href) });
    tickAt = performance.now(); sync(); if (!locked) save();
    setInterval(() => {
      const now = performance.now(), dt = Math.min(2, (now - tickAt) / 1000); tickAt = now; if (locked) { show(); return } if (document.hidden || o.playing?.() === false) return;
      const was = left; left -= dt; for (const m of [5, 1]) if (was > m * 60 && left <= m * 60) o.warn?.('Encore ' + m + ' minute' + (m > 1 ? 's' : '') + ' !');
      if (left <= 0) lock(); else if (Math.floor(was / 5) !== Math.floor(left / 5)) save(); clock();
    }, 1000);
  }
  return { start, get locked() { return locked } };
})();
