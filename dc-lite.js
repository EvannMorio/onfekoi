/* ONFÉKOI? – petit moteur de rendu des pages (templates {{ }}, sc-for, sc-if, état). */
(function () {
  'use strict';
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) {
      const next = typeof patch === 'function' ? patch(this.state) : patch;
      this.state = Object.assign({}, this.state, next);
      if (this.__render) this.__render();
    }
  }
  window.DCLogic = DCLogic;

  const cache = {};
  function evalExpr(expr, scope) {
    expr = expr.trim();
    let fn = cache[expr];
    if (!fn) { try { fn = cache[expr] = new Function('s', 'with (s) { return (' + expr + '); }'); } catch (e) { return ''; } }
    try { return fn(scope); } catch (e) { return undefined; }
  }
  const ONE = /^\s*\{\{([\s\S]+?)\}\}\s*$/;
  function interp(str, scope) {
    return str.replace(/\{\{([\s\S]+?)\}\}/g, function (_, ex) {
      const v = evalExpr(ex, scope);
      return v === undefined || v === null ? '' : String(v);
    });
  }
  function truthy(v) { return !(v === false || v === 'false' || v === 0 || v === '' || v === null || v === undefined || (Array.isArray(v) && v.length === 0)); }
  const EVENT = { onclick: 'click', onchange: 'input', oninput: 'input', onsubmit: 'submit', onkeydown: 'keydown', onfocus: 'focus', onblur: 'blur', onmouseenter: 'mouseenter', onmouseleave: 'mouseleave' };
  const BOOL = { checked: 1, disabled: 1, selected: 1, hidden: 1, open: 1, required: 1 };

  function build(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(node.data.indexOf('{{') < 0 ? node.data : interp(node.data, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = evalExpr((node.getAttribute('list') || '').replace(/^\s*\{\{|\}\}\s*$/g, ''), scope) || [];
      const as = node.getAttribute('as') || 'item';
      Array.from(list).forEach(function (item, i) {
        const s = Object.create(scope); s[as] = item; s.index = i;
        node.childNodes.forEach(function (c) { build(c, s, out); });
      });
      return;
    }
    if (tag === 'sc-if') {
      const v = evalExpr((node.getAttribute('value') || '').replace(/^\s*\{\{|\}\}\s*$/g, ''), scope);
      if (truthy(v)) node.childNodes.forEach(function (c) { build(c, scope, out); });
      return;
    }
    const el = node.namespaceURI === 'http://www.w3.org/2000/svg' ? document.createElementNS(node.namespaceURI, node.tagName) : document.createElement(tag);
    el.__h = {};
    Array.from(node.attributes).forEach(function (a) {
      const name = a.name, low = name.toLowerCase();
      if (low.indexOf('hint-placeholder') === 0) return;
      if (EVENT[low]) { const m = a.value.match(ONE); const f = m ? evalExpr(m[1], scope) : null; if (typeof f === 'function') el.__h[EVENT[low]] = f; return; }
      if (a.value.indexOf('{{') < 0) { el.setAttribute(name, a.value); return; }
      const m = a.value.match(ONE);
      const v = m ? evalExpr(m[1], scope) : interp(a.value, scope);
      if (BOOL[low]) { if (truthy(v)) el.setAttribute(name, ''); return; }
      if (v === undefined || v === null || v === false) return;
      el.setAttribute(name, String(v));
    });
    const kids = tag === 'template' ? node.content.childNodes : node.childNodes;
    kids.forEach(function (c) { build(c, scope, el); });
    out.appendChild(el);
  }

  function listen(el) {
    if (el.__wired) return; el.__wired = true;
    ['click', 'input', 'submit', 'keydown', 'focus', 'blur', 'mouseenter', 'mouseleave'].forEach(function (t) {
      el.addEventListener(t, function (ev) { const h = el.__h && el.__h[t]; if (h) { if (t === 'submit') ev.preventDefault(); h(ev); } });
    });
  }
  function sameKind(a, b) { return a.nodeType === b.nodeType && (a.nodeType !== 1 || a.tagName === b.tagName); }
  function morph(cur, next) {
    if (cur.nodeType === 3) { if (cur.data !== next.data) cur.data = next.data; return; }
    Array.from(cur.attributes).forEach(function (a) { if (!next.hasAttribute(a.name)) cur.removeAttribute(a.name); });
    Array.from(next.attributes).forEach(function (a) {
      if (cur.getAttribute(a.name) !== a.value) {
        cur.setAttribute(a.name, a.value);
        if (a.name === 'value' && 'value' in cur) cur.value = a.value;
      }
    });
    if ('checked' in cur && cur.type !== undefined) { const c = next.hasAttribute('checked'); if (cur.checked !== c && (cur.type === 'checkbox' || cur.type === 'radio')) cur.checked = c; }
    cur.__h = next.__h || {}; if (cur.nodeType === 1 && Object.keys(cur.__h).length) listen(cur);
    morphChildren(cur, next);
  }
  function morphChildren(cur, next) {
    const a = Array.from(cur.childNodes), b = Array.from(next.childNodes);
    for (let i = 0; i < b.length; i++) {
      if (i < a.length && sameKind(a[i], b[i])) morph(a[i], b[i]);
      else if (i < a.length) { cur.replaceChild(b[i], a[i]); wireAll(b[i]); }
      else { cur.appendChild(b[i]); wireAll(b[i]); }
    }
    for (let i = b.length; i < a.length; i++) cur.removeChild(a[i]);
  }
  function wireAll(n) {
    if (n.nodeType !== 1) return;
    if (n.__h && Object.keys(n.__h).length) listen(n);
    n.querySelectorAll('*').forEach(function (e) { if (e.__h && Object.keys(e.__h).length) listen(e); });
  }

  function start() {
    const host = document.querySelector('x-dc');
    if (!host) return;
    const helmet = host.querySelector('helmet');
    if (helmet) { Array.from(helmet.childNodes).forEach(function (n) { document.head.appendChild(n); }); helmet.remove(); }
    const scriptEl = document.querySelector('script[type="text/x-dc"]');
    let Comp = DCLogic;
    if (scriptEl) Comp = new Function('DCLogic', scriptEl.textContent + '\n;return typeof Component !== "undefined" ? Component : DCLogic;')(DCLogic);
    const tpl = document.createElement('template');
    tpl.innerHTML = host.innerHTML;
    const root = document.createElement('div');
    root.id = 'app';
    host.replaceWith(root);
    const comp = new Comp({});
    function render() {
      const vals = comp.renderVals ? comp.renderVals() : {};
      const scope = Object.assign(Object.create(null), vals);
      const frag = document.createElement('div');
      tpl.content.childNodes.forEach(function (c) { build(c, scope, frag); });
      morphChildren(root, frag);
      if (!render.done) { render.done = true; wireAll(root); document.documentElement.classList.add('ready'); if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); } }
    }
    comp.__render = render;
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
