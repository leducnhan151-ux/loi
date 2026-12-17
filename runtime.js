/* Lối – bộ dựng giao diện nhỏ: đọc template có {{lỗ}}, <sc-if>, <sc-for> và vá DOM tại chỗ. */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var EVENTS = { onclick: 'click', onchange: 'input' };
  var keySeq = 0;

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.');
    var v, found = false;
    for (var i = scope.length - 1; i >= 0; i--) {
      var o = scope[i];
      if (o && Object.prototype.hasOwnProperty.call(o, parts[0])) { v = o[parts[0]]; found = true; break; }
    }
    if (!found) { if (window.__loiMissing) window.__loiMissing[path] = 1; return undefined; }
    for (var j = 1; j < parts.length; j++) { if (v == null) return undefined; v = v[parts[j]]; }
    return v;
  }
  function str(v) { return v == null || v === false ? '' : String(v); }
  function interp(raw, scope) { return raw.replace(HOLE, function (_, p) { return str(lookup(p, scope)); }); }

  // ---------- compile ----------
  function compile(node, inSvg) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      if (!/\S/.test(t)) return { k: 'text', raw: ' ', ws: true };
      return { k: 'text', raw: t.replace(/\s+/g, ' ') };
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    var svg = inSvg || tag === 'svg';
    var kids = [];
    var src = tag === 'template' ? node.content.childNodes : node.childNodes;
    for (var i = 0; i < src.length; i++) { var c = compile(src[i], svg && tag !== 'foreignobject'); if (c) kids.push(c); }
    if (tag === 'sc-if') return { k: 'if', key: ++keySeq, path: node.getAttribute('value').replace(/^\{\{|\}\}$/g, ''), kids: kids, svg: inSvg };
    if (tag === 'sc-for') return { k: 'for', key: ++keySeq, path: node.getAttribute('list').replace(/^\{\{|\}\}$/g, ''), as: node.getAttribute('as'), kids: kids, svg: inSvg };
    var attrs = [], on = {};
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a];
      var name = at.name;
      if (name.indexOf('hint-') === 0) continue;
      if (EVENTS[name.toLowerCase()]) { on[EVENTS[name.toLowerCase()]] = at.value.replace(/^\{\{\s*|\s*\}\}$/g, ''); continue; }
      var w = WHOLE.exec(at.value);
      attrs.push({ name: name, raw: at.value, whole: w ? w[1] : null, dyn: at.value.indexOf('{{') >= 0 });
    }
    return { k: 'el', key: ++keySeq, tag: tag, ns: svg ? SVGNS : null, attrs: attrs, on: on, kids: kids };
  }

  // ---------- render to virtual nodes ----------
  function vkids(list, scope, out) {
    for (var i = 0; i < list.length; i++) vnode(list[i], scope, out);
    return out;
  }
  function vnode(c, scope, out) {
    if (c.k === 'text') { out.push({ text: c.ws ? ' ' : interp(c.raw, scope) }); return; }
    if (c.k === 'if') {
      var on = lookup(c.path, scope);
      out.push({ wrap: true, key: c.key, svg: c.svg, kids: on ? vkids(c.kids, scope, []) : [] });
      return;
    }
    if (c.k === 'for') {
      var arr = lookup(c.path, scope) || [];
      var items = [];
      for (var i = 0; i < arr.length; i++) {
        var o = {}; o[c.as] = arr[i];
        vkids(c.kids, scope.concat([o]), items);
      }
      out.push({ wrap: true, key: c.key, svg: c.svg, kids: items });
      return;
    }
    var attrs = {}, on = {}, value;
    for (var a = 0; a < c.attrs.length; a++) {
      var at = c.attrs[a];
      if (!at.dyn) { attrs[at.name] = at.raw; continue; }
      if (at.whole) {
        var v = lookup(at.whole, scope);
        if (at.name === 'value') { value = str(v); continue; }
        if (typeof v === 'boolean') {
          if (at.name.indexOf('aria-') === 0) attrs[at.name] = String(v);
          else if (v) attrs[at.name] = '';
          continue;
        }
        if (v == null) continue;
        attrs[at.name] = String(v);
      } else {
        var s = interp(at.raw, scope);
        if (at.name === 'value') value = s; else attrs[at.name] = s;
      }
    }
    for (var ev in c.on) on[ev] = lookup(c.on[ev], scope);
    out.push({ key: c.key, tag: c.tag, ns: c.ns, attrs: attrs, on: on, value: value, kids: vkids(c.kids, scope, []) });
  }

  // ---------- patch ----------
  function create(v) {
    if ('text' in v) return document.createTextNode(v.text);
    var el;
    if (v.wrap) {
      el = v.svg ? document.createElementNS(SVGNS, 'g') : document.createElement('sc-b');
      el.__k = v.key; el.__a = {};
      if (!v.svg) el.setAttribute('role', 'none');
      patchKids(el, v.kids);
      return el;
    }
    el = v.ns ? document.createElementNS(v.ns, v.tag) : document.createElement(v.tag);
    el.__k = v.key; el.__a = {};
    update(el, v);
    return el;
  }
  function update(el, v) {
    if (!v.wrap) {
      var old = el.__a, n;
      for (n in old) if (!(n in v.attrs)) el.removeAttribute(n);
      for (n in v.attrs) if (old[n] !== v.attrs[n]) el.setAttribute(n, v.attrs[n]);
      el.__a = v.attrs;
      el.__on = v.on;
      if (v.value !== undefined && el.value !== v.value) el.value = v.value;
      if ('data-ext' in v.attrs) return; // nội dung do fx.js tự quản (canvas 3D)
    }
    patchKids(el, v.kids);
  }
  function same(node, v) {
    if ('text' in v) return node.nodeType === 3;
    return node.nodeType === 1 && node.__k === v.key;
  }
  function patchKids(el, list) {
    var nodes = el.childNodes;
    for (var i = 0; i < list.length; i++) {
      var v = list[i], cur = nodes[i];
      if (cur && same(cur, v)) {
        if ('text' in v) { if (cur.nodeValue !== v.text) cur.nodeValue = v.text; }
        else update(cur, v);
      } else if (cur) {
        el.replaceChild(create(v), cur);
      } else {
        el.appendChild(create(v));
      }
    }
    while (nodes.length > list.length) el.removeChild(el.lastChild);
  }

  // ---------- mount ----------
  function mount(root, tpl, app) {
    var tree = compile(tpl, false).kids;
    var queued = false;
    function render() {
      queued = false;
      var vals;
      try { vals = app.renderVals(); } catch (e) { console.error(e); return; }
      patchKids(root, vkids(tree, [vals], []));
      if (app.afterRender) app.afterRender();
    }
    function schedule() { if (!queued) { queued = true; Promise.resolve().then(render); } }
    function dispatch(type) {
      return function (ev) {
        var n = ev.target;
        while (n && n !== root) {
          if (n.__on && typeof n.__on[type] === 'function') { n.__on[type](ev); return; }
          n = n.parentNode;
        }
      };
    }
    root.addEventListener('click', dispatch('click'));
    root.addEventListener('input', dispatch('input'));
    app.onChange = schedule;
    render();
    return { render: render, schedule: schedule };
  }

  window.LoiRuntime = { mount: mount };
})();
