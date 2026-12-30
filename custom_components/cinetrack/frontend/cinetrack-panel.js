var jt = Object.defineProperty;
var It = (o, i, e) => i in o ? jt(o, i, { enumerable: !0, configurable: !0, writable: !0, value: e }) : o[i] = e;
var k = (o, i, e) => It(o, typeof i != "symbol" ? i + "" : i, e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ee = globalThis, Se = ee.ShadowRoot && (ee.ShadyCSS === void 0 || ee.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ce = Symbol(), ot = /* @__PURE__ */ new WeakMap();
let $t = class {
  constructor(i, e, t) {
    if (this._$cssResult$ = !0, t !== Ce) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = i, this.t = e;
  }
  get styleSheet() {
    let i = this.o;
    const e = this.t;
    if (Se && i === void 0) {
      const t = e !== void 0 && e.length === 1;
      t && (i = ot.get(e)), i === void 0 && ((this.o = i = new CSSStyleSheet()).replaceSync(this.cssText), t && ot.set(e, i));
    }
    return i;
  }
  toString() {
    return this.cssText;
  }
};
const Mt = (o) => new $t(typeof o == "string" ? o : o + "", void 0, Ce), j = (o, ...i) => {
  const e = o.length === 1 ? o[0] : i.reduce((t, a, s) => t + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + o[s + 1], o[0]);
  return new $t(e, o, Ce);
}, Rt = (o, i) => {
  if (Se) o.adoptedStyleSheets = i.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of i) {
    const t = document.createElement("style"), a = ee.litNonce;
    a !== void 0 && t.setAttribute("nonce", a), t.textContent = e.cssText, o.appendChild(t);
  }
}, nt = Se ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((i) => {
  let e = "";
  for (const t of i.cssRules) e += t.cssText;
  return Mt(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Dt, defineProperty: Lt, getOwnPropertyDescriptor: Et, getOwnPropertyNames: Pt, getOwnPropertySymbols: zt, getPrototypeOf: Bt } = Object, R = globalThis, lt = R.trustedTypes, Vt = lt ? lt.emptyScript : "", oe = R.reactiveElementPolyfillSupport, U = (o, i) => o, ve = { toAttribute(o, i) {
  switch (i) {
    case Boolean:
      o = o ? Vt : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, i) {
  let e = o;
  switch (i) {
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
} }, xt = (o, i) => !Dt(o, i), ct = { attribute: !0, type: String, converter: ve, reflect: !1, useDefault: !1, hasChanged: xt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), R.litPropertyMetadata ?? (R.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let B = class extends HTMLElement {
  static addInitializer(i) {
    this._$Ei(), (this.l ?? (this.l = [])).push(i);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(i, e = ct) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(i) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(i, e), !e.noAccessor) {
      const t = Symbol(), a = this.getPropertyDescriptor(i, t, e);
      a !== void 0 && Lt(this.prototype, i, a);
    }
  }
  static getPropertyDescriptor(i, e, t) {
    const { get: a, set: s } = Et(this.prototype, i) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: a, set(r) {
      const n = a == null ? void 0 : a.call(this);
      s == null || s.call(this, r), this.requestUpdate(i, n, t);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(i) {
    return this.elementProperties.get(i) ?? ct;
  }
  static _$Ei() {
    if (this.hasOwnProperty(U("elementProperties"))) return;
    const i = Bt(this);
    i.finalize(), i.l !== void 0 && (this.l = [...i.l]), this.elementProperties = new Map(i.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(U("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(U("properties"))) {
      const e = this.properties, t = [...Pt(e), ...zt(e)];
      for (const a of t) this.createProperty(a, e[a]);
    }
    const i = this[Symbol.metadata];
    if (i !== null) {
      const e = litPropertyMetadata.get(i);
      if (e !== void 0) for (const [t, a] of e) this.elementProperties.set(t, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, t] of this.elementProperties) {
      const a = this._$Eu(e, t);
      a !== void 0 && this._$Eh.set(a, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(i) {
    const e = [];
    if (Array.isArray(i)) {
      const t = new Set(i.flat(1 / 0).reverse());
      for (const a of t) e.unshift(nt(a));
    } else i !== void 0 && e.push(nt(i));
    return e;
  }
  static _$Eu(i, e) {
    const t = e.attribute;
    return t === !1 ? void 0 : typeof t == "string" ? t : typeof i == "string" ? i.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var i;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (i = this.constructor.l) == null || i.forEach((e) => e(this));
  }
  addController(i) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(i), this.renderRoot !== void 0 && this.isConnected && ((e = i.hostConnected) == null || e.call(i));
  }
  removeController(i) {
    var e;
    (e = this._$EO) == null || e.delete(i);
  }
  _$E_() {
    const i = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const t of e.keys()) this.hasOwnProperty(t) && (i.set(t, this[t]), delete this[t]);
    i.size > 0 && (this._$Ep = i);
  }
  createRenderRoot() {
    const i = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Rt(i, this.constructor.elementStyles), i;
  }
  connectedCallback() {
    var i;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (i = this._$EO) == null || i.forEach((e) => {
      var t;
      return (t = e.hostConnected) == null ? void 0 : t.call(e);
    });
  }
  enableUpdating(i) {
  }
  disconnectedCallback() {
    var i;
    (i = this._$EO) == null || i.forEach((e) => {
      var t;
      return (t = e.hostDisconnected) == null ? void 0 : t.call(e);
    });
  }
  attributeChangedCallback(i, e, t) {
    this._$AK(i, t);
  }
  _$ET(i, e) {
    var s;
    const t = this.constructor.elementProperties.get(i), a = this.constructor._$Eu(i, t);
    if (a !== void 0 && t.reflect === !0) {
      const r = (((s = t.converter) == null ? void 0 : s.toAttribute) !== void 0 ? t.converter : ve).toAttribute(e, t.type);
      this._$Em = i, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(i, e) {
    var s, r;
    const t = this.constructor, a = t._$Eh.get(i);
    if (a !== void 0 && this._$Em !== a) {
      const n = t.getPropertyOptions(a), c = typeof n.converter == "function" ? { fromAttribute: n.converter } : ((s = n.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? n.converter : ve;
      this._$Em = a;
      const u = c.fromAttribute(e, n.type);
      this[a] = u ?? ((r = this._$Ej) == null ? void 0 : r.get(a)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(i, e, t, a = !1, s) {
    var r;
    if (i !== void 0) {
      const n = this.constructor;
      if (a === !1 && (s = this[i]), t ?? (t = n.getPropertyOptions(i)), !((t.hasChanged ?? xt)(s, e) || t.useDefault && t.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(i)) && !this.hasAttribute(n._$Eu(i, t)))) return;
      this.C(i, e, t);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(i, e, { useDefault: t, reflect: a, wrapped: s }, r) {
    t && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(i) && (this._$Ej.set(i, r ?? e ?? this[i]), s !== !0 || r !== void 0) || (this._$AL.has(i) || (this.hasUpdated || t || (e = void 0), this._$AL.set(i, e)), a === !0 && this._$Em !== i && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(i));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const i = this.scheduleUpdate();
    return i != null && await i, !this.isUpdatePending;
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
        const { wrapped: n } = r, c = this[s];
        n !== !0 || this._$AL.has(s) || c === void 0 || this.C(s, void 0, r, c);
      }
    }
    let i = !1;
    const e = this._$AL;
    try {
      i = this.shouldUpdate(e), i ? (this.willUpdate(e), (t = this._$EO) == null || t.forEach((a) => {
        var s;
        return (s = a.hostUpdate) == null ? void 0 : s.call(a);
      }), this.update(e)) : this._$EM();
    } catch (a) {
      throw i = !1, this._$EM(), a;
    }
    i && this._$AE(e);
  }
  willUpdate(i) {
  }
  _$AE(i) {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var a;
      return (a = t.hostUpdated) == null ? void 0 : a.call(t);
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
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(i) {
  }
  firstUpdated(i) {
  }
};
B.elementStyles = [], B.shadowRootOptions = { mode: "open" }, B[U("elementProperties")] = /* @__PURE__ */ new Map(), B[U("finalized")] = /* @__PURE__ */ new Map(), oe == null || oe({ ReactiveElement: B }), (R.reactiveElementVersions ?? (R.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const F = globalThis, dt = (o) => o, ie = F.trustedTypes, ht = ie ? ie.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, _t = "$lit$", M = `lit$${Math.random().toFixed(9).slice(2)}$`, St = "?" + M, Jt = `<${St}>`, z = document, Z = () => z.createComment(""), K = (o) => o === null || typeof o != "object" && typeof o != "function", Ae = Array.isArray, Ot = (o) => Ae(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", ne = `[ 	
\f\r]`, O = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ut = /-->/g, pt = />/g, D = RegExp(`>|${ne}(?:([^\\s"'>=/]+)(${ne}*=${ne}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), gt = /'/g, vt = /"/g, Ct = /^(?:script|style|textarea|title)$/i, Ht = (o) => (i, ...e) => ({ _$litType$: o, strings: i, values: e }), l = Ht(1), V = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), mt = /* @__PURE__ */ new WeakMap(), L = z.createTreeWalker(z, 129);
function At(o, i) {
  if (!Ae(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ht !== void 0 ? ht.createHTML(i) : i;
}
const Nt = (o, i) => {
  const e = o.length - 1, t = [];
  let a, s = i === 2 ? "<svg>" : i === 3 ? "<math>" : "", r = O;
  for (let n = 0; n < e; n++) {
    const c = o[n];
    let u, v, d = -1, p = 0;
    for (; p < c.length && (r.lastIndex = p, v = r.exec(c), v !== null); ) p = r.lastIndex, r === O ? v[1] === "!--" ? r = ut : v[1] !== void 0 ? r = pt : v[2] !== void 0 ? (Ct.test(v[2]) && (a = RegExp("</" + v[2], "g")), r = D) : v[3] !== void 0 && (r = D) : r === D ? v[0] === ">" ? (r = a ?? O, d = -1) : v[1] === void 0 ? d = -2 : (d = r.lastIndex - v[2].length, u = v[1], r = v[3] === void 0 ? D : v[3] === '"' ? vt : gt) : r === vt || r === gt ? r = D : r === ut || r === pt ? r = O : (r = D, a = void 0);
    const y = r === D && o[n + 1].startsWith("/>") ? " " : "";
    s += r === O ? c + Jt : d >= 0 ? (t.push(u), c.slice(0, d) + _t + c.slice(d) + M + y) : c + M + (d === -2 ? n : y);
  }
  return [At(o, s + (o[e] || "<?>") + (i === 2 ? "</svg>" : i === 3 ? "</math>" : "")), t];
};
class Q {
  constructor({ strings: i, _$litType$: e }, t) {
    let a;
    this.parts = [];
    let s = 0, r = 0;
    const n = i.length - 1, c = this.parts, [u, v] = Nt(i, e);
    if (this.el = Q.createElement(u, t), L.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (a = L.nextNode()) !== null && c.length < n; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const d of a.getAttributeNames()) if (d.endsWith(_t)) {
          const p = v[r++], y = a.getAttribute(d).split(M), f = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: s, name: f[2], strings: y, ctor: f[1] === "." ? Ut : f[1] === "?" ? Ft : f[1] === "@" ? Gt : se }), a.removeAttribute(d);
        } else d.startsWith(M) && (c.push({ type: 6, index: s }), a.removeAttribute(d));
        if (Ct.test(a.tagName)) {
          const d = a.textContent.split(M), p = d.length - 1;
          if (p > 0) {
            a.textContent = ie ? ie.emptyScript : "";
            for (let y = 0; y < p; y++) a.append(d[y], Z()), L.nextNode(), c.push({ type: 2, index: ++s });
            a.append(d[p], Z());
          }
        }
      } else if (a.nodeType === 8) if (a.data === St) c.push({ type: 2, index: s });
      else {
        let d = -1;
        for (; (d = a.data.indexOf(M, d + 1)) !== -1; ) c.push({ type: 7, index: s }), d += M.length - 1;
      }
      s++;
    }
  }
  static createElement(i, e) {
    const t = z.createElement("template");
    return t.innerHTML = i, t;
  }
}
function J(o, i, e = o, t) {
  var r, n;
  if (i === V) return i;
  let a = t !== void 0 ? (r = e._$Co) == null ? void 0 : r[t] : e._$Cl;
  const s = K(i) ? void 0 : i._$litDirective$;
  return (a == null ? void 0 : a.constructor) !== s && ((n = a == null ? void 0 : a._$AO) == null || n.call(a, !1), s === void 0 ? a = void 0 : (a = new s(o), a._$AT(o, e, t)), t !== void 0 ? (e._$Co ?? (e._$Co = []))[t] = a : e._$Cl = a), a !== void 0 && (i = J(o, a._$AS(o, i.values), a, t)), i;
}
class Wt {
  constructor(i, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = i, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(i) {
    const { el: { content: e }, parts: t } = this._$AD, a = ((i == null ? void 0 : i.creationScope) ?? z).importNode(e, !0);
    L.currentNode = a;
    let s = L.nextNode(), r = 0, n = 0, c = t[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let u;
        c.type === 2 ? u = new Y(s, s.nextSibling, this, i) : c.type === 1 ? u = new c.ctor(s, c.name, c.strings, this, i) : c.type === 6 && (u = new Zt(s, this, i)), this._$AV.push(u), c = t[++n];
      }
      r !== (c == null ? void 0 : c.index) && (s = L.nextNode(), r++);
    }
    return L.currentNode = z, a;
  }
  p(i) {
    let e = 0;
    for (const t of this._$AV) t !== void 0 && (t.strings !== void 0 ? (t._$AI(i, t, e), e += t.strings.length - 2) : t._$AI(i[e])), e++;
  }
}
class Y {
  get _$AU() {
    var i;
    return ((i = this._$AM) == null ? void 0 : i._$AU) ?? this._$Cv;
  }
  constructor(i, e, t, a) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = i, this._$AB = e, this._$AM = t, this.options = a, this._$Cv = (a == null ? void 0 : a.isConnected) ?? !0;
  }
  get parentNode() {
    let i = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (i == null ? void 0 : i.nodeType) === 11 && (i = e.parentNode), i;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(i, e = this) {
    i = J(this, i, e), K(i) ? i === h || i == null || i === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : i !== this._$AH && i !== V && this._(i) : i._$litType$ !== void 0 ? this.$(i) : i.nodeType !== void 0 ? this.T(i) : Ot(i) ? this.k(i) : this._(i);
  }
  O(i) {
    return this._$AA.parentNode.insertBefore(i, this._$AB);
  }
  T(i) {
    this._$AH !== i && (this._$AR(), this._$AH = this.O(i));
  }
  _(i) {
    this._$AH !== h && K(this._$AH) ? this._$AA.nextSibling.data = i : this.T(z.createTextNode(i)), this._$AH = i;
  }
  $(i) {
    var s;
    const { values: e, _$litType$: t } = i, a = typeof t == "number" ? this._$AC(i) : (t.el === void 0 && (t.el = Q.createElement(At(t.h, t.h[0]), this.options)), t);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === a) this._$AH.p(e);
    else {
      const r = new Wt(a, this), n = r.u(this.options);
      r.p(e), this.T(n), this._$AH = r;
    }
  }
  _$AC(i) {
    let e = mt.get(i.strings);
    return e === void 0 && mt.set(i.strings, e = new Q(i)), e;
  }
  k(i) {
    Ae(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let t, a = 0;
    for (const s of i) a === e.length ? e.push(t = new Y(this.O(Z()), this.O(Z()), this, this.options)) : t = e[a], t._$AI(s), a++;
    a < e.length && (this._$AR(t && t._$AB.nextSibling, a), e.length = a);
  }
  _$AR(i = this._$AA.nextSibling, e) {
    var t;
    for ((t = this._$AP) == null ? void 0 : t.call(this, !1, !0, e); i !== this._$AB; ) {
      const a = dt(i).nextSibling;
      dt(i).remove(), i = a;
    }
  }
  setConnected(i) {
    var e;
    this._$AM === void 0 && (this._$Cv = i, (e = this._$AP) == null || e.call(this, i));
  }
}
class se {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(i, e, t, a, s) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = i, this.name = e, this._$AM = a, this.options = s, t.length > 2 || t[0] !== "" || t[1] !== "" ? (this._$AH = Array(t.length - 1).fill(new String()), this.strings = t) : this._$AH = h;
  }
  _$AI(i, e = this, t, a) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) i = J(this, i, e, 0), r = !K(i) || i !== this._$AH && i !== V, r && (this._$AH = i);
    else {
      const n = i;
      let c, u;
      for (i = s[0], c = 0; c < s.length - 1; c++) u = J(this, n[t + c], e, c), u === V && (u = this._$AH[c]), r || (r = !K(u) || u !== this._$AH[c]), u === h ? i = h : i !== h && (i += (u ?? "") + s[c + 1]), this._$AH[c] = u;
    }
    r && !a && this.j(i);
  }
  j(i) {
    i === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, i ?? "");
  }
}
class Ut extends se {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(i) {
    this.element[this.name] = i === h ? void 0 : i;
  }
}
class Ft extends se {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(i) {
    this.element.toggleAttribute(this.name, !!i && i !== h);
  }
}
class Gt extends se {
  constructor(i, e, t, a, s) {
    super(i, e, t, a, s), this.type = 5;
  }
  _$AI(i, e = this) {
    if ((i = J(this, i, e, 0) ?? h) === V) return;
    const t = this._$AH, a = i === h && t !== h || i.capture !== t.capture || i.once !== t.once || i.passive !== t.passive, s = i !== h && (t === h || a);
    a && this.element.removeEventListener(this.name, this, t), s && this.element.addEventListener(this.name, this, i), this._$AH = i;
  }
  handleEvent(i) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, i) : this._$AH.handleEvent(i);
  }
}
class Zt {
  constructor(i, e, t) {
    this.element = i, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = t;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(i) {
    J(this, i);
  }
}
const le = F.litHtmlPolyfillSupport;
le == null || le(Q, Y), (F.litHtmlVersions ?? (F.litHtmlVersions = [])).push("3.3.3");
const Kt = (o, i, e) => {
  const t = (e == null ? void 0 : e.renderBefore) ?? i;
  let a = t._$litPart$;
  if (a === void 0) {
    const s = (e == null ? void 0 : e.renderBefore) ?? null;
    t._$litPart$ = a = new Y(i.insertBefore(Z(), s), s, void 0, e ?? {});
  }
  return a._$AI(o), a;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const E = globalThis;
class q extends B {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const i = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = i.firstChild), i;
  }
  update(i) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(i), this._$Do = Kt(e, this.renderRoot, this.renderOptions);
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
    return V;
  }
}
var kt;
q._$litElement$ = !0, q.finalized = !0, (kt = E.litElementHydrateSupport) == null || kt.call(E, { LitElement: q });
const ce = E.litElementPolyfillSupport;
ce == null || ce({ LitElement: q });
(E.litElementVersions ?? (E.litElementVersions = [])).push("4.2.2");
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
function me(o) {
  var i;
  return ((o == null ? void 0 : o.language) ?? ((i = o == null ? void 0 : o.locale) == null ? void 0 : i.language) ?? "en").toLowerCase().split(/[-_]/)[0];
}
function g(o, i) {
  return me(o) === "nl" ? Qt[i] : i;
}
function A(o, i, e) {
  return g(o, i).replace(/\{(\w+)\}/g, (t, a) => a in e ? String(e[a]) : t);
}
const qe = j`
  border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
`, T = j`
  ${qe}
  box-shadow: var(--ha-card-box-shadow, none);
`, Yt = j`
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
function qt(o) {
  return {
    ...o,
    media_type: o.reference.media_type,
    external_id: o.reference.external_id.value
  };
}
function be(o, i = Date.now()) {
  const e = Date.parse(o.fetched_at);
  return !Number.isFinite(e) || i - e >= 720 * 60 * 1e3;
}
function Xt(o, i) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: i });
}
async function ei(o, i, e) {
  return (await Tt(o, "requests", i, e)).items;
}
async function ti(o, i, e) {
  return await o.callWS({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: i,
    query: e
  });
}
async function H(o, i, e, t, a) {
  return (await o.callWS({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: i,
    profile_id: e,
    media_type: t,
    external_id: a
  })).status;
}
async function bt(o, i, e, t) {
  return (await o.callWS({
    type: `cinetrack/v1/${t}`,
    config_entry_id: i,
    profile_id: e
  })).items;
}
async function ii(o, i, e) {
  return (await Tt(o, "history/detailed", i, e)).items;
}
async function yt(o, i, e, t) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: i,
    profile_id: e,
    kind: t
  })).items;
}
async function ft(o, i, e, t) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: i,
    profile_id: e,
    media_id: t
  });
}
async function de(o, i, e, t, a) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: i,
    profile_id: e,
    media_type: t,
    namespace: a.namespace,
    external_id: a.value
  });
}
async function ai(o, i, e, t, a = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: i,
    media_type: e,
    query: t,
    page: a,
    ...o.language ? { language: o.language } : {}
  })).metadata;
}
async function he(o, i, e, t) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: i,
    media_type: e,
    external_id: t,
    ...o.language ? { language: o.language } : {}
  })).metadata;
}
async function ue(o, i, e, t, a = !1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: i,
    media_type: e,
    external_id: t,
    refresh: a
  })).availability;
}
async function wt(o, i, e, t, a) {
  return S(
    o,
    "request/create",
    i,
    e,
    t,
    { media_id: a }
  );
}
async function pe(o, i, e, t) {
  return o.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: i,
    profile_id: e,
    request_id: t
  });
}
async function si(o, i, e, t, a) {
  return o.callWS({
    type: "cinetrack/v1/requests/remove",
    config_entry_id: i,
    profile_id: e,
    expected_revision: t,
    request_id: a
  });
}
async function Tt(o, i, e, t) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t
  });
}
async function S(o, i, e, t, a, s) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t,
    expected_revision: a,
    ...s
  });
}
function P(o, i = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${i}${o}`;
}
function te(o) {
  var e;
  const i = (e = o.external_ids) == null ? void 0 : e.find((t) => t.namespace === "tmdb");
  return { ...o, external_id: i == null ? void 0 : i.value };
}
function re(o) {
  const i = new Date(o), e = i.getTimezoneOffset() * 6e4;
  return new Date(i.getTime() - e).toISOString().slice(0, 16);
}
function G(o, i, e = !1) {
  var p, y, f, $;
  const t = o == null ? void 0 : o.locale, a = (t == null ? void 0 : t.date_format) === "system" || t == null ? void 0 : t.language, s = e ? "UTC" : (t == null ? void 0 : t.time_zone) === "server" ? (p = o == null ? void 0 : o.config) == null ? void 0 : p.time_zone : void 0, r = new Date(e ? `${i}T00:00:00Z` : i), n = new Intl.DateTimeFormat(a, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: s
  });
  let c = n.format(r);
  if ((t == null ? void 0 : t.date_format) === "DMY" || (t == null ? void 0 : t.date_format) === "MDY" || (t == null ? void 0 : t.date_format) === "YMD") {
    const b = n.formatToParts(r), x = {
      D: (y = b.find((_) => _.type === "day")) == null ? void 0 : y.value,
      M: (f = b.find((_) => _.type === "month")) == null ? void 0 : f.value,
      Y: ($ = b.find((_) => _.type === "year")) == null ? void 0 : $.value
    }, w = t.date_format.split("").map((_) => x[_]);
    let C = 0;
    c = b.map(
      (_) => _.type === "day" || _.type === "month" || _.type === "year" ? w[C++] : _.value
    ).join("");
  }
  if (e) return c;
  const u = (t == null ? void 0 : t.time_format) === "system" || t == null ? void 0 : t.language, v = (t == null ? void 0 : t.time_format) === "12" ? !0 : (t == null ? void 0 : t.time_format) === "24" ? !1 : new Intl.DateTimeFormat(u, { hour: "numeric" }).resolvedOptions().hour12, d = new Intl.DateTimeFormat(u, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: v ? "h12" : "h23",
    timeZone: s
  }).format(r);
  return `${c}, ${d}`;
}
function ae(o, i) {
  if (i)
    try {
      const e = new URL(i);
      if (e.protocol === "https:" && !e.username && !e.password && !e.port && !e.search && !e.hash && (["letterboxd.com", "www.letterboxd.com"].includes(e.hostname) && /^\/film\/[a-zA-Z0-9-]+\/?$/.test(e.pathname) || e.hostname === "boxd.it" && /^\/[a-zA-Z0-9]+$/.test(e.pathname)))
        return e.href;
    } catch {
    }
  return `https://letterboxd.com/search/${encodeURIComponent(o)}/`;
}
class ye extends q {
  constructor() {
    super();
    k(this, "touchPointer", !1);
    this.compact = !1, this.posterOnly = !1, this.posterFailed = !1, this.quickActions = !1, this.preview = !1, this.busy = !1, this.inWatchlist = !1, this.upcoming = !1;
  }
  select(e) {
    if (this.media) {
      if (this.quickActions && this.touchPointer && e && e.detail !== 0 && !this.preview) {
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
  quickAction(e) {
    !this.media || this.busy || this.dispatchEvent(new CustomEvent("quick-action", {
      detail: { media: this.media, action: e },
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
  updated(e) {
    e.has("media") && (this.posterFailed = !1);
  }
  render() {
    var n, c, u, v;
    if (!this.media) return h;
    const e = P(this.media.poster_path), t = !!(e && !this.posterFailed), a = this.media.media_type === "movie" ? "mdi:movie-open-outline" : "mdi:television", s = (n = this.media.release_date) == null ? void 0 : n.slice(0, 4), r = (d) => g(this.hass, d);
    return this.quickActions ? l`<div class="search-card ${this.preview ? "active" : ""}" @pointerenter=${this.inspect} @focusin=${this.inspect}>
      <div class="poster">
        <div class="fallback-icon"><ha-icon icon=${a}></ha-icon></div>
        ${t ? l`<img src=${e} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : h}
        <button class="open-card" type="button" aria-label="${r("View details for")} ${this.media.title}"
          @pointerdown=${(d) => {
      this.touchPointer = d.pointerType === "touch" || d.pointerType === "pen";
    }}
          @click=${this.select}></button>
        <div class="overlay ${this.upcoming ? "upcoming" : ""}" aria-hidden="true">
          ${this.upcoming ? l`<p>${r("Releases")} ${this.media.release_date}</p>` : s ? l`<p>${s}</p>` : h}
          <h3>${this.media.title}</h3>
          ${this.media.overview ? l`<p class="overview">${this.media.overview}</p>` : h}
        </div>
        <div class="quick-controls">
          <button type="button" class="icon-action watchlist ${this.inWatchlist ? "marked" : ""} ${this.animateAction === "watchlist" ? "celebrate" : ""}" aria-label="${r(this.inWatchlist ? "Remove from watchlist" : "Add to watchlist")}: ${this.media.title}" title=${r(this.inWatchlist ? "Remove from watchlist" : "Add to watchlist")} aria-pressed=${this.inWatchlist} ?disabled=${this.busy} @click=${() => this.quickAction("watchlist")}><ha-icon icon=${this.inWatchlist ? "mdi:bookmark" : "mdi:bookmark-plus-outline"}></ha-icon></button>
          ${this.upcoming ? h : l`
            <button type="button" class="icon-action request ${this.requestInfo ? "marked" : ""} ${(c = this.requestInfo) != null && c.uncertain ? "uncertain" : ""} ${this.animateAction === "request" ? "celebrate" : ""}" aria-label="${this.requestInfo ? this.requestInfo.label : r("Request on Jellyseerr")}: ${this.media.title}" title=${((u = this.requestInfo) == null ? void 0 : u.label) ?? r("Request on Jellyseerr")} ?disabled=${this.busy} @click=${() => this.requestInfo ? this.select() : this.quickAction("request")}><ha-icon icon=${(v = this.requestInfo) != null && v.uncertain ? "mdi:help-circle-outline" : this.requestInfo ? "mdi:check-circle" : "mdi:download-outline"}></ha-icon></button>
            <button type="button" class="log" ?disabled=${this.busy} @click=${() => this.quickAction("log")}><ha-icon icon="mdi:eye-check-outline"></ha-icon>${r("Log viewing")}</button>
          `}
        </div>
      </div>
    </div>` : l`<button type="button" aria-label="${r("View details for")} ${this.media.title}" @click=${this.select}>
      <div class="poster ${this.posterOnly ? "poster-only" : ""} ${this.posterOnly && !t ? "poster-fallback" : ""}">
        <div class="fallback-icon"><ha-icon icon=${a}></ha-icon></div>
        ${t ? l`<img src=${e} alt="${r("Poster for")} ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : h}
        ${this.posterOnly && t ? l`<span class="media-type" aria-label=${r(this.media.media_type === "movie" ? "Movie" : "TV show")} title=${r(this.media.media_type === "movie" ? "Movie" : "TV show")}><ha-icon icon=${a}></ha-icon></span>` : h}
        ${this.posterOnly && !t ? l`<h3 class="fallback-title">${this.media.title}</h3>` : h}
        ${this.status ? l`<span class="status">${this.status}</span>` : h}
      </div>
      ${this.posterOnly ? h : l`
        <h3>${this.media.title}</h3>
        <p>${r(this.media.media_type === "movie" ? "Movie" : "TV show")}${s ? ` · ${s}` : ""}</p>
        ${!this.compact && this.media.overview ? l`<p class="overview">${this.media.overview}</p>` : h}
      `}
    </button>`;
  }
}
k(ye, "properties", {
  media: { attribute: !1 },
  hass: { attribute: !1 },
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
}), k(ye, "styles", j`
    :host { display: block; min-width: 0; color: var(--primary-text-color); }
    button { width: 100%; padding: 0; border: 0; text-align: left; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .poster { position: relative; aspect-ratio: 2 / 3; display: grid; place-items: center; overflow: hidden; border-radius: var(--ha-card-border-radius, 12px); background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); ${T} }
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
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", ye);
const ri = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
class fe extends q {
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
    const e = i.currentTarget;
    this.emit({ action: "rating", value: Number(new FormData(e).get("rating")) });
  }
  async recordViewing(i) {
    var n, c, u;
    i.preventDefault();
    const e = i.currentTarget, t = new FormData(e), a = String(t.get("watched_at")), s = String(t.get("season") ?? ""), r = String(t.get("episode") ?? "");
    if (((n = this.media) == null ? void 0 : n.media_type) === "tv" && s === "" != (r === "")) {
      const v = e.querySelectorAll("[name=season], [name=episode]");
      v.forEach((d) => d.setCustomValidity(g(this.hass, "Enter both season and episode, or leave both blank."))), (c = v[0]) == null || c.reportValidity(), v.forEach((d) => d.setCustomValidity(""));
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
    const e = new FormData(i.currentTarget);
    this.emit({
      action: "progress",
      season: Number(e.get("season")),
      episode: Number(e.get("episode"))
    });
  }
  render() {
    var Te, je, Ie, Me, Re, De, Le, Ee, Pe, ze, Be, Ve, Je, Oe, He, Ne, We, Ue, Fe, Ge, Ze, Ke, Qe, Ye, Xe, et, tt, it, at, st, rt;
    if (!this.media) return h;
    const i = (m) => g(this.hass, m), e = (Te = this.metadata) == null ? void 0 : Te.summary, t = (e == null ? void 0 : e.title) ?? this.media.title, a = (e == null ? void 0 : e.overview) ?? this.media.overview, s = P((e == null ? void 0 : e.poster_path) ?? this.media.poster_path), r = P((e == null ? void 0 : e.backdrop_path) ?? this.media.backdrop_path, "w500"), n = (je = this.local) == null ? void 0 : je.media.id, c = (e == null ? void 0 : e.release_date) ?? this.media.release_date, u = (e == null ? void 0 : e.reference.external_id.value) ?? this.media.external_id, v = u && /^\d{1,12}$/.test(u) ? `https://www.themoviedb.org/${this.media.media_type}/${u}` : void 0, d = this.media.media_type === "movie" ? !!((Ie = this.local) != null && Ie.viewings.length) : !!((Me = this.local) != null && Me.viewings.some(
      (m) => m.season === null && m.episode === null
    )), p = (Re = this.local) == null ? void 0 : Re.progress, y = (De = this.availability) == null ? void 0 : De.providers.some(
      (m) => m.categories.includes("subscription")
    ), f = (Le = this.availability) == null ? void 0 : Le.providers.some(
      (m) => m.included_in_subscription && m.categories.includes("subscription")
    ), $ = this.availability ? be(this.availability) : !1, b = ((Ee = this.availability) == null ? void 0 : Ee.providers) ?? [], x = [
      {
        title: i($ ? "Included in your subscriptions (last checked)" : "Included in your subscriptions"),
        providers: b.filter((m) => m.included_in_subscription && m.categories.includes("subscription"))
      },
      {
        title: i("Other subscriptions"),
        providers: b.filter((m) => !m.included_in_subscription && m.categories.includes("subscription"))
      },
      ...[
        ["Free", "free"],
        ["Free with ads", "free_with_ads"],
        ["Rent", "rent"],
        ["Buy", "buy"]
      ].map(([m, I]) => ({
        title: i(m),
        providers: b.filter((X) => X.categories.includes(I))
      }))
    ], w = ((Pe = this.jellyseerr) == null ? void 0 : Pe.local_request_status) ?? ((ze = this.jellyseerr) == null ? void 0 : ze.request_status) ?? null, C = ["pending", "approved", "available", "unknown"].includes(
      w ?? ""
    ), _ = {
      pending: i("Pending approval"),
      approved: i("Approved, not yet available"),
      declined: i("Declined"),
      available: i("Available"),
      failed: i("Failed"),
      unknown: i("Outcome not confirmed")
    };
    return l`
      <div class="hero">
        ${r ? l`<img class="backdrop" src=${r} alt="" loading="lazy" referrerpolicy="no-referrer">` : h}
        ${s ? l`<img class="poster" src=${s} alt="${i("Poster for")} ${t}" loading="lazy" referrerpolicy="no-referrer">` : l`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${i(this.media.media_type === "movie" ? "Movie" : "TV show")}${c ? ` · ${c.slice(0, 4)}` : ""}${d ? ` · ${i("Watched")}` : ""}</div>
          <h1>${t}</h1>
          ${(Be = this.metadata) != null && Be.genres.length ? l`<div class="genres">${this.metadata.genres.map((m) => l`<span class="chip">${m.name}</span>`)}</div>` : h}
          <p>${a || i("No overview is available for this title.")}</p>
          <div class="actions">
            <button class="action ${(Ve = this.local) != null && Ve.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var m;
      return this.emit({ action: "collection", kind: "library", present: !((m = this.local) != null && m.in_library) });
    }}>
              ${i((Je = this.local) != null && Je.in_library ? "Remove from library" : "Add to library")}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var m;
      return this.emit({ action: "collection", kind: "watchlist", present: !((m = this.local) != null && m.in_watchlist) });
    }}>
              ${i((Oe = this.local) != null && Oe.in_watchlist ? "Remove from watchlist" : "Add to watchlist")}
            </button>
          </div>
          <div class="metadata-line">
            ${this.media.media_type === "tv" && p ? l`<span>${i("Currently watching")} · ${i("Season")} ${p.season}, ${i("Episode").toLowerCase()} ${p.episode}</span>` : this.media.media_type === "tv" && !d ? l`<span>${i((He = this.local) != null && He.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted")}</span>` : h}
            ${this.media.media_type === "tv" && ((Ne = this.local) != null && Ne.viewings.length) ? l`<span>${i("Viewing history recorded · episode sessions do not mark the show watched")}</span>` : h}
            ${v ? l`<a href=${v} target="_blank" rel="noopener noreferrer">${i("View on TMDB ↗")}</a>` : h}
            ${this.media.media_type === "movie" ? l`<a href=${ae(t, (Ue = (We = this.local) == null ? void 0 : We.viewings.find((m) => m.diary_url)) == null ? void 0 : Ue.diary_url)} target="_blank" rel="noopener noreferrer">${i("Open Letterboxd ↗")}</a>` : h}
          </div>
        </div>
      </div>
      <div class="sections">
        ${this.media.media_type === "movie" ? l`<section aria-label=${i("Letterboxd assisted logging")}>
          <h2>Letterboxd</h2>
          <p class="muted">${i("CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.")}</p>
          <a href=${ae(t, (Ge = (Fe = this.local) == null ? void 0 : Fe.viewings.find((m) => m.diary_url)) == null ? void 0 : Ge.diary_url)} target="_blank" rel="noopener noreferrer">${i("Open Letterboxd ↗")}</a>
        </section>` : h}
        <section class="jellyseerr" aria-label=${i("Jellyseerr request status")}>
          <h2>${i("Media server requests")}</h2>
          ${this.jellyseerrState === "loading" ? l`<p role="status">${i("Checking Jellyseerr…")}</p>` : h}
          ${this.jellyseerrState === "unconfigured" ? l`<p class="muted">${i("Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.")}</p>` : h}
          ${this.jellyseerrState === "error" ? l`<p class="muted" role="alert">${this.jellyseerrError ?? i("Jellyseerr is unavailable. Local CineTrack tracking is unaffected.")}</p>` : h}
          ${this.jellyseerrState === "ready" && ((Ze = this.jellyseerr) != null && Ze.configured) ? l`
              <p class="muted">
                ${i("Library status")}: ${i(this.jellyseerr.library_status === "available" ? "Available" : this.jellyseerr.library_status === "partially_available" ? "Partially available" : this.jellyseerr.library_status === "processing" ? "Being added" : this.jellyseerr.library_status === "pending" ? "Pending in the media server" : this.jellyseerr.library_status === "removed" ? "Previously removed" : "Not in the library")}
              </p>
              ${w ? l`<p class="muted">${i("Request status")}: ${_[w] ?? i("Unknown")}</p>` : h}
              ${w === "unknown" ? l`<p class="muted" role="status">${i("CineTrack will reconcile this uncertain request before another submission.")}</p>` : h}
              ${this.jellyseerr.local_request_id ? l`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
      action: "request-refresh",
      requestId: this.jellyseerr.local_request_id
    })}>${i("Refresh request status")}</button>` : h}
              ${!this.jellyseerr.already_in_library && !C ? l`<button class="action primary" ?disabled=${this.busy || !u}
                    @click=${() => this.emit({ action: "request" })}>
                    ${i(this.media.media_type === "movie" ? "Request movie" : "Request TV show")}
                  </button>` : h}
            ` : h}
        </section>
        <section class="availability" aria-label=${i("Streaming availability")}>
          <h2>${i("Where to watch")}</h2>
          <p class="muted availability-status">${i("Region")}: ${((Ke = this.availability) == null ? void 0 : Ke.region) ?? i("your configured region")}</p>
          ${this.availabilityState === "loading" ? l`<p role="status">${i("Checking provider availability…")}</p>` : h}
          ${this.availabilityState === "error" ? l`<p class="muted" role="alert">${this.availabilityError ?? i("Availability could not be checked. Try again.")}</p>` : h}
          ${this.availabilityState === "idle" && !u ? l`<p class="muted">${i("This title has no TMDB reference, so availability has not been checked.")}</p>` : h}
          ${this.availabilityState === "ready" && $ ? l`<p class="muted availability-status" role="status">${i("Last checked")} ${new Date(this.availability.fetched_at).toLocaleString()}. ${i("This availability data may be out of date.")}</p>` : h}
          ${this.availabilityState === "ready" && ((Qe = this.availability) != null && Qe.providers.length) ? l`
              ${y && !f ? l`<p class="muted availability-status">${i($ ? "At the last check, subscription services were listed, but none matched your subscriptions." : "Subscription services are available, but none match your subscriptions.")}</p>` : h}
              ${x.filter((m) => m.providers.length).map((m) => l`
                <div class="provider-group">
                  <h3>${m.title}</h3>
                  <ul class="provider-list" aria-label=${m.title}>
                    ${m.providers.map((I) => this.renderProvider(I))}
                  </ul>
                </div>`)}
            ` : this.availabilityState === "ready" ? l`<p class="muted">${$ ? i("No providers were listed at the last check; refresh to confirm.") : A(this.hass, "No known availability in {region}.", { region: ((Ye = this.availability) == null ? void 0 : Ye.region) ?? "" })}</p>` : h}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !u}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${i(this.availabilityState === "ready" ? "Refresh availability" : "Check availability")}
          </button>
          <p class="muted small">${i("Streaming availability data provided by")} <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. ${i("Regional listings can be incomplete or change over time.")}</p>
        </section>
        <section>
          <h2>${i("Your tracking")}</h2>
          ${n ? h : l`<p class="muted">${i("Add this title to your CineTrack library to start tracking it.")}</p>`}
          ${n ? l`
            <p class="muted">${i((Xe = this.local) != null && Xe.in_library ? "In your library" : "Not in your library")} · ${i((et = this.local) != null && et.in_watchlist ? "On your watchlist" : "Not on your watchlist")}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>${i("Personal rating")} · ${(tt = this.local) != null && tt.rating ? `${this.local.rating.value / 2} / 5 ${i("stars")}` : i("not rated")}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (m, I) => I + 1).map((m) => {
      var I, X;
      return l`<option value=${m} ?selected=${m === (((X = (I = this.local) == null ? void 0 : I.rating) == null ? void 0 : X.value) ?? 10)}>${m / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${i((it = this.local) != null && it.rating ? "Update rating" : "Set rating")}</button>
              </div>
            </form>
            ${(at = this.local) != null && at.rating ? l`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>${i("Remove rating")}</button>` : h}
          ` : h}
        </section>
        ${this.media.media_type === "tv" && n ? l`
          <section>
            <h2>${i("TV progress")}</h2>
            <p class="muted">${p ? `${i("Currently watching")} · ${i("Season")} ${p.season}, ${i("Episode").toLowerCase()} ${p.episode}` : i("Unstarted · progress is tracked separately from watched episodes.")}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>${i("Season")}<input name="season" type="number" min="0" max="10000" required .value=${String((p == null ? void 0 : p.season) ?? 0)}></label>
                <label>${i("Episode")}<input name="episode" type="number" min="1" max="10000" required .value=${String((p == null ? void 0 : p.episode) ?? 1)}></label>
                <button class="action" ?disabled=${this.busy} type="submit">${i("Save progress")}</button>
              </div>
            </form>
            <p class="muted small">${i("Completed and paused states are not supported by the tracking model.")}</p>
          </section>` : h}
        ${n ? l`
          <section>
            <h2>${i("Record a viewing")}</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>${i("Watched at")}<input name="watched_at" type="datetime-local" required .value=${re((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? l`
                  <label>${i("Season")}<input name="season" type="number" min="0" max="10000"></label>
                  <label>${i("Episode")}<input name="episode" type="number" min="1" max="10000"></label>` : h}
                <button class="action primary" ?disabled=${this.busy} type="submit">${i("Record viewing")}</button>
              </div>
            </form>
          </section>
          <section>
            <h2>${i("Viewing history")}</h2>
            ${(st = this.local) != null && st.viewings.length ? l`<div class="history">${this.local.viewings.map((m) => l`<div class="viewing"><span class="small">${m.diary_date ? `${i("Letterboxd diary date")} ${m.diary_date}${m.updated_at !== m.created_at ? ` · ${i("Updated viewing")}: ${new Date(m.watched_at).toLocaleString()}` : ""}` : new Date(m.watched_at).toLocaleString()}${m.diary_rating != null ? ` · ${i("Diary rating")} ${m.diary_rating / 2} / 5` : ""}${m.season !== null ? ` · S${m.season} E${m.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: m.id })}>${i("Remove")}</button></div>`)}</div>` : l`<p class="muted">${i("No viewings recorded.")}</p>`}
          </section>` : h}
      </div>
      ${this.metadata ? l`<section class="credits" aria-label=${i("Cast and crew")}>
        <h2>${i("Cast")}</h2>
        ${this.metadata.cast.length ? l`<ul class="credit-list">${this.metadata.cast.slice(0, 8).map((m) => l`<li><strong>${m.name}</strong>${m.role ? l`<span>${m.role}</span>` : h}</li>`)}</ul>` : l`<p class="muted">${i("No cast information available.")}</p>`}
        ${this.metadata.crew.length ? l`<h2 class="crew-heading">${i("Crew")}</h2><ul class="credit-list">${this.metadata.crew.slice(0, 4).map((m) => l`<li><strong>${m.name}</strong>${m.role ? l`<span>${m.role}</span>` : h}</li>`)}</ul>` : h}
      </section>` : h}
      ${(rt = this.metadata) != null && rt.recommendations.length ? l`<section class="recommended"><h2>${i("Recommended")}</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((m) => l`<cinetrack-media-tile .hass=${this.hass} .media=${qt(m)} compact></cinetrack-media-tile>`)}</div></section>` : h}
      ${this.metadata ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ri} alt="The Movie Database" loading="lazy"></a> · ${i("This product uses the TMDB API but is not endorsed or certified by TMDB.")} ${i("Artwork is loaded from TMDB and may disclose your IP address to its image host.")}</p>` : h}
    `;
  }
  renderProvider(i) {
    const e = P(i.logo_path, "w92");
    return l`<li title=${i.name}>
      ${e ? l`<img class="provider-logo" src=${e} alt=${i.name} loading="lazy" referrerpolicy="no-referrer" @load=${(t) => {
      const a = t.currentTarget;
      a.hidden = !1;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !0);
    }} @error=${(t) => {
      const a = t.currentTarget;
      a.hidden = !0;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !1);
    }}>` : h}
      <span class="provider-fallback" ?hidden=${!!e}>${i.name}</span>
    </li>`;
  }
}
k(fe, "properties", {
  media: { attribute: !1 },
  hass: { attribute: !1 },
  local: { attribute: !1 },
  metadata: { attribute: !1 },
  availability: { attribute: !1 },
  jellyseerr: { attribute: !1 },
  availabilityState: { type: String },
  availabilityError: { type: String },
  jellyseerrState: { type: String },
  jellyseerrError: { type: String },
  busy: { type: Boolean }
}), k(fe, "styles", j`
    :host { display: block; color: var(--primary-text-color); container-type: inline-size; }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .hero { position: relative; overflow: hidden; display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: clamp(20px, 3vw, 36px); padding: clamp(20px, 3vw, 36px); ${T} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
    .backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .14; pointer-events: none; }
    .poster, .hero-copy { position: relative; min-width: 0; }
    .poster { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; ${qe} background: var(--secondary-background-color, var(--card-background-color)); }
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
    section { ${T} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); padding: 18px; min-width: 0; }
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
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", fe);
class we extends q {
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
k(we, "properties", {
  mediaType: { attribute: !1 },
  posterPath: { attribute: !1 },
  failed: { state: !0 }
}), k(we, "styles", j`
    :host { display: block; width: 60px; height: 90px; flex: none; }
    .poster { position: relative; display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; ${qe} border-radius: 6px; background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); box-sizing: border-box; }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 28px; }
  `);
customElements.get("cinetrack-row-poster") || customElements.define("cinetrack-row-poster", we);
class ke extends q {
  constructor() {
    super(), this.lastLogged = !1, this.busy = !1, this.editing = !1;
  }
  emit(i, e = {}) {
    this.dispatchEvent(new CustomEvent(i, { detail: e, bubbles: !0, composed: !0 }));
  }
  save(i) {
    i.preventDefault();
    const e = new FormData(i.currentTarget).get("watched_at");
    typeof e != "string" || !e || (this.emit("edit-viewing", {
      viewingId: this.item.viewing.id,
      watchedAt: new Date(e).toISOString()
    }), this.editing = !1);
  }
  render() {
    if (!this.item) return h;
    const { viewing: i, media: e, rating: t } = this.item, a = (s) => g(this.hass, s);
    return l`<article>
      <cinetrack-row-poster .mediaType=${e.media_type} .posterPath=${this.posterPath}></cinetrack-row-poster>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: te(e) })}>${e.title}</button>
        <div class="meta">${a(e.media_type === "movie" ? "Movie" : "TV show")} · ${a(this.lastLogged ? "Last logged" : "Logged")}: ${i.diary_date ? `${a("Letterboxd diary date")} ${G(this.hass, i.diary_date, !0)}${i.updated_at !== i.created_at ? ` · ${a("Updated viewing")}: ${G(this.hass, i.watched_at)}` : ""}` : G(this.hass, i.watched_at)}${i.season !== null ? ` · ${a("Season")} ${i.season}, ${a("Episode").toLowerCase()} ${i.episode}` : ""}${t ? ` · ${a("Personal rating")} ${t.value / 2} / 5` : ""}${i.diary_rating != null ? ` · ${a("Diary rating")} ${i.diary_rating / 2} / 5` : ""}</div>
        ${e.media_type === "movie" ? l`<a href=${ae(e.title, i.diary_url)} target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>${a("Open Letterboxd to log manually")}</a>` : h}
      </div>
      <div class="actions">
        <button class="action" type="button" aria-label="${a("Edit viewing of")} ${e.title}" title=${a("Edit viewing")} ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
        <button class="action" type="button" aria-label="${a("Remove viewing of")} ${e.title}" title=${a("Remove viewing")} ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: i.id })}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
      </div>
      ${this.editing ? l`<form @submit=${this.save}>
        <label>${a("Watched at")}<input name="watched_at" type="datetime-local" required .value=${re(i.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>${a("Save")}</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>${a("Cancel")}</button>
      </form>` : h}
    </article>`;
  }
}
k(ke, "properties", {
  item: { attribute: !1 },
  hass: { attribute: !1 },
  posterPath: { attribute: !1 },
  lastLogged: { type: Boolean },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), k(ke, "styles", j`
    :host { display: block; }
    article { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 12px; align-items: center; ${T} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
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
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", ke);
class $e extends q {
  constructor() {
    super();
    k(this, "csv", "");
    this.busy = !1, this.message = "";
  }
  async selectFile(e) {
    var s;
    this.preview = void 0, this.csv = "", this.message = "";
    const t = e.target, a = (s = t.files) == null ? void 0 : s[0];
    if (t.value = "", !(!a || !this.hass || !this.entryId || !this.profileId)) {
      if (a.size > 1e6) {
        this.message = g(this.hass, "The file must be at most 1 MB.");
        return;
      }
      this.busy = !0;
      try {
        const r = new TextDecoder("utf-8", { fatal: !0 }).decode(await a.arrayBuffer()), n = await this.hass.callWS({
          type: "cinetrack/v1/letterboxd/preview",
          config_entry_id: this.entryId,
          profile_id: this.profileId,
          csv: r
        });
        this.csv = r, this.preview = n;
      } catch {
        this.message = g(this.hass, "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.");
      } finally {
        this.busy = !1;
      }
    }
  }
  async importRows(e) {
    if (e.preventDefault(), !this.preview || !this.hass || !this.entryId || !this.profileId || this.busy) return;
    const t = e.currentTarget, a = Array.from(t.querySelectorAll("select")).filter((s) => s.value !== "skip").map((s) => ({ index: Number(s.name), media_id: s.value }));
    if (!a.length) {
      this.message = g(this.hass, "Choose at least one entry to import.");
      return;
    }
    if (window.confirm(A(this.hass, "Import {count} selected diary entries into CineTrack?", { count: a.length }))) {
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
        this.csv = "", this.preview = void 0, this.message = A(this.hass, "Imported {count} viewing sessions. Personal ratings were not changed.", { count: s.count }), this.dispatchEvent(new CustomEvent("diary-imported", {
          detail: { count: s.count },
          bubbles: !0,
          composed: !0
        }));
      } catch {
        this.message = g(this.hass, "Import failed: the library may have changed or a selected viewing already exists. Select the file again to refresh the preview.");
      } finally {
        this.busy = !1;
      }
    }
  }
  render() {
    const e = (t) => g(this.hass, t);
    return l`<section>
      <h2>${e("Import Letterboxd diary")}</h2>
      <p>${e("Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.")}</p>
      <label>${e("Diary CSV")}<input type="file" accept=".csv,text/csv" ?disabled=${this.busy} @change=${this.selectFile}></label>
      ${this.message ? l`<p role="status">${this.message}</p>` : h}
      ${this.preview ? l`<form @submit=${this.importRows}>
        <p>${e("Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.")}</p>
        ${this.preview.rows.map((t) => {
      const a = new Map(t.candidates.map((s) => [s.id, s]));
      return l`<div class="row">
            <strong>${t.title}${t.year ? ` (${t.year})` : ""}</strong>
            <p>${t.watched_date}${t.rating !== null ? ` · ${e("Diary rating")} ${t.rating / 2} / 5` : ""}</p>
            <label>${e("Import as")}<select name=${String(t.index)} ?disabled=${this.busy}>
              <option value="skip">${e("Skip")}</option>
              <option value="new" ?disabled=${t.candidates.length > 0}>${e("Create a new movie")}${t.candidates.length ? ` · ${e("review the possible matches")}` : ""}</option>
              ${this.preview.media.map((s) => {
        var r, n;
        return l`<option value=${s.id} ?disabled=${((r = a.get(s.id)) == null ? void 0 : r.duplicate) ?? !1}>${s.title}${a.has(s.id) ? ` · ${e("possible match")}` : ""}${(n = a.get(s.id)) != null && n.duplicate ? ` · ${e("already viewed on this date")}` : ""}</option>`;
      })}
            </select></label>
          </div>`;
    })}
        <button type="submit" ?disabled=${this.busy}>${e("Confirm selected imports")}</button>
      </form>` : h}
    </section>`;
  }
}
k($e, "properties", {
  hass: { attribute: !1 },
  entryId: { attribute: !1 },
  profileId: { attribute: !1 },
  preview: { state: !0 },
  busy: { state: !0 },
  message: { state: !0 }
}), k($e, "styles", j`
    :host { display: block; color: var(--primary-text-color); }
    section { ${T} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 18px; margin-bottom: 20px; }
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
customElements.get("cinetrack-letterboxd-import") || customElements.define("cinetrack-letterboxd-import", $e);
class xe extends q {
  constructor() {
    super();
    k(this, "now", re((/* @__PURE__ */ new Date()).toISOString()));
    this.busy = !1, this.result = "form", this.message = "";
  }
  firstUpdated() {
    this.shadowRoot.querySelector("dialog").showModal();
  }
  close() {
    this.busy || this.dispatchEvent(new CustomEvent("quick-close", { bubbles: !0, composed: !0 }));
  }
  submit(e) {
    var v;
    if (e.preventDefault(), this.busy) return;
    const t = e.currentTarget, a = new FormData(t), s = String(a.get("watched_at") ?? ""), r = String(a.get("season") ?? ""), n = String(a.get("episode") ?? "");
    if (r === "" != (n === "")) {
      const d = t.querySelector(r === "" ? '[name="season"]' : '[name="episode"]');
      d.setCustomValidity(g(this.hass, "Enter both season and episode, or leave both blank.")), d.reportValidity(), d.setCustomValidity("");
      return;
    }
    const c = new Date(s);
    if (!s || !Number.isFinite(c.getTime())) {
      (v = t.querySelector('[name="watched_at"]')) == null || v.reportValidity();
      return;
    }
    const u = String(a.get("rating") ?? "");
    this.dispatchEvent(new CustomEvent("quick-log-save", {
      detail: {
        watchedAt: c.toISOString(),
        ...u ? { rating: Number(u) } : {},
        ...r !== "" ? { season: Number(r), episode: Number(n) } : {}
      },
      bubbles: !0,
      composed: !0
    }));
  }
  render() {
    const e = (t) => g(this.hass, t);
    return l`<dialog aria-labelledby="quick-log-title" @cancel=${(t) => {
      t.preventDefault(), this.close();
    }}>
      <h2 id="quick-log-title">${this.result === "form" ? `${e("Log")} ${this.media.title}` : e(this.result === "saved" ? "Viewing saved" : "Viewing not confirmed")}</h2>
      ${this.message ? l`<p role="status">${this.message}</p>` : h}
      ${this.result === "form" ? l`<form @submit=${this.submit}>
        <label>${e("Watched at")}<input name="watched_at" type="datetime-local" required .value=${this.now} ?disabled=${this.busy}></label>
        <label>${e("Personal rating for this title")}
          <select name="rating" ?disabled=${this.busy}>
            <option value="">${e("Leave rating unchanged")}</option>
            ${Array.from({ length: 10 }, (t, a) => a + 1).map((t) => l`<option value=${t}>${t / 2} / 5</option>`)}
          </select>
        </label>
        <p>${e("Choosing a rating replaces any existing personal rating for this title.")}</p>
        ${this.media.media_type === "tv" ? l`<div class="episodes">
          <label>${e("Season")}<input name="season" type="number" min="0" max="10000" ?disabled=${this.busy}></label>
          <label>${e("Episode")}<input name="episode" type="number" min="1" max="10000" ?disabled=${this.busy}></label>
        </div><p>${e("Enter both to log an episode, or leave both blank to log the whole show.")}</p>` : h}
        <div class="actions">
          <button type="submit" class="primary" ?disabled=${this.busy}>${e(this.busy ? "Saving…" : "Save viewing")}</button>
          <button type="button" ?disabled=${this.busy} @click=${this.close}>${e("Cancel")}</button>
        </div>
      </form>` : l`
        ${this.result === "saved" && this.media.media_type === "movie" ? l`
          <p>${e("Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.")}</p>
          <div class="actions"><a class="link primary" href=${ae(this.media.title)} target="_blank" rel="noopener noreferrer">${e("Open Letterboxd ↗")}</a><button type="button" @click=${this.close}>${e("Done")}</button></div>
        ` : l`<button type="button" @click=${this.close}>${e("Done")}</button>`}
      `}
    </dialog>`;
  }
}
k(xe, "properties", {
  media: { attribute: !1 },
  hass: { attribute: !1 },
  busy: { type: Boolean },
  result: { type: String },
  message: { type: String }
}), k(xe, "styles", j`
    dialog { width: min(440px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; box-sizing: border-box; ${T} border-radius: var(--ha-card-border-radius, 12px); padding: 22px; background: var(--card-background-color); color: var(--primary-text-color); font: inherit; }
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
customElements.get("cinetrack-quick-log") || customElements.define("cinetrack-quick-log", xe);
const ge = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" },
  { id: "credits", label: "About & credits", icon: "mdi:information-outline" }
], oi = {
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
}, N = "This product uses the TMDB API but is not endorsed or certified by TMDB.", W = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
class _e extends q {
  constructor() {
    super();
    k(this, "requestId", 0);
    k(this, "collectionArtworkRequestId", 0);
    k(this, "searchRequestId", 0);
    k(this, "searchTimer");
    k(this, "animationTimer");
    k(this, "requestCheckGeneration", 0);
    k(this, "jellyseerrUnconfigured", !1);
    k(this, "detailRequestId", 0);
    k(this, "availabilityRequestId", 0);
    k(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    k(this, "availabilityServerCheckIds", /* @__PURE__ */ new Map());
    k(this, "connection");
    k(this, "connected");
    k(this, "metadataLanguage");
    k(this, "entryId");
    k(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.collectionArtwork = {}, this.collectionRefreshBusy = !1, this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityServerChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle", this.requests = [], this.jellyseerrQuery = "", this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle", this.jellyseerrSearchError = "", this.selectedJellyseerrState = "idle", this.quickLogResult = "form", this.quickLogMessage = "", this.requestChecks = {};
  }
  updated() {
    var n, c, u, v, d;
    const e = (n = this.hass) == null ? void 0 : n.connection, t = (c = this.hass) == null ? void 0 : c.connected, a = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id, s = (d = this.hass) == null ? void 0 : d.language, r = this.metadataLanguage !== s;
    this.metadataLanguage = s, e !== this.connection || t !== this.connected || a !== this.entryId ? (this.cancelPendingSearch(), this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, this.connection = e, this.connected = t, this.entryId = a, this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() && this.search();
    })) : r && this.hass && a && this.state === "ready" && (this.selected ? this.openMedia(this.selected) : this.section === "discover" && this.discoverQuery.trim() ? this.search() : this.section === "overview" && this.loadSuggestions(this.hass, a, this.history));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.requestId++, this.availabilityRequestId++, this.detailRequestId++, this.cancelPendingSearch(), this.requestCheckGeneration++, this.animationTimer && clearTimeout(this.animationTimer);
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() && this.searchState === "loading" && this.search();
    });
  }
  async loadWorkspace(e = !1) {
    var r, n, c, u;
    const t = ++this.requestId, a = this.hass, s = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (e || (this.overview = void 0, this.profileId = void 0), !a || !s) {
      this.state = a && !s ? "error" : "loading";
      return;
    }
    if (!a.connected) {
      this.state = "offline";
      return;
    }
    e || (this.state = "loading");
    try {
      const v = await Xt(a, s), d = v.profile.id, [p, y, f, $, b, x] = await Promise.all([
        bt(a, s, d, "library"),
        bt(a, s, d, "watchlist"),
        ii(a, s, d),
        yt(a, s, d, "library"),
        yt(a, s, d, "watchlist"),
        ei(a, s, d)
      ]);
      if (t !== this.requestId || !this.isConnected) return;
      this.overview = v, this.profileId = d, this.library = p, this.watchlist = y, this.history = f, this.recentLibrary = $, this.recentWatchlist = b, this.requests = x, this.state = "ready", this.section === "overview" ? (this.loadCollectionArtwork(a, s, this.overviewMedia()), this.loadSuggestions(a, s, f)) : this.section === "library" || this.section === "watchlist" ? this.loadCollectionArtwork(
        a,
        s,
        this.section === "library" ? p : y
      ) : (this.section === "history" || this.section === "requests") && this.loadCollectionArtwork(
        a,
        s,
        this.section === "history" ? f.map((w) => w.media) : x.map((w) => w.media)
      ), this.section === "availability" && this.loadAvailabilityItems(a, s, d);
    } catch {
      if (t !== this.requestId || !this.isConnected) return;
      e && ((c = this.hass) != null && c.connected) ? this.notice = `${this.notice ? `${this.notice} ` : ""}${g(this.hass, "Could not refresh CineTrack data. Try refreshing again.")}` : this.state = (u = this.hass) != null && u.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(e, t, a) {
    var n, c, u;
    const s = (n = a == null ? void 0 : a[0]) == null ? void 0 : n.media, r = s == null ? void 0 : s.external_ids.find((v) => v.namespace === "tmdb");
    if (!s || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const v = await he(e, t, s.media_type, r.value);
      this.section === "overview" && this.isConnected && e.language === ((c = this.hass) == null ? void 0 : c.language) && (this.suggestions = v.recommendations);
    } catch {
      e.language === ((u = this.hass) == null ? void 0 : u.language) && (this.suggestions = []);
    }
  }
  navigate(e) {
    var t, a, s, r, n, c, u, v;
    if (!(e === this.section && !this.selected)) {
      if (this.section === "availability" && e !== "availability" && this.availabilityRequestId++, this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.previewKey = void 0, this.section = e, this.state === "ready" && (e === "library" || e === "watchlist")) {
        const d = this.hass, p = (a = (t = this.panel) == null ? void 0 : t.config) == null ? void 0 : a.config_entry_id;
        d && p && this.loadCollectionArtwork(
          d,
          p,
          e === "library" ? this.library : this.watchlist
        );
      }
      if (this.state === "ready" && e === "overview") {
        const d = this.hass, p = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
        d && p && (this.loadCollectionArtwork(d, p, this.overviewMedia()), this.loadSuggestions(d, p, this.history));
      }
      if (this.state === "ready" && (e === "history" || e === "requests")) {
        const d = this.hass, p = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
        d && p && this.loadCollectionArtwork(
          d,
          p,
          e === "history" ? this.history.map((y) => y.media) : this.requests.map((y) => y.media)
        );
      }
      if (this.state === "ready" && e === "availability") {
        const d = this.hass, p = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id;
        d && p && this.profileId && this.loadAvailabilityItems(d, p, this.profileId);
      }
    }
  }
  async refresh() {
    ["overview", "history", "availability", "requests"].includes(this.section) && !this.selected && (this.collectionArtworkRequestId++, this.collectionArtwork = {}), await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
  }
  overviewMedia() {
    const e = [
      ...this.history.slice(0, 5).map((t) => t.media),
      ...this.recentWatchlist.slice(0, 5).map((t) => t.media),
      ...this.recentLibrary.slice(0, 5).map((t) => t.media)
    ];
    return [...new Map(e.map((t) => [t.id, t])).values()];
  }
  async refreshCollection() {
    var a, s;
    if (this.collectionRefreshBusy) return;
    const e = this.hass, t = (s = (a = this.panel) == null ? void 0 : a.config) == null ? void 0 : s.config_entry_id;
    if (!(!e || !t)) {
      this.collectionRefreshBusy = !0, this.collectionArtworkRequestId++, this.collectionArtwork = {};
      try {
        await this.loadWorkspace(!0);
      } finally {
        this.collectionRefreshBusy = !1;
      }
    }
  }
  async loadCollectionArtwork(e, t, a) {
    const s = ++this.collectionArtworkRequestId, r = [...new Map(a.map((n) => [n.id, n])).values()].filter(
      (n) => !Object.prototype.hasOwnProperty.call(this.collectionArtwork, n.id) && n.external_ids.some((c) => c.namespace === "tmdb")
    );
    for (let n = 0; n < r.length; n += 6) {
      const c = await Promise.all(
        r.slice(n, n + 6).map(async (u) => {
          var d;
          const v = (d = u.external_ids.find((p) => p.namespace === "tmdb")) == null ? void 0 : d.value;
          if (!v) return [u.id, null];
          try {
            const p = await he(e, t, u.media_type, v);
            return [u.id, p.summary.poster_path];
          } catch {
            return [u.id, null];
          }
        })
      );
      if (s !== this.collectionArtworkRequestId || !this.isConnected) return;
      this.collectionArtwork = {
        ...this.collectionArtwork,
        ...Object.fromEntries(c)
      };
    }
  }
  collectionMediaCard(e) {
    const t = this.collectionArtwork[e.id];
    return {
      ...te(e),
      ...t ? { poster_path: t } : {}
    };
  }
  openSidebar() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  async openMedia(e) {
    var c, u, v;
    this.previewKey = void 0, this.selected = e, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.selectedJellyseerr = void 0, this.selectedJellyseerrError = void 0, this.selectedJellyseerrState = "idle", this.notice = "", this.detailState = "loading";
    const t = ++this.detailRequestId, a = this.hass, s = (u = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : u.config_entry_id, r = this.profileId;
    if (!a || !s || !r || !a.connected) {
      this.detailState = "error";
      return;
    }
    const n = ((v = e.external_ids) == null ? void 0 : v.find((d) => d.namespace === "tmdb")) ?? (e.external_id ? { namespace: "tmdb", value: e.external_id } : void 0);
    try {
      let d = e.id;
      if (!d && n) {
        const _ = await de(a, s, r, e.media_type, n);
        _.media && (d = _.media.id);
      }
      const p = d ? ft(a, s, r, d) : Promise.resolve(void 0), y = n ? he(a, s, e.media_type, n.value).catch(() => {
      }) : Promise.resolve(void 0), f = n ? ue(a, s, e.media_type, n.value).then((_) => ({ availability: _ })).catch(() => ({ error: g(this.hass, "Availability could not be checked. Try refreshing.") })) : Promise.resolve({}), $ = n ? H(
        a,
        s,
        r,
        e.media_type,
        n.value
      ).then((_) => ({ status: _ })).catch(() => ({ error: g(this.hass, "Jellyseerr is unavailable. Local CineTrack tracking is unaffected.") })) : Promise.resolve({}), [b, x, w, C] = await Promise.all([
        p,
        y,
        f,
        $
      ]);
      if (t !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = b, this.metadataDetails = x, w.availability ? (this.selectedAvailability = w.availability, this.selectedAvailabilityState = "ready") : w.error && (this.selectedAvailabilityError = w.error, this.selectedAvailabilityState = "error"), C.status ? (this.selectedJellyseerr = C.status, this.selectedJellyseerrState = C.status.configured ? "ready" : "unconfigured") : C.error && (this.selectedJellyseerrError = C.error, this.selectedJellyseerrState = "error"), this.detailState = "ready", n && !x && (this.notice = g(this.hass, "TMDB details are unavailable. Your local tracking data is still available."));
    } catch {
      if (t !== this.detailRequestId || !this.isConnected) return;
      this.detailState = "error";
    }
  }
  cancelPendingSearch() {
    this.searchTimer && clearTimeout(this.searchTimer), this.searchTimer = void 0, this.searchRequestId++;
  }
  updateSearchQuery(e, t = !1) {
    this.discoverQuery = e, this.cancelPendingSearch(), this.searchResults = void 0, this.searchPage = 1, this.previewKey = void 0, this.searchError = "", e.trim() ? (this.searchState = "loading", t || (this.searchTimer = setTimeout(() => {
      this.search();
    }, 350))) : this.searchState = "idle";
  }
  changeDiscoverType(e) {
    this.discoverType !== e && (this.discoverType = e, this.search());
  }
  async refreshDiscover() {
    this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, await Promise.all([this.loadWorkspace(!0), this.search()]);
  }
  async search(e, t = 1) {
    var u, v;
    e == null || e.preventDefault(), this.cancelPendingSearch();
    const a = this.searchRequestId, s = this.discoverQuery.trim(), r = this.hass, n = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id;
    if (!s || !r || !n || !r.connected) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.previewKey = void 0, this.searchError = "", this.searchPage = t;
    const c = this.discoverType;
    try {
      const d = await ai(r, n, c, s, t);
      if (a !== this.searchRequestId || !this.isConnected) return;
      this.searchResults = d, this.searchState = "ready";
    } catch {
      if (a !== this.searchRequestId || !this.isConnected) return;
      this.searchError = g(this.hass, "TMDB search failed. Check your connection and try again."), this.searchState = "error";
    }
  }
  async searchJellyseerrCatalog(e) {
    var r, n;
    e == null || e.preventDefault();
    const t = this.jellyseerrQuery.trim(), a = this.hass, s = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!t || !a || !s) {
      this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle";
      return;
    }
    this.jellyseerrSearchState = "loading", this.jellyseerrSearchError = "";
    try {
      const c = await ti(a, s, t);
      this.jellyseerrSearchResults = c.items, this.jellyseerrSearchState = c.configured ? "ready" : "unconfigured";
    } catch {
      this.jellyseerrSearchError = g(
        this.hass,
        "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration."
      ), this.jellyseerrSearchState = "error";
    }
  }
  async refreshRequestStatus(e) {
    var s, r;
    const t = this.hass, a = (r = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : r.config_entry_id;
    if (!(!t || !a || !this.profileId || this.busy)) {
      this.busy = !0;
      try {
        const n = await pe(t, a, this.profileId, e);
        this.notice = g(this.hass, n.removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed."), this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
      } catch {
        this.notice = g(this.hass, "Could not confirm the request status. Check Jellyseerr before retrying.");
      } finally {
        this.busy = !1;
      }
    }
  }
  async deleteRequest(e) {
    var r, n;
    const t = this.hass, a = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id, s = this.profileId;
    if (!(!t || !a || !s || !this.overview || this.busy) && window.confirm(A(this.hass, "Cancel the request for {title} in Jellyseerr and remove its CineTrack record? This may affect other users.", { title: e.media.title }))) {
      this.busy = !0;
      try {
        await si(t, a, s, this.overview.revision, e.request.id), this.notice = g(this.hass, "The request was removed from Jellyseerr and CineTrack."), this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
      } catch {
        this.notice = g(this.hass, "Could not confirm request removal. Refresh its status or check Jellyseerr before trying again.");
      } finally {
        this.busy = !1;
      }
    }
  }
  onSelectMedia(e) {
    const t = e.detail;
    t != null && t.media && this.openMedia(t.media);
  }
  mediaKey(e) {
    return `${e.media_type}:${e.external_id ?? e.id ?? ""}`;
  }
  isUpcoming(e) {
    const t = e.release_date;
    if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return !1;
    const a = /* @__PURE__ */ new Date(`${t}T00:00:00Z`);
    return !Number.isFinite(a.getTime()) || a.toISOString().slice(0, 10) !== t ? !1 : t > re((/* @__PURE__ */ new Date()).toISOString()).slice(0, 10);
  }
  matchesMedia(e, t) {
    return e.media_type === t.media_type && (e.id === t.id || !!(t.external_id && e.external_ids.some(
      (a) => a.namespace === "tmdb" && a.value === t.external_id
    )));
  }
  requestStatusLabel(e) {
    if (me(this.hass) !== "nl") return e;
    const a = {
      pending: "Pending approval",
      approved: "Approved, not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Unknown",
      "partially available": "Partially available",
      "being added": "Being added",
      "pending in media server": "Pending in the media server"
    }[e];
    return a ? g(this.hass, a).toLocaleLowerCase("nl") : e;
  }
  requestInfo(e) {
    const t = this.requestChecks[this.mediaKey(e)], a = this.requests.find((n) => n.request.provider === "jellyseerr" && this.matchesMedia(n.media, e));
    let s, r = !1;
    if (t && typeof t != "string" && t.configured ? t.local_request_status === "unknown" ? (s = "unknown", r = !0) : t.library_status === "available" ? s = "available" : t.library_status === "partially_available" ? s = "partially available" : t.request_status && t.request_status !== "declined" ? s = t.request_status : t.library_status === "processing" || t.library_status === "pending" ? s = t.library_status === "processing" ? "being added" : "pending in media server" : (s = t.local_request_status, r = !!s) : (s = a == null ? void 0 : a.request.status, r = !!s), s && !["declined", "failed"].includes(s))
      return { label: `${r ? g(this.hass, "Last CineTrack request") : "Jellyseerr"}: ${this.requestStatusLabel(s)}`, uncertain: s === "unknown" };
    if (t === "error") return { label: g(this.hass, "Jellyseerr status unavailable"), uncertain: !0 };
  }
  async inspectMedia(e) {
    var u, v;
    const { media: t } = e.detail, a = this.mediaKey(t), s = this.hass, r = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id, n = this.profileId;
    if (this.isUpcoming(t) || !t.external_id || !(s != null && s.connected) || !r || !n || this.jellyseerrUnconfigured || this.requestChecks[a]) return;
    const c = this.requestCheckGeneration;
    this.requestChecks = { ...this.requestChecks, [a]: "loading" };
    try {
      let d = await H(s, r, n, t.media_type, t.external_id);
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      if (d.configured && d.local_request_id && !d.request_status) {
        const p = await pe(s, r, n, d.local_request_id);
        if (c !== this.requestCheckGeneration || !this.isConnected) return;
        p.changed && (await this.loadWorkspace(!0), d = await H(s, r, n, t.media_type, t.external_id));
      }
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [a]: d }, d.configured || (this.jellyseerrUnconfigured = !0);
    } catch {
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [a]: "error" }, this.notice = g(this.hass, "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.");
    }
  }
  celebrateQuickAction(e, t) {
    this.animationTimer && clearTimeout(this.animationTimer), this.animatedQuickAction = { key: this.mediaKey(e), action: t }, this.animationTimer = setTimeout(() => {
      this.animatedQuickAction = void 0;
    }, 700);
  }
  async handleQuickAction(e) {
    var d, p, y;
    const { media: t, action: a } = e.detail;
    if (this.busy || a !== "watchlist" && this.isUpcoming(t)) return;
    if (a === "log") {
      this.quickLogMedia = t, this.quickLogResult = "form", this.quickLogMessage = "";
      return;
    }
    const s = this.hass, r = (p = (d = this.panel) == null ? void 0 : d.config) == null ? void 0 : p.config_entry_id, n = this.profileId;
    if (!s || !r || !n || !s.connected) {
      this.notice = g(this.hass, "Home Assistant is disconnected. Reconnect and try again.");
      return;
    }
    this.busy = !0, this.notice = "";
    let c = !1, u = !1;
    const v = a === "watchlist" ? this.watchlist.find((f) => this.matchesMedia(f, t)) : void 0;
    try {
      if (a === "request") {
        if (!t.external_id) throw new Error("Missing TMDB reference");
        if (!(await H(s, r, n, t.media_type, t.external_id)).configured) {
          this.notice = g(this.hass, "Jellyseerr is not configured. Configure it in CineTrack options to request titles.");
          return;
        }
      }
      let f;
      if (v) {
        if (!t.external_id) throw new Error("Missing TMDB reference");
        const $ = await de(s, r, n, t.media_type, {
          namespace: "tmdb",
          value: t.external_id
        });
        if (!$.media || $.media.id !== v.id) throw new Error("Watchlist changed");
        f = { mediaId: $.media.id, revision: $.revision };
      } else
        f = await this.resolveLocalMedia(s, r, n, t);
      if (a === "watchlist")
        await S(s, v ? "collection/remove" : "watchlist/add", r, n, f.revision, {
          media_id: f.mediaId,
          ...v ? { kind: "watchlist" } : {}
        }), this.notice = A(this.hass, v ? "{title} was removed from your watchlist." : "{title} is on your watchlist.", { title: t.title }), u = !0;
      else {
        c = !0;
        const b = ((y = (await wt(s, r, n, f.revision, f.mediaId)).value) == null ? void 0 : y.status) ?? "unknown";
        this.notice = b === "unknown" ? g(this.hass, "The request outcome is unknown. Check Requests and refresh its status before trying again.") : A(this.hass, "Jellyseerr request status for {title}: {status}.", { title: t.title, status: this.requestStatusLabel(b) }), u = ["pending", "approved", "available"].includes(b);
      }
      this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0), u && this.celebrateQuickAction(t, a);
    } catch {
      this.notice = g(this.hass, a === "request" ? c ? "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying." : "Jellyseerr could not be reached or the title could not be prepared. No request was submitted." : "Could not update your watchlist. Refresh and try again.");
    } finally {
      this.busy = !1;
    }
  }
  async saveQuickLog(e) {
    var v, d;
    const t = this.quickLogMedia, a = this.hass, s = (d = (v = this.panel) == null ? void 0 : v.config) == null ? void 0 : d.config_entry_id, r = this.profileId;
    if (!t || !a || !s || !r || this.busy) return;
    const n = e.detail;
    this.busy = !0, this.quickLogMessage = "";
    let c = !1, u = !1;
    try {
      const p = await this.resolveLocalMedia(a, s, r, t), y = await ft(a, s, r, p.mediaId);
      c = !0;
      const f = await S(a, "viewing/record", s, r, y.revision, {
        media_id: p.mediaId,
        watched_at: n.watchedAt,
        ...n.season !== void 0 ? { season: n.season, episode: n.episode } : {}
      });
      u = !0, this.quickLogResult = "saved", this.quickLogMessage = g(this.hass, "Viewing saved in CineTrack."), n.rating !== void 0 && (await S(a, y.rating ? "rating/update" : "rating/set", s, r, f.revision, {
        media_id: p.mediaId,
        value: n.rating
      }), this.quickLogMessage = g(this.hass, "Viewing and personal rating saved in CineTrack.")), await this.loadWorkspace();
    } catch {
      u ? (this.quickLogMessage = g(this.hass, "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again."), await this.loadWorkspace()) : c ? (this.quickLogResult = "uncertain", this.quickLogMessage = g(this.hass, "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.")) : this.quickLogMessage = g(this.hass, "Could not prepare this title for logging. Check the connection and try again.");
    } finally {
      this.busy = !1;
    }
  }
  async handleTrackingAction(e) {
    var n, c, u, v, d, p, y, f, $;
    const t = e.detail;
    if (!t || !this.selected || this.busy) return;
    if (t.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (t.action === "request-refresh") {
      const b = t.requestId, x = this.hass, w = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
      if (typeof b != "string" || !x || !w || !this.profileId) return;
      this.busy = !0;
      try {
        const C = await pe(x, w, this.profileId, b), _ = g(this.hass, C.removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.");
        await this.loadWorkspace(), this.selected && await this.openMedia(this.selected), this.notice = _;
      } catch {
        this.notice = g(this.hass, "Could not confirm the request status. Do not retry until Jellyseerr has been checked.");
      } finally {
        this.busy = !1;
      }
      return;
    }
    if (t.action === "collection" && t.present === !1 && !window.confirm(A(
      this.hass,
      "Remove {title} from your {kind}? Viewing history and ratings will remain.",
      { title: this.selected.title, kind: me(this.hass) === "nl" ? g(this.hass, t.kind === "library" ? "Library" : "Watchlist").toLowerCase() : String(t.kind) }
    )) || t.action === "remove-viewing" && !window.confirm(g(this.hass, "Remove this viewing session? This cannot be undone.")) || t.action === "rating" && t.value === 0 && !window.confirm(g(this.hass, "Remove your personal rating?"))) return;
    const a = this.hass, s = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id, r = this.profileId;
    if (!(!a || !s || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (t.action === "collection") {
          const b = t.kind, x = await this.ensureLocalMedia(a, s, r);
          t.present === !0 ? await S(
            a,
            `${b}/add`,
            s,
            r,
            x.revision,
            { media_id: x.mediaId }
          ) : await S(
            a,
            "collection/remove",
            s,
            r,
            this.overview.revision,
            { media_id: x.mediaId, kind: b }
          );
        } else if (t.action === "request") {
          const b = await this.ensureLocalMedia(a, s, r), w = ((d = (await wt(
            a,
            s,
            r,
            b.revision,
            b.mediaId
          )).value) == null ? void 0 : d.status) ?? "unknown";
          this.notice = w === "unknown" ? g(this.hass, "The request outcome is unknown. Refresh its status before trying again.") : A(this.hass, "Jellyseerr request status: {status}.", { status: this.requestStatusLabel(w) });
        } else if (t.action === "rating") {
          const b = this.localDetails;
          if (!b) throw new Error("Missing local media");
          const x = b.media.id;
          if (t.value === 0)
            await S(
              a,
              "rating/remove",
              s,
              r,
              this.overview.revision,
              { media_id: x }
            );
          else {
            const w = b.rating ? "rating/update" : "rating/set";
            await S(
              a,
              w,
              s,
              r,
              this.overview.revision,
              { media_id: x, value: t.value }
            );
          }
        } else if (t.action === "record-viewing") {
          const b = await this.ensureLocalMedia(a, s, r);
          await S(
            a,
            "viewing/record",
            s,
            r,
            b.revision,
            {
              media_id: b.mediaId,
              watched_at: t.watchedAt,
              ...t.season !== void 0 ? { season: t.season, episode: t.episode } : {}
            }
          );
        } else if (t.action === "progress") {
          const b = (p = this.localDetails) == null ? void 0 : p.media.id;
          if (!b) throw new Error("Missing local media");
          await S(
            a,
            "progress/set",
            s,
            r,
            this.overview.revision,
            { media_id: b, season: t.season, episode: t.episode }
          );
        } else if (t.action === "edit-viewing") {
          if (!((y = this.localDetails) == null ? void 0 : y.media.id)) throw new Error("Missing local media");
          await S(
            a,
            "viewing/update",
            s,
            r,
            this.overview.revision,
            { viewing_id: t.viewingId, watched_at: t.watchedAt }
          );
        } else if (t.action === "remove-viewing") {
          if (!((f = this.localDetails) == null ? void 0 : f.media.id)) throw new Error("Missing local media");
          await S(
            a,
            "viewing/remove",
            s,
            r,
            this.overview.revision,
            { viewing_id: t.viewingId }
          );
        }
        this.notice = g(this.hass, t.action === "record-viewing" && (($ = this.selected) == null ? void 0 : $.media_type) === "movie" ? "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there." : "Your changes have been saved."), await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = g(this.hass, t.action === "request" ? "Could not confirm the Jellyseerr request. Refresh request status before retrying." : "Could not save your change. Your data may have changed; refresh and try again.");
      } finally {
        this.busy = !1;
      }
    }
  }
  async ensureLocalMedia(e, t, a) {
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    return this.resolveLocalMedia(e, t, a, this.selected);
  }
  async resolveLocalMedia(e, t, a, s) {
    var u;
    const r = ((u = s.external_ids) == null ? void 0 : u.find((v) => v.namespace === "tmdb")) ?? (s.external_id ? { namespace: "tmdb", value: s.external_id } : void 0);
    if (!r) throw new Error("A provider reference is required for this title");
    const n = await de(
      e,
      t,
      a,
      s.media_type,
      r
    );
    if (n.media) return { mediaId: n.media.id, revision: n.revision };
    const c = await S(
      e,
      "media/create",
      t,
      a,
      n.revision,
      {
        title: s.title,
        media_type: s.media_type,
        external_ids: [r]
      }
    );
    if (!c.value) throw new Error("Media creation returned no record");
    return { mediaId: c.value.id, revision: c.revision };
  }
  async refreshSelectedAvailability() {
    var r, n, c;
    if (!this.selected) return;
    const e = ((r = this.selected.external_ids) == null ? void 0 : r.find((u) => u.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), t = this.hass, a = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
    if (!e || !t || !a || !t.connected) return;
    const s = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const u = await ue(
        t,
        a,
        this.selected.media_type,
        e.value,
        !0
      );
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = u, this.selectedAvailabilityState = "ready";
    } catch {
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = g(this.hass, "Availability could not be refreshed. Try again later."), this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(e, t, a) {
    const s = ++this.availabilityRequestId;
    this.availabilityChecks = {}, this.availabilityServerChecks = {};
    const r = this.requests.filter(
      (c) => ["pending", "approved", "available", "unknown"].includes(c.request.status)
    ), n = [...new Map(
      [...this.library, ...this.watchlist, ...r.map((c) => c.media)].map((c) => [c.id, c])
    ).values()];
    this.availabilityMedia = n, this.availabilityState = "ready", this.loadCollectionArtwork(e, t, n), this.loadAvailabilityStatuses(e, t, a, n, s);
  }
  async loadAvailabilityStatuses(e, t, a, s, r) {
    let n = !1;
    const c = s.filter((u) => u.external_ids.some((v) => v.namespace === "tmdb"));
    for (let u = 0; u < c.length; u += 4) {
      if (r !== this.availabilityRequestId || !this.isConnected) return;
      const v = c.slice(u, u + 4);
      if (await Promise.all(v.map(async (d) => {
        await Promise.all([
          this.checkAvailability(d),
          n ? Promise.resolve() : this.checkAvailabilityServer(e, t, a, d, r)
        ]);
      })), r !== this.availabilityRequestId || !this.isConnected) return;
      v.some((d) => {
        const p = this.availabilityServerChecks[d.id];
        return p && typeof p != "string" && !p.configured;
      }) && (n = !0);
    }
  }
  async checkAvailabilityServer(e, t, a, s, r) {
    const n = s.external_ids.find((u) => u.namespace === "tmdb");
    if (!n) return;
    const c = (this.availabilityServerCheckIds.get(s.id) ?? 0) + 1;
    this.availabilityServerCheckIds.set(s.id, c), this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: "loading" };
    try {
      const u = await H(e, t, a, s.media_type, n.value);
      if (r !== this.availabilityRequestId || this.availabilityServerCheckIds.get(s.id) !== c || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: u };
    } catch {
      if (r !== this.availabilityRequestId || this.availabilityServerCheckIds.get(s.id) !== c || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: "error" };
    }
  }
  async refreshAvailabilityRow(e, t) {
    var n, c;
    const a = this.hass, s = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id, r = this.profileId;
    !a || !s || !r || await Promise.all([
      this.checkAvailability(e, t),
      this.checkAvailabilityServer(a, s, r, e, this.availabilityRequestId)
    ]);
  }
  async checkAvailability(e, t = !1) {
    var u, v;
    const a = e.external_ids.find((d) => d.namespace === "tmdb"), s = this.hass, r = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id;
    if (!a || !s || !r || !s.connected) return;
    const n = this.availabilityRequestId, c = (this.availabilityCheckIds.get(e.id) ?? 0) + 1;
    this.availabilityCheckIds.set(e.id, c), this.availabilityChecks = {
      ...this.availabilityChecks,
      [e.id]: { state: "loading" }
    };
    try {
      const d = await ue(
        s,
        r,
        e.media_type,
        a.value,
        t
      );
      if (n !== this.availabilityRequestId || this.availabilityCheckIds.get(e.id) !== c || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [e.id]: { state: "ready", availability: d }
      };
    } catch {
      if (n !== this.availabilityRequestId || this.availabilityCheckIds.get(e.id) !== c || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [e.id]: { state: "error" }
      };
    }
  }
  async onHistoryRemove(e) {
    var r, n;
    const t = e.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId || !window.confirm(g(this.hass, "Remove this viewing session? This cannot be undone."))) return;
    const a = this.hass, s = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await S(
          a,
          "viewing/remove",
          s,
          this.profileId,
          this.overview.revision,
          { viewing_id: t.viewingId }
        ), this.notice = g(this.hass, "Viewing session removed."), await this.loadWorkspace();
      } catch {
        this.notice = g(this.hass, "Could not remove the viewing. Refresh and try again.");
      } finally {
        this.historyBusy = !1;
      }
    }
  }
  async onHistoryEdit(e) {
    var r, n;
    const t = e.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId) return;
    const a = this.hass, s = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!a || !s || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await S(
          a,
          "viewing/update",
          s,
          this.profileId,
          this.overview.revision,
          { viewing_id: t.viewingId, watched_at: t.watchedAt }
        ), this.notice = g(this.hass, "Viewing session updated."), await this.loadWorkspace();
      } catch {
        this.notice = g(this.hass, "Could not update the viewing. Refresh and try again.");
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
      const s = this.history.some((n) => n.media.id === a.id), r = a.media_type === "movie" ? s : this.history.some(
        (n) => n.media.id === a.id && n.viewing.season === null && n.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), t = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((a, s) => [a.media.id, s])
    );
    return e.sort((a, s) => this.sortOrder === "title" ? a.title.localeCompare(s.title) : this.sortOrder === "type" ? a.media_type.localeCompare(s.media_type) || a.title.localeCompare(s.title) : (t.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (t.get(s.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(e) {
    return this.section === "watchlist" ? g(this.hass, "Watchlist") : e.media_type === "tv" ? this.history.some(
      (t) => t.media.id === e.id && t.viewing.season === null && t.viewing.episode === null
    ) ? g(this.hass, "Watched") : g(this.hass, this.history.some((t) => t.media.id === e.id) ? "Episode logged" : "Unstarted") : g(this.hass, this.history.some((t) => t.media.id === e.id) ? "Watched" : "Unwatched");
  }
  cardFromSummary(e) {
    return qt(e);
  }
  renderState(e, t, a, s = !1) {
    return l`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${e}></ha-icon></div>
      <div><h2>${t}</h2><p class="muted">${a}</p></div>
      ${s ? l`<button class="retry" @click=${this.refresh}>${g(this.hass, "Try again")}</button>` : h}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return h;
    const e = (r) => g(this.hass, r), t = this.overview.counts, a = [
      { label: e("In your library"), value: t.library, icon: "mdi:movie-open-outline" },
      { label: e("On your watchlist"), value: t.watchlist, icon: "mdi:bookmark-outline" },
      { label: e("Titles watched"), value: t.watched, icon: "mdi:check-circle-outline" },
      { label: e("Viewing sessions"), value: t.viewings, icon: "mdi:history" }
    ], s = this.history.slice(0, 5);
    return l`
      <div class="summary">${a.map((r) => l`<div class="stat"><ha-icon icon=${r.icon}></ha-icon><strong>${r.value}</strong><span>${r.label}</span></div>`)}</div>
      <div class="subhead"><h2>${e("Recently watched")}</h2><button @click=${() => this.navigate("history")}>${e("All history")}</button></div>
      ${s.length ? l`<div class="rail">${s.map((r) => l`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${r.viewing.diary_date ?? new Date(r.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${e("Your viewing history will show up here after your first viewing.")}</div>`}
      <div class="subhead"><h2>${e("Watchlist highlights")}</h2><button @click=${() => this.navigate("watchlist")}>${e("View watchlist")}</button></div>
      ${this.recentWatchlist.length ? l`<div class="rail">${this.recentWatchlist.slice(0, 5).map((r) => l`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${new Date(r.added_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${e("Your watchlist is empty. Search for a title in Discover to add one.")}</div>`}
      <div class="subhead"><h2>${e("Recently added")}</h2><button @click=${() => this.navigate("library")}>${e("Open library")}</button></div>
      ${this.recentLibrary.length ? l`<div class="rail">${this.recentLibrary.slice(0, 5).map((r) => l`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${new Date(r.added_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${e("Your library is empty. Add a title from Discover to get started.")}</div>`}
      ${this.suggestions.length ? l`<div class="subhead"><h2>${e("Suggested for you")}</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((r) => l`<cinetrack-media-tile .hass=${this.hass} .media=${this.cardFromSummary(r)} .posterOnly=${!0} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : h}
      ${this.suggestions.length || this.overviewMedia().some((r) => r.external_ids.some((n) => n.namespace === "tmdb")) ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${W} alt="The Movie Database" loading="lazy"></a> · ${e(N)} ${e("Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>` : h}
    `;
  }
  renderCollection() {
    const e = this.filteredMedia(), t = (a) => g(this.hass, a);
    return l`
      <div class="toolbar collection-toolbar">
        <form class="discover-search collection-search" @submit=${(a) => a.preventDefault()}>
          <label for="collection-search">${t("Search this collection")}</label>
          <div class="search-field">
            <input id="collection-search" type="search" .value=${this.filterQuery}
              @input=${(a) => {
      this.filterQuery = a.target.value;
    }}
              placeholder=${t("Search by title")}>
            ${this.filterQuery ? l`<button type="button" aria-label=${t("Clear search")} title=${t("Clear search")}
              @click=${() => {
      var a, s;
      this.filterQuery = "", (s = (a = this.shadowRoot) == null ? void 0 : a.querySelector("#collection-search")) == null || s.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : h}
            <button type="submit" aria-label=${t("Search collection")} title=${t("Search collection")}><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </form>
        <button type="button" class="action collection-refresh refresh-control" aria-label=${t("Refresh collection")} title=${t("Refresh collection")}
          ?disabled=${this.collectionRefreshBusy} @click=${this.refreshCollection}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <label>${t("Type")}<select .value=${this.filterType} @change=${(a) => {
      this.filterType = a.target.value;
    }}><option value="all">${t("All titles")}</option><option value="movie">${t("Movies")}</option><option value="tv">${t("TV shows")}</option></select></label>
        ${this.section === "library" ? l`<label>${t("Viewing status")}<select .value=${this.filterStatus} @change=${(a) => {
      this.filterStatus = a.target.value;
    }}><option value="all">${t("All")}</option><option value="watched">${t("Watched")}</option><option value="unwatched">${t("Unwatched")}</option></select></label>` : h}
        <label>${t("Sort")}<select .value=${this.sortOrder} @change=${(a) => {
      this.sortOrder = a.target.value;
    }}><option value="recent">${t("Recently added")}</option><option value="title">${t("Title")}</option><option value="type">${t("Media type")}</option></select></label>
      </div>
      ${e.length ? l`<div class="media-grid">${e.map((a) => l`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(a)} .posterOnly=${!0} status=${this.statusFor(a)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">${t(this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover.")}</div>`}
    `;
  }
  renderDiscover() {
    var t, a;
    const e = (s) => g(this.hass, s);
    return l`
      <form class="search-form discover-form" @submit=${(s) => this.search(s)}>
        <div class="discover-search">
          <label for="discover-search">${e("Search movies and shows")}</label>
          <div class="search-field">
            <input id="discover-search" type="search" maxlength="500" .value=${this.discoverQuery}
              @input=${(s) => this.updateSearchQuery(s.target.value, s.isComposing)}
              @compositionend=${(s) => this.updateSearchQuery(s.target.value)}
              placeholder=${e("Search by title")}>
            ${this.discoverQuery ? l`<button type="button" aria-label=${e("Clear search")} title=${e("Clear search")}
              @click=${() => {
      var s, r;
      this.updateSearchQuery(""), (r = (s = this.shadowRoot) == null ? void 0 : s.querySelector("#discover-search")) == null || r.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : h}
            <button type="submit" aria-label=${e("Search")} title=${e("Search")}><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </div>
        <button type="button" class="action discover-refresh refresh-control" aria-label=${e("Refresh search and library")} title=${e("Refresh search and library")} @click=${this.refreshDiscover}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <div class="search-type" role="group" aria-label=${e("Media type")}>
          <button type="button" aria-pressed=${this.discoverType === "movie"} @click=${() => this.changeDiscoverType("movie")}><ha-icon icon="mdi:movie-open-outline" aria-hidden="true"></ha-icon>${e("Movies")}</button>
          <button type="button" aria-pressed=${this.discoverType === "tv"} @click=${() => this.changeDiscoverType("tv")}><ha-icon icon="mdi:television" aria-hidden="true"></ha-icon>${e("TV shows")}</button>
        </div>
      </form>
      ${this.searchState === "loading" ? this.renderState("mdi:loading", e("Searching TMDB"), e("Looking for matching titles.")) : h}
      ${this.searchState === "error" ? l`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.search()}>${e("Try again")}</button></div>` : h}
      ${this.searchState === "ready" && ((t = this.searchResults) != null && t.items.length) ? l`<div class="media-grid discover-grid">${this.searchResults.items.map((s) => {
      var n;
      const r = this.cardFromSummary(s);
      return l`<cinetrack-media-tile .hass=${this.hass} .media=${r} .quickActions=${!0}
              .preview=${this.previewKey === this.mediaKey(r)} .busy=${this.busy}
              .inWatchlist=${this.watchlist.some((c) => this.matchesMedia(c, r))}
              .upcoming=${this.isUpcoming(r)} .requestInfo=${this.requestInfo(r)}
              .animateAction=${((n = this.animatedQuickAction) == null ? void 0 : n.key) === this.mediaKey(r) ? this.animatedQuickAction.action : void 0}
              @inspect-media=${this.inspectMedia}
              @preview-media=${(c) => {
        this.previewKey = this.mediaKey(r), this.inspectMedia(c);
      }}
              @quick-action=${this.handleQuickAction}
              @select-media=${this.onSelectMedia}></cinetrack-media-tile>`;
    })}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>${e("Previous")}</button><span>${e("Page")} ${this.searchResults.page} ${e("of")} ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>${e("Next")}</button></div>` : h}
      ${this.searchState === "ready" && !((a = this.searchResults) != null && a.items.length) ? l`<div class="empty">${e("No results found. Try another title.")}</div>` : h}
      ${this.searchState === "idle" ? l`<div class="empty">${e("Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.")}</div>` : h}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${W} alt="The Movie Database" loading="lazy"></a> · ${e(N)} ${e("Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>
    `;
  }
  renderHistory() {
    const e = /* @__PURE__ */ new Set();
    return l`
      <cinetrack-letterboxd-import .hass=${this.hass}
        .entryId=${this.entryId} .profileId=${this.profileId}
        @diary-imported=${(t) => {
      this.notice = A(this.hass, "Imported {count} viewing sessions. Personal ratings were not changed.", { count: t.detail.count }), this.loadWorkspace();
    }}></cinetrack-letterboxd-import>
      ${this.history.length ? l`<div class="history-list">${this.history.map((t) => {
      const a = !e.has(t.media.id);
      return e.add(t.media.id), l`<cinetrack-viewing-row .item=${t} .hass=${this.hass}
            .posterPath=${this.collectionArtwork[t.media.id]} .lastLogged=${a}
            .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`;
    })}</div>` : l`<div class="empty">${g(this.hass, "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.")}</div>`}
      ${this.renderPosterAttribution(this.history.map((t) => t.media))}
    `;
  }
  renderPosterAttribution(e) {
    return e.some((t) => t.external_ids.some((a) => a.namespace === "tmdb")) ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${W} alt="The Movie Database" loading="lazy"></a> · ${g(this.hass, N)} ${g(this.hass, "Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>` : h;
  }
  renderRequests() {
    const e = (a) => g(this.hass, a), t = (a) => e({
      pending: "Pending approval",
      approved: "Approved · not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    }[a]);
    return l`
      <section class="request-search">
        <h2>${e("Search Jellyseerr")}</h2>
        <p class="muted">${e("Search Jellyseerr's catalog and see whether a title is already in your media server library.")}</p>
        <form class="search-form" @submit=${(a) => this.searchJellyseerrCatalog(a)}>
          <label>${e("Search movies and TV shows")}
            <input type="search" required maxlength="200" .value=${this.jellyseerrQuery}
              @input=${(a) => {
      this.jellyseerrQuery = a.target.value;
    }}>
          </label>
          <button type="submit" class="action" ?disabled=${this.jellyseerrSearchState === "loading"}>
            ${e(this.jellyseerrSearchState === "loading" ? "Searching…" : "Search Jellyseerr")}
          </button>
        </form>
        ${this.jellyseerrSearchState === "unconfigured" ? l`<p class="empty">${e("Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.")}</p>` : h}
        ${this.jellyseerrSearchState === "error" ? l`<p class="empty error" role="alert">${this.jellyseerrSearchError}</p>` : h}
        ${this.jellyseerrSearchState === "ready" && this.jellyseerrSearchResults.length ? l`<div class="media-grid">${this.jellyseerrSearchResults.map((a) => {
      const s = a.library_status === "available" ? e("Available in library") : a.library_status === "partially_available" ? e("Partially available") : a.library_status === "processing" ? e("Being added") : a.request_status ? `${e("Request")} ${this.requestStatusLabel(a.request_status)}` : e("Not in library");
      return l`<cinetrack-media-tile
              .hass=${this.hass}
              .media=${{
        media_type: a.media_type,
        title: a.title,
        overview: a.overview,
        release_date: a.release_date,
        poster_path: a.poster_path,
        external_id: a.external_id
      }}
              status=${s}
              @select-media=${this.onSelectMedia}
            ></cinetrack-media-tile>`;
    })}</div>` : this.jellyseerrSearchState === "ready" ? l`<p class="empty">${e("No Jellyseerr results found.")}</p>` : h}
      </section>
      <div class="subhead"><h2>${e("Your requests")}</h2></div>
      ${this.requests.length ? l`<div class="availability-list">${this.requests.map((a) => l`
          <article class="availability-card">
            <cinetrack-row-poster .mediaType=${a.media.media_type} .posterPath=${this.collectionArtwork[a.media.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(te(a.media))}>
                ${a.media.title}
              </button>
              <p>${e(a.request.request_type === "movie" ? "Movie" : "TV show")} · ${t(a.request.status)}</p>
              <p>${e("Created")} ${G(this.hass, a.request.created_at)}</p>
            </div>
            <div class="request-actions">
              <button class="action refresh-control" aria-label="${e("Refresh request for")} ${a.media.title}" title=${e("Refresh request")} ?disabled=${this.busy}
                @click=${() => this.refreshRequestStatus(a.request.id)}><ha-icon icon="mdi:refresh"></ha-icon></button>
              <button class="action" aria-label="${e("Delete request for")} ${a.media.title}" title=${e("Delete request")} ?disabled=${this.busy}
                @click=${() => this.deleteRequest(a)}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
            </div>
          </article>
        `)}</div>` : l`<p class="empty">${e("No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.")}</p>`}
      ${this.renderPosterAttribution(this.requests.map((a) => a.media))}
    `;
  }
  availabilitySummary(e, t) {
    return e.external_ids.some((s) => s.namespace === "tmdb") ? t ? t.state === "loading" ? g(this.hass, "Checking availability…") : t.state === "error" ? g(this.hass, "Could not check availability") : be(t.availability) ? A(this.hass, "Last checked {date}; refresh to confirm", { date: G(this.hass, t.availability.fetched_at) }) : t.availability.providers.some((s) => s.included_in_subscription) ? A(this.hass, "Available through your subscription in {region}", { region: t.availability.region }) : A(this.hass, "No matching subscriptions in {region}", { region: t.availability.region }) : g(this.hass, "Availability not yet checked") : g(this.hass, "No TMDB reference");
  }
  availabilityMatchesFilter(e) {
    if (this.availabilityQuery && !e.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const t = this.availabilityChecks[e.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "unavailable") return (t == null ? void 0 : t.state) === "error";
    if (!t || t.state !== "ready" || be(t.availability)) return !1;
    const a = t.availability.providers.some((s) => s.included_in_subscription);
    return this.availabilityFilter === "my-subscriptions" ? a : !a;
  }
  renderAvailability() {
    const e = (s) => g(this.hass, s);
    if (this.availabilityState === "loading")
      return this.renderState("mdi:loading", e("Loading titles"), e("Getting your local CineTrack titles."));
    if (this.availabilityState === "error")
      return this.renderState("mdi:alert-circle-outline", e("Could not load titles"), e("Your local titles could not be loaded. Try again."), !0);
    const t = this.availabilityMedia.filter((s) => this.availabilityMatchesFilter(s)), a = [
      ["all", "All titles"],
      ["my-subscriptions", "My subscriptions"],
      ["no-matching", "No matching subscriptions"],
      ["unavailable", "Availability check failed"]
    ];
    return l`
      <div class="toolbar">
        <label>${e("Search titles")}<input type="search" .value=${this.availabilityQuery}
          @input=${(s) => {
      this.availabilityQuery = s.target.value;
    }}></label>
        <label>${e("Availability")}<select @change=${(s) => {
      this.availabilityFilter = s.target.value;
    }}>
          ${a.map(([s, r]) => l`<option value=${s} ?selected=${s === this.availabilityFilter}>${e(r)}</option>`)}
        </select></label>
      </div>
      ${t.length ? l`<div class="availability-list">
        ${t.map((s) => {
      const r = this.availabilityChecks[s.id], n = s.external_ids.some((w) => w.namespace === "tmdb"), c = (r == null ? void 0 : r.state) === "ready", u = (r == null ? void 0 : r.state) === "ready" || (r == null ? void 0 : r.state) === "error", v = e((r == null ? void 0 : r.state) === "loading" ? "Checking availability" : c ? "Refresh availability" : (r == null ? void 0 : r.state) === "error" ? "Retry availability" : n ? "Check availability" : "No TMDB ID"), d = this.availabilityServerChecks[s.id], p = d && typeof d != "string" && d.configured ? d : void 0, y = this.requests.find(
        (w) => w.media.id === s.id && ["pending", "approved", "available", "unknown"].includes(w.request.status)
      ), f = p != null && p.request_status && p.request_status !== "declined" ? `${e("Jellyseerr request")}: ${this.requestStatusLabel(p.request_status)}` : y ? `${e("Last recorded request")}: ${this.requestStatusLabel(y.request.status)}` : void 0, $ = (p == null ? void 0 : p.library_status) === "available" ? "Available on media server" : (p == null ? void 0 : p.library_status) === "partially_available" ? "Partially available on media server" : (p == null ? void 0 : p.library_status) === "processing" ? "Processing on media server" : (p == null ? void 0 : p.library_status) === "pending" ? "Pending on media server" : p && (!p.library_status || p.library_status === "unknown") ? "Media server status unknown" : d === "error" ? "Jellyseerr status unavailable" : void 0, b = $ ? e($) : void 0, x = (r == null ? void 0 : r.state) === "ready" ? r.availability.providers.filter((w) => w.included_in_subscription) : [];
      return l`<article class="availability-card">
            <cinetrack-row-poster .mediaType=${s.media_type} .posterPath=${this.collectionArtwork[s.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(te(s))}>${s.title}</button>
              <p>${e(s.media_type === "movie" ? "Movie" : "TV show")} · ${this.availabilitySummary(s, r)}</p>
              ${f || b ? l`<div class="availability-badges">
                ${f ? l`<span class="availability-badge" title=${f}><ha-icon icon="mdi:download-outline"></ha-icon>${f}</span>` : h}
                ${b ? l`<span class="availability-badge" title="${b} (${e("via Jellyseerr")})"><ha-icon icon=${d === "error" || (p == null ? void 0 : p.library_status) === "unknown" || p && !p.library_status ? "mdi:alert-circle-outline" : "mdi:play-network-outline"}></ha-icon>${b}</span>` : h}
              </div>` : h}
              ${x.length && (r == null ? void 0 : r.state) === "ready" ? l`<div class="provider-list">${x.map((w) => l`
                    <p>${P(w.logo_path, "w92") ? l`<img src=${P(w.logo_path, "w92")} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${(C) => {
        C.currentTarget.hidden = !0;
      }}>` : h}<strong>${w.name}</strong> · ${e("Included in your subscription")}</p>
                  `)}</div>
                  ${r.availability.link ? l`<a href=${r.availability.link} target="_blank" rel="noopener noreferrer">${e("View options on TMDB ↗")}</a>` : h}` : h}
              ${(r == null ? void 0 : r.state) === "error" ? l`<p role="alert">${e("Provider data could not be refreshed; no availability conclusion is available.")}</p>` : h}
            </div>
            <button class="action refresh-control" type="button" aria-label="${v} ${e("for")} ${s.title}" title=${v} ?disabled=${!n || (r == null ? void 0 : r.state) === "loading"}
              @click=${() => this.refreshAvailabilityRow(s, u)}>
              <ha-icon icon=${(r == null ? void 0 : r.state) === "loading" ? "mdi:loading" : u ? "mdi:refresh" : "mdi:television-play"}></ha-icon>
            </button>
          </article>`;
    })}
      </div>` : l`<div class="empty">${this.availabilityMedia.length ? e("No titles match this availability filter.") : e("No titles in your library, watchlist, or active requests.")}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${W} alt="The Movie Database" loading="lazy"></a>
        · ${e(N)} ${e("Streaming availability data provided by")}
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        ${e("Availability varies by region and may be incomplete. Posters and provider logos load from TMDB's image host and may disclose your IP address.")}
      </p>
    `;
  }
  renderDetails() {
    return this.detailState === "loading" ? this.renderState("mdi:loading", g(this.hass, "Loading title"), g(this.hass, "Getting metadata and personal tracking details.")) : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", g(this.hass, "Title unavailable"), g(this.hass, "Could not load this title. Try again."), !0) : l`
      ${this.notice ? l`<p class="notice" role="status">${this.notice}</p>` : h}
      <button class="action detail-back" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← ${g(this.hass, "Back to")} ${g(this.hass, ge.find((e) => e.id === this.section).label)}</button>
      <cinetrack-media-detail
        .hass=${this.hass}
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
    const e = (t) => g(this.hass, t);
    return l`
      <section class="credits-page" aria-label=${e("CineTrack credits")}>
        <article class="credit-card">
          <h2>${e("Movie and TV data")}</h2>
          <a class="credit-logo" href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
            <img src=${W} alt="The Movie Database">
          </a>
          <p>${e(N)}</p>
        </article>
        <article class="credit-card">
          <h2>${e("Streaming availability")}</h2>
          <p>${e("Availability data is provided by JustWatch via TMDB.")}</p>
          <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>
        </article>
      </section>
    `;
  }
  renderContent() {
    if (this.state === "loading") return this.renderState("mdi:loading", g(this.hass, "Loading CineTrack"), g(this.hass, "Connecting to your library."));
    if (this.state === "offline") return this.renderState("mdi:cloud-off-outline", g(this.hass, "Connection lost"), g(this.hass, "Waiting for Home Assistant to reconnect."));
    if (this.state === "error") return this.renderState("mdi:alert-circle-outline", g(this.hass, "Could not load CineTrack"), g(this.hass, "Check that the integration is available, then try again."), !0);
    if (this.selected) return this.renderDetails();
    if (this.section === "overview") return this.renderOverview();
    if (this.section === "discover") return this.renderDiscover();
    if (this.section === "library" || this.section === "watchlist") return this.renderCollection();
    if (this.section === "history") return this.renderHistory();
    if (this.section === "availability") return this.renderAvailability();
    if (this.section === "requests") return this.renderRequests();
    if (this.section === "credits") return this.renderCredits();
    const e = oi[this.section];
    return e ? this.renderState(e.icon, g(this.hass, e.title), g(this.hass, e.text)) : h;
  }
  render() {
    const e = this.selected ? { label: this.selected.title } : { label: g(this.hass, ge.find((t) => t.id === this.section).label) };
    return l`
      <header>
        ${this.narrow ? l`<button class="menu" type="button" aria-label=${g(this.hass, "Open Home Assistant navigation menu")} @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : h}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label=${g(this.hass, "CineTrack navigation")}>
          <div class="nav-label">${g(this.hass, "Your cinema")}</div>
          <div class="nav-items">${ge.map((t) => l`<button type="button" class="nav-button" aria-current=${t.id === this.section ? "page" : h} @click=${() => this.navigate(t.id)}><ha-icon icon=${t.icon}></ha-icon><span>${g(this.hass, t.label)}</span></button>`)}</div>
        </nav>
        <main>
          ${!this.selected || this.detailState !== "ready" ? l`<div class="heading"><h1>${e.label}</h1>${this.state === "ready" && !this.selected && this.section !== "discover" && this.section !== "library" && this.section !== "watchlist" && this.section !== "credits" ? l`<button type="button" class="refresh refresh-control" aria-label=${g(this.hass, "Refresh")} title=${g(this.hass, "Refresh")} @click=${this.refresh}><ha-icon icon="mdi:refresh"></ha-icon></button>` : h}</div>` : h}
          ${this.notice && !this.selected ? l`<p class="notice" role="status">${this.notice}</p>` : h}
          ${this.renderContent()}
        </main>
      </div>
      ${this.quickLogMedia ? l`<cinetrack-quick-log
        .hass=${this.hass} .media=${this.quickLogMedia} .busy=${this.busy}
        .result=${this.quickLogResult} .message=${this.quickLogMessage}
        @quick-log-save=${this.saveQuickLog}
        @quick-close=${() => {
      this.quickLogMedia = void 0;
    }}
      ></cinetrack-quick-log>` : h}`;
  }
}
k(_e, "properties", {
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
}), k(_e, "styles", [
  Yt,
  j`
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
      .stat { ${T} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); padding: 20px; min-width: 0; }
      .stat ha-icon { color: var(--primary-color); }
      .stat strong { display: block; font-size: 1.75rem; margin: 14px 0 3px; }
      .stat span { color: var(--secondary-text-color); font-size: .88rem; }
      .section-title { margin: 34px 0 14px; }
      .welcome, .state, .empty { ${T} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); }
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
      .credit-card { display: grid; justify-items: start; gap: 12px; padding: 20px; ${T} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
      .credit-card h2, .credit-card p { margin: 0; }
      .credit-card p { color: var(--secondary-text-color); line-height: 1.5; }
      .credit-logo { display: block; width: 180px; max-width: 100%; }
      .credit-logo img { display: block; width: 100%; height: auto; }
      .availability-list, .history-list { display: grid; gap: 12px; }
      .availability-card { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 14px; ${T} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); }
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
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", _e);
export {
  _e as CineTrackPanel
};
