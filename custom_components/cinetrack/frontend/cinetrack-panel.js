var Ct = Object.defineProperty;
var qt = (n, i, t) => i in n ? Ct(n, i, { enumerable: !0, configurable: !0, writable: !0, value: t }) : n[i] = t;
var f = (n, i, t) => qt(n, typeof i != "symbol" ? i + "" : i, t);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const X = globalThis, ke = X.ShadowRoot && (X.ShadyCSS === void 0 || X.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, _e = Symbol(), at = /* @__PURE__ */ new WeakMap();
let ft = class {
  constructor(i, t, e) {
    if (this._$cssResult$ = !0, e !== _e) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = i, this.t = t;
  }
  get styleSheet() {
    let i = this.o;
    const t = this.t;
    if (ke && i === void 0) {
      const e = t !== void 0 && t.length === 1;
      e && (i = at.get(t)), i === void 0 && ((this.o = i = new CSSStyleSheet()).replaceSync(this.cssText), e && at.set(t, i));
    }
    return i;
  }
  toString() {
    return this.cssText;
  }
};
const Tt = (n) => new ft(typeof n == "string" ? n : n + "", void 0, _e), T = (n, ...i) => {
  const t = n.length === 1 ? n[0] : i.reduce((e, a, s) => e + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + n[s + 1], n[0]);
  return new ft(t, n, _e);
}, It = (n, i) => {
  if (ke) n.adoptedStyleSheets = i.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of i) {
    const e = document.createElement("style"), a = X.litNonce;
    a !== void 0 && e.setAttribute("nonce", a), e.textContent = t.cssText, n.appendChild(e);
  }
}, st = ke ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((i) => {
  let t = "";
  for (const e of i.cssRules) t += e.cssText;
  return Tt(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Mt, defineProperty: Rt, getOwnPropertyDescriptor: Et, getOwnPropertyNames: Dt, getOwnPropertySymbols: Lt, getPrototypeOf: Pt } = Object, R = globalThis, rt = R.trustedTypes, jt = rt ? rt.emptyScript : "", re = R.reactiveElementPolyfillSupport, N = (n, i) => n, me = { toAttribute(n, i) {
  switch (i) {
    case Boolean:
      n = n ? jt : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, i) {
  let t = n;
  switch (i) {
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
} }, wt = (n, i) => !Mt(n, i), ot = { attribute: !0, type: String, converter: me, reflect: !1, useDefault: !1, hasChanged: wt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), R.litPropertyMetadata ?? (R.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let H = class extends HTMLElement {
  static addInitializer(i) {
    this._$Ei(), (this.l ?? (this.l = [])).push(i);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(i, t = ot) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(i) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(i, t), !t.noAccessor) {
      const e = Symbol(), a = this.getPropertyDescriptor(i, e, t);
      a !== void 0 && Rt(this.prototype, i, a);
    }
  }
  static getPropertyDescriptor(i, t, e) {
    const { get: a, set: s } = Et(this.prototype, i) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: a, set(r) {
      const o = a == null ? void 0 : a.call(this);
      s == null || s.call(this, r), this.requestUpdate(i, o, e);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(i) {
    return this.elementProperties.get(i) ?? ot;
  }
  static _$Ei() {
    if (this.hasOwnProperty(N("elementProperties"))) return;
    const i = Pt(this);
    i.finalize(), i.l !== void 0 && (this.l = [...i.l]), this.elementProperties = new Map(i.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(N("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(N("properties"))) {
      const t = this.properties, e = [...Dt(t), ...Lt(t)];
      for (const a of e) this.createProperty(a, t[a]);
    }
    const i = this[Symbol.metadata];
    if (i !== null) {
      const t = litPropertyMetadata.get(i);
      if (t !== void 0) for (const [e, a] of t) this.elementProperties.set(e, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, e] of this.elementProperties) {
      const a = this._$Eu(t, e);
      a !== void 0 && this._$Eh.set(a, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(i) {
    const t = [];
    if (Array.isArray(i)) {
      const e = new Set(i.flat(1 / 0).reverse());
      for (const a of e) t.unshift(st(a));
    } else i !== void 0 && t.push(st(i));
    return t;
  }
  static _$Eu(i, t) {
    const e = t.attribute;
    return e === !1 ? void 0 : typeof e == "string" ? e : typeof i == "string" ? i.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var i;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (i = this.constructor.l) == null || i.forEach((t) => t(this));
  }
  addController(i) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(i), this.renderRoot !== void 0 && this.isConnected && ((t = i.hostConnected) == null || t.call(i));
  }
  removeController(i) {
    var t;
    (t = this._$EO) == null || t.delete(i);
  }
  _$E_() {
    const i = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const e of t.keys()) this.hasOwnProperty(e) && (i.set(e, this[e]), delete this[e]);
    i.size > 0 && (this._$Ep = i);
  }
  createRenderRoot() {
    const i = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return It(i, this.constructor.elementStyles), i;
  }
  connectedCallback() {
    var i;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (i = this._$EO) == null || i.forEach((t) => {
      var e;
      return (e = t.hostConnected) == null ? void 0 : e.call(t);
    });
  }
  enableUpdating(i) {
  }
  disconnectedCallback() {
    var i;
    (i = this._$EO) == null || i.forEach((t) => {
      var e;
      return (e = t.hostDisconnected) == null ? void 0 : e.call(t);
    });
  }
  attributeChangedCallback(i, t, e) {
    this._$AK(i, e);
  }
  _$ET(i, t) {
    var s;
    const e = this.constructor.elementProperties.get(i), a = this.constructor._$Eu(i, e);
    if (a !== void 0 && e.reflect === !0) {
      const r = (((s = e.converter) == null ? void 0 : s.toAttribute) !== void 0 ? e.converter : me).toAttribute(t, e.type);
      this._$Em = i, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(i, t) {
    var s, r;
    const e = this.constructor, a = e._$Eh.get(i);
    if (a !== void 0 && this._$Em !== a) {
      const o = e.getPropertyOptions(a), d = typeof o.converter == "function" ? { fromAttribute: o.converter } : ((s = o.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? o.converter : me;
      this._$Em = a;
      const u = d.fromAttribute(t, o.type);
      this[a] = u ?? ((r = this._$Ej) == null ? void 0 : r.get(a)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(i, t, e, a = !1, s) {
    var r;
    if (i !== void 0) {
      const o = this.constructor;
      if (a === !1 && (s = this[i]), e ?? (e = o.getPropertyOptions(i)), !((e.hasChanged ?? wt)(s, t) || e.useDefault && e.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(i)) && !this.hasAttribute(o._$Eu(i, e)))) return;
      this.C(i, t, e);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(i, t, { useDefault: e, reflect: a, wrapped: s }, r) {
    e && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(i) && (this._$Ej.set(i, r ?? t ?? this[i]), s !== !0 || r !== void 0) || (this._$AL.has(i) || (this.hasUpdated || e || (t = void 0), this._$AL.set(i, t)), a === !0 && this._$Em !== i && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(i));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const i = this.scheduleUpdate();
    return i != null && await i, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var e;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [s, r] of this._$Ep) this[s] = r;
        this._$Ep = void 0;
      }
      const a = this.constructor.elementProperties;
      if (a.size > 0) for (const [s, r] of a) {
        const { wrapped: o } = r, d = this[s];
        o !== !0 || this._$AL.has(s) || d === void 0 || this.C(s, void 0, r, d);
      }
    }
    let i = !1;
    const t = this._$AL;
    try {
      i = this.shouldUpdate(t), i ? (this.willUpdate(t), (e = this._$EO) == null || e.forEach((a) => {
        var s;
        return (s = a.hostUpdate) == null ? void 0 : s.call(a);
      }), this.update(t)) : this._$EM();
    } catch (a) {
      throw i = !1, this._$EM(), a;
    }
    i && this._$AE(t);
  }
  willUpdate(i) {
  }
  _$AE(i) {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var a;
      return (a = e.hostUpdated) == null ? void 0 : a.call(e);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(i)), this.updated(i);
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
  shouldUpdate(i) {
    return !0;
  }
  update(i) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(i) {
  }
  firstUpdated(i) {
  }
};
H.elementStyles = [], H.shadowRootOptions = { mode: "open" }, H[N("elementProperties")] = /* @__PURE__ */ new Map(), H[N("finalized")] = /* @__PURE__ */ new Map(), re == null || re({ ReactiveElement: H }), (R.reactiveElementVersions ?? (R.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const J = globalThis, nt = (n) => n, te = J.trustedTypes, lt = te ? te.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, $t = "$lit$", M = `lit$${Math.random().toFixed(9).slice(2)}$`, xt = "?" + M, Ht = `<${xt}>`, j = document, Q = () => j.createComment(""), Z = (n) => n === null || typeof n != "object" && typeof n != "function", Se = Array.isArray, Ot = (n) => Se(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", oe = `[ 	
\f\r]`, V = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ct = /-->/g, dt = />/g, E = RegExp(`>|${oe}(?:([^\\s"'>=/]+)(${oe}*=${oe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ht = /'/g, ut = /"/g, kt = /^(?:script|style|textarea|title)$/i, zt = (n) => (i, ...t) => ({ _$litType$: n, strings: i, values: t }), l = zt(1), O = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), pt = /* @__PURE__ */ new WeakMap(), D = j.createTreeWalker(j, 129);
function _t(n, i) {
  if (!Se(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return lt !== void 0 ? lt.createHTML(i) : i;
}
const Vt = (n, i) => {
  const t = n.length - 1, e = [];
  let a, s = i === 2 ? "<svg>" : i === 3 ? "<math>" : "", r = V;
  for (let o = 0; o < t; o++) {
    const d = n[o];
    let u, p, c = -1, y = 0;
    for (; y < d.length && (r.lastIndex = y, p = r.exec(d), p !== null); ) y = r.lastIndex, r === V ? p[1] === "!--" ? r = ct : p[1] !== void 0 ? r = dt : p[2] !== void 0 ? (kt.test(p[2]) && (a = RegExp("</" + p[2], "g")), r = E) : p[3] !== void 0 && (r = E) : r === E ? p[0] === ">" ? (r = a ?? V, c = -1) : p[1] === void 0 ? c = -2 : (c = r.lastIndex - p[2].length, u = p[1], r = p[3] === void 0 ? E : p[3] === '"' ? ut : ht) : r === ut || r === ht ? r = E : r === ct || r === dt ? r = V : (r = E, a = void 0);
    const b = r === E && n[o + 1].startsWith("/>") ? " " : "";
    s += r === V ? d + Ht : c >= 0 ? (e.push(u), d.slice(0, c) + $t + d.slice(c) + M + b) : d + M + (c === -2 ? o : b);
  }
  return [_t(n, s + (n[t] || "<?>") + (i === 2 ? "</svg>" : i === 3 ? "</math>" : "")), e];
};
class G {
  constructor({ strings: i, _$litType$: t }, e) {
    let a;
    this.parts = [];
    let s = 0, r = 0;
    const o = i.length - 1, d = this.parts, [u, p] = Vt(i, t);
    if (this.el = G.createElement(u, e), D.currentNode = this.el.content, t === 2 || t === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (a = D.nextNode()) !== null && d.length < o; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const c of a.getAttributeNames()) if (c.endsWith($t)) {
          const y = p[r++], b = a.getAttribute(c).split(M), g = /([.?@])?(.*)/.exec(y);
          d.push({ type: 1, index: s, name: g[2], strings: b, ctor: g[1] === "." ? Bt : g[1] === "?" ? Ut : g[1] === "@" ? Nt : ae }), a.removeAttribute(c);
        } else c.startsWith(M) && (d.push({ type: 6, index: s }), a.removeAttribute(c));
        if (kt.test(a.tagName)) {
          const c = a.textContent.split(M), y = c.length - 1;
          if (y > 0) {
            a.textContent = te ? te.emptyScript : "";
            for (let b = 0; b < y; b++) a.append(c[b], Q()), D.nextNode(), d.push({ type: 2, index: ++s });
            a.append(c[y], Q());
          }
        }
      } else if (a.nodeType === 8) if (a.data === xt) d.push({ type: 2, index: s });
      else {
        let c = -1;
        for (; (c = a.data.indexOf(M, c + 1)) !== -1; ) d.push({ type: 7, index: s }), c += M.length - 1;
      }
      s++;
    }
  }
  static createElement(i, t) {
    const e = j.createElement("template");
    return e.innerHTML = i, e;
  }
}
function z(n, i, t = n, e) {
  var r, o;
  if (i === O) return i;
  let a = e !== void 0 ? (r = t._$Co) == null ? void 0 : r[e] : t._$Cl;
  const s = Z(i) ? void 0 : i._$litDirective$;
  return (a == null ? void 0 : a.constructor) !== s && ((o = a == null ? void 0 : a._$AO) == null || o.call(a, !1), s === void 0 ? a = void 0 : (a = new s(n), a._$AT(n, t, e)), e !== void 0 ? (t._$Co ?? (t._$Co = []))[e] = a : t._$Cl = a), a !== void 0 && (i = z(n, a._$AS(n, i.values), a, e)), i;
}
class Wt {
  constructor(i, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = i, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(i) {
    const { el: { content: t }, parts: e } = this._$AD, a = ((i == null ? void 0 : i.creationScope) ?? j).importNode(t, !0);
    D.currentNode = a;
    let s = D.nextNode(), r = 0, o = 0, d = e[0];
    for (; d !== void 0; ) {
      if (r === d.index) {
        let u;
        d.type === 2 ? u = new K(s, s.nextSibling, this, i) : d.type === 1 ? u = new d.ctor(s, d.name, d.strings, this, i) : d.type === 6 && (u = new Jt(s, this, i)), this._$AV.push(u), d = e[++o];
      }
      r !== (d == null ? void 0 : d.index) && (s = D.nextNode(), r++);
    }
    return D.currentNode = j, a;
  }
  p(i) {
    let t = 0;
    for (const e of this._$AV) e !== void 0 && (e.strings !== void 0 ? (e._$AI(i, e, t), t += e.strings.length - 2) : e._$AI(i[t])), t++;
  }
}
class K {
  get _$AU() {
    var i;
    return ((i = this._$AM) == null ? void 0 : i._$AU) ?? this._$Cv;
  }
  constructor(i, t, e, a) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = i, this._$AB = t, this._$AM = e, this.options = a, this._$Cv = (a == null ? void 0 : a.isConnected) ?? !0;
  }
  get parentNode() {
    let i = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (i == null ? void 0 : i.nodeType) === 11 && (i = t.parentNode), i;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(i, t = this) {
    i = z(this, i, t), Z(i) ? i === h || i == null || i === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : i !== this._$AH && i !== O && this._(i) : i._$litType$ !== void 0 ? this.$(i) : i.nodeType !== void 0 ? this.T(i) : Ot(i) ? this.k(i) : this._(i);
  }
  O(i) {
    return this._$AA.parentNode.insertBefore(i, this._$AB);
  }
  T(i) {
    this._$AH !== i && (this._$AR(), this._$AH = this.O(i));
  }
  _(i) {
    this._$AH !== h && Z(this._$AH) ? this._$AA.nextSibling.data = i : this.T(j.createTextNode(i)), this._$AH = i;
  }
  $(i) {
    var s;
    const { values: t, _$litType$: e } = i, a = typeof e == "number" ? this._$AC(i) : (e.el === void 0 && (e.el = G.createElement(_t(e.h, e.h[0]), this.options)), e);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === a) this._$AH.p(t);
    else {
      const r = new Wt(a, this), o = r.u(this.options);
      r.p(t), this.T(o), this._$AH = r;
    }
  }
  _$AC(i) {
    let t = pt.get(i.strings);
    return t === void 0 && pt.set(i.strings, t = new G(i)), t;
  }
  k(i) {
    Se(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let e, a = 0;
    for (const s of i) a === t.length ? t.push(e = new K(this.O(Q()), this.O(Q()), this, this.options)) : e = t[a], e._$AI(s), a++;
    a < t.length && (this._$AR(e && e._$AB.nextSibling, a), t.length = a);
  }
  _$AR(i = this._$AA.nextSibling, t) {
    var e;
    for ((e = this._$AP) == null ? void 0 : e.call(this, !1, !0, t); i !== this._$AB; ) {
      const a = nt(i).nextSibling;
      nt(i).remove(), i = a;
    }
  }
  setConnected(i) {
    var t;
    this._$AM === void 0 && (this._$Cv = i, (t = this._$AP) == null || t.call(this, i));
  }
}
class ae {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(i, t, e, a, s) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = i, this.name = t, this._$AM = a, this.options = s, e.length > 2 || e[0] !== "" || e[1] !== "" ? (this._$AH = Array(e.length - 1).fill(new String()), this.strings = e) : this._$AH = h;
  }
  _$AI(i, t = this, e, a) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) i = z(this, i, t, 0), r = !Z(i) || i !== this._$AH && i !== O, r && (this._$AH = i);
    else {
      const o = i;
      let d, u;
      for (i = s[0], d = 0; d < s.length - 1; d++) u = z(this, o[e + d], t, d), u === O && (u = this._$AH[d]), r || (r = !Z(u) || u !== this._$AH[d]), u === h ? i = h : i !== h && (i += (u ?? "") + s[d + 1]), this._$AH[d] = u;
    }
    r && !a && this.j(i);
  }
  j(i) {
    i === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, i ?? "");
  }
}
class Bt extends ae {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(i) {
    this.element[this.name] = i === h ? void 0 : i;
  }
}
class Ut extends ae {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(i) {
    this.element.toggleAttribute(this.name, !!i && i !== h);
  }
}
class Nt extends ae {
  constructor(i, t, e, a, s) {
    super(i, t, e, a, s), this.type = 5;
  }
  _$AI(i, t = this) {
    if ((i = z(this, i, t, 0) ?? h) === O) return;
    const e = this._$AH, a = i === h && e !== h || i.capture !== e.capture || i.once !== e.once || i.passive !== e.passive, s = i !== h && (e === h || a);
    a && this.element.removeEventListener(this.name, this, e), s && this.element.addEventListener(this.name, this, i), this._$AH = i;
  }
  handleEvent(i) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, i) : this._$AH.handleEvent(i);
  }
}
class Jt {
  constructor(i, t, e) {
    this.element = i, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = e;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(i) {
    z(this, i);
  }
}
const ne = J.litHtmlPolyfillSupport;
ne == null || ne(G, K), (J.litHtmlVersions ?? (J.litHtmlVersions = [])).push("3.3.3");
const Ft = (n, i, t) => {
  const e = (t == null ? void 0 : t.renderBefore) ?? i;
  let a = e._$litPart$;
  if (a === void 0) {
    const s = (t == null ? void 0 : t.renderBefore) ?? null;
    e._$litPart$ = a = new K(i.insertBefore(Q(), s), s, void 0, t ?? {});
  }
  return a._$AI(n), a;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const L = globalThis;
class A extends H {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const i = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = i.firstChild), i;
  }
  update(i) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(i), this._$Do = Ft(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var i;
    super.connectedCallback(), (i = this._$Do) == null || i.setConnected(!0);
  }
  disconnectedCallback() {
    var i;
    super.disconnectedCallback(), (i = this._$Do) == null || i.setConnected(!1);
  }
  render() {
    return O;
  }
}
var bt;
A._$litElement$ = !0, A.finalized = !0, (bt = L.litElementHydrateSupport) == null || bt.call(L, { LitElement: A });
const le = L.litElementPolyfillSupport;
le == null || le({ LitElement: A });
(L.litElementVersions ?? (L.litElementVersions = [])).push("4.2.2");
const Qt = {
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
  "Powered by": "Mogelijk gemaakt door"
};
function Zt(n) {
  var i;
  return ((n == null ? void 0 : n.language) ?? ((i = n == null ? void 0 : n.locale) == null ? void 0 : i.language) ?? "en").toLowerCase().split(/[-_]/)[0];
}
function _(n, i) {
  return Zt(n) === "nl" ? Qt[i] : i;
}
const Ae = T`
  border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
`, q = T`
  ${Ae}
  box-shadow: var(--ha-card-box-shadow, none);
`, Gt = T`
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
function St(n) {
  return {
    ...n,
    media_type: n.reference.media_type,
    external_id: n.reference.external_id.value
  };
}
function ye(n, i = Date.now()) {
  const t = Date.parse(n.fetched_at);
  return !Number.isFinite(t) || i - t >= 720 * 60 * 1e3;
}
function Kt(n, i) {
  return n.callWS({ type: "cinetrack/v1/overview", config_entry_id: i });
}
async function Yt(n, i, t) {
  return (await At(n, "requests", i, t)).items;
}
async function Xt(n, i, t) {
  return await n.callWS({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: i,
    query: t
  });
}
async function W(n, i, t, e, a) {
  return (await n.callWS({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: i,
    profile_id: t,
    media_type: e,
    external_id: a
  })).status;
}
async function mt(n, i, t, e) {
  return (await n.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: i,
    profile_id: t
  })).items;
}
async function ei(n, i, t) {
  return (await At(n, "history/detailed", i, t)).items;
}
async function yt(n, i, t, e) {
  return (await n.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: i,
    profile_id: t,
    kind: e
  })).items;
}
async function vt(n, i, t, e) {
  return n.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: i,
    profile_id: t,
    media_id: e
  });
}
async function ce(n, i, t, e, a) {
  return n.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: i,
    profile_id: t,
    media_type: e,
    namespace: a.namespace,
    external_id: a.value
  });
}
async function ti(n, i, t, e, a = 1) {
  return (await n.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: i,
    media_type: t,
    query: e,
    page: a
  })).metadata;
}
async function de(n, i, t, e) {
  return (await n.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: i,
    media_type: t,
    external_id: e
  })).metadata;
}
async function he(n, i, t, e, a = !1) {
  return (await n.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: i,
    media_type: t,
    external_id: e,
    refresh: a
  })).availability;
}
async function gt(n, i, t, e, a) {
  return S(
    n,
    "request/create",
    i,
    t,
    e,
    { media_id: a }
  );
}
async function ue(n, i, t, e) {
  return n.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: i,
    profile_id: t,
    request_id: e
  });
}
async function ii(n, i, t, e, a) {
  return n.callWS({
    type: "cinetrack/v1/requests/remove",
    config_entry_id: i,
    profile_id: t,
    expected_revision: e,
    request_id: a
  });
}
async function At(n, i, t, e) {
  return n.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: t,
    profile_id: e
  });
}
async function S(n, i, t, e, a, s) {
  return n.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: t,
    profile_id: e,
    expected_revision: a,
    ...s
  });
}
function P(n, i = "w342") {
  if (!(!n || !/^\/[A-Za-z0-9._/-]+$/.test(n) || n.includes("..")))
    return `https://image.tmdb.org/t/p/${i}${n}`;
}
function ee(n) {
  var t;
  const i = (t = n.external_ids) == null ? void 0 : t.find((e) => e.namespace === "tmdb");
  return { ...n, external_id: i == null ? void 0 : i.value };
}
function se(n) {
  const i = new Date(n), t = i.getTimezoneOffset() * 6e4;
  return new Date(i.getTime() - t).toISOString().slice(0, 16);
}
function F(n, i, t = !1) {
  var y, b, g, x;
  const e = n == null ? void 0 : n.locale, a = (e == null ? void 0 : e.date_format) === "system" || e == null ? void 0 : e.language, s = t ? "UTC" : (e == null ? void 0 : e.time_zone) === "server" ? (y = n == null ? void 0 : n.config) == null ? void 0 : y.time_zone : void 0, r = new Date(t ? `${i}T00:00:00Z` : i), o = new Intl.DateTimeFormat(a, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: s
  });
  let d = o.format(r);
  if ((e == null ? void 0 : e.date_format) === "DMY" || (e == null ? void 0 : e.date_format) === "MDY" || (e == null ? void 0 : e.date_format) === "YMD") {
    const v = o.formatToParts(r), w = {
      D: (b = v.find(($) => $.type === "day")) == null ? void 0 : b.value,
      M: (g = v.find(($) => $.type === "month")) == null ? void 0 : g.value,
      Y: (x = v.find(($) => $.type === "year")) == null ? void 0 : x.value
    }, k = e.date_format.split("").map(($) => w[$]);
    let C = 0;
    d = v.map(
      ($) => $.type === "day" || $.type === "month" || $.type === "year" ? k[C++] : $.value
    ).join("");
  }
  if (t) return d;
  const u = (e == null ? void 0 : e.time_format) === "system" || e == null ? void 0 : e.language, p = (e == null ? void 0 : e.time_format) === "12" ? !0 : (e == null ? void 0 : e.time_format) === "24" ? !1 : new Intl.DateTimeFormat(u, { hour: "numeric" }).resolvedOptions().hour12, c = new Intl.DateTimeFormat(u, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: p ? "h12" : "h23",
    timeZone: s
  }).format(r);
  return `${d}, ${c}`;
}
function ie(n, i) {
  if (i)
    try {
      const t = new URL(i);
      if (t.protocol === "https:" && !t.username && !t.password && !t.port && !t.search && !t.hash && (["letterboxd.com", "www.letterboxd.com"].includes(t.hostname) && /^\/film\/[a-zA-Z0-9-]+\/?$/.test(t.pathname) || t.hostname === "boxd.it" && /^\/[a-zA-Z0-9]+$/.test(t.pathname)))
        return t.href;
    } catch {
    }
  return `https://letterboxd.com/search/${encodeURIComponent(n)}/`;
}
class ve extends A {
  constructor() {
    super();
    f(this, "touchPointer", !1);
    this.compact = !1, this.posterOnly = !1, this.posterFailed = !1, this.quickActions = !1, this.preview = !1, this.busy = !1, this.inWatchlist = !1, this.upcoming = !1;
  }
  select(t) {
    if (this.media) {
      if (this.quickActions && this.touchPointer && t && t.detail !== 0 && !this.preview) {
        this.dispatchEvent(new CustomEvent("preview-media", {
          detail: { media: this.media },
          bubbles: !0,
          composed: !0
        }));
        return;
      }
      this.dispatchEvent(new CustomEvent("select-media", {
        detail: { media: this.media },
        bubbles: !0,
        composed: !0
      }));
    }
  }
  quickAction(t) {
    !this.media || this.busy || this.dispatchEvent(new CustomEvent("quick-action", {
      detail: { media: this.media, action: t },
      bubbles: !0,
      composed: !0
    }));
  }
  inspect() {
    this.media && !this.upcoming && this.dispatchEvent(new CustomEvent("inspect-media", {
      detail: { media: this.media },
      bubbles: !0,
      composed: !0
    }));
  }
  updated(t) {
    t.has("media") && (this.posterFailed = !1);
  }
  render() {
    var r, o, d, u;
    if (!this.media) return h;
    const t = P(this.media.poster_path), e = !!(t && !this.posterFailed), a = this.media.media_type === "movie" ? "mdi:movie-open-outline" : "mdi:television", s = (r = this.media.release_date) == null ? void 0 : r.slice(0, 4);
    return this.quickActions ? l`<div class="search-card ${this.preview ? "active" : ""}" @pointerenter=${this.inspect} @focusin=${this.inspect}>
      <div class="poster">
        <div class="fallback-icon"><ha-icon icon=${a}></ha-icon></div>
        ${e ? l`<img src=${t} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : h}
        <button class="open-card" type="button" aria-label="View details for ${this.media.title}"
          @pointerdown=${(p) => {
      this.touchPointer = p.pointerType === "touch" || p.pointerType === "pen";
    }}
          @click=${this.select}></button>
        <div class="overlay ${this.upcoming ? "upcoming" : ""}" aria-hidden="true">
          ${this.upcoming ? l`<p>Releases ${this.media.release_date}</p>` : s ? l`<p>${s}</p>` : h}
          <h3>${this.media.title}</h3>
          ${this.media.overview ? l`<p class="overview">${this.media.overview}</p>` : h}
        </div>
        <div class="quick-controls">
          <button type="button" class="icon-action watchlist ${this.inWatchlist ? "marked" : ""} ${this.animateAction === "watchlist" ? "celebrate" : ""}" aria-label="${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"}: ${this.media.title}" title=${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"} aria-pressed=${this.inWatchlist} ?disabled=${this.busy} @click=${() => this.quickAction("watchlist")}><ha-icon icon=${this.inWatchlist ? "mdi:bookmark" : "mdi:bookmark-plus-outline"}></ha-icon></button>
          ${this.upcoming ? h : l`
            <button type="button" class="icon-action request ${this.requestInfo ? "marked" : ""} ${(o = this.requestInfo) != null && o.uncertain ? "uncertain" : ""} ${this.animateAction === "request" ? "celebrate" : ""}" aria-label="${this.requestInfo ? this.requestInfo.label : "Request on Jellyseerr"}: ${this.media.title}" title=${((d = this.requestInfo) == null ? void 0 : d.label) ?? "Request on Jellyseerr"} ?disabled=${this.busy} @click=${() => this.requestInfo ? this.select() : this.quickAction("request")}><ha-icon icon=${(u = this.requestInfo) != null && u.uncertain ? "mdi:help-circle-outline" : this.requestInfo ? "mdi:check-circle" : "mdi:download-outline"}></ha-icon></button>
            <button type="button" class="log" ?disabled=${this.busy} @click=${() => this.quickAction("log")}><ha-icon icon="mdi:eye-check-outline"></ha-icon>Log viewing</button>
          `}
        </div>
      </div>
    </div>` : l`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster ${this.posterOnly ? "poster-only" : ""} ${this.posterOnly && !e ? "poster-fallback" : ""}">
        <div class="fallback-icon"><ha-icon icon=${a}></ha-icon></div>
        ${e ? l`<img src=${t} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : h}
        ${this.posterOnly && e ? l`<span class="media-type" aria-label=${this.media.media_type === "movie" ? "Movie" : "TV show"} title=${this.media.media_type === "movie" ? "Movie" : "TV show"}><ha-icon icon=${a}></ha-icon></span>` : h}
        ${this.posterOnly && !e ? l`<h3 class="fallback-title">${this.media.title}</h3>` : h}
        ${this.status ? l`<span class="status">${this.status}</span>` : h}
      </div>
      ${this.posterOnly ? h : l`
        <h3>${this.media.title}</h3>
        <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${s ? ` · ${s}` : ""}</p>
        ${!this.compact && this.media.overview ? l`<p class="overview">${this.media.overview}</p>` : h}
      `}
    </button>`;
  }
}
f(ve, "properties", {
  media: { attribute: !1 },
  status: { type: String },
  compact: { type: Boolean },
  posterOnly: { type: Boolean },
  posterFailed: { state: !0 },
  quickActions: { type: Boolean },
  preview: { type: Boolean },
  busy: { type: Boolean },
  inWatchlist: { type: Boolean },
  upcoming: { type: Boolean },
  requestInfo: { attribute: !1 },
  animateAction: { type: String }
}), f(ve, "styles", T`
    :host { display: block; min-width: 0; color: var(--primary-text-color); }
    button { width: 100%; padding: 0; border: 0; text-align: left; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .poster { position: relative; aspect-ratio: 2 / 3; display: grid; place-items: center; overflow: hidden; border-radius: var(--ha-card-border-radius, 12px); background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); ${q} }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 36px; }
    .poster.poster-only { display: block; }
    .media-type { position: absolute; z-index: 1; top: 8px; right: 8px; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; color: var(--primary-text-color); background: var(--card-background-color); }
    .media-type ha-icon { --mdc-icon-size: 18px; }
    .fallback-title { position: absolute; z-index: 1; top: 55%; left: 8px; right: 8px; margin: 0; color: var(--primary-text-color); font-size: .9rem; line-height: 1.25; text-align: center; overflow-wrap: anywhere; }
    .poster-fallback .fallback-icon { align-items: start; padding-top: 22%; }
    .status { position: absolute; left: 8px; bottom: 8px; padding: 5px 8px; border-radius: 20px; color: var(--primary-text-color); background: var(--card-background-color); font-size: .72rem; }
    h3 { margin: 10px 0 3px; font-size: .95rem; line-height: 1.3; overflow-wrap: anywhere; }
    p { margin: 0; color: var(--secondary-text-color); font-size: .8rem; }
    .overview { margin-top: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.35; }
    button:hover h3 { color: var(--primary-color); }
    button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; border-radius: 8px; }
    .search-card { position: relative; }
    .search-card .poster { display: block; }
    .open-card { position: absolute; inset: 0; z-index: 1; }
    .fallback-icon { position: absolute; inset: 0; display: grid; place-items: center; }
    .overlay { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; padding: 96px 10px 56px; color: var(--primary-text-color); background: linear-gradient(transparent, color-mix(in srgb, var(--card-background-color) 96%, transparent) 40%); pointer-events: none; opacity: 0; transition: opacity .15s; }
    .overlay h3 { margin: 3px 0; font-size: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .overlay .overview { -webkit-line-clamp: 2; }
    .overlay.upcoming { padding-bottom: 10px; }
    .overlay.upcoming .overview { -webkit-line-clamp: 5; }
    .quick-controls { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
    .search-card:hover .overlay, .search-card:focus-within .overlay, .search-card.active .overlay { opacity: 1; }
    .quick-controls button { visibility: hidden; opacity: 0; transition: opacity .15s, color .2s, transform .2s; pointer-events: auto; position: absolute; display: flex; align-items: center; justify-content: center; border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); color: var(--primary-text-color); }
    .search-card:hover .quick-controls button, .search-card:focus-within .quick-controls button, .search-card.active .quick-controls button { visibility: visible; opacity: 1; }
    .quick-controls button:disabled { opacity: .6; cursor: wait; }
    .quick-controls .watchlist.marked { color: var(--state-active-color, var(--amber-color, var(--warning-color, var(--primary-color)))); }
    .quick-controls .request.marked { color: var(--primary-color); }
    .quick-controls .request.uncertain { color: var(--warning-color, var(--primary-color)); }
    .quick-controls button.celebrate ha-icon { animation: saved-pop .55s ease; }
    @keyframes saved-pop { 0% { transform: scale(1); } 35% { transform: scale(1.45) rotate(-12deg); } 65% { transform: scale(.85) rotate(8deg); } 100% { transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) { .quick-controls button, .overlay { transition: none; } .quick-controls button.celebrate ha-icon { animation: none; } }
    .quick-controls ha-icon { --mdc-icon-size: 20px; }
    .icon-action { right: 8px; width: 40px; height: 40px; }
    .watchlist { top: 8px; }
    .request { top: 54px; }
    .quick-controls .log { right: 8px; bottom: 8px; left: 8px; width: auto; min-height: 40px; gap: 6px; background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
  `);
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", ve);
const ai = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
class ge extends A {
  constructor() {
    super(), this.busy = !1;
  }
  emit(i) {
    this.dispatchEvent(new CustomEvent("tracking-action", {
      detail: i,
      bubbles: !0,
      composed: !0
    }));
  }
  async setRating(i) {
    i.preventDefault();
    const t = i.currentTarget;
    this.emit({ action: "rating", value: Number(new FormData(t).get("rating")) });
  }
  async recordViewing(i) {
    var o, d, u;
    i.preventDefault();
    const t = i.currentTarget, e = new FormData(t), a = String(e.get("watched_at")), s = String(e.get("season") ?? ""), r = String(e.get("episode") ?? "");
    if (((o = this.media) == null ? void 0 : o.media_type) === "tv" && s === "" != (r === "")) {
      const p = t.querySelectorAll("[name=season], [name=episode]");
      p.forEach((c) => c.setCustomValidity("Enter both season and episode, or leave both blank.")), (d = p[0]) == null || d.reportValidity(), p.forEach((c) => c.setCustomValidity(""));
      return;
    }
    this.emit({
      action: "record-viewing",
      watchedAt: new Date(a).toISOString(),
      ...((u = this.media) == null ? void 0 : u.media_type) === "tv" && s !== "" && r !== "" ? { season: Number(s), episode: Number(r) } : {}
    });
  }
  async setProgress(i) {
    i.preventDefault();
    const t = new FormData(i.currentTarget);
    this.emit({
      action: "progress",
      season: Number(t.get("season")),
      episode: Number(t.get("episode"))
    });
  }
  render() {
    var $, Ce, qe, Te, Ie, Me, Re, Ee, De, Le, Pe, je, He, Oe, ze, Ve, We, Be, Ue, Ne, Je, Fe, Qe, Ze, Ge, Ke, Ye, Xe, et, tt, it;
    if (!this.media) return h;
    const i = ($ = this.metadata) == null ? void 0 : $.summary, t = (i == null ? void 0 : i.title) ?? this.media.title, e = (i == null ? void 0 : i.overview) ?? this.media.overview, a = P((i == null ? void 0 : i.poster_path) ?? this.media.poster_path), s = P((i == null ? void 0 : i.backdrop_path) ?? this.media.backdrop_path, "w500"), r = (Ce = this.local) == null ? void 0 : Ce.media.id, o = (i == null ? void 0 : i.release_date) ?? this.media.release_date, d = (i == null ? void 0 : i.reference.external_id.value) ?? this.media.external_id, u = d && /^\d{1,12}$/.test(d) ? `https://www.themoviedb.org/${this.media.media_type}/${d}` : void 0, p = this.media.media_type === "movie" ? !!((qe = this.local) != null && qe.viewings.length) : !!((Te = this.local) != null && Te.viewings.some(
      (m) => m.season === null && m.episode === null
    )), c = (Ie = this.local) == null ? void 0 : Ie.progress, y = (Me = this.availability) == null ? void 0 : Me.providers.some(
      (m) => m.categories.includes("subscription")
    ), b = (Re = this.availability) == null ? void 0 : Re.providers.some(
      (m) => m.included_in_subscription && m.categories.includes("subscription")
    ), g = this.availability ? ye(this.availability) : !1, x = ((Ee = this.availability) == null ? void 0 : Ee.providers) ?? [], v = [
      {
        title: g ? "Included in your subscriptions (last checked)" : "Included in your subscriptions",
        providers: x.filter((m) => m.included_in_subscription && m.categories.includes("subscription"))
      },
      {
        title: "Other subscriptions",
        providers: x.filter((m) => !m.included_in_subscription && m.categories.includes("subscription"))
      },
      ...[
        ["Free", "free"],
        ["Free with ads", "free_with_ads"],
        ["Rent", "rent"],
        ["Buy", "buy"]
      ].map(([m, I]) => ({
        title: m,
        providers: x.filter((Y) => Y.categories.includes(I))
      }))
    ], w = ((De = this.jellyseerr) == null ? void 0 : De.local_request_status) ?? ((Le = this.jellyseerr) == null ? void 0 : Le.request_status) ?? null, k = ["pending", "approved", "available", "unknown"].includes(
      w ?? ""
    ), C = {
      pending: "Pending approval",
      approved: "Approved, not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    };
    return l`
      <div class="hero">
        ${s ? l`<img class="backdrop" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer">` : h}
        ${a ? l`<img class="poster" src=${a} alt="Poster for ${t}" loading="lazy" referrerpolicy="no-referrer">` : l`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${o ? ` · ${o.slice(0, 4)}` : ""}${p ? " · Watched" : ""}</div>
          <h1>${t}</h1>
          ${(Pe = this.metadata) != null && Pe.genres.length ? l`<div class="genres">${this.metadata.genres.map((m) => l`<span class="chip">${m.name}</span>`)}</div>` : h}
          <p>${e || "No overview is available for this title."}</p>
          <div class="actions">
            <button class="action ${(je = this.local) != null && je.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var m;
      return this.emit({ action: "collection", kind: "library", present: !((m = this.local) != null && m.in_library) });
    }}>
              ${(He = this.local) != null && He.in_library ? "Remove from library" : "Add to library"}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var m;
      return this.emit({ action: "collection", kind: "watchlist", present: !((m = this.local) != null && m.in_watchlist) });
    }}>
              ${(Oe = this.local) != null && Oe.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          <div class="metadata-line">
            ${this.media.media_type === "tv" && c ? l`<span>Currently watching · Season ${c.season}, episode ${c.episode}</span>` : this.media.media_type === "tv" && !p ? l`<span>${(ze = this.local) != null && ze.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>` : h}
            ${this.media.media_type === "tv" && ((Ve = this.local) != null && Ve.viewings.length) ? l`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : h}
            ${u ? l`<a href=${u} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : h}
            ${this.media.media_type === "movie" ? l`<a href=${ie(t, (Be = (We = this.local) == null ? void 0 : We.viewings.find((m) => m.diary_url)) == null ? void 0 : Be.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>` : h}
          </div>
        </div>
      </div>
      <div class="sections">
        ${this.media.media_type === "movie" ? l`<section aria-label="Letterboxd assisted logging">
          <h2>Letterboxd</h2>
          <p class="muted">CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.</p>
          <a href=${ie(t, (Ne = (Ue = this.local) == null ? void 0 : Ue.viewings.find((m) => m.diary_url)) == null ? void 0 : Ne.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>
        </section>` : h}
        <section class="jellyseerr" aria-label="Jellyseerr request status">
          <h2>Media server requests</h2>
          ${this.jellyseerrState === "loading" ? l`<p role="status">Checking Jellyseerr…</p>` : h}
          ${this.jellyseerrState === "unconfigured" ? l`<p class="muted">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : h}
          ${this.jellyseerrState === "error" ? l`<p class="muted" role="alert">${this.jellyseerrError ?? "Jellyseerr is unavailable. Local CineTrack tracking is unaffected."}</p>` : h}
          ${this.jellyseerrState === "ready" && ((Je = this.jellyseerr) != null && Je.configured) ? l`
              <p class="muted">
                Library status: ${this.jellyseerr.library_status === "available" ? "Available" : this.jellyseerr.library_status === "partially_available" ? "Partially available" : this.jellyseerr.library_status === "processing" ? "Being added" : this.jellyseerr.library_status === "pending" ? "Pending in the media server" : this.jellyseerr.library_status === "removed" ? "Previously removed" : "Not in the library"}
              </p>
              ${w ? l`<p class="muted">Request status: ${C[w] ?? "Unknown"}</p>` : h}
              ${w === "unknown" ? l`<p class="muted" role="status">CineTrack will reconcile this uncertain request before another submission.</p>` : h}
              ${this.jellyseerr.local_request_id ? l`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
      action: "request-refresh",
      requestId: this.jellyseerr.local_request_id
    })}>Refresh request status</button>` : h}
              ${!this.jellyseerr.already_in_library && !k ? l`<button class="action primary" ?disabled=${this.busy || !d}
                    @click=${() => this.emit({ action: "request" })}>
                    Request ${this.media.media_type === "movie" ? "movie" : "TV show"}
                  </button>` : h}
            ` : h}
        </section>
        <section class="availability" aria-label="Streaming availability">
          <h2>Where to watch</h2>
          <p class="muted availability-status">Region: ${((Fe = this.availability) == null ? void 0 : Fe.region) ?? "your configured region"}</p>
          ${this.availabilityState === "loading" ? l`<p role="status">Checking provider availability…</p>` : h}
          ${this.availabilityState === "error" ? l`<p class="muted" role="alert">${this.availabilityError ?? "Availability could not be checked. Try again."}</p>` : h}
          ${this.availabilityState === "idle" && !d ? l`<p class="muted">This title has no TMDB reference, so availability has not been checked.</p>` : h}
          ${this.availabilityState === "ready" && g ? l`<p class="muted availability-status" role="status">Last checked ${new Date(this.availability.fetched_at).toLocaleString()}. This availability data may be out of date.</p>` : h}
          ${this.availabilityState === "ready" && ((Qe = this.availability) != null && Qe.providers.length) ? l`
              ${y && !b ? l`<p class="muted availability-status">${g ? "At the last check, subscription services were listed, but none matched your subscriptions." : "Subscription services are available, but none match your subscriptions."}</p>` : h}
              ${v.filter((m) => m.providers.length).map((m) => l`
                <div class="provider-group">
                  <h3>${m.title}</h3>
                  <ul class="provider-list" aria-label=${m.title}>
                    ${m.providers.map((I) => this.renderProvider(I))}
                  </ul>
                </div>`)}
            ` : this.availabilityState === "ready" ? l`<p class="muted">${g ? "No providers were listed at the last check; refresh to confirm." : `No known availability in ${(Ze = this.availability) == null ? void 0 : Ze.region}.`}</p>` : h}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !d}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${this.availabilityState === "ready" ? "Refresh availability" : "Check availability"}
          </button>
          <p class="muted small">Streaming availability data provided by <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. Regional listings can be incomplete or change over time.</p>
        </section>
        <section>
          <h2>Your tracking</h2>
          ${r ? h : l`<p class="muted">Add this title to your CineTrack library to start tracking it.</p>`}
          ${r ? l`
            <p class="muted">${(Ge = this.local) != null && Ge.in_library ? "In your library" : "Not in your library"} · ${(Ke = this.local) != null && Ke.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${(Ye = this.local) != null && Ye.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (m, I) => I + 1).map((m) => {
      var I, Y;
      return l`<option value=${m} ?selected=${m === (((Y = (I = this.local) == null ? void 0 : I.rating) == null ? void 0 : Y.value) ?? 10)}>${m / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${(Xe = this.local) != null && Xe.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${(et = this.local) != null && et.rating ? l`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : h}
          ` : h}
        </section>
        ${this.media.media_type === "tv" && r ? l`
          <section>
            <h2>TV progress</h2>
            <p class="muted">${c ? `Currently watching · Season ${c.season}, episode ${c.episode}` : "Unstarted · progress is tracked separately from watched episodes."}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>Season<input name="season" type="number" min="0" max="10000" required .value=${String((c == null ? void 0 : c.season) ?? 0)}></label>
                <label>Episode<input name="episode" type="number" min="1" max="10000" required .value=${String((c == null ? void 0 : c.episode) ?? 1)}></label>
                <button class="action" ?disabled=${this.busy} type="submit">Save progress</button>
              </div>
            </form>
            <p class="muted small">Completed and paused states are not supported by the tracking model.</p>
          </section>` : h}
        ${r ? l`
          <section>
            <h2>Record a viewing</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${se((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? l`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : h}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${(tt = this.local) != null && tt.viewings.length ? l`<div class="history">${this.local.viewings.map((m) => l`<div class="viewing"><span class="small">${m.diary_date ? `Letterboxd diary date ${m.diary_date}${m.updated_at !== m.created_at ? ` · Updated viewing: ${new Date(m.watched_at).toLocaleString()}` : ""}` : new Date(m.watched_at).toLocaleString()}${m.diary_rating != null ? ` · Diary rating ${m.diary_rating / 2} / 5` : ""}${m.season !== null ? ` · S${m.season} E${m.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: m.id })}>Remove</button></div>`)}</div>` : l`<p class="muted">No viewings recorded.</p>`}
          </section>` : h}
      </div>
      ${this.metadata ? l`<section class="credits" aria-label="Cast and crew">
        <h2>Cast</h2>
        ${this.metadata.cast.length ? l`<ul class="credit-list">${this.metadata.cast.slice(0, 8).map((m) => l`<li><strong>${m.name}</strong>${m.role ? l`<span>${m.role}</span>` : h}</li>`)}</ul>` : l`<p class="muted">No cast information available.</p>`}
        ${this.metadata.crew.length ? l`<h2 class="crew-heading">Crew</h2><ul class="credit-list">${this.metadata.crew.slice(0, 4).map((m) => l`<li><strong>${m.name}</strong>${m.role ? l`<span>${m.role}</span>` : h}</li>`)}</ul>` : h}
      </section>` : h}
      ${(it = this.metadata) != null && it.recommendations.length ? l`<section class="recommended"><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((m) => l`<cinetrack-media-tile .media=${St(m)} compact></cinetrack-media-tile>`)}</div></section>` : h}
      ${this.metadata ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ai} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : h}
    `;
  }
  renderProvider(i) {
    const t = P(i.logo_path, "w92");
    return l`<li title=${i.name}>
      ${t ? l`<img class="provider-logo" src=${t} alt=${i.name} loading="lazy" referrerpolicy="no-referrer" @load=${(e) => {
      const a = e.currentTarget;
      a.hidden = !1;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !0);
    }} @error=${(e) => {
      const a = e.currentTarget;
      a.hidden = !0;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !1);
    }}>` : h}
      <span class="provider-fallback" ?hidden=${!!t}>${i.name}</span>
    </li>`;
  }
}
f(ge, "properties", {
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
}), f(ge, "styles", T`
    :host { display: block; color: var(--primary-text-color); container-type: inline-size; }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .hero { position: relative; overflow: hidden; display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: clamp(20px, 3vw, 36px); padding: clamp(20px, 3vw, 36px); ${q} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
    .backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .14; pointer-events: none; }
    .poster, .hero-copy { position: relative; min-width: 0; }
    .poster { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; ${Ae} background: var(--secondary-background-color, var(--card-background-color)); }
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
    section { ${q} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); padding: 18px; min-width: 0; }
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
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", ge);
class be extends A {
  constructor() {
    super(), this.mediaType = "movie", this.failed = !1;
  }
  willUpdate(i) {
    i.has("posterPath") && (this.failed = !1);
  }
  render() {
    const i = P(this.posterPath);
    return l`<div class="poster" aria-hidden="true">
      <ha-icon icon=${this.mediaType === "movie" ? "mdi:movie-open-outline" : "mdi:television"}></ha-icon>
      ${i && !this.failed ? l`<img src=${i} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.failed = !0;
    }}>` : h}
    </div>`;
  }
}
f(be, "properties", {
  mediaType: { attribute: !1 },
  posterPath: { attribute: !1 },
  failed: { state: !0 }
}), f(be, "styles", T`
    :host { display: block; width: 60px; height: 90px; flex: none; }
    .poster { position: relative; display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; ${Ae} border-radius: 6px; background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); box-sizing: border-box; }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 28px; }
  `);
customElements.get("cinetrack-row-poster") || customElements.define("cinetrack-row-poster", be);
class fe extends A {
  constructor() {
    super(), this.lastLogged = !1, this.busy = !1, this.editing = !1;
  }
  emit(i, t = {}) {
    this.dispatchEvent(new CustomEvent(i, { detail: t, bubbles: !0, composed: !0 }));
  }
  save(i) {
    i.preventDefault();
    const t = new FormData(i.currentTarget).get("watched_at");
    typeof t != "string" || !t || (this.emit("edit-viewing", {
      viewingId: this.item.viewing.id,
      watchedAt: new Date(t).toISOString()
    }), this.editing = !1);
  }
  render() {
    if (!this.item) return h;
    const { viewing: i, media: t, rating: e } = this.item;
    return l`<article>
      <cinetrack-row-poster .mediaType=${t.media_type} .posterPath=${this.posterPath}></cinetrack-row-poster>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: ee(t) })}>${t.title}</button>
        <div class="meta">${t.media_type === "movie" ? "Movie" : "TV show"} · ${this.lastLogged ? "Last logged" : "Logged"}: ${i.diary_date ? `Letterboxd diary date ${F(this.hass, i.diary_date, !0)}${i.updated_at !== i.created_at ? ` · Updated viewing: ${F(this.hass, i.watched_at)}` : ""}` : F(this.hass, i.watched_at)}${i.season !== null ? ` · Season ${i.season}, episode ${i.episode}` : ""}${e ? ` · Personal rating ${e.value / 2} / 5` : ""}${i.diary_rating != null ? ` · Diary rating ${i.diary_rating / 2} / 5` : ""}</div>
        ${t.media_type === "movie" ? l`<a href=${ie(t.title, i.diary_url)} target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>Open Letterboxd to log manually</a>` : h}
      </div>
      <div class="actions">
        <button class="action" type="button" aria-label="Edit viewing of ${t.title}" title="Edit viewing" ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
        <button class="action" type="button" aria-label="Remove viewing of ${t.title}" title="Remove viewing" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: i.id })}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
      </div>
      ${this.editing ? l`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${se(i.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>Cancel</button>
      </form>` : h}
    </article>`;
  }
}
f(fe, "properties", {
  item: { attribute: !1 },
  hass: { attribute: !1 },
  posterPath: { attribute: !1 },
  lastLogged: { type: Boolean },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), f(fe, "styles", T`
    :host { display: block; }
    article { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 12px; align-items: center; ${q} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
    button, input { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .title { background: transparent; border: 0; color: var(--primary-color); padding: 0; text-align: left; font-weight: 600; }
    .meta { color: var(--secondary-text-color); font-size: .84rem; margin-top: 5px; }
    .actions { display: flex; gap: 6px; }
    .action { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: 7px; padding: 7px 10px; }
    .actions .action { display: grid; place-items: center; width: 40px; height: 40px; padding: 8px; }
    .actions ha-icon, a ha-icon { --mdc-icon-size: 19px; }
    a { display: inline-flex; align-items: center; gap: 5px; margin-top: 6px; color: var(--primary-color); font-size: .8rem; }
    form { grid-column: 1 / -1; display: flex; gap: 8px; align-items: end; flex-wrap: wrap; }
    label { display: grid; gap: 4px; color: var(--secondary-text-color); font-size: .8rem; }
    input { min-height: 36px; border: 1px solid var(--divider-color); border-radius: 6px; padding: 6px; background: var(--card-background-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (max-width: 480px) { article { gap: 8px; padding: 10px; } .actions { flex-direction: column; } }
  `);
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", fe);
class we extends A {
  constructor() {
    super();
    f(this, "csv", "");
    this.busy = !1, this.message = "";
  }
  async selectFile(t) {
    var s;
    this.preview = void 0, this.csv = "", this.message = "";
    const e = t.target, a = (s = e.files) == null ? void 0 : s[0];
    if (e.value = "", !(!a || !this.hass || !this.entryId || !this.profileId)) {
      if (a.size > 1e6) {
        this.message = "The file must be at most 1 MB.";
        return;
      }
      this.busy = !0;
      try {
        const r = new TextDecoder("utf-8", { fatal: !0 }).decode(await a.arrayBuffer()), o = await this.hass.callWS({
          type: "cinetrack/v1/letterboxd/preview",
          config_entry_id: this.entryId,
          profile_id: this.profileId,
          csv: r
        });
        this.csv = r, this.preview = o;
      } catch {
        this.message = "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async importRows(t) {
    if (t.preventDefault(), !this.preview || !this.hass || !this.entryId || !this.profileId || this.busy) return;
    const e = t.currentTarget, a = Array.from(e.querySelectorAll("select")).filter((s) => s.value !== "skip").map((s) => ({ index: Number(s.name), media_id: s.value }));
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
    return l`<section>
      <h2>Import Letterboxd diary</h2>
      <p>Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.</p>
      <label>Diary CSV<input type="file" accept=".csv,text/csv" ?disabled=${this.busy} @change=${this.selectFile}></label>
      ${this.message ? l`<p role="status">${this.message}</p>` : h}
      ${this.preview ? l`<form @submit=${this.importRows}>
        <p>Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.</p>
        ${this.preview.rows.map((t) => {
      const e = new Map(t.candidates.map((a) => [a.id, a]));
      return l`<div class="row">
            <strong>${t.title}${t.year ? ` (${t.year})` : ""}</strong>
            <p>${t.watched_date}${t.rating !== null ? ` · Diary rating ${t.rating / 2} / 5` : ""}</p>
            <label>Import as<select name=${String(t.index)} ?disabled=${this.busy}>
              <option value="skip">Skip</option>
              <option value="new" ?disabled=${t.candidates.length > 0}>Create a new movie${t.candidates.length ? " · review the possible matches" : ""}</option>
              ${this.preview.media.map((a) => {
        var s, r;
        return l`<option value=${a.id} ?disabled=${((s = e.get(a.id)) == null ? void 0 : s.duplicate) ?? !1}>${a.title}${e.has(a.id) ? " · possible match" : ""}${(r = e.get(a.id)) != null && r.duplicate ? " · already viewed on this date" : ""}</option>`;
      })}
            </select></label>
          </div>`;
    })}
        <button type="submit" ?disabled=${this.busy}>Confirm selected imports</button>
      </form>` : h}
    </section>`;
  }
}
f(we, "properties", {
  hass: { attribute: !1 },
  entryId: { attribute: !1 },
  profileId: { attribute: !1 },
  preview: { state: !0 },
  busy: { state: !0 },
  message: { state: !0 }
}), f(we, "styles", T`
    :host { display: block; color: var(--primary-text-color); }
    section { ${q} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 18px; margin-bottom: 20px; }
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
customElements.get("cinetrack-letterboxd-import") || customElements.define("cinetrack-letterboxd-import", we);
class $e extends A {
  constructor() {
    super();
    f(this, "now", se((/* @__PURE__ */ new Date()).toISOString()));
    this.busy = !1, this.result = "form", this.message = "";
  }
  firstUpdated() {
    this.shadowRoot.querySelector("dialog").showModal();
  }
  close() {
    this.busy || this.dispatchEvent(new CustomEvent("quick-close", { bubbles: !0, composed: !0 }));
  }
  submit(t) {
    var p;
    if (t.preventDefault(), this.busy) return;
    const e = t.currentTarget, a = new FormData(e), s = String(a.get("watched_at") ?? ""), r = String(a.get("season") ?? ""), o = String(a.get("episode") ?? "");
    if (r === "" != (o === "")) {
      const c = e.querySelector(r === "" ? '[name="season"]' : '[name="episode"]');
      c.setCustomValidity("Enter both season and episode, or leave both blank."), c.reportValidity(), c.setCustomValidity("");
      return;
    }
    const d = new Date(s);
    if (!s || !Number.isFinite(d.getTime())) {
      (p = e.querySelector('[name="watched_at"]')) == null || p.reportValidity();
      return;
    }
    const u = String(a.get("rating") ?? "");
    this.dispatchEvent(new CustomEvent("quick-log-save", {
      detail: {
        watchedAt: d.toISOString(),
        ...u ? { rating: Number(u) } : {},
        ...r !== "" ? { season: Number(r), episode: Number(o) } : {}
      },
      bubbles: !0,
      composed: !0
    }));
  }
  render() {
    return l`<dialog aria-labelledby="quick-log-title" @cancel=${(t) => {
      t.preventDefault(), this.close();
    }}>
      <h2 id="quick-log-title">${this.result === "form" ? `Log ${this.media.title}` : this.result === "saved" ? "Viewing saved" : "Viewing not confirmed"}</h2>
      ${this.message ? l`<p role="status">${this.message}</p>` : h}
      ${this.result === "form" ? l`<form @submit=${this.submit}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${this.now} ?disabled=${this.busy}></label>
        <label>Personal rating for this title
          <select name="rating" ?disabled=${this.busy}>
            <option value="">Leave rating unchanged</option>
            ${Array.from({ length: 10 }, (t, e) => e + 1).map((t) => l`<option value=${t}>${t / 2} / 5</option>`)}
          </select>
        </label>
        <p>Choosing a rating replaces any existing personal rating for this title.</p>
        ${this.media.media_type === "tv" ? l`<div class="episodes">
          <label>Season<input name="season" type="number" min="0" max="10000" ?disabled=${this.busy}></label>
          <label>Episode<input name="episode" type="number" min="1" max="10000" ?disabled=${this.busy}></label>
        </div><p>Enter both to log an episode, or leave both blank to log the whole show.</p>` : h}
        <div class="actions">
          <button type="submit" class="primary" ?disabled=${this.busy}>${this.busy ? "Saving…" : "Save viewing"}</button>
          <button type="button" ?disabled=${this.busy} @click=${this.close}>Cancel</button>
        </div>
      </form>` : l`
        ${this.result === "saved" && this.media.media_type === "movie" ? l`
          <p>Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.</p>
          <div class="actions"><a class="link primary" href=${ie(this.media.title)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a><button type="button" @click=${this.close}>Done</button></div>
        ` : l`<button type="button" @click=${this.close}>Done</button>`}
      `}
    </dialog>`;
  }
}
f($e, "properties", {
  media: { attribute: !1 },
  busy: { type: Boolean },
  result: { type: String },
  message: { type: String }
}), f($e, "styles", T`
    dialog { width: min(440px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; box-sizing: border-box; ${q} border-radius: var(--ha-card-border-radius, 12px); padding: 22px; background: var(--card-background-color); color: var(--primary-text-color); font: inherit; }
    dialog::backdrop { background: color-mix(in srgb, var(--primary-text-color) 45%, transparent); }
    h2 { margin: 0 0 12px; font-size: 1.2rem; }
    p { line-height: 1.5; color: var(--secondary-text-color); }
    form { display: grid; gap: 14px; }
    label { display: grid; gap: 5px; color: var(--secondary-text-color); font-size: .9rem; }
    input, select, button, a { font: inherit; }
    input, select { box-sizing: border-box; width: 100%; min-height: 40px; padding: 8px; border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); color: var(--primary-text-color); }
    .episodes { display: flex; gap: 10px; }
    .episodes label { flex: 1; min-width: 0; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    button, .link { cursor: pointer; border: 1px solid var(--divider-color); border-radius: 8px; padding: 9px 12px; background: var(--card-background-color); color: var(--primary-text-color); }
    .primary { border-color: var(--primary-color); background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
    .link { display: inline-block; text-decoration: none; }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  `);
customElements.get("cinetrack-quick-log") || customElements.define("cinetrack-quick-log", $e);
const pe = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" },
  { id: "credits", label: "About & credits", icon: "mdi:information-outline" }
], si = {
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
}, B = "This product uses the TMDB API but is not endorsed or certified by TMDB.", U = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
class xe extends A {
  constructor() {
    super();
    f(this, "requestId", 0);
    f(this, "collectionArtworkRequestId", 0);
    f(this, "searchRequestId", 0);
    f(this, "searchTimer");
    f(this, "animationTimer");
    f(this, "requestCheckGeneration", 0);
    f(this, "jellyseerrUnconfigured", !1);
    f(this, "detailRequestId", 0);
    f(this, "availabilityRequestId", 0);
    f(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    f(this, "availabilityServerCheckIds", /* @__PURE__ */ new Map());
    f(this, "connection");
    f(this, "connected");
    f(this, "entryId");
    f(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.collectionArtwork = {}, this.collectionRefreshBusy = !1, this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityServerChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle", this.requests = [], this.jellyseerrQuery = "", this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle", this.jellyseerrSearchError = "", this.selectedJellyseerrState = "idle", this.quickLogResult = "form", this.quickLogMessage = "", this.requestChecks = {};
  }
  updated() {
    var s, r, o, d;
    const t = (s = this.hass) == null ? void 0 : s.connection, e = (r = this.hass) == null ? void 0 : r.connected, a = (d = (o = this.panel) == null ? void 0 : o.config) == null ? void 0 : d.config_entry_id;
    (t !== this.connection || e !== this.connected || a !== this.entryId) && (this.cancelPendingSearch(), this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, this.connection = t, this.connected = e, this.entryId = a, this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() && this.search();
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.requestId++, this.availabilityRequestId++, this.detailRequestId++, this.cancelPendingSearch(), this.requestCheckGeneration++, this.animationTimer && clearTimeout(this.animationTimer);
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() && this.searchState === "loading" && this.search();
    });
  }
  async loadWorkspace(t = !1) {
    var r, o, d, u;
    const e = ++this.requestId, a = this.hass, s = (o = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : o.config_entry_id;
    if (t || (this.overview = void 0, this.profileId = void 0), !a || !s) {
      this.state = a && !s ? "error" : "loading";
      return;
    }
    if (!a.connected) {
      this.state = "offline";
      return;
    }
    t || (this.state = "loading");
    try {
      const p = await Kt(a, s), c = p.profile.id, [y, b, g, x, v, w] = await Promise.all([
        mt(a, s, c, "library"),
        mt(a, s, c, "watchlist"),
        ei(a, s, c),
        yt(a, s, c, "library"),
        yt(a, s, c, "watchlist"),
        Yt(a, s, c)
      ]);
      if (e !== this.requestId || !this.isConnected) return;
      this.overview = p, this.profileId = c, this.library = y, this.watchlist = b, this.history = g, this.recentLibrary = x, this.recentWatchlist = v, this.requests = w, this.state = "ready", this.section === "overview" ? (this.loadCollectionArtwork(a, s, this.overviewMedia()), this.loadSuggestions(a, s, g)) : this.section === "library" || this.section === "watchlist" ? this.loadCollectionArtwork(
        a,
        s,
        this.section === "library" ? y : b
      ) : (this.section === "history" || this.section === "requests") && this.loadCollectionArtwork(
        a,
        s,
        this.section === "history" ? g.map((k) => k.media) : w.map((k) => k.media)
      ), this.section === "availability" && this.loadAvailabilityItems(a, s, c);
    } catch {
      if (e !== this.requestId || !this.isConnected) return;
      t && ((d = this.hass) != null && d.connected) ? this.notice = `${this.notice ? `${this.notice} ` : ""}Could not refresh CineTrack data. Try refreshing again.` : this.state = (u = this.hass) != null && u.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(t, e, a) {
    var o;
    const s = (o = a == null ? void 0 : a[0]) == null ? void 0 : o.media, r = s == null ? void 0 : s.external_ids.find((d) => d.namespace === "tmdb");
    if (!s || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const d = await de(t, e, s.media_type, r.value);
      this.section === "overview" && this.isConnected && (this.suggestions = d.recommendations);
    } catch {
      this.suggestions = [];
    }
  }
  navigate(t) {
    var e, a, s, r, o, d, u, p;
    if (!(t === this.section && !this.selected)) {
      if (this.section === "availability" && t !== "availability" && this.availabilityRequestId++, this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.previewKey = void 0, this.section = t, this.state === "ready" && (t === "library" || t === "watchlist")) {
        const c = this.hass, y = (a = (e = this.panel) == null ? void 0 : e.config) == null ? void 0 : a.config_entry_id;
        c && y && this.loadCollectionArtwork(
          c,
          y,
          t === "library" ? this.library : this.watchlist
        );
      }
      if (this.state === "ready" && t === "overview") {
        const c = this.hass, y = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
        c && y && (this.loadCollectionArtwork(c, y, this.overviewMedia()), this.loadSuggestions(c, y, this.history));
      }
      if (this.state === "ready" && (t === "history" || t === "requests")) {
        const c = this.hass, y = (d = (o = this.panel) == null ? void 0 : o.config) == null ? void 0 : d.config_entry_id;
        c && y && this.loadCollectionArtwork(
          c,
          y,
          t === "history" ? this.history.map((b) => b.media) : this.requests.map((b) => b.media)
        );
      }
      if (this.state === "ready" && t === "availability") {
        const c = this.hass, y = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id;
        c && y && this.profileId && this.loadAvailabilityItems(c, y, this.profileId);
      }
    }
  }
  async refresh() {
    ["overview", "history", "availability", "requests"].includes(this.section) && !this.selected && (this.collectionArtworkRequestId++, this.collectionArtwork = {}), await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
  }
  overviewMedia() {
    const t = [
      ...this.history.slice(0, 5).map((e) => e.media),
      ...this.recentWatchlist.slice(0, 5).map((e) => e.media),
      ...this.recentLibrary.slice(0, 5).map((e) => e.media)
    ];
    return [...new Map(t.map((e) => [e.id, e])).values()];
  }
  async refreshCollection() {
    var a, s;
    if (this.collectionRefreshBusy) return;
    const t = this.hass, e = (s = (a = this.panel) == null ? void 0 : a.config) == null ? void 0 : s.config_entry_id;
    if (!(!t || !e)) {
      this.collectionRefreshBusy = !0, this.collectionArtworkRequestId++, this.collectionArtwork = {};
      try {
        await this.loadWorkspace(!0);
      } finally {
        this.collectionRefreshBusy = !1;
      }
    }
  }
  async loadCollectionArtwork(t, e, a) {
    const s = ++this.collectionArtworkRequestId, r = [...new Map(a.map((o) => [o.id, o])).values()].filter(
      (o) => !Object.prototype.hasOwnProperty.call(this.collectionArtwork, o.id) && o.external_ids.some((d) => d.namespace === "tmdb")
    );
    for (let o = 0; o < r.length; o += 6) {
      const d = await Promise.all(
        r.slice(o, o + 6).map(async (u) => {
          var c;
          const p = (c = u.external_ids.find((y) => y.namespace === "tmdb")) == null ? void 0 : c.value;
          if (!p) return [u.id, null];
          try {
            const y = await de(t, e, u.media_type, p);
            return [u.id, y.summary.poster_path];
          } catch {
            return [u.id, null];
          }
        })
      );
      if (s !== this.collectionArtworkRequestId || !this.isConnected) return;
      this.collectionArtwork = {
        ...this.collectionArtwork,
        ...Object.fromEntries(d)
      };
    }
  }
  collectionMediaCard(t) {
    const e = this.collectionArtwork[t.id];
    return {
      ...ee(t),
      ...e ? { poster_path: e } : {}
    };
  }
  openSidebar() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  async openMedia(t) {
    var d, u, p;
    this.previewKey = void 0, this.selected = t, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.selectedJellyseerr = void 0, this.selectedJellyseerrError = void 0, this.selectedJellyseerrState = "idle", this.notice = "", this.detailState = "loading";
    const e = ++this.detailRequestId, a = this.hass, s = (u = (d = this.panel) == null ? void 0 : d.config) == null ? void 0 : u.config_entry_id, r = this.profileId;
    if (!a || !s || !r || !a.connected) {
      this.detailState = "error";
      return;
    }
    const o = ((p = t.external_ids) == null ? void 0 : p.find((c) => c.namespace === "tmdb")) ?? (t.external_id ? { namespace: "tmdb", value: t.external_id } : void 0);
    try {
      let c = t.id;
      if (!c && o) {
        const $ = await ce(a, s, r, t.media_type, o);
        $.media && (c = $.media.id);
      }
      const y = c ? vt(a, s, r, c) : Promise.resolve(void 0), b = o ? de(a, s, t.media_type, o.value).catch(() => {
      }) : Promise.resolve(void 0), g = o ? he(a, s, t.media_type, o.value).then(($) => ({ availability: $ })).catch(() => ({ error: "Availability could not be checked. Try refreshing." })) : Promise.resolve({}), x = o ? W(
        a,
        s,
        r,
        t.media_type,
        o.value
      ).then(($) => ({ status: $ })).catch(() => ({ error: "Jellyseerr is unavailable. Local CineTrack tracking is unaffected." })) : Promise.resolve({}), [v, w, k, C] = await Promise.all([
        y,
        b,
        g,
        x
      ]);
      if (e !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = v, this.metadataDetails = w, k.availability ? (this.selectedAvailability = k.availability, this.selectedAvailabilityState = "ready") : k.error && (this.selectedAvailabilityError = k.error, this.selectedAvailabilityState = "error"), C.status ? (this.selectedJellyseerr = C.status, this.selectedJellyseerrState = C.status.configured ? "ready" : "unconfigured") : C.error && (this.selectedJellyseerrError = C.error, this.selectedJellyseerrState = "error"), this.detailState = "ready", o && !w && (this.notice = "TMDB details are unavailable. Your local tracking data is still available.");
    } catch {
      if (e !== this.detailRequestId || !this.isConnected) return;
      this.detailState = "error";
    }
  }
  cancelPendingSearch() {
    this.searchTimer && clearTimeout(this.searchTimer), this.searchTimer = void 0, this.searchRequestId++;
  }
  updateSearchQuery(t, e = !1) {
    this.discoverQuery = t, this.cancelPendingSearch(), this.searchResults = void 0, this.searchPage = 1, this.previewKey = void 0, this.searchError = "", t.trim() ? (this.searchState = "loading", e || (this.searchTimer = setTimeout(() => {
      this.search();
    }, 350))) : this.searchState = "idle";
  }
  changeDiscoverType(t) {
    this.discoverType !== t && (this.discoverType = t, this.search());
  }
  async refreshDiscover() {
    this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, await Promise.all([this.loadWorkspace(!0), this.search()]);
  }
  async search(t, e = 1) {
    var u, p;
    t == null || t.preventDefault(), this.cancelPendingSearch();
    const a = this.searchRequestId, s = this.discoverQuery.trim(), r = this.hass, o = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id;
    if (!s || !r || !o || !r.connected) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.previewKey = void 0, this.searchError = "", this.searchPage = e;
    const d = this.discoverType;
    try {
      const c = await ti(r, o, d, s, e);
      if (a !== this.searchRequestId || !this.isConnected) return;
      this.searchResults = c, this.searchState = "ready";
    } catch {
      if (a !== this.searchRequestId || !this.isConnected) return;
      this.searchError = "TMDB search failed. Check your connection and try again.", this.searchState = "error";
    }
  }
  async searchJellyseerrCatalog(t) {
    var r, o;
    t == null || t.preventDefault();
    const e = this.jellyseerrQuery.trim(), a = this.hass, s = (o = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : o.config_entry_id;
    if (!e || !a || !s) {
      this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle";
      return;
    }
    this.jellyseerrSearchState = "loading", this.jellyseerrSearchError = "";
    try {
      const d = await Xt(a, s, e);
      this.jellyseerrSearchResults = d.items, this.jellyseerrSearchState = d.configured ? "ready" : "unconfigured";
    } catch {
      this.jellyseerrSearchError = "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.", this.jellyseerrSearchState = "error";
    }
  }
  async refreshRequestStatus(t) {
    var s, r;
    const e = this.hass, a = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
    if (!(!e || !a || !this.profileId || this.busy)) {
      this.busy = !0;
      try {
        const o = await ue(e, a, this.profileId, t);
        this.notice = o.removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.", this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
      } catch {
        this.notice = "Could not confirm the request status. Check Jellyseerr before retrying.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async deleteRequest(t) {
    var r, o;
    const e = this.hass, a = (o = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : o.config_entry_id, s = this.profileId;
    if (!(!e || !a || !s || !this.overview || this.busy) && window.confirm(`Cancel the request for ${t.media.title} in Jellyseerr and remove its CineTrack record? This may affect other users.`)) {
      this.busy = !0;
      try {
        await ii(e, a, s, this.overview.revision, t.request.id), this.notice = "The request was removed from Jellyseerr and CineTrack.", this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
      } catch {
        this.notice = "Could not confirm request removal. Refresh its status or check Jellyseerr before trying again.";
      } finally {
        this.busy = !1;
      }
    }
  }
  onSelectMedia(t) {
    const e = t.detail;
    e != null && e.media && this.openMedia(e.media);
  }
  mediaKey(t) {
    return `${t.media_type}:${t.external_id ?? t.id ?? ""}`;
  }
  isUpcoming(t) {
    const e = t.release_date;
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e)) return !1;
    const a = /* @__PURE__ */ new Date(`${e}T00:00:00Z`);
    return !Number.isFinite(a.getTime()) || a.toISOString().slice(0, 10) !== e ? !1 : e > se((/* @__PURE__ */ new Date()).toISOString()).slice(0, 10);
  }
  matchesMedia(t, e) {
    return t.media_type === e.media_type && (t.id === e.id || !!(e.external_id && t.external_ids.some(
      (a) => a.namespace === "tmdb" && a.value === e.external_id
    )));
  }
  requestInfo(t) {
    const e = this.requestChecks[this.mediaKey(t)], a = this.requests.find((o) => o.request.provider === "jellyseerr" && this.matchesMedia(o.media, t));
    let s, r = !1;
    if (e && typeof e != "string" && e.configured ? e.local_request_status === "unknown" ? (s = "unknown", r = !0) : e.library_status === "available" ? s = "available" : e.library_status === "partially_available" ? s = "partially available" : e.request_status && e.request_status !== "declined" ? s = e.request_status : e.library_status === "processing" || e.library_status === "pending" ? s = e.library_status === "processing" ? "being added" : "pending in media server" : (s = e.local_request_status, r = !!s) : (s = a == null ? void 0 : a.request.status, r = !!s), s && !["declined", "failed"].includes(s))
      return { label: `${r ? "Last CineTrack request" : "Jellyseerr"}: ${s}`, uncertain: s === "unknown" };
    if (e === "error") return { label: "Jellyseerr status unavailable", uncertain: !0 };
  }
  async inspectMedia(t) {
    var u, p;
    const { media: e } = t.detail, a = this.mediaKey(e), s = this.hass, r = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id, o = this.profileId;
    if (this.isUpcoming(e) || !e.external_id || !(s != null && s.connected) || !r || !o || this.jellyseerrUnconfigured || this.requestChecks[a]) return;
    const d = this.requestCheckGeneration;
    this.requestChecks = { ...this.requestChecks, [a]: "loading" };
    try {
      let c = await W(s, r, o, e.media_type, e.external_id);
      if (d !== this.requestCheckGeneration || !this.isConnected) return;
      if (c.configured && c.local_request_id && !c.request_status) {
        const y = await ue(s, r, o, c.local_request_id);
        if (d !== this.requestCheckGeneration || !this.isConnected) return;
        y.changed && (await this.loadWorkspace(!0), c = await W(s, r, o, e.media_type, e.external_id));
      }
      if (d !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [a]: c }, c.configured || (this.jellyseerrUnconfigured = !0);
    } catch {
      if (d !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [a]: "error" }, this.notice = "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.";
    }
  }
  celebrateQuickAction(t, e) {
    this.animationTimer && clearTimeout(this.animationTimer), this.animatedQuickAction = { key: this.mediaKey(t), action: e }, this.animationTimer = setTimeout(() => {
      this.animatedQuickAction = void 0;
    }, 700);
  }
  async handleQuickAction(t) {
    var c, y, b;
    const { media: e, action: a } = t.detail;
    if (this.busy || a !== "watchlist" && this.isUpcoming(e)) return;
    if (a === "log") {
      this.quickLogMedia = e, this.quickLogResult = "form", this.quickLogMessage = "";
      return;
    }
    const s = this.hass, r = (y = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : y.config_entry_id, o = this.profileId;
    if (!s || !r || !o || !s.connected) {
      this.notice = "Home Assistant is disconnected. Reconnect and try again.";
      return;
    }
    this.busy = !0, this.notice = "";
    let d = !1, u = !1;
    const p = a === "watchlist" ? this.watchlist.find((g) => this.matchesMedia(g, e)) : void 0;
    try {
      if (a === "request") {
        if (!e.external_id) throw new Error("Missing TMDB reference");
        if (!(await W(s, r, o, e.media_type, e.external_id)).configured) {
          this.notice = "Jellyseerr is not configured. Configure it in CineTrack options to request titles.";
          return;
        }
      }
      let g;
      if (p) {
        if (!e.external_id) throw new Error("Missing TMDB reference");
        const x = await ce(s, r, o, e.media_type, {
          namespace: "tmdb",
          value: e.external_id
        });
        if (!x.media || x.media.id !== p.id) throw new Error("Watchlist changed");
        g = { mediaId: x.media.id, revision: x.revision };
      } else
        g = await this.resolveLocalMedia(s, r, o, e);
      if (a === "watchlist")
        await S(s, p ? "collection/remove" : "watchlist/add", r, o, g.revision, {
          media_id: g.mediaId,
          ...p ? { kind: "watchlist" } : {}
        }), this.notice = p ? `${e.title} was removed from your watchlist.` : `${e.title} is on your watchlist.`, u = !0;
      else {
        d = !0;
        const v = ((b = (await gt(s, r, o, g.revision, g.mediaId)).value) == null ? void 0 : b.status) ?? "unknown";
        this.notice = v === "unknown" ? "The request outcome is unknown. Check Requests and refresh its status before trying again." : `Jellyseerr request status for ${e.title}: ${v}.`, u = ["pending", "approved", "available"].includes(v);
      }
      this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0), u && this.celebrateQuickAction(e, a);
    } catch {
      this.notice = a === "request" ? d ? "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying." : "Jellyseerr could not be reached or the title could not be prepared. No request was submitted." : "Could not update your watchlist. Refresh and try again.";
    } finally {
      this.busy = !1;
    }
  }
  async saveQuickLog(t) {
    var p, c;
    const e = this.quickLogMedia, a = this.hass, s = (c = (p = this.panel) == null ? void 0 : p.config) == null ? void 0 : c.config_entry_id, r = this.profileId;
    if (!e || !a || !s || !r || this.busy) return;
    const o = t.detail;
    this.busy = !0, this.quickLogMessage = "";
    let d = !1, u = !1;
    try {
      const y = await this.resolveLocalMedia(a, s, r, e), b = await vt(a, s, r, y.mediaId);
      d = !0;
      const g = await S(a, "viewing/record", s, r, b.revision, {
        media_id: y.mediaId,
        watched_at: o.watchedAt,
        ...o.season !== void 0 ? { season: o.season, episode: o.episode } : {}
      });
      u = !0, this.quickLogResult = "saved", this.quickLogMessage = "Viewing saved in CineTrack.", o.rating !== void 0 && (await S(a, b.rating ? "rating/update" : "rating/set", s, r, g.revision, {
        media_id: y.mediaId,
        value: o.rating
      }), this.quickLogMessage = "Viewing and personal rating saved in CineTrack."), await this.loadWorkspace();
    } catch {
      u ? (this.quickLogMessage = "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again.", await this.loadWorkspace()) : d ? (this.quickLogResult = "uncertain", this.quickLogMessage = "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.") : this.quickLogMessage = "Could not prepare this title for logging. Check the connection and try again.";
    } finally {
      this.busy = !1;
    }
  }
  async handleTrackingAction(t) {
    var o, d, u, p, c, y, b, g, x;
    const e = t.detail;
    if (!e || !this.selected || this.busy) return;
    if (e.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (e.action === "request-refresh") {
      const v = e.requestId, w = this.hass, k = (d = (o = this.panel) == null ? void 0 : o.config) == null ? void 0 : d.config_entry_id;
      if (typeof v != "string" || !w || !k || !this.profileId) return;
      this.busy = !0;
      try {
        const $ = (await ue(w, k, this.profileId, v)).removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.";
        await this.loadWorkspace(), this.selected && await this.openMedia(this.selected), this.notice = $;
      } catch {
        this.notice = "Could not confirm the request status. Do not retry until Jellyseerr has been checked.";
      } finally {
        this.busy = !1;
      }
      return;
    }
    if (e.action === "collection" && e.present === !1 && !window.confirm(
      `Remove ${this.selected.title} from your ${e.kind}? Viewing history and ratings will remain.`
    ) || e.action === "remove-viewing" && !window.confirm("Remove this viewing session? This cannot be undone.") || e.action === "rating" && e.value === 0 && !window.confirm("Remove your personal rating?")) return;
    const a = this.hass, s = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id, r = this.profileId;
    if (!(!a || !s || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (e.action === "collection") {
          const v = e.kind, w = await this.ensureLocalMedia(a, s, r);
          e.present === !0 ? await S(
            a,
            `${v}/add`,
            s,
            r,
            w.revision,
            { media_id: w.mediaId }
          ) : await S(
            a,
            "collection/remove",
            s,
            r,
            this.overview.revision,
            { media_id: w.mediaId, kind: v }
          );
        } else if (e.action === "request") {
          const v = await this.ensureLocalMedia(a, s, r), k = ((c = (await gt(
            a,
            s,
            r,
            v.revision,
            v.mediaId
          )).value) == null ? void 0 : c.status) ?? "unknown";
          this.notice = k === "unknown" ? "The request outcome is unknown. Refresh its status before trying again." : `Jellyseerr request status: ${k}.`;
        } else if (e.action === "rating") {
          const v = this.localDetails;
          if (!v) throw new Error("Missing local media");
          const w = v.media.id;
          if (e.value === 0)
            await S(
              a,
              "rating/remove",
              s,
              r,
              this.overview.revision,
              { media_id: w }
            );
          else {
            const k = v.rating ? "rating/update" : "rating/set";
            await S(
              a,
              k,
              s,
              r,
              this.overview.revision,
              { media_id: w, value: e.value }
            );
          }
        } else if (e.action === "record-viewing") {
          const v = await this.ensureLocalMedia(a, s, r);
          await S(
            a,
            "viewing/record",
            s,
            r,
            v.revision,
            {
              media_id: v.mediaId,
              watched_at: e.watchedAt,
              ...e.season !== void 0 ? { season: e.season, episode: e.episode } : {}
            }
          );
        } else if (e.action === "progress") {
          const v = (y = this.localDetails) == null ? void 0 : y.media.id;
          if (!v) throw new Error("Missing local media");
          await S(
            a,
            "progress/set",
            s,
            r,
            this.overview.revision,
            { media_id: v, season: e.season, episode: e.episode }
          );
        } else if (e.action === "edit-viewing") {
          if (!((b = this.localDetails) == null ? void 0 : b.media.id)) throw new Error("Missing local media");
          await S(
            a,
            "viewing/update",
            s,
            r,
            this.overview.revision,
            { viewing_id: e.viewingId, watched_at: e.watchedAt }
          );
        } else if (e.action === "remove-viewing") {
          if (!((g = this.localDetails) == null ? void 0 : g.media.id)) throw new Error("Missing local media");
          await S(
            a,
            "viewing/remove",
            s,
            r,
            this.overview.revision,
            { viewing_id: e.viewingId }
          );
        }
        this.notice = e.action === "record-viewing" && ((x = this.selected) == null ? void 0 : x.media_type) === "movie" ? "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there." : "Your changes have been saved.", await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = e.action === "request" ? "Could not confirm the Jellyseerr request. Refresh request status before retrying." : "Could not save your change. Your data may have changed; refresh and try again.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async ensureLocalMedia(t, e, a) {
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    return this.resolveLocalMedia(t, e, a, this.selected);
  }
  async resolveLocalMedia(t, e, a, s) {
    var u;
    const r = ((u = s.external_ids) == null ? void 0 : u.find((p) => p.namespace === "tmdb")) ?? (s.external_id ? { namespace: "tmdb", value: s.external_id } : void 0);
    if (!r) throw new Error("A provider reference is required for this title");
    const o = await ce(
      t,
      e,
      a,
      s.media_type,
      r
    );
    if (o.media) return { mediaId: o.media.id, revision: o.revision };
    const d = await S(
      t,
      "media/create",
      e,
      a,
      o.revision,
      {
        title: s.title,
        media_type: s.media_type,
        external_ids: [r]
      }
    );
    if (!d.value) throw new Error("Media creation returned no record");
    return { mediaId: d.value.id, revision: d.revision };
  }
  async refreshSelectedAvailability() {
    var r, o, d;
    if (!this.selected) return;
    const t = ((r = this.selected.external_ids) == null ? void 0 : r.find((u) => u.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), e = this.hass, a = (d = (o = this.panel) == null ? void 0 : o.config) == null ? void 0 : d.config_entry_id;
    if (!t || !e || !a || !e.connected) return;
    const s = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const u = await he(
        e,
        a,
        this.selected.media_type,
        t.value,
        !0
      );
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = u, this.selectedAvailabilityState = "ready";
    } catch {
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = "Availability could not be refreshed. Try again later.", this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(t, e, a) {
    const s = ++this.availabilityRequestId;
    this.availabilityChecks = {}, this.availabilityServerChecks = {};
    const r = this.requests.filter(
      (d) => ["pending", "approved", "available", "unknown"].includes(d.request.status)
    ), o = [...new Map(
      [...this.library, ...this.watchlist, ...r.map((d) => d.media)].map((d) => [d.id, d])
    ).values()];
    this.availabilityMedia = o, this.availabilityState = "ready", this.loadCollectionArtwork(t, e, o), this.loadAvailabilityStatuses(t, e, a, o, s);
  }
  async loadAvailabilityStatuses(t, e, a, s, r) {
    let o = !1;
    const d = s.filter((u) => u.external_ids.some((p) => p.namespace === "tmdb"));
    for (let u = 0; u < d.length; u += 4) {
      if (r !== this.availabilityRequestId || !this.isConnected) return;
      const p = d.slice(u, u + 4);
      if (await Promise.all(p.map(async (c) => {
        await Promise.all([
          this.checkAvailability(c),
          o ? Promise.resolve() : this.checkAvailabilityServer(t, e, a, c, r)
        ]);
      })), r !== this.availabilityRequestId || !this.isConnected) return;
      p.some((c) => {
        const y = this.availabilityServerChecks[c.id];
        return y && typeof y != "string" && !y.configured;
      }) && (o = !0);
    }
  }
  async checkAvailabilityServer(t, e, a, s, r) {
    const o = s.external_ids.find((u) => u.namespace === "tmdb");
    if (!o) return;
    const d = (this.availabilityServerCheckIds.get(s.id) ?? 0) + 1;
    this.availabilityServerCheckIds.set(s.id, d), this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: "loading" };
    try {
      const u = await W(t, e, a, s.media_type, o.value);
      if (r !== this.availabilityRequestId || this.availabilityServerCheckIds.get(s.id) !== d || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: u };
    } catch {
      if (r !== this.availabilityRequestId || this.availabilityServerCheckIds.get(s.id) !== d || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: "error" };
    }
  }
  async refreshAvailabilityRow(t, e) {
    var o, d;
    const a = this.hass, s = (d = (o = this.panel) == null ? void 0 : o.config) == null ? void 0 : d.config_entry_id, r = this.profileId;
    !a || !s || !r || await Promise.all([
      this.checkAvailability(t, e),
      this.checkAvailabilityServer(a, s, r, t, this.availabilityRequestId)
    ]);
  }
  async checkAvailability(t, e = !1) {
    var u, p;
    const a = t.external_ids.find((c) => c.namespace === "tmdb"), s = this.hass, r = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id;
    if (!a || !s || !r || !s.connected) return;
    const o = this.availabilityRequestId, d = (this.availabilityCheckIds.get(t.id) ?? 0) + 1;
    this.availabilityCheckIds.set(t.id, d), this.availabilityChecks = {
      ...this.availabilityChecks,
      [t.id]: { state: "loading" }
    };
    try {
      const c = await he(
        s,
        r,
        t.media_type,
        a.value,
        e
      );
      if (o !== this.availabilityRequestId || this.availabilityCheckIds.get(t.id) !== d || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [t.id]: { state: "ready", availability: c }
      };
    } catch {
      if (o !== this.availabilityRequestId || this.availabilityCheckIds.get(t.id) !== d || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [t.id]: { state: "error" }
      };
    }
  }
  async onHistoryRemove(t) {
    var r, o;
    const e = t.detail;
    if (!(e != null && e.viewingId) || !this.overview || !this.profileId || !window.confirm("Remove this viewing session? This cannot be undone.")) return;
    const a = this.hass, s = (o = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : o.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await S(
          a,
          "viewing/remove",
          s,
          this.profileId,
          this.overview.revision,
          { viewing_id: e.viewingId }
        ), this.notice = "Viewing session removed.", await this.loadWorkspace();
      } catch {
        this.notice = "Could not remove the viewing. Refresh and try again.";
      } finally {
        this.historyBusy = !1;
      }
    }
  }
  async onHistoryEdit(t) {
    var r, o;
    const e = t.detail;
    if (!(e != null && e.viewingId) || !this.overview || !this.profileId) return;
    const a = this.hass, s = (o = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : o.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await S(
          a,
          "viewing/update",
          s,
          this.profileId,
          this.overview.revision,
          { viewing_id: e.viewingId, watched_at: e.watchedAt }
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
      const s = this.history.some((o) => o.media.id === a.id), r = a.media_type === "movie" ? s : this.history.some(
        (o) => o.media.id === a.id && o.viewing.season === null && o.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), e = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((a, s) => [a.media.id, s])
    );
    return t.sort((a, s) => this.sortOrder === "title" ? a.title.localeCompare(s.title) : this.sortOrder === "type" ? a.media_type.localeCompare(s.media_type) || a.title.localeCompare(s.title) : (e.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (e.get(s.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(t) {
    return this.section === "watchlist" ? "Watchlist" : t.media_type === "tv" ? this.history.some(
      (e) => e.media.id === t.id && e.viewing.season === null && e.viewing.episode === null
    ) ? "Watched" : this.history.some((e) => e.media.id === t.id) ? "Episode logged" : "Unstarted" : this.history.some((e) => e.media.id === t.id) ? "Watched" : "Unwatched";
  }
  cardFromSummary(t) {
    return St(t);
  }
  renderState(t, e, a, s = !1) {
    return l`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${t}></ha-icon></div>
      <div><h2>${e}</h2><p class="muted">${a}</p></div>
      ${s ? l`<button class="retry" @click=${this.refresh}>${_(this.hass, "Try again")}</button>` : h}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return h;
    const t = (r) => _(this.hass, r), e = this.overview.counts, a = [
      { label: t("In your library"), value: e.library, icon: "mdi:movie-open-outline" },
      { label: t("On your watchlist"), value: e.watchlist, icon: "mdi:bookmark-outline" },
      { label: t("Titles watched"), value: e.watched, icon: "mdi:check-circle-outline" },
      { label: t("Viewing sessions"), value: e.viewings, icon: "mdi:history" }
    ], s = this.history.slice(0, 5);
    return l`
      <div class="summary">${a.map((r) => l`<div class="stat"><ha-icon icon=${r.icon}></ha-icon><strong>${r.value}</strong><span>${r.label}</span></div>`)}</div>
      <div class="subhead"><h2>${t("Recently watched")}</h2><button @click=${() => this.navigate("history")}>${t("All history")}</button></div>
      ${s.length ? l`<div class="rail">${s.map((r) => l`<cinetrack-media-tile .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${r.viewing.diary_date ?? new Date(r.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${t("Your viewing history will show up here after your first viewing.")}</div>`}
      <div class="subhead"><h2>${t("Watchlist highlights")}</h2><button @click=${() => this.navigate("watchlist")}>${t("View watchlist")}</button></div>
      ${this.recentWatchlist.length ? l`<div class="rail">${this.recentWatchlist.slice(0, 5).map((r) => l`<cinetrack-media-tile .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${new Date(r.added_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${t("Your watchlist is empty. Search for a title in Discover to add one.")}</div>`}
      <div class="subhead"><h2>${t("Recently added")}</h2><button @click=${() => this.navigate("library")}>${t("Open library")}</button></div>
      ${this.recentLibrary.length ? l`<div class="rail">${this.recentLibrary.slice(0, 5).map((r) => l`<cinetrack-media-tile .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${new Date(r.added_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${t("Your library is empty. Add a title from Discover to get started.")}</div>`}
      ${this.suggestions.length ? l`<div class="subhead"><h2>${t("Suggested for you")}</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((r) => l`<cinetrack-media-tile .media=${this.cardFromSummary(r)} .posterOnly=${!0} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : h}
      ${this.suggestions.length || this.overviewMedia().some((r) => r.external_ids.some((o) => o.namespace === "tmdb")) ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${U} alt="The Movie Database" loading="lazy"></a> · ${B} Poster images load from TMDB's image host and may disclose your IP address to it.</p>` : h}
    `;
  }
  renderCollection() {
    const t = this.filteredMedia();
    return l`
      <div class="toolbar collection-toolbar">
        <form class="discover-search collection-search" @submit=${(e) => e.preventDefault()}>
          <label for="collection-search">Search this collection</label>
          <div class="search-field">
            <input id="collection-search" type="search" .value=${this.filterQuery}
              @input=${(e) => {
      this.filterQuery = e.target.value;
    }}
              placeholder="Search by title">
            ${this.filterQuery ? l`<button type="button" aria-label="Clear search" title="Clear search"
              @click=${() => {
      var e, a;
      this.filterQuery = "", (a = (e = this.shadowRoot) == null ? void 0 : e.querySelector("#collection-search")) == null || a.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : h}
            <button type="submit" aria-label="Search collection" title="Search collection"><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </form>
        <button type="button" class="action collection-refresh refresh-control" aria-label="Refresh collection" title="Refresh collection"
          ?disabled=${this.collectionRefreshBusy} @click=${this.refreshCollection}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <label>Type<select .value=${this.filterType} @change=${(e) => {
      this.filterType = e.target.value;
    }}><option value="all">All titles</option><option value="movie">Movies</option><option value="tv">TV shows</option></select></label>
        ${this.section === "library" ? l`<label>Viewing status<select .value=${this.filterStatus} @change=${(e) => {
      this.filterStatus = e.target.value;
    }}><option value="all">All</option><option value="watched">Watched</option><option value="unwatched">Unwatched</option></select></label>` : h}
        <label>Sort<select .value=${this.sortOrder} @change=${(e) => {
      this.sortOrder = e.target.value;
    }}><option value="recent">Recently added</option><option value="title">Title</option><option value="type">Media type</option></select></label>
      </div>
      ${t.length ? l`<div class="media-grid">${t.map((e) => l`<cinetrack-media-tile .media=${this.collectionMediaCard(e)} .posterOnly=${!0} status=${this.statusFor(e)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover."}</div>`}
    `;
  }
  renderDiscover() {
    var t, e;
    return l`
      <form class="search-form discover-form" @submit=${(a) => this.search(a)}>
        <div class="discover-search">
          <label for="discover-search">Search movies and shows</label>
          <div class="search-field">
            <input id="discover-search" type="search" maxlength="500" .value=${this.discoverQuery}
              @input=${(a) => this.updateSearchQuery(a.target.value, a.isComposing)}
              @compositionend=${(a) => this.updateSearchQuery(a.target.value)}
              placeholder="Search by title">
            ${this.discoverQuery ? l`<button type="button" aria-label="Clear search" title="Clear search"
              @click=${() => {
      var a, s;
      this.updateSearchQuery(""), (s = (a = this.shadowRoot) == null ? void 0 : a.querySelector("#discover-search")) == null || s.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : h}
            <button type="submit" aria-label="Search" title="Search"><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </div>
        <button type="button" class="action discover-refresh refresh-control" aria-label="Refresh search and library" title="Refresh search and library" @click=${this.refreshDiscover}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <div class="search-type" role="group" aria-label="Media type">
          <button type="button" aria-pressed=${this.discoverType === "movie"} @click=${() => this.changeDiscoverType("movie")}><ha-icon icon="mdi:movie-open-outline" aria-hidden="true"></ha-icon>Movies</button>
          <button type="button" aria-pressed=${this.discoverType === "tv"} @click=${() => this.changeDiscoverType("tv")}><ha-icon icon="mdi:television" aria-hidden="true"></ha-icon>TV shows</button>
        </div>
      </form>
      ${this.searchState === "loading" ? this.renderState("mdi:loading", "Searching TMDB", "Looking for matching titles.") : h}
      ${this.searchState === "error" ? l`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.search()}>Try again</button></div>` : h}
      ${this.searchState === "ready" && ((t = this.searchResults) != null && t.items.length) ? l`<div class="media-grid discover-grid">${this.searchResults.items.map((a) => {
      var r;
      const s = this.cardFromSummary(a);
      return l`<cinetrack-media-tile .media=${s} .quickActions=${!0}
              .preview=${this.previewKey === this.mediaKey(s)} .busy=${this.busy}
              .inWatchlist=${this.watchlist.some((o) => this.matchesMedia(o, s))}
              .upcoming=${this.isUpcoming(s)} .requestInfo=${this.requestInfo(s)}
              .animateAction=${((r = this.animatedQuickAction) == null ? void 0 : r.key) === this.mediaKey(s) ? this.animatedQuickAction.action : void 0}
              @inspect-media=${this.inspectMedia}
              @preview-media=${(o) => {
        this.previewKey = this.mediaKey(s), this.inspectMedia(o);
      }}
              @quick-action=${this.handleQuickAction}
              @select-media=${this.onSelectMedia}></cinetrack-media-tile>`;
    })}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>Previous</button><span>Page ${this.searchResults.page} of ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>Next</button></div>` : h}
      ${this.searchState === "ready" && !((e = this.searchResults) != null && e.items.length) ? l`<div class="empty">No results found. Try another title.</div>` : h}
      ${this.searchState === "idle" ? l`<div class="empty">Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.</div>` : h}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${U} alt="The Movie Database" loading="lazy"></a> · ${B} Poster images load from TMDB's image host and may disclose your IP address to it.</p>
    `;
  }
  renderHistory() {
    const t = /* @__PURE__ */ new Set();
    return l`
      <cinetrack-letterboxd-import .hass=${this.hass}
        .entryId=${this.entryId} .profileId=${this.profileId}
        @diary-imported=${(e) => {
      this.notice = `Imported ${e.detail.count} viewing sessions. Personal ratings were not changed.`, this.loadWorkspace();
    }}></cinetrack-letterboxd-import>
      ${this.history.length ? l`<div class="history-list">${this.history.map((e) => {
      const a = !t.has(e.media.id);
      return t.add(e.media.id), l`<cinetrack-viewing-row .item=${e} .hass=${this.hass}
            .posterPath=${this.collectionArtwork[e.media.id]} .lastLogged=${a}
            .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`;
    })}</div>` : l`<div class="empty">No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.</div>`}
      ${this.renderPosterAttribution(this.history.map((e) => e.media))}
    `;
  }
  renderPosterAttribution(t) {
    return t.some((e) => e.external_ids.some((a) => a.namespace === "tmdb")) ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${U} alt="The Movie Database" loading="lazy"></a> · ${B} Poster images load from TMDB's image host and may disclose your IP address to it.</p>` : h;
  }
  renderRequests() {
    const t = (e) => ({
      pending: "Pending approval",
      approved: "Approved · not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    })[e];
    return l`
      <section class="request-search">
        <h2>Search Jellyseerr</h2>
        <p class="muted">Search Jellyseerr's catalog and see whether a title is already in your media server library.</p>
        <form class="search-form" @submit=${(e) => this.searchJellyseerrCatalog(e)}>
          <label>Search movies and TV shows
            <input type="search" required maxlength="200" .value=${this.jellyseerrQuery}
              @input=${(e) => {
      this.jellyseerrQuery = e.target.value;
    }}>
          </label>
          <button type="submit" class="action" ?disabled=${this.jellyseerrSearchState === "loading"}>
            ${this.jellyseerrSearchState === "loading" ? "Searching…" : "Search Jellyseerr"}
          </button>
        </form>
        ${this.jellyseerrSearchState === "unconfigured" ? l`<p class="empty">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : h}
        ${this.jellyseerrSearchState === "error" ? l`<p class="empty error" role="alert">${this.jellyseerrSearchError}</p>` : h}
        ${this.jellyseerrSearchState === "ready" && this.jellyseerrSearchResults.length ? l`<div class="media-grid">${this.jellyseerrSearchResults.map((e) => {
      const a = e.library_status === "available" ? "Available in library" : e.library_status === "partially_available" ? "Partially available" : e.library_status === "processing" ? "Being added" : e.request_status ? `Request ${e.request_status}` : "Not in library";
      return l`<cinetrack-media-tile
              .media=${{
        media_type: e.media_type,
        title: e.title,
        overview: e.overview,
        release_date: e.release_date,
        poster_path: e.poster_path,
        external_id: e.external_id
      }}
              status=${a}
              @select-media=${this.onSelectMedia}
            ></cinetrack-media-tile>`;
    })}</div>` : this.jellyseerrSearchState === "ready" ? l`<p class="empty">No Jellyseerr results found.</p>` : h}
      </section>
      <div class="subhead"><h2>Your requests</h2></div>
      ${this.requests.length ? l`<div class="availability-list">${this.requests.map((e) => l`
          <article class="availability-card">
            <cinetrack-row-poster .mediaType=${e.media.media_type} .posterPath=${this.collectionArtwork[e.media.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(ee(e.media))}>
                ${e.media.title}
              </button>
              <p>${e.request.request_type === "movie" ? "Movie" : "TV show"} · ${t(e.request.status)}</p>
              <p>Created ${F(this.hass, e.request.created_at)}</p>
            </div>
            <div class="request-actions">
              <button class="action refresh-control" aria-label="Refresh request for ${e.media.title}" title="Refresh request" ?disabled=${this.busy}
                @click=${() => this.refreshRequestStatus(e.request.id)}><ha-icon icon="mdi:refresh"></ha-icon></button>
              <button class="action" aria-label="Delete request for ${e.media.title}" title="Delete request" ?disabled=${this.busy}
                @click=${() => this.deleteRequest(e)}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
            </div>
          </article>
        `)}</div>` : l`<p class="empty">No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.</p>`}
      ${this.renderPosterAttribution(this.requests.map((e) => e.media))}
    `;
  }
  availabilitySummary(t, e) {
    return t.external_ids.some((s) => s.namespace === "tmdb") ? e ? e.state === "loading" ? "Checking availability…" : e.state === "error" ? "Could not check availability" : ye(e.availability) ? `Last checked ${F(this.hass, e.availability.fetched_at)}; refresh to confirm` : e.availability.providers.some((s) => s.included_in_subscription) ? `Available through your subscription in ${e.availability.region}` : `No matching subscriptions in ${e.availability.region}` : "Availability not yet checked" : "No TMDB reference";
  }
  availabilityMatchesFilter(t) {
    if (this.availabilityQuery && !t.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const e = this.availabilityChecks[t.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "unavailable") return (e == null ? void 0 : e.state) === "error";
    if (!e || e.state !== "ready" || ye(e.availability)) return !1;
    const a = e.availability.providers.some((s) => s.included_in_subscription);
    return this.availabilityFilter === "my-subscriptions" ? a : !a;
  }
  renderAvailability() {
    if (this.availabilityState === "loading")
      return this.renderState("mdi:loading", "Loading titles", "Getting your local CineTrack titles.");
    if (this.availabilityState === "error")
      return this.renderState("mdi:alert-circle-outline", "Could not load titles", "Your local titles could not be loaded. Try again.", !0);
    const t = this.availabilityMedia.filter((a) => this.availabilityMatchesFilter(a)), e = [
      ["all", "All titles"],
      ["my-subscriptions", "My subscriptions"],
      ["no-matching", "No matching subscriptions"],
      ["unavailable", "Availability check failed"]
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
          ${e.map(([a, s]) => l`<option value=${a} ?selected=${a === this.availabilityFilter}>${s}</option>`)}
        </select></label>
      </div>
      ${t.length ? l`<div class="availability-list">
        ${t.map((a) => {
      const s = this.availabilityChecks[a.id], r = a.external_ids.some((v) => v.namespace === "tmdb"), o = (s == null ? void 0 : s.state) === "ready", d = (s == null ? void 0 : s.state) === "ready" || (s == null ? void 0 : s.state) === "error", u = (s == null ? void 0 : s.state) === "loading" ? "Checking availability" : o ? "Refresh availability" : (s == null ? void 0 : s.state) === "error" ? "Retry availability" : r ? "Check availability" : "No TMDB ID", p = this.availabilityServerChecks[a.id], c = p && typeof p != "string" && p.configured ? p : void 0, y = this.requests.find(
        (v) => v.media.id === a.id && ["pending", "approved", "available", "unknown"].includes(v.request.status)
      ), b = c != null && c.request_status && c.request_status !== "declined" ? `Jellyseerr request: ${c.request_status}` : y ? `Last recorded request: ${y.request.status}` : void 0, g = (c == null ? void 0 : c.library_status) === "available" ? "Available on media server" : (c == null ? void 0 : c.library_status) === "partially_available" ? "Partially available on media server" : (c == null ? void 0 : c.library_status) === "processing" ? "Processing on media server" : (c == null ? void 0 : c.library_status) === "pending" ? "Pending on media server" : c && (!c.library_status || c.library_status === "unknown") ? "Media server status unknown" : p === "error" ? "Jellyseerr status unavailable" : void 0, x = (s == null ? void 0 : s.state) === "ready" ? s.availability.providers.filter((v) => v.included_in_subscription) : [];
      return l`<article class="availability-card">
            <cinetrack-row-poster .mediaType=${a.media_type} .posterPath=${this.collectionArtwork[a.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(ee(a))}>${a.title}</button>
              <p>${a.media_type === "movie" ? "Movie" : "TV show"} · ${this.availabilitySummary(a, s)}</p>
              ${b || g ? l`<div class="availability-badges">
                ${b ? l`<span class="availability-badge" title=${b}><ha-icon icon="mdi:download-outline"></ha-icon>${b}</span>` : h}
                ${g ? l`<span class="availability-badge" title="${g} (via Jellyseerr)"><ha-icon icon=${p === "error" || (c == null ? void 0 : c.library_status) === "unknown" || c && !c.library_status ? "mdi:alert-circle-outline" : "mdi:play-network-outline"}></ha-icon>${g}</span>` : h}
              </div>` : h}
              ${x.length && (s == null ? void 0 : s.state) === "ready" ? l`<div class="provider-list">${x.map((v) => l`
                    <p>${P(v.logo_path, "w92") ? l`<img src=${P(v.logo_path, "w92")} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${(w) => {
        w.currentTarget.hidden = !0;
      }}>` : h}<strong>${v.name}</strong> · Included in your subscription</p>
                  `)}</div>
                  ${s.availability.link ? l`<a href=${s.availability.link} target="_blank" rel="noopener noreferrer">View options on TMDB ↗</a>` : h}` : h}
              ${(s == null ? void 0 : s.state) === "error" ? l`<p role="alert">Provider data could not be refreshed; no availability conclusion is available.</p>` : h}
            </div>
            <button class="action refresh-control" type="button" aria-label="${u} for ${a.title}" title=${u} ?disabled=${!r || (s == null ? void 0 : s.state) === "loading"}
              @click=${() => this.refreshAvailabilityRow(a, d)}>
              <ha-icon icon=${(s == null ? void 0 : s.state) === "loading" ? "mdi:loading" : d ? "mdi:refresh" : "mdi:television-play"}></ha-icon>
            </button>
          </article>`;
    })}
      </div>` : l`<div class="empty">${this.availabilityMedia.length ? "No titles match this availability filter." : "No titles in your library, watchlist, or active requests."}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${U} alt="The Movie Database" loading="lazy"></a>
        · ${B} Streaming availability data provided by
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        Availability varies by region and may be incomplete. Posters and provider logos
        load from TMDB's image host and may disclose your IP address.
      </p>
    `;
  }
  renderDetails() {
    return this.detailState === "loading" ? this.renderState("mdi:loading", "Loading title", "Getting metadata and personal tracking details.") : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", "Title unavailable", "Could not load this title. Try again.", !0) : l`
      ${this.notice ? l`<p class="notice" role="status">${this.notice}</p>` : h}
      <button class="action detail-back" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← ${_(this.hass, "Back to")} ${_(this.hass, pe.find((t) => t.id === this.section).label)}</button>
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
  renderCredits() {
    return l`
      <section class="credits-page" aria-label="CineTrack credits">
        <article class="credit-card">
          <h2>Movie and TV data</h2>
          <a class="credit-logo" href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
            <img src=${U} alt="The Movie Database">
          </a>
          <p>${B}</p>
        </article>
        <article class="credit-card">
          <h2>Streaming availability</h2>
          <p>Availability data is provided by JustWatch via TMDB.</p>
          <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>
        </article>
      </section>
    `;
  }
  renderContent() {
    if (this.state === "loading") return this.renderState("mdi:loading", _(this.hass, "Loading CineTrack"), _(this.hass, "Connecting to your library."));
    if (this.state === "offline") return this.renderState("mdi:cloud-off-outline", _(this.hass, "Connection lost"), _(this.hass, "Waiting for Home Assistant to reconnect."));
    if (this.state === "error") return this.renderState("mdi:alert-circle-outline", _(this.hass, "Could not load CineTrack"), _(this.hass, "Check that the integration is available, then try again."), !0);
    if (this.selected) return this.renderDetails();
    if (this.section === "overview") return this.renderOverview();
    if (this.section === "discover") return this.renderDiscover();
    if (this.section === "library" || this.section === "watchlist") return this.renderCollection();
    if (this.section === "history") return this.renderHistory();
    if (this.section === "availability") return this.renderAvailability();
    if (this.section === "requests") return this.renderRequests();
    if (this.section === "credits") return this.renderCredits();
    const t = si[this.section];
    return t ? this.renderState(t.icon, t.title, t.text) : h;
  }
  render() {
    const t = this.selected ? { label: this.selected.title } : { label: _(this.hass, pe.find((e) => e.id === this.section).label) };
    return l`
      <header>
        ${this.narrow ? l`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : h}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">${_(this.hass, "Your cinema")}</div>
          <div class="nav-items">${pe.map((e) => l`<button type="button" class="nav-button" aria-current=${e.id === this.section ? "page" : h} @click=${() => this.navigate(e.id)}><ha-icon icon=${e.icon}></ha-icon><span>${_(this.hass, e.label)}</span></button>`)}</div>
        </nav>
        <main>
          ${!this.selected || this.detailState !== "ready" ? l`<div class="heading"><h1>${t.label}</h1>${this.state === "ready" && !this.selected && this.section !== "discover" && this.section !== "library" && this.section !== "watchlist" && this.section !== "credits" ? l`<button type="button" class="refresh refresh-control" aria-label=${_(this.hass, "Refresh")} title=${_(this.hass, "Refresh")} @click=${this.refresh}><ha-icon icon="mdi:refresh"></ha-icon></button>` : h}</div>` : h}
          ${this.notice && !this.selected ? l`<p class="notice" role="status">${this.notice}</p>` : h}
          ${this.renderContent()}
        </main>
      </div>
      ${this.quickLogMedia ? l`<cinetrack-quick-log
        .media=${this.quickLogMedia} .busy=${this.busy}
        .result=${this.quickLogResult} .message=${this.quickLogMessage}
        @quick-log-save=${this.saveQuickLog}
        @quick-close=${() => {
      this.quickLogMedia = void 0;
    }}
      ></cinetrack-quick-log>` : h}`;
  }
}
f(xe, "properties", {
  hass: { attribute: !1 },
  panel: { attribute: !1 },
  narrow: { type: Boolean },
  section: { state: !0 },
  state: { state: !0 },
  overview: { state: !0 },
  library: { state: !0 },
  watchlist: { state: !0 },
  collectionArtwork: { state: !0 },
  collectionRefreshBusy: { state: !0 },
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
  availabilityServerChecks: { state: !0 },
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
  selectedJellyseerrError: { state: !0 },
  previewKey: { state: !0 },
  quickLogMedia: { state: !0 },
  quickLogResult: { state: !0 },
  quickLogMessage: { state: !0 },
  requestChecks: { state: !0 },
  animatedQuickAction: { state: !0 }
}), f(xe, "styles", [
  Gt,
  T`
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
      .nav-label { color: var(--secondary-text-color); font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; }
      .nav-label { padding: 0 12px 12px; }
      .nav-items { display: flex; flex-direction: column; gap: 4px; }
      .nav-button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: 0; border-radius: 10px; background: transparent; color: var(--secondary-text-color); text-align: left; white-space: nowrap; }
      .nav-button:hover { background: var(--secondary-background-color, var(--card-background-color)); color: var(--primary-text-color); }
      .nav-button[aria-current="page"] { color: var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); font-weight: 600; }
      ha-icon { --mdc-icon-size: 21px; flex: none; }
      main { min-width: 0; padding: 36px clamp(20px, 4vw, 56px) 64px; }
      .heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
      h1 { margin: 0; font-family: var(--ha-font-family-heading, var(--paper-font-headline_-_font-family, inherit)); font-size: var(--ha-font-size-2xl, 1.7rem); font-weight: var(--ha-font-weight-heading, 700); line-height: var(--ha-line-height-condensed, 1.2); }
      h2 { margin: 0; font-size: 1.12rem; }
      .muted { color: var(--secondary-text-color); line-height: 1.5; margin: 0; }
      .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
      .stat { ${q} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); padding: 20px; min-width: 0; }
      .stat ha-icon { color: var(--primary-color); }
      .stat strong { display: block; font-size: 1.75rem; margin: 14px 0 3px; }
      .stat span { color: var(--secondary-text-color); font-size: .88rem; }
      .section-title { margin: 34px 0 14px; }
      .welcome, .state, .empty { ${q} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); }
      .welcome { display: flex; align-items: center; gap: 20px; padding: 24px; }
      .welcome-icon, .state-icon { color: var(--primary-color); background: var(--secondary-background-color, var(--primary-background-color)); border-radius: 16px; padding: 16px; display: flex; }
      .welcome h2, .state h2 { margin: 0 0 8px; }
      .state { padding: 48px 24px; text-align: center; display: grid; justify-items: center; gap: 16px; }
      .state p { max-width: 440px; }
      .empty { padding: 18px; color: var(--secondary-text-color); }
      .retry, .refresh, .action { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 9px 14px; }
      .refresh-control { display: grid; place-items: center; flex: none; box-sizing: border-box; width: 42px; height: 42px; padding: 8px; }
      .detail-back { margin-bottom: 16px; }
      .retry { border-color: var(--primary-color); color: var(--primary-color); }
      .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 20px; }
      .media-grid.discover-grid { grid-template-columns: repeat(auto-fill, minmax(min(140px, 100%), 1fr)); }
      .rail { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 16px; }
      .toolbar, .search-form { display: flex; flex-wrap: wrap; align-items: end; gap: 10px; margin-bottom: 20px; }
      .search-form { margin-bottom: 18px; }
      label { display: grid; gap: 5px; font-size: .82rem; color: var(--secondary-text-color); }
      input, select { min-height: 40px; padding: 8px 10px; border: 1px solid var(--input-idle-line-color, var(--divider-color)); border-radius: 8px; background: var(--card-background-color); }
      input[type="search"] { min-width: min(320px, 75vw); }
      .discover-search { flex: 1 1 260px; min-width: 0; }
      .discover-search label { margin-bottom: 5px; }
      .discover-search .search-field { display: flex; align-items: center; border: 1px solid var(--input-idle-line-color, var(--divider-color)); border-radius: 8px; background: var(--card-background-color); }
      .discover-search input[type="search"] { flex: 1; width: 100%; min-width: 0; border: 0; background: transparent; }
      .discover-search input[type="search"]::-webkit-search-cancel-button { display: none; }
      .search-field button { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border: 0; border-radius: 7px; background: transparent; color: var(--secondary-text-color); }
      .search-field button:hover { color: var(--primary-color); }
      .collection-toolbar { align-items: end; }
      .collection-search { margin: 0; }
      .collection-refresh:disabled { opacity: .6; cursor: wait; }
      .search-type { display: flex; gap: 8px; }
      .search-type button { display: flex; flex: 1 1 0; align-items: center; justify-content: center; gap: 6px; height: 42px; min-height: 42px; padding: 4px 12px; background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 8px; }
      .search-type ha-icon { --mdc-icon-size: 18px; }
      .search-type button[aria-pressed="true"] { color: var(--primary-color); border-color: var(--primary-color); }
      .pagination { display: flex; justify-content: center; align-items: center; gap: 14px; margin-top: 24px; }
      .notice { margin: 0 0 16px; padding: 10px 12px; color: var(--primary-text-color); border-left: 3px solid var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); }
      .error { color: var(--error-color, var(--error-state-color)); }
      .subhead { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 32px 0 14px; }
      .subhead button { background: transparent; border: 0; color: var(--primary-color); }
      .attribution { color: var(--secondary-text-color); font-size: .78rem; margin-top: 28px; }
      .attribution img { display: inline-block; vertical-align: middle; width: 120px; height: auto; margin-right: 7px; }
      .credits-page { display: grid; gap: 16px; max-width: 760px; }
      .credit-card { display: grid; justify-items: start; gap: 12px; padding: 20px; ${q} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
      .credit-card h2, .credit-card p { margin: 0; }
      .credit-card p { color: var(--secondary-text-color); line-height: 1.5; }
      .credit-logo { display: block; width: 180px; max-width: 100%; }
      .credit-logo img { display: block; width: 100%; height: auto; }
      .availability-list, .history-list { display: grid; gap: 12px; }
      .availability-card { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 14px; ${q} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); }
      .availability-title { border: 0; padding: 0; background: transparent; color: var(--primary-color); font: inherit; font-weight: 600; text-align: left; }
      .availability-card p { margin: 5px 0 0; color: var(--secondary-text-color); font-size: .86rem; }
      .availability-card .action { flex: none; }
      .request-actions { display: flex; flex: none; gap: 8px; }
      .request-actions .action, .availability-card > .action { display: grid; place-items: center; width: 40px; height: 40px; padding: 8px; }
      .request-actions .refresh-control, .availability-card > .refresh-control { width: 42px; height: 42px; }
      .provider-list { display: grid; gap: 3px; margin-top: 6px; }
      .provider-list p { display: flex; align-items: center; gap: 6px; margin: 0; }
      .provider-list img { width: 22px; height: 22px; object-fit: cover; border-radius: 4px; }
      .availability-badges { display: flex; flex-wrap: wrap; gap: 6px 12px; margin-top: 6px; }
      .availability-badge { display: inline-flex; align-items: center; gap: 4px; color: var(--secondary-text-color); font-size: .8rem; }
      .availability-badge ha-icon { --mdc-icon-size: 18px; }
      :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
      @container (max-width: 800px) {
        .layout { display: block; }
        nav { padding: 12px 16px; border-right: 0; border-bottom: 1px solid var(--divider-color); overflow-x: auto; }
        .nav-label { display: none; }
        .nav-items { flex-direction: row; width: max-content; margin-inline: auto; }
        .nav-button { flex-direction: column; justify-content: center; gap: 4px; width: 76px; min-width: 76px; padding: 8px; text-align: center; white-space: normal; }
        .nav-button span { font-size: var(--ha-font-size-xs, .72rem); line-height: 1.2; }
        main { padding-top: 28px; }
        h1 { font-size: var(--ha-font-size-xl, 1.25rem); font-weight: var(--ha-font-weight-heading, 700); line-height: var(--ha-line-height-condensed, 1.2); }
        .search-type { flex: 1 0 100%; width: 100%; }
        .search-type button { flex: 1 1 0; }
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
        .discover-search { flex-basis: calc(100% - 52px); }
        .availability-card { gap: 8px; padding: 10px; }
        .request-actions { flex-direction: column; }
      }
    `
]);
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", xe);
export {
  xe as CineTrackPanel
};
