var qe = Object.defineProperty;
var je = (o, e, t) => e in o ? qe(o, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : o[e] = t;
var y = (o, e, t) => je(o, typeof e != "symbol" ? e + "" : e, t);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const V = globalThis, ie = V.ShadowRoot && (V.ShadyCSS === void 0 || V.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, se = Symbol(), be = /* @__PURE__ */ new WeakMap();
let Ue = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== se) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ie && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = be.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && be.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Fe = (o) => new Ue(typeof o == "string" ? o : o + "", void 0, se), N = (o, ...e) => {
  const t = o.length === 1 ? o[0] : e.reduce((i, s, a) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + o[a + 1], o[0]);
  return new Ue(t, o, se);
}, Ze = (o, e) => {
  if (ie) o.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = V.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, o.appendChild(i);
  }
}, $e = ie ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Fe(t);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ye, defineProperty: Qe, getOwnPropertyDescriptor: Ge, getOwnPropertyNames: Ke, getOwnPropertySymbols: Je, getPrototypeOf: Xe } = Object, w = globalThis, we = w.trustedTypes, et = we ? we.emptyScript : "", j = w.reactiveElementPolyfillSupport, R = (o, e) => o, G = { toAttribute(o, e) {
  switch (e) {
    case Boolean:
      o = o ? et : null;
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
} }, Oe = (o, e) => !Ye(o, e), xe = { attribute: !0, type: String, converter: G, reflect: !1, useDefault: !1, hasChanged: Oe };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), w.litPropertyMetadata ?? (w.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let E = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = xe) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && Qe(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: a } = Ge(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const n = s == null ? void 0 : s.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, n, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? xe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(R("elementProperties"))) return;
    const e = Xe(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(R("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(R("properties"))) {
      const t = this.properties, i = [...Ke(t), ...Je(t)];
      for (const s of i) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, s] of t) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const s = this._$Eu(t, i);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const s of i) t.unshift($e(s));
    } else e !== void 0 && t.push($e(e));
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
    return Ze(e, this.constructor.elementStyles), e;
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
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const r = (((a = i.converter) == null ? void 0 : a.toAttribute) !== void 0 ? i.converter : G).toAttribute(t, i.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, r;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const n = i.getPropertyOptions(s), l = typeof n.converter == "function" ? { fromAttribute: n.converter } : ((a = n.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? n.converter : G;
      this._$Em = s;
      const p = l.fromAttribute(t, n.type);
      this[s] = p ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? p, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, a) {
    var r;
    if (e !== void 0) {
      const n = this.constructor;
      if (s === !1 && (a = this[e]), i ?? (i = n.getPropertyOptions(e)), !((i.hasChanged ?? Oe)(a, t) || i.useDefault && i.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(n._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: a }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: n } = r, l = this[a];
        n !== !0 || this._$AL.has(a) || l === void 0 || this.C(a, void 0, r, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((s) => {
        var a;
        return (a = s.hostUpdate) == null ? void 0 : a.call(s);
      }), this.update(t)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var s;
      return (s = i.hostUpdated) == null ? void 0 : s.call(i);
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
E.elementStyles = [], E.shadowRootOptions = { mode: "open" }, E[R("elementProperties")] = /* @__PURE__ */ new Map(), E[R("finalized")] = /* @__PURE__ */ new Map(), j == null || j({ ReactiveElement: E }), (w.reactiveElementVersions ?? (w.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis, _e = (o) => o, B = P.trustedTypes, ke = B ? B.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, Ne = "$lit$", $ = `lit$${Math.random().toFixed(9).slice(2)}$`, Le = "?" + $, tt = `<${Le}>`, A = document, z = () => A.createComment(""), U = (o) => o === null || typeof o != "object" && typeof o != "function", ae = Array.isArray, it = (o) => ae(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", F = `[ 	
\f\r]`, D = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Se = /-->/g, Ae = />/g, _ = RegExp(`>|${F}(?:([^\\s"'>=/]+)(${F}*=${F}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ee = /'/g, Me = /"/g, We = /^(?:script|style|textarea|title)$/i, st = (o) => (e, ...t) => ({ _$litType$: o, strings: e, values: t }), c = st(1), M = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), Ce = /* @__PURE__ */ new WeakMap(), k = A.createTreeWalker(A, 129);
function Ve(o, e) {
  if (!ae(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ke !== void 0 ? ke.createHTML(e) : e;
}
const at = (o, e) => {
  const t = o.length - 1, i = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = D;
  for (let n = 0; n < t; n++) {
    const l = o[n];
    let p, v, h = -1, m = 0;
    for (; m < l.length && (r.lastIndex = m, v = r.exec(l), v !== null); ) m = r.lastIndex, r === D ? v[1] === "!--" ? r = Se : v[1] !== void 0 ? r = Ae : v[2] !== void 0 ? (We.test(v[2]) && (s = RegExp("</" + v[2], "g")), r = _) : v[3] !== void 0 && (r = _) : r === _ ? v[0] === ">" ? (r = s ?? D, h = -1) : v[1] === void 0 ? h = -2 : (h = r.lastIndex - v[2].length, p = v[1], r = v[3] === void 0 ? _ : v[3] === '"' ? Me : Ee) : r === Me || r === Ee ? r = _ : r === Se || r === Ae ? r = D : (r = _, s = void 0);
    const g = r === _ && o[n + 1].startsWith("/>") ? " " : "";
    a += r === D ? l + tt : h >= 0 ? (i.push(p), l.slice(0, h) + Ne + l.slice(h) + $ + g) : l + $ + (h === -2 ? n : g);
  }
  return [Ve(o, a + (o[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class O {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let a = 0, r = 0;
    const n = e.length - 1, l = this.parts, [p, v] = at(e, t);
    if (this.el = O.createElement(p, i), k.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = k.nextNode()) !== null && l.length < n; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(Ne)) {
          const m = v[r++], g = s.getAttribute(h).split($), f = /([.?@])?(.*)/.exec(m);
          l.push({ type: 1, index: a, name: f[2], strings: g, ctor: f[1] === "." ? ot : f[1] === "?" ? nt : f[1] === "@" ? lt : q }), s.removeAttribute(h);
        } else h.startsWith($) && (l.push({ type: 6, index: a }), s.removeAttribute(h));
        if (We.test(s.tagName)) {
          const h = s.textContent.split($), m = h.length - 1;
          if (m > 0) {
            s.textContent = B ? B.emptyScript : "";
            for (let g = 0; g < m; g++) s.append(h[g], z()), k.nextNode(), l.push({ type: 2, index: ++a });
            s.append(h[m], z());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Le) l.push({ type: 2, index: a });
      else {
        let h = -1;
        for (; (h = s.data.indexOf($, h + 1)) !== -1; ) l.push({ type: 7, index: a }), h += $.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const i = A.createElement("template");
    return i.innerHTML = e, i;
  }
}
function C(o, e, t = o, i) {
  var r, n;
  if (e === M) return e;
  let s = i !== void 0 ? (r = t._$Co) == null ? void 0 : r[i] : t._$Cl;
  const a = U(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((n = s == null ? void 0 : s._$AO) == null || n.call(s, !1), a === void 0 ? s = void 0 : (s = new a(o), s._$AT(o, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = C(o, s._$AS(o, e.values), s, i)), e;
}
class rt {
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
    const { el: { content: t }, parts: i } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? A).importNode(t, !0);
    k.currentNode = s;
    let a = k.nextNode(), r = 0, n = 0, l = i[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let p;
        l.type === 2 ? p = new L(a, a.nextSibling, this, e) : l.type === 1 ? p = new l.ctor(a, l.name, l.strings, this, e) : l.type === 6 && (p = new ct(a, this, e)), this._$AV.push(p), l = i[++n];
      }
      r !== (l == null ? void 0 : l.index) && (a = k.nextNode(), r++);
    }
    return k.currentNode = A, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class L {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = C(this, e, t), U(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== M && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : it(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && U(this._$AH) ? this._$AA.nextSibling.data = e : this.T(A.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = O.createElement(Ve(i.h, i.h[0]), this.options)), i);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(t);
    else {
      const r = new rt(s, this), n = r.u(this.options);
      r.p(t), this.T(n), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = Ce.get(e.strings);
    return t === void 0 && Ce.set(e.strings, t = new O(e)), t;
  }
  k(e) {
    ae(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const a of e) s === t.length ? t.push(i = new L(this.O(z()), this.O(z()), this, this.options)) : i = t[s], i._$AI(a), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = _e(e).nextSibling;
      _e(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class q {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, a) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(e, t = this, i, s) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = C(this, e, t, 0), r = !U(e) || e !== this._$AH && e !== M, r && (this._$AH = e);
    else {
      const n = e;
      let l, p;
      for (e = a[0], l = 0; l < a.length - 1; l++) p = C(this, n[i + l], t, l), p === M && (p = this._$AH[l]), r || (r = !U(p) || p !== this._$AH[l]), p === d ? e = d : e !== d && (e += (p ?? "") + a[l + 1]), this._$AH[l] = p;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ot extends q {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class nt extends q {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class lt extends q {
  constructor(e, t, i, s, a) {
    super(e, t, i, s, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = C(this, e, t, 0) ?? d) === M) return;
    const i = this._$AH, s = e === d && i !== d || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== d && (i === d || s);
    s && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class ct {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    C(this, e);
  }
}
const Z = P.litHtmlPolyfillSupport;
Z == null || Z(O, L), (P.litHtmlVersions ?? (P.litHtmlVersions = [])).push("3.3.3");
const dt = (o, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new L(e.insertBefore(z(), a), a, void 0, t ?? {});
  }
  return s._$AI(o), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const S = globalThis;
class x extends E {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = dt(t, this.renderRoot, this.renderOptions);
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
var ze;
x._$litElement$ = !0, x.finalized = !0, (ze = S.litElementHydrateSupport) == null || ze.call(S, { LitElement: x });
const Y = S.litElementPolyfillSupport;
Y == null || Y({ LitElement: x });
(S.litElementVersions ?? (S.litElementVersions = [])).push("4.2.2");
const ht = N`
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
function pt(o, e) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: e });
}
async function Te(o, e, t, i) {
  return (await o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t
  })).items;
}
async function ut(o, e, t) {
  return (await gt(o, "history/detailed", e, t)).items;
}
async function Ie(o, e, t, i) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: e,
    profile_id: t,
    kind: i
  })).items;
}
async function mt(o, e, t, i) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: e,
    profile_id: t,
    media_id: i
  });
}
async function De(o, e, t, i, s) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: e,
    profile_id: t,
    media_type: i,
    namespace: s.namespace,
    external_id: s.value
  });
}
async function vt(o, e, t, i, s = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: e,
    media_type: t,
    query: i,
    page: s
  })).metadata;
}
async function He(o, e, t, i) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: e,
    media_type: t,
    external_id: i
  })).metadata;
}
async function gt(o, e, t, i) {
  return o.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: t,
    profile_id: i
  });
}
async function b(o, e, t, i, s, a) {
  return o.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: t,
    profile_id: i,
    expected_revision: s,
    ...a
  });
}
function K(o, e = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${e}${o}`;
}
function H(o) {
  var t;
  const e = (t = o.external_ids) == null ? void 0 : t.find((i) => i.namespace === "tmdb");
  return { ...o, external_id: e == null ? void 0 : e.value };
}
function Be(o) {
  const e = new Date(o), t = e.getTimezoneOffset() * 6e4;
  return new Date(e.getTime() - t).toISOString().slice(0, 16);
}
class J extends x {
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
    const e = K(this.media.poster_path), t = (i = this.media.release_date) == null ? void 0 : i.slice(0, 4);
    return c`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster">
        <ha-icon icon="mdi:movie-open-outline"></ha-icon>
        ${e ? c`<img src=${e} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${(s) => s.currentTarget.hidden = !0}>` : d}
        ${this.status ? c`<span class="status">${this.status}</span>` : d}
      </div>
      <h3>${this.media.title}</h3>
      <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${t ? ` · ${t}` : ""}</p>
      ${!this.compact && this.media.overview ? c`<p class="overview">${this.media.overview}</p>` : d}
    </button>`;
  }
}
y(J, "properties", {
  media: { attribute: !1 },
  status: { type: String },
  compact: { type: Boolean }
}), y(J, "styles", N`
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
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", J);
const yt = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class X extends x {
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
    var n, l, p;
    e.preventDefault();
    const t = e.currentTarget, i = new FormData(t), s = String(i.get("watched_at")), a = String(i.get("season") ?? ""), r = String(i.get("episode") ?? "");
    if (((n = this.media) == null ? void 0 : n.media_type) === "tv" && a === "" != (r === "")) {
      const v = t.querySelectorAll("[name=season], [name=episode]");
      v.forEach((h) => h.setCustomValidity("Enter both season and episode, or leave both blank.")), (l = v[0]) == null || l.reportValidity(), v.forEach((h) => h.setCustomValidity(""));
      return;
    }
    this.emit({
      action: "record-viewing",
      watchedAt: new Date(s).toISOString(),
      ...((p = this.media) == null ? void 0 : p.media_type) === "tv" && a !== "" && r !== "" ? { season: Number(a), episode: Number(r) } : {}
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
    var m, g, f, T, I, re, oe, ne, le, ce, de, he, pe, ue, me, ve, ge, ye;
    if (!this.media) return d;
    const e = (m = this.metadata) == null ? void 0 : m.summary, t = (e == null ? void 0 : e.title) ?? this.media.title, i = e == null ? void 0 : e.overview, s = K((e == null ? void 0 : e.poster_path) ?? this.media.poster_path), a = K((e == null ? void 0 : e.backdrop_path) ?? this.media.backdrop_path, "w500"), r = (g = this.local) == null ? void 0 : g.media.id, n = (e == null ? void 0 : e.release_date) ?? this.media.release_date, l = (e == null ? void 0 : e.reference.external_id.value) ?? this.media.external_id, p = l && /^\d{1,12}$/.test(l) ? `https://www.themoviedb.org/${this.media.media_type}/${l}` : void 0, v = this.media.media_type === "movie" ? !!((f = this.local) != null && f.viewings.length) : !!((T = this.local) != null && T.viewings.some(
      (u) => u.season === null && u.episode === null
    )), h = (I = this.local) == null ? void 0 : I.progress;
    return c`
      ${a ? c`<img class="backdrop" src=${a} alt="" loading="lazy" referrerpolicy="no-referrer">` : d}
      <div class="hero">
        ${s ? c`<img class="poster" src=${s} alt="Poster for ${t}" loading="lazy" referrerpolicy="no-referrer">` : c`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${n ? ` · ${n.slice(0, 4)}` : ""}${v ? " · Watched" : ""}</div>
          <h1>${t}</h1>
          <p>${i || "No overview is available for this title."}</p>
          ${(re = this.metadata) != null && re.genres.length ? c`<div class="genres">${this.metadata.genres.map((u) => c`<span class="chip">${u.name}</span>`)}</div>` : d}
          <div class="metadata-line">
            ${this.media.media_type === "tv" && h ? c`<span>Currently watching · Season ${h.season}, episode ${h.episode}</span>` : this.media.media_type === "tv" && !v ? c`<span>${(oe = this.local) != null && oe.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>` : d}
            ${this.media.media_type === "tv" && ((ne = this.local) != null && ne.viewings.length) ? c`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : d}
            ${p ? c`<a href=${p} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : d}
          </div>
        </div>
      </div>
      <div class="sections">
        <section>
          <h2>Your tracking</h2>
          ${r ? d : c`<p class="muted">Add this title to your CineTrack library to start tracking it.</p>`}
          <div class="actions">
            <button class="action ${(le = this.local) != null && le.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var u;
      return this.emit({ action: "collection", kind: "library", present: !((u = this.local) != null && u.in_library) });
    }}>
              ${(ce = this.local) != null && ce.in_library ? "Remove from library" : "Add to library"}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var u;
      return this.emit({ action: "collection", kind: "watchlist", present: !((u = this.local) != null && u.in_watchlist) });
    }}>
              ${(de = this.local) != null && de.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          ${r ? c`
            <p class="muted">${(he = this.local) != null && he.in_library ? "In your library" : "Not in your library"} · ${(pe = this.local) != null && pe.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${(ue = this.local) != null && ue.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (u, W) => W + 1).map((u) => {
      var W, fe;
      return c`<option value=${u} ?selected=${u === (((fe = (W = this.local) == null ? void 0 : W.rating) == null ? void 0 : fe.value) ?? 10)}>${u / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${(me = this.local) != null && me.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${(ve = this.local) != null && ve.rating ? c`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : d}
          ` : d}
        </section>
        ${this.media.media_type === "tv" && r ? c`
          <section>
            <h2>TV progress</h2>
            <p class="muted">${h ? `Currently watching · Season ${h.season}, episode ${h.episode}` : "Unstarted · progress is tracked separately from watched episodes."}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>Season<input name="season" type="number" min="0" max="10000" required .value=${String((h == null ? void 0 : h.season) ?? 0)}></label>
                <label>Episode<input name="episode" type="number" min="1" max="10000" required .value=${String((h == null ? void 0 : h.episode) ?? 1)}></label>
                <button class="action" ?disabled=${this.busy} type="submit">Save progress</button>
              </div>
            </form>
            <p class="muted small">Completed and paused states are not supported by the tracking model.</p>
          </section>` : d}
        ${r ? c`
          <section>
            <h2>Record a viewing</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${Be((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? c`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : d}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${(ge = this.local) != null && ge.viewings.length ? c`<div class="history">${this.local.viewings.map((u) => c`<div class="viewing"><span class="small">${new Date(u.watched_at).toLocaleString()}${u.season !== null ? ` · S${u.season} E${u.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: u.id })}>Remove</button></div>`)}</div>` : c`<p class="muted">No viewings recorded.</p>`}
          </section>` : d}
      </div>
      ${this.metadata ? c`<section><h2>Cast & crew</h2><p>${this.metadata.cast.slice(0, 8).map((u) => u.role ? `${u.name} as ${u.role}` : u.name).join(" · ") || "No cast information available."}</p><p class="muted small">${this.metadata.crew.slice(0, 4).map((u) => u.role ? `${u.name} · ${u.role}` : u.name).join(" · ")}</p></section>` : d}
      ${(ye = this.metadata) != null && ye.recommendations.length ? c`<section><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((u) => c`<cinetrack-media-tile .media=${{ ...u, external_id: u.reference.external_id.value }} compact></cinetrack-media-tile>`)}</div></section>` : d}
      ${this.metadata ? c`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${yt} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : d}
    `;
  }
}
y(X, "properties", {
  media: { attribute: !1 },
  local: { attribute: !1 },
  metadata: { attribute: !1 },
  busy: { type: Boolean }
}), y(X, "styles", N`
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
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", X);
class ee extends x {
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
    return c`<article>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: H(t) })}>${t.title}</button>
        <div class="meta">${t.media_type === "movie" ? "Movie" : "TV show"} · ${new Date(e.watched_at).toLocaleString()}${e.season !== null ? ` · Season ${e.season}, episode ${e.episode}` : ""}${i ? ` · ${i.value / 2} / 5 stars` : ""}</div>
      </div>
      <div class="actions">
        <button class="action" ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}>Edit</button>
        <button class="action" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: e.id })}>Remove</button>
      </div>
      ${this.editing ? c`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${Be(e.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>Cancel</button>
      </form>` : d}
    </article>`;
  }
}
y(ee, "properties", {
  item: { attribute: !1 },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), y(ee, "styles", N`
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
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", ee);
const Q = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" }
], ft = {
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
}, Re = "This product uses the TMDB API but is not endorsed or certified by TMDB.", Pe = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class te extends x {
  constructor() {
    super();
    y(this, "requestId", 0);
    y(this, "detailRequestId", 0);
    y(this, "connection");
    y(this, "connected");
    y(this, "entryId");
    y(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1;
  }
  updated() {
    var a, r, n, l;
    const t = (a = this.hass) == null ? void 0 : a.connection, i = (r = this.hass) == null ? void 0 : r.connected, s = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id;
    (t !== this.connection || i !== this.connected || s !== this.entryId) && (this.connection = t, this.connected = i, this.entryId = s, this.loadWorkspace());
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.requestId++, this.detailRequestId++;
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace();
  }
  async loadWorkspace() {
    var a, r, n;
    const t = ++this.requestId, i = this.hass, s = (r = (a = this.panel) == null ? void 0 : a.config) == null ? void 0 : r.config_entry_id;
    if (this.overview = void 0, this.profileId = void 0, !i || !s) {
      this.state = i && !s ? "error" : "loading";
      return;
    }
    if (!i.connected) {
      this.state = "offline";
      return;
    }
    this.state = "loading";
    try {
      const l = await pt(i, s), p = l.profile.id, [v, h, m, g, f] = await Promise.all([
        Te(i, s, p, "library"),
        Te(i, s, p, "watchlist"),
        ut(i, s, p),
        Ie(i, s, p, "library"),
        Ie(i, s, p, "watchlist")
      ]);
      if (t !== this.requestId || !this.isConnected) return;
      this.overview = l, this.profileId = p, this.library = v, this.watchlist = h, this.history = m, this.recentLibrary = g, this.recentWatchlist = f, this.state = "ready", this.section === "overview" && this.loadSuggestions(i, s, m);
    } catch {
      if (t !== this.requestId || !this.isConnected) return;
      this.state = (n = this.hass) != null && n.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(t, i, s) {
    var n;
    const a = (n = s == null ? void 0 : s[0]) == null ? void 0 : n.media, r = a == null ? void 0 : a.external_ids.find((l) => l.namespace === "tmdb");
    if (!a || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const l = await He(t, i, a.media_type, r.value);
      this.section === "overview" && this.isConnected && (this.suggestions = l.recommendations);
    } catch {
      this.suggestions = [];
    }
  }
  navigate(t) {
    var i, s;
    if (!(t === this.section && !this.selected) && (this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.section = t, this.state === "ready" && t === "overview")) {
      const a = this.hass, r = (s = (i = this.panel) == null ? void 0 : i.config) == null ? void 0 : s.config_entry_id;
      a && r && this.loadSuggestions(a, r, this.history);
    }
  }
  async refresh() {
    await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
  }
  openSidebar() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  async openMedia(t) {
    var l, p, v;
    this.selected = t, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.detailState = "loading";
    const i = ++this.detailRequestId, s = this.hass, a = (p = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : p.config_entry_id, r = this.profileId;
    if (!s || !a || !r || !s.connected) {
      this.detailState = "error";
      return;
    }
    const n = ((v = t.external_ids) == null ? void 0 : v.find((h) => h.namespace === "tmdb")) ?? (t.external_id ? { namespace: "tmdb", value: t.external_id } : void 0);
    try {
      let h = t.id;
      if (!h && n) {
        const I = await De(s, a, r, t.media_type, n);
        I.media && (h = I.media.id);
      }
      const m = h ? mt(s, a, r, h) : Promise.resolve(void 0), g = n ? He(s, a, t.media_type, n.value).catch(() => {
      }) : Promise.resolve(void 0), [f, T] = await Promise.all([m, g]);
      if (i !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = f, this.metadataDetails = T, this.detailState = "ready", n && !T && (this.notice = "TMDB details are unavailable. Your local tracking data is still available.");
    } catch {
      if (i !== this.detailRequestId || !this.isConnected) return;
      this.detailState = "error";
    }
  }
  async search(t, i = 1) {
    var n, l;
    t == null || t.preventDefault();
    const s = this.discoverQuery.trim(), a = this.hass, r = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id;
    if (!s || !a || !r) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.searchError = "", this.searchPage = i;
    try {
      this.searchResults = await vt(
        a,
        r,
        this.discoverType,
        s,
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
    var n, l, p, v, h;
    const i = t.detail;
    if (!i || !this.selected || this.busy || i.action === "collection" && i.present === !1 && !window.confirm(
      `Remove ${this.selected.title} from your ${i.kind}? Viewing history and ratings will remain.`
    ) || i.action === "remove-viewing" && !window.confirm("Remove this viewing session? This cannot be undone.") || i.action === "rating" && i.value === 0 && !window.confirm("Remove your personal rating?")) return;
    const s = this.hass, a = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id, r = this.profileId;
    if (!(!s || !a || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (i.action === "collection") {
          const m = i.kind, g = await this.ensureLocalMedia(s, a, r);
          i.present === !0 ? await b(
            s,
            `${m}/add`,
            a,
            r,
            g.revision,
            { media_id: g.mediaId }
          ) : await b(
            s,
            "collection/remove",
            a,
            r,
            this.overview.revision,
            { media_id: g.mediaId, kind: m }
          );
        } else if (i.action === "rating") {
          const m = this.localDetails;
          if (!m) throw new Error("Missing local media");
          const g = m.media.id;
          if (i.value === 0)
            await b(
              s,
              "rating/remove",
              a,
              r,
              this.overview.revision,
              { media_id: g }
            );
          else {
            const f = m.rating ? "rating/update" : "rating/set";
            await b(
              s,
              f,
              a,
              r,
              this.overview.revision,
              { media_id: g, value: i.value }
            );
          }
        } else if (i.action === "record-viewing") {
          const m = await this.ensureLocalMedia(s, a, r);
          await b(
            s,
            "viewing/record",
            a,
            r,
            m.revision,
            {
              media_id: m.mediaId,
              watched_at: i.watchedAt,
              ...i.season !== void 0 ? { season: i.season, episode: i.episode } : {}
            }
          );
        } else if (i.action === "progress") {
          const m = (p = this.localDetails) == null ? void 0 : p.media.id;
          if (!m) throw new Error("Missing local media");
          await b(
            s,
            "progress/set",
            a,
            r,
            this.overview.revision,
            { media_id: m, season: i.season, episode: i.episode }
          );
        } else if (i.action === "edit-viewing") {
          if (!((v = this.localDetails) == null ? void 0 : v.media.id)) throw new Error("Missing local media");
          await b(
            s,
            "viewing/update",
            a,
            r,
            this.overview.revision,
            { viewing_id: i.viewingId, watched_at: i.watchedAt }
          );
        } else if (i.action === "remove-viewing") {
          if (!((h = this.localDetails) == null ? void 0 : h.media.id)) throw new Error("Missing local media");
          await b(
            s,
            "viewing/remove",
            a,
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
  async ensureLocalMedia(t, i, s) {
    var l;
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    const a = ((l = this.selected.external_ids) == null ? void 0 : l.find((p) => p.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0);
    if (!a) throw new Error("A provider reference is required for this title");
    const r = await De(
      t,
      i,
      s,
      this.selected.media_type,
      a
    );
    if (r.media) return { mediaId: r.media.id, revision: r.revision };
    const n = await b(
      t,
      "media/create",
      i,
      s,
      r.revision,
      {
        title: this.selected.title,
        media_type: this.selected.media_type,
        external_ids: [a]
      }
    );
    if (!n.value) throw new Error("Media creation returned no record");
    return { mediaId: n.value.id, revision: n.revision };
  }
  async onHistoryRemove(t) {
    var r, n;
    const i = t.detail;
    if (!(i != null && i.viewingId) || !this.overview || !this.profileId || !window.confirm("Remove this viewing session? This cannot be undone.")) return;
    const s = this.hass, a = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!s || !a || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await b(
          s,
          "viewing/remove",
          a,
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
    const s = this.hass, a = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!s || !a || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await b(
          s,
          "viewing/update",
          a,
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
    const t = this.collectionItems().filter((s) => {
      if (this.filterType !== "all" && s.media_type !== this.filterType || this.filterQuery && !s.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase())) return !1;
      const a = this.history.some((n) => n.media.id === s.id), r = s.media_type === "movie" ? a : this.history.some(
        (n) => n.media.id === s.id && n.viewing.season === null && n.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), i = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((s, a) => [s.media.id, a])
    );
    return t.sort((s, a) => this.sortOrder === "title" ? s.title.localeCompare(a.title) : this.sortOrder === "type" ? s.media_type.localeCompare(a.media_type) || s.title.localeCompare(a.title) : (i.get(s.id) ?? Number.MAX_SAFE_INTEGER) - (i.get(a.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(t) {
    return this.section === "watchlist" ? "Watchlist" : t.media_type === "tv" ? this.history.some(
      (i) => i.media.id === t.id && i.viewing.season === null && i.viewing.episode === null
    ) ? "Watched" : this.history.some((i) => i.media.id === t.id) ? "Episode logged" : "Unstarted" : this.history.some((i) => i.media.id === t.id) ? "Watched" : "Unwatched";
  }
  cardFromSummary(t) {
    return { ...t, external_id: t.reference.external_id.value };
  }
  renderState(t, i, s, a = !1) {
    return c`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${t}></ha-icon></div>
      <div><h2>${i}</h2><p class="muted">${s}</p></div>
      ${a ? c`<button class="retry" @click=${this.refresh}>Try again</button>` : d}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return d;
    const t = this.overview.counts, i = [
      { label: "In your library", value: t.library, icon: "mdi:movie-open-outline" },
      { label: "On your watchlist", value: t.watchlist, icon: "mdi:bookmark-outline" },
      { label: "Titles watched", value: t.watched, icon: "mdi:check-circle-outline" },
      { label: "Viewing sessions", value: t.viewings, icon: "mdi:history" }
    ], s = this.history.slice(0, 5);
    return c`
      <div class="summary">${i.map((a) => c`<div class="stat"><ha-icon icon=${a.icon}></ha-icon><strong>${a.value}</strong><span>${a.label}</span></div>`)}</div>
      <div class="subhead"><h2>Recently watched</h2><button @click=${() => this.navigate("history")}>All history</button></div>
      ${s.length ? c`<div class="rail">${s.map((a) => c`<cinetrack-media-tile .media=${H(a.media)} status=${new Date(a.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">Your viewing history will show up here after your first viewing.</div>`}
      <div class="subhead"><h2>Watchlist highlights</h2><button @click=${() => this.navigate("watchlist")}>View watchlist</button></div>
      ${this.recentWatchlist.length ? c`<div class="rail">${this.recentWatchlist.slice(0, 5).map((a) => c`<cinetrack-media-tile .media=${H(a.media)} status="Watchlist" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">Your watchlist is empty. Search for a title in Discover to add one.</div>`}
      <div class="subhead"><h2>Recently added</h2><button @click=${() => this.navigate("library")}>Open library</button></div>
      ${this.recentLibrary.length ? c`<div class="rail">${this.recentLibrary.slice(0, 5).map((a) => c`<cinetrack-media-tile .media=${H(a.media)} status="Added" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">Your library is empty. Add a title from Discover to get started.</div>`}
      ${this.suggestions.length ? c`<div class="subhead"><h2>Suggested for you</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((a) => c`<cinetrack-media-tile .media=${this.cardFromSummary(a)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div><p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Pe} alt="The Movie Database" loading="lazy"></a> · ${Re}</p>` : d}
    `;
  }
  renderCollection() {
    const t = this.filteredMedia();
    return c`
      <div class="toolbar">
        <label>Search this collection<input type="search" .value=${this.filterQuery} @input=${(i) => {
      this.filterQuery = i.target.value;
    }}></label>
        <label>Type<select .value=${this.filterType} @change=${(i) => {
      this.filterType = i.target.value;
    }}><option value="all">All titles</option><option value="movie">Movies</option><option value="tv">TV shows</option></select></label>
        ${this.section === "library" ? c`<label>Viewing status<select .value=${this.filterStatus} @change=${(i) => {
      this.filterStatus = i.target.value;
    }}><option value="all">All</option><option value="watched">Watched</option><option value="unwatched">Unwatched</option></select></label>` : d}
        <label>Sort<select .value=${this.sortOrder} @change=${(i) => {
      this.sortOrder = i.target.value;
    }}><option value="recent">Recently added</option><option value="title">Title</option><option value="type">Media type</option></select></label>
      </div>
      ${t.length ? c`<div class="media-grid">${t.map((i) => c`<cinetrack-media-tile .media=${H(i)} status=${this.statusFor(i)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">${this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover."}</div>`}
    `;
  }
  renderDiscover() {
    var t, i;
    return c`
      <form class="search-form" @submit=${(s) => this.search(s)}>
        <label>Search movies and shows<input type="search" required maxlength="500" .value=${this.discoverQuery} @input=${(s) => {
      this.discoverQuery = s.target.value;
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
      ${this.searchState === "error" ? c`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.search()}>Try again</button></div>` : d}
      ${this.searchState === "ready" && ((t = this.searchResults) != null && t.items.length) ? c`<div class="media-grid">${this.searchResults.items.map((s) => c`<cinetrack-media-tile .media=${this.cardFromSummary(s)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>Previous</button><span>Page ${this.searchResults.page} of ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>Next</button></div>` : d}
      ${this.searchState === "ready" && !((i = this.searchResults) != null && i.items.length) ? c`<div class="empty">No results found. Try another title.</div>` : d}
      ${this.searchState === "idle" ? c`<div class="empty">Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.</div>` : d}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Pe} alt="The Movie Database" loading="lazy"></a> · ${Re} Poster images load from TMDB's image host and may disclose your IP address to it.</p>
    `;
  }
  renderHistory() {
    return this.history.length ? c`<div class="history-list">${this.history.map((t) => c`<cinetrack-viewing-row .item=${t} .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`)}</div>` : c`<div class="empty">No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.</div>`;
  }
  renderDetails() {
    var t;
    return this.detailState === "loading" ? this.renderState("mdi:loading", "Loading title", "Getting metadata and personal tracking details.") : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", "Title unavailable", "Could not load this title. Try again.", !0) : c`
      ${this.notice ? c`<p class="notice" role="status">${this.notice}</p>` : d}
      <button class="action" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← Back to ${(t = Q.find((i) => i.id === this.section)) == null ? void 0 : t.label}</button>
      <cinetrack-media-detail
        .media=${this.selected}
        .local=${this.localDetails}
        .metadata=${this.metadataDetails}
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
    const t = ft[this.section];
    return t ? this.renderState(t.icon, t.title, t.text) : d;
  }
  render() {
    const t = this.selected ? { label: this.selected.title } : Q.find((i) => i.id === this.section);
    return c`
      <header>
        ${this.narrow ? c`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : d}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">Your cinema</div>
          <div class="nav-items">${Q.map((i) => c`<button type="button" class="nav-button" aria-current=${i.id === this.section ? "page" : d} @click=${() => this.navigate(i.id)}><ha-icon icon=${i.icon}></ha-icon><span>${i.label}</span></button>`)}</div>
        </nav>
        <main @select-media=${this.onSelectMedia} @open-media=${this.onSelectMedia}>
          <div class="heading"><div><div class="eyebrow">CineTrack / ${t.label}</div><h1>${t.label}</h1><p class="subtitle">${this.selected ? "Metadata and personal tracking, kept distinct." : this.section === "overview" ? "A little space for everything you watch." : "Your movies and shows, in one place."}</p></div>${this.state === "ready" && !this.selected ? c`<button class="refresh" @click=${this.refresh}>Refresh</button>` : d}</div>
          ${this.notice && !this.selected ? c`<p class="notice" role="status">${this.notice}</p>` : d}
          ${this.renderContent()}
        </main>
      </div>`;
  }
}
y(te, "properties", {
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
  historyBusy: { state: !0 }
}), y(te, "styles", [
  ht,
  N`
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
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", te);
export {
  te as CineTrackPanel
};
