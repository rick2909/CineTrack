var Ct = Object.defineProperty;
var xt = (n, t, e) => t in n ? Ct(n, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : n[t] = e;
var g = (n, t, e) => xt(n, typeof t != "symbol" ? t + "" : t, e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const I = globalThis, tt = I.ShadowRoot && (I.ShadyCSS === void 0 || I.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, et = Symbol(), nt = /* @__PURE__ */ new WeakMap();
let $t = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== et) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (tt && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = nt.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && nt.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const kt = (n) => new $t(typeof n == "string" ? n : n + "", void 0, et), yt = (n, ...t) => {
  const e = n.length === 1 ? n[0] : t.reduce((i, s, r) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[r + 1], n[0]);
  return new $t(e, n, et);
}, Pt = (n, t) => {
  if (tt) n.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), s = I.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = e.cssText, n.appendChild(i);
  }
}, rt = tt ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return kt(e);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Mt, defineProperty: Tt, getOwnPropertyDescriptor: Ht, getOwnPropertyNames: Ut, getOwnPropertySymbols: Ot, getPrototypeOf: Rt } = Object, v = globalThis, ot = v.trustedTypes, Nt = ot ? ot.emptyScript : "", F = v.reactiveElementPolyfillSupport, H = (n, t) => n, K = { toAttribute(n, t) {
  switch (t) {
    case Boolean:
      n = n ? Nt : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, t) {
  let e = n;
  switch (t) {
    case Boolean:
      e = n !== null;
      break;
    case Number:
      e = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(n);
      } catch {
        e = null;
      }
  }
  return e;
} }, vt = (n, t) => !Mt(n, t), at = { attribute: !0, type: String, converter: K, reflect: !1, useDefault: !1, hasChanged: vt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), v.litPropertyMetadata ?? (v.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let C = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = at) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(t, i, e);
      s !== void 0 && Tt(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: s, set: r } = Ht(this.prototype, t) ?? { get() {
      return this[e];
    }, set(o) {
      this[e] = o;
    } };
    return { get: s, set(o) {
      const l = s == null ? void 0 : s.call(this);
      r == null || r.call(this, o), this.requestUpdate(t, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? at;
  }
  static _$Ei() {
    if (this.hasOwnProperty(H("elementProperties"))) return;
    const t = Rt(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(H("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(H("properties"))) {
      const e = this.properties, i = [...Ut(e), ...Ot(e)];
      for (const s of i) this.createProperty(s, e[s]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [i, s] of e) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, i] of this.elementProperties) {
      const s = this._$Eu(e, i);
      s !== void 0 && this._$Eh.set(s, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const s of i) e.unshift(rt(s));
    } else t !== void 0 && e.push(rt(t));
    return e;
  }
  static _$Eu(t, e) {
    const i = e.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const i of e.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Pt(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostConnected) == null ? void 0 : i.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostDisconnected) == null ? void 0 : i.call(e);
    });
  }
  attributeChangedCallback(t, e, i) {
    this._$AK(t, i);
  }
  _$ET(t, e) {
    var r;
    const i = this.constructor.elementProperties.get(t), s = this.constructor._$Eu(t, i);
    if (s !== void 0 && i.reflect === !0) {
      const o = (((r = i.converter) == null ? void 0 : r.toAttribute) !== void 0 ? i.converter : K).toAttribute(e, i.type);
      this._$Em = t, o == null ? this.removeAttribute(s) : this.setAttribute(s, o), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var r, o;
    const i = this.constructor, s = i._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const l = i.getPropertyOptions(s), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((r = l.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? l.converter : K;
      this._$Em = s;
      const u = a.fromAttribute(e, l.type);
      this[s] = u ?? ((o = this._$Ej) == null ? void 0 : o.get(s)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, s = !1, r) {
    var o;
    if (t !== void 0) {
      const l = this.constructor;
      if (s === !1 && (r = this[t]), i ?? (i = l.getPropertyOptions(t)), !((i.hasChanged ?? vt)(r, e) || i.useDefault && i.reflect && r === ((o = this._$Ej) == null ? void 0 : o.get(t)) && !this.hasAttribute(l._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: s, wrapped: r }, o) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, o ?? e ?? this[t]), r !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), s === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [r, o] of this._$Ep) this[r] = o;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [r, o] of s) {
        const { wrapped: l } = o, a = this[r];
        l !== !0 || this._$AL.has(r) || a === void 0 || this.C(r, void 0, o, a);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (i = this._$EO) == null || i.forEach((s) => {
        var r;
        return (r = s.hostUpdate) == null ? void 0 : r.call(s);
      }), this.update(e)) : this._$EM();
    } catch (s) {
      throw t = !1, this._$EM(), s;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var s;
      return (s = i.hostUpdated) == null ? void 0 : s.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
C.elementStyles = [], C.shadowRootOptions = { mode: "open" }, C[H("elementProperties")] = /* @__PURE__ */ new Map(), C[H("finalized")] = /* @__PURE__ */ new Map(), F == null || F({ ReactiveElement: C }), (v.reactiveElementVersions ?? (v.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const U = globalThis, lt = (n) => n, V = U.trustedTypes, ct = V ? V.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, _t = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, bt = "?" + y, Lt = `<${bt}>`, A = document, R = () => A.createComment(""), N = (n) => n === null || typeof n != "object" && typeof n != "function", it = Array.isArray, Dt = (n) => it(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Z = `[ 	
\f\r]`, T = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ht = /-->/g, dt = />/g, _ = RegExp(`>|${Z}(?:([^\\s"'>=/]+)(${Z}*=${Z}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ut = /'/g, pt = /"/g, wt = /^(?:script|style|textarea|title)$/i, zt = (n) => (t, ...e) => ({ _$litType$: n, strings: t, values: e }), m = zt(1), P = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), ft = /* @__PURE__ */ new WeakMap(), b = A.createTreeWalker(A, 129);
function At(n, t) {
  if (!it(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ct !== void 0 ? ct.createHTML(t) : t;
}
const qt = (n, t) => {
  const e = n.length - 1, i = [];
  let s, r = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = T;
  for (let l = 0; l < e; l++) {
    const a = n[l];
    let u, p, h = -1, f = 0;
    for (; f < a.length && (o.lastIndex = f, p = o.exec(a), p !== null); ) f = o.lastIndex, o === T ? p[1] === "!--" ? o = ht : p[1] !== void 0 ? o = dt : p[2] !== void 0 ? (wt.test(p[2]) && (s = RegExp("</" + p[2], "g")), o = _) : p[3] !== void 0 && (o = _) : o === _ ? p[0] === ">" ? (o = s ?? T, h = -1) : p[1] === void 0 ? h = -2 : (h = o.lastIndex - p[2].length, u = p[1], o = p[3] === void 0 ? _ : p[3] === '"' ? pt : ut) : o === pt || o === ut ? o = _ : o === ht || o === dt ? o = T : (o = _, s = void 0);
    const c = o === _ && n[l + 1].startsWith("/>") ? " " : "";
    r += o === T ? a + Lt : h >= 0 ? (i.push(u), a.slice(0, h) + _t + a.slice(h) + y + c) : a + y + (h === -2 ? l : c);
  }
  return [At(n, r + (n[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class L {
  constructor({ strings: t, _$litType$: e }, i) {
    let s;
    this.parts = [];
    let r = 0, o = 0;
    const l = t.length - 1, a = this.parts, [u, p] = qt(t, e);
    if (this.el = L.createElement(u, i), b.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = b.nextNode()) !== null && a.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(_t)) {
          const f = p[o++], c = s.getAttribute(h).split(y), $ = /([.?@])?(.*)/.exec(f);
          a.push({ type: 1, index: r, name: $[2], strings: c, ctor: $[1] === "." ? It : $[1] === "?" ? Vt : $[1] === "@" ? Wt : W }), s.removeAttribute(h);
        } else h.startsWith(y) && (a.push({ type: 6, index: r }), s.removeAttribute(h));
        if (wt.test(s.tagName)) {
          const h = s.textContent.split(y), f = h.length - 1;
          if (f > 0) {
            s.textContent = V ? V.emptyScript : "";
            for (let c = 0; c < f; c++) s.append(h[c], R()), b.nextNode(), a.push({ type: 2, index: ++r });
            s.append(h[f], R());
          }
        }
      } else if (s.nodeType === 8) if (s.data === bt) a.push({ type: 2, index: r });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(y, h + 1)) !== -1; ) a.push({ type: 7, index: r }), h += y.length - 1;
      }
      r++;
    }
  }
  static createElement(t, e) {
    const i = A.createElement("template");
    return i.innerHTML = t, i;
  }
}
function M(n, t, e = n, i) {
  var o, l;
  if (t === P) return t;
  let s = i !== void 0 ? (o = e._$Co) == null ? void 0 : o[i] : e._$Cl;
  const r = N(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== r && ((l = s == null ? void 0 : s._$AO) == null || l.call(s, !1), r === void 0 ? s = void 0 : (s = new r(n), s._$AT(n, e, i)), i !== void 0 ? (e._$Co ?? (e._$Co = []))[i] = s : e._$Cl = s), s !== void 0 && (t = M(n, s._$AS(n, t.values), s, i)), t;
}
class jt {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: i } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? A).importNode(e, !0);
    b.currentNode = s;
    let r = b.nextNode(), o = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new D(r, r.nextSibling, this, t) : a.type === 1 ? u = new a.ctor(r, a.name, a.strings, this, t) : a.type === 6 && (u = new Bt(r, this, t)), this._$AV.push(u), a = i[++l];
      }
      o !== (a == null ? void 0 : a.index) && (r = b.nextNode(), o++);
    }
    return b.currentNode = A, s;
  }
  p(t) {
    let e = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, e), e += i.strings.length - 2) : i._$AI(t[e])), e++;
  }
}
class D {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, i, s) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = M(this, t, e), N(t) ? t === d || t == null || t === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : t !== this._$AH && t !== P && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Dt(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== d && N(this._$AH) ? this._$AA.nextSibling.data = t : this.T(A.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var r;
    const { values: e, _$litType$: i } = t, s = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = L.createElement(At(i.h, i.h[0]), this.options)), i);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === s) this._$AH.p(e);
    else {
      const o = new jt(s, this), l = o.u(this.options);
      o.p(e), this.T(l), this._$AH = o;
    }
  }
  _$AC(t) {
    let e = ft.get(t.strings);
    return e === void 0 && ft.set(t.strings, e = new L(t)), e;
  }
  k(t) {
    it(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, s = 0;
    for (const r of t) s === e.length ? e.push(i = new D(this.O(R()), this.O(R()), this, this.options)) : i = e[s], i._$AI(r), s++;
    s < e.length && (this._$AR(i && i._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = lt(t).nextSibling;
      lt(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class W {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, i, s, r) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = r, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(t, e = this, i, s) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) t = M(this, t, e, 0), o = !N(t) || t !== this._$AH && t !== P, o && (this._$AH = t);
    else {
      const l = t;
      let a, u;
      for (t = r[0], a = 0; a < r.length - 1; a++) u = M(this, l[i + a], e, a), u === P && (u = this._$AH[a]), o || (o = !N(u) || u !== this._$AH[a]), u === d ? t = d : t !== d && (t += (u ?? "") + r[a + 1]), this._$AH[a] = u;
    }
    o && !s && this.j(t);
  }
  j(t) {
    t === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class It extends W {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === d ? void 0 : t;
  }
}
class Vt extends W {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== d);
  }
}
class Wt extends W {
  constructor(t, e, i, s, r) {
    super(t, e, i, s, r), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = M(this, t, e, 0) ?? d) === P) return;
    const i = this._$AH, s = t === d && i !== d || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, r = t !== d && (i === d || s);
    s && this.element.removeEventListener(this.name, this, i), r && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Bt {
  constructor(t, e, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    M(this, t);
  }
}
const J = U.litHtmlPolyfillSupport;
J == null || J(L, D), (U.litHtmlVersions ?? (U.litHtmlVersions = [])).push("3.3.3");
const Ft = (n, t, e) => {
  const i = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = i._$litPart$;
  if (s === void 0) {
    const r = (e == null ? void 0 : e.renderBefore) ?? null;
    i._$litPart$ = s = new D(t.insertBefore(R(), r), r, void 0, e ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const w = globalThis;
class x extends C {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ft(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return P;
  }
}
var gt;
x._$litElement$ = !0, x.finalized = !0, (gt = w.litElementHydrateSupport) == null || gt.call(w, { LitElement: x });
const G = w.litElementPolyfillSupport;
G == null || G({ LitElement: x });
(w.litElementVersions ?? (w.litElementVersions = [])).push("4.2.2");
function Zt(n, t = Date.now()) {
  const e = Date.parse(n.fetched_at);
  return !Number.isFinite(e) || t - e >= 720 * 60 * 1e3;
}
function Jt(n, t) {
  return n.callWS({ type: "cinetrack/v1/overview", config_entry_id: t });
}
async function Gt(n, t, e) {
  return (await Et(n, "requests", t, e)).items;
}
async function mt(n, t, e, i) {
  return (await n.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: t,
    profile_id: e
  })).items;
}
async function Kt(n, t, e) {
  return (await Et(n, "history/detailed", t, e)).items;
}
async function Qt(n, t, e, i) {
  return (await n.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: t,
    profile_id: e,
    kind: i
  })).items;
}
async function Xt(n, t, e, i, s = !1) {
  return (await n.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: t,
    media_type: e,
    external_id: i,
    refresh: s
  })).availability;
}
async function Et(n, t, e, i) {
  return n.callWS({
    type: `cinetrack/v1/${t}`,
    config_entry_id: e,
    profile_id: i
  });
}
const k = {
  watchlist: { tag: "cinetrack-watchlist-card", name: "CineTrack Watchlist", description: "Recently added watchlist titles." },
  recent: { tag: "cinetrack-recently-watched-card", name: "CineTrack Recently Watched", description: "Recent viewing sessions, including rewatches." },
  available: { tag: "cinetrack-subscriptions-card", name: "CineTrack Subscriptions", description: "Titles available through configured subscriptions." },
  random: { tag: "cinetrack-random-card", name: "CineTrack Random Recommendation", description: "Choose a random title from your library or watchlist." },
  requests: { tag: "cinetrack-requests-card", name: "CineTrack Pending Requests", description: "Local Jellyseerr request observations." }
}, Yt = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
function Q(n) {
  if (!n || typeof n != "object" || typeof n.type != "string" || !Object.values(k).some((t) => n.type === `custom:${t.tag}`))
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
class X extends x {
  setConfig(t) {
    Q(t), this.config = { ...t };
  }
  updateField(t, e) {
    if (!this.config) return;
    const i = { ...this.config, [t]: t === "limit" ? Number(e) : e };
    try {
      Q(i);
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
    if (!this.config) return d;
    const t = this.config.type === `custom:${k.random.tag}`;
    return m`
      <label>Title<input .value=${this.config.title ?? ""} maxlength="100"
        @change=${(e) => this.updateField("title", e.target.value)}></label>
      ${t ? d : m`<label>Maximum items<input type="number" min="1" max="20" .value=${String(this.config.limit ?? 5)}
        @change=${(e) => this.updateField("limit", e.target.value)}></label>`}
      <label>Media type<select .value=${this.config.media_type ?? "all"}
        @change=${(e) => this.updateField("media_type", e.target.value)}>
        <option value="all">Movies and TV shows</option><option value="movie">Movies</option><option value="tv">TV shows</option>
      </select></label>
      ${t ? m`<label>Choose from<select .value=${this.config.source ?? "both"}
        @change=${(e) => this.updateField("source", e.target.value)}>
        <option value="both">Library and watchlist</option><option value="library">Library</option><option value="watchlist">Watchlist</option>
      </select></label>` : d}
    `;
  }
}
g(X, "properties", { config: { state: !0 } }), g(X, "styles", yt`
    label { display: grid; gap: 5px; margin: 12px 0; color: var(--secondary-text-color); }
    input, select { font: inherit; color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 6px; padding: 8px; }
  `);
class Y extends x {
  constructor() {
    super();
    g(this, "connection");
    g(this, "connected");
    g(this, "generation", 0);
    g(this, "configChanged", !1);
    this.state = "loading", this.rows = [], this.message = "";
  }
  static getConfigElement() {
    return document.createElement("cinetrack-card-editor");
  }
  static getStubConfig() {
    return { limit: 5, media_type: "all" };
  }
  setConfig(e) {
    Q(e), this.config = { ...e }, this.configChanged = !0, this.requestUpdate();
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
    var e, i, s, r;
    (this.configChanged || this.connection !== ((e = this.hass) == null ? void 0 : e.connection) || this.connected !== ((i = this.hass) == null ? void 0 : i.connected)) && (this.configChanged = !1, this.connection = (s = this.hass) == null ? void 0 : s.connection, this.connected = (r = this.hass) == null ? void 0 : r.connected, this.load());
  }
  get kind() {
    return Object.keys(k).find((e) => {
      var i;
      return ((i = this.config) == null ? void 0 : i.type) === `custom:${k[e].tag}`;
    });
  }
  matchesFilter(e) {
    var i;
    return !((i = this.config) != null && i.media_type) || this.config.media_type === "all" || this.config.media_type === e.media_type;
  }
  async collections(e, i, s, r) {
    const [o, l] = await Promise.all([
      r !== "watchlist" ? mt(e, i, s, "library") : Promise.resolve([]),
      r !== "library" ? mt(e, i, s, "watchlist") : Promise.resolve([])
    ]);
    return [...new Map([...o, ...l].filter((a) => this.matchesFilter(a)).map((a) => [a.id, a])).values()];
  }
  async load() {
    const e = ++this.generation, i = this.hass, s = this.config;
    if (!(!i || !s || !this.isConnected)) {
      if (this.rows = [], this.message = "", !i.connected) {
        this.state = "offline";
        return;
      }
      this.state = "loading";
      try {
        const o = (await i.callWS({ type: "config_entries/get", domain: "cinetrack" })).filter((f) => f.state === "loaded");
        if (o.length !== 1) throw new Error("CineTrack is not loaded");
        const l = o[0].entry_id, a = await Jt(i, l);
        if (e !== this.generation || !this.isConnected) return;
        const u = a.profile.id;
        let p = [], h = "";
        if (this.kind === "watchlist")
          p = (await Qt(i, l, u, "watchlist")).filter((c) => this.matchesFilter(c.media)).map((c) => ({
            key: c.media.id,
            title: c.media.title,
            subtitle: c.media.media_type === "tv" ? "TV show" : "Movie"
          }));
        else if (this.kind === "recent")
          p = (await Kt(i, l, u)).filter((c) => this.matchesFilter(c.media)).map((c) => ({
            key: c.viewing.id,
            title: c.media.title,
            subtitle: `${c.viewing.diary_date ?? new Date(c.viewing.watched_at).toLocaleDateString()}${c.viewing.season !== null ? ` · S${c.viewing.season} E${c.viewing.episode}` : ""}`
          }));
        else if (this.kind === "requests")
          p = (await Gt(i, l, u)).filter((c) => this.matchesFilter(c.media) && ["pending", "approved", "unknown"].includes(c.request.status)).map((c) => ({
            key: c.request.id,
            title: c.media.title,
            subtitle: { pending: "Pending approval", approved: "Approved · availability not confirmed", unknown: "Outcome not confirmed" }[c.request.status]
          })), h = "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.";
        else {
          const f = await this.collections(i, l, u, this.kind === "random" ? s.source ?? "both" : "both");
          if (this.kind === "random") {
            const c = f[Math.floor(Math.random() * f.length)];
            p = c ? [{ key: c.id, title: c.title, subtitle: c.media_type === "tv" ? "TV show" : "Movie" }] : [];
          } else {
            const $ = f.filter((E) => E.external_ids.some((B) => B.namespace === "tmdb")).slice(0, 40);
            let z = 0;
            for (let E = 0; E < $.length; E += 4) {
              if (e !== this.generation || !this.isConnected) return;
              const B = await Promise.all($.slice(E, E + 4).map(async (S) => {
                const St = S.external_ids.find((q) => q.namespace === "tmdb");
                try {
                  const q = await Xt(i, l, S.media_type, St.value);
                  if (Zt(q))
                    return z++, null;
                  const st = q.providers.filter((j) => j.included_in_subscription && j.categories.includes("subscription"));
                  return st.length ? { key: S.id, title: S.title, subtitle: st.map((j) => j.name).join(", ") } : null;
                } catch {
                  return z++, null;
                }
              }));
              p.push(...B.filter((S) => S !== null));
            }
            h = `Checked ${$.length} of ${f.length} titles${z ? `; ${z} checks failed or expired` : ""}. Results may be incomplete. Streaming data provided by JustWatch via TMDB.`;
          }
        }
        if (e !== this.generation || !this.isConnected) return;
        this.rows = p.slice(0, s.limit ?? 5), this.message = h, this.state = "ready";
      } catch {
        if (e !== this.generation || !this.isConnected) return;
        this.state = "error", this.message = "CineTrack could not be loaded. Check the integration and administrator access.";
      }
    }
  }
  render() {
    if (!this.config) return d;
    const e = this.config.title || k[this.kind].name;
    return m`<ha-card>
      <h2>${e}</h2>
      ${this.state === "loading" ? m`<p role="status">Loading CineTrack…</p>` : d}
      ${this.state === "offline" ? m`<p role="status">Home Assistant is disconnected.</p>` : d}
      ${this.state === "error" ? m`<p role="alert">${this.message}</p>` : d}
      ${this.state === "ready" ? m`
        ${this.rows.length ? m`<ul>${this.rows.map((i) => m`<li><strong>${i.title}</strong><span class="subtitle">${i.subtitle}</span></li>`)}</ul>` : m`<p>${this.kind === "available" ? "No confirmed subscription matches to show." : "No matching titles to show."}</p>`}
        ${this.message ? m`<p>${this.message}</p>` : d}
        ${this.kind === "available" ? m`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Yt} alt="The Movie Database"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Powered by <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.</p>` : d}
      ` : d}
      <div class="actions"><a href="/cinetrack">Open CineTrack</a><button type="button" @click=${this.load}>${this.kind === "random" ? "Choose again" : "Refresh"}</button></div>
    </ha-card>`;
  }
}
g(Y, "properties", { hass: { attribute: !1 }, config: { state: !0 }, state: { state: !0 }, rows: { state: !0 }, message: { state: !0 } }), g(Y, "styles", yt`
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
customElements.get("cinetrack-card-editor") || customElements.define("cinetrack-card-editor", X);
const O = window;
O.customCards ?? (O.customCards = []);
for (const n of Object.values(k))
  customElements.get(n.tag) || customElements.define(n.tag, class extends Y {
  }), O.customCards.some((t) => t.type === n.tag) || O.customCards.push({ type: n.tag, name: n.name, description: n.description, preview: !1 });
