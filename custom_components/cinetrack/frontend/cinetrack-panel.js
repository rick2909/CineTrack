var bt = Object.defineProperty;
var ft = (o, t, e) => t in o ? bt(o, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : o[t] = e;
var m = (o, t, e) => ft(o, typeof t != "symbol" ? t + "" : t, e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const F = globalThis, ue = F.ShadowRoot && (F.ShadyCSS === void 0 || F.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ve = Symbol(), Fe = /* @__PURE__ */ new WeakMap();
let dt = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== ve) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (ue && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = Fe.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && Fe.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const $t = (o) => new dt(typeof o == "string" ? o : o + "", void 0, ve), H = (o, ...t) => {
  const e = o.length === 1 ? o[0] : t.reduce((i, a, s) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + o[s + 1], o[0]);
  return new dt(e, o, ve);
}, wt = (o, t) => {
  if (ue) o.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), a = F.litNonce;
    a !== void 0 && i.setAttribute("nonce", a), i.textContent = e.cssText, o.appendChild(i);
  }
}, Qe = ue ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return $t(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: xt, defineProperty: _t, getOwnPropertyDescriptor: St, getOwnPropertyNames: kt, getOwnPropertySymbols: At, getPrototypeOf: Ct } = Object, E = globalThis, Ze = E.trustedTypes, Et = Ze ? Ze.emptyScript : "", G = E.reactiveElementPolyfillSupport, N = (o, t) => o, re = { toAttribute(o, t) {
  switch (t) {
    case Boolean:
      o = o ? Et : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, t) {
  let e = o;
  switch (t) {
    case Boolean:
      e = o !== null;
      break;
    case Number:
      e = o === null ? null : Number(o);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(o);
      } catch {
        e = null;
      }
  }
  return e;
} }, ht = (o, t) => !xt(o, t), Ye = { attribute: !0, type: String, converter: re, reflect: !1, useDefault: !1, hasChanged: ht };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), E.litPropertyMetadata ?? (E.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let P = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Ye) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = Symbol(), a = this.getPropertyDescriptor(t, i, e);
      a !== void 0 && _t(this.prototype, t, a);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: a, set: s } = St(this.prototype, t) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: a, set(r) {
      const l = a == null ? void 0 : a.call(this);
      s == null || s.call(this, r), this.requestUpdate(t, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Ye;
  }
  static _$Ei() {
    if (this.hasOwnProperty(N("elementProperties"))) return;
    const t = Ct(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(N("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(N("properties"))) {
      const e = this.properties, i = [...kt(e), ...At(e)];
      for (const a of i) this.createProperty(a, e[a]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [i, a] of e) this.elementProperties.set(i, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, i] of this.elementProperties) {
      const a = this._$Eu(e, i);
      a !== void 0 && this._$Eh.set(a, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const a of i) e.unshift(Qe(a));
    } else t !== void 0 && e.push(Qe(t));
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
    return wt(t, this.constructor.elementStyles), t;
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
    var s;
    const i = this.constructor.elementProperties.get(t), a = this.constructor._$Eu(t, i);
    if (a !== void 0 && i.reflect === !0) {
      const r = (((s = i.converter) == null ? void 0 : s.toAttribute) !== void 0 ? i.converter : re).toAttribute(e, i.type);
      this._$Em = t, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var s, r;
    const i = this.constructor, a = i._$Eh.get(t);
    if (a !== void 0 && this._$Em !== a) {
      const l = i.getPropertyOptions(a), c = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((s = l.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? l.converter : re;
      this._$Em = a;
      const p = c.fromAttribute(e, l.type);
      this[a] = p ?? ((r = this._$Ej) == null ? void 0 : r.get(a)) ?? p, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, a = !1, s) {
    var r;
    if (t !== void 0) {
      const l = this.constructor;
      if (a === !1 && (s = this[t]), i ?? (i = l.getPropertyOptions(t)), !((i.hasChanged ?? ht)(s, e) || i.useDefault && i.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(l._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: a, wrapped: s }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, r ?? e ?? this[t]), s !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), a === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
        for (const [s, r] of this._$Ep) this[s] = r;
        this._$Ep = void 0;
      }
      const a = this.constructor.elementProperties;
      if (a.size > 0) for (const [s, r] of a) {
        const { wrapped: l } = r, c = this[s];
        l !== !0 || this._$AL.has(s) || c === void 0 || this.C(s, void 0, r, c);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (i = this._$EO) == null || i.forEach((a) => {
        var s;
        return (s = a.hostUpdate) == null ? void 0 : s.call(a);
      }), this.update(e)) : this._$EM();
    } catch (a) {
      throw t = !1, this._$EM(), a;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var a;
      return (a = i.hostUpdated) == null ? void 0 : a.call(i);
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
P.elementStyles = [], P.shadowRootOptions = { mode: "open" }, P[N("elementProperties")] = /* @__PURE__ */ new Map(), P[N("finalized")] = /* @__PURE__ */ new Map(), G == null || G({ ReactiveElement: P }), (E.reactiveElementVersions ?? (E.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const O = globalThis, Ge = (o) => o, Z = O.trustedTypes, Ke = Z ? Z.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, pt = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, ut = "?" + C, It = `<${ut}>`, q = document, U = () => q.createComment(""), W = (o) => o === null || typeof o != "object" && typeof o != "function", ye = Array.isArray, Tt = (o) => ye(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", K = `[ 	
\f\r]`, z = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Xe = /-->/g, et = />/g, T = RegExp(`>|${K}(?:([^\\s"'>=/]+)(${K}*=${K}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), tt = /'/g, it = /"/g, vt = /^(?:script|style|textarea|title)$/i, Mt = (o) => (t, ...e) => ({ _$litType$: o, strings: t, values: e }), n = Mt(1), L = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), at = /* @__PURE__ */ new WeakMap(), R = q.createTreeWalker(q, 129);
function yt(o, t) {
  if (!ye(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ke !== void 0 ? Ke.createHTML(t) : t;
}
const Rt = (o, t) => {
  const e = o.length - 1, i = [];
  let a, s = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = z;
  for (let l = 0; l < e; l++) {
    const c = o[l];
    let p, v, u = -1, g = 0;
    for (; g < c.length && (r.lastIndex = g, v = r.exec(c), v !== null); ) g = r.lastIndex, r === z ? v[1] === "!--" ? r = Xe : v[1] !== void 0 ? r = et : v[2] !== void 0 ? (vt.test(v[2]) && (a = RegExp("</" + v[2], "g")), r = T) : v[3] !== void 0 && (r = T) : r === T ? v[0] === ">" ? (r = a ?? z, u = -1) : v[1] === void 0 ? u = -2 : (u = r.lastIndex - v[2].length, p = v[1], r = v[3] === void 0 ? T : v[3] === '"' ? it : tt) : r === it || r === tt ? r = T : r === Xe || r === et ? r = z : (r = T, a = void 0);
    const f = r === T && o[l + 1].startsWith("/>") ? " " : "";
    s += r === z ? c + It : u >= 0 ? (i.push(p), c.slice(0, u) + pt + c.slice(u) + C + f) : c + C + (u === -2 ? l : f);
  }
  return [yt(o, s + (o[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class B {
  constructor({ strings: t, _$litType$: e }, i) {
    let a;
    this.parts = [];
    let s = 0, r = 0;
    const l = t.length - 1, c = this.parts, [p, v] = Rt(t, e);
    if (this.el = B.createElement(p, i), R.currentNode = this.el.content, e === 2 || e === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (a = R.nextNode()) !== null && c.length < l; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const u of a.getAttributeNames()) if (u.endsWith(pt)) {
          const g = v[r++], f = a.getAttribute(u).split(C), $ = /([.?@])?(.*)/.exec(g);
          c.push({ type: 1, index: s, name: $[2], strings: f, ctor: $[1] === "." ? qt : $[1] === "?" ? Pt : $[1] === "@" ? Lt : Y }), a.removeAttribute(u);
        } else u.startsWith(C) && (c.push({ type: 6, index: s }), a.removeAttribute(u));
        if (vt.test(a.tagName)) {
          const u = a.textContent.split(C), g = u.length - 1;
          if (g > 0) {
            a.textContent = Z ? Z.emptyScript : "";
            for (let f = 0; f < g; f++) a.append(u[f], U()), R.nextNode(), c.push({ type: 2, index: ++s });
            a.append(u[g], U());
          }
        }
      } else if (a.nodeType === 8) if (a.data === ut) c.push({ type: 2, index: s });
      else {
        let u = -1;
        for (; (u = a.data.indexOf(C, u + 1)) !== -1; ) c.push({ type: 7, index: s }), u += C.length - 1;
      }
      s++;
    }
  }
  static createElement(t, e) {
    const i = q.createElement("template");
    return i.innerHTML = t, i;
  }
}
function j(o, t, e = o, i) {
  var r, l;
  if (t === L) return t;
  let a = i !== void 0 ? (r = e._$Co) == null ? void 0 : r[i] : e._$Cl;
  const s = W(t) ? void 0 : t._$litDirective$;
  return (a == null ? void 0 : a.constructor) !== s && ((l = a == null ? void 0 : a._$AO) == null || l.call(a, !1), s === void 0 ? a = void 0 : (a = new s(o), a._$AT(o, e, i)), i !== void 0 ? (e._$Co ?? (e._$Co = []))[i] = a : e._$Cl = a), a !== void 0 && (t = j(o, a._$AS(o, t.values), a, i)), t;
}
class Dt {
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
    const { el: { content: e }, parts: i } = this._$AD, a = ((t == null ? void 0 : t.creationScope) ?? q).importNode(e, !0);
    R.currentNode = a;
    let s = R.nextNode(), r = 0, l = 0, c = i[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let p;
        c.type === 2 ? p = new V(s, s.nextSibling, this, t) : c.type === 1 ? p = new c.ctor(s, c.name, c.strings, this, t) : c.type === 6 && (p = new jt(s, this, t)), this._$AV.push(p), c = i[++l];
      }
      r !== (c == null ? void 0 : c.index) && (s = R.nextNode(), r++);
    }
    return R.currentNode = q, a;
  }
  p(t) {
    let e = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, e), e += i.strings.length - 2) : i._$AI(t[e])), e++;
  }
}
class V {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, i, a) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = i, this.options = a, this._$Cv = (a == null ? void 0 : a.isConnected) ?? !0;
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
    t = j(this, t, e), W(t) ? t === d || t == null || t === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : t !== this._$AH && t !== L && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Tt(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== d && W(this._$AH) ? this._$AA.nextSibling.data = t : this.T(q.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var s;
    const { values: e, _$litType$: i } = t, a = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = B.createElement(yt(i.h, i.h[0]), this.options)), i);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === a) this._$AH.p(e);
    else {
      const r = new Dt(a, this), l = r.u(this.options);
      r.p(e), this.T(l), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = at.get(t.strings);
    return e === void 0 && at.set(t.strings, e = new B(t)), e;
  }
  k(t) {
    ye(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, a = 0;
    for (const s of t) a === e.length ? e.push(i = new V(this.O(U()), this.O(U()), this, this.options)) : i = e[a], i._$AI(s), a++;
    a < e.length && (this._$AR(i && i._$AB.nextSibling, a), e.length = a);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, e); t !== this._$AB; ) {
      const a = Ge(t).nextSibling;
      Ge(t).remove(), t = a;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class Y {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, i, a, s) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = t, this.name = e, this._$AM = a, this.options = s, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(t, e = this, i, a) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) t = j(this, t, e, 0), r = !W(t) || t !== this._$AH && t !== L, r && (this._$AH = t);
    else {
      const l = t;
      let c, p;
      for (t = s[0], c = 0; c < s.length - 1; c++) p = j(this, l[i + c], e, c), p === L && (p = this._$AH[c]), r || (r = !W(p) || p !== this._$AH[c]), p === d ? t = d : t !== d && (t += (p ?? "") + s[c + 1]), this._$AH[c] = p;
    }
    r && !a && this.j(t);
  }
  j(t) {
    t === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class qt extends Y {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === d ? void 0 : t;
  }
}
class Pt extends Y {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== d);
  }
}
class Lt extends Y {
  constructor(t, e, i, a, s) {
    super(t, e, i, a, s), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = j(this, t, e, 0) ?? d) === L) return;
    const i = this._$AH, a = t === d && i !== d || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, s = t !== d && (i === d || a);
    a && this.element.removeEventListener(this.name, this, i), s && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class jt {
  constructor(t, e, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    j(this, t);
  }
}
const X = O.litHtmlPolyfillSupport;
X == null || X(B, V), (O.litHtmlVersions ?? (O.litHtmlVersions = [])).push("3.3.3");
const Ht = (o, t, e) => {
  const i = (e == null ? void 0 : e.renderBefore) ?? t;
  let a = i._$litPart$;
  if (a === void 0) {
    const s = (e == null ? void 0 : e.renderBefore) ?? null;
    i._$litPart$ = a = new V(t.insertBefore(U(), s), s, void 0, e ?? {});
  }
  return a._$AI(o), a;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const D = globalThis;
class k extends P {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ht(e, this.renderRoot, this.renderOptions);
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
    return L;
  }
}
var ct;
k._$litElement$ = !0, k.finalized = !0, (ct = D.litElementHydrateSupport) == null || ct.call(D, { LitElement: k });
const ee = D.litElementPolyfillSupport;
ee == null || ee({ LitElement: k });
(D.litElementVersions ?? (D.litElementVersions = [])).push("4.2.2");
const zt = H`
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
function mt(o) {
  return {
    ...o,
    media_type: o.reference.media_type,
    external_id: o.reference.external_id.value
  };
}
function oe(o, t = Date.now()) {
  const e = Date.parse(o.fetched_at);
  return !Number.isFinite(e) || t - e >= 720 * 60 * 1e3;
}
function Nt(o, t) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: t });
}
async function Ot(o, t, e) {
  return (await me(o, "requests", t, e)).items;
}
async function Ut(o, t, e) {
  return await o.callWS({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: t,
    query: e
  });
}
async function Wt(o, t, e, i, a) {
  return (await o.callWS({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: t,
    profile_id: e,
    media_type: i,
    external_id: a
  })).status;
}
async function st(o, t, e, i) {
  return (await o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: t,
    profile_id: e
  })).items;
}
async function Bt(o, t, e) {
  return (await me(o, "media/list", t, e)).items;
}
async function Vt(o, t, e) {
  return (await me(o, "history/detailed", t, e)).items;
}
async function rt(o, t, e, i) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: t,
    profile_id: e,
    kind: i
  })).items;
}
async function Jt(o, t, e, i) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: t,
    profile_id: e,
    media_id: i
  });
}
async function ot(o, t, e, i, a) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: t,
    profile_id: e,
    media_type: i,
    namespace: a.namespace,
    external_id: a.value
  });
}
async function Ft(o, t, e, i, a = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: t,
    media_type: e,
    query: i,
    page: a
  })).metadata;
}
async function nt(o, t, e, i) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: t,
    media_type: e,
    external_id: i
  })).metadata;
}
async function te(o, t, e, i, a = !1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: t,
    media_type: e,
    external_id: i,
    refresh: a
  })).availability;
}
async function Qt(o, t, e, i, a) {
  return x(
    o,
    "request/create",
    t,
    e,
    i,
    { media_id: a }
  );
}
async function lt(o, t, e, i) {
  return o.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: t,
    profile_id: e,
    request_id: i
  });
}
async function me(o, t, e, i) {
  return o.callWS({
    type: `cinetrack/v1/${t}`,
    config_entry_id: e,
    profile_id: i
  });
}
async function x(o, t, e, i, a, s) {
  return o.callWS({
    type: `cinetrack/v1/${t}`,
    config_entry_id: e,
    profile_id: i,
    expected_revision: a,
    ...s
  });
}
function Q(o, t = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${t}${o}`;
}
function M(o) {
  var e;
  const t = (e = o.external_ids) == null ? void 0 : e.find((i) => i.namespace === "tmdb");
  return { ...o, external_id: t == null ? void 0 : t.value };
}
function gt(o) {
  const t = new Date(o), e = t.getTimezoneOffset() * 6e4;
  return new Date(t.getTime() - e).toISOString().slice(0, 16);
}
function ne(o, t) {
  if (t)
    try {
      const e = new URL(t);
      if (e.protocol === "https:" && !e.username && !e.password && !e.port && !e.search && !e.hash && (["letterboxd.com", "www.letterboxd.com"].includes(e.hostname) && /^\/film\/[a-zA-Z0-9-]+\/?$/.test(e.pathname) || e.hostname === "boxd.it" && /^\/[a-zA-Z0-9]+$/.test(e.pathname)))
        return e.href;
    } catch {
    }
  return `https://letterboxd.com/search/${encodeURIComponent(o)}/`;
}
class le extends k {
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
    const t = Q(this.media.poster_path), e = (i = this.media.release_date) == null ? void 0 : i.slice(0, 4);
    return n`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster">
        <ha-icon icon="mdi:movie-open-outline"></ha-icon>
        ${t ? n`<img src=${t} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${(a) => a.currentTarget.hidden = !0}>` : d}
        ${this.status ? n`<span class="status">${this.status}</span>` : d}
      </div>
      <h3>${this.media.title}</h3>
      <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${e ? ` · ${e}` : ""}</p>
      ${!this.compact && this.media.overview ? n`<p class="overview">${this.media.overview}</p>` : d}
    </button>`;
  }
}
m(le, "properties", {
  media: { attribute: !1 },
  status: { type: String },
  compact: { type: Boolean }
}), m(le, "styles", H`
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
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", le);
const Zt = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class ce extends k {
  constructor() {
    super(), this.busy = !1;
  }
  emit(t) {
    this.dispatchEvent(new CustomEvent("tracking-action", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  }
  async setRating(t) {
    t.preventDefault();
    const e = t.currentTarget;
    this.emit({ action: "rating", value: Number(new FormData(e).get("rating")) });
  }
  async recordViewing(t) {
    var l, c, p;
    t.preventDefault();
    const e = t.currentTarget, i = new FormData(e), a = String(i.get("watched_at")), s = String(i.get("season") ?? ""), r = String(i.get("episode") ?? "");
    if (((l = this.media) == null ? void 0 : l.media_type) === "tv" && s === "" != (r === "")) {
      const v = e.querySelectorAll("[name=season], [name=episode]");
      v.forEach((u) => u.setCustomValidity("Enter both season and episode, or leave both blank.")), (c = v[0]) == null || c.reportValidity(), v.forEach((u) => u.setCustomValidity(""));
      return;
    }
    this.emit({
      action: "record-viewing",
      watchedAt: new Date(a).toISOString(),
      ...((p = this.media) == null ? void 0 : p.media_type) === "tv" && s !== "" && r !== "" ? { season: Number(s), episode: Number(r) } : {}
    });
  }
  async setProgress(t) {
    t.preventDefault();
    const e = new FormData(t.currentTarget);
    this.emit({
      action: "progress",
      season: Number(e.get("season")),
      episode: Number(e.get("episode"))
    });
  }
  render() {
    var S, ge, be, fe, $e, we, xe, _e, Se, ke, Ae, Ce, Ee, Ie, Te, Me, Re, De, qe, Pe, Le, je, He, ze, Ne, Oe, Ue, We, Be, Ve, Je;
    if (!this.media) return d;
    const t = (S = this.metadata) == null ? void 0 : S.summary, e = (t == null ? void 0 : t.title) ?? this.media.title, i = (t == null ? void 0 : t.overview) ?? this.media.overview, a = Q((t == null ? void 0 : t.poster_path) ?? this.media.poster_path), s = Q((t == null ? void 0 : t.backdrop_path) ?? this.media.backdrop_path, "w500"), r = (ge = this.local) == null ? void 0 : ge.media.id, l = (t == null ? void 0 : t.release_date) ?? this.media.release_date, c = (t == null ? void 0 : t.reference.external_id.value) ?? this.media.external_id, p = c && /^\d{1,12}$/.test(c) ? `https://www.themoviedb.org/${this.media.media_type}/${c}` : void 0, v = this.media.media_type === "movie" ? !!((be = this.local) != null && be.viewings.length) : !!((fe = this.local) != null && fe.viewings.some(
      (h) => h.season === null && h.episode === null
    )), u = ($e = this.local) == null ? void 0 : $e.progress, g = (we = this.availability) == null ? void 0 : we.providers.some(
      (h) => h.categories.includes("subscription")
    ), f = (xe = this.availability) == null ? void 0 : xe.providers.some(
      (h) => h.included_in_subscription && h.categories.includes("subscription")
    ), $ = this.availability ? oe(this.availability) : !1, _ = ((_e = this.availability) == null ? void 0 : _e.providers) ?? [], y = [
      {
        title: $ ? "Included in your subscriptions (last checked)" : "Included in your subscriptions",
        providers: _.filter((h) => h.included_in_subscription && h.categories.includes("subscription"))
      },
      {
        title: "Other subscriptions",
        providers: _.filter((h) => !h.included_in_subscription && h.categories.includes("subscription"))
      },
      ...[
        ["Free", "free"],
        ["Free with ads", "free_with_ads"],
        ["Rent", "rent"],
        ["Buy", "buy"]
      ].map(([h, A]) => ({
        title: h,
        providers: _.filter((J) => J.categories.includes(A))
      }))
    ], b = ((Se = this.jellyseerr) == null ? void 0 : Se.local_request_status) ?? ((ke = this.jellyseerr) == null ? void 0 : ke.request_status) ?? null, w = ["pending", "approved", "available", "unknown"].includes(
      b ?? ""
    ), I = {
      pending: "Pending approval",
      approved: "Approved, not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    };
    return n`
      <div class="hero">
        ${s ? n`<img class="backdrop" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer">` : d}
        ${a ? n`<img class="poster" src=${a} alt="Poster for ${e}" loading="lazy" referrerpolicy="no-referrer">` : n`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${l ? ` · ${l.slice(0, 4)}` : ""}${v ? " · Watched" : ""}</div>
          <h1>${e}</h1>
          ${(Ae = this.metadata) != null && Ae.genres.length ? n`<div class="genres">${this.metadata.genres.map((h) => n`<span class="chip">${h.name}</span>`)}</div>` : d}
          <p>${i || "No overview is available for this title."}</p>
          <div class="actions">
            <button class="action ${(Ce = this.local) != null && Ce.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var h;
      return this.emit({ action: "collection", kind: "library", present: !((h = this.local) != null && h.in_library) });
    }}>
              ${(Ee = this.local) != null && Ee.in_library ? "Remove from library" : "Add to library"}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var h;
      return this.emit({ action: "collection", kind: "watchlist", present: !((h = this.local) != null && h.in_watchlist) });
    }}>
              ${(Ie = this.local) != null && Ie.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          <div class="metadata-line">
            ${this.media.media_type === "tv" && u ? n`<span>Currently watching · Season ${u.season}, episode ${u.episode}</span>` : this.media.media_type === "tv" && !v ? n`<span>${(Te = this.local) != null && Te.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>` : d}
            ${this.media.media_type === "tv" && ((Me = this.local) != null && Me.viewings.length) ? n`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : d}
            ${p ? n`<a href=${p} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : d}
            ${this.media.media_type === "movie" ? n`<a href=${ne(e, (De = (Re = this.local) == null ? void 0 : Re.viewings.find((h) => h.diary_url)) == null ? void 0 : De.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>` : d}
          </div>
        </div>
      </div>
      <div class="sections">
        ${this.media.media_type === "movie" ? n`<section aria-label="Letterboxd assisted logging">
          <h2>Letterboxd</h2>
          <p class="muted">CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.</p>
          <a href=${ne(e, (Pe = (qe = this.local) == null ? void 0 : qe.viewings.find((h) => h.diary_url)) == null ? void 0 : Pe.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>
        </section>` : d}
        <section class="jellyseerr" aria-label="Jellyseerr request status">
          <h2>Media server requests</h2>
          ${this.jellyseerrState === "loading" ? n`<p role="status">Checking Jellyseerr…</p>` : d}
          ${this.jellyseerrState === "unconfigured" ? n`<p class="muted">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : d}
          ${this.jellyseerrState === "error" ? n`<p class="muted" role="alert">${this.jellyseerrError ?? "Jellyseerr is unavailable. Local CineTrack tracking is unaffected."}</p>` : d}
          ${this.jellyseerrState === "ready" && ((Le = this.jellyseerr) != null && Le.configured) ? n`
              <p class="muted">
                Library status: ${this.jellyseerr.library_status === "available" ? "Available" : this.jellyseerr.library_status === "partially_available" ? "Partially available" : this.jellyseerr.library_status === "processing" ? "Being added" : this.jellyseerr.library_status === "pending" ? "Pending in the media server" : this.jellyseerr.library_status === "removed" ? "Previously removed" : "Not in the library"}
              </p>
              ${b ? n`<p class="muted">Request status: ${I[b] ?? "Unknown"}</p>` : d}
              ${b === "unknown" ? n`<p class="muted" role="status">CineTrack will reconcile this uncertain request before another submission.</p>` : d}
              ${this.jellyseerr.local_request_id ? n`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
      action: "request-refresh",
      requestId: this.jellyseerr.local_request_id
    })}>Refresh request status</button>` : d}
              ${!this.jellyseerr.already_in_library && !w ? n`<button class="action primary" ?disabled=${this.busy || !c}
                    @click=${() => this.emit({ action: "request" })}>
                    Request ${this.media.media_type === "movie" ? "movie" : "TV show"}
                  </button>` : d}
            ` : d}
        </section>
        <section class="availability" aria-label="Streaming availability">
          <h2>Where to watch</h2>
          <p class="muted availability-status">Region: ${((je = this.availability) == null ? void 0 : je.region) ?? "your configured region"}</p>
          ${this.availabilityState === "loading" ? n`<p role="status">Checking provider availability…</p>` : d}
          ${this.availabilityState === "error" ? n`<p class="muted" role="alert">${this.availabilityError ?? "Availability could not be checked. Try again."}</p>` : d}
          ${this.availabilityState === "idle" && !c ? n`<p class="muted">This title has no TMDB reference, so availability has not been checked.</p>` : d}
          ${this.availabilityState === "ready" && $ ? n`<p class="muted availability-status" role="status">Last checked ${new Date(this.availability.fetched_at).toLocaleString()}. This availability data may be out of date.</p>` : d}
          ${this.availabilityState === "ready" && ((He = this.availability) != null && He.providers.length) ? n`
              ${g && !f ? n`<p class="muted availability-status">${$ ? "At the last check, subscription services were listed, but none matched your subscriptions." : "Subscription services are available, but none match your subscriptions."}</p>` : d}
              ${y.filter((h) => h.providers.length).map((h) => n`
                <div class="provider-group">
                  <h3>${h.title}</h3>
                  <ul class="provider-list" aria-label=${h.title}>
                    ${h.providers.map((A) => this.renderProvider(A))}
                  </ul>
                </div>`)}
            ` : this.availabilityState === "ready" ? n`<p class="muted">${$ ? "No providers were listed at the last check; refresh to confirm." : `No known availability in ${(ze = this.availability) == null ? void 0 : ze.region}.`}</p>` : d}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !c}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${this.availabilityState === "ready" ? "Refresh availability" : "Check availability"}
          </button>
          <p class="muted small">Streaming availability data provided by <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. Regional listings can be incomplete or change over time.</p>
        </section>
        <section>
          <h2>Your tracking</h2>
          ${r ? d : n`<p class="muted">Add this title to your CineTrack library to start tracking it.</p>`}
          ${r ? n`
            <p class="muted">${(Ne = this.local) != null && Ne.in_library ? "In your library" : "Not in your library"} · ${(Oe = this.local) != null && Oe.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${(Ue = this.local) != null && Ue.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (h, A) => A + 1).map((h) => {
      var A, J;
      return n`<option value=${h} ?selected=${h === (((J = (A = this.local) == null ? void 0 : A.rating) == null ? void 0 : J.value) ?? 10)}>${h / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${(We = this.local) != null && We.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${(Be = this.local) != null && Be.rating ? n`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : d}
          ` : d}
        </section>
        ${this.media.media_type === "tv" && r ? n`
          <section>
            <h2>TV progress</h2>
            <p class="muted">${u ? `Currently watching · Season ${u.season}, episode ${u.episode}` : "Unstarted · progress is tracked separately from watched episodes."}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>Season<input name="season" type="number" min="0" max="10000" required .value=${String((u == null ? void 0 : u.season) ?? 0)}></label>
                <label>Episode<input name="episode" type="number" min="1" max="10000" required .value=${String((u == null ? void 0 : u.episode) ?? 1)}></label>
                <button class="action" ?disabled=${this.busy} type="submit">Save progress</button>
              </div>
            </form>
            <p class="muted small">Completed and paused states are not supported by the tracking model.</p>
          </section>` : d}
        ${r ? n`
          <section>
            <h2>Record a viewing</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${gt((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? n`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : d}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${(Ve = this.local) != null && Ve.viewings.length ? n`<div class="history">${this.local.viewings.map((h) => n`<div class="viewing"><span class="small">${h.diary_date ? `Letterboxd diary date ${h.diary_date}${h.updated_at !== h.created_at ? ` · Updated viewing: ${new Date(h.watched_at).toLocaleString()}` : ""}` : new Date(h.watched_at).toLocaleString()}${h.diary_rating != null ? ` · Diary rating ${h.diary_rating / 2} / 5` : ""}${h.season !== null ? ` · S${h.season} E${h.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: h.id })}>Remove</button></div>`)}</div>` : n`<p class="muted">No viewings recorded.</p>`}
          </section>` : d}
      </div>
      ${this.metadata ? n`<section class="credits" aria-label="Cast and crew">
        <h2>Cast</h2>
        ${this.metadata.cast.length ? n`<ul class="credit-list">${this.metadata.cast.slice(0, 8).map((h) => n`<li><strong>${h.name}</strong>${h.role ? n`<span>${h.role}</span>` : d}</li>`)}</ul>` : n`<p class="muted">No cast information available.</p>`}
        ${this.metadata.crew.length ? n`<h2 class="crew-heading">Crew</h2><ul class="credit-list">${this.metadata.crew.slice(0, 4).map((h) => n`<li><strong>${h.name}</strong>${h.role ? n`<span>${h.role}</span>` : d}</li>`)}</ul>` : d}
      </section>` : d}
      ${(Je = this.metadata) != null && Je.recommendations.length ? n`<section class="recommended"><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((h) => n`<cinetrack-media-tile .media=${mt(h)} compact></cinetrack-media-tile>`)}</div></section>` : d}
      ${this.metadata ? n`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Zt} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : d}
    `;
  }
  renderProvider(t) {
    const e = Q(t.logo_path, "w92");
    return n`<li title=${t.name}>
      ${e ? n`<img class="provider-logo" src=${e} alt=${t.name} loading="lazy" referrerpolicy="no-referrer" @load=${(i) => {
      const a = i.currentTarget;
      a.hidden = !1;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !0);
    }} @error=${(i) => {
      const a = i.currentTarget;
      a.hidden = !0;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !1);
    }}>` : d}
      <span class="provider-fallback" ?hidden=${!!e}>${t.name}</span>
    </li>`;
  }
}
m(ce, "properties", {
  media: { attribute: !1 },
  local: { attribute: !1 },
  metadata: { attribute: !1 },
  availability: { attribute: !1 },
  jellyseerr: { attribute: !1 },
  availabilityState: { type: String },
  availabilityError: { type: String },
  jellyseerrState: { type: String },
  jellyseerrError: { type: String },
  busy: { type: Boolean }
}), m(ce, "styles", H`
    :host { display: block; color: var(--primary-text-color); container-type: inline-size; }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .hero { position: relative; overflow: hidden; display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: clamp(20px, 3vw, 36px); padding: clamp(20px, 3vw, 36px); border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
    .backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .14; pointer-events: none; }
    .poster, .hero-copy { position: relative; min-width: 0; }
    .poster { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; border: 1px solid var(--divider-color); background: var(--secondary-background-color, var(--card-background-color)); }
    .poster-empty { display: grid; place-items: center; color: var(--secondary-text-color); }
    .hero-copy { align-self: center; }
    .hero h1 { margin: 8px 0; font-size: clamp(1.7rem, 3vw, 2.5rem); line-height: 1.15; overflow-wrap: anywhere; }
    .hero p { line-height: 1.55; }
    .hero .actions { margin: 20px 0 0; }
    .eyebrow, .muted { color: var(--secondary-text-color); }
    h2 { font-size: 1.15rem; margin: 0 0 14px; }
    h3 { margin: 0 0 10px; }
    .metadata-line { display: flex; flex-wrap: wrap; gap: 8px 14px; margin: 12px 0; color: var(--secondary-text-color); font-size: .9rem; }
    .genres { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 14px; }
    .recommendations { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 14px; margin-top: 12px; }
    .chip { border-radius: 99px; padding: 5px 10px; background: var(--secondary-background-color, var(--card-background-color)); font-size: .8rem; }
    .sections { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 24px 0; }
    section { border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); padding: 18px; min-width: 0; }
    .credits, .recommended { margin-top: 16px; }
    .credit-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; list-style: none; margin: 0; padding: 0; }
    .credit-list li { min-width: 0; overflow-wrap: anywhere; }
    .credit-list span { display: block; margin-top: 3px; color: var(--secondary-text-color); font-size: .84rem; }
    .crew-heading { margin-top: 24px; }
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
    .provider-group { margin: 14px 0; }
    .provider-group h3 { margin: 0 0 8px; color: var(--secondary-text-color); font-size: .85rem; }
    .provider-list { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; margin: 0; padding: 0; }
    .provider-logo { display: block; width: 40px; height: 40px; object-fit: cover; border-radius: 7px; }
    .provider-fallback { display: inline-flex; min-height: 40px; align-items: center; max-width: 180px; padding: 6px 9px; border: 1px solid var(--divider-color); border-radius: 7px; font-size: .8rem; overflow-wrap: anywhere; }
    .provider-fallback[hidden], .provider-logo[hidden] { display: none; }
    .availability-status { margin: 8px 0; }
    a { color: var(--primary-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @container (max-width: 640px) {
      .hero { grid-template-columns: minmax(90px, 130px) minmax(0, 1fr); gap: 16px; padding: 16px; }
      .sections { grid-template-columns: 1fr; margin-top: 20px; }
      input[type="datetime-local"] { min-width: 0; width: 100%; }
    }
    @container (max-width: 400px) {
      .hero { grid-template-columns: 1fr; }
      .poster { width: min(45%, 150px); }
      .credit-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `);
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", ce);
class de extends k {
  constructor() {
    super(), this.busy = !1, this.editing = !1;
  }
  emit(t, e = {}) {
    this.dispatchEvent(new CustomEvent(t, { detail: e, bubbles: !0, composed: !0 }));
  }
  save(t) {
    t.preventDefault();
    const e = new FormData(t.currentTarget).get("watched_at");
    typeof e != "string" || !e || (this.emit("edit-viewing", {
      viewingId: this.item.viewing.id,
      watchedAt: new Date(e).toISOString()
    }), this.editing = !1);
  }
  render() {
    if (!this.item) return d;
    const { viewing: t, media: e, rating: i } = this.item;
    return n`<article>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: M(e) })}>${e.title}</button>
        <div class="meta">${e.media_type === "movie" ? "Movie" : "TV show"} · ${t.diary_date ? `Letterboxd diary date ${t.diary_date}${t.updated_at !== t.created_at ? ` · Updated viewing: ${new Date(t.watched_at).toLocaleString()}` : ""}` : new Date(t.watched_at).toLocaleString()}${t.season !== null ? ` · Season ${t.season}, episode ${t.episode}` : ""}${i ? ` · Personal rating ${i.value / 2} / 5` : ""}${t.diary_rating != null ? ` · Diary rating ${t.diary_rating / 2} / 5` : ""}</div>
        ${e.media_type === "movie" ? n`<a href=${ne(e.title, t.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd to log manually ↗</a>` : d}
      </div>
      <div class="actions">
        <button class="action" ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}>Edit</button>
        <button class="action" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: t.id })}>Remove</button>
      </div>
      ${this.editing ? n`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${gt(t.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>Cancel</button>
      </form>` : d}
    </article>`;
  }
}
m(de, "properties", {
  item: { attribute: !1 },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), m(de, "styles", H`
    :host { display: block; }
    article { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
    button, input { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .title { background: transparent; border: 0; color: var(--primary-color); padding: 0; text-align: left; font-weight: 600; }
    .meta { color: var(--secondary-text-color); font-size: .84rem; margin-top: 5px; }
    .actions { display: flex; gap: 6px; }
    .action { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: 7px; padding: 7px 10px; }
    a { color: var(--primary-color); }
    form { grid-column: 1 / -1; display: flex; gap: 8px; align-items: end; flex-wrap: wrap; }
    label { display: grid; gap: 4px; color: var(--secondary-text-color); font-size: .8rem; }
    input { min-height: 36px; border: 1px solid var(--divider-color); border-radius: 6px; padding: 6px; background: var(--card-background-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (max-width: 480px) { article { grid-template-columns: 1fr; } }
  `);
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", de);
class he extends k {
  constructor() {
    super();
    m(this, "csv", "");
    this.busy = !1, this.message = "";
  }
  async selectFile(e) {
    var s;
    this.preview = void 0, this.csv = "", this.message = "";
    const i = e.target, a = (s = i.files) == null ? void 0 : s[0];
    if (i.value = "", !(!a || !this.hass || !this.entryId || !this.profileId)) {
      if (a.size > 1e6) {
        this.message = "The file must be at most 1 MB.";
        return;
      }
      this.busy = !0;
      try {
        const r = new TextDecoder("utf-8", { fatal: !0 }).decode(await a.arrayBuffer()), l = await this.hass.callWS({
          type: "cinetrack/v1/letterboxd/preview",
          config_entry_id: this.entryId,
          profile_id: this.profileId,
          csv: r
        });
        this.csv = r, this.preview = l;
      } catch {
        this.message = "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async importRows(e) {
    if (e.preventDefault(), !this.preview || !this.hass || !this.entryId || !this.profileId || this.busy) return;
    const i = e.currentTarget, a = Array.from(i.querySelectorAll("select")).filter((s) => s.value !== "skip").map((s) => ({ index: Number(s.name), media_id: s.value }));
    if (!a.length) {
      this.message = "Choose at least one entry to import.";
      return;
    }
    if (window.confirm(`Import ${a.length} selected diary entries into CineTrack?`)) {
      this.busy = !0, this.message = "";
      try {
        const s = await this.hass.callWS({
          type: "cinetrack/v1/letterboxd/import",
          config_entry_id: this.entryId,
          profile_id: this.profileId,
          expected_revision: this.preview.revision,
          csv: this.csv,
          selections: a
        });
        this.csv = "", this.preview = void 0, this.message = `Imported ${s.count} viewing sessions. Personal ratings were not changed.`, this.dispatchEvent(new CustomEvent("diary-imported", {
          detail: { count: s.count },
          bubbles: !0,
          composed: !0
        }));
      } catch {
        this.message = "Import failed: the library may have changed or a selected viewing already exists. Select the file again to refresh the preview.";
      } finally {
        this.busy = !1;
      }
    }
  }
  render() {
    return n`<section>
      <h2>Import Letterboxd diary</h2>
      <p>Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.</p>
      <label>Diary CSV<input type="file" accept=".csv,text/csv" ?disabled=${this.busy} @change=${this.selectFile}></label>
      ${this.message ? n`<p role="status">${this.message}</p>` : d}
      ${this.preview ? n`<form @submit=${this.importRows}>
        <p>Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.</p>
        ${this.preview.rows.map((e) => {
      const i = new Map(e.candidates.map((a) => [a.id, a]));
      return n`<div class="row">
            <strong>${e.title}${e.year ? ` (${e.year})` : ""}</strong>
            <p>${e.watched_date}${e.rating !== null ? ` · Diary rating ${e.rating / 2} / 5` : ""}</p>
            <label>Import as<select name=${String(e.index)} ?disabled=${this.busy}>
              <option value="skip">Skip</option>
              <option value="new" ?disabled=${e.candidates.length > 0}>Create a new movie${e.candidates.length ? " · review the possible matches" : ""}</option>
              ${this.preview.media.map((a) => {
        var s, r;
        return n`<option value=${a.id} ?disabled=${((s = i.get(a.id)) == null ? void 0 : s.duplicate) ?? !1}>${a.title}${i.has(a.id) ? " · possible match" : ""}${(r = i.get(a.id)) != null && r.duplicate ? " · already viewed on this date" : ""}</option>`;
      })}
            </select></label>
          </div>`;
    })}
        <button type="submit" ?disabled=${this.busy}>Confirm selected imports</button>
      </form>` : d}
    </section>`;
  }
}
m(he, "properties", {
  hass: { attribute: !1 },
  entryId: { attribute: !1 },
  profileId: { attribute: !1 },
  preview: { state: !0 },
  busy: { state: !0 },
  message: { state: !0 }
}), m(he, "styles", H`
    :host { display: block; color: var(--primary-text-color); }
    section { border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 18px; margin-bottom: 20px; }
    h2 { margin: 0 0 10px; font-size: 1.1rem; }
    p { color: var(--secondary-text-color); line-height: 1.5; }
    label { display: grid; gap: 5px; }
    input, select, button { font: inherit; color: inherit; max-width: 100%; }
    select, button { border: 1px solid var(--divider-color); border-radius: 7px; background: var(--card-background-color); padding: 8px; }
    button { cursor: pointer; margin-top: 12px; }
    .row { border-top: 1px solid var(--divider-color); padding: 12px 0; display: grid; gap: 6px; }
    .row p { margin: 0; }
    .error { color: var(--error-color, var(--error-state-color)); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  `);
customElements.get("cinetrack-letterboxd-import") || customElements.define("cinetrack-letterboxd-import", he);
const ie = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" }
], Yt = {
  availability: {
    title: "Find where to watch",
    text: "Streaming availability is not available yet.",
    icon: "mdi:television-play"
  },
  settings: {
    title: "CineTrack settings",
    text: "Manage integration options in Home Assistant under Settings › Devices & services › CineTrack.",
    icon: "mdi:cog-outline"
  }
}, ae = "This product uses the TMDB API but is not endorsed or certified by TMDB.", se = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class pe extends k {
  constructor() {
    super();
    m(this, "requestId", 0);
    m(this, "detailRequestId", 0);
    m(this, "availabilityRequestId", 0);
    m(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    m(this, "connection");
    m(this, "connected");
    m(this, "entryId");
    m(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle", this.requests = [], this.jellyseerrQuery = "", this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle", this.jellyseerrSearchError = "", this.selectedJellyseerrState = "idle";
  }
  updated() {
    var s, r, l, c;
    const e = (s = this.hass) == null ? void 0 : s.connection, i = (r = this.hass) == null ? void 0 : r.connected, a = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    (e !== this.connection || i !== this.connected || a !== this.entryId) && (this.connection = e, this.connected = i, this.entryId = a, this.loadWorkspace());
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.requestId++, this.detailRequestId++;
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace();
  }
  async loadWorkspace() {
    var s, r, l;
    const e = ++this.requestId, i = this.hass, a = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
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
      const c = await Nt(i, a), p = c.profile.id, [v, u, g, f, $, _] = await Promise.all([
        st(i, a, p, "library"),
        st(i, a, p, "watchlist"),
        Vt(i, a, p),
        rt(i, a, p, "library"),
        rt(i, a, p, "watchlist"),
        Ot(i, a, p)
      ]);
      if (e !== this.requestId || !this.isConnected) return;
      this.overview = c, this.profileId = p, this.library = v, this.watchlist = u, this.history = g, this.recentLibrary = f, this.recentWatchlist = $, this.requests = _, this.state = "ready", this.section === "overview" && this.loadSuggestions(i, a, g), this.section === "availability" && this.loadAvailabilityItems(i, a, p);
    } catch {
      if (e !== this.requestId || !this.isConnected) return;
      this.state = (l = this.hass) != null && l.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(e, i, a) {
    var l;
    const s = (l = a == null ? void 0 : a[0]) == null ? void 0 : l.media, r = s == null ? void 0 : s.external_ids.find((c) => c.namespace === "tmdb");
    if (!s || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const c = await nt(e, i, s.media_type, r.value);
      this.section === "overview" && this.isConnected && (this.suggestions = c.recommendations);
    } catch {
      this.suggestions = [];
    }
  }
  navigate(e) {
    var i, a, s, r;
    if (!(e === this.section && !this.selected)) {
      if (this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.section = e, this.state === "ready" && e === "overview") {
        const l = this.hass, c = (a = (i = this.panel) == null ? void 0 : i.config) == null ? void 0 : a.config_entry_id;
        l && c && this.loadSuggestions(l, c, this.history);
      }
      if (this.state === "ready" && e === "availability") {
        const l = this.hass, c = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
        l && c && this.profileId && this.loadAvailabilityItems(l, c, this.profileId);
      }
    }
  }
  async refresh() {
    await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
  }
  openSidebar() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  async openMedia(e) {
    var c, p, v;
    this.selected = e, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.selectedJellyseerr = void 0, this.selectedJellyseerrError = void 0, this.selectedJellyseerrState = "idle", this.notice = "", this.detailState = "loading";
    const i = ++this.detailRequestId, a = this.hass, s = (p = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : p.config_entry_id, r = this.profileId;
    if (!a || !s || !r || !a.connected) {
      this.detailState = "error";
      return;
    }
    const l = ((v = e.external_ids) == null ? void 0 : v.find((u) => u.namespace === "tmdb")) ?? (e.external_id ? { namespace: "tmdb", value: e.external_id } : void 0);
    try {
      let u = e.id;
      if (!u && l) {
        const S = await ot(a, s, r, e.media_type, l);
        S.media && (u = S.media.id);
      }
      const g = u ? Jt(a, s, r, u) : Promise.resolve(void 0), f = l ? nt(a, s, e.media_type, l.value).catch(() => {
      }) : Promise.resolve(void 0), $ = l ? te(a, s, e.media_type, l.value).then((S) => ({ availability: S })).catch(() => ({ error: "Availability could not be checked. Try refreshing." })) : Promise.resolve({}), _ = l ? Wt(
        a,
        s,
        r,
        e.media_type,
        l.value
      ).then((S) => ({ status: S })).catch(() => ({ error: "Jellyseerr is unavailable. Local CineTrack tracking is unaffected." })) : Promise.resolve({}), [y, b, w, I] = await Promise.all([
        g,
        f,
        $,
        _
      ]);
      if (i !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = y, this.metadataDetails = b, w.availability ? (this.selectedAvailability = w.availability, this.selectedAvailabilityState = "ready") : w.error && (this.selectedAvailabilityError = w.error, this.selectedAvailabilityState = "error"), I.status ? (this.selectedJellyseerr = I.status, this.selectedJellyseerrState = I.status.configured ? "ready" : "unconfigured") : I.error && (this.selectedJellyseerrError = I.error, this.selectedJellyseerrState = "error"), this.detailState = "ready", l && !b && (this.notice = "TMDB details are unavailable. Your local tracking data is still available.");
    } catch {
      if (i !== this.detailRequestId || !this.isConnected) return;
      this.detailState = "error";
    }
  }
  async search(e, i = 1) {
    var l, c;
    e == null || e.preventDefault();
    const a = this.discoverQuery.trim(), s = this.hass, r = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    if (!a || !s || !r) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.searchError = "", this.searchPage = i;
    try {
      this.searchResults = await Ft(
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
  async searchJellyseerrCatalog(e) {
    var r, l;
    e == null || e.preventDefault();
    const i = this.jellyseerrQuery.trim(), a = this.hass, s = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (!i || !a || !s) {
      this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle";
      return;
    }
    this.jellyseerrSearchState = "loading", this.jellyseerrSearchError = "";
    try {
      const c = await Ut(a, s, i);
      this.jellyseerrSearchResults = c.items, this.jellyseerrSearchState = c.configured ? "ready" : "unconfigured";
    } catch {
      this.jellyseerrSearchError = "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.", this.jellyseerrSearchState = "error";
    }
  }
  async refreshRequestStatus(e) {
    var s, r;
    const i = this.hass, a = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
    if (!(!i || !a || !this.profileId || this.busy)) {
      this.busy = !0;
      try {
        await lt(i, a, this.profileId, e), this.notice = "Jellyseerr request status refreshed.", await this.loadWorkspace();
      } catch {
        this.notice = "Could not confirm the request status. Check Jellyseerr before retrying.";
      } finally {
        this.busy = !1;
      }
    }
  }
  onSelectMedia(e) {
    const i = e.detail;
    i != null && i.media && this.openMedia(i.media);
  }
  async handleTrackingAction(e) {
    var l, c, p, v, u, g, f, $, _;
    const i = e.detail;
    if (!i || !this.selected || this.busy) return;
    if (i.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (i.action === "request-refresh") {
      const y = i.requestId, b = this.hass, w = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
      if (typeof y != "string" || !b || !w || !this.profileId) return;
      this.busy = !0;
      try {
        await lt(b, w, this.profileId, y), this.notice = "Jellyseerr request status refreshed.", await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = "Could not confirm the request status. Do not retry until Jellyseerr has been checked.";
      } finally {
        this.busy = !1;
      }
      return;
    }
    if (i.action === "collection" && i.present === !1 && !window.confirm(
      `Remove ${this.selected.title} from your ${i.kind}? Viewing history and ratings will remain.`
    ) || i.action === "remove-viewing" && !window.confirm("Remove this viewing session? This cannot be undone.") || i.action === "rating" && i.value === 0 && !window.confirm("Remove your personal rating?")) return;
    const a = this.hass, s = (v = (p = this.panel) == null ? void 0 : p.config) == null ? void 0 : v.config_entry_id, r = this.profileId;
    if (!(!a || !s || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (i.action === "collection") {
          const y = i.kind, b = await this.ensureLocalMedia(a, s, r);
          i.present === !0 ? await x(
            a,
            `${y}/add`,
            s,
            r,
            b.revision,
            { media_id: b.mediaId }
          ) : await x(
            a,
            "collection/remove",
            s,
            r,
            this.overview.revision,
            { media_id: b.mediaId, kind: y }
          );
        } else if (i.action === "request") {
          const y = await this.ensureLocalMedia(a, s, r), w = ((u = (await Qt(
            a,
            s,
            r,
            y.revision,
            y.mediaId
          )).value) == null ? void 0 : u.status) ?? "unknown";
          this.notice = w === "unknown" ? "The request outcome is unknown. Refresh its status before trying again." : `Jellyseerr request status: ${w}.`;
        } else if (i.action === "rating") {
          const y = this.localDetails;
          if (!y) throw new Error("Missing local media");
          const b = y.media.id;
          if (i.value === 0)
            await x(
              a,
              "rating/remove",
              s,
              r,
              this.overview.revision,
              { media_id: b }
            );
          else {
            const w = y.rating ? "rating/update" : "rating/set";
            await x(
              a,
              w,
              s,
              r,
              this.overview.revision,
              { media_id: b, value: i.value }
            );
          }
        } else if (i.action === "record-viewing") {
          const y = await this.ensureLocalMedia(a, s, r);
          await x(
            a,
            "viewing/record",
            s,
            r,
            y.revision,
            {
              media_id: y.mediaId,
              watched_at: i.watchedAt,
              ...i.season !== void 0 ? { season: i.season, episode: i.episode } : {}
            }
          );
        } else if (i.action === "progress") {
          const y = (g = this.localDetails) == null ? void 0 : g.media.id;
          if (!y) throw new Error("Missing local media");
          await x(
            a,
            "progress/set",
            s,
            r,
            this.overview.revision,
            { media_id: y, season: i.season, episode: i.episode }
          );
        } else if (i.action === "edit-viewing") {
          if (!((f = this.localDetails) == null ? void 0 : f.media.id)) throw new Error("Missing local media");
          await x(
            a,
            "viewing/update",
            s,
            r,
            this.overview.revision,
            { viewing_id: i.viewingId, watched_at: i.watchedAt }
          );
        } else if (i.action === "remove-viewing") {
          if (!(($ = this.localDetails) == null ? void 0 : $.media.id)) throw new Error("Missing local media");
          await x(
            a,
            "viewing/remove",
            s,
            r,
            this.overview.revision,
            { viewing_id: i.viewingId }
          );
        }
        this.notice = i.action === "record-viewing" && ((_ = this.selected) == null ? void 0 : _.media_type) === "movie" ? "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there." : "Your changes have been saved.", await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = i.action === "request" ? "Could not confirm the Jellyseerr request. Refresh request status before retrying." : "Could not save your change. Your data may have changed; refresh and try again.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async ensureLocalMedia(e, i, a) {
    var c;
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    const s = ((c = this.selected.external_ids) == null ? void 0 : c.find((p) => p.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0);
    if (!s) throw new Error("A provider reference is required for this title");
    const r = await ot(
      e,
      i,
      a,
      this.selected.media_type,
      s
    );
    if (r.media) return { mediaId: r.media.id, revision: r.revision };
    const l = await x(
      e,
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
    if (!l.value) throw new Error("Media creation returned no record");
    return { mediaId: l.value.id, revision: l.revision };
  }
  async refreshSelectedAvailability() {
    var r, l, c;
    if (!this.selected) return;
    const e = ((r = this.selected.external_ids) == null ? void 0 : r.find((p) => p.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), i = this.hass, a = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    if (!e || !i || !a || !i.connected) return;
    const s = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const p = await te(
        i,
        a,
        this.selected.media_type,
        e.value,
        !0
      );
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = p, this.selectedAvailabilityState = "ready";
    } catch {
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = "Availability could not be refreshed. Try again later.", this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(e, i, a) {
    const s = ++this.availabilityRequestId;
    this.availabilityState = "loading", this.availabilityChecks = {};
    try {
      const r = await Bt(e, i, a);
      if (s !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityMedia = r, this.availabilityState = "ready";
    } catch {
      if (s !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityState = "error";
    }
  }
  async checkAvailability(e, i = !1) {
    var c, p;
    const a = e.external_ids.find((v) => v.namespace === "tmdb"), s = this.hass, r = (p = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : p.config_entry_id;
    if (!a || !s || !r || !s.connected) return;
    const l = (this.availabilityCheckIds.get(e.id) ?? 0) + 1;
    this.availabilityCheckIds.set(e.id, l), this.availabilityChecks = {
      ...this.availabilityChecks,
      [e.id]: { state: "loading" }
    };
    try {
      const v = await te(
        s,
        r,
        e.media_type,
        a.value,
        i
      );
      if (this.availabilityCheckIds.get(e.id) !== l || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [e.id]: { state: "ready", availability: v }
      };
    } catch {
      if (this.availabilityCheckIds.get(e.id) !== l || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [e.id]: { state: "error" }
      };
    }
  }
  async onHistoryRemove(e) {
    var r, l;
    const i = e.detail;
    if (!(i != null && i.viewingId) || !this.overview || !this.profileId || !window.confirm("Remove this viewing session? This cannot be undone.")) return;
    const a = this.hass, s = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await x(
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
  async onHistoryEdit(e) {
    var r, l;
    const i = e.detail;
    if (!(i != null && i.viewingId) || !this.overview || !this.profileId) return;
    const a = this.hass, s = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await x(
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
    const e = this.collectionItems().filter((a) => {
      if (this.filterType !== "all" && a.media_type !== this.filterType || this.filterQuery && !a.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase())) return !1;
      const s = this.history.some((l) => l.media.id === a.id), r = a.media_type === "movie" ? s : this.history.some(
        (l) => l.media.id === a.id && l.viewing.season === null && l.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), i = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((a, s) => [a.media.id, s])
    );
    return e.sort((a, s) => this.sortOrder === "title" ? a.title.localeCompare(s.title) : this.sortOrder === "type" ? a.media_type.localeCompare(s.media_type) || a.title.localeCompare(s.title) : (i.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (i.get(s.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(e) {
    return this.section === "watchlist" ? "Watchlist" : e.media_type === "tv" ? this.history.some(
      (i) => i.media.id === e.id && i.viewing.season === null && i.viewing.episode === null
    ) ? "Watched" : this.history.some((i) => i.media.id === e.id) ? "Episode logged" : "Unstarted" : this.history.some((i) => i.media.id === e.id) ? "Watched" : "Unwatched";
  }
  cardFromSummary(e) {
    return mt(e);
  }
  renderState(e, i, a, s = !1) {
    return n`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${e}></ha-icon></div>
      <div><h2>${i}</h2><p class="muted">${a}</p></div>
      ${s ? n`<button class="retry" @click=${this.refresh}>Try again</button>` : d}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return d;
    const e = this.overview.counts, i = [
      { label: "In your library", value: e.library, icon: "mdi:movie-open-outline" },
      { label: "On your watchlist", value: e.watchlist, icon: "mdi:bookmark-outline" },
      { label: "Titles watched", value: e.watched, icon: "mdi:check-circle-outline" },
      { label: "Viewing sessions", value: e.viewings, icon: "mdi:history" }
    ], a = this.history.slice(0, 5);
    return n`
      <div class="summary">${i.map((s) => n`<div class="stat"><ha-icon icon=${s.icon}></ha-icon><strong>${s.value}</strong><span>${s.label}</span></div>`)}</div>
      <div class="subhead"><h2>Recently watched</h2><button @click=${() => this.navigate("history")}>All history</button></div>
      ${a.length ? n`<div class="rail">${a.map((s) => n`<cinetrack-media-tile .media=${M(s.media)} status=${s.viewing.diary_date ?? new Date(s.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your viewing history will show up here after your first viewing.</div>`}
      <div class="subhead"><h2>Watchlist highlights</h2><button @click=${() => this.navigate("watchlist")}>View watchlist</button></div>
      ${this.recentWatchlist.length ? n`<div class="rail">${this.recentWatchlist.slice(0, 5).map((s) => n`<cinetrack-media-tile .media=${M(s.media)} status="Watchlist" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your watchlist is empty. Search for a title in Discover to add one.</div>`}
      <div class="subhead"><h2>Recently added</h2><button @click=${() => this.navigate("library")}>Open library</button></div>
      ${this.recentLibrary.length ? n`<div class="rail">${this.recentLibrary.slice(0, 5).map((s) => n`<cinetrack-media-tile .media=${M(s.media)} status="Added" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your library is empty. Add a title from Discover to get started.</div>`}
      ${this.suggestions.length ? n`<div class="subhead"><h2>Suggested for you</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((s) => n`<cinetrack-media-tile .media=${this.cardFromSummary(s)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div><p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${se} alt="The Movie Database" loading="lazy"></a> · ${ae}</p>` : d}
    `;
  }
  renderCollection() {
    const e = this.filteredMedia();
    return n`
      <div class="toolbar">
        <label>Search this collection<input type="search" .value=${this.filterQuery} @input=${(i) => {
      this.filterQuery = i.target.value;
    }}></label>
        <label>Type<select .value=${this.filterType} @change=${(i) => {
      this.filterType = i.target.value;
    }}><option value="all">All titles</option><option value="movie">Movies</option><option value="tv">TV shows</option></select></label>
        ${this.section === "library" ? n`<label>Viewing status<select .value=${this.filterStatus} @change=${(i) => {
      this.filterStatus = i.target.value;
    }}><option value="all">All</option><option value="watched">Watched</option><option value="unwatched">Unwatched</option></select></label>` : d}
        <label>Sort<select .value=${this.sortOrder} @change=${(i) => {
      this.sortOrder = i.target.value;
    }}><option value="recent">Recently added</option><option value="title">Title</option><option value="type">Media type</option></select></label>
      </div>
      ${e.length ? n`<div class="media-grid">${e.map((i) => n`<cinetrack-media-tile .media=${M(i)} status=${this.statusFor(i)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">${this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover."}</div>`}
    `;
  }
  renderDiscover() {
    var e, i;
    return n`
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
      ${this.searchState === "error" ? n`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.search()}>Try again</button></div>` : d}
      ${this.searchState === "ready" && ((e = this.searchResults) != null && e.items.length) ? n`<div class="media-grid">${this.searchResults.items.map((a) => n`<cinetrack-media-tile .media=${this.cardFromSummary(a)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>Previous</button><span>Page ${this.searchResults.page} of ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>Next</button></div>` : d}
      ${this.searchState === "ready" && !((i = this.searchResults) != null && i.items.length) ? n`<div class="empty">No results found. Try another title.</div>` : d}
      ${this.searchState === "idle" ? n`<div class="empty">Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.</div>` : d}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${se} alt="The Movie Database" loading="lazy"></a> · ${ae} Poster images load from TMDB's image host and may disclose your IP address to it.</p>
    `;
  }
  renderHistory() {
    return n`
      <cinetrack-letterboxd-import .hass=${this.hass}
        .entryId=${this.entryId} .profileId=${this.profileId}
        @diary-imported=${(e) => {
      this.notice = `Imported ${e.detail.count} viewing sessions. Personal ratings were not changed.`, this.loadWorkspace();
    }}></cinetrack-letterboxd-import>
      ${this.history.length ? n`<div class="history-list">${this.history.map((e) => n`<cinetrack-viewing-row .item=${e} .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`)}</div>` : n`<div class="empty">No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.</div>`}
    `;
  }
  renderRequests() {
    const e = (i) => ({
      pending: "Pending approval",
      approved: "Approved · not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    })[i];
    return n`
      <section class="request-search">
        <h2>Search Jellyseerr</h2>
        <p class="muted">Search Jellyseerr's catalog and see whether a title is already in your media server library.</p>
        <form class="search-form" @submit=${(i) => this.searchJellyseerrCatalog(i)}>
          <label>Search movies and TV shows
            <input type="search" required maxlength="200" .value=${this.jellyseerrQuery}
              @input=${(i) => {
      this.jellyseerrQuery = i.target.value;
    }}>
          </label>
          <button type="submit" class="action" ?disabled=${this.jellyseerrSearchState === "loading"}>
            ${this.jellyseerrSearchState === "loading" ? "Searching…" : "Search Jellyseerr"}
          </button>
        </form>
        ${this.jellyseerrSearchState === "unconfigured" ? n`<p class="empty">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : d}
        ${this.jellyseerrSearchState === "error" ? n`<p class="empty error" role="alert">${this.jellyseerrSearchError}</p>` : d}
        ${this.jellyseerrSearchState === "ready" && this.jellyseerrSearchResults.length ? n`<div class="media-grid">${this.jellyseerrSearchResults.map((i) => {
      const a = i.library_status === "available" ? "Available in library" : i.library_status === "partially_available" ? "Partially available" : i.library_status === "processing" ? "Being added" : i.request_status ? `Request ${i.request_status}` : "Not in library";
      return n`<cinetrack-media-tile
              .media=${{
        media_type: i.media_type,
        title: i.title,
        overview: i.overview,
        release_date: i.release_date,
        poster_path: i.poster_path,
        external_id: i.external_id
      }}
              status=${a}
              @select-media=${this.onSelectMedia}
            ></cinetrack-media-tile>`;
    })}</div>` : this.jellyseerrSearchState === "ready" ? n`<p class="empty">No Jellyseerr results found.</p>` : d}
      </section>
      <div class="subhead"><h2>Your requests</h2></div>
      ${this.requests.length ? n`<div class="availability-list">${this.requests.map((i) => n`
          <article class="availability-card">
            <div>
              <button class="availability-title" @click=${() => this.openMedia(M(i.media))}>
                ${i.media.title}
              </button>
              <p>${i.request.request_type === "movie" ? "Movie" : "TV show"} · ${e(i.request.status)}</p>
              <p>Created ${new Date(i.request.created_at).toLocaleString()}</p>
            </div>
            <button class="action" ?disabled=${this.busy}
              @click=${() => this.refreshRequestStatus(i.request.id)}>Refresh status</button>
          </article>
        `)}</div>` : n`<p class="empty">No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.</p>`}
    `;
  }
  availabilitySummary(e, i) {
    if (!e.external_ids.some((s) => s.namespace === "tmdb")) return "No TMDB reference";
    if (!i) return "Availability not yet checked";
    if (i.state === "loading") return "Checking availability…";
    if (i.state === "error") return "Could not check availability";
    if (oe(i.availability))
      return `Last checked ${new Date(i.availability.fetched_at).toLocaleString()}; refresh to confirm`;
    const a = i.availability.providers;
    return a.length ? a.some((s) => s.included_in_subscription) ? `Available through your subscription in ${i.availability.region}` : a.some((s) => s.categories.includes("subscription")) ? `Other subscription services in ${i.availability.region}` : a.some(
      (s) => s.categories.includes("free") || s.categories.includes("free_with_ads")
    ) ? `Free options in ${i.availability.region}` : `Rental or purchase options in ${i.availability.region}` : `No known availability in ${i.availability.region}`;
  }
  availabilityMatchesFilter(e) {
    if (this.availabilityQuery && !e.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const i = this.availabilityChecks[e.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "not-checked") return i === void 0;
    if (!i || i.state !== "ready" || oe(i.availability)) return !1;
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
    const e = this.availabilityMedia.filter((a) => this.availabilityMatchesFilter(a)), i = [
      ["all", "All titles"],
      ["my-subscriptions", "My subscriptions"],
      ["other-subscriptions", "Other subscription services"],
      ["free", "Free options"],
      ["transactional", "Rent or buy"],
      ["no-known", "No known availability"],
      ["not-checked", "Not checked"]
    ];
    return n`
      <div class="toolbar">
        <label>Search titles<input type="search" .value=${this.availabilityQuery}
          @input=${(a) => {
      this.availabilityQuery = a.target.value;
    }}></label>
        <label>Availability<select @change=${(a) => {
      this.availabilityFilter = a.target.value;
    }}>
          ${i.map(([a, s]) => n`<option value=${a} ?selected=${a === this.availabilityFilter}>${s}</option>`)}
        </select></label>
      </div>
      ${e.length ? n`<div class="availability-list">
        ${e.map((a) => {
      const s = this.availabilityChecks[a.id], r = a.external_ids.some((p) => p.namespace === "tmdb"), l = (s == null ? void 0 : s.state) === "ready", c = (s == null ? void 0 : s.state) === "ready" || (s == null ? void 0 : s.state) === "error";
      return n`<article class="availability-card">
            <div>
              <button class="availability-title" @click=${() => this.openMedia(M(a))}>${a.title}</button>
              <p>${a.media_type === "movie" ? "Movie" : "TV show"} · ${this.availabilitySummary(a, s)}</p>
              ${(s == null ? void 0 : s.state) === "ready" && s.availability.providers.length ? n`<div class="provider-list">${s.availability.providers.map((p) => n`
                    <p><strong>${p.name}</strong> · ${p.categories.map((v) => ({
        subscription: "Subscription",
        free: "Free",
        free_with_ads: "Free with ads",
        rent: "Rent",
        buy: "Buy"
      })[v]).join(", ")}${p.included_in_subscription ? " · Included in your subscription" : ""}</p>
                  `)}</div>
                  ${s.availability.link ? n`<a href=${s.availability.link} target="_blank" rel="noopener noreferrer">View options on TMDB ↗</a>` : d}` : d}
              ${(s == null ? void 0 : s.state) === "error" ? n`<p role="alert">Provider data could not be refreshed; no availability conclusion is available.</p>` : d}
            </div>
            <button class="action" ?disabled=${!r || (s == null ? void 0 : s.state) === "loading"}
              @click=${() => this.checkAvailability(a, c)}>
              ${(s == null ? void 0 : s.state) === "loading" ? "Checking…" : l ? "Refresh" : r ? "Check availability" : "No TMDB ID"}
            </button>
          </article>`;
    })}
      </div>` : n`<div class="empty">${this.availabilityMedia.length ? "No titles match this availability filter." : "No local media yet. Add titles in Discover to check their availability."}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${se} alt="The Movie Database" loading="lazy"></a>
        · ${ae} Streaming availability data provided by
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        Availability varies by region and may be incomplete. Provider logos
        load from TMDB's image host and may disclose your IP address.
      </p>
    `;
  }
  renderDetails() {
    var e;
    return this.detailState === "loading" ? this.renderState("mdi:loading", "Loading title", "Getting metadata and personal tracking details.") : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", "Title unavailable", "Could not load this title. Try again.", !0) : n`
      ${this.notice ? n`<p class="notice" role="status">${this.notice}</p>` : d}
      <button class="action detail-back" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← Back to ${(e = ie.find((i) => i.id === this.section)) == null ? void 0 : e.label}</button>
      <cinetrack-media-detail
        .media=${this.selected}
        .local=${this.localDetails}
        .metadata=${this.metadataDetails}
        .availability=${this.selectedAvailability}
        .availabilityState=${this.selectedAvailabilityState}
        .availabilityError=${this.selectedAvailabilityError}
        .jellyseerr=${this.selectedJellyseerr}
        .jellyseerrState=${this.selectedJellyseerrState}
        .jellyseerrError=${this.selectedJellyseerrError}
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
    if (this.section === "requests") return this.renderRequests();
    const e = Yt[this.section];
    return e ? this.renderState(e.icon, e.title, e.text) : d;
  }
  render() {
    const e = this.selected ? { label: this.selected.title } : ie.find((i) => i.id === this.section);
    return n`
      <header>
        ${this.narrow ? n`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : d}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">Your cinema</div>
          <div class="nav-items">${ie.map((i) => n`<button type="button" class="nav-button" aria-current=${i.id === this.section ? "page" : d} @click=${() => this.navigate(i.id)}><ha-icon icon=${i.icon}></ha-icon><span>${i.label}</span></button>`)}</div>
        </nav>
        <main>
          ${!this.selected || this.detailState !== "ready" ? n`<div class="heading"><div><div class="eyebrow">CineTrack / ${e.label}</div><h1>${e.label}</h1><p class="subtitle">${this.selected ? "Metadata and personal tracking, kept distinct." : this.section === "overview" ? "A little space for everything you watch." : "Your movies and shows, in one place."}</p></div>${this.state === "ready" && !this.selected ? n`<button class="refresh" @click=${this.refresh}>Refresh</button>` : d}</div>` : d}
          ${this.notice && !this.selected ? n`<p class="notice" role="status">${this.notice}</p>` : d}
          ${this.renderContent()}
        </main>
      </div>`;
  }
}
m(pe, "properties", {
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
  selectedAvailabilityError: { state: !0 },
  requests: { state: !0 },
  jellyseerrQuery: { state: !0 },
  jellyseerrSearchResults: { state: !0 },
  jellyseerrSearchState: { state: !0 },
  jellyseerrSearchError: { state: !0 },
  selectedJellyseerr: { state: !0 },
  selectedJellyseerrState: { state: !0 },
  selectedJellyseerrError: { state: !0 }
}), m(pe, "styles", [
  zt,
  H`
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
      .detail-back { margin-bottom: 16px; }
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
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", pe);
export {
  pe as CineTrackPanel
};
