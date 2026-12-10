var ut = Object.defineProperty;
var pt = (o, e, i) => e in o ? ut(o, e, { enumerable: !0, configurable: !0, writable: !0, value: i }) : o[e] = i;
var f = (o, e, i) => pt(o, typeof e != "symbol" ? e + "" : e, i);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const J = globalThis, de = J.ShadowRoot && (J.ShadyCSS === void 0 || J.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, he = Symbol(), Ue = /* @__PURE__ */ new WeakMap();
let rt = class {
  constructor(e, i, t) {
    if (this._$cssResult$ = !0, t !== he) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = i;
  }
  get styleSheet() {
    let e = this.o;
    const i = this.t;
    if (de && e === void 0) {
      const t = i !== void 0 && i.length === 1;
      t && (e = Ue.get(i)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && Ue.set(i, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const vt = (o) => new rt(typeof o == "string" ? o : o + "", void 0, he), W = (o, ...e) => {
  const i = o.length === 1 ? o[0] : e.reduce((t, a, s) => t + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + o[s + 1], o[0]);
  return new rt(i, o, he);
}, yt = (o, e) => {
  if (de) o.adoptedStyleSheets = e.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of e) {
    const t = document.createElement("style"), a = J.litNonce;
    a !== void 0 && t.setAttribute("nonce", a), t.textContent = i.cssText, o.appendChild(t);
  }
}, We = de ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((e) => {
  let i = "";
  for (const t of e.cssRules) i += t.cssText;
  return vt(i);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: mt, defineProperty: bt, getOwnPropertyDescriptor: gt, getOwnPropertyNames: ft, getOwnPropertySymbols: $t, getPrototypeOf: wt } = Object, k = globalThis, Be = k.trustedTypes, xt = Be ? Be.emptyScript : "", Z = k.reactiveElementPolyfillSupport, L = (o, e) => o, se = { toAttribute(o, e) {
  switch (e) {
    case Boolean:
      o = o ? xt : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, e) {
  let i = o;
  switch (e) {
    case Boolean:
      i = o !== null;
      break;
    case Number:
      i = o === null ? null : Number(o);
      break;
    case Object:
    case Array:
      try {
        i = JSON.parse(o);
      } catch {
        i = null;
      }
  }
  return i;
} }, ot = (o, e) => !mt(o, e), Ve = { attribute: !0, type: String, converter: se, reflect: !1, useDefault: !1, hasChanged: ot };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), k.litPropertyMetadata ?? (k.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let D = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, i = Ve) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(e, i), !i.noAccessor) {
      const t = Symbol(), a = this.getPropertyDescriptor(e, t, i);
      a !== void 0 && bt(this.prototype, e, a);
    }
  }
  static getPropertyDescriptor(e, i, t) {
    const { get: a, set: s } = gt(this.prototype, e) ?? { get() {
      return this[i];
    }, set(r) {
      this[i] = r;
    } };
    return { get: a, set(r) {
      const l = a == null ? void 0 : a.call(this);
      s == null || s.call(this, r), this.requestUpdate(e, l, t);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Ve;
  }
  static _$Ei() {
    if (this.hasOwnProperty(L("elementProperties"))) return;
    const e = wt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(L("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(L("properties"))) {
      const i = this.properties, t = [...ft(i), ...$t(i)];
      for (const a of t) this.createProperty(a, i[a]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const i = litPropertyMetadata.get(e);
      if (i !== void 0) for (const [t, a] of i) this.elementProperties.set(t, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, t] of this.elementProperties) {
      const a = this._$Eu(i, t);
      a !== void 0 && this._$Eh.set(a, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const i = [];
    if (Array.isArray(e)) {
      const t = new Set(e.flat(1 / 0).reverse());
      for (const a of t) i.unshift(We(a));
    } else e !== void 0 && i.push(We(e));
    return i;
  }
  static _$Eu(e, i) {
    const t = i.attribute;
    return t === !1 ? void 0 : typeof t == "string" ? t : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((i) => this.enableUpdating = i), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((i) => i(this));
  }
  addController(e) {
    var i;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((i = e.hostConnected) == null || i.call(e));
  }
  removeController(e) {
    var i;
    (i = this._$EO) == null || i.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), i = this.constructor.elementProperties;
    for (const t of i.keys()) this.hasOwnProperty(t) && (e.set(t, this[t]), delete this[t]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return yt(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((i) => {
      var t;
      return (t = i.hostConnected) == null ? void 0 : t.call(i);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var t;
      return (t = i.hostDisconnected) == null ? void 0 : t.call(i);
    });
  }
  attributeChangedCallback(e, i, t) {
    this._$AK(e, t);
  }
  _$ET(e, i) {
    var s;
    const t = this.constructor.elementProperties.get(e), a = this.constructor._$Eu(e, t);
    if (a !== void 0 && t.reflect === !0) {
      const r = (((s = t.converter) == null ? void 0 : s.toAttribute) !== void 0 ? t.converter : se).toAttribute(i, t.type);
      this._$Em = e, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(e, i) {
    var s, r;
    const t = this.constructor, a = t._$Eh.get(e);
    if (a !== void 0 && this._$Em !== a) {
      const l = t.getPropertyOptions(a), c = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((s = l.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? l.converter : se;
      this._$Em = a;
      const h = c.fromAttribute(i, l.type);
      this[a] = h ?? ((r = this._$Ej) == null ? void 0 : r.get(a)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, i, t, a = !1, s) {
    var r;
    if (e !== void 0) {
      const l = this.constructor;
      if (a === !1 && (s = this[e]), t ?? (t = l.getPropertyOptions(e)), !((t.hasChanged ?? ot)(s, i) || t.useDefault && t.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(l._$Eu(e, t)))) return;
      this.C(e, i, t);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, i, { useDefault: t, reflect: a, wrapped: s }, r) {
    t && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? i ?? this[e]), s !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || t || (i = void 0), this._$AL.set(e, i)), a === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (i) {
      Promise.reject(i);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var t;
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
    let e = !1;
    const i = this._$AL;
    try {
      e = this.shouldUpdate(i), e ? (this.willUpdate(i), (t = this._$EO) == null || t.forEach((a) => {
        var s;
        return (s = a.hostUpdate) == null ? void 0 : s.call(a);
      }), this.update(i)) : this._$EM();
    } catch (a) {
      throw e = !1, this._$EM(), a;
    }
    e && this._$AE(i);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var i;
    (i = this._$EO) == null || i.forEach((t) => {
      var a;
      return (a = t.hostUpdated) == null ? void 0 : a.call(t);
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
    this._$Eq && (this._$Eq = this._$Eq.forEach((i) => this._$ET(i, this[i]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
D.elementStyles = [], D.shadowRootOptions = { mode: "open" }, D[L("elementProperties")] = /* @__PURE__ */ new Map(), D[L("finalized")] = /* @__PURE__ */ new Map(), Z == null || Z({ ReactiveElement: D }), (k.reactiveElementVersions ?? (k.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const N = globalThis, Je = (o) => o, Q = N.trustedTypes, Fe = Q ? Q.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, nt = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, lt = "?" + S, _t = `<${lt}>`, R = document, z = () => R.createComment(""), O = (o) => o === null || typeof o != "object" && typeof o != "function", ue = Array.isArray, St = (o) => ue(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", G = `[ 	
\f\r]`, H = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Qe = /-->/g, Ye = />/g, C = RegExp(`>|${G}(?:([^\\s"'>=/]+)(${G}*=${G}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ze = /'/g, Ge = /"/g, ct = /^(?:script|style|textarea|title)$/i, kt = (o) => (e, ...i) => ({ _$litType$: o, strings: e, values: i }), n = kt(1), P = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), Ke = /* @__PURE__ */ new WeakMap(), T = R.createTreeWalker(R, 129);
function dt(o, e) {
  if (!ue(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Fe !== void 0 ? Fe.createHTML(e) : e;
}
const At = (o, e) => {
  const i = o.length - 1, t = [];
  let a, s = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = H;
  for (let l = 0; l < i; l++) {
    const c = o[l];
    let h, v, u = -1, m = 0;
    for (; m < c.length && (r.lastIndex = m, v = r.exec(c), v !== null); ) m = r.lastIndex, r === H ? v[1] === "!--" ? r = Qe : v[1] !== void 0 ? r = Ye : v[2] !== void 0 ? (ct.test(v[2]) && (a = RegExp("</" + v[2], "g")), r = C) : v[3] !== void 0 && (r = C) : r === C ? v[0] === ">" ? (r = a ?? H, u = -1) : v[1] === void 0 ? u = -2 : (u = r.lastIndex - v[2].length, h = v[1], r = v[3] === void 0 ? C : v[3] === '"' ? Ge : Ze) : r === Ge || r === Ze ? r = C : r === Qe || r === Ye ? r = H : (r = C, a = void 0);
    const b = r === C && o[l + 1].startsWith("/>") ? " " : "";
    s += r === H ? c + _t : u >= 0 ? (t.push(h), c.slice(0, u) + nt + c.slice(u) + S + b) : c + S + (u === -2 ? l : b);
  }
  return [dt(o, s + (o[i] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), t];
};
class U {
  constructor({ strings: e, _$litType$: i }, t) {
    let a;
    this.parts = [];
    let s = 0, r = 0;
    const l = e.length - 1, c = this.parts, [h, v] = At(e, i);
    if (this.el = U.createElement(h, t), T.currentNode = this.el.content, i === 2 || i === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (a = T.nextNode()) !== null && c.length < l; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const u of a.getAttributeNames()) if (u.endsWith(nt)) {
          const m = v[r++], b = a.getAttribute(u).split(S), w = /([.?@])?(.*)/.exec(m);
          c.push({ type: 1, index: s, name: w[2], strings: b, ctor: w[1] === "." ? Ct : w[1] === "?" ? Mt : w[1] === "@" ? Tt : Y }), a.removeAttribute(u);
        } else u.startsWith(S) && (c.push({ type: 6, index: s }), a.removeAttribute(u));
        if (ct.test(a.tagName)) {
          const u = a.textContent.split(S), m = u.length - 1;
          if (m > 0) {
            a.textContent = Q ? Q.emptyScript : "";
            for (let b = 0; b < m; b++) a.append(u[b], z()), T.nextNode(), c.push({ type: 2, index: ++s });
            a.append(u[m], z());
          }
        }
      } else if (a.nodeType === 8) if (a.data === lt) c.push({ type: 2, index: s });
      else {
        let u = -1;
        for (; (u = a.data.indexOf(S, u + 1)) !== -1; ) c.push({ type: 7, index: s }), u += S.length - 1;
      }
      s++;
    }
  }
  static createElement(e, i) {
    const t = R.createElement("template");
    return t.innerHTML = e, t;
  }
}
function j(o, e, i = o, t) {
  var r, l;
  if (e === P) return e;
  let a = t !== void 0 ? (r = i._$Co) == null ? void 0 : r[t] : i._$Cl;
  const s = O(e) ? void 0 : e._$litDirective$;
  return (a == null ? void 0 : a.constructor) !== s && ((l = a == null ? void 0 : a._$AO) == null || l.call(a, !1), s === void 0 ? a = void 0 : (a = new s(o), a._$AT(o, i, t)), t !== void 0 ? (i._$Co ?? (i._$Co = []))[t] = a : i._$Cl = a), a !== void 0 && (e = j(o, a._$AS(o, e.values), a, t)), e;
}
class Et {
  constructor(e, i) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = i;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: i }, parts: t } = this._$AD, a = ((e == null ? void 0 : e.creationScope) ?? R).importNode(i, !0);
    T.currentNode = a;
    let s = T.nextNode(), r = 0, l = 0, c = t[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let h;
        c.type === 2 ? h = new B(s, s.nextSibling, this, e) : c.type === 1 ? h = new c.ctor(s, c.name, c.strings, this, e) : c.type === 6 && (h = new It(s, this, e)), this._$AV.push(h), c = t[++l];
      }
      r !== (c == null ? void 0 : c.index) && (s = T.nextNode(), r++);
    }
    return T.currentNode = R, a;
  }
  p(e) {
    let i = 0;
    for (const t of this._$AV) t !== void 0 && (t.strings !== void 0 ? (t._$AI(e, t, i), i += t.strings.length - 2) : t._$AI(e[i])), i++;
  }
}
class B {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, i, t, a) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = i, this._$AM = t, this.options = a, this._$Cv = (a == null ? void 0 : a.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const i = this._$AM;
    return i !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = i.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, i = this) {
    e = j(this, e, i), O(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== P && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : St(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && O(this._$AH) ? this._$AA.nextSibling.data = e : this.T(R.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var s;
    const { values: i, _$litType$: t } = e, a = typeof t == "number" ? this._$AC(e) : (t.el === void 0 && (t.el = U.createElement(dt(t.h, t.h[0]), this.options)), t);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === a) this._$AH.p(i);
    else {
      const r = new Et(a, this), l = r.u(this.options);
      r.p(i), this.T(l), this._$AH = r;
    }
  }
  _$AC(e) {
    let i = Ke.get(e.strings);
    return i === void 0 && Ke.set(e.strings, i = new U(e)), i;
  }
  k(e) {
    ue(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let t, a = 0;
    for (const s of e) a === i.length ? i.push(t = new B(this.O(z()), this.O(z()), this, this.options)) : t = i[a], t._$AI(s), a++;
    a < i.length && (this._$AR(t && t._$AB.nextSibling, a), i.length = a);
  }
  _$AR(e = this._$AA.nextSibling, i) {
    var t;
    for ((t = this._$AP) == null ? void 0 : t.call(this, !1, !0, i); e !== this._$AB; ) {
      const a = Je(e).nextSibling;
      Je(e).remove(), e = a;
    }
  }
  setConnected(e) {
    var i;
    this._$AM === void 0 && (this._$Cv = e, (i = this._$AP) == null || i.call(this, e));
  }
}
class Y {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, i, t, a, s) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = i, this._$AM = a, this.options = s, t.length > 2 || t[0] !== "" || t[1] !== "" ? (this._$AH = Array(t.length - 1).fill(new String()), this.strings = t) : this._$AH = d;
  }
  _$AI(e, i = this, t, a) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) e = j(this, e, i, 0), r = !O(e) || e !== this._$AH && e !== P, r && (this._$AH = e);
    else {
      const l = e;
      let c, h;
      for (e = s[0], c = 0; c < s.length - 1; c++) h = j(this, l[t + c], i, c), h === P && (h = this._$AH[c]), r || (r = !O(h) || h !== this._$AH[c]), h === d ? e = d : e !== d && (e += (h ?? "") + s[c + 1]), this._$AH[c] = h;
    }
    r && !a && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ct extends Y {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class Mt extends Y {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class Tt extends Y {
  constructor(e, i, t, a, s) {
    super(e, i, t, a, s), this.type = 5;
  }
  _$AI(e, i = this) {
    if ((e = j(this, e, i, 0) ?? d) === P) return;
    const t = this._$AH, a = e === d && t !== d || e.capture !== t.capture || e.once !== t.once || e.passive !== t.passive, s = e !== d && (t === d || a);
    a && this.element.removeEventListener(this.name, this, t), s && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var i;
    typeof this._$AH == "function" ? this._$AH.call(((i = this.options) == null ? void 0 : i.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class It {
  constructor(e, i, t) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = t;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    j(this, e);
  }
}
const K = N.litHtmlPolyfillSupport;
K == null || K(U, B), (N.litHtmlVersions ?? (N.litHtmlVersions = [])).push("3.3.3");
const Rt = (o, e, i) => {
  const t = (i == null ? void 0 : i.renderBefore) ?? e;
  let a = t._$litPart$;
  if (a === void 0) {
    const s = (i == null ? void 0 : i.renderBefore) ?? null;
    t._$litPart$ = a = new B(e.insertBefore(z(), s), s, void 0, i ?? {});
  }
  return a._$AI(o), a;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const I = globalThis;
class A extends D {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var i;
    const e = super.createRenderRoot();
    return (i = this.renderOptions).renderBefore ?? (i.renderBefore = e.firstChild), e;
  }
  update(e) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Rt(i, this.renderRoot, this.renderOptions);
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
var st;
A._$litElement$ = !0, A.finalized = !0, (st = I.litElementHydrateSupport) == null || st.call(I, { LitElement: A });
const X = I.litElementPolyfillSupport;
X == null || X({ LitElement: A });
(I.litElementVersions ?? (I.litElementVersions = [])).push("4.2.2");
const qt = W`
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
function re(o, e = Date.now()) {
  const i = Date.parse(o.fetched_at);
  return !Number.isFinite(i) || e - i >= 720 * 60 * 1e3;
}
function Dt(o, e) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: e });
}
async function Pt(o, e, i) {
  return (await pe(o, "requests", e, i)).items;
}
async function jt(o, e, i) {
  return await o.callWS({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: e,
    query: i
  });
}
async function Ht(o, e, i, t, a) {
  return (await o.callWS({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: e,
    profile_id: i,
    media_type: t,
    external_id: a
  })).status;
}
async function Xe(o, e, i, t) {
  return (await o.callWS({
    type: `cinetrack/v1/${t}`,
    config_entry_id: e,
    profile_id: i
  })).items;
}
async function Lt(o, e, i) {
  return (await pe(o, "media/list", e, i)).items;
}
async function Nt(o, e, i) {
  return (await pe(o, "history/detailed", e, i)).items;
}
async function et(o, e, i, t) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: e,
    profile_id: i,
    kind: t
  })).items;
}
async function zt(o, e, i, t) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: e,
    profile_id: i,
    media_id: t
  });
}
async function tt(o, e, i, t, a) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: e,
    profile_id: i,
    media_type: t,
    namespace: a.namespace,
    external_id: a.value
  });
}
async function Ot(o, e, i, t, a = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: e,
    media_type: i,
    query: t,
    page: a
  })).metadata;
}
async function it(o, e, i, t) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: e,
    media_type: i,
    external_id: t
  })).metadata;
}
async function ee(o, e, i, t, a = !1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: e,
    media_type: i,
    external_id: t,
    refresh: a
  })).availability;
}
async function Ut(o, e, i, t, a) {
  return x(
    o,
    "request/create",
    e,
    i,
    t,
    { media_id: a }
  );
}
async function at(o, e, i, t) {
  return o.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: e,
    profile_id: i,
    request_id: t
  });
}
async function pe(o, e, i, t) {
  return o.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: i,
    profile_id: t
  });
}
async function x(o, e, i, t, a, s) {
  return o.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: i,
    profile_id: t,
    expected_revision: a,
    ...s
  });
}
function F(o, e = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${e}${o}`;
}
function M(o) {
  var i;
  const e = (i = o.external_ids) == null ? void 0 : i.find((t) => t.namespace === "tmdb");
  return { ...o, external_id: e == null ? void 0 : e.value };
}
function ht(o) {
  const e = new Date(o), i = e.getTimezoneOffset() * 6e4;
  return new Date(e.getTime() - i).toISOString().slice(0, 16);
}
class oe extends A {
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
    var t;
    if (!this.media) return d;
    const e = F(this.media.poster_path), i = (t = this.media.release_date) == null ? void 0 : t.slice(0, 4);
    return n`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster">
        <ha-icon icon="mdi:movie-open-outline"></ha-icon>
        ${e ? n`<img src=${e} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${(a) => a.currentTarget.hidden = !0}>` : d}
        ${this.status ? n`<span class="status">${this.status}</span>` : d}
      </div>
      <h3>${this.media.title}</h3>
      <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${i ? ` · ${i}` : ""}</p>
      ${!this.compact && this.media.overview ? n`<p class="overview">${this.media.overview}</p>` : d}
    </button>`;
  }
}
f(oe, "properties", {
  media: { attribute: !1 },
  status: { type: String },
  compact: { type: Boolean }
}), f(oe, "styles", W`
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
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", oe);
const Wt = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class ne extends A {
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
    const i = e.currentTarget;
    this.emit({ action: "rating", value: Number(new FormData(i).get("rating")) });
  }
  async recordViewing(e) {
    var l, c, h;
    e.preventDefault();
    const i = e.currentTarget, t = new FormData(i), a = String(t.get("watched_at")), s = String(t.get("season") ?? ""), r = String(t.get("episode") ?? "");
    if (((l = this.media) == null ? void 0 : l.media_type) === "tv" && s === "" != (r === "")) {
      const v = i.querySelectorAll("[name=season], [name=episode]");
      v.forEach((u) => u.setCustomValidity("Enter both season and episode, or leave both blank.")), (c = v[0]) == null || c.reportValidity(), v.forEach((u) => u.setCustomValidity(""));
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
    const i = new FormData(e.currentTarget);
    this.emit({
      action: "progress",
      season: Number(i.get("season")),
      episode: Number(i.get("episode"))
    });
  }
  render() {
    var _, ve, ye, me, be, ge, fe, $e, we, xe, _e, Se, ke, Ae, Ee, Ce, Me, Te, Ie, Re, qe, De, Pe, je, He, Le, Ne, ze;
    if (!this.media) return d;
    const e = (_ = this.metadata) == null ? void 0 : _.summary, i = (e == null ? void 0 : e.title) ?? this.media.title, t = e == null ? void 0 : e.overview, a = F((e == null ? void 0 : e.poster_path) ?? this.media.poster_path), s = F((e == null ? void 0 : e.backdrop_path) ?? this.media.backdrop_path, "w500"), r = (ve = this.local) == null ? void 0 : ve.media.id, l = (e == null ? void 0 : e.release_date) ?? this.media.release_date, c = (e == null ? void 0 : e.reference.external_id.value) ?? this.media.external_id, h = c && /^\d{1,12}$/.test(c) ? `https://www.themoviedb.org/${this.media.media_type}/${c}` : void 0, v = this.media.media_type === "movie" ? !!((ye = this.local) != null && ye.viewings.length) : !!((me = this.local) != null && me.viewings.some(
      (p) => p.season === null && p.episode === null
    )), u = (be = this.local) == null ? void 0 : be.progress, m = (ge = this.availability) == null ? void 0 : ge.providers.some(
      (p) => p.categories.includes("subscription")
    ), b = (fe = this.availability) == null ? void 0 : fe.providers.some(
      (p) => p.categories.includes("free") || p.categories.includes("free_with_ads")
    ), w = ($e = this.availability) == null ? void 0 : $e.providers.some(
      (p) => p.categories.includes("rent") || p.categories.includes("buy")
    ), y = (we = this.availability) == null ? void 0 : we.providers.some(
      (p) => p.included_in_subscription
    ), g = this.availability ? re(this.availability) : !1, $ = ((xe = this.jellyseerr) == null ? void 0 : xe.local_request_status) ?? ((_e = this.jellyseerr) == null ? void 0 : _e.request_status) ?? null, q = ["pending", "approved", "available", "unknown"].includes(
      $ ?? ""
    ), E = {
      pending: "Pending approval",
      approved: "Approved, not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    };
    return n`
      ${s ? n`<img class="backdrop" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer">` : d}
      <div class="hero">
        ${a ? n`<img class="poster" src=${a} alt="Poster for ${i}" loading="lazy" referrerpolicy="no-referrer">` : n`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${l ? ` · ${l.slice(0, 4)}` : ""}${v ? " · Watched" : ""}</div>
          <h1>${i}</h1>
          <p>${t || "No overview is available for this title."}</p>
          ${(Se = this.metadata) != null && Se.genres.length ? n`<div class="genres">${this.metadata.genres.map((p) => n`<span class="chip">${p.name}</span>`)}</div>` : d}
          <div class="metadata-line">
            ${this.media.media_type === "tv" && u ? n`<span>Currently watching · Season ${u.season}, episode ${u.episode}</span>` : this.media.media_type === "tv" && !v ? n`<span>${(ke = this.local) != null && ke.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>` : d}
            ${this.media.media_type === "tv" && ((Ae = this.local) != null && Ae.viewings.length) ? n`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : d}
            ${h ? n`<a href=${h} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : d}
          </div>
        </div>
      </div>
      <div class="sections">
        <section class="jellyseerr" aria-label="Jellyseerr request status">
          <h2>Media server requests</h2>
          ${this.jellyseerrState === "loading" ? n`<p role="status">Checking Jellyseerr…</p>` : d}
          ${this.jellyseerrState === "unconfigured" ? n`<p class="muted">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : d}
          ${this.jellyseerrState === "error" ? n`<p class="muted" role="alert">${this.jellyseerrError ?? "Jellyseerr is unavailable. Local CineTrack tracking is unaffected."}</p>` : d}
          ${this.jellyseerrState === "ready" && ((Ee = this.jellyseerr) != null && Ee.configured) ? n`
              <p class="muted">
                Library status: ${this.jellyseerr.library_status === "available" ? "Available" : this.jellyseerr.library_status === "partially_available" ? "Partially available" : this.jellyseerr.library_status === "processing" ? "Being added" : this.jellyseerr.library_status === "pending" ? "Pending in the media server" : this.jellyseerr.library_status === "removed" ? "Previously removed" : "Not in the library"}
              </p>
              ${$ ? n`<p class="muted">Request status: ${E[$] ?? "Unknown"}</p>` : d}
              ${$ === "unknown" ? n`<p class="muted" role="status">CineTrack will reconcile this uncertain request before another submission.</p>` : d}
              ${this.jellyseerr.local_request_id ? n`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
      action: "request-refresh",
      requestId: this.jellyseerr.local_request_id
    })}>Refresh request status</button>` : d}
              ${!this.jellyseerr.already_in_library && !q ? n`<button class="action primary" ?disabled=${this.busy || !c}
                    @click=${() => this.emit({ action: "request" })}>
                    Request ${this.media.media_type === "movie" ? "movie" : "TV show"}
                  </button>` : d}
            ` : d}
        </section>
        <section class="availability" aria-label="Streaming availability">
          <h2>Where to watch</h2>
          <p class="muted availability-status">Region: ${((Ce = this.availability) == null ? void 0 : Ce.region) ?? "your configured region"}</p>
          ${this.availabilityState === "loading" ? n`<p role="status">Checking provider availability…</p>` : d}
          ${this.availabilityState === "error" ? n`<p class="muted" role="alert">${this.availabilityError ?? "Availability could not be checked. Try again."}</p>` : d}
          ${this.availabilityState === "idle" && !c ? n`<p class="muted">This title has no TMDB reference, so availability has not been checked.</p>` : d}
          ${this.availabilityState === "ready" && g ? n`<p class="muted availability-status" role="status">Last checked ${new Date(this.availability.fetched_at).toLocaleString()}. This availability data may be out of date.</p>` : d}
          ${this.availabilityState === "ready" && ((Me = this.availability) != null && Me.providers.length) ? n`
              <p class="muted availability-status">
                ${g ? "Provider listings are shown from the last check and need refreshing." : y ? "Available through a configured subscription." : m ? "Subscription services are available, but none match your subscriptions." : b ? "Free options are available." : w ? "Only rental or purchase options are listed." : "Provider information is available."}
              </p>
              <div class="availability-list">
                ${this.availability.providers.map(
      (p) => this.renderProvider(p, g)
    )}
              </div>
              ${this.availability.link ? n`<a href=${this.availability.link} target="_blank" rel="noopener noreferrer">View options on TMDB ↗</a>` : d}
            ` : this.availabilityState === "ready" ? n`<p class="muted">${g ? "No providers were listed at the last check; refresh to confirm." : `No known availability in ${(Te = this.availability) == null ? void 0 : Te.region}.`}</p>` : d}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !c}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${this.availabilityState === "ready" ? "Refresh availability" : "Check availability"}
          </button>
          <p class="muted small">Streaming availability data provided by <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. Regional listings can be incomplete or change over time.</p>
        </section>
        <section>
          <h2>Your tracking</h2>
          ${r ? d : n`<p class="muted">Add this title to your CineTrack library to start tracking it.</p>`}
          <div class="actions">
            <button class="action ${(Ie = this.local) != null && Ie.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var p;
      return this.emit({ action: "collection", kind: "library", present: !((p = this.local) != null && p.in_library) });
    }}>
              ${(Re = this.local) != null && Re.in_library ? "Remove from library" : "Add to library"}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var p;
      return this.emit({ action: "collection", kind: "watchlist", present: !((p = this.local) != null && p.in_watchlist) });
    }}>
              ${(qe = this.local) != null && qe.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          ${r ? n`
            <p class="muted">${(De = this.local) != null && De.in_library ? "In your library" : "Not in your library"} · ${(Pe = this.local) != null && Pe.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${(je = this.local) != null && je.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (p, V) => V + 1).map((p) => {
      var V, Oe;
      return n`<option value=${p} ?selected=${p === (((Oe = (V = this.local) == null ? void 0 : V.rating) == null ? void 0 : Oe.value) ?? 10)}>${p / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${(He = this.local) != null && He.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${(Le = this.local) != null && Le.rating ? n`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : d}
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
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${ht((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? n`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : d}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${(Ne = this.local) != null && Ne.viewings.length ? n`<div class="history">${this.local.viewings.map((p) => n`<div class="viewing"><span class="small">${new Date(p.watched_at).toLocaleString()}${p.season !== null ? ` · S${p.season} E${p.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: p.id })}>Remove</button></div>`)}</div>` : n`<p class="muted">No viewings recorded.</p>`}
          </section>` : d}
      </div>
      ${this.metadata ? n`<section><h2>Cast & crew</h2><p>${this.metadata.cast.slice(0, 8).map((p) => p.role ? `${p.name} as ${p.role}` : p.name).join(" · ") || "No cast information available."}</p><p class="muted small">${this.metadata.crew.slice(0, 4).map((p) => p.role ? `${p.name} · ${p.role}` : p.name).join(" · ")}</p></section>` : d}
      ${(ze = this.metadata) != null && ze.recommendations.length ? n`<section><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((p) => n`<cinetrack-media-tile .media=${{ ...p, external_id: p.reference.external_id.value }} compact></cinetrack-media-tile>`)}</div></section>` : d}
      ${this.metadata ? n`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Wt} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : d}
    `;
  }
  renderProvider(e, i) {
    const a = [
      ["subscription", "Subscription"],
      ["free", "Free"],
      ["free_with_ads", "Free with ads"],
      ["rent", "Rent"],
      ["buy", "Buy"]
    ].filter(([r]) => e.categories.includes(r)), s = F(e.logo_path, "w92");
    return n`<div class="availability-provider">
      ${s ? n`<img class="provider-logo" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer">` : d}
      <div>
        <strong>${e.name}</strong>
        ${e.included_in_subscription ? n`<div class="small subscription-match">${i ? "Matched to your subscription when checked" : "Included in your subscription"}</div>` : e.categories.includes("subscription") ? n`<div class="small muted">Not in your configured subscriptions</div>` : d}
        <div class="provider-categories">${a.map(([, r]) => n`<span class="category">${r}</span>`)}</div>
      </div>
    </div>`;
  }
}
f(ne, "properties", {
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
}), f(ne, "styles", W`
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
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", ne);
class le extends A {
  constructor() {
    super(), this.busy = !1, this.editing = !1;
  }
  emit(e, i = {}) {
    this.dispatchEvent(new CustomEvent(e, { detail: i, bubbles: !0, composed: !0 }));
  }
  save(e) {
    e.preventDefault();
    const i = new FormData(e.currentTarget).get("watched_at");
    typeof i != "string" || !i || (this.emit("edit-viewing", {
      viewingId: this.item.viewing.id,
      watchedAt: new Date(i).toISOString()
    }), this.editing = !1);
  }
  render() {
    if (!this.item) return d;
    const { viewing: e, media: i, rating: t } = this.item;
    return n`<article>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: M(i) })}>${i.title}</button>
        <div class="meta">${i.media_type === "movie" ? "Movie" : "TV show"} · ${new Date(e.watched_at).toLocaleString()}${e.season !== null ? ` · Season ${e.season}, episode ${e.episode}` : ""}${t ? ` · ${t.value / 2} / 5 stars` : ""}</div>
      </div>
      <div class="actions">
        <button class="action" ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}>Edit</button>
        <button class="action" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: e.id })}>Remove</button>
      </div>
      ${this.editing ? n`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${ht(e.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>Cancel</button>
      </form>` : d}
    </article>`;
  }
}
f(le, "properties", {
  item: { attribute: !1 },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), f(le, "styles", W`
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
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", le);
const te = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" }
], Bt = {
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
}, ie = "This product uses the TMDB API but is not endorsed or certified by TMDB.", ae = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class ce extends A {
  constructor() {
    super();
    f(this, "requestId", 0);
    f(this, "detailRequestId", 0);
    f(this, "availabilityRequestId", 0);
    f(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    f(this, "connection");
    f(this, "connected");
    f(this, "entryId");
    f(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle", this.requests = [], this.jellyseerrQuery = "", this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle", this.jellyseerrSearchError = "", this.selectedJellyseerrState = "idle";
  }
  updated() {
    var s, r, l, c;
    const i = (s = this.hass) == null ? void 0 : s.connection, t = (r = this.hass) == null ? void 0 : r.connected, a = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    (i !== this.connection || t !== this.connected || a !== this.entryId) && (this.connection = i, this.connected = t, this.entryId = a, this.loadWorkspace());
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.requestId++, this.detailRequestId++;
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace();
  }
  async loadWorkspace() {
    var s, r, l;
    const i = ++this.requestId, t = this.hass, a = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
    if (this.overview = void 0, this.profileId = void 0, !t || !a) {
      this.state = t && !a ? "error" : "loading";
      return;
    }
    if (!t.connected) {
      this.state = "offline";
      return;
    }
    this.state = "loading";
    try {
      const c = await Dt(t, a), h = c.profile.id, [v, u, m, b, w, y] = await Promise.all([
        Xe(t, a, h, "library"),
        Xe(t, a, h, "watchlist"),
        Nt(t, a, h),
        et(t, a, h, "library"),
        et(t, a, h, "watchlist"),
        Pt(t, a, h)
      ]);
      if (i !== this.requestId || !this.isConnected) return;
      this.overview = c, this.profileId = h, this.library = v, this.watchlist = u, this.history = m, this.recentLibrary = b, this.recentWatchlist = w, this.requests = y, this.state = "ready", this.section === "overview" && this.loadSuggestions(t, a, m), this.section === "availability" && this.loadAvailabilityItems(t, a, h);
    } catch {
      if (i !== this.requestId || !this.isConnected) return;
      this.state = (l = this.hass) != null && l.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(i, t, a) {
    var l;
    const s = (l = a == null ? void 0 : a[0]) == null ? void 0 : l.media, r = s == null ? void 0 : s.external_ids.find((c) => c.namespace === "tmdb");
    if (!s || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const c = await it(i, t, s.media_type, r.value);
      this.section === "overview" && this.isConnected && (this.suggestions = c.recommendations);
    } catch {
      this.suggestions = [];
    }
  }
  navigate(i) {
    var t, a, s, r;
    if (!(i === this.section && !this.selected)) {
      if (this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.section = i, this.state === "ready" && i === "overview") {
        const l = this.hass, c = (a = (t = this.panel) == null ? void 0 : t.config) == null ? void 0 : a.config_entry_id;
        l && c && this.loadSuggestions(l, c, this.history);
      }
      if (this.state === "ready" && i === "availability") {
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
  async openMedia(i) {
    var c, h, v;
    this.selected = i, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.selectedJellyseerr = void 0, this.selectedJellyseerrError = void 0, this.selectedJellyseerrState = "idle", this.notice = "", this.detailState = "loading";
    const t = ++this.detailRequestId, a = this.hass, s = (h = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : h.config_entry_id, r = this.profileId;
    if (!a || !s || !r || !a.connected) {
      this.detailState = "error";
      return;
    }
    const l = ((v = i.external_ids) == null ? void 0 : v.find((u) => u.namespace === "tmdb")) ?? (i.external_id ? { namespace: "tmdb", value: i.external_id } : void 0);
    try {
      let u = i.id;
      if (!u && l) {
        const _ = await tt(a, s, r, i.media_type, l);
        _.media && (u = _.media.id);
      }
      const m = u ? zt(a, s, r, u) : Promise.resolve(void 0), b = l ? it(a, s, i.media_type, l.value).catch(() => {
      }) : Promise.resolve(void 0), w = l ? ee(a, s, i.media_type, l.value).then((_) => ({ availability: _ })).catch(() => ({ error: "Availability could not be checked. Try refreshing." })) : Promise.resolve({}), y = l ? Ht(
        a,
        s,
        r,
        i.media_type,
        l.value
      ).then((_) => ({ status: _ })).catch(() => ({ error: "Jellyseerr is unavailable. Local CineTrack tracking is unaffected." })) : Promise.resolve({}), [g, $, q, E] = await Promise.all([
        m,
        b,
        w,
        y
      ]);
      if (t !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = g, this.metadataDetails = $, q.availability ? (this.selectedAvailability = q.availability, this.selectedAvailabilityState = "ready") : q.error && (this.selectedAvailabilityError = q.error, this.selectedAvailabilityState = "error"), E.status ? (this.selectedJellyseerr = E.status, this.selectedJellyseerrState = E.status.configured ? "ready" : "unconfigured") : E.error && (this.selectedJellyseerrError = E.error, this.selectedJellyseerrState = "error"), this.detailState = "ready", l && !$ && (this.notice = "TMDB details are unavailable. Your local tracking data is still available.");
    } catch {
      if (t !== this.detailRequestId || !this.isConnected) return;
      this.detailState = "error";
    }
  }
  async search(i, t = 1) {
    var l, c;
    i == null || i.preventDefault();
    const a = this.discoverQuery.trim(), s = this.hass, r = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    if (!a || !s || !r) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.searchError = "", this.searchPage = t;
    try {
      this.searchResults = await Ot(
        s,
        r,
        this.discoverType,
        a,
        t
      ), this.searchState = "ready";
    } catch {
      this.searchError = "TMDB search failed. Check your connection and try again.", this.searchState = "error";
    }
  }
  async searchJellyseerrCatalog(i) {
    var r, l;
    i == null || i.preventDefault();
    const t = this.jellyseerrQuery.trim(), a = this.hass, s = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (!t || !a || !s) {
      this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle";
      return;
    }
    this.jellyseerrSearchState = "loading", this.jellyseerrSearchError = "";
    try {
      const c = await jt(a, s, t);
      this.jellyseerrSearchResults = c.items, this.jellyseerrSearchState = c.configured ? "ready" : "unconfigured";
    } catch {
      this.jellyseerrSearchError = "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.", this.jellyseerrSearchState = "error";
    }
  }
  async refreshRequestStatus(i) {
    var s, r;
    const t = this.hass, a = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
    if (!(!t || !a || !this.profileId || this.busy)) {
      this.busy = !0;
      try {
        await at(t, a, this.profileId, i), this.notice = "Jellyseerr request status refreshed.", await this.loadWorkspace();
      } catch {
        this.notice = "Could not confirm the request status. Check Jellyseerr before retrying.";
      } finally {
        this.busy = !1;
      }
    }
  }
  onSelectMedia(i) {
    const t = i.detail;
    t != null && t.media && this.openMedia(t.media);
  }
  async handleTrackingAction(i) {
    var l, c, h, v, u, m, b, w;
    const t = i.detail;
    if (!t || !this.selected || this.busy) return;
    if (t.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (t.action === "request-refresh") {
      const y = t.requestId, g = this.hass, $ = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
      if (typeof y != "string" || !g || !$ || !this.profileId) return;
      this.busy = !0;
      try {
        await at(g, $, this.profileId, y), this.notice = "Jellyseerr request status refreshed.", await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = "Could not confirm the request status. Do not retry until Jellyseerr has been checked.";
      } finally {
        this.busy = !1;
      }
      return;
    }
    if (t.action === "collection" && t.present === !1 && !window.confirm(
      `Remove ${this.selected.title} from your ${t.kind}? Viewing history and ratings will remain.`
    ) || t.action === "remove-viewing" && !window.confirm("Remove this viewing session? This cannot be undone.") || t.action === "rating" && t.value === 0 && !window.confirm("Remove your personal rating?")) return;
    const a = this.hass, s = (v = (h = this.panel) == null ? void 0 : h.config) == null ? void 0 : v.config_entry_id, r = this.profileId;
    if (!(!a || !s || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (t.action === "collection") {
          const y = t.kind, g = await this.ensureLocalMedia(a, s, r);
          t.present === !0 ? await x(
            a,
            `${y}/add`,
            s,
            r,
            g.revision,
            { media_id: g.mediaId }
          ) : await x(
            a,
            "collection/remove",
            s,
            r,
            this.overview.revision,
            { media_id: g.mediaId, kind: y }
          );
        } else if (t.action === "request") {
          const y = await this.ensureLocalMedia(a, s, r), $ = ((u = (await Ut(
            a,
            s,
            r,
            y.revision,
            y.mediaId
          )).value) == null ? void 0 : u.status) ?? "unknown";
          this.notice = $ === "unknown" ? "The request outcome is unknown. Refresh its status before trying again." : `Jellyseerr request status: ${$}.`;
        } else if (t.action === "rating") {
          const y = this.localDetails;
          if (!y) throw new Error("Missing local media");
          const g = y.media.id;
          if (t.value === 0)
            await x(
              a,
              "rating/remove",
              s,
              r,
              this.overview.revision,
              { media_id: g }
            );
          else {
            const $ = y.rating ? "rating/update" : "rating/set";
            await x(
              a,
              $,
              s,
              r,
              this.overview.revision,
              { media_id: g, value: t.value }
            );
          }
        } else if (t.action === "record-viewing") {
          const y = await this.ensureLocalMedia(a, s, r);
          await x(
            a,
            "viewing/record",
            s,
            r,
            y.revision,
            {
              media_id: y.mediaId,
              watched_at: t.watchedAt,
              ...t.season !== void 0 ? { season: t.season, episode: t.episode } : {}
            }
          );
        } else if (t.action === "progress") {
          const y = (m = this.localDetails) == null ? void 0 : m.media.id;
          if (!y) throw new Error("Missing local media");
          await x(
            a,
            "progress/set",
            s,
            r,
            this.overview.revision,
            { media_id: y, season: t.season, episode: t.episode }
          );
        } else if (t.action === "edit-viewing") {
          if (!((b = this.localDetails) == null ? void 0 : b.media.id)) throw new Error("Missing local media");
          await x(
            a,
            "viewing/update",
            s,
            r,
            this.overview.revision,
            { viewing_id: t.viewingId, watched_at: t.watchedAt }
          );
        } else if (t.action === "remove-viewing") {
          if (!((w = this.localDetails) == null ? void 0 : w.media.id)) throw new Error("Missing local media");
          await x(
            a,
            "viewing/remove",
            s,
            r,
            this.overview.revision,
            { viewing_id: t.viewingId }
          );
        }
        this.notice = "Your changes have been saved.", await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = t.action === "request" ? "Could not confirm the Jellyseerr request. Refresh request status before retrying." : "Could not save your change. Your data may have changed; refresh and try again.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async ensureLocalMedia(i, t, a) {
    var c;
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    const s = ((c = this.selected.external_ids) == null ? void 0 : c.find((h) => h.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0);
    if (!s) throw new Error("A provider reference is required for this title");
    const r = await tt(
      i,
      t,
      a,
      this.selected.media_type,
      s
    );
    if (r.media) return { mediaId: r.media.id, revision: r.revision };
    const l = await x(
      i,
      "media/create",
      t,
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
    const i = ((r = this.selected.external_ids) == null ? void 0 : r.find((h) => h.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), t = this.hass, a = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    if (!i || !t || !a || !t.connected) return;
    const s = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const h = await ee(
        t,
        a,
        this.selected.media_type,
        i.value,
        !0
      );
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = h, this.selectedAvailabilityState = "ready";
    } catch {
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = "Availability could not be refreshed. Try again later.", this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(i, t, a) {
    const s = ++this.availabilityRequestId;
    this.availabilityState = "loading", this.availabilityChecks = {};
    try {
      const r = await Lt(i, t, a);
      if (s !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityMedia = r, this.availabilityState = "ready";
    } catch {
      if (s !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityState = "error";
    }
  }
  async checkAvailability(i, t = !1) {
    var c, h;
    const a = i.external_ids.find((v) => v.namespace === "tmdb"), s = this.hass, r = (h = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : h.config_entry_id;
    if (!a || !s || !r || !s.connected) return;
    const l = (this.availabilityCheckIds.get(i.id) ?? 0) + 1;
    this.availabilityCheckIds.set(i.id, l), this.availabilityChecks = {
      ...this.availabilityChecks,
      [i.id]: { state: "loading" }
    };
    try {
      const v = await ee(
        s,
        r,
        i.media_type,
        a.value,
        t
      );
      if (this.availabilityCheckIds.get(i.id) !== l || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [i.id]: { state: "ready", availability: v }
      };
    } catch {
      if (this.availabilityCheckIds.get(i.id) !== l || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [i.id]: { state: "error" }
      };
    }
  }
  async onHistoryRemove(i) {
    var r, l;
    const t = i.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId || !window.confirm("Remove this viewing session? This cannot be undone.")) return;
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
          { viewing_id: t.viewingId }
        ), this.notice = "Viewing session removed.", await this.loadWorkspace();
      } catch {
        this.notice = "Could not remove the viewing. Refresh and try again.";
      } finally {
        this.historyBusy = !1;
      }
    }
  }
  async onHistoryEdit(i) {
    var r, l;
    const t = i.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId) return;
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
          { viewing_id: t.viewingId, watched_at: t.watchedAt }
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
    const i = this.collectionItems().filter((a) => {
      if (this.filterType !== "all" && a.media_type !== this.filterType || this.filterQuery && !a.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase())) return !1;
      const s = this.history.some((l) => l.media.id === a.id), r = a.media_type === "movie" ? s : this.history.some(
        (l) => l.media.id === a.id && l.viewing.season === null && l.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), t = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((a, s) => [a.media.id, s])
    );
    return i.sort((a, s) => this.sortOrder === "title" ? a.title.localeCompare(s.title) : this.sortOrder === "type" ? a.media_type.localeCompare(s.media_type) || a.title.localeCompare(s.title) : (t.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (t.get(s.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(i) {
    return this.section === "watchlist" ? "Watchlist" : i.media_type === "tv" ? this.history.some(
      (t) => t.media.id === i.id && t.viewing.season === null && t.viewing.episode === null
    ) ? "Watched" : this.history.some((t) => t.media.id === i.id) ? "Episode logged" : "Unstarted" : this.history.some((t) => t.media.id === i.id) ? "Watched" : "Unwatched";
  }
  cardFromSummary(i) {
    return { ...i, external_id: i.reference.external_id.value };
  }
  renderState(i, t, a, s = !1) {
    return n`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${i}></ha-icon></div>
      <div><h2>${t}</h2><p class="muted">${a}</p></div>
      ${s ? n`<button class="retry" @click=${this.refresh}>Try again</button>` : d}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return d;
    const i = this.overview.counts, t = [
      { label: "In your library", value: i.library, icon: "mdi:movie-open-outline" },
      { label: "On your watchlist", value: i.watchlist, icon: "mdi:bookmark-outline" },
      { label: "Titles watched", value: i.watched, icon: "mdi:check-circle-outline" },
      { label: "Viewing sessions", value: i.viewings, icon: "mdi:history" }
    ], a = this.history.slice(0, 5);
    return n`
      <div class="summary">${t.map((s) => n`<div class="stat"><ha-icon icon=${s.icon}></ha-icon><strong>${s.value}</strong><span>${s.label}</span></div>`)}</div>
      <div class="subhead"><h2>Recently watched</h2><button @click=${() => this.navigate("history")}>All history</button></div>
      ${a.length ? n`<div class="rail">${a.map((s) => n`<cinetrack-media-tile .media=${M(s.media)} status=${new Date(s.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your viewing history will show up here after your first viewing.</div>`}
      <div class="subhead"><h2>Watchlist highlights</h2><button @click=${() => this.navigate("watchlist")}>View watchlist</button></div>
      ${this.recentWatchlist.length ? n`<div class="rail">${this.recentWatchlist.slice(0, 5).map((s) => n`<cinetrack-media-tile .media=${M(s.media)} status="Watchlist" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your watchlist is empty. Search for a title in Discover to add one.</div>`}
      <div class="subhead"><h2>Recently added</h2><button @click=${() => this.navigate("library")}>Open library</button></div>
      ${this.recentLibrary.length ? n`<div class="rail">${this.recentLibrary.slice(0, 5).map((s) => n`<cinetrack-media-tile .media=${M(s.media)} status="Added" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your library is empty. Add a title from Discover to get started.</div>`}
      ${this.suggestions.length ? n`<div class="subhead"><h2>Suggested for you</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((s) => n`<cinetrack-media-tile .media=${this.cardFromSummary(s)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div><p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ae} alt="The Movie Database" loading="lazy"></a> · ${ie}</p>` : d}
    `;
  }
  renderCollection() {
    const i = this.filteredMedia();
    return n`
      <div class="toolbar">
        <label>Search this collection<input type="search" .value=${this.filterQuery} @input=${(t) => {
      this.filterQuery = t.target.value;
    }}></label>
        <label>Type<select .value=${this.filterType} @change=${(t) => {
      this.filterType = t.target.value;
    }}><option value="all">All titles</option><option value="movie">Movies</option><option value="tv">TV shows</option></select></label>
        ${this.section === "library" ? n`<label>Viewing status<select .value=${this.filterStatus} @change=${(t) => {
      this.filterStatus = t.target.value;
    }}><option value="all">All</option><option value="watched">Watched</option><option value="unwatched">Unwatched</option></select></label>` : d}
        <label>Sort<select .value=${this.sortOrder} @change=${(t) => {
      this.sortOrder = t.target.value;
    }}><option value="recent">Recently added</option><option value="title">Title</option><option value="type">Media type</option></select></label>
      </div>
      ${i.length ? n`<div class="media-grid">${i.map((t) => n`<cinetrack-media-tile .media=${M(t)} status=${this.statusFor(t)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">${this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover."}</div>`}
    `;
  }
  renderDiscover() {
    var i, t;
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
      ${this.searchState === "ready" && ((i = this.searchResults) != null && i.items.length) ? n`<div class="media-grid">${this.searchResults.items.map((a) => n`<cinetrack-media-tile .media=${this.cardFromSummary(a)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>Previous</button><span>Page ${this.searchResults.page} of ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>Next</button></div>` : d}
      ${this.searchState === "ready" && !((t = this.searchResults) != null && t.items.length) ? n`<div class="empty">No results found. Try another title.</div>` : d}
      ${this.searchState === "idle" ? n`<div class="empty">Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.</div>` : d}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ae} alt="The Movie Database" loading="lazy"></a> · ${ie} Poster images load from TMDB's image host and may disclose your IP address to it.</p>
    `;
  }
  renderHistory() {
    return this.history.length ? n`<div class="history-list">${this.history.map((i) => n`<cinetrack-viewing-row .item=${i} .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`)}</div>` : n`<div class="empty">No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.</div>`;
  }
  renderRequests() {
    const i = (t) => ({
      pending: "Pending approval",
      approved: "Approved · not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    })[t];
    return n`
      <section class="request-search">
        <h2>Search Jellyseerr</h2>
        <p class="muted">Search Jellyseerr's catalog and see whether a title is already in your media server library.</p>
        <form class="search-form" @submit=${(t) => this.searchJellyseerrCatalog(t)}>
          <label>Search movies and TV shows
            <input type="search" required maxlength="200" .value=${this.jellyseerrQuery}
              @input=${(t) => {
      this.jellyseerrQuery = t.target.value;
    }}>
          </label>
          <button type="submit" class="action" ?disabled=${this.jellyseerrSearchState === "loading"}>
            ${this.jellyseerrSearchState === "loading" ? "Searching…" : "Search Jellyseerr"}
          </button>
        </form>
        ${this.jellyseerrSearchState === "unconfigured" ? n`<p class="empty">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : d}
        ${this.jellyseerrSearchState === "error" ? n`<p class="empty error" role="alert">${this.jellyseerrSearchError}</p>` : d}
        ${this.jellyseerrSearchState === "ready" && this.jellyseerrSearchResults.length ? n`<div class="media-grid">${this.jellyseerrSearchResults.map((t) => {
      const a = t.library_status === "available" ? "Available in library" : t.library_status === "partially_available" ? "Partially available" : t.library_status === "processing" ? "Being added" : t.request_status ? `Request ${t.request_status}` : "Not in library";
      return n`<cinetrack-media-tile
              .media=${{
        media_type: t.media_type,
        title: t.title,
        overview: t.overview,
        release_date: t.release_date,
        poster_path: t.poster_path,
        external_id: t.external_id
      }}
              status=${a}
              @select-media=${this.onSelectMedia}
            ></cinetrack-media-tile>`;
    })}</div>` : this.jellyseerrSearchState === "ready" ? n`<p class="empty">No Jellyseerr results found.</p>` : d}
      </section>
      <div class="subhead"><h2>Your requests</h2></div>
      ${this.requests.length ? n`<div class="availability-list">${this.requests.map((t) => n`
          <article class="availability-card">
            <div>
              <button class="availability-title" @click=${() => this.openMedia(M(t.media))}>
                ${t.media.title}
              </button>
              <p>${t.request.request_type === "movie" ? "Movie" : "TV show"} · ${i(t.request.status)}</p>
              <p>Created ${new Date(t.request.created_at).toLocaleString()}</p>
            </div>
            <button class="action" ?disabled=${this.busy}
              @click=${() => this.refreshRequestStatus(t.request.id)}>Refresh status</button>
          </article>
        `)}</div>` : n`<p class="empty">No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.</p>`}
    `;
  }
  availabilitySummary(i, t) {
    if (!i.external_ids.some((s) => s.namespace === "tmdb")) return "No TMDB reference";
    if (!t) return "Availability not yet checked";
    if (t.state === "loading") return "Checking availability…";
    if (t.state === "error") return "Could not check availability";
    if (re(t.availability))
      return `Last checked ${new Date(t.availability.fetched_at).toLocaleString()}; refresh to confirm`;
    const a = t.availability.providers;
    return a.length ? a.some((s) => s.included_in_subscription) ? `Available through your subscription in ${t.availability.region}` : a.some((s) => s.categories.includes("subscription")) ? `Other subscription services in ${t.availability.region}` : a.some(
      (s) => s.categories.includes("free") || s.categories.includes("free_with_ads")
    ) ? `Free options in ${t.availability.region}` : `Rental or purchase options in ${t.availability.region}` : `No known availability in ${t.availability.region}`;
  }
  availabilityMatchesFilter(i) {
    if (this.availabilityQuery && !i.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const t = this.availabilityChecks[i.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "not-checked") return t === void 0;
    if (!t || t.state !== "ready" || re(t.availability)) return !1;
    const a = t.availability.providers;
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
    const i = this.availabilityMedia.filter((a) => this.availabilityMatchesFilter(a)), t = [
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
          ${t.map(([a, s]) => n`<option value=${a} ?selected=${a === this.availabilityFilter}>${s}</option>`)}
        </select></label>
      </div>
      ${i.length ? n`<div class="availability-list">
        ${i.map((a) => {
      const s = this.availabilityChecks[a.id], r = a.external_ids.some((h) => h.namespace === "tmdb"), l = (s == null ? void 0 : s.state) === "ready", c = (s == null ? void 0 : s.state) === "ready" || (s == null ? void 0 : s.state) === "error";
      return n`<article class="availability-card">
            <div>
              <button class="availability-title" @click=${() => this.openMedia(M(a))}>${a.title}</button>
              <p>${a.media_type === "movie" ? "Movie" : "TV show"} · ${this.availabilitySummary(a, s)}</p>
              ${(s == null ? void 0 : s.state) === "ready" && s.availability.providers.length ? n`<div class="provider-list">${s.availability.providers.map((h) => n`
                    <p><strong>${h.name}</strong> · ${h.categories.map((v) => ({
        subscription: "Subscription",
        free: "Free",
        free_with_ads: "Free with ads",
        rent: "Rent",
        buy: "Buy"
      })[v]).join(", ")}${h.included_in_subscription ? " · Included in your subscription" : ""}</p>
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
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ae} alt="The Movie Database" loading="lazy"></a>
        · ${ie} Streaming availability data provided by
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        Availability varies by region and may be incomplete. Provider logos
        load from TMDB's image host and may disclose your IP address.
      </p>
    `;
  }
  renderDetails() {
    var i;
    return this.detailState === "loading" ? this.renderState("mdi:loading", "Loading title", "Getting metadata and personal tracking details.") : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", "Title unavailable", "Could not load this title. Try again.", !0) : n`
      ${this.notice ? n`<p class="notice" role="status">${this.notice}</p>` : d}
      <button class="action" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← Back to ${(i = te.find((t) => t.id === this.section)) == null ? void 0 : i.label}</button>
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
    const i = Bt[this.section];
    return i ? this.renderState(i.icon, i.title, i.text) : d;
  }
  render() {
    const i = this.selected ? { label: this.selected.title } : te.find((t) => t.id === this.section);
    return n`
      <header>
        ${this.narrow ? n`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : d}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">Your cinema</div>
          <div class="nav-items">${te.map((t) => n`<button type="button" class="nav-button" aria-current=${t.id === this.section ? "page" : d} @click=${() => this.navigate(t.id)}><ha-icon icon=${t.icon}></ha-icon><span>${t.label}</span></button>`)}</div>
        </nav>
        <main @select-media=${this.onSelectMedia} @open-media=${this.onSelectMedia}>
          <div class="heading"><div><div class="eyebrow">CineTrack / ${i.label}</div><h1>${i.label}</h1><p class="subtitle">${this.selected ? "Metadata and personal tracking, kept distinct." : this.section === "overview" ? "A little space for everything you watch." : "Your movies and shows, in one place."}</p></div>${this.state === "ready" && !this.selected ? n`<button class="refresh" @click=${this.refresh}>Refresh</button>` : d}</div>
          ${this.notice && !this.selected ? n`<p class="notice" role="status">${this.notice}</p>` : d}
          ${this.renderContent()}
        </main>
      </div>`;
  }
}
f(ce, "properties", {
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
}), f(ce, "styles", [
  qt,
  W`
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
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", ce);
export {
  ce as CineTrackPanel
};
