var Me = Object.defineProperty;
var Pe = (n, e, t) => e in n ? Me(n, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : n[e] = t;
var f = (n, e, t) => Pe(n, typeof e != "symbol" ? e + "" : e, t);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const W = globalThis, ie = W.ShadowRoot && (W.ShadyCSS === void 0 || W.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ne = Symbol(), se = /* @__PURE__ */ new WeakMap();
let we = class {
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
const Le = (n) => new we(typeof n == "string" ? n : n + "", void 0, ne), Ce = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, r, a) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + n[a + 1], n[0]);
  return new we(t, n, ne);
}, xe = (n, e) => {
  if (ie) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), r = W.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = t.cssText, n.appendChild(i);
  }
}, le = ie ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Le(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Je, defineProperty: qe, getOwnPropertyDescriptor: Ve, getOwnPropertyNames: Be, getOwnPropertySymbols: Ee, getPrototypeOf: Ne } = Object, T = globalThis, de = T.trustedTypes, Oe = de ? de.emptyScript : "", G = T.reactiveElementPolyfillSupport, q = (n, e) => n, Q = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? Oe : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, e) {
  let t = n;
  switch (e) {
    case Boolean:
      t = n !== null;
      break;
    case Number:
      t = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(n);
      } catch {
        t = null;
      }
  }
  return t;
} }, Te = (n, e) => !Je(n, e), ce = { attribute: !0, type: String, converter: Q, reflect: !1, useDefault: !1, hasChanged: Te };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), T.litPropertyMetadata ?? (T.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let R = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ce) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(e, i, t);
      r !== void 0 && qe(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: r, set: a } = Ve(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: r, set(o) {
      const l = r == null ? void 0 : r.call(this);
      a == null || a.call(this, o), this.requestUpdate(e, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ce;
  }
  static _$Ei() {
    if (this.hasOwnProperty(q("elementProperties"))) return;
    const e = Ne(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(q("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(q("properties"))) {
      const t = this.properties, i = [...Be(t), ...Ee(t)];
      for (const r of i) this.createProperty(r, t[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, r] of t) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const r = this._$Eu(t, i);
      r !== void 0 && this._$Eh.set(r, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const r of i) t.unshift(le(r));
    } else e !== void 0 && t.push(le(e));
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
    return xe(e, this.constructor.elementStyles), e;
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
    const i = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, i);
    if (r !== void 0 && i.reflect === !0) {
      const o = (((a = i.converter) == null ? void 0 : a.toAttribute) !== void 0 ? i.converter : Q).toAttribute(t, i.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, o;
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const l = i.getPropertyOptions(r), s = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((a = l.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? l.converter : Q;
      this._$Em = r;
      const c = s.fromAttribute(t, l.type);
      this[r] = c ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, r = !1, a) {
    var o;
    if (e !== void 0) {
      const l = this.constructor;
      if (r === !1 && (a = this[e]), i ?? (i = l.getPropertyOptions(e)), !((i.hasChanged ?? Te)(a, t) || i.useDefault && i.reflect && a === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(l._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: r, wrapped: a }, o) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), a !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), r === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [a, o] of this._$Ep) this[a] = o;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [a, o] of r) {
        const { wrapped: l } = o, s = this[a];
        l !== !0 || this._$AL.has(a) || s === void 0 || this.C(a, void 0, o, s);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((r) => {
        var a;
        return (a = r.hostUpdate) == null ? void 0 : a.call(r);
      }), this.update(t)) : this._$EM();
    } catch (r) {
      throw e = !1, this._$EM(), r;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var r;
      return (r = i.hostUpdated) == null ? void 0 : r.call(i);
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
R.elementStyles = [], R.shadowRootOptions = { mode: "open" }, R[q("elementProperties")] = /* @__PURE__ */ new Map(), R[q("finalized")] = /* @__PURE__ */ new Map(), G == null || G({ ReactiveElement: R }), (T.reactiveElementVersions ?? (T.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const V = globalThis, he = (n) => n, U = V.trustedTypes, ue = U ? U.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, $e = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, Ae = "?" + C, He = `<${Ae}>`, _ = document, E = () => _.createComment(""), N = (n) => n === null || typeof n != "object" && typeof n != "function", re = Array.isArray, Ie = (n) => re(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", K = `[ 	
\f\r]`, J = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ge = /-->/g, ve = />/g, $ = RegExp(`>|${K}(?:([^\\s"'>=/]+)(${K}*=${K}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), me = /'/g, be = /"/g, je = /^(?:script|style|textarea|title)$/i, ze = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), k = ze(1), P = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), pe = /* @__PURE__ */ new WeakMap(), A = _.createTreeWalker(_, 129);
function _e(n, e) {
  if (!re(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ue !== void 0 ? ue.createHTML(e) : e;
}
const We = (n, e) => {
  const t = n.length - 1, i = [];
  let r, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = J;
  for (let l = 0; l < t; l++) {
    const s = n[l];
    let c, g, h = -1, y = 0;
    for (; y < s.length && (o.lastIndex = y, g = o.exec(s), g !== null); ) y = o.lastIndex, o === J ? g[1] === "!--" ? o = ge : g[1] !== void 0 ? o = ve : g[2] !== void 0 ? (je.test(g[2]) && (r = RegExp("</" + g[2], "g")), o = $) : g[3] !== void 0 && (o = $) : o === $ ? g[0] === ">" ? (o = r ?? J, h = -1) : g[1] === void 0 ? h = -2 : (h = o.lastIndex - g[2].length, c = g[1], o = g[3] === void 0 ? $ : g[3] === '"' ? be : me) : o === be || o === me ? o = $ : o === ge || o === ve ? o = J : (o = $, r = void 0);
    const b = o === $ && n[l + 1].startsWith("/>") ? " " : "";
    a += o === J ? s + He : h >= 0 ? (i.push(c), s.slice(0, h) + $e + s.slice(h) + C + b) : s + C + (h === -2 ? l : b);
  }
  return [_e(n, a + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class O {
  constructor({ strings: e, _$litType$: t }, i) {
    let r;
    this.parts = [];
    let a = 0, o = 0;
    const l = e.length - 1, s = this.parts, [c, g] = We(e, t);
    if (this.el = O.createElement(c, i), A.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (r = A.nextNode()) !== null && s.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const h of r.getAttributeNames()) if (h.endsWith($e)) {
          const y = g[o++], b = r.getAttribute(h).split(C), v = /([.?@])?(.*)/.exec(y);
          s.push({ type: 1, index: a, name: v[2], strings: b, ctor: v[1] === "." ? Ye : v[1] === "?" ? Ge : v[1] === "@" ? Ke : Y }), r.removeAttribute(h);
        } else h.startsWith(C) && (s.push({ type: 6, index: a }), r.removeAttribute(h));
        if (je.test(r.tagName)) {
          const h = r.textContent.split(C), y = h.length - 1;
          if (y > 0) {
            r.textContent = U ? U.emptyScript : "";
            for (let b = 0; b < y; b++) r.append(h[b], E()), A.nextNode(), s.push({ type: 2, index: ++a });
            r.append(h[y], E());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ae) s.push({ type: 2, index: a });
      else {
        let h = -1;
        for (; (h = r.data.indexOf(C, h + 1)) !== -1; ) s.push({ type: 7, index: a }), h += C.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const i = _.createElement("template");
    return i.innerHTML = e, i;
  }
}
function L(n, e, t = n, i) {
  var o, l;
  if (e === P) return e;
  let r = i !== void 0 ? (o = t._$Co) == null ? void 0 : o[i] : t._$Cl;
  const a = N(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== a && ((l = r == null ? void 0 : r._$AO) == null || l.call(r, !1), a === void 0 ? r = void 0 : (r = new a(n), r._$AT(n, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = r : t._$Cl = r), r !== void 0 && (e = L(n, r._$AS(n, e.values), r, i)), e;
}
class Ue {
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
    const { el: { content: t }, parts: i } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? _).importNode(t, !0);
    A.currentNode = r;
    let a = A.nextNode(), o = 0, l = 0, s = i[0];
    for (; s !== void 0; ) {
      if (o === s.index) {
        let c;
        s.type === 2 ? c = new H(a, a.nextSibling, this, e) : s.type === 1 ? c = new s.ctor(a, s.name, s.strings, this, e) : s.type === 6 && (c = new Fe(a, this, e)), this._$AV.push(c), s = i[++l];
      }
      o !== (s == null ? void 0 : s.index) && (a = A.nextNode(), o++);
    }
    return A.currentNode = _, r;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class H {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, r) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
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
    e = L(this, e, t), N(e) ? e === u || e == null || e === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : e !== this._$AH && e !== P && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ie(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== u && N(this._$AH) ? this._$AA.nextSibling.data = e : this.T(_.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = O.createElement(_e(i.h, i.h[0]), this.options)), i);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === r) this._$AH.p(t);
    else {
      const o = new Ue(r, this), l = o.u(this.options);
      o.p(t), this.T(l), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = pe.get(e.strings);
    return t === void 0 && pe.set(e.strings, t = new O(e)), t;
  }
  k(e) {
    re(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, r = 0;
    for (const a of e) r === t.length ? t.push(i = new H(this.O(E()), this.O(E()), this, this.options)) : i = t[r], i._$AI(a), r++;
    r < t.length && (this._$AR(i && i._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = he(e).nextSibling;
      he(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class Y {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, r, a) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = u;
  }
  _$AI(e, t = this, i, r) {
    const a = this.strings;
    let o = !1;
    if (a === void 0) e = L(this, e, t, 0), o = !N(e) || e !== this._$AH && e !== P, o && (this._$AH = e);
    else {
      const l = e;
      let s, c;
      for (e = a[0], s = 0; s < a.length - 1; s++) c = L(this, l[i + s], t, s), c === P && (c = this._$AH[s]), o || (o = !N(c) || c !== this._$AH[s]), c === u ? e = u : e !== u && (e += (c ?? "") + a[s + 1]), this._$AH[s] = c;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ye extends Y {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === u ? void 0 : e;
  }
}
class Ge extends Y {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== u);
  }
}
class Ke extends Y {
  constructor(e, t, i, r, a) {
    super(e, t, i, r, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = L(this, e, t, 0) ?? u) === P) return;
    const i = this._$AH, r = e === u && i !== u || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== u && (i === u || r);
    r && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Fe {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    L(this, e);
  }
}
const F = V.litHtmlPolyfillSupport;
F == null || F(O, H), (V.litHtmlVersions ?? (V.litHtmlVersions = [])).push("3.3.3");
const Ze = (n, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = r = new H(e.insertBefore(E(), a), a, void 0, t ?? {});
  }
  return r._$AI(n), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const j = globalThis;
class D extends R {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ze(t, this.renderRoot, this.renderOptions);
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
    return P;
  }
}
var fe;
D._$litElement$ = !0, D.finalized = !0, (fe = j.litElementHydrateSupport) == null || fe.call(j, { LitElement: D });
const Z = j.litElementPolyfillSupport;
Z == null || Z({ LitElement: D });
(j.litElementVersions ?? (j.litElementVersions = [])).push("4.2.2");
const Qe = "Terrible", Xe = "Poor", et = "Average", tt = "Good", it = "Great", nt = "Excellent", rt = "Masterpiece", at = "Overview", ot = "Discover", st = "Watchlist", lt = "History", dt = "Requests", ct = "Settings", ht = "Title", ut = "Movies", gt = "Library", vt = "Movie", mt = "Refresh", bt = "Watched", pt = "Unwatched", yt = "Unstarted", kt = "Type", ft = "All", wt = "Sort", Ct = "Search", Tt = "Previous", $t = "Next", At = "Page", jt = "of", _t = "Releases", St = "Save", Rt = "Cancel", Dt = "Season", Mt = "Episode", Pt = "Logged", Lt = "Log", xt = "Done", Jt = "Skip", qt = "Free", Vt = "Rent", Bt = "Buy", Et = "Declined", Nt = "Available", Ot = "Failed", Ht = "Unknown", It = "Region", zt = "stars", Wt = "Remove", Ut = "Cast", Yt = "Crew", Gt = "Recommended", Kt = "Request", Ft = "Created", Zt = "Availability", Qt = "pending", Xt = "approved", ei = "declined", ti = "available", ii = "failed", ni = "unknown", ri = "library", ai = "watchlist", Se = {
  "Not rated": "Not rated",
  Terrible: Qe,
  "Very Poor": "Very Poor",
  Poor: Xe,
  "Below Average": "Below Average",
  Average: et,
  Good: tt,
  Great: it,
  Excellent: nt,
  Masterpiece: rt,
  Overview: at,
  Discover: ot,
  "My Library": "My Library",
  Watchlist: st,
  History: lt,
  "Where to Watch": "Where to Watch",
  Requests: dt,
  Settings: ct,
  "About & credits": "About & credits",
  "Your cinema": "Your cinema",
  "Back to": "Back to",
  "In your library": "In your library",
  "On your watchlist": "On your watchlist",
  "Titles watched": "Titles watched",
  "Viewing sessions": "Viewing sessions",
  "Recently watched": "Recently watched",
  "All history": "All history",
  "Your viewing history will show up here after your first viewing.": "Your viewing history will show up here after your first viewing.",
  "Watchlist highlights": "Watchlist highlights",
  "View watchlist": "View watchlist",
  "Your watchlist is empty. Search for a title in Discover to add one.": "Your watchlist is empty. Search for a title in Discover to add one.",
  "Recently added": "Recently added",
  "Open library": "Open library",
  "Your library is empty. Add a title from Discover to get started.": "Your library is empty. Add a title from Discover to get started.",
  "Suggested for you": "Suggested for you",
  "Try again": "Try again",
  "Loading CineTrack": "Loading CineTrack",
  "Connecting to your library.": "Connecting to your library.",
  "Connection lost": "Connection lost",
  "Waiting for Home Assistant to reconnect.": "Waiting for Home Assistant to reconnect.",
  "Could not load CineTrack": "Could not load CineTrack",
  "Check that the integration is available, then try again.": "Check that the integration is available, then try again.",
  "CineTrack Watchlist": "CineTrack Watchlist",
  "CineTrack Recently Watched": "CineTrack Recently Watched",
  "CineTrack Subscriptions": "CineTrack Subscriptions",
  "CineTrack Random Recommendation": "CineTrack Random Recommendation",
  "CineTrack Pending Requests": "CineTrack Pending Requests",
  Title: ht,
  "Maximum items": "Maximum items",
  "Media type": "Media type",
  "Movies and TV shows": "Movies and TV shows",
  Movies: ut,
  "TV shows": "TV shows",
  "Choose from": "Choose from",
  "Library and watchlist": "Library and watchlist",
  Library: gt,
  Movie: vt,
  "TV show": "TV show",
  "Pending approval": "Pending approval",
  "Approved · availability not confirmed": "Approved · availability not confirmed",
  "Outcome not confirmed": "Outcome not confirmed",
  "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.": "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.",
  "CineTrack could not be loaded. Check the integration and administrator access.": "CineTrack could not be loaded. Check the integration and administrator access.",
  "Loading CineTrack…": "Loading CineTrack…",
  "Home Assistant is disconnected.": "Home Assistant is disconnected.",
  "No confirmed subscription matches to show.": "No confirmed subscription matches to show.",
  "No matching titles to show.": "No matching titles to show.",
  "Open CineTrack": "Open CineTrack",
  "Choose again": "Choose again",
  Refresh: mt,
  "This product uses the TMDB API but is not endorsed or certified by TMDB.": "This product uses the TMDB API but is not endorsed or certified by TMDB.",
  "Powered by": "Powered by",
  Watched: bt,
  Unwatched: pt,
  "Episode logged": "Episode logged",
  Unstarted: yt,
  "Search this collection": "Search this collection",
  "Search by title": "Search by title",
  "Clear search": "Clear search",
  "Search collection": "Search collection",
  "Refresh collection": "Refresh collection",
  Type: kt,
  "All titles": "All titles",
  "Viewing status": "Viewing status",
  All: ft,
  Sort: wt,
  "No titles match these filters.": "No titles match these filters.",
  "Your library is empty. Find a movie or show in Discover.": "Your library is empty. Find a movie or show in Discover.",
  "Your watchlist is empty. Find a movie or show in Discover.": "Your watchlist is empty. Find a movie or show in Discover.",
  "Search movies and shows": "Search movies and shows",
  Search: Ct,
  "Refresh search and library": "Refresh search and library",
  "Searching TMDB": "Searching TMDB",
  "Loading recommendations": "Loading recommendations",
  "Loading popular titles from TMDB.": "Loading popular titles from TMDB.",
  "Looking for matching titles.": "Looking for matching titles.",
  "Recommended movies": "Recommended movies",
  "Recommended TV shows": "Recommended TV shows",
  Previous: Tt,
  Next: $t,
  Page: At,
  of: jt,
  "No results found. Try another title.": "No results found. Try another title.",
  "No recommendations available. Try again later.": "No recommendations available. Try again later.",
  "Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.": "Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.",
  "Poster images load from TMDB's image host and may disclose your IP address to it.": "Poster images load from TMDB's image host and may disclose your IP address to it.",
  "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.": "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.",
  "View details for": "View details for",
  "Poster for": "Poster for",
  Releases: _t,
  "Remove from watchlist": "Remove from watchlist",
  "Add to watchlist": "Add to watchlist",
  "Request on Jellyseerr": "Request on Jellyseerr",
  "Log viewing": "Log viewing",
  "Watched at": "Watched at",
  Save: St,
  Cancel: Rt,
  Season: Dt,
  Episode: Mt,
  "Diary rating": "Diary rating",
  "Personal rating": "Personal rating",
  "Last logged": "Last logged",
  Logged: Pt,
  "Letterboxd diary date": "Letterboxd diary date",
  "Updated viewing": "Updated viewing",
  "Open Letterboxd to log manually": "Open Letterboxd to log manually",
  "Edit viewing": "Edit viewing",
  "Remove viewing": "Remove viewing",
  "Edit viewing of": "Edit viewing of",
  "Remove viewing of": "Remove viewing of",
  "Enter both season and episode, or leave both blank.": "Enter both season and episode, or leave both blank.",
  Log: Lt,
  "Viewing saved": "Viewing saved",
  "Viewing not confirmed": "Viewing not confirmed",
  "Personal rating for this title": "Personal rating for this title",
  "Leave rating unchanged": "Leave rating unchanged",
  "Choosing a rating replaces any existing personal rating for this title.": "Choosing a rating replaces any existing personal rating for this title.",
  "Enter both to log an episode, or leave both blank to log the whole show.": "Enter both to log an episode, or leave both blank to log the whole show.",
  "Saving…": "Saving…",
  "Save viewing": "Save viewing",
  "Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.": "Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.",
  "Open Letterboxd ↗": "Open Letterboxd ↗",
  Done: xt,
  "The file must be at most 1 MB.": "The file must be at most 1 MB.",
  "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.": "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.",
  "Choose at least one entry to import.": "Choose at least one entry to import.",
  "Import {count} selected diary entries into CineTrack?": "Import {count} selected diary entries into CineTrack?",
  "Imported {count} viewing sessions. Personal ratings were not changed.": "Imported {count} viewing sessions. Personal ratings were not changed.",
  "Import failed: the library may have changed or a selected viewing already exists. Select the file again to refresh the preview.": "Import failed: the library may have changed or a selected viewing already exists. Select the file again to refresh the preview.",
  "Import Letterboxd diary": "Import Letterboxd diary",
  "Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.": "Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.",
  "Diary CSV": "Diary CSV",
  "Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.": "Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.",
  "Import as": "Import as",
  Skip: Jt,
  "Create a new movie": "Create a new movie",
  "review the possible matches": "review the possible matches",
  "possible match": "possible match",
  "already viewed on this date": "already viewed on this date",
  "Confirm selected imports": "Confirm selected imports",
  "Included in your subscriptions (last checked)": "Included in your subscriptions (last checked)",
  "Included in your subscriptions": "Included in your subscriptions",
  "Other subscriptions": "Other subscriptions",
  Free: qt,
  "Free with ads": "Free with ads",
  Rent: Vt,
  Buy: Bt,
  "Approved, not yet available": "Approved, not yet available",
  Declined: Et,
  Available: Nt,
  Failed: Ot,
  "No overview is available for this title.": "No overview is available for this title.",
  "Remove from library": "Remove from library",
  "Add to library": "Add to library",
  "Currently watching": "Currently watching",
  "No TV progress saved · an episode viewing is logged": "No TV progress saved · an episode viewing is logged",
  "Viewing history recorded · episode sessions do not mark the show watched": "Viewing history recorded · episode sessions do not mark the show watched",
  "View on TMDB ↗": "View on TMDB ↗",
  "Letterboxd assisted logging": "Letterboxd assisted logging",
  "CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.": "CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.",
  "Jellyseerr request status": "Jellyseerr request status",
  "Media server requests": "Media server requests",
  "Checking Jellyseerr…": "Checking Jellyseerr…",
  "Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.": "Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.",
  "Jellyseerr is unavailable. Local CineTrack tracking is unaffected.": "Jellyseerr is unavailable. Local CineTrack tracking is unaffected.",
  "Library status": "Library status",
  "Partially available": "Partially available",
  "Being added": "Being added",
  "Pending in the media server": "Pending in the media server",
  "Previously removed": "Previously removed",
  "Not in the library": "Not in the library",
  "Request status": "Request status",
  Unknown: Ht,
  "CineTrack will reconcile this uncertain request before another submission.": "CineTrack will reconcile this uncertain request before another submission.",
  "Refresh request status": "Refresh request status",
  "Request movie": "Request movie",
  "Request TV show": "Request TV show",
  "Streaming availability": "Streaming availability",
  "Where to watch": "Where to watch",
  Region: It,
  "your configured region": "your configured region",
  "Checking provider availability…": "Checking provider availability…",
  "Availability could not be checked. Try again.": "Availability could not be checked. Try again.",
  "This title has no TMDB reference, so availability has not been checked.": "This title has no TMDB reference, so availability has not been checked.",
  "Last checked": "Last checked",
  "This availability data may be out of date.": "This availability data may be out of date.",
  "At the last check, subscription services were listed, but none matched your subscriptions.": "At the last check, subscription services were listed, but none matched your subscriptions.",
  "Subscription services are available, but none match your subscriptions.": "Subscription services are available, but none match your subscriptions.",
  "No providers were listed at the last check; refresh to confirm.": "No providers were listed at the last check; refresh to confirm.",
  "No known availability in {region}.": "No known availability in {region}.",
  "Refresh availability": "Refresh availability",
  "Check availability": "Check availability",
  "Streaming availability data provided by": "Streaming availability data provided by",
  "Regional listings can be incomplete or change over time.": "Regional listings can be incomplete or change over time.",
  "Your tracking": "Your tracking",
  "Record a viewing or add this title to your library or watchlist to start tracking it.": "Record a viewing or add this title to your library or watchlist to start tracking it.",
  "Not in your library": "Not in your library",
  "Not on your watchlist": "Not on your watchlist",
  "not rated": "not rated",
  stars: zt,
  "Update rating": "Update rating",
  "Set rating": "Set rating",
  "Remove rating": "Remove rating",
  "TV progress": "TV progress",
  "Unstarted · progress is tracked separately from watched episodes.": "Unstarted · progress is tracked separately from watched episodes.",
  "Save progress": "Save progress",
  "Completed and paused states are not supported by the tracking model.": "Completed and paused states are not supported by the tracking model.",
  "Record a viewing": "Record a viewing",
  "Record viewing": "Record viewing",
  "Viewing history": "Viewing history",
  Remove: Wt,
  "No viewings recorded.": "No viewings recorded.",
  "Cast and crew": "Cast and crew",
  Cast: Ut,
  Crew: Yt,
  "No cast information available.": "No cast information available.",
  Recommended: Gt,
  "Artwork is loaded from TMDB and may disclose your IP address to its image host.": "Artwork is loaded from TMDB and may disclose your IP address to its image host.",
  "Search Jellyseerr": "Search Jellyseerr",
  "Search Jellyseerr's catalog and see whether a title is already in your media server library.": "Search Jellyseerr's catalog and see whether a title is already in your media server library.",
  "Search movies and TV shows": "Search movies and TV shows",
  "Searching…": "Searching…",
  "Approved · not yet available": "Approved · not yet available",
  "Available in library": "Available in library",
  "Not in library": "Not in library",
  Request: Kt,
  "No Jellyseerr results found.": "No Jellyseerr results found.",
  "Your requests": "Your requests",
  Created: Ft,
  "Refresh request for": "Refresh request for",
  "Refresh request": "Refresh request",
  "Delete request for": "Delete request for",
  "Delete request": "Delete request",
  "No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.": "No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.",
  "No TMDB reference": "No TMDB reference",
  "Availability not yet checked": "Availability not yet checked",
  "Checking availability…": "Checking availability…",
  "Could not check availability": "Could not check availability",
  "Last checked {date}; refresh to confirm": "Last checked {date}; refresh to confirm",
  "Available through your subscription in {region}": "Available through your subscription in {region}",
  "No matching subscriptions in {region}": "No matching subscriptions in {region}",
  "Loading titles": "Loading titles",
  "Getting your local CineTrack titles.": "Getting your local CineTrack titles.",
  "Could not load titles": "Could not load titles",
  "Your local titles could not be loaded. Try again.": "Your local titles could not be loaded. Try again.",
  "My subscriptions": "My subscriptions",
  "No matching subscriptions": "No matching subscriptions",
  "Availability check failed": "Availability check failed",
  "Search titles": "Search titles",
  Availability: Zt,
  "Checking availability": "Checking availability",
  "Retry availability": "Retry availability",
  "No TMDB ID": "No TMDB ID",
  "Jellyseerr request": "Jellyseerr request",
  "Last recorded request": "Last recorded request",
  "Available on media server": "Available on media server",
  "Partially available on media server": "Partially available on media server",
  "Processing on media server": "Processing on media server",
  "Pending on media server": "Pending on media server",
  "Media server status unknown": "Media server status unknown",
  "Jellyseerr status unavailable": "Jellyseerr status unavailable",
  "via Jellyseerr": "via Jellyseerr",
  "Included in your subscription": "Included in your subscription",
  "View options on TMDB ↗": "View options on TMDB ↗",
  "Provider data could not be refreshed; no availability conclusion is available.": "Provider data could not be refreshed; no availability conclusion is available.",
  for: "for",
  "No titles match this availability filter.": "No titles match this availability filter.",
  "No titles in your library, watchlist, or active requests.": "No titles in your library, watchlist, or active requests.",
  "Availability varies by region and may be incomplete. Posters and provider logos load from TMDB's image host and may disclose your IP address.": "Availability varies by region and may be incomplete. Posters and provider logos load from TMDB's image host and may disclose your IP address.",
  "Loading title": "Loading title",
  "Getting metadata and personal tracking details.": "Getting metadata and personal tracking details.",
  "Title unavailable": "Title unavailable",
  "Could not load this title. Try again.": "Could not load this title. Try again.",
  "CineTrack credits": "CineTrack credits",
  "Movie and TV data": "Movie and TV data",
  "Availability data is provided by JustWatch via TMDB.": "Availability data is provided by JustWatch via TMDB.",
  "CineTrack settings": "CineTrack settings",
  "Manage integration options in Home Assistant under Settings › Devices & services › CineTrack.": "Manage integration options in Home Assistant under Settings › Devices & services › CineTrack.",
  "Find where to watch": "Find where to watch",
  "Streaming availability is not available yet.": "Streaming availability is not available yet.",
  "Open Home Assistant navigation menu": "Open Home Assistant navigation menu",
  "CineTrack navigation": "CineTrack navigation",
  "Could not refresh CineTrack data. Try refreshing again.": "Could not refresh CineTrack data. Try refreshing again.",
  "Availability could not be checked. Try refreshing.": "Availability could not be checked. Try refreshing.",
  "TMDB details are unavailable. Your local tracking data is still available.": "TMDB details are unavailable. Your local tracking data is still available.",
  "TMDB search failed. Check your connection and try again.": "TMDB search failed. Check your connection and try again.",
  "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.": "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.",
  "The deleted Jellyseerr request was removed from CineTrack.": "The deleted Jellyseerr request was removed from CineTrack.",
  "Jellyseerr request status refreshed.": "Jellyseerr request status refreshed.",
  "Could not confirm the request status. Check Jellyseerr before retrying.": "Could not confirm the request status. Check Jellyseerr before retrying.",
  "Cancel the request for {title} in Jellyseerr and remove its CineTrack record? This may affect other users.": "Cancel the request for {title} in Jellyseerr and remove its CineTrack record? This may affect other users.",
  "The request was removed from Jellyseerr and CineTrack.": "The request was removed from Jellyseerr and CineTrack.",
  "Could not confirm request removal. Refresh its status or check Jellyseerr before trying again.": "Could not confirm request removal. Refresh its status or check Jellyseerr before trying again.",
  "Last CineTrack request": "Last CineTrack request",
  "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.": "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.",
  "Home Assistant is disconnected. Reconnect and try again.": "Home Assistant is disconnected. Reconnect and try again.",
  "Jellyseerr is not configured. Configure it in CineTrack options to request titles.": "Jellyseerr is not configured. Configure it in CineTrack options to request titles.",
  "{title} was removed from your watchlist.": "{title} was removed from your watchlist.",
  "{title} is on your watchlist.": "{title} is on your watchlist.",
  "The request outcome is unknown. Check Requests and refresh its status before trying again.": "The request outcome is unknown. Check Requests and refresh its status before trying again.",
  "Jellyseerr request status for {title}: {status}.": "Jellyseerr request status for {title}: {status}.",
  "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying.": "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying.",
  "Jellyseerr could not be reached or the title could not be prepared. No request was submitted.": "Jellyseerr could not be reached or the title could not be prepared. No request was submitted.",
  "Could not update your watchlist. Refresh and try again.": "Could not update your watchlist. Refresh and try again.",
  "Viewing saved in CineTrack.": "Viewing saved in CineTrack.",
  "Viewing and personal rating saved in CineTrack.": "Viewing and personal rating saved in CineTrack.",
  "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again.": "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again.",
  "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.": "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.",
  "Could not prepare this title for logging. Check the connection and try again.": "Could not prepare this title for logging. Check the connection and try again.",
  "Could not confirm the request status. Do not retry until Jellyseerr has been checked.": "Could not confirm the request status. Do not retry until Jellyseerr has been checked.",
  "Remove {title} from your {kind}? Viewing history and ratings will remain.": "Remove {title} from your {kind}? Viewing history and ratings will remain.",
  "Remove this viewing session? This cannot be undone.": "Remove this viewing session? This cannot be undone.",
  "Remove your personal rating?": "Remove your personal rating?",
  "The request outcome is unknown. Refresh its status before trying again.": "The request outcome is unknown. Refresh its status before trying again.",
  "Jellyseerr request status: {status}.": "Jellyseerr request status: {status}.",
  "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there.": "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there.",
  "Your changes have been saved.": "Your changes have been saved.",
  "Could not confirm the Jellyseerr request. Refresh request status before retrying.": "Could not confirm the Jellyseerr request. Refresh request status before retrying.",
  "Could not save your change. Your data may have changed; refresh and try again.": "Could not save your change. Your data may have changed; refresh and try again.",
  "Availability could not be refreshed. Try again later.": "Availability could not be refreshed. Try again later.",
  "Viewing session removed.": "Viewing session removed.",
  "Could not remove the viewing. Refresh and try again.": "Could not remove the viewing. Refresh and try again.",
  "Viewing session updated.": "Viewing session updated.",
  "Could not update the viewing. Refresh and try again.": "Could not update the viewing. Refresh and try again.",
  pending: Qt,
  approved: Xt,
  declined: ei,
  available: ti,
  failed: ii,
  unknown: ni,
  "partially available": "partially available",
  "being added": "being added",
  "pending in media server": "pending in media server",
  library: ri,
  watchlist: ai,
  "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.",
  "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB."
}, oi = "Verschrikkelijk", si = "Slecht", li = "Gemiddeld", di = "Goed", ci = "Erg goed", hi = "Uitstekend", ui = "Meesterwerk", gi = "Overzicht", vi = "Ontdekken", mi = "Kijklijst", bi = "Geschiedenis", pi = "Aanvragen", yi = "Instellingen", ki = "Titel", fi = "Films", wi = "Bibliotheek", Ci = "Film", Ti = "Vernieuwen", $i = "Bekeken", Ai = "Niet bekeken", ji = "Niet begonnen", _i = "Type", Si = "Alles", Ri = "Sorteren", Di = "Zoeken", Mi = "Vorige", Pi = "Volgende", Li = "Pagina", xi = "van", Ji = "Verschijnt op", qi = "Opslaan", Vi = "Annuleren", Bi = "Seizoen", Ei = "Aflevering", Ni = "Vastgelegd", Oi = "Vastleggen:", Hi = "Klaar", Ii = "Overslaan", zi = "Gratis", Wi = "Huren", Ui = "Kopen", Yi = "Afgewezen", Gi = "Beschikbaar", Ki = "Mislukt", Fi = "Onbekend", Zi = "Regio", Qi = "sterren", Xi = "Verwijderen", en = "Cast", tn = "Crew", nn = "Aanbevolen", rn = "Aanvraag", an = "Aangemaakt", on = "Beschikbaarheid", sn = "wacht op goedkeuring", ln = "goedgekeurd, nog niet beschikbaar", dn = "afgewezen", cn = "beschikbaar", hn = "mislukt", un = "onbekend", gn = "bibliotheek", vn = "kijklijst", mn = {
  "Not rated": "Niet beoordeeld",
  Terrible: oi,
  "Very Poor": "Zeer slecht",
  Poor: si,
  "Below Average": "Onder gemiddeld",
  Average: li,
  Good: di,
  Great: ci,
  Excellent: hi,
  Masterpiece: ui,
  Overview: gi,
  Discover: vi,
  "My Library": "Mijn bibliotheek",
  Watchlist: mi,
  History: bi,
  "Where to Watch": "Waar te kijken",
  Requests: pi,
  Settings: yi,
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
  Title: ki,
  "Maximum items": "Maximumaantal",
  "Media type": "Mediatype",
  "Movies and TV shows": "Films en series",
  Movies: fi,
  "TV shows": "Series",
  "Choose from": "Kiezen uit",
  "Library and watchlist": "Bibliotheek en kijklijst",
  Library: wi,
  Movie: Ci,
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
  Refresh: Ti,
  "This product uses the TMDB API but is not endorsed or certified by TMDB.": "Dit product gebruikt de TMDB-API, maar wordt niet ondersteund of gecertificeerd door TMDB.",
  "Powered by": "Mogelijk gemaakt door",
  Watched: $i,
  Unwatched: Ai,
  "Episode logged": "Aflevering vastgelegd",
  Unstarted: ji,
  "Search this collection": "Doorzoek deze verzameling",
  "Search by title": "Zoek op titel",
  "Clear search": "Zoekopdracht wissen",
  "Search collection": "Verzameling doorzoeken",
  "Refresh collection": "Verzameling vernieuwen",
  Type: _i,
  "All titles": "Alle titels",
  "Viewing status": "Kijkstatus",
  All: Si,
  Sort: Ri,
  "No titles match these filters.": "Geen titels voldoen aan deze filters.",
  "Your library is empty. Find a movie or show in Discover.": "Je bibliotheek is leeg. Zoek een film of serie bij Ontdekken.",
  "Your watchlist is empty. Find a movie or show in Discover.": "Je kijklijst is leeg. Zoek een film of serie bij Ontdekken.",
  "Search movies and shows": "Zoek films en series",
  Search: Di,
  "Refresh search and library": "Zoekresultaten en bibliotheek vernieuwen",
  "Searching TMDB": "TMDB doorzoeken",
  "Loading recommendations": "Aanbevelingen laden",
  "Loading popular titles from TMDB.": "Populaire titels van TMDB laden.",
  "Looking for matching titles.": "Zoeken naar overeenkomende titels.",
  "Recommended movies": "Aanbevolen films",
  "Recommended TV shows": "Aanbevolen series",
  Previous: Mi,
  Next: Pi,
  Page: Li,
  of: xi,
  "No results found. Try another title.": "Geen resultaten gevonden. Probeer een andere titel.",
  "No recommendations available. Try again later.": "Geen aanbevelingen beschikbaar. Probeer het later opnieuw.",
  "Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.": "Zoek in TMDB naar een film of serie. Je lokale bibliotheek wordt pas gewijzigd wanneer je een actie bij een titel kiest.",
  "Poster images load from TMDB's image host and may disclose your IP address to it.": "Posters worden geladen van de afbeeldingenserver van TMDB, die daarbij mogelijk je IP-adres ontvangt.",
  "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.": "Nog geen kijkbeurten. Leg elke kijkbeurt vast op de detailpagina van een titel; opnieuw bekijken wordt als aparte kijkbeurt opgeslagen.",
  "View details for": "Details bekijken voor",
  "Poster for": "Poster van",
  Releases: Ji,
  "Remove from watchlist": "Van kijklijst verwijderen",
  "Add to watchlist": "Aan kijklijst toevoegen",
  "Request on Jellyseerr": "Aanvragen via Jellyseerr",
  "Log viewing": "Kijkbeurt vastleggen",
  "Watched at": "Bekeken op",
  Save: qi,
  Cancel: Vi,
  Season: Bi,
  Episode: Ei,
  "Diary rating": "Dagboekwaardering",
  "Personal rating": "Persoonlijke waardering",
  "Last logged": "Laatst vastgelegd",
  Logged: Ni,
  "Letterboxd diary date": "Letterboxd-dagboekdatum",
  "Updated viewing": "Bijgewerkte kijkbeurt",
  "Open Letterboxd to log manually": "Open Letterboxd om handmatig vast te leggen",
  "Edit viewing": "Kijkbeurt bewerken",
  "Remove viewing": "Kijkbeurt verwijderen",
  "Edit viewing of": "Kijkbeurt bewerken van",
  "Remove viewing of": "Kijkbeurt verwijderen van",
  "Enter both season and episode, or leave both blank.": "Vul zowel seizoen als aflevering in, of laat beide leeg.",
  Log: Oi,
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
  Done: Hi,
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
  Skip: Ii,
  "Create a new movie": "Nieuwe film aanmaken",
  "review the possible matches": "controleer de mogelijke overeenkomsten",
  "possible match": "mogelijke overeenkomst",
  "already viewed on this date": "al bekeken op deze datum",
  "Confirm selected imports": "Geselecteerde imports bevestigen",
  "Included in your subscriptions (last checked)": "Inbegrepen in je abonnementen (laatste controle)",
  "Included in your subscriptions": "Inbegrepen in je abonnementen",
  "Other subscriptions": "Andere abonnementen",
  Free: zi,
  "Free with ads": "Gratis met advertenties",
  Rent: Wi,
  Buy: Ui,
  "Approved, not yet available": "Goedgekeurd, nog niet beschikbaar",
  Declined: Yi,
  Available: Gi,
  Failed: Ki,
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
  Unknown: Fi,
  "CineTrack will reconcile this uncertain request before another submission.": "CineTrack controleert deze onzekere aanvraag voordat een nieuwe wordt ingediend.",
  "Refresh request status": "Aanvraagstatus vernieuwen",
  "Request movie": "Film aanvragen",
  "Request TV show": "Serie aanvragen",
  "Streaming availability": "Streamingbeschikbaarheid",
  "Where to watch": "Waar te kijken",
  Region: Zi,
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
  "Record a viewing or add this title to your library or watchlist to start tracking it.": "Leg een kijkbeurt vast of voeg deze titel toe aan je bibliotheek of kijklijst om deze bij te houden.",
  "Not in your library": "Niet in je bibliotheek",
  "Not on your watchlist": "Niet op je kijklijst",
  "not rated": "niet beoordeeld",
  stars: Qi,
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
  Remove: Xi,
  "No viewings recorded.": "Geen kijkbeurten vastgelegd.",
  "Cast and crew": "Cast en crew",
  Cast: en,
  Crew: tn,
  "No cast information available.": "Geen informatie over de cast beschikbaar.",
  Recommended: nn,
  "Artwork is loaded from TMDB and may disclose your IP address to its image host.": "Afbeeldingen worden geladen van TMDB, waarvan de afbeeldingenserver mogelijk je IP-adres ontvangt.",
  "Search Jellyseerr": "Jellyseerr doorzoeken",
  "Search Jellyseerr's catalog and see whether a title is already in your media server library.": "Doorzoek de catalogus van Jellyseerr en bekijk of een titel al in je mediaserverbibliotheek staat.",
  "Search movies and TV shows": "Zoek films en series",
  "Searching…": "Zoeken…",
  "Approved · not yet available": "Goedgekeurd · nog niet beschikbaar",
  "Available in library": "Beschikbaar in bibliotheek",
  "Not in library": "Niet in bibliotheek",
  Request: rn,
  "No Jellyseerr results found.": "Geen Jellyseerr-resultaten gevonden.",
  "Your requests": "Jouw aanvragen",
  Created: an,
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
  Availability: on,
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
  "Could not update the viewing. Refresh and try again.": "De kijkbeurt kon niet worden bijgewerkt. Vernieuw en probeer het opnieuw.",
  pending: sn,
  approved: ln,
  declined: dn,
  available: cn,
  failed: hn,
  unknown: un,
  "partially available": "gedeeltelijk beschikbaar",
  "being added": "wordt toegevoegd",
  "pending in media server": "in afwachting op de mediaserver",
  library: gn,
  watchlist: vn,
  "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "{checked} van {total} titels gecontroleerd. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB.",
  "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "{checked} van {total} titels gecontroleerd; {failures} controles mislukt of verlopen. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB."
}, ye = /* @__PURE__ */ Object.assign({
  "./translations/en.json": Se,
  "./translations/nl.json": mn
});
function bn(n) {
  var e;
  return ((n == null ? void 0 : n.language) ?? ((e = n == null ? void 0 : n.locale) == null ? void 0 : e.language) ?? "en").toLowerCase().split(/[-_]/)[0];
}
function ae(n, e) {
  var i, r, a;
  const t = ((n == null ? void 0 : n.language) ?? ((i = n == null ? void 0 : n.locale) == null ? void 0 : i.language) ?? "en").toLowerCase().replace(/_/g, "-");
  return ((r = ye[`./translations/${t}.json`]) == null ? void 0 : r[e]) ?? ((a = ye[`./translations/${bn(n)}.json`]) == null ? void 0 : a[e]) ?? Se[e];
}
function pn(n, e, t) {
  return ae(n, e).replace(/\{(\w+)\}/g, (i, r) => r in t ? String(t[r]) : i);
}
function yn(n, e, t, i) {
  return pn(n, i ? "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB." : "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.", { checked: e, total: t, failures: i });
}
function kn(n, e = Date.now()) {
  const t = Date.parse(n.fetched_at);
  return !Number.isFinite(t) || e - t >= 720 * 60 * 1e3;
}
function fn(n, e) {
  return n.callWS({ type: "cinetrack/v1/overview", config_entry_id: e });
}
async function wn(n, e, t) {
  return (await Re(n, "requests", e, t)).items;
}
async function ke(n, e, t, i) {
  return (await n.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t
  })).items;
}
async function Cn(n, e, t) {
  return (await Re(n, "history/detailed", e, t)).items;
}
async function Tn(n, e, t, i) {
  return (await n.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: e,
    profile_id: t,
    kind: i
  })).items;
}
async function $n(n, e, t, i, r = !1) {
  return (await n.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: e,
    media_type: t,
    external_id: i,
    refresh: r
  })).availability;
}
async function Re(n, e, t, i) {
  return n.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: t,
    profile_id: i
  });
}
function An(n, e) {
  var c, g, h, y;
  const t = n == null ? void 0 : n.locale, i = (t == null ? void 0 : t.date_format) === "system" ? void 0 : (t == null ? void 0 : t.language) ?? (n == null ? void 0 : n.language), r = /^\d{4}-\d{2}-\d{2}$/.test(e), a = r ? "UTC" : (t == null ? void 0 : t.time_zone) === "server" ? (c = n == null ? void 0 : n.config) == null ? void 0 : c.time_zone : void 0, o = new Date(r ? `${e}T00:00:00Z` : e), l = new Intl.DateTimeFormat(i, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: a
  });
  if ((t == null ? void 0 : t.date_format) === "custom" && t.date_format_custom) {
    const b = t.date_format_custom, v = b.match(/YYYY|YY|MM|M|DD|D|[-/. ]/g), d = v == null ? void 0 : v.filter((p) => /^[YMD]/.test(p)).map((p) => p[0]);
    if ((v == null ? void 0 : v.join("")) === b && (d == null ? void 0 : d.length) === 3 && new Set(d).size === 3)
      return v.map((p) => {
        const m = p[0] === "Y" ? "year" : p[0] === "M" ? "month" : p[0] === "D" ? "day" : void 0;
        if (!m) return p;
        const w = p === "YY" || p === "MM" || p === "DD" ? "2-digit" : "numeric";
        return new Intl.DateTimeFormat(i, { [m]: w, timeZone: a }).formatToParts(o).find((x) => x.type === m).value;
      }).join("");
  }
  let s = l.format(o);
  if ((t == null ? void 0 : t.date_format) === "DMY" || (t == null ? void 0 : t.date_format) === "MDY" || (t == null ? void 0 : t.date_format) === "YMD") {
    const b = l.formatToParts(o), v = {
      D: (g = b.find((m) => m.type === "day")) == null ? void 0 : g.value,
      M: (h = b.find((m) => m.type === "month")) == null ? void 0 : h.value,
      Y: (y = b.find((m) => m.type === "year")) == null ? void 0 : y.value
    }, d = t.date_format.split("").map((m) => v[m]);
    let p = 0;
    s = b.map(
      (m) => m.type === "day" || m.type === "month" || m.type === "year" ? d[p++] : m.value
    ).join("");
  }
  return s;
}
const M = {
  watchlist: { tag: "cinetrack-watchlist-card", name: "CineTrack Watchlist", description: "Recently added watchlist titles." },
  recent: { tag: "cinetrack-recently-watched-card", name: "CineTrack Recently Watched", description: "Recent viewing sessions, including rewatches." },
  available: { tag: "cinetrack-subscriptions-card", name: "CineTrack Subscriptions", description: "Titles available through configured subscriptions." },
  random: { tag: "cinetrack-random-card", name: "CineTrack Random Recommendation", description: "Choose a random title from your library or watchlist." },
  requests: { tag: "cinetrack-requests-card", name: "CineTrack Pending Requests", description: "Local Jellyseerr request observations." }
}, jn = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
function X(n) {
  if (!n || typeof n != "object" || typeof n.type != "string" || !Object.values(M).some((e) => n.type === `custom:${e.tag}`))
    throw new Error("Invalid CineTrack card type");
  if (n.title !== void 0 && (typeof n.title != "string" || n.title.length > 100))
    throw new Error("Title must be text of at most 100 characters");
  if (n.limit !== void 0 && (!Number.isInteger(n.limit) || n.limit < 1 || n.limit > 20))
    throw new Error("Limit must be an integer from 1 to 20");
  if (n.media_type !== void 0 && !["all", "movie", "tv"].includes(n.media_type))
    throw new Error("Invalid media type");
  if (n.source !== void 0 && !["both", "library", "watchlist"].includes(n.source))
    throw new Error("Invalid title source");
}
class ee extends D {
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
    if (!this.config) return u;
    const e = this.config.type === `custom:${M.random.tag}`, t = (i) => ae(this.hass, i);
    return k`
      <label>${t("Title")}<input .value=${this.config.title ?? ""} maxlength="100"
        @change=${(i) => this.updateField("title", i.target.value)}></label>
      ${e ? u : k`<label>${t("Maximum items")}<input type="number" min="1" max="20" .value=${String(this.config.limit ?? 5)}
        @change=${(i) => this.updateField("limit", i.target.value)}></label>`}
      <label>${t("Media type")}<select .value=${this.config.media_type ?? "all"}
        @change=${(i) => this.updateField("media_type", i.target.value)}>
        <option value="all">${t("Movies and TV shows")}</option><option value="movie">${t("Movies")}</option><option value="tv">${t("TV shows")}</option>
      </select></label>
      ${e ? k`<label>${t("Choose from")}<select .value=${this.config.source ?? "both"}
        @change=${(i) => this.updateField("source", i.target.value)}>
        <option value="both">${t("Library and watchlist")}</option><option value="library">${t("Library")}</option><option value="watchlist">${t("Watchlist")}</option>
      </select></label>` : u}
    `;
  }
}
f(ee, "properties", { config: { state: !0 }, hass: { attribute: !1 } }), f(ee, "styles", Ce`
    label { display: grid; gap: 5px; margin: 12px 0; color: var(--secondary-text-color); }
    input, select { font: inherit; color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 6px; padding: 8px; }
  `);
class te extends D {
  constructor() {
    super();
    f(this, "connection");
    f(this, "connected");
    f(this, "userId");
    f(this, "messageKey");
    f(this, "messageSummary");
    f(this, "generation", 0);
    f(this, "configChanged", !1);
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
    var t, i, r, a, o, l, s, c;
    (this.configChanged || this.connection !== ((t = this.hass) == null ? void 0 : t.connection) || this.connected !== ((i = this.hass) == null ? void 0 : i.connected) || this.userId !== ((a = (r = this.hass) == null ? void 0 : r.user) == null ? void 0 : a.id)) && (this.configChanged = !1, this.connection = (o = this.hass) == null ? void 0 : o.connection, this.connected = (l = this.hass) == null ? void 0 : l.connected, this.userId = (c = (s = this.hass) == null ? void 0 : s.user) == null ? void 0 : c.id, this.load());
  }
  get kind() {
    return Object.keys(M).find((t) => {
      var i;
      return ((i = this.config) == null ? void 0 : i.type) === `custom:${M[t].tag}`;
    });
  }
  matchesFilter(t) {
    var i;
    return !((i = this.config) != null && i.media_type) || this.config.media_type === "all" || this.config.media_type === t.media_type;
  }
  async collections(t, i, r, a) {
    const [o, l] = await Promise.all([
      a !== "watchlist" ? ke(t, i, r, "library") : Promise.resolve([]),
      a !== "library" ? ke(t, i, r, "watchlist") : Promise.resolve([])
    ]);
    return [...new Map([...o, ...l].filter((s) => this.matchesFilter(s)).map((s) => [s.id, s])).values()];
  }
  async load() {
    const t = ++this.generation, i = this.hass, r = this.config;
    if (!(!i || !r || !this.isConnected)) {
      if (this.rows = [], this.message = "", this.messageKey = void 0, this.messageSummary = void 0, !i.connected) {
        this.state = "offline";
        return;
      }
      this.state = "loading";
      try {
        const o = (await i.callWS({ type: "config_entries/get", domain: "cinetrack" })).filter((v) => v.state === "loaded");
        if (o.length !== 1) throw new Error("CineTrack is not loaded");
        const l = o[0].entry_id, s = await fn(i, l);
        if (t !== this.generation || !this.isConnected) return;
        const c = s.profile.id;
        let g = [], h = "", y, b;
        if (this.kind === "watchlist")
          g = (await Tn(i, l, c, "watchlist")).filter((d) => this.matchesFilter(d.media)).map((d) => ({
            key: d.media.id,
            title: d.media.title,
            subtitle: "",
            subtitleKey: d.media.media_type === "tv" ? "TV show" : "Movie"
          }));
        else if (this.kind === "recent")
          g = (await Cn(i, l, c)).filter((d) => this.matchesFilter(d.media)).map((d) => ({
            key: d.viewing.id,
            title: d.media.title,
            subtitleDate: d.viewing.diary_date ?? d.viewing.watched_at,
            subtitle: d.viewing.season !== null ? ` · S${d.viewing.season} E${d.viewing.episode}` : ""
          }));
        else if (this.kind === "requests")
          g = (await wn(i, l, c)).filter((d) => this.matchesFilter(d.media) && ["pending", "approved", "unknown"].includes(d.request.status)).map((d) => ({
            key: d.request.id,
            title: d.media.title,
            subtitle: "",
            subtitleKey: { pending: "Pending approval", approved: "Approved · availability not confirmed", unknown: "Outcome not confirmed" }[d.request.status]
          })), y = "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.";
        else {
          const v = await this.collections(i, l, c, this.kind === "random" ? r.source ?? "both" : "both");
          if (this.kind === "random") {
            const d = v[Math.floor(Math.random() * v.length)];
            g = d ? [{ key: d.id, title: d.title, subtitle: "", subtitleKey: d.media_type === "tv" ? "TV show" : "Movie" }] : [];
          } else {
            const p = v.filter((w) => w.external_ids.some((x) => x.namespace === "tmdb")).slice(0, 40);
            let m = 0;
            for (let w = 0; w < p.length; w += 4) {
              if (t !== this.generation || !this.isConnected) return;
              const x = await Promise.all(p.slice(w, w + 4).map(async (S) => {
                const De = S.external_ids.find((I) => I.namespace === "tmdb");
                try {
                  const I = await $n(i, l, S.media_type, De.value);
                  if (kn(I))
                    return m++, null;
                  const oe = I.providers.filter((z) => z.included_in_subscription && z.categories.includes("subscription"));
                  return oe.length ? { key: S.id, title: S.title, subtitle: oe.map((z) => z.name).join(", ") } : null;
                } catch {
                  return m++, null;
                }
              }));
              g.push(...x.filter((S) => S !== null));
            }
            b = { checked: p.length, total: v.length, failures: m };
          }
        }
        if (t !== this.generation || !this.isConnected) return;
        this.rows = g.slice(0, r.limit ?? 5), this.messageKey = y, this.messageSummary = b, this.message = h, this.state = "ready";
      } catch {
        if (t !== this.generation || !this.isConnected) return;
        this.state = "error", this.messageKey = "CineTrack could not be loaded. Check the integration and administrator access.", this.message = this.messageKey;
      }
    }
  }
  render() {
    if (!this.config) return u;
    const t = (a) => ae(this.hass, a), i = this.config.title || t(M[this.kind].name), r = this.messageKey ? t(this.messageKey) : this.messageSummary ? yn(this.hass, this.messageSummary.checked, this.messageSummary.total, this.messageSummary.failures) : this.message;
    return k`<ha-card>
      <h2>${i}</h2>
      ${this.state === "loading" ? k`<p role="status">${t("Loading CineTrack…")}</p>` : u}
      ${this.state === "offline" ? k`<p role="status">${t("Home Assistant is disconnected.")}</p>` : u}
      ${this.state === "error" ? k`<p role="alert">${r}</p>` : u}
      ${this.state === "ready" ? k`
        ${this.rows.length ? k`<ul>${this.rows.map((a) => k`<li><strong>${a.title}</strong><span class="subtitle">${a.subtitleDate ? An(this.hass, a.subtitleDate) : ""}${a.subtitleKey ? t(a.subtitleKey) : a.subtitle}</span></li>`)}</ul>` : k`<p>${t(this.kind === "available" ? "No confirmed subscription matches to show." : "No matching titles to show.")}</p>`}
        ${r ? k`<p>${r}</p>` : u}
        ${this.kind === "available" ? k`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${jn} alt="The Movie Database"></a> · ${t("This product uses the TMDB API but is not endorsed or certified by TMDB.")} ${t("Powered by")} <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.</p>` : u}
      ` : u}
      <div class="actions"><a href="/cinetrack">${t("Open CineTrack")}</a><button type="button" @click=${this.load}>${t(this.kind === "random" ? "Choose again" : "Refresh")}</button></div>
    </ha-card>`;
  }
}
f(te, "properties", { hass: { attribute: !1 }, config: { state: !0 }, state: { state: !0 }, rows: { state: !0 }, message: { state: !0 } }), f(te, "styles", Ce`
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
const B = window;
B.customCards ?? (B.customCards = []);
for (const n of Object.values(M))
  customElements.get(n.tag) || customElements.define(n.tag, class extends te {
  }), B.customCards.some((e) => e.type === n.tag) || B.customCards.push({ type: n.tag, name: n.name, description: n.description, preview: !1 });
