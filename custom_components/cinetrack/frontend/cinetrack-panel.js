var rt = Object.defineProperty;
var ot = (o, e, t) => e in o ? rt(o, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : o[e] = t;
var g = (o, e, t) => ot(o, typeof e != "symbol" ? e + "" : e, t);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const V = globalThis, le = V.ShadowRoot && (V.ShadyCSS === void 0 || V.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ce = Symbol(), He = /* @__PURE__ */ new WeakMap();
let Je = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== ce) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (le && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = He.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && He.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const nt = (o) => new Je(typeof o == "string" ? o : o + "", void 0, ce), U = (o, ...e) => {
  const t = o.length === 1 ? o[0] : e.reduce((i, a, s) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + o[s + 1], o[0]);
  return new Je(t, o, ce);
}, lt = (o, e) => {
  if (le) o.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), a = V.litNonce;
    a !== void 0 && i.setAttribute("nonce", a), i.textContent = t.cssText, o.appendChild(i);
  }
}, ze = le ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return nt(t);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ct, defineProperty: dt, getOwnPropertyDescriptor: ht, getOwnPropertyNames: pt, getOwnPropertySymbols: ut, getPrototypeOf: vt } = Object, w = globalThis, Ne = w.trustedTypes, mt = Ne ? Ne.emptyScript : "", Z = w.reactiveElementPolyfillSupport, H = (o, e) => o, ie = { toAttribute(o, e) {
  switch (e) {
    case Boolean:
      o = o ? mt : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, e) {
  let t = o;
  switch (e) {
    case Boolean:
      t = o !== null;
      break;
    case Number:
      t = o === null ? null : Number(o);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(o);
      } catch {
        t = null;
      }
  }
  return t;
} }, Ke = (o, e) => !ct(o, e), Le = { attribute: !0, type: String, converter: ie, reflect: !1, useDefault: !1, hasChanged: Ke };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), w.litPropertyMetadata ?? (w.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let T = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Le) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), a = this.getPropertyDescriptor(e, i, t);
      a !== void 0 && dt(this.prototype, e, a);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: a, set: s } = ht(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: a, set(r) {
      const n = a == null ? void 0 : a.call(this);
      s == null || s.call(this, r), this.requestUpdate(e, n, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Le;
  }
  static _$Ei() {
    if (this.hasOwnProperty(H("elementProperties"))) return;
    const e = vt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(H("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(H("properties"))) {
      const t = this.properties, i = [...pt(t), ...ut(t)];
      for (const a of i) this.createProperty(a, t[a]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, a] of t) this.elementProperties.set(i, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const a = this._$Eu(t, i);
      a !== void 0 && this._$Eh.set(a, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const a of i) t.unshift(ze(a));
    } else e !== void 0 && t.push(ze(e));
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
    return lt(e, this.constructor.elementStyles), e;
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
    var s;
    const i = this.constructor.elementProperties.get(e), a = this.constructor._$Eu(e, i);
    if (a !== void 0 && i.reflect === !0) {
      const r = (((s = i.converter) == null ? void 0 : s.toAttribute) !== void 0 ? i.converter : ie).toAttribute(t, i.type);
      this._$Em = e, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var s, r;
    const i = this.constructor, a = i._$Eh.get(e);
    if (a !== void 0 && this._$Em !== a) {
      const n = i.getPropertyOptions(a), c = typeof n.converter == "function" ? { fromAttribute: n.converter } : ((s = n.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? n.converter : ie;
      this._$Em = a;
      const h = c.fromAttribute(t, n.type);
      this[a] = h ?? ((r = this._$Ej) == null ? void 0 : r.get(a)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, a = !1, s) {
    var r;
    if (e !== void 0) {
      const n = this.constructor;
      if (a === !1 && (s = this[e]), i ?? (i = n.getPropertyOptions(e)), !((i.hasChanged ?? Ke)(s, t) || i.useDefault && i.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(n._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: a, wrapped: s }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), s !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), a === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [s, r] of this._$Ep) this[s] = r;
        this._$Ep = void 0;
      }
      const a = this.constructor.elementProperties;
      if (a.size > 0) for (const [s, r] of a) {
        const { wrapped: n } = r, c = this[s];
        n !== !0 || this._$AL.has(s) || c === void 0 || this.C(s, void 0, r, c);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((a) => {
        var s;
        return (s = a.hostUpdate) == null ? void 0 : s.call(a);
      }), this.update(t)) : this._$EM();
    } catch (a) {
      throw e = !1, this._$EM(), a;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var a;
      return (a = i.hostUpdated) == null ? void 0 : a.call(i);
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
T.elementStyles = [], T.shadowRootOptions = { mode: "open" }, T[H("elementProperties")] = /* @__PURE__ */ new Map(), T[H("finalized")] = /* @__PURE__ */ new Map(), Z == null || Z({ ReactiveElement: T }), (w.reactiveElementVersions ?? (w.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const z = globalThis, Oe = (o) => o, F = z.trustedTypes, Ue = F ? F.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, Xe = "$lit$", $ = `lit$${Math.random().toFixed(9).slice(2)}$`, et = "?" + $, yt = `<${et}>`, M = document, N = () => M.createComment(""), L = (o) => o === null || typeof o != "object" && typeof o != "function", de = Array.isArray, gt = (o) => de(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", Y = `[ 	
\f\r]`, P = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Be = /-->/g, We = />/g, A = RegExp(`>|${Y}(?:([^\\s"'>=/]+)(${Y}*=${Y}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ve = /'/g, qe = /"/g, tt = /^(?:script|style|textarea|title)$/i, bt = (o) => (e, ...t) => ({ _$litType$: o, strings: e, values: t }), l = bt(1), D = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), Fe = /* @__PURE__ */ new WeakMap(), E = M.createTreeWalker(M, 129);
function it(o, e) {
  if (!de(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ue !== void 0 ? Ue.createHTML(e) : e;
}
const ft = (o, e) => {
  const t = o.length - 1, i = [];
  let a, s = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = P;
  for (let n = 0; n < t; n++) {
    const c = o[n];
    let h, v, p = -1, m = 0;
    for (; m < c.length && (r.lastIndex = m, v = r.exec(c), v !== null); ) m = r.lastIndex, r === P ? v[1] === "!--" ? r = Be : v[1] !== void 0 ? r = We : v[2] !== void 0 ? (tt.test(v[2]) && (a = RegExp("</" + v[2], "g")), r = A) : v[3] !== void 0 && (r = A) : r === A ? v[0] === ">" ? (r = a ?? P, p = -1) : v[1] === void 0 ? p = -2 : (p = r.lastIndex - v[2].length, h = v[1], r = v[3] === void 0 ? A : v[3] === '"' ? qe : Ve) : r === qe || r === Ve ? r = A : r === Be || r === We ? r = P : (r = A, a = void 0);
    const y = r === A && o[n + 1].startsWith("/>") ? " " : "";
    s += r === P ? c + yt : p >= 0 ? (i.push(h), c.slice(0, p) + Xe + c.slice(p) + $ + y) : c + $ + (p === -2 ? n : y);
  }
  return [it(o, s + (o[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class O {
  constructor({ strings: e, _$litType$: t }, i) {
    let a;
    this.parts = [];
    let s = 0, r = 0;
    const n = e.length - 1, c = this.parts, [h, v] = ft(e, t);
    if (this.el = O.createElement(h, i), E.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (a = E.nextNode()) !== null && c.length < n; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const p of a.getAttributeNames()) if (p.endsWith(Xe)) {
          const m = v[r++], y = a.getAttribute(p).split($), b = /([.?@])?(.*)/.exec(m);
          c.push({ type: 1, index: s, name: b[2], strings: y, ctor: b[1] === "." ? wt : b[1] === "?" ? xt : b[1] === "@" ? _t : j }), a.removeAttribute(p);
        } else p.startsWith($) && (c.push({ type: 6, index: s }), a.removeAttribute(p));
        if (tt.test(a.tagName)) {
          const p = a.textContent.split($), m = p.length - 1;
          if (m > 0) {
            a.textContent = F ? F.emptyScript : "";
            for (let y = 0; y < m; y++) a.append(p[y], N()), E.nextNode(), c.push({ type: 2, index: ++s });
            a.append(p[m], N());
          }
        }
      } else if (a.nodeType === 8) if (a.data === et) c.push({ type: 2, index: s });
      else {
        let p = -1;
        for (; (p = a.data.indexOf($, p + 1)) !== -1; ) c.push({ type: 7, index: s }), p += $.length - 1;
      }
      s++;
    }
  }
  static createElement(e, t) {
    const i = M.createElement("template");
    return i.innerHTML = e, i;
  }
}
function R(o, e, t = o, i) {
  var r, n;
  if (e === D) return e;
  let a = i !== void 0 ? (r = t._$Co) == null ? void 0 : r[i] : t._$Cl;
  const s = L(e) ? void 0 : e._$litDirective$;
  return (a == null ? void 0 : a.constructor) !== s && ((n = a == null ? void 0 : a._$AO) == null || n.call(a, !1), s === void 0 ? a = void 0 : (a = new s(o), a._$AT(o, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = a : t._$Cl = a), a !== void 0 && (e = R(o, a._$AS(o, e.values), a, i)), e;
}
class $t {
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
    const { el: { content: t }, parts: i } = this._$AD, a = ((e == null ? void 0 : e.creationScope) ?? M).importNode(t, !0);
    E.currentNode = a;
    let s = E.nextNode(), r = 0, n = 0, c = i[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let h;
        c.type === 2 ? h = new B(s, s.nextSibling, this, e) : c.type === 1 ? h = new c.ctor(s, c.name, c.strings, this, e) : c.type === 6 && (h = new kt(s, this, e)), this._$AV.push(h), c = i[++n];
      }
      r !== (c == null ? void 0 : c.index) && (s = E.nextNode(), r++);
    }
    return E.currentNode = M, a;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class B {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, a) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = a, this._$Cv = (a == null ? void 0 : a.isConnected) ?? !0;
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
    e = R(this, e, t), L(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== D && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : gt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && L(this._$AH) ? this._$AA.nextSibling.data = e : this.T(M.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var s;
    const { values: t, _$litType$: i } = e, a = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = O.createElement(it(i.h, i.h[0]), this.options)), i);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === a) this._$AH.p(t);
    else {
      const r = new $t(a, this), n = r.u(this.options);
      r.p(t), this.T(n), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = Fe.get(e.strings);
    return t === void 0 && Fe.set(e.strings, t = new O(e)), t;
  }
  k(e) {
    de(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, a = 0;
    for (const s of e) a === t.length ? t.push(i = new B(this.O(N()), this.O(N()), this, this.options)) : i = t[a], i._$AI(s), a++;
    a < t.length && (this._$AR(i && i._$AB.nextSibling, a), t.length = a);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const a = Oe(e).nextSibling;
      Oe(e).remove(), e = a;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class j {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, a, s) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = a, this.options = s, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(e, t = this, i, a) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) e = R(this, e, t, 0), r = !L(e) || e !== this._$AH && e !== D, r && (this._$AH = e);
    else {
      const n = e;
      let c, h;
      for (e = s[0], c = 0; c < s.length - 1; c++) h = R(this, n[i + c], t, c), h === D && (h = this._$AH[c]), r || (r = !L(h) || h !== this._$AH[c]), h === d ? e = d : e !== d && (e += (h ?? "") + s[c + 1]), this._$AH[c] = h;
    }
    r && !a && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class wt extends j {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class xt extends j {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class _t extends j {
  constructor(e, t, i, a, s) {
    super(e, t, i, a, s), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = R(this, e, t, 0) ?? d) === D) return;
    const i = this._$AH, a = e === d && i !== d || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, s = e !== d && (i === d || a);
    a && this.element.removeEventListener(this.name, this, i), s && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class kt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    R(this, e);
  }
}
const G = z.litHtmlPolyfillSupport;
G == null || G(O, B), (z.litHtmlVersions ?? (z.litHtmlVersions = [])).push("3.3.3");
const St = (o, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let a = i._$litPart$;
  if (a === void 0) {
    const s = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = a = new B(e.insertBefore(N(), s), s, void 0, t ?? {});
  }
  return a._$AI(o), a;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const C = globalThis;
class x extends T {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = St(t, this.renderRoot, this.renderOptions);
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
    return D;
  }
}
var Ge;
x._$litElement$ = !0, x.finalized = !0, (Ge = C.litElementHydrateSupport) == null || Ge.call(C, { LitElement: x });
const J = C.litElementPolyfillSupport;
J == null || J({ LitElement: x });
(C.litElementVersions ?? (C.litElementVersions = [])).push("4.2.2");
const At = U`
  :host {
    display: block;
    color: var(--primary-text-color);
    background: var(--primary-background-color);
    font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    min-height: 100%;
  }

  button {
    color: inherit;
    font: inherit;
  }
`;
function ae(o, e = Date.now()) {
  const t = Date.parse(o.fetched_at);
  return !Number.isFinite(t) || e - t >= 720 * 60 * 1e3;
}
function Et(o, e) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: e });
}
async function je(o, e, t, i) {
  return (await o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t
  })).items;
}
async function Ct(o, e, t) {
  return (await at(o, "media/list", e, t)).items;
}
async function Mt(o, e, t) {
  return (await at(o, "history/detailed", e, t)).items;
}
async function Qe(o, e, t, i) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: e,
    profile_id: t,
    kind: i
  })).items;
}
async function Tt(o, e, t, i) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: e,
    profile_id: t,
    media_id: i
  });
}
async function Ze(o, e, t, i, a) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: e,
    profile_id: t,
    media_type: i,
    namespace: a.namespace,
    external_id: a.value
  });
}
async function It(o, e, t, i, a = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: e,
    media_type: t,
    query: i,
    page: a
  })).metadata;
}
async function Ye(o, e, t, i) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: e,
    media_type: t,
    external_id: i
  })).metadata;
}
async function K(o, e, t, i, a = !1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: e,
    media_type: t,
    external_id: i,
    refresh: a
  })).availability;
}
async function at(o, e, t, i) {
  return o.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: t,
    profile_id: i
  });
}
async function f(o, e, t, i, a, s) {
  return o.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: t,
    profile_id: i,
    expected_revision: a,
    ...s
  });
}
function q(o, e = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${e}${o}`;
}
function I(o) {
  var t;
  const e = (t = o.external_ids) == null ? void 0 : t.find((i) => i.namespace === "tmdb");
  return { ...o, external_id: e == null ? void 0 : e.value };
}
function st(o) {
  const e = new Date(o), t = e.getTimezoneOffset() * 6e4;
  return new Date(e.getTime() - t).toISOString().slice(0, 16);
}
class se extends x {
  constructor() {
    super(), this.compact = !1;
  }
  select() {
    this.media && this.dispatchEvent(new CustomEvent("select-media", {
      detail: { media: this.media },
      bubbles: !0,
      composed: !0
    }));
  }
  render() {
    var i;
    if (!this.media) return d;
    const e = q(this.media.poster_path), t = (i = this.media.release_date) == null ? void 0 : i.slice(0, 4);
    return l`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster">
        <ha-icon icon="mdi:movie-open-outline"></ha-icon>
        ${e ? l`<img src=${e} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${(a) => a.currentTarget.hidden = !0}>` : d}
        ${this.status ? l`<span class="status">${this.status}</span>` : d}
      </div>
      <h3>${this.media.title}</h3>
      <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${t ? ` · ${t}` : ""}</p>
      ${!this.compact && this.media.overview ? l`<p class="overview">${this.media.overview}</p>` : d}
    </button>`;
  }
}
g(se, "properties", {
  media: { attribute: !1 },
  status: { type: String },
  compact: { type: Boolean }
}), g(se, "styles", U`
    :host { display: block; min-width: 0; color: var(--primary-text-color); }
    button { width: 100%; padding: 0; border: 0; text-align: left; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .poster { position: relative; aspect-ratio: 2 / 3; display: grid; place-items: center; overflow: hidden; border-radius: var(--ha-card-border-radius, 12px); background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); border: 1px solid var(--divider-color); }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 36px; }
    .status { position: absolute; left: 8px; bottom: 8px; padding: 5px 8px; border-radius: 20px; color: var(--primary-text-color); background: var(--card-background-color); font-size: .72rem; }
    h3 { margin: 10px 0 3px; font-size: .95rem; line-height: 1.3; overflow-wrap: anywhere; }
    p { margin: 0; color: var(--secondary-text-color); font-size: .8rem; }
    .overview { margin-top: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.35; }
    button:hover h3 { color: var(--primary-color); }
    button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; border-radius: 8px; }
  `);
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", se);
const Dt = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class re extends x {
  constructor() {
    super(), this.busy = !1;
  }
  emit(e) {
    this.dispatchEvent(new CustomEvent("tracking-action", {
      detail: e,
      bubbles: !0,
      composed: !0
    }));
  }
  async setRating(e) {
    e.preventDefault();
    const t = e.currentTarget;
    this.emit({ action: "rating", value: Number(new FormData(t).get("rating")) });
  }
  async recordViewing(e) {
    var n, c, h;
    e.preventDefault();
    const t = e.currentTarget, i = new FormData(t), a = String(i.get("watched_at")), s = String(i.get("season") ?? ""), r = String(i.get("episode") ?? "");
    if (((n = this.media) == null ? void 0 : n.media_type) === "tv" && s === "" != (r === "")) {
      const v = t.querySelectorAll("[name=season], [name=episode]");
      v.forEach((p) => p.setCustomValidity("Enter both season and episode, or leave both blank.")), (c = v[0]) == null || c.reportValidity(), v.forEach((p) => p.setCustomValidity(""));
      return;
    }
    this.emit({
      action: "record-viewing",
      watchedAt: new Date(a).toISOString(),
      ...((h = this.media) == null ? void 0 : h.media_type) === "tv" && s !== "" && r !== "" ? { season: Number(s), episode: Number(r) } : {}
    });
  }
  async setProgress(e) {
    e.preventDefault();
    const t = new FormData(e.currentTarget);
    this.emit({
      action: "progress",
      season: Number(t.get("season")),
      episode: Number(t.get("episode"))
    });
  }
  render() {
    var k, S, he, pe, ue, ve, me, ye, ge, be, fe, $e, we, xe, _e, ke, Se, Ae, Ee, Ce, Me, Te, Ie, De, Re;
    if (!this.media) return d;
    const e = (k = this.metadata) == null ? void 0 : k.summary, t = (e == null ? void 0 : e.title) ?? this.media.title, i = e == null ? void 0 : e.overview, a = q((e == null ? void 0 : e.poster_path) ?? this.media.poster_path), s = q((e == null ? void 0 : e.backdrop_path) ?? this.media.backdrop_path, "w500"), r = (S = this.local) == null ? void 0 : S.media.id, n = (e == null ? void 0 : e.release_date) ?? this.media.release_date, c = (e == null ? void 0 : e.reference.external_id.value) ?? this.media.external_id, h = c && /^\d{1,12}$/.test(c) ? `https://www.themoviedb.org/${this.media.media_type}/${c}` : void 0, v = this.media.media_type === "movie" ? !!((he = this.local) != null && he.viewings.length) : !!((pe = this.local) != null && pe.viewings.some(
      (u) => u.season === null && u.episode === null
    )), p = (ue = this.local) == null ? void 0 : ue.progress, m = (ve = this.availability) == null ? void 0 : ve.providers.some(
      (u) => u.categories.includes("subscription")
    ), y = (me = this.availability) == null ? void 0 : me.providers.some(
      (u) => u.categories.includes("free") || u.categories.includes("free_with_ads")
    ), b = (ye = this.availability) == null ? void 0 : ye.providers.some(
      (u) => u.categories.includes("rent") || u.categories.includes("buy")
    ), Q = (ge = this.availability) == null ? void 0 : ge.providers.some(
      (u) => u.included_in_subscription
    ), _ = this.availability ? ae(this.availability) : !1;
    return l`
      ${s ? l`<img class="backdrop" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer">` : d}
      <div class="hero">
        ${a ? l`<img class="poster" src=${a} alt="Poster for ${t}" loading="lazy" referrerpolicy="no-referrer">` : l`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${n ? ` · ${n.slice(0, 4)}` : ""}${v ? " · Watched" : ""}</div>
          <h1>${t}</h1>
          <p>${i || "No overview is available for this title."}</p>
          ${(be = this.metadata) != null && be.genres.length ? l`<div class="genres">${this.metadata.genres.map((u) => l`<span class="chip">${u.name}</span>`)}</div>` : d}
          <div class="metadata-line">
            ${this.media.media_type === "tv" && p ? l`<span>Currently watching · Season ${p.season}, episode ${p.episode}</span>` : this.media.media_type === "tv" && !v ? l`<span>${(fe = this.local) != null && fe.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>` : d}
            ${this.media.media_type === "tv" && (($e = this.local) != null && $e.viewings.length) ? l`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : d}
            ${h ? l`<a href=${h} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : d}
          </div>
        </div>
      </div>
      <div class="sections">
        <section class="availability" aria-label="Streaming availability">
          <h2>Where to watch</h2>
          <p class="muted availability-status">Region: ${((we = this.availability) == null ? void 0 : we.region) ?? "your configured region"}</p>
          ${this.availabilityState === "loading" ? l`<p role="status">Checking provider availability…</p>` : d}
          ${this.availabilityState === "error" ? l`<p class="muted" role="alert">${this.availabilityError ?? "Availability could not be checked. Try again."}</p>` : d}
          ${this.availabilityState === "idle" && !c ? l`<p class="muted">This title has no TMDB reference, so availability has not been checked.</p>` : d}
          ${this.availabilityState === "ready" && _ ? l`<p class="muted availability-status" role="status">Last checked ${new Date(this.availability.fetched_at).toLocaleString()}. This availability data may be out of date.</p>` : d}
          ${this.availabilityState === "ready" && ((xe = this.availability) != null && xe.providers.length) ? l`
              <p class="muted availability-status">
                ${_ ? "Provider listings are shown from the last check and need refreshing." : Q ? "Available through a configured subscription." : m ? "Subscription services are available, but none match your subscriptions." : y ? "Free options are available." : b ? "Only rental or purchase options are listed." : "Provider information is available."}
              </p>
              <div class="availability-list">
                ${this.availability.providers.map(
      (u) => this.renderProvider(u, _)
    )}
              </div>
              ${this.availability.link ? l`<a href=${this.availability.link} target="_blank" rel="noopener noreferrer">View options on TMDB ↗</a>` : d}
            ` : this.availabilityState === "ready" ? l`<p class="muted">${_ ? "No providers were listed at the last check; refresh to confirm." : `No known availability in ${(_e = this.availability) == null ? void 0 : _e.region}.`}</p>` : d}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !c}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${this.availabilityState === "ready" ? "Refresh availability" : "Check availability"}
          </button>
          <p class="muted small">Streaming availability data provided by <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. Regional listings can be incomplete or change over time.</p>
        </section>
        <section>
          <h2>Your tracking</h2>
          ${r ? d : l`<p class="muted">Add this title to your CineTrack library to start tracking it.</p>`}
          <div class="actions">
            <button class="action ${(ke = this.local) != null && ke.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var u;
      return this.emit({ action: "collection", kind: "library", present: !((u = this.local) != null && u.in_library) });
    }}>
              ${(Se = this.local) != null && Se.in_library ? "Remove from library" : "Add to library"}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var u;
      return this.emit({ action: "collection", kind: "watchlist", present: !((u = this.local) != null && u.in_watchlist) });
    }}>
              ${(Ae = this.local) != null && Ae.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          ${r ? l`
            <p class="muted">${(Ee = this.local) != null && Ee.in_library ? "In your library" : "Not in your library"} · ${(Ce = this.local) != null && Ce.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${(Me = this.local) != null && Me.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (u, W) => W + 1).map((u) => {
      var W, Pe;
      return l`<option value=${u} ?selected=${u === (((Pe = (W = this.local) == null ? void 0 : W.rating) == null ? void 0 : Pe.value) ?? 10)}>${u / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${(Te = this.local) != null && Te.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${(Ie = this.local) != null && Ie.rating ? l`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : d}
          ` : d}
        </section>
        ${this.media.media_type === "tv" && r ? l`
          <section>
            <h2>TV progress</h2>
            <p class="muted">${p ? `Currently watching · Season ${p.season}, episode ${p.episode}` : "Unstarted · progress is tracked separately from watched episodes."}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>Season<input name="season" type="number" min="0" max="10000" required .value=${String((p == null ? void 0 : p.season) ?? 0)}></label>
                <label>Episode<input name="episode" type="number" min="1" max="10000" required .value=${String((p == null ? void 0 : p.episode) ?? 1)}></label>
                <button class="action" ?disabled=${this.busy} type="submit">Save progress</button>
              </div>
            </form>
            <p class="muted small">Completed and paused states are not supported by the tracking model.</p>
          </section>` : d}
        ${r ? l`
          <section>
            <h2>Record a viewing</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${st((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? l`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : d}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${(De = this.local) != null && De.viewings.length ? l`<div class="history">${this.local.viewings.map((u) => l`<div class="viewing"><span class="small">${new Date(u.watched_at).toLocaleString()}${u.season !== null ? ` · S${u.season} E${u.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: u.id })}>Remove</button></div>`)}</div>` : l`<p class="muted">No viewings recorded.</p>`}
          </section>` : d}
      </div>
      ${this.metadata ? l`<section><h2>Cast & crew</h2><p>${this.metadata.cast.slice(0, 8).map((u) => u.role ? `${u.name} as ${u.role}` : u.name).join(" · ") || "No cast information available."}</p><p class="muted small">${this.metadata.crew.slice(0, 4).map((u) => u.role ? `${u.name} · ${u.role}` : u.name).join(" · ")}</p></section>` : d}
      ${(Re = this.metadata) != null && Re.recommendations.length ? l`<section><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((u) => l`<cinetrack-media-tile .media=${{ ...u, external_id: u.reference.external_id.value }} compact></cinetrack-media-tile>`)}</div></section>` : d}
      ${this.metadata ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Dt} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : d}
    `;
  }
  renderProvider(e, t) {
    const a = [
      ["subscription", "Subscription"],
      ["free", "Free"],
      ["free_with_ads", "Free with ads"],
      ["rent", "Rent"],
      ["buy", "Buy"]
    ].filter(([r]) => e.categories.includes(r)), s = q(e.logo_path, "w92");
    return l`<div class="availability-provider">
      ${s ? l`<img class="provider-logo" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer">` : d}
      <div>
        <strong>${e.name}</strong>
        ${e.included_in_subscription ? l`<div class="small subscription-match">${t ? "Matched to your subscription when checked" : "Included in your subscription"}</div>` : e.categories.includes("subscription") ? l`<div class="small muted">Not in your configured subscriptions</div>` : d}
        <div class="provider-categories">${a.map(([, r]) => l`<span class="category">${r}</span>`)}</div>
      </div>
    </div>`;
  }
}
g(re, "properties", {
  media: { attribute: !1 },
  local: { attribute: !1 },
  metadata: { attribute: !1 },
  availability: { attribute: !1 },
  availabilityState: { type: String },
  availabilityError: { type: String },
  busy: { type: Boolean }
}), g(re, "styles", U`
    :host { display: block; color: var(--primary-text-color); }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .backdrop { width: 100%; max-height: 260px; aspect-ratio: 3.8 / 1; object-fit: cover; border-radius: 14px; background: var(--secondary-background-color, var(--card-background-color)); }
    .hero { display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: 28px; margin: -36px 22px 0; position: relative; }
    .poster { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; border: 1px solid var(--divider-color); background: var(--secondary-background-color, var(--card-background-color)); }
    .poster-empty { display: grid; place-items: center; color: var(--secondary-text-color); }
    .hero-copy { padding-top: 48px; }
    .eyebrow, .muted { color: var(--secondary-text-color); }
    h2 { font-size: 1.15rem; margin: 0 0 14px; }
    h3 { margin: 0 0 10px; }
    .metadata-line { display: flex; flex-wrap: wrap; gap: 8px 14px; margin: 12px 0; color: var(--secondary-text-color); font-size: .9rem; }
    .genres { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 14px; }
    .recommendations { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 14px; margin-top: 12px; }
    .chip { border-radius: 99px; padding: 5px 10px; background: var(--secondary-background-color, var(--card-background-color)); font-size: .8rem; }
    .sections { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 30px 0; }
    section { border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); padding: 18px; min-width: 0; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .action { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 8px 12px; }
    .action.primary { border-color: var(--primary-color); background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
    .fields { display: flex; gap: 10px; flex-wrap: wrap; align-items: end; margin: 12px 0; }
    label { display: grid; gap: 5px; font-size: .82rem; color: var(--secondary-text-color); }
    input, select { border: 1px solid var(--input-idle-line-color, var(--divider-color)); border-radius: 7px; background: var(--card-background-color); min-height: 38px; padding: 7px 9px; }
    input[type="number"] { width: 86px; }
    input[type="datetime-local"] { min-width: 210px; }
    .history { display: grid; gap: 10px; margin-top: 12px; }
    .viewing { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-top: 1px solid var(--divider-color); padding-top: 10px; }
    .small { font-size: .84rem; }
    .attribution { color: var(--secondary-text-color); font-size: .78rem; margin-top: 24px; }
    .attribution img { display: inline-block; vertical-align: middle; width: 120px; height: auto; margin-right: 7px; }
    .availability-list { display: grid; gap: 10px; margin: 14px 0; }
    .availability-provider { display: flex; align-items: center; gap: 10px; padding: 10px; border: 1px solid var(--divider-color); border-radius: 8px; }
    .provider-logo { width: 36px; height: 36px; object-fit: cover; border-radius: 7px; }
    .provider-categories { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 5px; }
    .category { border-radius: 99px; padding: 3px 8px; background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); font-size: .76rem; }
    .subscription-match { color: var(--success-color, var(--primary-color)); }
    .availability-status { margin: 8px 0; }
    a { color: var(--primary-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (max-width: 560px) {
      .hero { grid-template-columns: 110px minmax(0, 1fr); gap: 14px; margin: -24px 12px 0; }
      .hero-copy { padding-top: 28px; }
      .sections { grid-template-columns: 1fr; margin-top: 20px; }
      .backdrop { max-height: 160px; }
      input[type="datetime-local"] { min-width: 0; width: 100%; }
    }
  `);
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", re);
class oe extends x {
  constructor() {
    super(), this.busy = !1, this.editing = !1;
  }
  emit(e, t = {}) {
    this.dispatchEvent(new CustomEvent(e, { detail: t, bubbles: !0, composed: !0 }));
  }
  save(e) {
    e.preventDefault();
    const t = new FormData(e.currentTarget).get("watched_at");
    typeof t != "string" || !t || (this.emit("edit-viewing", {
      viewingId: this.item.viewing.id,
      watchedAt: new Date(t).toISOString()
    }), this.editing = !1);
  }
  render() {
    if (!this.item) return d;
    const { viewing: e, media: t, rating: i } = this.item;
    return l`<article>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: I(t) })}>${t.title}</button>
        <div class="meta">${t.media_type === "movie" ? "Movie" : "TV show"} · ${new Date(e.watched_at).toLocaleString()}${e.season !== null ? ` · Season ${e.season}, episode ${e.episode}` : ""}${i ? ` · ${i.value / 2} / 5 stars` : ""}</div>
      </div>
      <div class="actions">
        <button class="action" ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}>Edit</button>
        <button class="action" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: e.id })}>Remove</button>
      </div>
      ${this.editing ? l`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${st(e.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>Cancel</button>
      </form>` : d}
    </article>`;
  }
}
g(oe, "properties", {
  item: { attribute: !1 },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), g(oe, "styles", U`
    :host { display: block; }
    article { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
    button, input { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .title { background: transparent; border: 0; color: var(--primary-color); padding: 0; text-align: left; font-weight: 600; }
    .meta { color: var(--secondary-text-color); font-size: .84rem; margin-top: 5px; }
    .actions { display: flex; gap: 6px; }
    .action { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: 7px; padding: 7px 10px; }
    form { grid-column: 1 / -1; display: flex; gap: 8px; align-items: end; flex-wrap: wrap; }
    label { display: grid; gap: 4px; color: var(--secondary-text-color); font-size: .8rem; }
    input { min-height: 36px; border: 1px solid var(--divider-color); border-radius: 6px; padding: 6px; background: var(--card-background-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (max-width: 480px) { article { grid-template-columns: 1fr; } }
  `);
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", oe);
const X = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" }
], Rt = {
  availability: {
    title: "Find where to watch",
    text: "Streaming availability is not available yet.",
    icon: "mdi:television-play"
  },
  requests: {
    title: "Keep track of requests",
    text: "Requests are not available yet.",
    icon: "mdi:inbox-arrow-down-outline"
  },
  settings: {
    title: "CineTrack settings",
    text: "Manage integration options in Home Assistant under Settings › Devices & services › CineTrack.",
    icon: "mdi:cog-outline"
  }
}, ee = "This product uses the TMDB API but is not endorsed or certified by TMDB.", te = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class ne extends x {
  constructor() {
    super();
    g(this, "requestId", 0);
    g(this, "detailRequestId", 0);
    g(this, "availabilityRequestId", 0);
    g(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    g(this, "connection");
    g(this, "connected");
    g(this, "entryId");
    g(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle";
  }
  updated() {
    var s, r, n, c;
    const t = (s = this.hass) == null ? void 0 : s.connection, i = (r = this.hass) == null ? void 0 : r.connected, a = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
    (t !== this.connection || i !== this.connected || a !== this.entryId) && (this.connection = t, this.connected = i, this.entryId = a, this.loadWorkspace());
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.requestId++, this.detailRequestId++;
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace();
  }
  async loadWorkspace() {
    var s, r, n;
    const t = ++this.requestId, i = this.hass, a = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
    if (this.overview = void 0, this.profileId = void 0, !i || !a) {
      this.state = i && !a ? "error" : "loading";
      return;
    }
    if (!i.connected) {
      this.state = "offline";
      return;
    }
    this.state = "loading";
    try {
      const c = await Et(i, a), h = c.profile.id, [v, p, m, y, b] = await Promise.all([
        je(i, a, h, "library"),
        je(i, a, h, "watchlist"),
        Mt(i, a, h),
        Qe(i, a, h, "library"),
        Qe(i, a, h, "watchlist")
      ]);
      if (t !== this.requestId || !this.isConnected) return;
      this.overview = c, this.profileId = h, this.library = v, this.watchlist = p, this.history = m, this.recentLibrary = y, this.recentWatchlist = b, this.state = "ready", this.section === "overview" && this.loadSuggestions(i, a, m), this.section === "availability" && this.loadAvailabilityItems(i, a, h);
    } catch {
      if (t !== this.requestId || !this.isConnected) return;
      this.state = (n = this.hass) != null && n.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(t, i, a) {
    var n;
    const s = (n = a == null ? void 0 : a[0]) == null ? void 0 : n.media, r = s == null ? void 0 : s.external_ids.find((c) => c.namespace === "tmdb");
    if (!s || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const c = await Ye(t, i, s.media_type, r.value);
      this.section === "overview" && this.isConnected && (this.suggestions = c.recommendations);
    } catch {
      this.suggestions = [];
    }
  }
  navigate(t) {
    var i, a, s, r;
    if (!(t === this.section && !this.selected)) {
      if (this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.section = t, this.state === "ready" && t === "overview") {
        const n = this.hass, c = (a = (i = this.panel) == null ? void 0 : i.config) == null ? void 0 : a.config_entry_id;
        n && c && this.loadSuggestions(n, c, this.history);
      }
      if (this.state === "ready" && t === "availability") {
        const n = this.hass, c = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
        n && c && this.profileId && this.loadAvailabilityItems(n, c, this.profileId);
      }
    }
  }
  async refresh() {
    await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
  }
  openSidebar() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  async openMedia(t) {
    var c, h, v;
    this.selected = t, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.notice = "", this.detailState = "loading";
    const i = ++this.detailRequestId, a = this.hass, s = (h = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : h.config_entry_id, r = this.profileId;
    if (!a || !s || !r || !a.connected) {
      this.detailState = "error";
      return;
    }
    const n = ((v = t.external_ids) == null ? void 0 : v.find((p) => p.namespace === "tmdb")) ?? (t.external_id ? { namespace: "tmdb", value: t.external_id } : void 0);
    try {
      let p = t.id;
      if (!p && n) {
        const S = await Ze(a, s, r, t.media_type, n);
        S.media && (p = S.media.id);
      }
      const m = p ? Tt(a, s, r, p) : Promise.resolve(void 0), y = n ? Ye(a, s, t.media_type, n.value).catch(() => {
      }) : Promise.resolve(void 0), b = n ? K(a, s, t.media_type, n.value).then((S) => ({ availability: S })).catch(() => ({ error: "Availability could not be checked. Try refreshing." })) : Promise.resolve({}), [Q, _, k] = await Promise.all([
        m,
        y,
        b
      ]);
      if (i !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = Q, this.metadataDetails = _, k.availability ? (this.selectedAvailability = k.availability, this.selectedAvailabilityState = "ready") : k.error && (this.selectedAvailabilityError = k.error, this.selectedAvailabilityState = "error"), this.detailState = "ready", n && !_ && (this.notice = "TMDB details are unavailable. Your local tracking data is still available.");
    } catch {
      if (i !== this.detailRequestId || !this.isConnected) return;
      this.detailState = "error";
    }
  }
  async search(t, i = 1) {
    var n, c;
    t == null || t.preventDefault();
    const a = this.discoverQuery.trim(), s = this.hass, r = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
    if (!a || !s || !r) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.searchError = "", this.searchPage = i;
    try {
      this.searchResults = await It(
        s,
        r,
        this.discoverType,
        a,
        i
      ), this.searchState = "ready";
    } catch {
      this.searchError = "TMDB search failed. Check your connection and try again.", this.searchState = "error";
    }
  }
  onSelectMedia(t) {
    const i = t.detail;
    i != null && i.media && this.openMedia(i.media);
  }
  async handleTrackingAction(t) {
    var n, c, h, v, p;
    const i = t.detail;
    if (!i || !this.selected || this.busy) return;
    if (i.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (i.action === "collection" && i.present === !1 && !window.confirm(
      `Remove ${this.selected.title} from your ${i.kind}? Viewing history and ratings will remain.`
    ) || i.action === "remove-viewing" && !window.confirm("Remove this viewing session? This cannot be undone.") || i.action === "rating" && i.value === 0 && !window.confirm("Remove your personal rating?")) return;
    const a = this.hass, s = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id, r = this.profileId;
    if (!(!a || !s || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (i.action === "collection") {
          const m = i.kind, y = await this.ensureLocalMedia(a, s, r);
          i.present === !0 ? await f(
            a,
            `${m}/add`,
            s,
            r,
            y.revision,
            { media_id: y.mediaId }
          ) : await f(
            a,
            "collection/remove",
            s,
            r,
            this.overview.revision,
            { media_id: y.mediaId, kind: m }
          );
        } else if (i.action === "rating") {
          const m = this.localDetails;
          if (!m) throw new Error("Missing local media");
          const y = m.media.id;
          if (i.value === 0)
            await f(
              a,
              "rating/remove",
              s,
              r,
              this.overview.revision,
              { media_id: y }
            );
          else {
            const b = m.rating ? "rating/update" : "rating/set";
            await f(
              a,
              b,
              s,
              r,
              this.overview.revision,
              { media_id: y, value: i.value }
            );
          }
        } else if (i.action === "record-viewing") {
          const m = await this.ensureLocalMedia(a, s, r);
          await f(
            a,
            "viewing/record",
            s,
            r,
            m.revision,
            {
              media_id: m.mediaId,
              watched_at: i.watchedAt,
              ...i.season !== void 0 ? { season: i.season, episode: i.episode } : {}
            }
          );
        } else if (i.action === "progress") {
          const m = (h = this.localDetails) == null ? void 0 : h.media.id;
          if (!m) throw new Error("Missing local media");
          await f(
            a,
            "progress/set",
            s,
            r,
            this.overview.revision,
            { media_id: m, season: i.season, episode: i.episode }
          );
        } else if (i.action === "edit-viewing") {
          if (!((v = this.localDetails) == null ? void 0 : v.media.id)) throw new Error("Missing local media");
          await f(
            a,
            "viewing/update",
            s,
            r,
            this.overview.revision,
            { viewing_id: i.viewingId, watched_at: i.watchedAt }
          );
        } else if (i.action === "remove-viewing") {
          if (!((p = this.localDetails) == null ? void 0 : p.media.id)) throw new Error("Missing local media");
          await f(
            a,
            "viewing/remove",
            s,
            r,
            this.overview.revision,
            { viewing_id: i.viewingId }
          );
        }
        this.notice = "Your changes have been saved.", await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = "Could not save your change. Your data may have changed; refresh and try again.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async ensureLocalMedia(t, i, a) {
    var c;
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    const s = ((c = this.selected.external_ids) == null ? void 0 : c.find((h) => h.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0);
    if (!s) throw new Error("A provider reference is required for this title");
    const r = await Ze(
      t,
      i,
      a,
      this.selected.media_type,
      s
    );
    if (r.media) return { mediaId: r.media.id, revision: r.revision };
    const n = await f(
      t,
      "media/create",
      i,
      a,
      r.revision,
      {
        title: this.selected.title,
        media_type: this.selected.media_type,
        external_ids: [s]
      }
    );
    if (!n.value) throw new Error("Media creation returned no record");
    return { mediaId: n.value.id, revision: n.revision };
  }
  async refreshSelectedAvailability() {
    var r, n, c;
    if (!this.selected) return;
    const t = ((r = this.selected.external_ids) == null ? void 0 : r.find((h) => h.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), i = this.hass, a = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
    if (!t || !i || !a || !i.connected) return;
    const s = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const h = await K(
        i,
        a,
        this.selected.media_type,
        t.value,
        !0
      );
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = h, this.selectedAvailabilityState = "ready";
    } catch {
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = "Availability could not be refreshed. Try again later.", this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(t, i, a) {
    const s = ++this.availabilityRequestId;
    this.availabilityState = "loading", this.availabilityChecks = {};
    try {
      const r = await Ct(t, i, a);
      if (s !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityMedia = r, this.availabilityState = "ready";
    } catch {
      if (s !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityState = "error";
    }
  }
  async checkAvailability(t, i = !1) {
    var c, h;
    const a = t.external_ids.find((v) => v.namespace === "tmdb"), s = this.hass, r = (h = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : h.config_entry_id;
    if (!a || !s || !r || !s.connected) return;
    const n = (this.availabilityCheckIds.get(t.id) ?? 0) + 1;
    this.availabilityCheckIds.set(t.id, n), this.availabilityChecks = {
      ...this.availabilityChecks,
      [t.id]: { state: "loading" }
    };
    try {
      const v = await K(
        s,
        r,
        t.media_type,
        a.value,
        i
      );
      if (this.availabilityCheckIds.get(t.id) !== n || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [t.id]: { state: "ready", availability: v }
      };
    } catch {
      if (this.availabilityCheckIds.get(t.id) !== n || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [t.id]: { state: "error" }
      };
    }
  }
  async onHistoryRemove(t) {
    var r, n;
    const i = t.detail;
    if (!(i != null && i.viewingId) || !this.overview || !this.profileId || !window.confirm("Remove this viewing session? This cannot be undone.")) return;
    const a = this.hass, s = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await f(
          a,
          "viewing/remove",
          s,
          this.profileId,
          this.overview.revision,
          { viewing_id: i.viewingId }
        ), this.notice = "Viewing session removed.", await this.loadWorkspace();
      } catch {
        this.notice = "Could not remove the viewing. Refresh and try again.";
      } finally {
        this.historyBusy = !1;
      }
    }
  }
  async onHistoryEdit(t) {
    var r, n;
    const i = t.detail;
    if (!(i != null && i.viewingId) || !this.overview || !this.profileId) return;
    const a = this.hass, s = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await f(
          a,
          "viewing/update",
          s,
          this.profileId,
          this.overview.revision,
          { viewing_id: i.viewingId, watched_at: i.watchedAt }
        ), this.notice = "Viewing session updated.", await this.loadWorkspace();
      } catch {
        this.notice = "Could not update the viewing. Refresh and try again.";
      } finally {
        this.historyBusy = !1;
      }
    }
  }
  collectionItems() {
    return this.section === "library" ? this.library : this.watchlist;
  }
  filteredMedia() {
    const t = this.collectionItems().filter((a) => {
      if (this.filterType !== "all" && a.media_type !== this.filterType || this.filterQuery && !a.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase())) return !1;
      const s = this.history.some((n) => n.media.id === a.id), r = a.media_type === "movie" ? s : this.history.some(
        (n) => n.media.id === a.id && n.viewing.season === null && n.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), i = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((a, s) => [a.media.id, s])
    );
    return t.sort((a, s) => this.sortOrder === "title" ? a.title.localeCompare(s.title) : this.sortOrder === "type" ? a.media_type.localeCompare(s.media_type) || a.title.localeCompare(s.title) : (i.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (i.get(s.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(t) {
    return this.section === "watchlist" ? "Watchlist" : t.media_type === "tv" ? this.history.some(
      (i) => i.media.id === t.id && i.viewing.season === null && i.viewing.episode === null
    ) ? "Watched" : this.history.some((i) => i.media.id === t.id) ? "Episode logged" : "Unstarted" : this.history.some((i) => i.media.id === t.id) ? "Watched" : "Unwatched";
  }
  cardFromSummary(t) {
    return { ...t, external_id: t.reference.external_id.value };
  }
  renderState(t, i, a, s = !1) {
    return l`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${t}></ha-icon></div>
      <div><h2>${i}</h2><p class="muted">${a}</p></div>
      ${s ? l`<button class="retry" @click=${this.refresh}>Try again</button>` : d}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return d;
    const t = this.overview.counts, i = [
      { label: "In your library", value: t.library, icon: "mdi:movie-open-outline" },
      { label: "On your watchlist", value: t.watchlist, icon: "mdi:bookmark-outline" },
      { label: "Titles watched", value: t.watched, icon: "mdi:check-circle-outline" },
      { label: "Viewing sessions", value: t.viewings, icon: "mdi:history" }
    ], a = this.history.slice(0, 5);
    return l`
      <div class="summary">${i.map((s) => l`<div class="stat"><ha-icon icon=${s.icon}></ha-icon><strong>${s.value}</strong><span>${s.label}</span></div>`)}</div>
      <div class="subhead"><h2>Recently watched</h2><button @click=${() => this.navigate("history")}>All history</button></div>
      ${a.length ? l`<div class="rail">${a.map((s) => l`<cinetrack-media-tile .media=${I(s.media)} status=${new Date(s.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">Your viewing history will show up here after your first viewing.</div>`}
      <div class="subhead"><h2>Watchlist highlights</h2><button @click=${() => this.navigate("watchlist")}>View watchlist</button></div>
      ${this.recentWatchlist.length ? l`<div class="rail">${this.recentWatchlist.slice(0, 5).map((s) => l`<cinetrack-media-tile .media=${I(s.media)} status="Watchlist" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">Your watchlist is empty. Search for a title in Discover to add one.</div>`}
      <div class="subhead"><h2>Recently added</h2><button @click=${() => this.navigate("library")}>Open library</button></div>
      ${this.recentLibrary.length ? l`<div class="rail">${this.recentLibrary.slice(0, 5).map((s) => l`<cinetrack-media-tile .media=${I(s.media)} status="Added" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">Your library is empty. Add a title from Discover to get started.</div>`}
      ${this.suggestions.length ? l`<div class="subhead"><h2>Suggested for you</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((s) => l`<cinetrack-media-tile .media=${this.cardFromSummary(s)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div><p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${te} alt="The Movie Database" loading="lazy"></a> · ${ee}</p>` : d}
    `;
  }
  renderCollection() {
    const t = this.filteredMedia();
    return l`
      <div class="toolbar">
        <label>Search this collection<input type="search" .value=${this.filterQuery} @input=${(i) => {
      this.filterQuery = i.target.value;
    }}></label>
        <label>Type<select .value=${this.filterType} @change=${(i) => {
      this.filterType = i.target.value;
    }}><option value="all">All titles</option><option value="movie">Movies</option><option value="tv">TV shows</option></select></label>
        ${this.section === "library" ? l`<label>Viewing status<select .value=${this.filterStatus} @change=${(i) => {
      this.filterStatus = i.target.value;
    }}><option value="all">All</option><option value="watched">Watched</option><option value="unwatched">Unwatched</option></select></label>` : d}
        <label>Sort<select .value=${this.sortOrder} @change=${(i) => {
      this.sortOrder = i.target.value;
    }}><option value="recent">Recently added</option><option value="title">Title</option><option value="type">Media type</option></select></label>
      </div>
      ${t.length ? l`<div class="media-grid">${t.map((i) => l`<cinetrack-media-tile .media=${I(i)} status=${this.statusFor(i)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover."}</div>`}
    `;
  }
  renderDiscover() {
    var t, i;
    return l`
      <form class="search-form" @submit=${(a) => this.search(a)}>
        <label>Search movies and shows<input type="search" required maxlength="500" .value=${this.discoverQuery} @input=${(a) => {
      this.discoverQuery = a.target.value;
    }} placeholder="Search by title"></label>
        <div class="search-type" role="group" aria-label="Media type">
          <button type="button" aria-pressed=${this.discoverType === "movie"} @click=${() => {
      this.discoverType = "movie";
    }}>Movies</button>
          <button type="button" aria-pressed=${this.discoverType === "tv"} @click=${() => {
      this.discoverType = "tv";
    }}>TV shows</button>
        </div>
        <button type="submit" class="action">Search</button>
      </form>
      ${this.searchState === "loading" ? this.renderState("mdi:loading", "Searching TMDB", "Looking for matching titles.") : d}
      ${this.searchState === "error" ? l`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.search()}>Try again</button></div>` : d}
      ${this.searchState === "ready" && ((t = this.searchResults) != null && t.items.length) ? l`<div class="media-grid">${this.searchResults.items.map((a) => l`<cinetrack-media-tile .media=${this.cardFromSummary(a)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>Previous</button><span>Page ${this.searchResults.page} of ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>Next</button></div>` : d}
      ${this.searchState === "ready" && !((i = this.searchResults) != null && i.items.length) ? l`<div class="empty">No results found. Try another title.</div>` : d}
      ${this.searchState === "idle" ? l`<div class="empty">Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.</div>` : d}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${te} alt="The Movie Database" loading="lazy"></a> · ${ee} Poster images load from TMDB's image host and may disclose your IP address to it.</p>
    `;
  }
  renderHistory() {
    return this.history.length ? l`<div class="history-list">${this.history.map((t) => l`<cinetrack-viewing-row .item=${t} .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`)}</div>` : l`<div class="empty">No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.</div>`;
  }
  availabilitySummary(t, i) {
    if (!t.external_ids.some((s) => s.namespace === "tmdb")) return "No TMDB reference";
    if (!i) return "Availability not yet checked";
    if (i.state === "loading") return "Checking availability…";
    if (i.state === "error") return "Could not check availability";
    if (ae(i.availability))
      return `Last checked ${new Date(i.availability.fetched_at).toLocaleString()}; refresh to confirm`;
    const a = i.availability.providers;
    return a.length ? a.some((s) => s.included_in_subscription) ? `Available through your subscription in ${i.availability.region}` : a.some((s) => s.categories.includes("subscription")) ? `Other subscription services in ${i.availability.region}` : a.some(
      (s) => s.categories.includes("free") || s.categories.includes("free_with_ads")
    ) ? `Free options in ${i.availability.region}` : `Rental or purchase options in ${i.availability.region}` : `No known availability in ${i.availability.region}`;
  }
  availabilityMatchesFilter(t) {
    if (this.availabilityQuery && !t.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const i = this.availabilityChecks[t.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "not-checked") return i === void 0;
    if (!i || i.state !== "ready" || ae(i.availability)) return !1;
    const a = i.availability.providers;
    return this.availabilityFilter === "no-known" ? a.length === 0 : this.availabilityFilter === "my-subscriptions" ? a.some((s) => s.included_in_subscription) : this.availabilityFilter === "other-subscriptions" ? a.some((s) => s.categories.includes("subscription") && !s.included_in_subscription) : this.availabilityFilter === "free" ? a.some(
      (s) => s.categories.includes("free") || s.categories.includes("free_with_ads")
    ) : a.some(
      (s) => s.categories.includes("rent") || s.categories.includes("buy")
    );
  }
  renderAvailability() {
    if (this.availabilityState === "loading")
      return this.renderState("mdi:loading", "Loading titles", "Getting your local CineTrack titles.");
    if (this.availabilityState === "error")
      return this.renderState("mdi:alert-circle-outline", "Could not load titles", "Your local titles could not be loaded. Try again.", !0);
    const t = this.availabilityMedia.filter((a) => this.availabilityMatchesFilter(a)), i = [
      ["all", "All titles"],
      ["my-subscriptions", "My subscriptions"],
      ["other-subscriptions", "Other subscription services"],
      ["free", "Free options"],
      ["transactional", "Rent or buy"],
      ["no-known", "No known availability"],
      ["not-checked", "Not checked"]
    ];
    return l`
      <div class="toolbar">
        <label>Search titles<input type="search" .value=${this.availabilityQuery}
          @input=${(a) => {
      this.availabilityQuery = a.target.value;
    }}></label>
        <label>Availability<select @change=${(a) => {
      this.availabilityFilter = a.target.value;
    }}>
          ${i.map(([a, s]) => l`<option value=${a} ?selected=${a === this.availabilityFilter}>${s}</option>`)}
        </select></label>
      </div>
      ${t.length ? l`<div class="availability-list">
        ${t.map((a) => {
      const s = this.availabilityChecks[a.id], r = a.external_ids.some((h) => h.namespace === "tmdb"), n = (s == null ? void 0 : s.state) === "ready", c = (s == null ? void 0 : s.state) === "ready" || (s == null ? void 0 : s.state) === "error";
      return l`<article class="availability-card">
            <div>
              <button class="availability-title" @click=${() => this.openMedia(I(a))}>${a.title}</button>
              <p>${a.media_type === "movie" ? "Movie" : "TV show"} · ${this.availabilitySummary(a, s)}</p>
              ${(s == null ? void 0 : s.state) === "ready" && s.availability.providers.length ? l`<div class="provider-list">${s.availability.providers.map((h) => l`
                    <p><strong>${h.name}</strong> · ${h.categories.map((v) => ({
        subscription: "Subscription",
        free: "Free",
        free_with_ads: "Free with ads",
        rent: "Rent",
        buy: "Buy"
      })[v]).join(", ")}${h.included_in_subscription ? " · Included in your subscription" : ""}</p>
                  `)}</div>
                  ${s.availability.link ? l`<a href=${s.availability.link} target="_blank" rel="noopener noreferrer">View options on TMDB ↗</a>` : d}` : d}
              ${(s == null ? void 0 : s.state) === "error" ? l`<p role="alert">Provider data could not be refreshed; no availability conclusion is available.</p>` : d}
            </div>
            <button class="action" ?disabled=${!r || (s == null ? void 0 : s.state) === "loading"}
              @click=${() => this.checkAvailability(a, c)}>
              ${(s == null ? void 0 : s.state) === "loading" ? "Checking…" : n ? "Refresh" : r ? "Check availability" : "No TMDB ID"}
            </button>
          </article>`;
    })}
      </div>` : l`<div class="empty">${this.availabilityMedia.length ? "No titles match this availability filter." : "No local media yet. Add titles in Discover to check their availability."}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${te} alt="The Movie Database" loading="lazy"></a>
        · ${ee} Streaming availability data provided by
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        Availability varies by region and may be incomplete. Provider logos
        load from TMDB's image host and may disclose your IP address.
      </p>
    `;
  }
  renderDetails() {
    var t;
    return this.detailState === "loading" ? this.renderState("mdi:loading", "Loading title", "Getting metadata and personal tracking details.") : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", "Title unavailable", "Could not load this title. Try again.", !0) : l`
      ${this.notice ? l`<p class="notice" role="status">${this.notice}</p>` : d}
      <button class="action" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← Back to ${(t = X.find((i) => i.id === this.section)) == null ? void 0 : t.label}</button>
      <cinetrack-media-detail
        .media=${this.selected}
        .local=${this.localDetails}
        .metadata=${this.metadataDetails}
        .availability=${this.selectedAvailability}
        .availabilityState=${this.selectedAvailabilityState}
        .availabilityError=${this.selectedAvailabilityError}
        .busy=${this.busy}
        @tracking-action=${this.handleTrackingAction}
        @select-media=${this.onSelectMedia}
      ></cinetrack-media-detail>
    `;
  }
  renderContent() {
    if (this.state === "loading") return this.renderState("mdi:loading", "Loading CineTrack", "Connecting to your library.");
    if (this.state === "offline") return this.renderState("mdi:cloud-off-outline", "Connection lost", "Waiting for Home Assistant to reconnect.");
    if (this.state === "error") return this.renderState("mdi:alert-circle-outline", "Could not load CineTrack", "Check that the integration is available, then try again.", !0);
    if (this.selected) return this.renderDetails();
    if (this.section === "overview") return this.renderOverview();
    if (this.section === "discover") return this.renderDiscover();
    if (this.section === "library" || this.section === "watchlist") return this.renderCollection();
    if (this.section === "history") return this.renderHistory();
    if (this.section === "availability") return this.renderAvailability();
    const t = Rt[this.section];
    return t ? this.renderState(t.icon, t.title, t.text) : d;
  }
  render() {
    const t = this.selected ? { label: this.selected.title } : X.find((i) => i.id === this.section);
    return l`
      <header>
        ${this.narrow ? l`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : d}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">Your cinema</div>
          <div class="nav-items">${X.map((i) => l`<button type="button" class="nav-button" aria-current=${i.id === this.section ? "page" : d} @click=${() => this.navigate(i.id)}><ha-icon icon=${i.icon}></ha-icon><span>${i.label}</span></button>`)}</div>
        </nav>
        <main @select-media=${this.onSelectMedia} @open-media=${this.onSelectMedia}>
          <div class="heading"><div><div class="eyebrow">CineTrack / ${t.label}</div><h1>${t.label}</h1><p class="subtitle">${this.selected ? "Metadata and personal tracking, kept distinct." : this.section === "overview" ? "A little space for everything you watch." : "Your movies and shows, in one place."}</p></div>${this.state === "ready" && !this.selected ? l`<button class="refresh" @click=${this.refresh}>Refresh</button>` : d}</div>
          ${this.notice && !this.selected ? l`<p class="notice" role="status">${this.notice}</p>` : d}
          ${this.renderContent()}
        </main>
      </div>`;
  }
}
g(ne, "properties", {
  hass: { attribute: !1 },
  panel: { attribute: !1 },
  narrow: { type: Boolean },
  section: { state: !0 },
  state: { state: !0 },
  overview: { state: !0 },
  library: { state: !0 },
  watchlist: { state: !0 },
  history: { state: !0 },
  recentLibrary: { state: !0 },
  recentWatchlist: { state: !0 },
  suggestions: { state: !0 },
  selected: { state: !0 },
  localDetails: { state: !0 },
  metadataDetails: { state: !0 },
  detailState: { state: !0 },
  notice: { state: !0 },
  busy: { state: !0 },
  discoverQuery: { state: !0 },
  discoverType: { state: !0 },
  searchPage: { state: !0 },
  searchResults: { state: !0 },
  searchState: { state: !0 },
  searchError: { state: !0 },
  filterType: { state: !0 },
  filterStatus: { state: !0 },
  filterQuery: { state: !0 },
  sortOrder: { state: !0 },
  historyBusy: { state: !0 },
  availabilityMedia: { state: !0 },
  availabilityState: { state: !0 },
  availabilityChecks: { state: !0 },
  availabilityFilter: { state: !0 },
  availabilityQuery: { state: !0 },
  selectedAvailability: { state: !0 },
  selectedAvailabilityState: { state: !0 },
  selectedAvailabilityError: { state: !0 }
}), g(ne, "styles", [
  At,
  U`
      :host { min-height: 100%; container-type: inline-size; }
      * { box-sizing: border-box; }
      header { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 20px; color: var(--app-header-text-color, var(--primary-text-color)); background: var(--app-header-background-color, var(--primary-background-color)); border-bottom: 1px solid var(--divider-color); }
      .brand { display: flex; align-items: center; gap: 10px; font-size: 1.15rem; font-weight: 600; letter-spacing: -.02em; }
      .brand ha-icon { color: var(--primary-color); }
      button, input, select { font: inherit; color: inherit; }
      button { cursor: pointer; }
      .menu { border: 0; background: transparent; padding: 8px; border-radius: 8px; }
      .layout { max-width: 1440px; margin: auto; display: grid; grid-template-columns: 220px minmax(0, 1fr); min-height: calc(100vh - 56px); }
      nav { padding: 28px 12px; border-right: 1px solid var(--divider-color); }
      .nav-label, .eyebrow { color: var(--secondary-text-color); font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; }
      .nav-label { padding: 0 12px 12px; }
      .nav-items { display: flex; flex-direction: column; gap: 4px; }
      .nav-button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: 0; border-radius: 10px; background: transparent; color: var(--secondary-text-color); text-align: left; white-space: nowrap; }
      .nav-button:hover { background: var(--secondary-background-color, var(--card-background-color)); color: var(--primary-text-color); }
      .nav-button[aria-current="page"] { color: var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); font-weight: 600; }
      ha-icon { --mdc-icon-size: 21px; flex: none; }
      main { min-width: 0; padding: 36px clamp(20px, 4vw, 56px) 64px; }
      .heading { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
      h1 { margin: 8px 0 6px; font-size: clamp(1.7rem, 3vw, 2.4rem); line-height: 1.15; letter-spacing: -.035em; }
      h2 { margin: 0; font-size: 1.12rem; }
      .subtitle, .muted { color: var(--secondary-text-color); line-height: 1.5; margin: 0; }
      .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
      .stat { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); padding: 20px; min-width: 0; }
      .stat ha-icon { color: var(--primary-color); }
      .stat strong { display: block; font-size: 1.75rem; margin: 14px 0 3px; }
      .stat span { color: var(--secondary-text-color); font-size: .88rem; }
      .section-title { margin: 34px 0 14px; }
      .welcome, .state, .empty { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); }
      .welcome { display: flex; align-items: center; gap: 20px; padding: 24px; }
      .welcome-icon, .state-icon { color: var(--primary-color); background: var(--secondary-background-color, var(--primary-background-color)); border-radius: 16px; padding: 16px; display: flex; }
      .welcome h2, .state h2 { margin: 0 0 8px; }
      .state { padding: 48px 24px; text-align: center; display: grid; justify-items: center; gap: 16px; }
      .state p { max-width: 440px; }
      .empty { padding: 18px; color: var(--secondary-text-color); }
      .retry, .refresh, .action { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 9px 14px; }
      .retry { border-color: var(--primary-color); color: var(--primary-color); }
      .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 20px; }
      .rail { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 16px; }
      .toolbar, .search-form { display: flex; flex-wrap: wrap; align-items: end; gap: 10px; margin-bottom: 20px; }
      .search-form { margin-bottom: 18px; }
      label { display: grid; gap: 5px; font-size: .82rem; color: var(--secondary-text-color); }
      input, select { min-height: 40px; padding: 8px 10px; border: 1px solid var(--input-idle-line-color, var(--divider-color)); border-radius: 8px; background: var(--card-background-color); }
      input[type="search"] { min-width: min(320px, 75vw); }
      .search-type { display: flex; gap: 8px; }
      .search-type button { padding: 8px 12px; background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 8px; }
      .search-type button[aria-pressed="true"] { color: var(--primary-color); border-color: var(--primary-color); }
      .pagination { display: flex; justify-content: center; align-items: center; gap: 14px; margin-top: 24px; }
      .notice { margin: 0 0 16px; padding: 10px 12px; color: var(--primary-text-color); border-left: 3px solid var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); }
      .error { color: var(--error-color, var(--error-state-color)); }
      .subhead { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 32px 0 14px; }
      .subhead button { background: transparent; border: 0; color: var(--primary-color); }
      .attribution { color: var(--secondary-text-color); font-size: .78rem; margin-top: 28px; }
      .attribution img { display: inline-block; vertical-align: middle; width: 120px; height: auto; margin-right: 7px; }
      .availability-list { display: grid; gap: 12px; }
      .availability-card { display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 14px; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); }
      .availability-title { border: 0; padding: 0; background: transparent; color: var(--primary-color); font: inherit; font-weight: 600; text-align: left; }
      .availability-card p { margin: 5px 0 0; color: var(--secondary-text-color); font-size: .86rem; }
      .availability-card .action { flex: none; }
      .provider-list { display: grid; gap: 3px; margin-top: 6px; }
      .provider-list p { margin: 0; }
      :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
      @container (max-width: 800px) {
        .layout { display: block; }
        nav { padding: 12px 16px; border-right: 0; border-bottom: 1px solid var(--divider-color); overflow-x: auto; }
        .nav-label { display: none; }
        .nav-items { flex-direction: row; width: max-content; }
        .nav-button { width: auto; }
        main { padding-top: 28px; }
        .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @container (max-width: 400px) {
        header { padding: 0 12px; }
        main { padding: 24px 16px 48px; }
        .stat { padding: 15px; }
        .welcome { align-items: flex-start; }
        .media-grid, .rail { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .heading { align-items: flex-start; }
        .toolbar { align-items: stretch; }
        .toolbar label { flex: 1 1 130px; }
      }
    `
]);
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", ne);
export {
  ne as CineTrackPanel
};
