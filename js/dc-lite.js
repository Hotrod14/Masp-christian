/* dc-lite: mini motor de plantillas para el prototipo MASP.
   Lee <x-dc> (plantilla con {{ valor }}, <sc-if>, <sc-for>) y el <script type="text/x-dc">
   con la clase Component, y pinta el resultado con morphdom para no perder foco, scroll ni animaciones. */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g;
  var FULL = /^\s*\{\{\s*([\w$.]+)\s*\}\}\s*$/;
  var EVENTS = { onclick: 'click', onchange: 'change', onscroll: 'scroll', oninput: 'input', onkeydown: 'keydown' };

  function lookup(scope, path) {
    var parts = path.split('.'), v = scope[parts[0]];
    for (var i = 1; i < parts.length; i++) v = v == null ? undefined : v[parts[i]];
    return v;
  }
  function text(v) { return v == null || v === false ? '' : String(v); }

  function DCLogic(props) { this.props = props || {}; this.state = {}; this._q = false; }
  DCLogic.prototype.setState = function (p) {
    var next = typeof p === 'function' ? p(this.state, this.props) : p;
    this.state = Object.assign({}, this.state, next);
    var self = this;
    if (!this._q) { this._q = true; Promise.resolve().then(function () { self._q = false; self._render(); }); }
  };
  window.DCLogic = DCLogic;

  function boot() {
    var host = document.querySelector('x-dc');
    var src = document.querySelector('script[data-dc-script]');
    if (!host || !src) return;

    var helmet = host.querySelector('helmet');
    if (helmet) { Array.prototype.slice.call(helmet.children).forEach(function (n) { document.head.appendChild(n); }); helmet.remove(); }

    var props = {};
    try { props = JSON.parse(src.getAttribute('data-props') || '{}'); } catch (e) {}
    var Component = new Function('DCLogic', src.textContent + '\nreturn Component;')(DCLogic);
    var inst = new Component(props);

    var mount = document.createElement('div');
    mount.id = 'dc-root';
    host.parentNode.insertBefore(mount, host);
    host.parentNode.removeChild(host);

    var handlers = [];

    function build(node, scope, out) {
      if (node.nodeType === 3) {
        out.appendChild(document.createTextNode(node.nodeValue.replace(HOLE, function (_, p) { return text(lookup(scope, p)); })));
        return;
      }
      if (node.nodeType !== 1) return;
      var tag = node.tagName.toLowerCase();
      if (tag === 'sc-if') {
        var m = FULL.exec(node.getAttribute('value') || '');
        if (m && lookup(scope, m[1])) kids(node, scope, out);
        return;
      }
      if (tag === 'sc-for') {
        var lm = FULL.exec(node.getAttribute('list') || ''), as = node.getAttribute('as') || 'item';
        var list = lm ? lookup(scope, lm[1]) : [];
        (list || []).forEach(function (item) {
          var s = Object.create(scope); s[as] = item; kids(node, s, out);
        });
        return;
      }
      var el = node.cloneNode(false);
      Array.prototype.slice.call(node.attributes).forEach(function (a) {
        var name = a.name, val = a.value;
        if (name.indexOf('hint-') === 0) { el.removeAttribute(name); return; }
        if (EVENTS[name]) {
          el.removeAttribute(name);
          var fm = FULL.exec(val), fn = fm ? lookup(scope, fm[1]) : null;
          if (typeof fn === 'function') { handlers.push(fn); el.setAttribute('data-h-' + EVENTS[name], String(handlers.length - 1)); }
          return;
        }
        if (val.indexOf('{{') < 0) return;
        var f = FULL.exec(val);
        if (f) {
          var v = lookup(scope, f[1]);
          if (v === false || v == null) el.removeAttribute(name);
          else if (v === true) el.setAttribute(name, '');
          else el.setAttribute(name, String(v));
        } else {
          el.setAttribute(name, val.replace(HOLE, function (_, p) { return text(lookup(scope, p)); }));
        }
      });
      kids(node, scope, el);
      out.appendChild(el);
    }
    function kids(node, scope, out) { for (var c = node.firstChild; c; c = c.nextSibling) build(c, scope, out); }

    inst._render = function () {
      handlers = [];
      var vals = inst.renderVals();
      var next = document.createElement('div');
      next.id = 'dc-root';
      kids(host, vals, next);
      window.morphdom(mount, next, { childrenOnly: true });
    };

    // Delegación de eventos: el handler sale de la tabla del último render.
    ['click', 'change', 'input', 'scroll', 'keydown'].forEach(function (type) {
      mount.addEventListener(type, function (ev) {
        var el = ev.target, attr = 'data-h-' + type;
        while (el && el !== mount.parentNode) {
          if (el.nodeType === 1 && el.hasAttribute(attr)) {
            var fn = handlers[+el.getAttribute(attr)], target = el;
            if (fn) fn(new Proxy(ev, { get: function (t, k) { if (k === 'currentTarget') return target; var v = t[k]; return typeof v === 'function' ? v.bind(t) : v; } }));
            return;
          }
          if (type === 'scroll') break;
          el = el.parentNode;
        }
      }, type === 'scroll');
    });

    inst._render();
    if (inst.componentDidMount) inst.componentDidMount();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* Respaldo de transición entre páginas: solo si el navegador no soporta View Transitions. */
  if (typeof window.CSSViewTransitionRule === 'undefined' && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    document.documentElement.classList.add('no-vt');
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault();
      document.documentElement.classList.add('leaving');
      setTimeout(function () { location.href = u.href; }, 200);
    });
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) document.documentElement.classList.remove('leaving'); });
  }

  /* Si el navegador restaura la página desde su caché (botón Atrás), recarga para no mostrar una selección vieja. */
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) location.reload(); });

  /* Snackbar "Fuera de alcance": para botones y enlaces que en este prototipo no llevan a ninguna acción. */
  (function () {
    var MSG = 'Fuera de alcance para esta versión', bar, timer;
    function ensure() {
      if (bar) return bar;
      bar = document.createElement('div');
      bar.id = 'snackbar'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite');
      document.body.appendChild(bar); return bar;
    }
    function bottomOffset() {
      var off = 0, vh = window.innerHeight, nodes = document.querySelectorAll('#dc-root [data-bottom-bar], #dc-root *');
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i], st = getComputedStyle(n), mark = n.hasAttribute('data-bottom-bar');
        if (!mark && (st.position === 'static' || st.position === 'absolute')) continue;
        var r = n.getBoundingClientRect();
        if (r.height > 0 && r.height < 300 && r.bottom >= vh - 4 && r.top > vh / 3) off = Math.max(off, vh - r.top);
      }
      return off + 12;
    }
    function show() {
      var b = ensure();
      b.textContent = ''; b.style.bottom = bottomOffset() + 'px';
      void b.offsetWidth;
      b.textContent = MSG; b.classList.add('on');
      clearTimeout(timer); timer = setTimeout(function () { b.classList.remove('on'); }, 4000);
    }
    function hasHandler(el) {
      for (var n = el; n && n !== document.body; n = n.parentElement) { if (n.hasAttribute && n.hasAttribute('data-h-click')) return true; }
      return false;
    }
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('a,button,[role="button"]');
      if (!el) return;
      var oos = el.hasAttribute('data-oos');
      if (!oos) {
        if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
        if (el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-current')) return;
        if (el.tagName === 'A') {
          var h = el.getAttribute('href');
          if (h === null || (h.charAt(0) === '#' && !(h.length > 1 && document.querySelector(h)))) oos = true;
        } else if (!hasHandler(el) && !(el.form && el.type === 'submit') && !el.closest('label')) oos = true;
      }
      if (!oos) return;
      e.preventDefault(); show();
    }, true);
  })();
})();
