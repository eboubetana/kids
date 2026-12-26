/* For older TV browsers (LG webOS 22 to 25 = Chromium 87 to 120): adds what they lack. Recent browsers skip everything here.
   Load it in <head>, right after <style>. Style sheets added later by a script are fixed too. */
(function () {
  var has = function (p, v) { return !!(window.CSS && CSS.supports && CSS.supports(p, v)) }, move = has('translate', '1px'), dvh = has('height', '1dvh'), recent = has('color', 'light-dark(red,red)');
  if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { configurable: true, writable: true, value: function (i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i] } });
  var X = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (X && !X.roundRect) {
    var rr = function (x, y, w, h, r) { r = Math.min(Math.max(0, +(Array.isArray(r) ? r[0] : r) || 0), Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath() }; X.roundRect = rr; if (window.Path2D && !Path2D.prototype.roundRect) Path2D.prototype.roundRect = rr;
  }
  if (move && dvh && recent) return;
  var list = function (v) { return v.trim().split(/\s+(?![^(]*\))/).join(',') };
  var one = function (o) { var t = ''; if (o.translate && o.translate !== 'none') t += 'translate(' + list(o.translate) + ') '; if (o.rotate && o.rotate !== 'none') t += 'rotate(' + o.rotate.trim() + ') '; if (o.scale && o.scale !== 'none') t += 'scale(' + list('' + o.scale) + ') '; return t.trim() };
  function fix(css) {
    if (!dvh) css = css.replace(/(\d)dvh\b/g, '$1vh');
    if (!recent) css = css.replace(/light-dark\(\s*((?:[^(),]|\([^()]*\))+),(?:[^()]|\([^()]*\))*\)/g, '$1');
    return css.replace(/\{([^{}]*)\}/g, function (all, body) {
      if (!move && /(^|;)\s*(translate|rotate|scale|transition(-property)?|will-change)\s*:/.test(body)) {
        var o = {}, found = false, old = ''; body = body.split(/;(?![^(]*\))/).filter(function (d) { var m = /^\s*(translate|rotate|scale)\s*:([\s\S]+)$/.exec(d); if (m) { o[m[1]] = m[2]; found = true; return false } m = /^\s*transform\s*:([\s\S]+)$/.exec(d); if (m) { old = m[1].trim(); return false } return true }).join(';').replace(/((?:transition|transition-property|will-change)\s*:)([^;]*)/g, function (a, p, v) { return p + v.replace(/(^|[\s,])(translate|rotate|scale)(?=[\s,]|$)/g, '$1transform') });
        if (found) old = (one(o) + ' ' + (old === 'none' ? '' : old)).trim() || 'none'; if (old) body += ';transform:' + old;
      }
      if (!recent && /paint-order\s*:/.test(body)) {                                    // outlined titles: the outline is made of shadows
        var m = /-webkit-text-stroke\s*:\s*([\d.]+)px\s+((?:[^;()]|\([^()]*\))+)/.exec(body); if (m) { var r = m[1] / 2, s = [], n = 20; for (var i = 0; i < n; i++) s.push((Math.cos(i / n * 6.2832) * r).toFixed(1) + 'px ' + (Math.sin(i / n * 6.2832) * r).toFixed(1) + 'px 0 ' + m[2]); body = body.replace(m[0], '-webkit-text-stroke:0') + ';text-shadow:' + s.join(',') }
      }
      return '{' + body + '}';
    });
  }
  var sheet = function (e) { if (e.tagName === 'STYLE' && !e.fixed) { e.fixed = true; var t = fix(e.textContent); if (t !== e.textContent) e.textContent = t } };
  var every = function () { [].forEach.call(document.querySelectorAll('style'), sheet) }; every(); document.addEventListener('DOMContentLoaded', every); new MutationObserver(function (l) { l.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) sheet(n) }) }) }).observe(document.head, { childList: true });
  if (!move) {
    ['translate', 'rotate', 'scale'].forEach(function (k) { Object.defineProperty(CSSStyleDeclaration.prototype, k, { configurable: true, get: function () { return this['_' + k] || '' }, set: function (v) { this['_' + k] = v; this.transform = one({ translate: this._translate, rotate: this._rotate, scale: this._scale }) } }) });
    var an = Element.prototype.animate; if (an) Element.prototype.animate = function (f, o) { if (Array.isArray(f)) f = f.map(function (q) { if (!('translate' in q || 'rotate' in q || 'scale' in q)) return q; var r = {}; for (var k in q) if (k !== 'translate' && k !== 'rotate' && k !== 'scale') r[k] = q[k]; r.transform = (one(q) + ' ' + (q.transform || '')).trim() || 'none'; return r }); return an.call(this, f, o) };
  }
})();
