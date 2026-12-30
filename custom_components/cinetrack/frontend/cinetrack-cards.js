var Ee = Object.defineProperty;
var Me = (r, e, t) => e in r ? Ee(r, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : r[e] = t;
var k = (r, e, t) => Me(r, typeof e != "symbol" ? e + "" : e, t);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const q = globalThis, ie = q.ShadowRoot && (q.ShadyCSS === void 0 || q.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ne = Symbol(), se = /* @__PURE__ */ new WeakMap();
let ye = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== ne) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ie && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = se.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && se.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const De = (r) => new ye(typeof r == "string" ? r : r + "", void 0, ne), fe = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((i, n, a) => i + ((s) => {
    if (s._$cssResult$ === !0) return s.cssText;
    if (typeof s == "number") return s;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + s + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + r[a + 1], r[0]);
  return new ye(t, r, ne);
}, Pe = (r, e) => {
  if (ie) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), n = q.litNonce;
    n !== void 0 && i.setAttribute("nonce", n), i.textContent = t.cssText, r.appendChild(i);
  }
}, oe = ie ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return De(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Re, defineProperty: Le, getOwnPropertyDescriptor: Je, getOwnPropertyNames: Ve, getOwnPropertySymbols: ze, getPrototypeOf: Be } = Object, f = globalThis, le = f.trustedTypes, Oe = le ? le.emptyScript : "", G = f.reactiveElementPolyfillSupport, R = (r, e) => r, Q = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? Oe : null;
      break;
    case Object:
    case Array:
      r = r == null ? r : JSON.stringify(r);
  }
  return r;
}, fromAttribute(r, e) {
  let t = r;
  switch (e) {
    case Boolean:
      t = r !== null;
      break;
    case Number:
      t = r === null ? null : Number(r);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(r);
      } catch {
        t = null;
      }
  }
  return t;
} }, we = (r, e) => !Re(r, e), de = { attribute: !0, type: String, converter: Q, reflect: !1, useDefault: !1, hasChanged: we };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), f.litPropertyMetadata ?? (f.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let S = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = de) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), n = this.getPropertyDescriptor(e, i, t);
      n !== void 0 && Le(this.prototype, e, n);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: n, set: a } = Je(this.prototype, e) ?? { get() {
      return this[t];
    }, set(s) {
      this[t] = s;
    } };
    return { get: n, set(s) {
      const l = n == null ? void 0 : n.call(this);
      a == null || a.call(this, s), this.requestUpdate(e, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? de;
  }
  static _$Ei() {
    if (this.hasOwnProperty(R("elementProperties"))) return;
    const e = Be(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(R("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(R("properties"))) {
      const t = this.properties, i = [...Ve(t), ...ze(t)];
      for (const n of i) this.createProperty(n, t[n]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, n] of t) this.elementProperties.set(i, n);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const n = this._$Eu(t, i);
      n !== void 0 && this._$Eh.set(n, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const n of i) t.unshift(oe(n));
    } else e !== void 0 && t.push(oe(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Pe(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostConnected) == null ? void 0 : i.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostDisconnected) == null ? void 0 : i.call(t);
    });
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    var a;
    const i = this.constructor.elementProperties.get(e), n = this.constructor._$Eu(e, i);
    if (n !== void 0 && i.reflect === !0) {
      const s = (((a = i.converter) == null ? void 0 : a.toAttribute) !== void 0 ? i.converter : Q).toAttribute(t, i.type);
      this._$Em = e, s == null ? this.removeAttribute(n) : this.setAttribute(n, s), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, s;
    const i = this.constructor, n = i._$Eh.get(e);
    if (n !== void 0 && this._$Em !== n) {
      const l = i.getPropertyOptions(n), o = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((a = l.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? l.converter : Q;
      this._$Em = n;
      const h = o.fromAttribute(t, l.type);
      this[n] = h ?? ((s = this._$Ej) == null ? void 0 : s.get(n)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, n = !1, a) {
    var s;
    if (e !== void 0) {
      const l = this.constructor;
      if (n === !1 && (a = this[e]), i ?? (i = l.getPropertyOptions(e)), !((i.hasChanged ?? we)(a, t) || i.useDefault && i.reflect && a === ((s = this._$Ej) == null ? void 0 : s.get(e)) && !this.hasAttribute(l._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: n, wrapped: a }, s) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, s ?? t ?? this[e]), a !== !0 || s !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), n === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [a, s] of this._$Ep) this[a] = s;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [a, s] of n) {
        const { wrapped: l } = s, o = this[a];
        l !== !0 || this._$AL.has(a) || o === void 0 || this.C(a, void 0, s, o);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((n) => {
        var a;
        return (a = n.hostUpdate) == null ? void 0 : a.call(n);
      }), this.update(t)) : this._$EM();
    } catch (n) {
      throw e = !1, this._$EM(), n;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var n;
      return (n = i.hostUpdated) == null ? void 0 : n.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
S.elementStyles = [], S.shadowRootOptions = { mode: "open" }, S[R("elementProperties")] = /* @__PURE__ */ new Map(), S[R("finalized")] = /* @__PURE__ */ new Map(), G == null || G({ ReactiveElement: S }), (f.reactiveElementVersions ?? (f.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const L = globalThis, ce = (r) => r, U = L.trustedTypes, he = U ? U.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, $e = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, Ce = "?" + y, He = `<${Ce}>`, j = document, V = () => j.createComment(""), z = (r) => r === null || typeof r != "object" && typeof r != "function", re = Array.isArray, Ne = (r) => re(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", Z = `[ 	
\f\r]`, P = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ge = /-->/g, ue = />/g, w = RegExp(`>|${Z}(?:([^\\s"'>=/]+)(${Z}*=${Z}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), pe = /'/g, ve = /"/g, je = /^(?:script|style|textarea|title)$/i, qe = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), v = qe(1), M = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), be = /* @__PURE__ */ new WeakMap(), $ = j.createTreeWalker(j, 129);
function _e(r, e) {
  if (!re(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return he !== void 0 ? he.createHTML(e) : e;
}
const Ue = (r, e) => {
  const t = r.length - 1, i = [];
  let n, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", s = P;
  for (let l = 0; l < t; l++) {
    const o = r[l];
    let h, u, g = -1, b = 0;
    for (; b < o.length && (s.lastIndex = b, u = s.exec(o), u !== null); ) b = s.lastIndex, s === P ? u[1] === "!--" ? s = ge : u[1] !== void 0 ? s = ue : u[2] !== void 0 ? (je.test(u[2]) && (n = RegExp("</" + u[2], "g")), s = w) : u[3] !== void 0 && (s = w) : s === w ? u[0] === ">" ? (s = n ?? P, g = -1) : u[1] === void 0 ? g = -2 : (g = s.lastIndex - u[2].length, h = u[1], s = u[3] === void 0 ? w : u[3] === '"' ? ve : pe) : s === ve || s === pe ? s = w : s === ge || s === ue ? s = P : (s = w, n = void 0);
    const m = s === w && r[l + 1].startsWith("/>") ? " " : "";
    a += s === P ? o + He : g >= 0 ? (i.push(h), o.slice(0, g) + $e + o.slice(g) + y + m) : o + y + (g === -2 ? l : m);
  }
  return [_e(r, a + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class B {
  constructor({ strings: e, _$litType$: t }, i) {
    let n;
    this.parts = [];
    let a = 0, s = 0;
    const l = e.length - 1, o = this.parts, [h, u] = Ue(e, t);
    if (this.el = B.createElement(h, i), $.currentNode = this.el.content, t === 2 || t === 3) {
      const g = this.el.content.firstChild;
      g.replaceWith(...g.childNodes);
    }
    for (; (n = $.nextNode()) !== null && o.length < l; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const g of n.getAttributeNames()) if (g.endsWith($e)) {
          const b = u[s++], m = n.getAttribute(g).split(y), p = /([.?@])?(.*)/.exec(b);
          o.push({ type: 1, index: a, name: p[2], strings: m, ctor: p[1] === "." ? We : p[1] === "?" ? Ke : p[1] === "@" ? Ge : I }), n.removeAttribute(g);
        } else g.startsWith(y) && (o.push({ type: 6, index: a }), n.removeAttribute(g));
        if (je.test(n.tagName)) {
          const g = n.textContent.split(y), b = g.length - 1;
          if (b > 0) {
            n.textContent = U ? U.emptyScript : "";
            for (let m = 0; m < b; m++) n.append(g[m], V()), $.nextNode(), o.push({ type: 2, index: ++a });
            n.append(g[b], V());
          }
        }
      } else if (n.nodeType === 8) if (n.data === Ce) o.push({ type: 2, index: a });
      else {
        let g = -1;
        for (; (g = n.data.indexOf(y, g + 1)) !== -1; ) o.push({ type: 7, index: a }), g += y.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const i = j.createElement("template");
    return i.innerHTML = e, i;
  }
}
function D(r, e, t = r, i) {
  var s, l;
  if (e === M) return e;
  let n = i !== void 0 ? (s = t._$Co) == null ? void 0 : s[i] : t._$Cl;
  const a = z(e) ? void 0 : e._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== a && ((l = n == null ? void 0 : n._$AO) == null || l.call(n, !1), a === void 0 ? n = void 0 : (n = new a(r), n._$AT(r, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = n : t._$Cl = n), n !== void 0 && (e = D(r, n._$AS(r, e.values), n, i)), e;
}
class Ie {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, n = ((e == null ? void 0 : e.creationScope) ?? j).importNode(t, !0);
    $.currentNode = n;
    let a = $.nextNode(), s = 0, l = 0, o = i[0];
    for (; o !== void 0; ) {
      if (s === o.index) {
        let h;
        o.type === 2 ? h = new O(a, a.nextSibling, this, e) : o.type === 1 ? h = new o.ctor(a, o.name, o.strings, this, e) : o.type === 6 && (h = new Ze(a, this, e)), this._$AV.push(h), o = i[++l];
      }
      s !== (o == null ? void 0 : o.index) && (a = $.nextNode(), s++);
    }
    return $.currentNode = j, n;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class O {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, n) {
    this.type = 2, this._$AH = c, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = D(this, e, t), z(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== M && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ne(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && z(this._$AH) ? this._$AA.nextSibling.data = e : this.T(j.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: i } = e, n = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = B.createElement(_e(i.h, i.h[0]), this.options)), i);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === n) this._$AH.p(t);
    else {
      const s = new Ie(n, this), l = s.u(this.options);
      s.p(t), this.T(l), this._$AH = s;
    }
  }
  _$AC(e) {
    let t = be.get(e.strings);
    return t === void 0 && be.set(e.strings, t = new B(e)), t;
  }
  k(e) {
    re(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, n = 0;
    for (const a of e) n === t.length ? t.push(i = new O(this.O(V()), this.O(V()), this, this.options)) : i = t[n], i._$AI(a), n++;
    n < t.length && (this._$AR(i && i._$AB.nextSibling, n), t.length = n);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const n = ce(e).nextSibling;
      ce(e).remove(), e = n;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class I {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, n, a) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = n, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = c;
  }
  _$AI(e, t = this, i, n) {
    const a = this.strings;
    let s = !1;
    if (a === void 0) e = D(this, e, t, 0), s = !z(e) || e !== this._$AH && e !== M, s && (this._$AH = e);
    else {
      const l = e;
      let o, h;
      for (e = a[0], o = 0; o < a.length - 1; o++) h = D(this, l[i + o], t, o), h === M && (h = this._$AH[o]), s || (s = !z(h) || h !== this._$AH[o]), h === c ? e = c : e !== c && (e += (h ?? "") + a[o + 1]), this._$AH[o] = h;
    }
    s && !n && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class We extends I {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Ke extends I {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Ge extends I {
  constructor(e, t, i, n, a) {
    super(e, t, i, n, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = D(this, e, t, 0) ?? c) === M) return;
    const i = this._$AH, n = e === c && i !== c || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== c && (i === c || n);
    n && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ze {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    D(this, e);
  }
}
const F = L.litHtmlPolyfillSupport;
F == null || F(B, O), (L.litHtmlVersions ?? (L.litHtmlVersions = [])).push("3.3.3");
const Fe = (r, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let n = i._$litPart$;
  if (n === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = n = new O(e.insertBefore(V(), a), a, void 0, t ?? {});
  }
  return n._$AI(r), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const C = globalThis;
class x extends S {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Fe(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return M;
  }
}
var ke;
x._$litElement$ = !0, x.finalized = !0, (ke = C.litElementHydrateSupport) == null || ke.call(C, { LitElement: x });
const Y = C.litElementPolyfillSupport;
Y == null || Y({ LitElement: x });
(C.litElementVersions ?? (C.litElementVersions = [])).push("4.2.2");
const Ye = {
  Overview: "Overzicht",
  Discover: "Ontdekken",
  "My Library": "Mijn bibliotheek",
  Watchlist: "Kijklijst",
  History: "Geschiedenis",
  "Where to Watch": "Waar te kijken",
  Requests: "Aanvragen",
  Settings: "Instellingen",
  "About & credits": "Over & credits",
  "Your cinema": "Jouw bioscoop",
  "Back to": "Terug naar",
  "In your library": "In je bibliotheek",
  "On your watchlist": "Op je kijklijst",
  "Titles watched": "Bekeken titels",
  "Viewing sessions": "Kijkbeurten",
  "Recently watched": "Recent bekeken",
  "All history": "Volledige geschiedenis",
  "Your viewing history will show up here after your first viewing.": "Je kijkgeschiedenis verschijnt hier na je eerste kijkbeurt.",
  "Watchlist highlights": "Uitgelicht op je kijklijst",
  "View watchlist": "Kijklijst bekijken",
  "Your watchlist is empty. Search for a title in Discover to add one.": "Je kijklijst is leeg. Zoek een titel bij Ontdekken om deze toe te voegen.",
  "Recently added": "Recent toegevoegd",
  "Open library": "Bibliotheek openen",
  "Your library is empty. Add a title from Discover to get started.": "Je bibliotheek is leeg. Voeg een titel toe via Ontdekken om te beginnen.",
  "Suggested for you": "Aanbevolen voor jou",
  "Try again": "Opnieuw proberen",
  "Loading CineTrack": "CineTrack laden",
  "Connecting to your library.": "Verbinden met je bibliotheek.",
  "Connection lost": "Verbinding verbroken",
  "Waiting for Home Assistant to reconnect.": "Wachten tot Home Assistant opnieuw verbinding maakt.",
  "Could not load CineTrack": "CineTrack kon niet worden geladen",
  "Check that the integration is available, then try again.": "Controleer of de integratie beschikbaar is en probeer het opnieuw.",
  "CineTrack Watchlist": "CineTrack-kijklijst",
  "CineTrack Recently Watched": "CineTrack recent bekeken",
  "CineTrack Subscriptions": "CineTrack-abonnementen",
  "CineTrack Random Recommendation": "CineTrack willekeurige aanbeveling",
  "CineTrack Pending Requests": "CineTrack openstaande aanvragen",
  Title: "Titel",
  "Maximum items": "Maximumaantal",
  "Media type": "Mediatype",
  "Movies and TV shows": "Films en series",
  Movies: "Films",
  "TV shows": "Series",
  "Choose from": "Kiezen uit",
  "Library and watchlist": "Bibliotheek en kijklijst",
  Library: "Bibliotheek",
  Movie: "Film",
  "TV show": "Serie",
  "Pending approval": "Wacht op goedkeuring",
  "Approved · availability not confirmed": "Goedgekeurd · beschikbaarheid niet bevestigd",
  "Outcome not confirmed": "Uitkomst niet bevestigd",
  "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.": "Laatst bekende lokale aanvraagstatus. Vernieuw in CineTrack om met Jellyseerr te synchroniseren.",
  "CineTrack could not be loaded. Check the integration and administrator access.": "CineTrack kon niet worden geladen. Controleer de integratie en beheerderstoegang.",
  "Loading CineTrack…": "CineTrack laden…",
  "Home Assistant is disconnected.": "De verbinding met Home Assistant is verbroken.",
  "No confirmed subscription matches to show.": "Geen bevestigde overeenkomsten met abonnementen om weer te geven.",
  "No matching titles to show.": "Geen overeenkomende titels om weer te geven.",
  "Open CineTrack": "CineTrack openen",
  "Choose again": "Opnieuw kiezen",
  Refresh: "Vernieuwen",
  "This product uses the TMDB API but is not endorsed or certified by TMDB.": "Dit product gebruikt de TMDB-API, maar wordt niet ondersteund of gecertificeerd door TMDB.",
  "Powered by": "Mogelijk gemaakt door",
  Watched: "Bekeken",
  Unwatched: "Niet bekeken",
  "Episode logged": "Aflevering vastgelegd",
  Unstarted: "Niet begonnen",
  "Search this collection": "Doorzoek deze verzameling",
  "Search by title": "Zoek op titel",
  "Clear search": "Zoekopdracht wissen",
  "Search collection": "Verzameling doorzoeken",
  "Refresh collection": "Verzameling vernieuwen",
  Type: "Type",
  "All titles": "Alle titels",
  "Viewing status": "Kijkstatus",
  All: "Alles",
  Sort: "Sorteren",
  "No titles match these filters.": "Geen titels voldoen aan deze filters.",
  "Your library is empty. Find a movie or show in Discover.": "Je bibliotheek is leeg. Zoek een film of serie bij Ontdekken.",
  "Your watchlist is empty. Find a movie or show in Discover.": "Je kijklijst is leeg. Zoek een film of serie bij Ontdekken.",
  "Search movies and shows": "Zoek films en series",
  Search: "Zoeken",
  "Refresh search and library": "Zoekresultaten en bibliotheek vernieuwen",
  "Searching TMDB": "TMDB doorzoeken",
  "Looking for matching titles.": "Zoeken naar overeenkomende titels.",
  Previous: "Vorige",
  Next: "Volgende",
  Page: "Pagina",
  of: "van",
  "No results found. Try another title.": "Geen resultaten gevonden. Probeer een andere titel.",
  "Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.": "Zoek in TMDB naar een film of serie. Je lokale bibliotheek wordt pas gewijzigd wanneer je een actie bij een titel kiest.",
  "Poster images load from TMDB's image host and may disclose your IP address to it.": "Posters worden geladen van de afbeeldingenserver van TMDB, die daarbij mogelijk je IP-adres ontvangt.",
  "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.": "Nog geen kijkbeurten. Leg elke kijkbeurt vast op de detailpagina van een titel; opnieuw bekijken wordt als aparte kijkbeurt opgeslagen.",
  "View details for": "Details bekijken voor",
  "Poster for": "Poster van",
  Releases: "Verschijnt op",
  "Remove from watchlist": "Van kijklijst verwijderen",
  "Add to watchlist": "Aan kijklijst toevoegen",
  "Request on Jellyseerr": "Aanvragen via Jellyseerr",
  "Log viewing": "Kijkbeurt vastleggen",
  "Watched at": "Bekeken op",
  Save: "Opslaan",
  Cancel: "Annuleren",
  Season: "Seizoen",
  Episode: "Aflevering",
  "Diary rating": "Dagboekwaardering",
  "Personal rating": "Persoonlijke waardering",
  "Last logged": "Laatst vastgelegd",
  Logged: "Vastgelegd",
  "Letterboxd diary date": "Letterboxd-dagboekdatum",
  "Updated viewing": "Bijgewerkte kijkbeurt",
  "Open Letterboxd to log manually": "Open Letterboxd om handmatig vast te leggen",
  "Edit viewing": "Kijkbeurt bewerken",
  "Remove viewing": "Kijkbeurt verwijderen",
  "Edit viewing of": "Kijkbeurt bewerken van",
  "Remove viewing of": "Kijkbeurt verwijderen van",
  "Enter both season and episode, or leave both blank.": "Vul zowel seizoen als aflevering in, of laat beide leeg.",
  Log: "Vastleggen:",
  "Viewing saved": "Kijkbeurt opgeslagen",
  "Viewing not confirmed": "Kijkbeurt niet bevestigd",
  "Personal rating for this title": "Persoonlijke waardering voor deze titel",
  "Leave rating unchanged": "Waardering ongewijzigd laten",
  "Choosing a rating replaces any existing personal rating for this title.": "Een waardering kiezen vervangt een bestaande persoonlijke waardering voor deze titel.",
  "Enter both to log an episode, or leave both blank to log the whole show.": "Vul beide in om een aflevering vast te leggen, of laat beide leeg voor de hele serie.",
  "Saving…": "Opslaan…",
  "Save viewing": "Kijkbeurt opslaan",
  "Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.": "Wil je dit ook op Letterboxd vastleggen? Open Letterboxd en vul daar je dagboek in; CineTrack kan dit niet voor je plaatsen.",
  "Open Letterboxd ↗": "Letterboxd openen ↗",
  Done: "Klaar",
  "The file must be at most 1 MB.": "Het bestand mag maximaal 1 MB groot zijn.",
  "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.": "Het dagboek-CSV-bestand kon niet worden gelezen. Controleer het formaat, de datums, waarderingen en de limiet van 500 regels.",
  "Choose at least one entry to import.": "Kies ten minste één item om te importeren.",
  "Import {count} selected diary entries into CineTrack?": "{count} geselecteerde dagboekitems importeren in CineTrack?",
  "Imported {count} viewing sessions. Personal ratings were not changed.": "{count} kijkbeurten geïmporteerd. Persoonlijke waarderingen zijn niet gewijzigd.",
  "Import failed: the library may have changed or a selected viewing already exists. Select the file again to refresh the preview.": "Importeren mislukt: de bibliotheek is mogelijk gewijzigd of een geselecteerde kijkbeurt bestaat al. Selecteer het bestand opnieuw om het voorbeeld te vernieuwen.",
  "Import Letterboxd diary": "Letterboxd-dagboek importeren",
  "Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.": "Kies je geëxporteerde diary.csv. Controleer elke overeenkomst voor het importeren; overgeslagen regels worden niet gewijzigd. Geïmporteerde waarderingen worden bij de kijkbeurt bewaard en overschrijven nooit je persoonlijke waardering.",
  "Diary CSV": "Dagboek-CSV",
  "Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.": "Kies een bestaande film of maak een nieuwe. Titels en jaartallen zijn aanwijzingen, geen bevestigde overeenkomsten. Items op een datum met een bestaande kijkbeurt worden geweigerd om duplicaten te voorkomen.",
  "Import as": "Importeren als",
  Skip: "Overslaan",
  "Create a new movie": "Nieuwe film aanmaken",
  "review the possible matches": "controleer de mogelijke overeenkomsten",
  "possible match": "mogelijke overeenkomst",
  "already viewed on this date": "al bekeken op deze datum",
  "Confirm selected imports": "Geselecteerde imports bevestigen",
  "Included in your subscriptions (last checked)": "Inbegrepen in je abonnementen (laatste controle)",
  "Included in your subscriptions": "Inbegrepen in je abonnementen",
  "Other subscriptions": "Andere abonnementen",
  Free: "Gratis",
  "Free with ads": "Gratis met advertenties",
  Rent: "Huren",
  Buy: "Kopen",
  "Approved, not yet available": "Goedgekeurd, nog niet beschikbaar",
  Declined: "Afgewezen",
  Available: "Beschikbaar",
  Failed: "Mislukt",
  "No overview is available for this title.": "Er is geen beschrijving beschikbaar voor deze titel.",
  "Remove from library": "Uit bibliotheek verwijderen",
  "Add to library": "Aan bibliotheek toevoegen",
  "Currently watching": "Wordt bekeken",
  "No TV progress saved · an episode viewing is logged": "Geen serievoortgang opgeslagen · een aflevering is vastgelegd",
  "Viewing history recorded · episode sessions do not mark the show watched": "Kijkgeschiedenis vastgelegd · afleveringen markeren de serie niet als bekeken",
  "View on TMDB ↗": "Op TMDB bekijken ↗",
  "Letterboxd assisted logging": "Vastleggen met hulp van Letterboxd",
  "CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.": "CineTrack schrijft niet naar Letterboxd. Open Letterboxd en vul daar je dagboek in.",
  "Jellyseerr request status": "Jellyseerr-aanvraagstatus",
  "Media server requests": "Mediaserveraanvragen",
  "Checking Jellyseerr…": "Jellyseerr controleren…",
  "Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.": "Jellyseerr is optioneel en niet ingesteld. Stel het in via Instellingen › Apparaten en diensten › CineTrack › Configureren.",
  "Jellyseerr is unavailable. Local CineTrack tracking is unaffected.": "Jellyseerr is niet beschikbaar. Je lokale CineTrack-gegevens worden niet beïnvloed.",
  "Library status": "Bibliotheekstatus",
  "Partially available": "Gedeeltelijk beschikbaar",
  "Being added": "Wordt toegevoegd",
  "Pending in the media server": "In afwachting op de mediaserver",
  "Previously removed": "Eerder verwijderd",
  "Not in the library": "Niet in de bibliotheek",
  "Request status": "Aanvraagstatus",
  Unknown: "Onbekend",
  "CineTrack will reconcile this uncertain request before another submission.": "CineTrack controleert deze onzekere aanvraag voordat een nieuwe wordt ingediend.",
  "Refresh request status": "Aanvraagstatus vernieuwen",
  "Request movie": "Film aanvragen",
  "Request TV show": "Serie aanvragen",
  "Streaming availability": "Streamingbeschikbaarheid",
  "Where to watch": "Waar te kijken",
  Region: "Regio",
  "your configured region": "je ingestelde regio",
  "Checking provider availability…": "Beschikbaarheid bij aanbieders controleren…",
  "Availability could not be checked. Try again.": "De beschikbaarheid kon niet worden gecontroleerd. Probeer het opnieuw.",
  "This title has no TMDB reference, so availability has not been checked.": "Deze titel heeft geen TMDB-verwijzing, dus de beschikbaarheid is niet gecontroleerd.",
  "Last checked": "Laatst gecontroleerd",
  "This availability data may be out of date.": "Deze beschikbaarheidsgegevens zijn mogelijk verouderd.",
  "At the last check, subscription services were listed, but none matched your subscriptions.": "Bij de laatste controle waren abonnementsdiensten beschikbaar, maar geen daarvan kwam overeen met je abonnementen.",
  "Subscription services are available, but none match your subscriptions.": "Er zijn abonnementsdiensten beschikbaar, maar geen daarvan komt overeen met je abonnementen.",
  "No providers were listed at the last check; refresh to confirm.": "Bij de laatste controle waren geen aanbieders vermeld; vernieuw om dit te bevestigen.",
  "No known availability in {region}.": "Geen bekende beschikbaarheid in {region}.",
  "Refresh availability": "Beschikbaarheid vernieuwen",
  "Check availability": "Beschikbaarheid controleren",
  "Streaming availability data provided by": "Streaminggegevens aangeboden door",
  "Regional listings can be incomplete or change over time.": "Regionale gegevens kunnen onvolledig zijn of veranderen.",
  "Your tracking": "Jouw gegevens",
  "Add this title to your CineTrack library to start tracking it.": "Voeg deze titel toe aan je CineTrack-bibliotheek om deze bij te houden.",
  "Not in your library": "Niet in je bibliotheek",
  "Not on your watchlist": "Niet op je kijklijst",
  "not rated": "niet beoordeeld",
  stars: "sterren",
  "Update rating": "Waardering bijwerken",
  "Set rating": "Waardering instellen",
  "Remove rating": "Waardering verwijderen",
  "TV progress": "Serievoortgang",
  "Unstarted · progress is tracked separately from watched episodes.": "Niet begonnen · voortgang wordt apart van bekeken afleveringen bijgehouden.",
  "Save progress": "Voortgang opslaan",
  "Completed and paused states are not supported by the tracking model.": "De statussen voltooid en gepauzeerd worden niet ondersteund.",
  "Record a viewing": "Een kijkbeurt vastleggen",
  "Record viewing": "Kijkbeurt vastleggen",
  "Viewing history": "Kijkgeschiedenis",
  Remove: "Verwijderen",
  "No viewings recorded.": "Geen kijkbeurten vastgelegd.",
  "Cast and crew": "Cast en crew",
  Cast: "Cast",
  Crew: "Crew",
  "No cast information available.": "Geen informatie over de cast beschikbaar.",
  Recommended: "Aanbevolen",
  "Artwork is loaded from TMDB and may disclose your IP address to its image host.": "Afbeeldingen worden geladen van TMDB, waarvan de afbeeldingenserver mogelijk je IP-adres ontvangt.",
  "Search Jellyseerr": "Jellyseerr doorzoeken",
  "Search Jellyseerr's catalog and see whether a title is already in your media server library.": "Doorzoek de catalogus van Jellyseerr en bekijk of een titel al in je mediaserverbibliotheek staat.",
  "Search movies and TV shows": "Zoek films en series",
  "Searching…": "Zoeken…",
  "Approved · not yet available": "Goedgekeurd · nog niet beschikbaar",
  "Available in library": "Beschikbaar in bibliotheek",
  "Not in library": "Niet in bibliotheek",
  Request: "Aanvraag",
  "No Jellyseerr results found.": "Geen Jellyseerr-resultaten gevonden.",
  "Your requests": "Jouw aanvragen",
  Created: "Aangemaakt",
  "Refresh request for": "Aanvraag vernieuwen voor",
  "Refresh request": "Aanvraag vernieuwen",
  "Delete request for": "Aanvraag verwijderen voor",
  "Delete request": "Aanvraag verwijderen",
  "No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.": "Nog geen CineTrack-aanvragen. Zoek in Jellyseerr of vraag een titel aan vanaf de detailpagina.",
  "No TMDB reference": "Geen TMDB-verwijzing",
  "Availability not yet checked": "Beschikbaarheid nog niet gecontroleerd",
  "Checking availability…": "Beschikbaarheid controleren…",
  "Could not check availability": "Beschikbaarheid kon niet worden gecontroleerd",
  "Last checked {date}; refresh to confirm": "Laatst gecontroleerd op {date}; vernieuw om te bevestigen",
  "Available through your subscription in {region}": "Beschikbaar via je abonnement in {region}",
  "No matching subscriptions in {region}": "Geen overeenkomende abonnementen in {region}",
  "Loading titles": "Titels laden",
  "Getting your local CineTrack titles.": "Je lokale CineTrack-titels ophalen.",
  "Could not load titles": "Titels konden niet worden geladen",
  "Your local titles could not be loaded. Try again.": "Je lokale titels konden niet worden geladen. Probeer het opnieuw.",
  "My subscriptions": "Mijn abonnementen",
  "No matching subscriptions": "Geen overeenkomende abonnementen",
  "Availability check failed": "Beschikbaarheidscontrole mislukt",
  "Search titles": "Titels zoeken",
  Availability: "Beschikbaarheid",
  "Checking availability": "Beschikbaarheid controleren",
  "Retry availability": "Beschikbaarheid opnieuw controleren",
  "No TMDB ID": "Geen TMDB-ID",
  "Jellyseerr request": "Jellyseerr-aanvraag",
  "Last recorded request": "Laatst vastgelegde aanvraag",
  "Available on media server": "Beschikbaar op mediaserver",
  "Partially available on media server": "Gedeeltelijk beschikbaar op mediaserver",
  "Processing on media server": "Wordt verwerkt op mediaserver",
  "Pending on media server": "In afwachting op mediaserver",
  "Media server status unknown": "Mediaserverstatus onbekend",
  "Jellyseerr status unavailable": "Jellyseerr-status niet beschikbaar",
  "via Jellyseerr": "via Jellyseerr",
  "Included in your subscription": "Inbegrepen in je abonnement",
  "View options on TMDB ↗": "Opties op TMDB bekijken ↗",
  "Provider data could not be refreshed; no availability conclusion is available.": "Aanbiedersgegevens konden niet worden vernieuwd; beschikbaarheid kan niet worden vastgesteld.",
  for: "voor",
  "No titles match this availability filter.": "Geen titels voldoen aan dit beschikbaarheidsfilter.",
  "No titles in your library, watchlist, or active requests.": "Geen titels in je bibliotheek, kijklijst of actieve aanvragen.",
  "Availability varies by region and may be incomplete. Posters and provider logos load from TMDB's image host and may disclose your IP address.": "Beschikbaarheid verschilt per regio en kan onvolledig zijn. Posters en logo's van aanbieders worden geladen van de afbeeldingenserver van TMDB, die mogelijk je IP-adres ontvangt.",
  "Loading title": "Titel laden",
  "Getting metadata and personal tracking details.": "Metadata en persoonlijke gegevens ophalen.",
  "Title unavailable": "Titel niet beschikbaar",
  "Could not load this title. Try again.": "Deze titel kon niet worden geladen. Probeer het opnieuw.",
  "CineTrack credits": "CineTrack-vermeldingen",
  "Movie and TV data": "Film- en seriegegevens",
  "Availability data is provided by JustWatch via TMDB.": "Beschikbaarheidsgegevens worden geleverd door JustWatch via TMDB.",
  "CineTrack settings": "CineTrack-instellingen",
  "Manage integration options in Home Assistant under Settings › Devices & services › CineTrack.": "Beheer integratieopties in Home Assistant via Instellingen › Apparaten en diensten › CineTrack.",
  "Find where to watch": "Ontdek waar je kunt kijken",
  "Streaming availability is not available yet.": "Streamingbeschikbaarheid is nog niet beschikbaar.",
  "Open Home Assistant navigation menu": "Navigatiemenu van Home Assistant openen",
  "CineTrack navigation": "CineTrack-navigatie",
  "Could not refresh CineTrack data. Try refreshing again.": "CineTrack-gegevens konden niet worden vernieuwd. Probeer het opnieuw.",
  "Availability could not be checked. Try refreshing.": "Beschikbaarheid kon niet worden gecontroleerd. Probeer te vernieuwen.",
  "TMDB details are unavailable. Your local tracking data is still available.": "TMDB-details zijn niet beschikbaar. Je lokale gegevens zijn nog beschikbaar.",
  "TMDB search failed. Check your connection and try again.": "Zoeken in TMDB mislukt. Controleer je verbinding en probeer het opnieuw.",
  "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.": "Jellyseerr kon niet worden bereikt. Controleer de URL en API-sleutel in de CineTrack-configuratie.",
  "The deleted Jellyseerr request was removed from CineTrack.": "De verwijderde Jellyseerr-aanvraag is uit CineTrack verwijderd.",
  "Jellyseerr request status refreshed.": "Jellyseerr-aanvraagstatus vernieuwd.",
  "Could not confirm the request status. Check Jellyseerr before retrying.": "De aanvraagstatus kon niet worden bevestigd. Controleer Jellyseerr voordat je het opnieuw probeert.",
  "Cancel the request for {title} in Jellyseerr and remove its CineTrack record? This may affect other users.": "De aanvraag voor {title} annuleren in Jellyseerr en uit CineTrack verwijderen? Dit kan gevolgen hebben voor andere gebruikers.",
  "The request was removed from Jellyseerr and CineTrack.": "De aanvraag is uit Jellyseerr en CineTrack verwijderd.",
  "Could not confirm request removal. Refresh its status or check Jellyseerr before trying again.": "Het verwijderen van de aanvraag kon niet worden bevestigd. Vernieuw de status of controleer Jellyseerr voordat je het opnieuw probeert.",
  "Last CineTrack request": "Laatste CineTrack-aanvraag",
  "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.": "De Jellyseerr-status kon niet worden gecontroleerd of gesynchroniseerd. Lokale gegevens zijn niet beïnvloed.",
  "Home Assistant is disconnected. Reconnect and try again.": "De verbinding met Home Assistant is verbroken. Maak opnieuw verbinding en probeer het opnieuw.",
  "Jellyseerr is not configured. Configure it in CineTrack options to request titles.": "Jellyseerr is niet ingesteld. Stel het in via de CineTrack-opties om titels aan te vragen.",
  "{title} was removed from your watchlist.": "{title} is van je kijklijst verwijderd.",
  "{title} is on your watchlist.": "{title} staat op je kijklijst.",
  "The request outcome is unknown. Check Requests and refresh its status before trying again.": "De uitkomst van de aanvraag is onbekend. Controleer Aanvragen en vernieuw de status voordat je het opnieuw probeert.",
  "Jellyseerr request status for {title}: {status}.": "Jellyseerr-aanvraagstatus voor {title}: {status}.",
  "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying.": "De Jellyseerr-aanvraag kon niet worden bevestigd. Controleer Aanvragen en vernieuw de status voordat je het opnieuw probeert.",
  "Jellyseerr could not be reached or the title could not be prepared. No request was submitted.": "Jellyseerr kon niet worden bereikt of de titel kon niet worden voorbereid. Er is geen aanvraag ingediend.",
  "Could not update your watchlist. Refresh and try again.": "Je kijklijst kon niet worden bijgewerkt. Vernieuw en probeer het opnieuw.",
  "Viewing saved in CineTrack.": "Kijkbeurt opgeslagen in CineTrack.",
  "Viewing and personal rating saved in CineTrack.": "Kijkbeurt en persoonlijke waardering opgeslagen in CineTrack.",
  "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again.": "De kijkbeurt is opgeslagen, maar de waardering kon niet worden bevestigd. Controleer je persoonlijke waardering voordat je deze opnieuw wijzigt.",
  "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.": "De kijkbeurt kon niet worden bevestigd. Controleer Geschiedenis voordat je het opnieuw probeert om een duplicaat te voorkomen.",
  "Could not prepare this title for logging. Check the connection and try again.": "Deze titel kon niet worden voorbereid om vast te leggen. Controleer de verbinding en probeer het opnieuw.",
  "Could not confirm the request status. Do not retry until Jellyseerr has been checked.": "De aanvraagstatus kon niet worden bevestigd. Probeer het pas opnieuw nadat Jellyseerr is gecontroleerd.",
  "Remove {title} from your {kind}? Viewing history and ratings will remain.": "{title} uit je {kind} verwijderen? Kijkgeschiedenis en waarderingen blijven behouden.",
  "Remove this viewing session? This cannot be undone.": "Deze kijkbeurt verwijderen? Dit kan niet ongedaan worden gemaakt.",
  "Remove your personal rating?": "Je persoonlijke waardering verwijderen?",
  "The request outcome is unknown. Refresh its status before trying again.": "De uitkomst van de aanvraag is onbekend. Vernieuw de status voordat je het opnieuw probeert.",
  "Jellyseerr request status: {status}.": "Jellyseerr-aanvraagstatus: {status}.",
  "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there.": "Kijkbeurt opgeslagen in CineTrack. Gebruik de Letterboxd-link om deze daar in je dagboek vast te leggen.",
  "Your changes have been saved.": "Je wijzigingen zijn opgeslagen.",
  "Could not confirm the Jellyseerr request. Refresh request status before retrying.": "De Jellyseerr-aanvraag kon niet worden bevestigd. Vernieuw de aanvraagstatus voordat je het opnieuw probeert.",
  "Could not save your change. Your data may have changed; refresh and try again.": "Je wijziging kon niet worden opgeslagen. Je gegevens zijn mogelijk gewijzigd; vernieuw en probeer het opnieuw.",
  "Availability could not be refreshed. Try again later.": "Beschikbaarheid kon niet worden vernieuwd. Probeer het later opnieuw.",
  "Viewing session removed.": "Kijkbeurt verwijderd.",
  "Could not remove the viewing. Refresh and try again.": "De kijkbeurt kon niet worden verwijderd. Vernieuw en probeer het opnieuw.",
  "Viewing session updated.": "Kijkbeurt bijgewerkt.",
  "Could not update the viewing. Refresh and try again.": "De kijkbeurt kon niet worden bijgewerkt. Vernieuw en probeer het opnieuw."
};
function Ae(r) {
  var e;
  return ((r == null ? void 0 : r.language) ?? ((e = r == null ? void 0 : r.locale) == null ? void 0 : e.language) ?? "en").toLowerCase().split(/[-_]/)[0];
}
function Te(r, e) {
  return Ae(r) === "nl" ? Ye[e] : e;
}
function Qe(r, e, t, i) {
  return Ae(r) === "nl" ? `${e} van ${t} titels gecontroleerd${i ? `; ${i} controles mislukt of verlopen` : ""}. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB.` : `Checked ${e} of ${t} titles${i ? `; ${i} checks failed or expired` : ""}. Results may be incomplete. Streaming data provided by JustWatch via TMDB.`;
}
function Xe(r, e = Date.now()) {
  const t = Date.parse(r.fetched_at);
  return !Number.isFinite(t) || e - t >= 720 * 60 * 1e3;
}
function et(r, e) {
  return r.callWS({ type: "cinetrack/v1/overview", config_entry_id: e });
}
async function tt(r, e, t) {
  return (await Se(r, "requests", e, t)).items;
}
async function me(r, e, t, i) {
  return (await r.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t
  })).items;
}
async function it(r, e, t) {
  return (await Se(r, "history/detailed", e, t)).items;
}
async function nt(r, e, t, i) {
  return (await r.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: e,
    profile_id: t,
    kind: i
  })).items;
}
async function rt(r, e, t, i, n = !1) {
  return (await r.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: e,
    media_type: t,
    external_id: i,
    refresh: n
  })).availability;
}
async function Se(r, e, t, i) {
  return r.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: t,
    profile_id: i
  });
}
const E = {
  watchlist: { tag: "cinetrack-watchlist-card", name: "CineTrack Watchlist", description: "Recently added watchlist titles." },
  recent: { tag: "cinetrack-recently-watched-card", name: "CineTrack Recently Watched", description: "Recent viewing sessions, including rewatches." },
  available: { tag: "cinetrack-subscriptions-card", name: "CineTrack Subscriptions", description: "Titles available through configured subscriptions." },
  random: { tag: "cinetrack-random-card", name: "CineTrack Random Recommendation", description: "Choose a random title from your library or watchlist." },
  requests: { tag: "cinetrack-requests-card", name: "CineTrack Pending Requests", description: "Local Jellyseerr request observations." }
}, at = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
function X(r) {
  if (!r || typeof r != "object" || typeof r.type != "string" || !Object.values(E).some((e) => r.type === `custom:${e.tag}`))
    throw new Error("Invalid CineTrack card type");
  if (r.title !== void 0 && (typeof r.title != "string" || r.title.length > 100))
    throw new Error("Title must be text of at most 100 characters");
  if (r.limit !== void 0 && (!Number.isInteger(r.limit) || r.limit < 1 || r.limit > 20))
    throw new Error("Limit must be an integer from 1 to 20");
  if (r.media_type !== void 0 && !["all", "movie", "tv"].includes(r.media_type))
    throw new Error("Invalid media type");
  if (r.source !== void 0 && !["both", "library", "watchlist"].includes(r.source))
    throw new Error("Invalid title source");
}
class ee extends x {
  setConfig(e) {
    X(e), this.config = { ...e };
  }
  updateField(e, t) {
    if (!this.config) return;
    const i = { ...this.config, [e]: e === "limit" ? Number(t) : t };
    try {
      X(i);
    } catch {
      return;
    }
    this.config = i, this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: i },
      bubbles: !0,
      composed: !0
    }));
  }
  render() {
    if (!this.config) return c;
    const e = this.config.type === `custom:${E.random.tag}`, t = (i) => Te(this.hass, i);
    return v`
      <label>${t("Title")}<input .value=${this.config.title ?? ""} maxlength="100"
        @change=${(i) => this.updateField("title", i.target.value)}></label>
      ${e ? c : v`<label>${t("Maximum items")}<input type="number" min="1" max="20" .value=${String(this.config.limit ?? 5)}
        @change=${(i) => this.updateField("limit", i.target.value)}></label>`}
      <label>${t("Media type")}<select .value=${this.config.media_type ?? "all"}
        @change=${(i) => this.updateField("media_type", i.target.value)}>
        <option value="all">${t("Movies and TV shows")}</option><option value="movie">${t("Movies")}</option><option value="tv">${t("TV shows")}</option>
      </select></label>
      ${e ? v`<label>${t("Choose from")}<select .value=${this.config.source ?? "both"}
        @change=${(i) => this.updateField("source", i.target.value)}>
        <option value="both">${t("Library and watchlist")}</option><option value="library">${t("Library")}</option><option value="watchlist">${t("Watchlist")}</option>
      </select></label>` : c}
    `;
  }
}
k(ee, "properties", { config: { state: !0 }, hass: { attribute: !1 } }), k(ee, "styles", fe`
    label { display: grid; gap: 5px; margin: 12px 0; color: var(--secondary-text-color); }
    input, select { font: inherit; color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 6px; padding: 8px; }
  `);
class te extends x {
  constructor() {
    super();
    k(this, "connection");
    k(this, "connected");
    k(this, "messageKey");
    k(this, "messageSummary");
    k(this, "generation", 0);
    k(this, "configChanged", !1);
    this.state = "loading", this.rows = [], this.message = "";
  }
  static getConfigElement() {
    return document.createElement("cinetrack-card-editor");
  }
  static getStubConfig() {
    return { limit: 5, media_type: "all" };
  }
  setConfig(t) {
    X(t), this.config = { ...t }, this.configChanged = !0, this.requestUpdate();
  }
  getCardSize() {
    return 4;
  }
  getGridOptions() {
    return { columns: 6, min_columns: 3, rows: "auto" };
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.load();
  }
  disconnectedCallback() {
    this.generation++, super.disconnectedCallback();
  }
  updated() {
    var t, i, n, a;
    (this.configChanged || this.connection !== ((t = this.hass) == null ? void 0 : t.connection) || this.connected !== ((i = this.hass) == null ? void 0 : i.connected)) && (this.configChanged = !1, this.connection = (n = this.hass) == null ? void 0 : n.connection, this.connected = (a = this.hass) == null ? void 0 : a.connected, this.load());
  }
  get kind() {
    return Object.keys(E).find((t) => {
      var i;
      return ((i = this.config) == null ? void 0 : i.type) === `custom:${E[t].tag}`;
    });
  }
  matchesFilter(t) {
    var i;
    return !((i = this.config) != null && i.media_type) || this.config.media_type === "all" || this.config.media_type === t.media_type;
  }
  async collections(t, i, n, a) {
    const [s, l] = await Promise.all([
      a !== "watchlist" ? me(t, i, n, "library") : Promise.resolve([]),
      a !== "library" ? me(t, i, n, "watchlist") : Promise.resolve([])
    ]);
    return [...new Map([...s, ...l].filter((o) => this.matchesFilter(o)).map((o) => [o.id, o])).values()];
  }
  async load() {
    const t = ++this.generation, i = this.hass, n = this.config;
    if (!(!i || !n || !this.isConnected)) {
      if (this.rows = [], this.message = "", this.messageKey = void 0, this.messageSummary = void 0, !i.connected) {
        this.state = "offline";
        return;
      }
      this.state = "loading";
      try {
        const s = (await i.callWS({ type: "config_entries/get", domain: "cinetrack" })).filter((p) => p.state === "loaded");
        if (s.length !== 1) throw new Error("CineTrack is not loaded");
        const l = s[0].entry_id, o = await et(i, l);
        if (t !== this.generation || !this.isConnected) return;
        const h = o.profile.id;
        let u = [], g = "", b, m;
        if (this.kind === "watchlist")
          u = (await nt(i, l, h, "watchlist")).filter((d) => this.matchesFilter(d.media)).map((d) => ({
            key: d.media.id,
            title: d.media.title,
            subtitle: "",
            subtitleKey: d.media.media_type === "tv" ? "TV show" : "Movie"
          }));
        else if (this.kind === "recent")
          u = (await it(i, l, h)).filter((d) => this.matchesFilter(d.media)).map((d) => {
            var _;
            return {
              key: d.viewing.id,
              title: d.media.title,
              subtitle: `${d.viewing.diary_date ?? new Date(d.viewing.watched_at).toLocaleDateString(((_ = i.locale) == null ? void 0 : _.language) ?? i.language)}${d.viewing.season !== null ? ` · S${d.viewing.season} E${d.viewing.episode}` : ""}`
            };
          });
        else if (this.kind === "requests")
          u = (await tt(i, l, h)).filter((d) => this.matchesFilter(d.media) && ["pending", "approved", "unknown"].includes(d.request.status)).map((d) => ({
            key: d.request.id,
            title: d.media.title,
            subtitle: "",
            subtitleKey: { pending: "Pending approval", approved: "Approved · availability not confirmed", unknown: "Outcome not confirmed" }[d.request.status]
          })), b = "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.";
        else {
          const p = await this.collections(i, l, h, this.kind === "random" ? n.source ?? "both" : "both");
          if (this.kind === "random") {
            const d = p[Math.floor(Math.random() * p.length)];
            u = d ? [{ key: d.id, title: d.title, subtitle: "", subtitleKey: d.media_type === "tv" ? "TV show" : "Movie" }] : [];
          } else {
            const _ = p.filter((A) => A.external_ids.some((K) => K.namespace === "tmdb")).slice(0, 40);
            let W = 0;
            for (let A = 0; A < _.length; A += 4) {
              if (t !== this.generation || !this.isConnected) return;
              const K = await Promise.all(_.slice(A, A + 4).map(async (T) => {
                const xe = T.external_ids.find((H) => H.namespace === "tmdb");
                try {
                  const H = await rt(i, l, T.media_type, xe.value);
                  if (Xe(H))
                    return W++, null;
                  const ae = H.providers.filter((N) => N.included_in_subscription && N.categories.includes("subscription"));
                  return ae.length ? { key: T.id, title: T.title, subtitle: ae.map((N) => N.name).join(", ") } : null;
                } catch {
                  return W++, null;
                }
              }));
              u.push(...K.filter((T) => T !== null));
            }
            m = { checked: _.length, total: p.length, failures: W };
          }
        }
        if (t !== this.generation || !this.isConnected) return;
        this.rows = u.slice(0, n.limit ?? 5), this.messageKey = b, this.messageSummary = m, this.message = g, this.state = "ready";
      } catch {
        if (t !== this.generation || !this.isConnected) return;
        this.state = "error", this.messageKey = "CineTrack could not be loaded. Check the integration and administrator access.", this.message = this.messageKey;
      }
    }
  }
  render() {
    if (!this.config) return c;
    const t = (a) => Te(this.hass, a), i = this.config.title || t(E[this.kind].name), n = this.messageKey ? t(this.messageKey) : this.messageSummary ? Qe(this.hass, this.messageSummary.checked, this.messageSummary.total, this.messageSummary.failures) : this.message;
    return v`<ha-card>
      <h2>${i}</h2>
      ${this.state === "loading" ? v`<p role="status">${t("Loading CineTrack…")}</p>` : c}
      ${this.state === "offline" ? v`<p role="status">${t("Home Assistant is disconnected.")}</p>` : c}
      ${this.state === "error" ? v`<p role="alert">${n}</p>` : c}
      ${this.state === "ready" ? v`
        ${this.rows.length ? v`<ul>${this.rows.map((a) => v`<li><strong>${a.title}</strong><span class="subtitle">${a.subtitleKey ? t(a.subtitleKey) : a.subtitle}</span></li>`)}</ul>` : v`<p>${t(this.kind === "available" ? "No confirmed subscription matches to show." : "No matching titles to show.")}</p>`}
        ${n ? v`<p>${n}</p>` : c}
        ${this.kind === "available" ? v`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${at} alt="The Movie Database"></a> · ${t("This product uses the TMDB API but is not endorsed or certified by TMDB.")} ${t("Powered by")} <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.</p>` : c}
      ` : c}
      <div class="actions"><a href="/cinetrack">${t("Open CineTrack")}</a><button type="button" @click=${this.load}>${t(this.kind === "random" ? "Choose again" : "Refresh")}</button></div>
    </ha-card>`;
  }
}
k(te, "properties", { hass: { attribute: !1 }, config: { state: !0 }, state: { state: !0 }, rows: { state: !0 }, message: { state: !0 } }), k(te, "styles", fe`
    :host { display: block; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
    ha-card { padding: 16px; }
    h2 { font-size: 1.1rem; margin: 0 0 12px; }
    ul { list-style: none; padding: 0; margin: 0; }
    li { padding: 9px 0; border-top: 1px solid var(--divider-color); overflow-wrap: anywhere; }
    .subtitle, p { display: block; color: var(--secondary-text-color); font-size: .85rem; margin: 4px 0; line-height: 1.4; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 12px; }
    a { color: var(--primary-color); }
    .attribution img { width: 100px; height: auto; vertical-align: middle; }
    button { font: inherit; color: var(--primary-color); background: transparent; border: 1px solid var(--divider-color); border-radius: 6px; padding: 7px 10px; cursor: pointer; }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  `);
customElements.get("cinetrack-card-editor") || customElements.define("cinetrack-card-editor", ee);
const J = window;
J.customCards ?? (J.customCards = []);
for (const r of Object.values(E))
  customElements.get(r.tag) || customElements.define(r.tag, class extends te {
  }), J.customCards.some((e) => e.type === r.tag) || J.customCards.push({ type: r.tag, name: r.name, description: r.description, preview: !1 });
