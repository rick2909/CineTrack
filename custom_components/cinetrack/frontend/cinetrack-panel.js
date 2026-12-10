var xt = Object.defineProperty;
var _t = (o, i, e) => i in o ? xt(o, i, { enumerable: !0, configurable: !0, writable: !0, value: e }) : o[i] = e;
var y = (o, i, e) => _t(o, typeof i != "symbol" ? i + "" : i, e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Q = globalThis, be = Q.ShadowRoot && (Q.ShadyCSS === void 0 || Q.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, fe = Symbol(), Ye = /* @__PURE__ */ new WeakMap();
let mt = class {
  constructor(i, e, t) {
    if (this._$cssResult$ = !0, t !== fe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = i, this.t = e;
  }
  get styleSheet() {
    let i = this.o;
    const e = this.t;
    if (be && i === void 0) {
      const t = e !== void 0 && e.length === 1;
      t && (i = Ye.get(e)), i === void 0 && ((this.o = i = new CSSStyleSheet()).replaceSync(this.cssText), t && Ye.set(e, i));
    }
    return i;
  }
  toString() {
    return this.cssText;
  }
};
const kt = (o) => new mt(typeof o == "string" ? o : o + "", void 0, fe), L = (o, ...i) => {
  const e = o.length === 1 ? o[0] : i.reduce((t, s, a) => t + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + o[a + 1], o[0]);
  return new mt(e, o, fe);
}, St = (o, i) => {
  if (be) o.adoptedStyleSheets = i.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of i) {
    const t = document.createElement("style"), s = Q.litNonce;
    s !== void 0 && t.setAttribute("nonce", s), t.textContent = e.cssText, o.appendChild(t);
  }
}, Xe = be ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((i) => {
  let e = "";
  for (const t of i.cssRules) e += t.cssText;
  return kt(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: At, defineProperty: qt, getOwnPropertyDescriptor: Ct, getOwnPropertyNames: It, getOwnPropertySymbols: Tt, getPrototypeOf: Et } = Object, I = globalThis, et = I.trustedTypes, Mt = et ? et.emptyScript : "", ee = I.reactiveElementPolyfillSupport, U = (o, i) => o, de = { toAttribute(o, i) {
  switch (i) {
    case Boolean:
      o = o ? Mt : null;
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
} }, yt = (o, i) => !At(o, i), tt = { attribute: !0, type: String, converter: de, reflect: !1, useDefault: !1, hasChanged: yt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), I.litPropertyMetadata ?? (I.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let P = class extends HTMLElement {
  static addInitializer(i) {
    this._$Ei(), (this.l ?? (this.l = [])).push(i);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(i, e = tt) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(i) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(i, e), !e.noAccessor) {
      const t = Symbol(), s = this.getPropertyDescriptor(i, t, e);
      s !== void 0 && qt(this.prototype, i, s);
    }
  }
  static getPropertyDescriptor(i, e, t) {
    const { get: s, set: a } = Ct(this.prototype, i) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: s, set(r) {
      const l = s == null ? void 0 : s.call(this);
      a == null || a.call(this, r), this.requestUpdate(i, l, t);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(i) {
    return this.elementProperties.get(i) ?? tt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(U("elementProperties"))) return;
    const i = Et(this);
    i.finalize(), i.l !== void 0 && (this.l = [...i.l]), this.elementProperties = new Map(i.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(U("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(U("properties"))) {
      const e = this.properties, t = [...It(e), ...Tt(e)];
      for (const s of t) this.createProperty(s, e[s]);
    }
    const i = this[Symbol.metadata];
    if (i !== null) {
      const e = litPropertyMetadata.get(i);
      if (e !== void 0) for (const [t, s] of e) this.elementProperties.set(t, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, t] of this.elementProperties) {
      const s = this._$Eu(e, t);
      s !== void 0 && this._$Eh.set(s, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(i) {
    const e = [];
    if (Array.isArray(i)) {
      const t = new Set(i.flat(1 / 0).reverse());
      for (const s of t) e.unshift(Xe(s));
    } else i !== void 0 && e.push(Xe(i));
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
    return St(i, this.constructor.elementStyles), i;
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
    var a;
    const t = this.constructor.elementProperties.get(i), s = this.constructor._$Eu(i, t);
    if (s !== void 0 && t.reflect === !0) {
      const r = (((a = t.converter) == null ? void 0 : a.toAttribute) !== void 0 ? t.converter : de).toAttribute(e, t.type);
      this._$Em = i, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(i, e) {
    var a, r;
    const t = this.constructor, s = t._$Eh.get(i);
    if (s !== void 0 && this._$Em !== s) {
      const l = t.getPropertyOptions(s), c = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((a = l.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? l.converter : de;
      this._$Em = s;
      const u = c.fromAttribute(e, l.type);
      this[s] = u ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(i, e, t, s = !1, a) {
    var r;
    if (i !== void 0) {
      const l = this.constructor;
      if (s === !1 && (a = this[i]), t ?? (t = l.getPropertyOptions(i)), !((t.hasChanged ?? yt)(a, e) || t.useDefault && t.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(i)) && !this.hasAttribute(l._$Eu(i, t)))) return;
      this.C(i, e, t);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(i, e, { useDefault: t, reflect: s, wrapped: a }, r) {
    t && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(i) && (this._$Ej.set(i, r ?? e ?? this[i]), a !== !0 || r !== void 0) || (this._$AL.has(i) || (this.hasUpdated || t || (e = void 0), this._$AL.set(i, e)), s === !0 && this._$Em !== i && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(i));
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
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: l } = r, c = this[a];
        l !== !0 || this._$AL.has(a) || c === void 0 || this.C(a, void 0, r, c);
      }
    }
    let i = !1;
    const e = this._$AL;
    try {
      i = this.shouldUpdate(e), i ? (this.willUpdate(e), (t = this._$EO) == null || t.forEach((s) => {
        var a;
        return (a = s.hostUpdate) == null ? void 0 : a.call(s);
      }), this.update(e)) : this._$EM();
    } catch (s) {
      throw i = !1, this._$EM(), s;
    }
    i && this._$AE(e);
  }
  willUpdate(i) {
  }
  _$AE(i) {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostUpdated) == null ? void 0 : s.call(t);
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
P.elementStyles = [], P.shadowRootOptions = { mode: "open" }, P[U("elementProperties")] = /* @__PURE__ */ new Map(), P[U("finalized")] = /* @__PURE__ */ new Map(), ee == null || ee({ ReactiveElement: P }), (I.reactiveElementVersions ?? (I.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const W = globalThis, it = (o) => o, K = W.trustedTypes, st = K ? K.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, gt = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, bt = "?" + C, Rt = `<${bt}>`, D = document, N = () => D.createComment(""), O = (o) => o === null || typeof o != "object" && typeof o != "function", $e = Array.isArray, Dt = (o) => $e(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", te = `[ 	
\f\r]`, H = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, at = /-->/g, rt = />/g, T = RegExp(`>|${te}(?:([^\\s"'>=/]+)(${te}*=${te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ot = /'/g, nt = /"/g, ft = /^(?:script|style|textarea|title)$/i, Lt = (o) => (i, ...e) => ({ _$litType$: o, strings: i, values: e }), n = Lt(1), j = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), lt = /* @__PURE__ */ new WeakMap(), M = D.createTreeWalker(D, 129);
function $t(o, i) {
  if (!$e(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return st !== void 0 ? st.createHTML(i) : i;
}
const Pt = (o, i) => {
  const e = o.length - 1, t = [];
  let s, a = i === 2 ? "<svg>" : i === 3 ? "<math>" : "", r = H;
  for (let l = 0; l < e; l++) {
    const c = o[l];
    let u, v, h = -1, b = 0;
    for (; b < c.length && (r.lastIndex = b, v = r.exec(c), v !== null); ) b = r.lastIndex, r === H ? v[1] === "!--" ? r = at : v[1] !== void 0 ? r = rt : v[2] !== void 0 ? (ft.test(v[2]) && (s = RegExp("</" + v[2], "g")), r = T) : v[3] !== void 0 && (r = T) : r === T ? v[0] === ">" ? (r = s ?? H, h = -1) : v[1] === void 0 ? h = -2 : (h = r.lastIndex - v[2].length, u = v[1], r = v[3] === void 0 ? T : v[3] === '"' ? nt : ot) : r === nt || r === ot ? r = T : r === at || r === rt ? r = H : (r = T, s = void 0);
    const f = r === T && o[l + 1].startsWith("/>") ? " " : "";
    a += r === H ? c + Rt : h >= 0 ? (t.push(u), c.slice(0, h) + gt + c.slice(h) + C + f) : c + C + (h === -2 ? l : f);
  }
  return [$t(o, a + (o[e] || "<?>") + (i === 2 ? "</svg>" : i === 3 ? "</math>" : "")), t];
};
class B {
  constructor({ strings: i, _$litType$: e }, t) {
    let s;
    this.parts = [];
    let a = 0, r = 0;
    const l = i.length - 1, c = this.parts, [u, v] = Pt(i, e);
    if (this.el = B.createElement(u, t), M.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = M.nextNode()) !== null && c.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(gt)) {
          const b = v[r++], f = s.getAttribute(h).split(C), g = /([.?@])?(.*)/.exec(b);
          c.push({ type: 1, index: a, name: g[2], strings: f, ctor: g[1] === "." ? zt : g[1] === "?" ? Ht : g[1] === "@" ? Ut : Y }), s.removeAttribute(h);
        } else h.startsWith(C) && (c.push({ type: 6, index: a }), s.removeAttribute(h));
        if (ft.test(s.tagName)) {
          const h = s.textContent.split(C), b = h.length - 1;
          if (b > 0) {
            s.textContent = K ? K.emptyScript : "";
            for (let f = 0; f < b; f++) s.append(h[f], N()), M.nextNode(), c.push({ type: 2, index: ++a });
            s.append(h[b], N());
          }
        }
      } else if (s.nodeType === 8) if (s.data === bt) c.push({ type: 2, index: a });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(C, h + 1)) !== -1; ) c.push({ type: 7, index: a }), h += C.length - 1;
      }
      a++;
    }
  }
  static createElement(i, e) {
    const t = D.createElement("template");
    return t.innerHTML = i, t;
  }
}
function z(o, i, e = o, t) {
  var r, l;
  if (i === j) return i;
  let s = t !== void 0 ? (r = e._$Co) == null ? void 0 : r[t] : e._$Cl;
  const a = O(i) ? void 0 : i._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((l = s == null ? void 0 : s._$AO) == null || l.call(s, !1), a === void 0 ? s = void 0 : (s = new a(o), s._$AT(o, e, t)), t !== void 0 ? (e._$Co ?? (e._$Co = []))[t] = s : e._$Cl = s), s !== void 0 && (i = z(o, s._$AS(o, i.values), s, t)), i;
}
class jt {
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
    const { el: { content: e }, parts: t } = this._$AD, s = ((i == null ? void 0 : i.creationScope) ?? D).importNode(e, !0);
    M.currentNode = s;
    let a = M.nextNode(), r = 0, l = 0, c = t[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let u;
        c.type === 2 ? u = new V(a, a.nextSibling, this, i) : c.type === 1 ? u = new c.ctor(a, c.name, c.strings, this, i) : c.type === 6 && (u = new Wt(a, this, i)), this._$AV.push(u), c = t[++l];
      }
      r !== (c == null ? void 0 : c.index) && (a = M.nextNode(), r++);
    }
    return M.currentNode = D, s;
  }
  p(i) {
    let e = 0;
    for (const t of this._$AV) t !== void 0 && (t.strings !== void 0 ? (t._$AI(i, t, e), e += t.strings.length - 2) : t._$AI(i[e])), e++;
  }
}
class V {
  get _$AU() {
    var i;
    return ((i = this._$AM) == null ? void 0 : i._$AU) ?? this._$Cv;
  }
  constructor(i, e, t, s) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = i, this._$AB = e, this._$AM = t, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    i = z(this, i, e), O(i) ? i === d || i == null || i === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : i !== this._$AH && i !== j && this._(i) : i._$litType$ !== void 0 ? this.$(i) : i.nodeType !== void 0 ? this.T(i) : Dt(i) ? this.k(i) : this._(i);
  }
  O(i) {
    return this._$AA.parentNode.insertBefore(i, this._$AB);
  }
  T(i) {
    this._$AH !== i && (this._$AR(), this._$AH = this.O(i));
  }
  _(i) {
    this._$AH !== d && O(this._$AH) ? this._$AA.nextSibling.data = i : this.T(D.createTextNode(i)), this._$AH = i;
  }
  $(i) {
    var a;
    const { values: e, _$litType$: t } = i, s = typeof t == "number" ? this._$AC(i) : (t.el === void 0 && (t.el = B.createElement($t(t.h, t.h[0]), this.options)), t);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(e);
    else {
      const r = new jt(s, this), l = r.u(this.options);
      r.p(e), this.T(l), this._$AH = r;
    }
  }
  _$AC(i) {
    let e = lt.get(i.strings);
    return e === void 0 && lt.set(i.strings, e = new B(i)), e;
  }
  k(i) {
    $e(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let t, s = 0;
    for (const a of i) s === e.length ? e.push(t = new V(this.O(N()), this.O(N()), this, this.options)) : t = e[s], t._$AI(a), s++;
    s < e.length && (this._$AR(t && t._$AB.nextSibling, s), e.length = s);
  }
  _$AR(i = this._$AA.nextSibling, e) {
    var t;
    for ((t = this._$AP) == null ? void 0 : t.call(this, !1, !0, e); i !== this._$AB; ) {
      const s = it(i).nextSibling;
      it(i).remove(), i = s;
    }
  }
  setConnected(i) {
    var e;
    this._$AM === void 0 && (this._$Cv = i, (e = this._$AP) == null || e.call(this, i));
  }
}
class Y {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(i, e, t, s, a) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = i, this.name = e, this._$AM = s, this.options = a, t.length > 2 || t[0] !== "" || t[1] !== "" ? (this._$AH = Array(t.length - 1).fill(new String()), this.strings = t) : this._$AH = d;
  }
  _$AI(i, e = this, t, s) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) i = z(this, i, e, 0), r = !O(i) || i !== this._$AH && i !== j, r && (this._$AH = i);
    else {
      const l = i;
      let c, u;
      for (i = a[0], c = 0; c < a.length - 1; c++) u = z(this, l[t + c], e, c), u === j && (u = this._$AH[c]), r || (r = !O(u) || u !== this._$AH[c]), u === d ? i = d : i !== d && (i += (u ?? "") + a[c + 1]), this._$AH[c] = u;
    }
    r && !s && this.j(i);
  }
  j(i) {
    i === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, i ?? "");
  }
}
class zt extends Y {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(i) {
    this.element[this.name] = i === d ? void 0 : i;
  }
}
class Ht extends Y {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(i) {
    this.element.toggleAttribute(this.name, !!i && i !== d);
  }
}
class Ut extends Y {
  constructor(i, e, t, s, a) {
    super(i, e, t, s, a), this.type = 5;
  }
  _$AI(i, e = this) {
    if ((i = z(this, i, e, 0) ?? d) === j) return;
    const t = this._$AH, s = i === d && t !== d || i.capture !== t.capture || i.once !== t.once || i.passive !== t.passive, a = i !== d && (t === d || s);
    s && this.element.removeEventListener(this.name, this, t), a && this.element.addEventListener(this.name, this, i), this._$AH = i;
  }
  handleEvent(i) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, i) : this._$AH.handleEvent(i);
  }
}
class Wt {
  constructor(i, e, t) {
    this.element = i, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = t;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(i) {
    z(this, i);
  }
}
const ie = W.litHtmlPolyfillSupport;
ie == null || ie(B, V), (W.litHtmlVersions ?? (W.litHtmlVersions = [])).push("3.3.3");
const Nt = (o, i, e) => {
  const t = (e == null ? void 0 : e.renderBefore) ?? i;
  let s = t._$litPart$;
  if (s === void 0) {
    const a = (e == null ? void 0 : e.renderBefore) ?? null;
    t._$litPart$ = s = new V(i.insertBefore(N(), a), a, void 0, e ?? {});
  }
  return s._$AI(o), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis;
class S extends P {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(i), this._$Do = Nt(e, this.renderRoot, this.renderOptions);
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
    return j;
  }
}
var vt;
S._$litElement$ = !0, S.finalized = !0, (vt = R.litElementHydrateSupport) == null || vt.call(R, { LitElement: S });
const se = R.litElementPolyfillSupport;
se == null || se({ LitElement: S });
(R.litElementVersions ?? (R.litElementVersions = [])).push("4.2.2");
const Ot = L`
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
function wt(o) {
  return {
    ...o,
    media_type: o.reference.media_type,
    external_id: o.reference.external_id.value
  };
}
function he(o, i = Date.now()) {
  const e = Date.parse(o.fetched_at);
  return !Number.isFinite(e) || i - e >= 720 * 60 * 1e3;
}
function Bt(o, i) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: i });
}
async function Vt(o, i, e) {
  return (await we(o, "requests", i, e)).items;
}
async function Jt(o, i, e) {
  return await o.callWS({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: i,
    query: e
  });
}
async function F(o, i, e, t, s) {
  return (await o.callWS({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: i,
    profile_id: e,
    media_type: t,
    external_id: s
  })).status;
}
async function ct(o, i, e, t) {
  return (await o.callWS({
    type: `cinetrack/v1/${t}`,
    config_entry_id: i,
    profile_id: e
  })).items;
}
async function Ft(o, i, e) {
  return (await we(o, "media/list", i, e)).items;
}
async function Qt(o, i, e) {
  return (await we(o, "history/detailed", i, e)).items;
}
async function dt(o, i, e, t) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: i,
    profile_id: e,
    kind: t
  })).items;
}
async function ht(o, i, e, t) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: i,
    profile_id: e,
    media_id: t
  });
}
async function ae(o, i, e, t, s) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: i,
    profile_id: e,
    media_type: t,
    namespace: s.namespace,
    external_id: s.value
  });
}
async function Gt(o, i, e, t, s = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: i,
    media_type: e,
    query: t,
    page: s
  })).metadata;
}
async function ut(o, i, e, t) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: i,
    media_type: e,
    external_id: t
  })).metadata;
}
async function re(o, i, e, t, s = !1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: i,
    media_type: e,
    external_id: t,
    refresh: s
  })).availability;
}
async function pt(o, i, e, t, s) {
  return x(
    o,
    "request/create",
    i,
    e,
    t,
    { media_id: s }
  );
}
async function oe(o, i, e, t) {
  return o.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: i,
    profile_id: e,
    request_id: t
  });
}
async function Kt(o, i, e, t, s) {
  return o.callWS({
    type: "cinetrack/v1/requests/remove",
    config_entry_id: i,
    profile_id: e,
    expected_revision: t,
    request_id: s
  });
}
async function we(o, i, e, t) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t
  });
}
async function x(o, i, e, t, s, a) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t,
    expected_revision: s,
    ...a
  });
}
function G(o, i = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${i}${o}`;
}
function E(o) {
  var e;
  const i = (e = o.external_ids) == null ? void 0 : e.find((t) => t.namespace === "tmdb");
  return { ...o, external_id: i == null ? void 0 : i.value };
}
function X(o) {
  const i = new Date(o), e = i.getTimezoneOffset() * 6e4;
  return new Date(i.getTime() - e).toISOString().slice(0, 16);
}
function Z(o, i) {
  if (i)
    try {
      const e = new URL(i);
      if (e.protocol === "https:" && !e.username && !e.password && !e.port && !e.search && !e.hash && (["letterboxd.com", "www.letterboxd.com"].includes(e.hostname) && /^\/film\/[a-zA-Z0-9-]+\/?$/.test(e.pathname) || e.hostname === "boxd.it" && /^\/[a-zA-Z0-9]+$/.test(e.pathname)))
        return e.href;
    } catch {
    }
  return `https://letterboxd.com/search/${encodeURIComponent(o)}/`;
}
class ue extends S {
  constructor() {
    super();
    y(this, "touchPointer", !1);
    this.compact = !1, this.quickActions = !1, this.preview = !1, this.busy = !1, this.inWatchlist = !1, this.upcoming = !1;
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
  render() {
    var s, a, r, l;
    if (!this.media) return d;
    const e = G(this.media.poster_path), t = (s = this.media.release_date) == null ? void 0 : s.slice(0, 4);
    return this.quickActions ? n`<div class="search-card ${this.preview ? "active" : ""}" @pointerenter=${this.inspect} @focusin=${this.inspect}>
      <div class="poster">
        <div class="fallback-icon"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>
        ${e ? n`<img src=${e} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${(c) => c.currentTarget.hidden = !0}>` : d}
        <button class="open-card" type="button" aria-label="View details for ${this.media.title}"
          @pointerdown=${(c) => {
      this.touchPointer = c.pointerType === "touch" || c.pointerType === "pen";
    }}
          @click=${this.select}></button>
        <div class="overlay ${this.upcoming ? "upcoming" : ""}" aria-hidden="true">
          ${this.upcoming ? n`<p>Releases ${this.media.release_date}</p>` : t ? n`<p>${t}</p>` : d}
          <h3>${this.media.title}</h3>
          ${this.media.overview ? n`<p class="overview">${this.media.overview}</p>` : d}
        </div>
        <div class="quick-controls">
          <button type="button" class="icon-action watchlist ${this.inWatchlist ? "marked" : ""} ${this.animateAction === "watchlist" ? "celebrate" : ""}" aria-label="${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"}: ${this.media.title}" title=${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"} aria-pressed=${this.inWatchlist} ?disabled=${this.busy} @click=${() => this.quickAction("watchlist")}><ha-icon icon=${this.inWatchlist ? "mdi:bookmark" : "mdi:bookmark-plus-outline"}></ha-icon></button>
          ${this.upcoming ? d : n`
            <button type="button" class="icon-action request ${this.requestInfo ? "marked" : ""} ${(a = this.requestInfo) != null && a.uncertain ? "uncertain" : ""} ${this.animateAction === "request" ? "celebrate" : ""}" aria-label="${this.requestInfo ? this.requestInfo.label : "Request on Jellyseerr"}: ${this.media.title}" title=${((r = this.requestInfo) == null ? void 0 : r.label) ?? "Request on Jellyseerr"} ?disabled=${this.busy} @click=${() => this.requestInfo ? this.select() : this.quickAction("request")}><ha-icon icon=${(l = this.requestInfo) != null && l.uncertain ? "mdi:help-circle-outline" : this.requestInfo ? "mdi:check-circle" : "mdi:download-outline"}></ha-icon></button>
            <button type="button" class="log" ?disabled=${this.busy} @click=${() => this.quickAction("log")}><ha-icon icon="mdi:eye-check-outline"></ha-icon>Log viewing</button>
          `}
        </div>
      </div>
    </div>` : n`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster">
        <ha-icon icon="mdi:movie-open-outline"></ha-icon>
        ${e ? n`<img src=${e} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${(c) => c.currentTarget.hidden = !0}>` : d}
        ${this.status ? n`<span class="status">${this.status}</span>` : d}
      </div>
      <h3>${this.media.title}</h3>
      <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${t ? ` · ${t}` : ""}</p>
      ${!this.compact && this.media.overview ? n`<p class="overview">${this.media.overview}</p>` : d}
    </button>`;
  }
}
y(ue, "properties", {
  media: { attribute: !1 },
  status: { type: String },
  compact: { type: Boolean },
  quickActions: { type: Boolean },
  preview: { type: Boolean },
  busy: { type: Boolean },
  inWatchlist: { type: Boolean },
  upcoming: { type: Boolean },
  requestInfo: { attribute: !1 },
  animateAction: { type: String }
}), y(ue, "styles", L`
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
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", ue);
const Zt = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class pe extends S {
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
    var l, c, u;
    i.preventDefault();
    const e = i.currentTarget, t = new FormData(e), s = String(t.get("watched_at")), a = String(t.get("season") ?? ""), r = String(t.get("episode") ?? "");
    if (((l = this.media) == null ? void 0 : l.media_type) === "tv" && a === "" != (r === "")) {
      const v = e.querySelectorAll("[name=season], [name=episode]");
      v.forEach((h) => h.setCustomValidity("Enter both season and episode, or leave both blank.")), (c = v[0]) == null || c.reportValidity(), v.forEach((h) => h.setCustomValidity(""));
      return;
    }
    this.emit({
      action: "record-viewing",
      watchedAt: new Date(s).toISOString(),
      ...((u = this.media) == null ? void 0 : u.media_type) === "tv" && a !== "" && r !== "" ? { season: Number(a), episode: Number(r) } : {}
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
    var k, xe, _e, ke, Se, Ae, qe, Ce, Ie, Te, Ee, Me, Re, De, Le, Pe, je, ze, He, Ue, We, Ne, Oe, Be, Ve, Je, Fe, Qe, Ge, Ke, Ze;
    if (!this.media) return d;
    const i = (k = this.metadata) == null ? void 0 : k.summary, e = (i == null ? void 0 : i.title) ?? this.media.title, t = (i == null ? void 0 : i.overview) ?? this.media.overview, s = G((i == null ? void 0 : i.poster_path) ?? this.media.poster_path), a = G((i == null ? void 0 : i.backdrop_path) ?? this.media.backdrop_path, "w500"), r = (xe = this.local) == null ? void 0 : xe.media.id, l = (i == null ? void 0 : i.release_date) ?? this.media.release_date, c = (i == null ? void 0 : i.reference.external_id.value) ?? this.media.external_id, u = c && /^\d{1,12}$/.test(c) ? `https://www.themoviedb.org/${this.media.media_type}/${c}` : void 0, v = this.media.media_type === "movie" ? !!((_e = this.local) != null && _e.viewings.length) : !!((ke = this.local) != null && ke.viewings.some(
      (p) => p.season === null && p.episode === null
    )), h = (Se = this.local) == null ? void 0 : Se.progress, b = (Ae = this.availability) == null ? void 0 : Ae.providers.some(
      (p) => p.categories.includes("subscription")
    ), f = (qe = this.availability) == null ? void 0 : qe.providers.some(
      (p) => p.included_in_subscription && p.categories.includes("subscription")
    ), g = this.availability ? he(this.availability) : !1, w = ((Ce = this.availability) == null ? void 0 : Ce.providers) ?? [], m = [
      {
        title: g ? "Included in your subscriptions (last checked)" : "Included in your subscriptions",
        providers: w.filter((p) => p.included_in_subscription && p.categories.includes("subscription"))
      },
      {
        title: "Other subscriptions",
        providers: w.filter((p) => !p.included_in_subscription && p.categories.includes("subscription"))
      },
      ...[
        ["Free", "free"],
        ["Free with ads", "free_with_ads"],
        ["Rent", "rent"],
        ["Buy", "buy"]
      ].map(([p, q]) => ({
        title: p,
        providers: w.filter((J) => J.categories.includes(q))
      }))
    ], $ = ((Ie = this.jellyseerr) == null ? void 0 : Ie.local_request_status) ?? ((Te = this.jellyseerr) == null ? void 0 : Te.request_status) ?? null, _ = ["pending", "approved", "available", "unknown"].includes(
      $ ?? ""
    ), A = {
      pending: "Pending approval",
      approved: "Approved, not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    };
    return n`
      <div class="hero">
        ${a ? n`<img class="backdrop" src=${a} alt="" loading="lazy" referrerpolicy="no-referrer">` : d}
        ${s ? n`<img class="poster" src=${s} alt="Poster for ${e}" loading="lazy" referrerpolicy="no-referrer">` : n`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${l ? ` · ${l.slice(0, 4)}` : ""}${v ? " · Watched" : ""}</div>
          <h1>${e}</h1>
          ${(Ee = this.metadata) != null && Ee.genres.length ? n`<div class="genres">${this.metadata.genres.map((p) => n`<span class="chip">${p.name}</span>`)}</div>` : d}
          <p>${t || "No overview is available for this title."}</p>
          <div class="actions">
            <button class="action ${(Me = this.local) != null && Me.in_library ? "" : "primary"}" ?disabled=${this.busy}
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
              ${(De = this.local) != null && De.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          <div class="metadata-line">
            ${this.media.media_type === "tv" && h ? n`<span>Currently watching · Season ${h.season}, episode ${h.episode}</span>` : this.media.media_type === "tv" && !v ? n`<span>${(Le = this.local) != null && Le.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>` : d}
            ${this.media.media_type === "tv" && ((Pe = this.local) != null && Pe.viewings.length) ? n`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : d}
            ${u ? n`<a href=${u} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : d}
            ${this.media.media_type === "movie" ? n`<a href=${Z(e, (ze = (je = this.local) == null ? void 0 : je.viewings.find((p) => p.diary_url)) == null ? void 0 : ze.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>` : d}
          </div>
        </div>
      </div>
      <div class="sections">
        ${this.media.media_type === "movie" ? n`<section aria-label="Letterboxd assisted logging">
          <h2>Letterboxd</h2>
          <p class="muted">CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.</p>
          <a href=${Z(e, (Ue = (He = this.local) == null ? void 0 : He.viewings.find((p) => p.diary_url)) == null ? void 0 : Ue.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>
        </section>` : d}
        <section class="jellyseerr" aria-label="Jellyseerr request status">
          <h2>Media server requests</h2>
          ${this.jellyseerrState === "loading" ? n`<p role="status">Checking Jellyseerr…</p>` : d}
          ${this.jellyseerrState === "unconfigured" ? n`<p class="muted">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : d}
          ${this.jellyseerrState === "error" ? n`<p class="muted" role="alert">${this.jellyseerrError ?? "Jellyseerr is unavailable. Local CineTrack tracking is unaffected."}</p>` : d}
          ${this.jellyseerrState === "ready" && ((We = this.jellyseerr) != null && We.configured) ? n`
              <p class="muted">
                Library status: ${this.jellyseerr.library_status === "available" ? "Available" : this.jellyseerr.library_status === "partially_available" ? "Partially available" : this.jellyseerr.library_status === "processing" ? "Being added" : this.jellyseerr.library_status === "pending" ? "Pending in the media server" : this.jellyseerr.library_status === "removed" ? "Previously removed" : "Not in the library"}
              </p>
              ${$ ? n`<p class="muted">Request status: ${A[$] ?? "Unknown"}</p>` : d}
              ${$ === "unknown" ? n`<p class="muted" role="status">CineTrack will reconcile this uncertain request before another submission.</p>` : d}
              ${this.jellyseerr.local_request_id ? n`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
      action: "request-refresh",
      requestId: this.jellyseerr.local_request_id
    })}>Refresh request status</button>` : d}
              ${!this.jellyseerr.already_in_library && !_ ? n`<button class="action primary" ?disabled=${this.busy || !c}
                    @click=${() => this.emit({ action: "request" })}>
                    Request ${this.media.media_type === "movie" ? "movie" : "TV show"}
                  </button>` : d}
            ` : d}
        </section>
        <section class="availability" aria-label="Streaming availability">
          <h2>Where to watch</h2>
          <p class="muted availability-status">Region: ${((Ne = this.availability) == null ? void 0 : Ne.region) ?? "your configured region"}</p>
          ${this.availabilityState === "loading" ? n`<p role="status">Checking provider availability…</p>` : d}
          ${this.availabilityState === "error" ? n`<p class="muted" role="alert">${this.availabilityError ?? "Availability could not be checked. Try again."}</p>` : d}
          ${this.availabilityState === "idle" && !c ? n`<p class="muted">This title has no TMDB reference, so availability has not been checked.</p>` : d}
          ${this.availabilityState === "ready" && g ? n`<p class="muted availability-status" role="status">Last checked ${new Date(this.availability.fetched_at).toLocaleString()}. This availability data may be out of date.</p>` : d}
          ${this.availabilityState === "ready" && ((Oe = this.availability) != null && Oe.providers.length) ? n`
              ${b && !f ? n`<p class="muted availability-status">${g ? "At the last check, subscription services were listed, but none matched your subscriptions." : "Subscription services are available, but none match your subscriptions."}</p>` : d}
              ${m.filter((p) => p.providers.length).map((p) => n`
                <div class="provider-group">
                  <h3>${p.title}</h3>
                  <ul class="provider-list" aria-label=${p.title}>
                    ${p.providers.map((q) => this.renderProvider(q))}
                  </ul>
                </div>`)}
            ` : this.availabilityState === "ready" ? n`<p class="muted">${g ? "No providers were listed at the last check; refresh to confirm." : `No known availability in ${(Be = this.availability) == null ? void 0 : Be.region}.`}</p>` : d}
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
            <p class="muted">${(Ve = this.local) != null && Ve.in_library ? "In your library" : "Not in your library"} · ${(Je = this.local) != null && Je.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${(Fe = this.local) != null && Fe.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (p, q) => q + 1).map((p) => {
      var q, J;
      return n`<option value=${p} ?selected=${p === (((J = (q = this.local) == null ? void 0 : q.rating) == null ? void 0 : J.value) ?? 10)}>${p / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${(Qe = this.local) != null && Qe.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${(Ge = this.local) != null && Ge.rating ? n`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : d}
          ` : d}
        </section>
        ${this.media.media_type === "tv" && r ? n`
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
        ${r ? n`
          <section>
            <h2>Record a viewing</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${X((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? n`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : d}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${(Ke = this.local) != null && Ke.viewings.length ? n`<div class="history">${this.local.viewings.map((p) => n`<div class="viewing"><span class="small">${p.diary_date ? `Letterboxd diary date ${p.diary_date}${p.updated_at !== p.created_at ? ` · Updated viewing: ${new Date(p.watched_at).toLocaleString()}` : ""}` : new Date(p.watched_at).toLocaleString()}${p.diary_rating != null ? ` · Diary rating ${p.diary_rating / 2} / 5` : ""}${p.season !== null ? ` · S${p.season} E${p.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: p.id })}>Remove</button></div>`)}</div>` : n`<p class="muted">No viewings recorded.</p>`}
          </section>` : d}
      </div>
      ${this.metadata ? n`<section class="credits" aria-label="Cast and crew">
        <h2>Cast</h2>
        ${this.metadata.cast.length ? n`<ul class="credit-list">${this.metadata.cast.slice(0, 8).map((p) => n`<li><strong>${p.name}</strong>${p.role ? n`<span>${p.role}</span>` : d}</li>`)}</ul>` : n`<p class="muted">No cast information available.</p>`}
        ${this.metadata.crew.length ? n`<h2 class="crew-heading">Crew</h2><ul class="credit-list">${this.metadata.crew.slice(0, 4).map((p) => n`<li><strong>${p.name}</strong>${p.role ? n`<span>${p.role}</span>` : d}</li>`)}</ul>` : d}
      </section>` : d}
      ${(Ze = this.metadata) != null && Ze.recommendations.length ? n`<section class="recommended"><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((p) => n`<cinetrack-media-tile .media=${wt(p)} compact></cinetrack-media-tile>`)}</div></section>` : d}
      ${this.metadata ? n`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Zt} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : d}
    `;
  }
  renderProvider(i) {
    const e = G(i.logo_path, "w92");
    return n`<li title=${i.name}>
      ${e ? n`<img class="provider-logo" src=${e} alt=${i.name} loading="lazy" referrerpolicy="no-referrer" @load=${(t) => {
      const s = t.currentTarget;
      s.hidden = !1;
      const a = s.nextElementSibling;
      a instanceof HTMLElement && (a.hidden = !0);
    }} @error=${(t) => {
      const s = t.currentTarget;
      s.hidden = !0;
      const a = s.nextElementSibling;
      a instanceof HTMLElement && (a.hidden = !1);
    }}>` : d}
      <span class="provider-fallback" ?hidden=${!!e}>${i.name}</span>
    </li>`;
  }
}
y(pe, "properties", {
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
}), y(pe, "styles", L`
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
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", pe);
class ve extends S {
  constructor() {
    super(), this.busy = !1, this.editing = !1;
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
    if (!this.item) return d;
    const { viewing: i, media: e, rating: t } = this.item;
    return n`<article>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: E(e) })}>${e.title}</button>
        <div class="meta">${e.media_type === "movie" ? "Movie" : "TV show"} · ${i.diary_date ? `Letterboxd diary date ${i.diary_date}${i.updated_at !== i.created_at ? ` · Updated viewing: ${new Date(i.watched_at).toLocaleString()}` : ""}` : new Date(i.watched_at).toLocaleString()}${i.season !== null ? ` · Season ${i.season}, episode ${i.episode}` : ""}${t ? ` · Personal rating ${t.value / 2} / 5` : ""}${i.diary_rating != null ? ` · Diary rating ${i.diary_rating / 2} / 5` : ""}</div>
        ${e.media_type === "movie" ? n`<a href=${Z(e.title, i.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd to log manually ↗</a>` : d}
      </div>
      <div class="actions">
        <button class="action" ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}>Edit</button>
        <button class="action" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: i.id })}>Remove</button>
      </div>
      ${this.editing ? n`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${X(i.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>Cancel</button>
      </form>` : d}
    </article>`;
  }
}
y(ve, "properties", {
  item: { attribute: !1 },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), y(ve, "styles", L`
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
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", ve);
class me extends S {
  constructor() {
    super();
    y(this, "csv", "");
    this.busy = !1, this.message = "";
  }
  async selectFile(e) {
    var a;
    this.preview = void 0, this.csv = "", this.message = "";
    const t = e.target, s = (a = t.files) == null ? void 0 : a[0];
    if (t.value = "", !(!s || !this.hass || !this.entryId || !this.profileId)) {
      if (s.size > 1e6) {
        this.message = "The file must be at most 1 MB.";
        return;
      }
      this.busy = !0;
      try {
        const r = new TextDecoder("utf-8", { fatal: !0 }).decode(await s.arrayBuffer()), l = await this.hass.callWS({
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
    const t = e.currentTarget, s = Array.from(t.querySelectorAll("select")).filter((a) => a.value !== "skip").map((a) => ({ index: Number(a.name), media_id: a.value }));
    if (!s.length) {
      this.message = "Choose at least one entry to import.";
      return;
    }
    if (window.confirm(`Import ${s.length} selected diary entries into CineTrack?`)) {
      this.busy = !0, this.message = "";
      try {
        const a = await this.hass.callWS({
          type: "cinetrack/v1/letterboxd/import",
          config_entry_id: this.entryId,
          profile_id: this.profileId,
          expected_revision: this.preview.revision,
          csv: this.csv,
          selections: s
        });
        this.csv = "", this.preview = void 0, this.message = `Imported ${a.count} viewing sessions. Personal ratings were not changed.`, this.dispatchEvent(new CustomEvent("diary-imported", {
          detail: { count: a.count },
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
      const t = new Map(e.candidates.map((s) => [s.id, s]));
      return n`<div class="row">
            <strong>${e.title}${e.year ? ` (${e.year})` : ""}</strong>
            <p>${e.watched_date}${e.rating !== null ? ` · Diary rating ${e.rating / 2} / 5` : ""}</p>
            <label>Import as<select name=${String(e.index)} ?disabled=${this.busy}>
              <option value="skip">Skip</option>
              <option value="new" ?disabled=${e.candidates.length > 0}>Create a new movie${e.candidates.length ? " · review the possible matches" : ""}</option>
              ${this.preview.media.map((s) => {
        var a, r;
        return n`<option value=${s.id} ?disabled=${((a = t.get(s.id)) == null ? void 0 : a.duplicate) ?? !1}>${s.title}${t.has(s.id) ? " · possible match" : ""}${(r = t.get(s.id)) != null && r.duplicate ? " · already viewed on this date" : ""}</option>`;
      })}
            </select></label>
          </div>`;
    })}
        <button type="submit" ?disabled=${this.busy}>Confirm selected imports</button>
      </form>` : d}
    </section>`;
  }
}
y(me, "properties", {
  hass: { attribute: !1 },
  entryId: { attribute: !1 },
  profileId: { attribute: !1 },
  preview: { state: !0 },
  busy: { state: !0 },
  message: { state: !0 }
}), y(me, "styles", L`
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
customElements.get("cinetrack-letterboxd-import") || customElements.define("cinetrack-letterboxd-import", me);
class ye extends S {
  constructor() {
    super();
    y(this, "now", X((/* @__PURE__ */ new Date()).toISOString()));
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
    const t = e.currentTarget, s = new FormData(t), a = String(s.get("watched_at") ?? ""), r = String(s.get("season") ?? ""), l = String(s.get("episode") ?? "");
    if (r === "" != (l === "")) {
      const h = t.querySelector(r === "" ? '[name="season"]' : '[name="episode"]');
      h.setCustomValidity("Enter both season and episode, or leave both blank."), h.reportValidity(), h.setCustomValidity("");
      return;
    }
    const c = new Date(a);
    if (!a || !Number.isFinite(c.getTime())) {
      (v = t.querySelector('[name="watched_at"]')) == null || v.reportValidity();
      return;
    }
    const u = String(s.get("rating") ?? "");
    this.dispatchEvent(new CustomEvent("quick-log-save", {
      detail: {
        watchedAt: c.toISOString(),
        ...u ? { rating: Number(u) } : {},
        ...r !== "" ? { season: Number(r), episode: Number(l) } : {}
      },
      bubbles: !0,
      composed: !0
    }));
  }
  render() {
    return n`<dialog aria-labelledby="quick-log-title" @cancel=${(e) => {
      e.preventDefault(), this.close();
    }}>
      <h2 id="quick-log-title">${this.result === "form" ? `Log ${this.media.title}` : this.result === "saved" ? "Viewing saved" : "Viewing not confirmed"}</h2>
      ${this.message ? n`<p role="status">${this.message}</p>` : d}
      ${this.result === "form" ? n`<form @submit=${this.submit}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${this.now} ?disabled=${this.busy}></label>
        <label>Personal rating for this title
          <select name="rating" ?disabled=${this.busy}>
            <option value="">Leave rating unchanged</option>
            ${Array.from({ length: 10 }, (e, t) => t + 1).map((e) => n`<option value=${e}>${e / 2} / 5</option>`)}
          </select>
        </label>
        <p>Choosing a rating replaces any existing personal rating for this title.</p>
        ${this.media.media_type === "tv" ? n`<div class="episodes">
          <label>Season<input name="season" type="number" min="0" max="10000" ?disabled=${this.busy}></label>
          <label>Episode<input name="episode" type="number" min="1" max="10000" ?disabled=${this.busy}></label>
        </div><p>Enter both to log an episode, or leave both blank to log the whole show.</p>` : d}
        <div class="actions">
          <button type="submit" class="primary" ?disabled=${this.busy}>${this.busy ? "Saving…" : "Save viewing"}</button>
          <button type="button" ?disabled=${this.busy} @click=${this.close}>Cancel</button>
        </div>
      </form>` : n`
        ${this.result === "saved" && this.media.media_type === "movie" ? n`
          <p>Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.</p>
          <div class="actions"><a class="link primary" href=${Z(this.media.title)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a><button type="button" @click=${this.close}>Done</button></div>
        ` : n`<button type="button" @click=${this.close}>Done</button>`}
      `}
    </dialog>`;
  }
}
y(ye, "properties", {
  media: { attribute: !1 },
  busy: { type: Boolean },
  result: { type: String },
  message: { type: String }
}), y(ye, "styles", L`
    dialog { width: min(440px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; box-sizing: border-box; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 12px); padding: 22px; background: var(--card-background-color); color: var(--primary-text-color); font: inherit; }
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
customElements.get("cinetrack-quick-log") || customElements.define("cinetrack-quick-log", ye);
const ne = [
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
}, le = "This product uses the TMDB API but is not endorsed or certified by TMDB.", ce = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class ge extends S {
  constructor() {
    super();
    y(this, "requestId", 0);
    y(this, "searchRequestId", 0);
    y(this, "searchTimer");
    y(this, "animationTimer");
    y(this, "requestCheckGeneration", 0);
    y(this, "jellyseerrUnconfigured", !1);
    y(this, "detailRequestId", 0);
    y(this, "availabilityRequestId", 0);
    y(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    y(this, "connection");
    y(this, "connected");
    y(this, "entryId");
    y(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle", this.requests = [], this.jellyseerrQuery = "", this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle", this.jellyseerrSearchError = "", this.selectedJellyseerrState = "idle", this.quickLogResult = "form", this.quickLogMessage = "", this.requestChecks = {};
  }
  updated() {
    var a, r, l, c;
    const e = (a = this.hass) == null ? void 0 : a.connection, t = (r = this.hass) == null ? void 0 : r.connected, s = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    (e !== this.connection || t !== this.connected || s !== this.entryId) && (this.cancelPendingSearch(), this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, this.connection = e, this.connected = t, this.entryId = s, this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() && this.search();
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.requestId++, this.detailRequestId++, this.cancelPendingSearch(), this.requestCheckGeneration++, this.animationTimer && clearTimeout(this.animationTimer);
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() && this.searchState === "loading" && this.search();
    });
  }
  async loadWorkspace(e = !1) {
    var r, l, c, u;
    const t = ++this.requestId, s = this.hass, a = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (e || (this.overview = void 0, this.profileId = void 0), !s || !a) {
      this.state = s && !a ? "error" : "loading";
      return;
    }
    if (!s.connected) {
      this.state = "offline";
      return;
    }
    e || (this.state = "loading");
    try {
      const v = await Bt(s, a), h = v.profile.id, [b, f, g, w, m, $] = await Promise.all([
        ct(s, a, h, "library"),
        ct(s, a, h, "watchlist"),
        Qt(s, a, h),
        dt(s, a, h, "library"),
        dt(s, a, h, "watchlist"),
        Vt(s, a, h)
      ]);
      if (t !== this.requestId || !this.isConnected) return;
      this.overview = v, this.profileId = h, this.library = b, this.watchlist = f, this.history = g, this.recentLibrary = w, this.recentWatchlist = m, this.requests = $, this.state = "ready", this.section === "overview" && this.loadSuggestions(s, a, g), this.section === "availability" && this.loadAvailabilityItems(s, a, h);
    } catch {
      if (t !== this.requestId || !this.isConnected) return;
      e && ((c = this.hass) != null && c.connected) ? this.notice = `${this.notice ? `${this.notice} ` : ""}Could not refresh CineTrack data. Try refreshing again.` : this.state = (u = this.hass) != null && u.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(e, t, s) {
    var l;
    const a = (l = s == null ? void 0 : s[0]) == null ? void 0 : l.media, r = a == null ? void 0 : a.external_ids.find((c) => c.namespace === "tmdb");
    if (!a || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const c = await ut(e, t, a.media_type, r.value);
      this.section === "overview" && this.isConnected && (this.suggestions = c.recommendations);
    } catch {
      this.suggestions = [];
    }
  }
  navigate(e) {
    var t, s, a, r;
    if (!(e === this.section && !this.selected)) {
      if (this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.previewKey = void 0, this.section = e, this.state === "ready" && e === "overview") {
        const l = this.hass, c = (s = (t = this.panel) == null ? void 0 : t.config) == null ? void 0 : s.config_entry_id;
        l && c && this.loadSuggestions(l, c, this.history);
      }
      if (this.state === "ready" && e === "availability") {
        const l = this.hass, c = (r = (a = this.panel) == null ? void 0 : a.config) == null ? void 0 : r.config_entry_id;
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
    var c, u, v;
    this.previewKey = void 0, this.selected = e, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.selectedJellyseerr = void 0, this.selectedJellyseerrError = void 0, this.selectedJellyseerrState = "idle", this.notice = "", this.detailState = "loading";
    const t = ++this.detailRequestId, s = this.hass, a = (u = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : u.config_entry_id, r = this.profileId;
    if (!s || !a || !r || !s.connected) {
      this.detailState = "error";
      return;
    }
    const l = ((v = e.external_ids) == null ? void 0 : v.find((h) => h.namespace === "tmdb")) ?? (e.external_id ? { namespace: "tmdb", value: e.external_id } : void 0);
    try {
      let h = e.id;
      if (!h && l) {
        const k = await ae(s, a, r, e.media_type, l);
        k.media && (h = k.media.id);
      }
      const b = h ? ht(s, a, r, h) : Promise.resolve(void 0), f = l ? ut(s, a, e.media_type, l.value).catch(() => {
      }) : Promise.resolve(void 0), g = l ? re(s, a, e.media_type, l.value).then((k) => ({ availability: k })).catch(() => ({ error: "Availability could not be checked. Try refreshing." })) : Promise.resolve({}), w = l ? F(
        s,
        a,
        r,
        e.media_type,
        l.value
      ).then((k) => ({ status: k })).catch(() => ({ error: "Jellyseerr is unavailable. Local CineTrack tracking is unaffected." })) : Promise.resolve({}), [m, $, _, A] = await Promise.all([
        b,
        f,
        g,
        w
      ]);
      if (t !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = m, this.metadataDetails = $, _.availability ? (this.selectedAvailability = _.availability, this.selectedAvailabilityState = "ready") : _.error && (this.selectedAvailabilityError = _.error, this.selectedAvailabilityState = "error"), A.status ? (this.selectedJellyseerr = A.status, this.selectedJellyseerrState = A.status.configured ? "ready" : "unconfigured") : A.error && (this.selectedJellyseerrError = A.error, this.selectedJellyseerrState = "error"), this.detailState = "ready", l && !$ && (this.notice = "TMDB details are unavailable. Your local tracking data is still available.");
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
    const s = this.searchRequestId, a = this.discoverQuery.trim(), r = this.hass, l = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id;
    if (!a || !r || !l || !r.connected) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.previewKey = void 0, this.searchError = "", this.searchPage = t;
    const c = this.discoverType;
    try {
      const h = await Gt(r, l, c, a, t);
      if (s !== this.searchRequestId || !this.isConnected) return;
      this.searchResults = h, this.searchState = "ready";
    } catch {
      if (s !== this.searchRequestId || !this.isConnected) return;
      this.searchError = "TMDB search failed. Check your connection and try again.", this.searchState = "error";
    }
  }
  async searchJellyseerrCatalog(e) {
    var r, l;
    e == null || e.preventDefault();
    const t = this.jellyseerrQuery.trim(), s = this.hass, a = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (!t || !s || !a) {
      this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle";
      return;
    }
    this.jellyseerrSearchState = "loading", this.jellyseerrSearchError = "";
    try {
      const c = await Jt(s, a, t);
      this.jellyseerrSearchResults = c.items, this.jellyseerrSearchState = c.configured ? "ready" : "unconfigured";
    } catch {
      this.jellyseerrSearchError = "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.", this.jellyseerrSearchState = "error";
    }
  }
  async refreshRequestStatus(e) {
    var a, r;
    const t = this.hass, s = (r = (a = this.panel) == null ? void 0 : a.config) == null ? void 0 : r.config_entry_id;
    if (!(!t || !s || !this.profileId || this.busy)) {
      this.busy = !0;
      try {
        const l = await oe(t, s, this.profileId, e);
        this.notice = l.removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.", this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
      } catch {
        this.notice = "Could not confirm the request status. Check Jellyseerr before retrying.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async deleteRequest(e) {
    var r, l;
    const t = this.hass, s = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id, a = this.profileId;
    if (!(!t || !s || !a || !this.overview || this.busy) && window.confirm(`Cancel the request for ${e.media.title} in Jellyseerr and remove its CineTrack record? This may affect other users.`)) {
      this.busy = !0;
      try {
        await Kt(t, s, a, this.overview.revision, e.request.id), this.notice = "The request was removed from Jellyseerr and CineTrack.", this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
      } catch {
        this.notice = "Could not confirm request removal. Refresh its status or check Jellyseerr before trying again.";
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
    const s = /* @__PURE__ */ new Date(`${t}T00:00:00Z`);
    return !Number.isFinite(s.getTime()) || s.toISOString().slice(0, 10) !== t ? !1 : t > X((/* @__PURE__ */ new Date()).toISOString()).slice(0, 10);
  }
  matchesMedia(e, t) {
    return e.media_type === t.media_type && (e.id === t.id || !!(t.external_id && e.external_ids.some(
      (s) => s.namespace === "tmdb" && s.value === t.external_id
    )));
  }
  requestInfo(e) {
    const t = this.requestChecks[this.mediaKey(e)], s = this.requests.find((l) => l.request.provider === "jellyseerr" && this.matchesMedia(l.media, e));
    let a, r = !1;
    if (t && typeof t != "string" && t.configured ? t.local_request_status === "unknown" ? (a = "unknown", r = !0) : t.library_status === "available" ? a = "available" : t.library_status === "partially_available" ? a = "partially available" : t.request_status && t.request_status !== "declined" ? a = t.request_status : t.library_status === "processing" || t.library_status === "pending" ? a = t.library_status === "processing" ? "being added" : "pending in media server" : (a = t.local_request_status, r = !!a) : (a = s == null ? void 0 : s.request.status, r = !!a), a && !["declined", "failed"].includes(a))
      return { label: `${r ? "Last CineTrack request" : "Jellyseerr"}: ${a}`, uncertain: a === "unknown" };
    if (t === "error") return { label: "Jellyseerr status unavailable", uncertain: !0 };
  }
  async inspectMedia(e) {
    var u, v;
    const { media: t } = e.detail, s = this.mediaKey(t), a = this.hass, r = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id, l = this.profileId;
    if (this.isUpcoming(t) || !t.external_id || !(a != null && a.connected) || !r || !l || this.jellyseerrUnconfigured || this.requestChecks[s]) return;
    const c = this.requestCheckGeneration;
    this.requestChecks = { ...this.requestChecks, [s]: "loading" };
    try {
      let h = await F(a, r, l, t.media_type, t.external_id);
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      if (h.configured && h.local_request_id && !h.request_status) {
        const b = await oe(a, r, l, h.local_request_id);
        if (c !== this.requestCheckGeneration || !this.isConnected) return;
        b.changed && (await this.loadWorkspace(!0), h = await F(a, r, l, t.media_type, t.external_id));
      }
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [s]: h }, h.configured || (this.jellyseerrUnconfigured = !0);
    } catch {
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [s]: "error" }, this.notice = "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.";
    }
  }
  celebrateQuickAction(e, t) {
    this.animationTimer && clearTimeout(this.animationTimer), this.animatedQuickAction = { key: this.mediaKey(e), action: t }, this.animationTimer = setTimeout(() => {
      this.animatedQuickAction = void 0;
    }, 700);
  }
  async handleQuickAction(e) {
    var h, b, f;
    const { media: t, action: s } = e.detail;
    if (this.busy || s !== "watchlist" && this.isUpcoming(t)) return;
    if (s === "log") {
      this.quickLogMedia = t, this.quickLogResult = "form", this.quickLogMessage = "";
      return;
    }
    const a = this.hass, r = (b = (h = this.panel) == null ? void 0 : h.config) == null ? void 0 : b.config_entry_id, l = this.profileId;
    if (!a || !r || !l || !a.connected) {
      this.notice = "Home Assistant is disconnected. Reconnect and try again.";
      return;
    }
    this.busy = !0, this.notice = "";
    let c = !1, u = !1;
    const v = s === "watchlist" ? this.watchlist.find((g) => this.matchesMedia(g, t)) : void 0;
    try {
      if (s === "request") {
        if (!t.external_id) throw new Error("Missing TMDB reference");
        if (!(await F(a, r, l, t.media_type, t.external_id)).configured) {
          this.notice = "Jellyseerr is not configured. Configure it in CineTrack options to request titles.";
          return;
        }
      }
      let g;
      if (v) {
        if (!t.external_id) throw new Error("Missing TMDB reference");
        const w = await ae(a, r, l, t.media_type, {
          namespace: "tmdb",
          value: t.external_id
        });
        if (!w.media || w.media.id !== v.id) throw new Error("Watchlist changed");
        g = { mediaId: w.media.id, revision: w.revision };
      } else
        g = await this.resolveLocalMedia(a, r, l, t);
      if (s === "watchlist")
        await x(a, v ? "collection/remove" : "watchlist/add", r, l, g.revision, {
          media_id: g.mediaId,
          ...v ? { kind: "watchlist" } : {}
        }), this.notice = v ? `${t.title} was removed from your watchlist.` : `${t.title} is on your watchlist.`, u = !0;
      else {
        c = !0;
        const m = ((f = (await pt(a, r, l, g.revision, g.mediaId)).value) == null ? void 0 : f.status) ?? "unknown";
        this.notice = m === "unknown" ? "The request outcome is unknown. Check Requests and refresh its status before trying again." : `Jellyseerr request status for ${t.title}: ${m}.`, u = ["pending", "approved", "available"].includes(m);
      }
      this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0), u && this.celebrateQuickAction(t, s);
    } catch {
      this.notice = s === "request" ? c ? "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying." : "Jellyseerr could not be reached or the title could not be prepared. No request was submitted." : "Could not update your watchlist. Refresh and try again.";
    } finally {
      this.busy = !1;
    }
  }
  async saveQuickLog(e) {
    var v, h;
    const t = this.quickLogMedia, s = this.hass, a = (h = (v = this.panel) == null ? void 0 : v.config) == null ? void 0 : h.config_entry_id, r = this.profileId;
    if (!t || !s || !a || !r || this.busy) return;
    const l = e.detail;
    this.busy = !0, this.quickLogMessage = "";
    let c = !1, u = !1;
    try {
      const b = await this.resolveLocalMedia(s, a, r, t), f = await ht(s, a, r, b.mediaId);
      c = !0;
      const g = await x(s, "viewing/record", a, r, f.revision, {
        media_id: b.mediaId,
        watched_at: l.watchedAt,
        ...l.season !== void 0 ? { season: l.season, episode: l.episode } : {}
      });
      u = !0, this.quickLogResult = "saved", this.quickLogMessage = "Viewing saved in CineTrack.", l.rating !== void 0 && (await x(s, f.rating ? "rating/update" : "rating/set", a, r, g.revision, {
        media_id: b.mediaId,
        value: l.rating
      }), this.quickLogMessage = "Viewing and personal rating saved in CineTrack."), await this.loadWorkspace();
    } catch {
      u ? (this.quickLogMessage = "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again.", await this.loadWorkspace()) : c ? (this.quickLogResult = "uncertain", this.quickLogMessage = "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.") : this.quickLogMessage = "Could not prepare this title for logging. Check the connection and try again.";
    } finally {
      this.busy = !1;
    }
  }
  async handleTrackingAction(e) {
    var l, c, u, v, h, b, f, g, w;
    const t = e.detail;
    if (!t || !this.selected || this.busy) return;
    if (t.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (t.action === "request-refresh") {
      const m = t.requestId, $ = this.hass, _ = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
      if (typeof m != "string" || !$ || !_ || !this.profileId) return;
      this.busy = !0;
      try {
        const k = (await oe($, _, this.profileId, m)).removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.";
        await this.loadWorkspace(), this.selected && await this.openMedia(this.selected), this.notice = k;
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
    const s = this.hass, a = (v = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : v.config_entry_id, r = this.profileId;
    if (!(!s || !a || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (t.action === "collection") {
          const m = t.kind, $ = await this.ensureLocalMedia(s, a, r);
          t.present === !0 ? await x(
            s,
            `${m}/add`,
            a,
            r,
            $.revision,
            { media_id: $.mediaId }
          ) : await x(
            s,
            "collection/remove",
            a,
            r,
            this.overview.revision,
            { media_id: $.mediaId, kind: m }
          );
        } else if (t.action === "request") {
          const m = await this.ensureLocalMedia(s, a, r), _ = ((h = (await pt(
            s,
            a,
            r,
            m.revision,
            m.mediaId
          )).value) == null ? void 0 : h.status) ?? "unknown";
          this.notice = _ === "unknown" ? "The request outcome is unknown. Refresh its status before trying again." : `Jellyseerr request status: ${_}.`;
        } else if (t.action === "rating") {
          const m = this.localDetails;
          if (!m) throw new Error("Missing local media");
          const $ = m.media.id;
          if (t.value === 0)
            await x(
              s,
              "rating/remove",
              a,
              r,
              this.overview.revision,
              { media_id: $ }
            );
          else {
            const _ = m.rating ? "rating/update" : "rating/set";
            await x(
              s,
              _,
              a,
              r,
              this.overview.revision,
              { media_id: $, value: t.value }
            );
          }
        } else if (t.action === "record-viewing") {
          const m = await this.ensureLocalMedia(s, a, r);
          await x(
            s,
            "viewing/record",
            a,
            r,
            m.revision,
            {
              media_id: m.mediaId,
              watched_at: t.watchedAt,
              ...t.season !== void 0 ? { season: t.season, episode: t.episode } : {}
            }
          );
        } else if (t.action === "progress") {
          const m = (b = this.localDetails) == null ? void 0 : b.media.id;
          if (!m) throw new Error("Missing local media");
          await x(
            s,
            "progress/set",
            a,
            r,
            this.overview.revision,
            { media_id: m, season: t.season, episode: t.episode }
          );
        } else if (t.action === "edit-viewing") {
          if (!((f = this.localDetails) == null ? void 0 : f.media.id)) throw new Error("Missing local media");
          await x(
            s,
            "viewing/update",
            a,
            r,
            this.overview.revision,
            { viewing_id: t.viewingId, watched_at: t.watchedAt }
          );
        } else if (t.action === "remove-viewing") {
          if (!((g = this.localDetails) == null ? void 0 : g.media.id)) throw new Error("Missing local media");
          await x(
            s,
            "viewing/remove",
            a,
            r,
            this.overview.revision,
            { viewing_id: t.viewingId }
          );
        }
        this.notice = t.action === "record-viewing" && ((w = this.selected) == null ? void 0 : w.media_type) === "movie" ? "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there." : "Your changes have been saved.", await this.loadWorkspace(), this.selected && await this.openMedia(this.selected);
      } catch {
        this.notice = t.action === "request" ? "Could not confirm the Jellyseerr request. Refresh request status before retrying." : "Could not save your change. Your data may have changed; refresh and try again.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async ensureLocalMedia(e, t, s) {
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    return this.resolveLocalMedia(e, t, s, this.selected);
  }
  async resolveLocalMedia(e, t, s, a) {
    var u;
    const r = ((u = a.external_ids) == null ? void 0 : u.find((v) => v.namespace === "tmdb")) ?? (a.external_id ? { namespace: "tmdb", value: a.external_id } : void 0);
    if (!r) throw new Error("A provider reference is required for this title");
    const l = await ae(
      e,
      t,
      s,
      a.media_type,
      r
    );
    if (l.media) return { mediaId: l.media.id, revision: l.revision };
    const c = await x(
      e,
      "media/create",
      t,
      s,
      l.revision,
      {
        title: a.title,
        media_type: a.media_type,
        external_ids: [r]
      }
    );
    if (!c.value) throw new Error("Media creation returned no record");
    return { mediaId: c.value.id, revision: c.revision };
  }
  async refreshSelectedAvailability() {
    var r, l, c;
    if (!this.selected) return;
    const e = ((r = this.selected.external_ids) == null ? void 0 : r.find((u) => u.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), t = this.hass, s = (c = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : c.config_entry_id;
    if (!e || !t || !s || !t.connected) return;
    const a = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const u = await re(
        t,
        s,
        this.selected.media_type,
        e.value,
        !0
      );
      if (a !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = u, this.selectedAvailabilityState = "ready";
    } catch {
      if (a !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = "Availability could not be refreshed. Try again later.", this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(e, t, s) {
    const a = ++this.availabilityRequestId;
    this.availabilityState = "loading", this.availabilityChecks = {};
    try {
      const r = await Ft(e, t, s);
      if (a !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityMedia = r, this.availabilityState = "ready";
    } catch {
      if (a !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityState = "error";
    }
  }
  async checkAvailability(e, t = !1) {
    var c, u;
    const s = e.external_ids.find((v) => v.namespace === "tmdb"), a = this.hass, r = (u = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : u.config_entry_id;
    if (!s || !a || !r || !a.connected) return;
    const l = (this.availabilityCheckIds.get(e.id) ?? 0) + 1;
    this.availabilityCheckIds.set(e.id, l), this.availabilityChecks = {
      ...this.availabilityChecks,
      [e.id]: { state: "loading" }
    };
    try {
      const v = await re(
        a,
        r,
        e.media_type,
        s.value,
        t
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
    const t = e.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId || !window.confirm("Remove this viewing session? This cannot be undone.")) return;
    const s = this.hass, a = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (!(!s || !a || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await x(
          s,
          "viewing/remove",
          a,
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
  async onHistoryEdit(e) {
    var r, l;
    const t = e.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId) return;
    const s = this.hass, a = (l = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : l.config_entry_id;
    if (!(!s || !a || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await x(
          s,
          "viewing/update",
          a,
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
    const e = this.collectionItems().filter((s) => {
      if (this.filterType !== "all" && s.media_type !== this.filterType || this.filterQuery && !s.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase())) return !1;
      const a = this.history.some((l) => l.media.id === s.id), r = s.media_type === "movie" ? a : this.history.some(
        (l) => l.media.id === s.id && l.viewing.season === null && l.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), t = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((s, a) => [s.media.id, a])
    );
    return e.sort((s, a) => this.sortOrder === "title" ? s.title.localeCompare(a.title) : this.sortOrder === "type" ? s.media_type.localeCompare(a.media_type) || s.title.localeCompare(a.title) : (t.get(s.id) ?? Number.MAX_SAFE_INTEGER) - (t.get(a.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(e) {
    return this.section === "watchlist" ? "Watchlist" : e.media_type === "tv" ? this.history.some(
      (t) => t.media.id === e.id && t.viewing.season === null && t.viewing.episode === null
    ) ? "Watched" : this.history.some((t) => t.media.id === e.id) ? "Episode logged" : "Unstarted" : this.history.some((t) => t.media.id === e.id) ? "Watched" : "Unwatched";
  }
  cardFromSummary(e) {
    return wt(e);
  }
  renderState(e, t, s, a = !1) {
    return n`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${e}></ha-icon></div>
      <div><h2>${t}</h2><p class="muted">${s}</p></div>
      ${a ? n`<button class="retry" @click=${this.refresh}>Try again</button>` : d}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return d;
    const e = this.overview.counts, t = [
      { label: "In your library", value: e.library, icon: "mdi:movie-open-outline" },
      { label: "On your watchlist", value: e.watchlist, icon: "mdi:bookmark-outline" },
      { label: "Titles watched", value: e.watched, icon: "mdi:check-circle-outline" },
      { label: "Viewing sessions", value: e.viewings, icon: "mdi:history" }
    ], s = this.history.slice(0, 5);
    return n`
      <div class="summary">${t.map((a) => n`<div class="stat"><ha-icon icon=${a.icon}></ha-icon><strong>${a.value}</strong><span>${a.label}</span></div>`)}</div>
      <div class="subhead"><h2>Recently watched</h2><button @click=${() => this.navigate("history")}>All history</button></div>
      ${s.length ? n`<div class="rail">${s.map((a) => n`<cinetrack-media-tile .media=${E(a.media)} status=${a.viewing.diary_date ?? new Date(a.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your viewing history will show up here after your first viewing.</div>`}
      <div class="subhead"><h2>Watchlist highlights</h2><button @click=${() => this.navigate("watchlist")}>View watchlist</button></div>
      ${this.recentWatchlist.length ? n`<div class="rail">${this.recentWatchlist.slice(0, 5).map((a) => n`<cinetrack-media-tile .media=${E(a.media)} status="Watchlist" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your watchlist is empty. Search for a title in Discover to add one.</div>`}
      <div class="subhead"><h2>Recently added</h2><button @click=${() => this.navigate("library")}>Open library</button></div>
      ${this.recentLibrary.length ? n`<div class="rail">${this.recentLibrary.slice(0, 5).map((a) => n`<cinetrack-media-tile .media=${E(a.media)} status="Added" @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">Your library is empty. Add a title from Discover to get started.</div>`}
      ${this.suggestions.length ? n`<div class="subhead"><h2>Suggested for you</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((a) => n`<cinetrack-media-tile .media=${this.cardFromSummary(a)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div><p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ce} alt="The Movie Database" loading="lazy"></a> · ${le}</p>` : d}
    `;
  }
  renderCollection() {
    const e = this.filteredMedia();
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
      ${e.length ? n`<div class="media-grid">${e.map((t) => n`<cinetrack-media-tile .media=${E(t)} status=${this.statusFor(t)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : n`<div class="empty">${this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover."}</div>`}
    `;
  }
  renderDiscover() {
    var e, t;
    return n`
      <form class="search-form discover-form" @submit=${(s) => this.search(s)}>
        <div class="discover-search">
          <label for="discover-search">Search movies and shows</label>
          <div class="search-field">
            <input id="discover-search" type="search" maxlength="500" .value=${this.discoverQuery}
              @input=${(s) => this.updateSearchQuery(s.target.value, s.isComposing)}
              @compositionend=${(s) => this.updateSearchQuery(s.target.value)}
              placeholder="Search by title">
            ${this.discoverQuery ? n`<button type="button" aria-label="Clear search" title="Clear search"
              @click=${() => {
      var s, a;
      this.updateSearchQuery(""), (a = (s = this.shadowRoot) == null ? void 0 : s.querySelector("#discover-search")) == null || a.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : d}
            <button type="submit" aria-label="Search" title="Search"><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </div>
        <button type="button" class="action discover-refresh" aria-label="Refresh search and library" title="Refresh search and library" @click=${this.refreshDiscover}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <div class="search-type" role="group" aria-label="Media type">
          <button type="button" aria-pressed=${this.discoverType === "movie"} @click=${() => this.changeDiscoverType("movie")}>Movies</button>
          <button type="button" aria-pressed=${this.discoverType === "tv"} @click=${() => this.changeDiscoverType("tv")}>TV shows</button>
        </div>
      </form>
      ${this.searchState === "loading" ? this.renderState("mdi:loading", "Searching TMDB", "Looking for matching titles.") : d}
      ${this.searchState === "error" ? n`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.search()}>Try again</button></div>` : d}
      ${this.searchState === "ready" && ((e = this.searchResults) != null && e.items.length) ? n`<div class="media-grid discover-grid">${this.searchResults.items.map((s) => {
      var r;
      const a = this.cardFromSummary(s);
      return n`<cinetrack-media-tile .media=${a} .quickActions=${!0}
              .preview=${this.previewKey === this.mediaKey(a)} .busy=${this.busy}
              .inWatchlist=${this.watchlist.some((l) => this.matchesMedia(l, a))}
              .upcoming=${this.isUpcoming(a)} .requestInfo=${this.requestInfo(a)}
              .animateAction=${((r = this.animatedQuickAction) == null ? void 0 : r.key) === this.mediaKey(a) ? this.animatedQuickAction.action : void 0}
              @inspect-media=${this.inspectMedia}
              @preview-media=${(l) => {
        this.previewKey = this.mediaKey(a), this.inspectMedia(l);
      }}
              @quick-action=${this.handleQuickAction}
              @select-media=${this.onSelectMedia}></cinetrack-media-tile>`;
    })}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>Previous</button><span>Page ${this.searchResults.page} of ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>Next</button></div>` : d}
      ${this.searchState === "ready" && !((t = this.searchResults) != null && t.items.length) ? n`<div class="empty">No results found. Try another title.</div>` : d}
      ${this.searchState === "idle" ? n`<div class="empty">Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.</div>` : d}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ce} alt="The Movie Database" loading="lazy"></a> · ${le} Poster images load from TMDB's image host and may disclose your IP address to it.</p>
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
    const e = (t) => ({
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
      const s = t.library_status === "available" ? "Available in library" : t.library_status === "partially_available" ? "Partially available" : t.library_status === "processing" ? "Being added" : t.request_status ? `Request ${t.request_status}` : "Not in library";
      return n`<cinetrack-media-tile
              .media=${{
        media_type: t.media_type,
        title: t.title,
        overview: t.overview,
        release_date: t.release_date,
        poster_path: t.poster_path,
        external_id: t.external_id
      }}
              status=${s}
              @select-media=${this.onSelectMedia}
            ></cinetrack-media-tile>`;
    })}</div>` : this.jellyseerrSearchState === "ready" ? n`<p class="empty">No Jellyseerr results found.</p>` : d}
      </section>
      <div class="subhead"><h2>Your requests</h2></div>
      ${this.requests.length ? n`<div class="availability-list">${this.requests.map((t) => n`
          <article class="availability-card">
            <div>
              <button class="availability-title" @click=${() => this.openMedia(E(t.media))}>
                ${t.media.title}
              </button>
              <p>${t.request.request_type === "movie" ? "Movie" : "TV show"} · ${e(t.request.status)}</p>
              <p>Created ${new Date(t.request.created_at).toLocaleString()}</p>
            </div>
            <div class="request-actions">
              <button class="action" aria-label="Refresh request for ${t.media.title}" title="Refresh request" ?disabled=${this.busy}
                @click=${() => this.refreshRequestStatus(t.request.id)}><ha-icon icon="mdi:refresh"></ha-icon></button>
              <button class="action" aria-label="Delete request for ${t.media.title}" title="Delete request" ?disabled=${this.busy}
                @click=${() => this.deleteRequest(t)}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
            </div>
          </article>
        `)}</div>` : n`<p class="empty">No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.</p>`}
    `;
  }
  availabilitySummary(e, t) {
    if (!e.external_ids.some((a) => a.namespace === "tmdb")) return "No TMDB reference";
    if (!t) return "Availability not yet checked";
    if (t.state === "loading") return "Checking availability…";
    if (t.state === "error") return "Could not check availability";
    if (he(t.availability))
      return `Last checked ${new Date(t.availability.fetched_at).toLocaleString()}; refresh to confirm`;
    const s = t.availability.providers;
    return s.length ? s.some((a) => a.included_in_subscription) ? `Available through your subscription in ${t.availability.region}` : s.some((a) => a.categories.includes("subscription")) ? `Other subscription services in ${t.availability.region}` : s.some(
      (a) => a.categories.includes("free") || a.categories.includes("free_with_ads")
    ) ? `Free options in ${t.availability.region}` : `Rental or purchase options in ${t.availability.region}` : `No known availability in ${t.availability.region}`;
  }
  availabilityMatchesFilter(e) {
    if (this.availabilityQuery && !e.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const t = this.availabilityChecks[e.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "not-checked") return t === void 0;
    if (!t || t.state !== "ready" || he(t.availability)) return !1;
    const s = t.availability.providers;
    return this.availabilityFilter === "no-known" ? s.length === 0 : this.availabilityFilter === "my-subscriptions" ? s.some((a) => a.included_in_subscription) : this.availabilityFilter === "other-subscriptions" ? s.some((a) => a.categories.includes("subscription") && !a.included_in_subscription) : this.availabilityFilter === "free" ? s.some(
      (a) => a.categories.includes("free") || a.categories.includes("free_with_ads")
    ) : s.some(
      (a) => a.categories.includes("rent") || a.categories.includes("buy")
    );
  }
  renderAvailability() {
    if (this.availabilityState === "loading")
      return this.renderState("mdi:loading", "Loading titles", "Getting your local CineTrack titles.");
    if (this.availabilityState === "error")
      return this.renderState("mdi:alert-circle-outline", "Could not load titles", "Your local titles could not be loaded. Try again.", !0);
    const e = this.availabilityMedia.filter((s) => this.availabilityMatchesFilter(s)), t = [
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
          @input=${(s) => {
      this.availabilityQuery = s.target.value;
    }}></label>
        <label>Availability<select @change=${(s) => {
      this.availabilityFilter = s.target.value;
    }}>
          ${t.map(([s, a]) => n`<option value=${s} ?selected=${s === this.availabilityFilter}>${a}</option>`)}
        </select></label>
      </div>
      ${e.length ? n`<div class="availability-list">
        ${e.map((s) => {
      const a = this.availabilityChecks[s.id], r = s.external_ids.some((u) => u.namespace === "tmdb"), l = (a == null ? void 0 : a.state) === "ready", c = (a == null ? void 0 : a.state) === "ready" || (a == null ? void 0 : a.state) === "error";
      return n`<article class="availability-card">
            <div>
              <button class="availability-title" @click=${() => this.openMedia(E(s))}>${s.title}</button>
              <p>${s.media_type === "movie" ? "Movie" : "TV show"} · ${this.availabilitySummary(s, a)}</p>
              ${(a == null ? void 0 : a.state) === "ready" && a.availability.providers.length ? n`<div class="provider-list">${a.availability.providers.map((u) => n`
                    <p><strong>${u.name}</strong> · ${u.categories.map((v) => ({
        subscription: "Subscription",
        free: "Free",
        free_with_ads: "Free with ads",
        rent: "Rent",
        buy: "Buy"
      })[v]).join(", ")}${u.included_in_subscription ? " · Included in your subscription" : ""}</p>
                  `)}</div>
                  ${a.availability.link ? n`<a href=${a.availability.link} target="_blank" rel="noopener noreferrer">View options on TMDB ↗</a>` : d}` : d}
              ${(a == null ? void 0 : a.state) === "error" ? n`<p role="alert">Provider data could not be refreshed; no availability conclusion is available.</p>` : d}
            </div>
            <button class="action" ?disabled=${!r || (a == null ? void 0 : a.state) === "loading"}
              @click=${() => this.checkAvailability(s, c)}>
              ${(a == null ? void 0 : a.state) === "loading" ? "Checking…" : l ? "Refresh" : r ? "Check availability" : "No TMDB ID"}
            </button>
          </article>`;
    })}
      </div>` : n`<div class="empty">${this.availabilityMedia.length ? "No titles match this availability filter." : "No local media yet. Add titles in Discover to check their availability."}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ce} alt="The Movie Database" loading="lazy"></a>
        · ${le} Streaming availability data provided by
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
    }}>← Back to ${(e = ne.find((t) => t.id === this.section)) == null ? void 0 : e.label}</button>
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
    const e = this.selected ? { label: this.selected.title } : ne.find((t) => t.id === this.section);
    return n`
      <header>
        ${this.narrow ? n`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : d}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">Your cinema</div>
          <div class="nav-items">${ne.map((t) => n`<button type="button" class="nav-button" aria-current=${t.id === this.section ? "page" : d} @click=${() => this.navigate(t.id)}><ha-icon icon=${t.icon}></ha-icon><span>${t.label}</span></button>`)}</div>
        </nav>
        <main>
          ${!this.selected || this.detailState !== "ready" ? n`<div class="heading"><div><div class="eyebrow">CineTrack / ${e.label}</div><h1>${e.label}</h1><p class="subtitle">${this.selected ? "Metadata and personal tracking, kept distinct." : this.section === "overview" ? "A little space for everything you watch." : "Your movies and shows, in one place."}</p></div>${this.state === "ready" && !this.selected && this.section !== "discover" ? n`<button class="refresh" @click=${this.refresh}>Refresh</button>` : d}</div>` : d}
          ${this.notice && !this.selected ? n`<p class="notice" role="status">${this.notice}</p>` : d}
          ${this.renderContent()}
        </main>
      </div>
      ${this.quickLogMedia ? n`<cinetrack-quick-log
        .media=${this.quickLogMedia} .busy=${this.busy}
        .result=${this.quickLogResult} .message=${this.quickLogMessage}
        @quick-log-save=${this.saveQuickLog}
        @quick-close=${() => {
      this.quickLogMedia = void 0;
    }}
      ></cinetrack-quick-log>` : d}`;
  }
}
y(ge, "properties", {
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
  selectedJellyseerrError: { state: !0 },
  previewKey: { state: !0 },
  quickLogMedia: { state: !0 },
  quickLogResult: { state: !0 },
  quickLogMessage: { state: !0 },
  requestChecks: { state: !0 },
  animatedQuickAction: { state: !0 }
}), y(ge, "styles", [
  Ot,
  L`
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
      .discover-refresh { display: grid; place-items: center; min-width: 40px; min-height: 42px; padding: 8px; }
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
      .request-actions { display: flex; flex: none; gap: 8px; }
      .request-actions .action { display: grid; place-items: center; width: 40px; height: 40px; padding: 8px; }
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
        .discover-search { flex-basis: calc(100% - 52px); }
      }
    `
]);
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", ge);
export {
  ge as CineTrackPanel
};
