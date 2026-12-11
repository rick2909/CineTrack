var kt = Object.defineProperty;
var St = (o, i, t) => i in o ? kt(o, i, { enumerable: !0, configurable: !0, writable: !0, value: t }) : o[i] = t;
var b = (o, i, t) => St(o, typeof i != "symbol" ? i + "" : i, t);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Y = globalThis, $e = Y.ShadowRoot && (Y.ShadyCSS === void 0 || Y.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, xe = Symbol(), tt = /* @__PURE__ */ new WeakMap();
let gt = class {
  constructor(i, t, e) {
    if (this._$cssResult$ = !0, e !== xe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = i, this.t = t;
  }
  get styleSheet() {
    let i = this.o;
    const t = this.t;
    if ($e && i === void 0) {
      const e = t !== void 0 && t.length === 1;
      e && (i = tt.get(t)), i === void 0 && ((this.o = i = new CSSStyleSheet()).replaceSync(this.cssText), e && tt.set(t, i));
    }
    return i;
  }
  toString() {
    return this.cssText;
  }
};
const At = (o) => new gt(typeof o == "string" ? o : o + "", void 0, xe), T = (o, ...i) => {
  const t = o.length === 1 ? o[0] : i.reduce((e, s, a) => e + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + o[a + 1], o[0]);
  return new gt(t, o, xe);
}, qt = (o, i) => {
  if ($e) o.adoptedStyleSheets = i.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of i) {
    const e = document.createElement("style"), s = Y.litNonce;
    s !== void 0 && e.setAttribute("nonce", s), e.textContent = t.cssText, o.appendChild(e);
  }
}, it = $e ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((i) => {
  let t = "";
  for (const e of i.cssRules) t += e.cssText;
  return At(t);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ct, defineProperty: It, getOwnPropertyDescriptor: Tt, getOwnPropertyNames: Mt, getOwnPropertySymbols: Et, getPrototypeOf: Rt } = Object, I = globalThis, st = I.trustedTypes, Dt = st ? st.emptyScript : "", se = I.reactiveElementPolyfillSupport, O = (o, i) => o, ue = { toAttribute(o, i) {
  switch (i) {
    case Boolean:
      o = o ? Dt : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, i) {
  let t = o;
  switch (i) {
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
} }, bt = (o, i) => !Ct(o, i), at = { attribute: !0, type: String, converter: ue, reflect: !1, useDefault: !1, hasChanged: bt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), I.litPropertyMetadata ?? (I.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let L = class extends HTMLElement {
  static addInitializer(i) {
    this._$Ei(), (this.l ?? (this.l = [])).push(i);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(i, t = at) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(i) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(i, t), !t.noAccessor) {
      const e = Symbol(), s = this.getPropertyDescriptor(i, e, t);
      s !== void 0 && It(this.prototype, i, s);
    }
  }
  static getPropertyDescriptor(i, t, e) {
    const { get: s, set: a } = Tt(this.prototype, i) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const n = s == null ? void 0 : s.call(this);
      a == null || a.call(this, r), this.requestUpdate(i, n, e);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(i) {
    return this.elementProperties.get(i) ?? at;
  }
  static _$Ei() {
    if (this.hasOwnProperty(O("elementProperties"))) return;
    const i = Rt(this);
    i.finalize(), i.l !== void 0 && (this.l = [...i.l]), this.elementProperties = new Map(i.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(O("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(O("properties"))) {
      const t = this.properties, e = [...Mt(t), ...Et(t)];
      for (const s of e) this.createProperty(s, t[s]);
    }
    const i = this[Symbol.metadata];
    if (i !== null) {
      const t = litPropertyMetadata.get(i);
      if (t !== void 0) for (const [e, s] of t) this.elementProperties.set(e, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, e] of this.elementProperties) {
      const s = this._$Eu(t, e);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(i) {
    const t = [];
    if (Array.isArray(i)) {
      const e = new Set(i.flat(1 / 0).reverse());
      for (const s of e) t.unshift(it(s));
    } else i !== void 0 && t.push(it(i));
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
    return qt(i, this.constructor.elementStyles), i;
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
    var a;
    const e = this.constructor.elementProperties.get(i), s = this.constructor._$Eu(i, e);
    if (s !== void 0 && e.reflect === !0) {
      const r = (((a = e.converter) == null ? void 0 : a.toAttribute) !== void 0 ? e.converter : ue).toAttribute(t, e.type);
      this._$Em = i, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(i, t) {
    var a, r;
    const e = this.constructor, s = e._$Eh.get(i);
    if (s !== void 0 && this._$Em !== s) {
      const n = e.getPropertyOptions(s), c = typeof n.converter == "function" ? { fromAttribute: n.converter } : ((a = n.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? n.converter : ue;
      this._$Em = s;
      const u = c.fromAttribute(t, n.type);
      this[s] = u ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(i, t, e, s = !1, a) {
    var r;
    if (i !== void 0) {
      const n = this.constructor;
      if (s === !1 && (a = this[i]), e ?? (e = n.getPropertyOptions(i)), !((e.hasChanged ?? bt)(a, t) || e.useDefault && e.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(i)) && !this.hasAttribute(n._$Eu(i, e)))) return;
      this.C(i, t, e);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(i, t, { useDefault: e, reflect: s, wrapped: a }, r) {
    e && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(i) && (this._$Ej.set(i, r ?? t ?? this[i]), a !== !0 || r !== void 0) || (this._$AL.has(i) || (this.hasUpdated || e || (t = void 0), this._$AL.set(i, t)), s === !0 && this._$Em !== i && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(i));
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
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: n } = r, c = this[a];
        n !== !0 || this._$AL.has(a) || c === void 0 || this.C(a, void 0, r, c);
      }
    }
    let i = !1;
    const t = this._$AL;
    try {
      i = this.shouldUpdate(t), i ? (this.willUpdate(t), (e = this._$EO) == null || e.forEach((s) => {
        var a;
        return (a = s.hostUpdate) == null ? void 0 : a.call(s);
      }), this.update(t)) : this._$EM();
    } catch (s) {
      throw i = !1, this._$EM(), s;
    }
    i && this._$AE(t);
  }
  willUpdate(i) {
  }
  _$AE(i) {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostUpdated) == null ? void 0 : s.call(e);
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
L.elementStyles = [], L.shadowRootOptions = { mode: "open" }, L[O("elementProperties")] = /* @__PURE__ */ new Map(), L[O("finalized")] = /* @__PURE__ */ new Map(), se == null || se({ ReactiveElement: L }), (I.reactiveElementVersions ?? (I.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const H = globalThis, rt = (o) => o, X = H.trustedTypes, ot = X ? X.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, ft = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, wt = "?" + C, Lt = `<${wt}>`, D = document, B = () => D.createComment(""), N = (o) => o === null || typeof o != "object" && typeof o != "function", _e = Array.isArray, Pt = (o) => _e(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", ae = `[ 	
\f\r]`, j = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, nt = /-->/g, lt = />/g, M = RegExp(`>|${ae}(?:([^\\s"'>=/]+)(${ae}*=${ae}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ct = /'/g, dt = /"/g, $t = /^(?:script|style|textarea|title)$/i, zt = (o) => (i, ...t) => ({ _$litType$: o, strings: i, values: t }), l = zt(1), P = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), ht = /* @__PURE__ */ new WeakMap(), E = D.createTreeWalker(D, 129);
function xt(o, i) {
  if (!_e(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ot !== void 0 ? ot.createHTML(i) : i;
}
const jt = (o, i) => {
  const t = o.length - 1, e = [];
  let s, a = i === 2 ? "<svg>" : i === 3 ? "<math>" : "", r = j;
  for (let n = 0; n < t; n++) {
    const c = o[n];
    let u, p, d = -1, y = 0;
    for (; y < c.length && (r.lastIndex = y, p = r.exec(c), p !== null); ) y = r.lastIndex, r === j ? p[1] === "!--" ? r = nt : p[1] !== void 0 ? r = lt : p[2] !== void 0 ? ($t.test(p[2]) && (s = RegExp("</" + p[2], "g")), r = M) : p[3] !== void 0 && (r = M) : r === M ? p[0] === ">" ? (r = s ?? j, d = -1) : p[1] === void 0 ? d = -2 : (d = r.lastIndex - p[2].length, u = p[1], r = p[3] === void 0 ? M : p[3] === '"' ? dt : ct) : r === dt || r === ct ? r = M : r === nt || r === lt ? r = j : (r = M, s = void 0);
    const f = r === M && o[n + 1].startsWith("/>") ? " " : "";
    a += r === j ? c + Lt : d >= 0 ? (e.push(u), c.slice(0, d) + ft + c.slice(d) + C + f) : c + C + (d === -2 ? n : f);
  }
  return [xt(o, a + (o[t] || "<?>") + (i === 2 ? "</svg>" : i === 3 ? "</math>" : "")), e];
};
class V {
  constructor({ strings: i, _$litType$: t }, e) {
    let s;
    this.parts = [];
    let a = 0, r = 0;
    const n = i.length - 1, c = this.parts, [u, p] = jt(i, t);
    if (this.el = V.createElement(u, e), E.currentNode = this.el.content, t === 2 || t === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (s = E.nextNode()) !== null && c.length < n; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const d of s.getAttributeNames()) if (d.endsWith(ft)) {
          const y = p[r++], f = s.getAttribute(d).split(C), g = /([.?@])?(.*)/.exec(y);
          c.push({ type: 1, index: a, name: g[2], strings: f, ctor: g[1] === "." ? Ht : g[1] === "?" ? Ut : g[1] === "@" ? Wt : te }), s.removeAttribute(d);
        } else d.startsWith(C) && (c.push({ type: 6, index: a }), s.removeAttribute(d));
        if ($t.test(s.tagName)) {
          const d = s.textContent.split(C), y = d.length - 1;
          if (y > 0) {
            s.textContent = X ? X.emptyScript : "";
            for (let f = 0; f < y; f++) s.append(d[f], B()), E.nextNode(), c.push({ type: 2, index: ++a });
            s.append(d[y], B());
          }
        }
      } else if (s.nodeType === 8) if (s.data === wt) c.push({ type: 2, index: a });
      else {
        let d = -1;
        for (; (d = s.data.indexOf(C, d + 1)) !== -1; ) c.push({ type: 7, index: a }), d += C.length - 1;
      }
      a++;
    }
  }
  static createElement(i, t) {
    const e = D.createElement("template");
    return e.innerHTML = i, e;
  }
}
function z(o, i, t = o, e) {
  var r, n;
  if (i === P) return i;
  let s = e !== void 0 ? (r = t._$Co) == null ? void 0 : r[e] : t._$Cl;
  const a = N(i) ? void 0 : i._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((n = s == null ? void 0 : s._$AO) == null || n.call(s, !1), a === void 0 ? s = void 0 : (s = new a(o), s._$AT(o, t, e)), e !== void 0 ? (t._$Co ?? (t._$Co = []))[e] = s : t._$Cl = s), s !== void 0 && (i = z(o, s._$AS(o, i.values), s, e)), i;
}
class Ot {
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
    const { el: { content: t }, parts: e } = this._$AD, s = ((i == null ? void 0 : i.creationScope) ?? D).importNode(t, !0);
    E.currentNode = s;
    let a = E.nextNode(), r = 0, n = 0, c = e[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let u;
        c.type === 2 ? u = new J(a, a.nextSibling, this, i) : c.type === 1 ? u = new c.ctor(a, c.name, c.strings, this, i) : c.type === 6 && (u = new Bt(a, this, i)), this._$AV.push(u), c = e[++n];
      }
      r !== (c == null ? void 0 : c.index) && (a = E.nextNode(), r++);
    }
    return E.currentNode = D, s;
  }
  p(i) {
    let t = 0;
    for (const e of this._$AV) e !== void 0 && (e.strings !== void 0 ? (e._$AI(i, e, t), t += e.strings.length - 2) : e._$AI(i[t])), t++;
  }
}
class J {
  get _$AU() {
    var i;
    return ((i = this._$AM) == null ? void 0 : i._$AU) ?? this._$Cv;
  }
  constructor(i, t, e, s) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = i, this._$AB = t, this._$AM = e, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    i = z(this, i, t), N(i) ? i === h || i == null || i === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : i !== this._$AH && i !== P && this._(i) : i._$litType$ !== void 0 ? this.$(i) : i.nodeType !== void 0 ? this.T(i) : Pt(i) ? this.k(i) : this._(i);
  }
  O(i) {
    return this._$AA.parentNode.insertBefore(i, this._$AB);
  }
  T(i) {
    this._$AH !== i && (this._$AR(), this._$AH = this.O(i));
  }
  _(i) {
    this._$AH !== h && N(this._$AH) ? this._$AA.nextSibling.data = i : this.T(D.createTextNode(i)), this._$AH = i;
  }
  $(i) {
    var a;
    const { values: t, _$litType$: e } = i, s = typeof e == "number" ? this._$AC(i) : (e.el === void 0 && (e.el = V.createElement(xt(e.h, e.h[0]), this.options)), e);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(t);
    else {
      const r = new Ot(s, this), n = r.u(this.options);
      r.p(t), this.T(n), this._$AH = r;
    }
  }
  _$AC(i) {
    let t = ht.get(i.strings);
    return t === void 0 && ht.set(i.strings, t = new V(i)), t;
  }
  k(i) {
    _e(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let e, s = 0;
    for (const a of i) s === t.length ? t.push(e = new J(this.O(B()), this.O(B()), this, this.options)) : e = t[s], e._$AI(a), s++;
    s < t.length && (this._$AR(e && e._$AB.nextSibling, s), t.length = s);
  }
  _$AR(i = this._$AA.nextSibling, t) {
    var e;
    for ((e = this._$AP) == null ? void 0 : e.call(this, !1, !0, t); i !== this._$AB; ) {
      const s = rt(i).nextSibling;
      rt(i).remove(), i = s;
    }
  }
  setConnected(i) {
    var t;
    this._$AM === void 0 && (this._$Cv = i, (t = this._$AP) == null || t.call(this, i));
  }
}
class te {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(i, t, e, s, a) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = i, this.name = t, this._$AM = s, this.options = a, e.length > 2 || e[0] !== "" || e[1] !== "" ? (this._$AH = Array(e.length - 1).fill(new String()), this.strings = e) : this._$AH = h;
  }
  _$AI(i, t = this, e, s) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) i = z(this, i, t, 0), r = !N(i) || i !== this._$AH && i !== P, r && (this._$AH = i);
    else {
      const n = i;
      let c, u;
      for (i = a[0], c = 0; c < a.length - 1; c++) u = z(this, n[e + c], t, c), u === P && (u = this._$AH[c]), r || (r = !N(u) || u !== this._$AH[c]), u === h ? i = h : i !== h && (i += (u ?? "") + a[c + 1]), this._$AH[c] = u;
    }
    r && !s && this.j(i);
  }
  j(i) {
    i === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, i ?? "");
  }
}
class Ht extends te {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(i) {
    this.element[this.name] = i === h ? void 0 : i;
  }
}
class Ut extends te {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(i) {
    this.element.toggleAttribute(this.name, !!i && i !== h);
  }
}
class Wt extends te {
  constructor(i, t, e, s, a) {
    super(i, t, e, s, a), this.type = 5;
  }
  _$AI(i, t = this) {
    if ((i = z(this, i, t, 0) ?? h) === P) return;
    const e = this._$AH, s = i === h && e !== h || i.capture !== e.capture || i.once !== e.once || i.passive !== e.passive, a = i !== h && (e === h || s);
    s && this.element.removeEventListener(this.name, this, e), a && this.element.addEventListener(this.name, this, i), this._$AH = i;
  }
  handleEvent(i) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, i) : this._$AH.handleEvent(i);
  }
}
class Bt {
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
const re = H.litHtmlPolyfillSupport;
re == null || re(V, J), (H.litHtmlVersions ?? (H.litHtmlVersions = [])).push("3.3.3");
const Nt = (o, i, t) => {
  const e = (t == null ? void 0 : t.renderBefore) ?? i;
  let s = e._$litPart$;
  if (s === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    e._$litPart$ = s = new J(i.insertBefore(B(), a), a, void 0, t ?? {});
  }
  return s._$AI(o), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis;
class S extends L {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(i), this._$Do = Nt(t, this.renderRoot, this.renderOptions);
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
    return P;
  }
}
var vt;
S._$litElement$ = !0, S.finalized = !0, (vt = R.litElementHydrateSupport) == null || vt.call(R, { LitElement: S });
const oe = R.litElementPolyfillSupport;
oe == null || oe({ LitElement: S });
(R.litElementVersions ?? (R.litElementVersions = [])).push("4.2.2");
const Vt = T`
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
function _t(o) {
  return {
    ...o,
    media_type: o.reference.media_type,
    external_id: o.reference.external_id.value
  };
}
function pe(o, i = Date.now()) {
  const t = Date.parse(o.fetched_at);
  return !Number.isFinite(t) || i - t >= 720 * 60 * 1e3;
}
function Jt(o, i) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: i });
}
async function Ft(o, i, t) {
  return (await ke(o, "requests", i, t)).items;
}
async function Qt(o, i, t) {
  return await o.callWS({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: i,
    query: t
  });
}
async function Q(o, i, t, e, s) {
  return (await o.callWS({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: i,
    profile_id: t,
    media_type: e,
    external_id: s
  })).status;
}
async function ut(o, i, t, e) {
  return (await o.callWS({
    type: `cinetrack/v1/${e}`,
    config_entry_id: i,
    profile_id: t
  })).items;
}
async function Gt(o, i, t) {
  return (await ke(o, "media/list", i, t)).items;
}
async function Zt(o, i, t) {
  return (await ke(o, "history/detailed", i, t)).items;
}
async function pt(o, i, t, e) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: i,
    profile_id: t,
    kind: e
  })).items;
}
async function mt(o, i, t, e) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: i,
    profile_id: t,
    media_id: e
  });
}
async function ne(o, i, t, e, s) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: i,
    profile_id: t,
    media_type: e,
    namespace: s.namespace,
    external_id: s.value
  });
}
async function Yt(o, i, t, e, s = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: i,
    media_type: t,
    query: e,
    page: s
  })).metadata;
}
async function le(o, i, t, e) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: i,
    media_type: t,
    external_id: e
  })).metadata;
}
async function ce(o, i, t, e, s = !1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: i,
    media_type: t,
    external_id: e,
    refresh: s
  })).availability;
}
async function yt(o, i, t, e, s) {
  return k(
    o,
    "request/create",
    i,
    t,
    e,
    { media_id: s }
  );
}
async function de(o, i, t, e) {
  return o.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: i,
    profile_id: t,
    request_id: e
  });
}
async function Kt(o, i, t, e, s) {
  return o.callWS({
    type: "cinetrack/v1/requests/remove",
    config_entry_id: i,
    profile_id: t,
    expected_revision: e,
    request_id: s
  });
}
async function ke(o, i, t, e) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: t,
    profile_id: e
  });
}
async function k(o, i, t, e, s, a) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: t,
    profile_id: e,
    expected_revision: s,
    ...a
  });
}
function U(o, i = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${i}${o}`;
}
function K(o) {
  var t;
  const i = (t = o.external_ids) == null ? void 0 : t.find((e) => e.namespace === "tmdb");
  return { ...o, external_id: i == null ? void 0 : i.value };
}
function ie(o) {
  const i = new Date(o), t = i.getTimezoneOffset() * 6e4;
  return new Date(i.getTime() - t).toISOString().slice(0, 16);
}
function W(o, i, t = !1) {
  var y, f, g, x;
  const e = o == null ? void 0 : o.locale, s = (e == null ? void 0 : e.date_format) === "system" || e == null ? void 0 : e.language, a = t ? "UTC" : (e == null ? void 0 : e.time_zone) === "server" ? (y = o == null ? void 0 : o.config) == null ? void 0 : y.time_zone : void 0, r = new Date(t ? `${i}T00:00:00Z` : i), n = new Intl.DateTimeFormat(s, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: a
  });
  let c = n.format(r);
  if ((e == null ? void 0 : e.date_format) === "DMY" || (e == null ? void 0 : e.date_format) === "MDY" || (e == null ? void 0 : e.date_format) === "YMD") {
    const v = n.formatToParts(r), $ = {
      D: (f = v.find((w) => w.type === "day")) == null ? void 0 : f.value,
      M: (g = v.find((w) => w.type === "month")) == null ? void 0 : g.value,
      Y: (x = v.find((w) => w.type === "year")) == null ? void 0 : x.value
    }, _ = e.date_format.split("").map((w) => $[w]);
    let A = 0;
    c = v.map(
      (w) => w.type === "day" || w.type === "month" || w.type === "year" ? _[A++] : w.value
    ).join("");
  }
  if (t) return c;
  const u = (e == null ? void 0 : e.time_format) === "system" || e == null ? void 0 : e.language, p = (e == null ? void 0 : e.time_format) === "12" ? !0 : (e == null ? void 0 : e.time_format) === "24" ? !1 : new Intl.DateTimeFormat(u, { hour: "numeric" }).resolvedOptions().hour12, d = new Intl.DateTimeFormat(u, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: p ? "h12" : "h23",
    timeZone: a
  }).format(r);
  return `${c}, ${d}`;
}
function ee(o, i) {
  if (i)
    try {
      const t = new URL(i);
      if (t.protocol === "https:" && !t.username && !t.password && !t.port && !t.search && !t.hash && (["letterboxd.com", "www.letterboxd.com"].includes(t.hostname) && /^\/film\/[a-zA-Z0-9-]+\/?$/.test(t.pathname) || t.hostname === "boxd.it" && /^\/[a-zA-Z0-9]+$/.test(t.pathname)))
        return t.href;
    } catch {
    }
  return `https://letterboxd.com/search/${encodeURIComponent(o)}/`;
}
class me extends S {
  constructor() {
    super();
    b(this, "touchPointer", !1);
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
    var r, n, c, u;
    if (!this.media) return h;
    const t = U(this.media.poster_path), e = !!(t && !this.posterFailed), s = this.media.media_type === "movie" ? "mdi:movie-open-outline" : "mdi:television", a = (r = this.media.release_date) == null ? void 0 : r.slice(0, 4);
    return this.quickActions ? l`<div class="search-card ${this.preview ? "active" : ""}" @pointerenter=${this.inspect} @focusin=${this.inspect}>
      <div class="poster">
        <div class="fallback-icon"><ha-icon icon=${s}></ha-icon></div>
        ${e ? l`<img src=${t} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : h}
        <button class="open-card" type="button" aria-label="View details for ${this.media.title}"
          @pointerdown=${(p) => {
      this.touchPointer = p.pointerType === "touch" || p.pointerType === "pen";
    }}
          @click=${this.select}></button>
        <div class="overlay ${this.upcoming ? "upcoming" : ""}" aria-hidden="true">
          ${this.upcoming ? l`<p>Releases ${this.media.release_date}</p>` : a ? l`<p>${a}</p>` : h}
          <h3>${this.media.title}</h3>
          ${this.media.overview ? l`<p class="overview">${this.media.overview}</p>` : h}
        </div>
        <div class="quick-controls">
          <button type="button" class="icon-action watchlist ${this.inWatchlist ? "marked" : ""} ${this.animateAction === "watchlist" ? "celebrate" : ""}" aria-label="${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"}: ${this.media.title}" title=${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"} aria-pressed=${this.inWatchlist} ?disabled=${this.busy} @click=${() => this.quickAction("watchlist")}><ha-icon icon=${this.inWatchlist ? "mdi:bookmark" : "mdi:bookmark-plus-outline"}></ha-icon></button>
          ${this.upcoming ? h : l`
            <button type="button" class="icon-action request ${this.requestInfo ? "marked" : ""} ${(n = this.requestInfo) != null && n.uncertain ? "uncertain" : ""} ${this.animateAction === "request" ? "celebrate" : ""}" aria-label="${this.requestInfo ? this.requestInfo.label : "Request on Jellyseerr"}: ${this.media.title}" title=${((c = this.requestInfo) == null ? void 0 : c.label) ?? "Request on Jellyseerr"} ?disabled=${this.busy} @click=${() => this.requestInfo ? this.select() : this.quickAction("request")}><ha-icon icon=${(u = this.requestInfo) != null && u.uncertain ? "mdi:help-circle-outline" : this.requestInfo ? "mdi:check-circle" : "mdi:download-outline"}></ha-icon></button>
            <button type="button" class="log" ?disabled=${this.busy} @click=${() => this.quickAction("log")}><ha-icon icon="mdi:eye-check-outline"></ha-icon>Log viewing</button>
          `}
        </div>
      </div>
    </div>` : l`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster ${this.posterOnly ? "poster-only" : ""} ${this.posterOnly && !e ? "poster-fallback" : ""}">
        <div class="fallback-icon"><ha-icon icon=${s}></ha-icon></div>
        ${e ? l`<img src=${t} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : h}
        ${this.posterOnly && e ? l`<span class="media-type" aria-label=${this.media.media_type === "movie" ? "Movie" : "TV show"} title=${this.media.media_type === "movie" ? "Movie" : "TV show"}><ha-icon icon=${s}></ha-icon></span>` : h}
        ${this.posterOnly && !e ? l`<h3 class="fallback-title">${this.media.title}</h3>` : h}
        ${this.status ? l`<span class="status">${this.status}</span>` : h}
      </div>
      ${this.posterOnly ? h : l`
        <h3>${this.media.title}</h3>
        <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${a ? ` · ${a}` : ""}</p>
        ${!this.compact && this.media.overview ? l`<p class="overview">${this.media.overview}</p>` : h}
      `}
    </button>`;
  }
}
b(me, "properties", {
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
}), b(me, "styles", T`
    :host { display: block; min-width: 0; color: var(--primary-text-color); }
    button { width: 100%; padding: 0; border: 0; text-align: left; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .poster { position: relative; aspect-ratio: 2 / 3; display: grid; place-items: center; overflow: hidden; border-radius: var(--ha-card-border-radius, 12px); background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); border: 1px solid var(--divider-color); }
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
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", me);
const Xt = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class ye extends S {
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
    var n, c, u;
    i.preventDefault();
    const t = i.currentTarget, e = new FormData(t), s = String(e.get("watched_at")), a = String(e.get("season") ?? ""), r = String(e.get("episode") ?? "");
    if (((n = this.media) == null ? void 0 : n.media_type) === "tv" && a === "" != (r === "")) {
      const p = t.querySelectorAll("[name=season], [name=episode]");
      p.forEach((d) => d.setCustomValidity("Enter both season and episode, or leave both blank.")), (c = p[0]) == null || c.reportValidity(), p.forEach((d) => d.setCustomValidity(""));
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
    const t = new FormData(i.currentTarget);
    this.emit({
      action: "progress",
      season: Number(t.get("season")),
      episode: Number(t.get("episode"))
    });
  }
  render() {
    var w, Se, Ae, qe, Ce, Ie, Te, Me, Ee, Re, De, Le, Pe, ze, je, Oe, He, Ue, We, Be, Ne, Ve, Je, Fe, Qe, Ge, Ze, Ye, Ke, Xe, et;
    if (!this.media) return h;
    const i = (w = this.metadata) == null ? void 0 : w.summary, t = (i == null ? void 0 : i.title) ?? this.media.title, e = (i == null ? void 0 : i.overview) ?? this.media.overview, s = U((i == null ? void 0 : i.poster_path) ?? this.media.poster_path), a = U((i == null ? void 0 : i.backdrop_path) ?? this.media.backdrop_path, "w500"), r = (Se = this.local) == null ? void 0 : Se.media.id, n = (i == null ? void 0 : i.release_date) ?? this.media.release_date, c = (i == null ? void 0 : i.reference.external_id.value) ?? this.media.external_id, u = c && /^\d{1,12}$/.test(c) ? `https://www.themoviedb.org/${this.media.media_type}/${c}` : void 0, p = this.media.media_type === "movie" ? !!((Ae = this.local) != null && Ae.viewings.length) : !!((qe = this.local) != null && qe.viewings.some(
      (m) => m.season === null && m.episode === null
    )), d = (Ce = this.local) == null ? void 0 : Ce.progress, y = (Ie = this.availability) == null ? void 0 : Ie.providers.some(
      (m) => m.categories.includes("subscription")
    ), f = (Te = this.availability) == null ? void 0 : Te.providers.some(
      (m) => m.included_in_subscription && m.categories.includes("subscription")
    ), g = this.availability ? pe(this.availability) : !1, x = ((Me = this.availability) == null ? void 0 : Me.providers) ?? [], v = [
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
      ].map(([m, q]) => ({
        title: m,
        providers: x.filter((F) => F.categories.includes(q))
      }))
    ], $ = ((Ee = this.jellyseerr) == null ? void 0 : Ee.local_request_status) ?? ((Re = this.jellyseerr) == null ? void 0 : Re.request_status) ?? null, _ = ["pending", "approved", "available", "unknown"].includes(
      $ ?? ""
    ), A = {
      pending: "Pending approval",
      approved: "Approved, not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed"
    };
    return l`
      <div class="hero">
        ${a ? l`<img class="backdrop" src=${a} alt="" loading="lazy" referrerpolicy="no-referrer">` : h}
        ${s ? l`<img class="poster" src=${s} alt="Poster for ${t}" loading="lazy" referrerpolicy="no-referrer">` : l`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${n ? ` · ${n.slice(0, 4)}` : ""}${p ? " · Watched" : ""}</div>
          <h1>${t}</h1>
          ${(De = this.metadata) != null && De.genres.length ? l`<div class="genres">${this.metadata.genres.map((m) => l`<span class="chip">${m.name}</span>`)}</div>` : h}
          <p>${e || "No overview is available for this title."}</p>
          <div class="actions">
            <button class="action ${(Le = this.local) != null && Le.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var m;
      return this.emit({ action: "collection", kind: "library", present: !((m = this.local) != null && m.in_library) });
    }}>
              ${(Pe = this.local) != null && Pe.in_library ? "Remove from library" : "Add to library"}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var m;
      return this.emit({ action: "collection", kind: "watchlist", present: !((m = this.local) != null && m.in_watchlist) });
    }}>
              ${(ze = this.local) != null && ze.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          <div class="metadata-line">
            ${this.media.media_type === "tv" && d ? l`<span>Currently watching · Season ${d.season}, episode ${d.episode}</span>` : this.media.media_type === "tv" && !p ? l`<span>${(je = this.local) != null && je.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>` : h}
            ${this.media.media_type === "tv" && ((Oe = this.local) != null && Oe.viewings.length) ? l`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : h}
            ${u ? l`<a href=${u} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : h}
            ${this.media.media_type === "movie" ? l`<a href=${ee(t, (Ue = (He = this.local) == null ? void 0 : He.viewings.find((m) => m.diary_url)) == null ? void 0 : Ue.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>` : h}
          </div>
        </div>
      </div>
      <div class="sections">
        ${this.media.media_type === "movie" ? l`<section aria-label="Letterboxd assisted logging">
          <h2>Letterboxd</h2>
          <p class="muted">CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.</p>
          <a href=${ee(t, (Be = (We = this.local) == null ? void 0 : We.viewings.find((m) => m.diary_url)) == null ? void 0 : Be.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a>
        </section>` : h}
        <section class="jellyseerr" aria-label="Jellyseerr request status">
          <h2>Media server requests</h2>
          ${this.jellyseerrState === "loading" ? l`<p role="status">Checking Jellyseerr…</p>` : h}
          ${this.jellyseerrState === "unconfigured" ? l`<p class="muted">Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.</p>` : h}
          ${this.jellyseerrState === "error" ? l`<p class="muted" role="alert">${this.jellyseerrError ?? "Jellyseerr is unavailable. Local CineTrack tracking is unaffected."}</p>` : h}
          ${this.jellyseerrState === "ready" && ((Ne = this.jellyseerr) != null && Ne.configured) ? l`
              <p class="muted">
                Library status: ${this.jellyseerr.library_status === "available" ? "Available" : this.jellyseerr.library_status === "partially_available" ? "Partially available" : this.jellyseerr.library_status === "processing" ? "Being added" : this.jellyseerr.library_status === "pending" ? "Pending in the media server" : this.jellyseerr.library_status === "removed" ? "Previously removed" : "Not in the library"}
              </p>
              ${$ ? l`<p class="muted">Request status: ${A[$] ?? "Unknown"}</p>` : h}
              ${$ === "unknown" ? l`<p class="muted" role="status">CineTrack will reconcile this uncertain request before another submission.</p>` : h}
              ${this.jellyseerr.local_request_id ? l`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
      action: "request-refresh",
      requestId: this.jellyseerr.local_request_id
    })}>Refresh request status</button>` : h}
              ${!this.jellyseerr.already_in_library && !_ ? l`<button class="action primary" ?disabled=${this.busy || !c}
                    @click=${() => this.emit({ action: "request" })}>
                    Request ${this.media.media_type === "movie" ? "movie" : "TV show"}
                  </button>` : h}
            ` : h}
        </section>
        <section class="availability" aria-label="Streaming availability">
          <h2>Where to watch</h2>
          <p class="muted availability-status">Region: ${((Ve = this.availability) == null ? void 0 : Ve.region) ?? "your configured region"}</p>
          ${this.availabilityState === "loading" ? l`<p role="status">Checking provider availability…</p>` : h}
          ${this.availabilityState === "error" ? l`<p class="muted" role="alert">${this.availabilityError ?? "Availability could not be checked. Try again."}</p>` : h}
          ${this.availabilityState === "idle" && !c ? l`<p class="muted">This title has no TMDB reference, so availability has not been checked.</p>` : h}
          ${this.availabilityState === "ready" && g ? l`<p class="muted availability-status" role="status">Last checked ${new Date(this.availability.fetched_at).toLocaleString()}. This availability data may be out of date.</p>` : h}
          ${this.availabilityState === "ready" && ((Je = this.availability) != null && Je.providers.length) ? l`
              ${y && !f ? l`<p class="muted availability-status">${g ? "At the last check, subscription services were listed, but none matched your subscriptions." : "Subscription services are available, but none match your subscriptions."}</p>` : h}
              ${v.filter((m) => m.providers.length).map((m) => l`
                <div class="provider-group">
                  <h3>${m.title}</h3>
                  <ul class="provider-list" aria-label=${m.title}>
                    ${m.providers.map((q) => this.renderProvider(q))}
                  </ul>
                </div>`)}
            ` : this.availabilityState === "ready" ? l`<p class="muted">${g ? "No providers were listed at the last check; refresh to confirm." : `No known availability in ${(Fe = this.availability) == null ? void 0 : Fe.region}.`}</p>` : h}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !c}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${this.availabilityState === "ready" ? "Refresh availability" : "Check availability"}
          </button>
          <p class="muted small">Streaming availability data provided by <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. Regional listings can be incomplete or change over time.</p>
        </section>
        <section>
          <h2>Your tracking</h2>
          ${r ? h : l`<p class="muted">Add this title to your CineTrack library to start tracking it.</p>`}
          ${r ? l`
            <p class="muted">${(Qe = this.local) != null && Qe.in_library ? "In your library" : "Not in your library"} · ${(Ge = this.local) != null && Ge.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${(Ze = this.local) != null && Ze.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (m, q) => q + 1).map((m) => {
      var q, F;
      return l`<option value=${m} ?selected=${m === (((F = (q = this.local) == null ? void 0 : q.rating) == null ? void 0 : F.value) ?? 10)}>${m / 2} / 5</option>`;
    })}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${(Ye = this.local) != null && Ye.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${(Ke = this.local) != null && Ke.rating ? l`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : h}
          ` : h}
        </section>
        ${this.media.media_type === "tv" && r ? l`
          <section>
            <h2>TV progress</h2>
            <p class="muted">${d ? `Currently watching · Season ${d.season}, episode ${d.episode}` : "Unstarted · progress is tracked separately from watched episodes."}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>Season<input name="season" type="number" min="0" max="10000" required .value=${String((d == null ? void 0 : d.season) ?? 0)}></label>
                <label>Episode<input name="episode" type="number" min="1" max="10000" required .value=${String((d == null ? void 0 : d.episode) ?? 1)}></label>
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
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${ie((/* @__PURE__ */ new Date()).toISOString())}></label>
                ${this.media.media_type === "tv" ? l`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : h}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${(Xe = this.local) != null && Xe.viewings.length ? l`<div class="history">${this.local.viewings.map((m) => l`<div class="viewing"><span class="small">${m.diary_date ? `Letterboxd diary date ${m.diary_date}${m.updated_at !== m.created_at ? ` · Updated viewing: ${new Date(m.watched_at).toLocaleString()}` : ""}` : new Date(m.watched_at).toLocaleString()}${m.diary_rating != null ? ` · Diary rating ${m.diary_rating / 2} / 5` : ""}${m.season !== null ? ` · S${m.season} E${m.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: m.id })}>Remove</button></div>`)}</div>` : l`<p class="muted">No viewings recorded.</p>`}
          </section>` : h}
      </div>
      ${this.metadata ? l`<section class="credits" aria-label="Cast and crew">
        <h2>Cast</h2>
        ${this.metadata.cast.length ? l`<ul class="credit-list">${this.metadata.cast.slice(0, 8).map((m) => l`<li><strong>${m.name}</strong>${m.role ? l`<span>${m.role}</span>` : h}</li>`)}</ul>` : l`<p class="muted">No cast information available.</p>`}
        ${this.metadata.crew.length ? l`<h2 class="crew-heading">Crew</h2><ul class="credit-list">${this.metadata.crew.slice(0, 4).map((m) => l`<li><strong>${m.name}</strong>${m.role ? l`<span>${m.role}</span>` : h}</li>`)}</ul>` : h}
      </section>` : h}
      ${(et = this.metadata) != null && et.recommendations.length ? l`<section class="recommended"><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((m) => l`<cinetrack-media-tile .media=${_t(m)} compact></cinetrack-media-tile>`)}</div></section>` : h}
      ${this.metadata ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Xt} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : h}
    `;
  }
  renderProvider(i) {
    const t = U(i.logo_path, "w92");
    return l`<li title=${i.name}>
      ${t ? l`<img class="provider-logo" src=${t} alt=${i.name} loading="lazy" referrerpolicy="no-referrer" @load=${(e) => {
      const s = e.currentTarget;
      s.hidden = !1;
      const a = s.nextElementSibling;
      a instanceof HTMLElement && (a.hidden = !0);
    }} @error=${(e) => {
      const s = e.currentTarget;
      s.hidden = !0;
      const a = s.nextElementSibling;
      a instanceof HTMLElement && (a.hidden = !1);
    }}>` : h}
      <span class="provider-fallback" ?hidden=${!!t}>${i.name}</span>
    </li>`;
  }
}
b(ye, "properties", {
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
}), b(ye, "styles", T`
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
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", ye);
class ve extends S {
  constructor() {
    super(), this.mediaType = "movie", this.failed = !1;
  }
  willUpdate(i) {
    i.has("posterPath") && (this.failed = !1);
  }
  render() {
    const i = U(this.posterPath);
    return l`<div class="poster" aria-hidden="true">
      <ha-icon icon=${this.mediaType === "movie" ? "mdi:movie-open-outline" : "mdi:television"}></ha-icon>
      ${i && !this.failed ? l`<img src=${i} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.failed = !0;
    }}>` : h}
    </div>`;
  }
}
b(ve, "properties", {
  mediaType: { attribute: !1 },
  posterPath: { attribute: !1 },
  failed: { state: !0 }
}), b(ve, "styles", T`
    :host { display: block; width: 60px; height: 90px; flex: none; }
    .poster { position: relative; display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; border: 1px solid var(--divider-color); border-radius: 6px; background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); box-sizing: border-box; }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 28px; }
  `);
customElements.get("cinetrack-row-poster") || customElements.define("cinetrack-row-poster", ve);
class ge extends S {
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
        <button class="title" @click=${() => this.emit("open-media", { media: K(t) })}>${t.title}</button>
        <div class="meta">${t.media_type === "movie" ? "Movie" : "TV show"} · ${this.lastLogged ? "Last logged" : "Logged"}: ${i.diary_date ? `Letterboxd diary date ${W(this.hass, i.diary_date, !0)}${i.updated_at !== i.created_at ? ` · Updated viewing: ${W(this.hass, i.watched_at)}` : ""}` : W(this.hass, i.watched_at)}${i.season !== null ? ` · Season ${i.season}, episode ${i.episode}` : ""}${e ? ` · Personal rating ${e.value / 2} / 5` : ""}${i.diary_rating != null ? ` · Diary rating ${i.diary_rating / 2} / 5` : ""}</div>
        ${t.media_type === "movie" ? l`<a href=${ee(t.title, i.diary_url)} target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>Open Letterboxd to log manually</a>` : h}
      </div>
      <div class="actions">
        <button class="action" type="button" aria-label="Edit viewing of ${t.title}" title="Edit viewing" ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
        <button class="action" type="button" aria-label="Remove viewing of ${t.title}" title="Remove viewing" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: i.id })}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
      </div>
      ${this.editing ? l`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${ie(i.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>Cancel</button>
      </form>` : h}
    </article>`;
  }
}
b(ge, "properties", {
  item: { attribute: !1 },
  hass: { attribute: !1 },
  posterPath: { attribute: !1 },
  lastLogged: { type: Boolean },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), b(ge, "styles", T`
    :host { display: block; }
    article { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 12px; align-items: center; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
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
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", ge);
class be extends S {
  constructor() {
    super();
    b(this, "csv", "");
    this.busy = !1, this.message = "";
  }
  async selectFile(t) {
    var a;
    this.preview = void 0, this.csv = "", this.message = "";
    const e = t.target, s = (a = e.files) == null ? void 0 : a[0];
    if (e.value = "", !(!s || !this.hass || !this.entryId || !this.profileId)) {
      if (s.size > 1e6) {
        this.message = "The file must be at most 1 MB.";
        return;
      }
      this.busy = !0;
      try {
        const r = new TextDecoder("utf-8", { fatal: !0 }).decode(await s.arrayBuffer()), n = await this.hass.callWS({
          type: "cinetrack/v1/letterboxd/preview",
          config_entry_id: this.entryId,
          profile_id: this.profileId,
          csv: r
        });
        this.csv = r, this.preview = n;
      } catch {
        this.message = "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async importRows(t) {
    if (t.preventDefault(), !this.preview || !this.hass || !this.entryId || !this.profileId || this.busy) return;
    const e = t.currentTarget, s = Array.from(e.querySelectorAll("select")).filter((a) => a.value !== "skip").map((a) => ({ index: Number(a.name), media_id: a.value }));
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
    return l`<section>
      <h2>Import Letterboxd diary</h2>
      <p>Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.</p>
      <label>Diary CSV<input type="file" accept=".csv,text/csv" ?disabled=${this.busy} @change=${this.selectFile}></label>
      ${this.message ? l`<p role="status">${this.message}</p>` : h}
      ${this.preview ? l`<form @submit=${this.importRows}>
        <p>Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.</p>
        ${this.preview.rows.map((t) => {
      const e = new Map(t.candidates.map((s) => [s.id, s]));
      return l`<div class="row">
            <strong>${t.title}${t.year ? ` (${t.year})` : ""}</strong>
            <p>${t.watched_date}${t.rating !== null ? ` · Diary rating ${t.rating / 2} / 5` : ""}</p>
            <label>Import as<select name=${String(t.index)} ?disabled=${this.busy}>
              <option value="skip">Skip</option>
              <option value="new" ?disabled=${t.candidates.length > 0}>Create a new movie${t.candidates.length ? " · review the possible matches" : ""}</option>
              ${this.preview.media.map((s) => {
        var a, r;
        return l`<option value=${s.id} ?disabled=${((a = e.get(s.id)) == null ? void 0 : a.duplicate) ?? !1}>${s.title}${e.has(s.id) ? " · possible match" : ""}${(r = e.get(s.id)) != null && r.duplicate ? " · already viewed on this date" : ""}</option>`;
      })}
            </select></label>
          </div>`;
    })}
        <button type="submit" ?disabled=${this.busy}>Confirm selected imports</button>
      </form>` : h}
    </section>`;
  }
}
b(be, "properties", {
  hass: { attribute: !1 },
  entryId: { attribute: !1 },
  profileId: { attribute: !1 },
  preview: { state: !0 },
  busy: { state: !0 },
  message: { state: !0 }
}), b(be, "styles", T`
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
customElements.get("cinetrack-letterboxd-import") || customElements.define("cinetrack-letterboxd-import", be);
class fe extends S {
  constructor() {
    super();
    b(this, "now", ie((/* @__PURE__ */ new Date()).toISOString()));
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
    const e = t.currentTarget, s = new FormData(e), a = String(s.get("watched_at") ?? ""), r = String(s.get("season") ?? ""), n = String(s.get("episode") ?? "");
    if (r === "" != (n === "")) {
      const d = e.querySelector(r === "" ? '[name="season"]' : '[name="episode"]');
      d.setCustomValidity("Enter both season and episode, or leave both blank."), d.reportValidity(), d.setCustomValidity("");
      return;
    }
    const c = new Date(a);
    if (!a || !Number.isFinite(c.getTime())) {
      (p = e.querySelector('[name="watched_at"]')) == null || p.reportValidity();
      return;
    }
    const u = String(s.get("rating") ?? "");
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
          <div class="actions"><a class="link primary" href=${ee(this.media.title)} target="_blank" rel="noopener noreferrer">Open Letterboxd ↗</a><button type="button" @click=${this.close}>Done</button></div>
        ` : l`<button type="button" @click=${this.close}>Done</button>`}
      `}
    </dialog>`;
  }
}
b(fe, "properties", {
  media: { attribute: !1 },
  busy: { type: Boolean },
  result: { type: String },
  message: { type: String }
}), b(fe, "styles", T`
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
customElements.get("cinetrack-quick-log") || customElements.define("cinetrack-quick-log", fe);
const he = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" }
], ei = {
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
}, G = "This product uses the TMDB API but is not endorsed or certified by TMDB.", Z = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20489.04%2035.4'%20role='img'%20aria-labelledby='title'%3e%3ctitle%20id='title'%3eThe%20Movie%20Database%3c/title%3e%3cdefs%3e%3clinearGradient%20id='tmdb-gradient'%20y1='17.7'%20x2='489.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20fill='url(%23tmdb-gradient)'%20d='M293.5%200h8.9l8.75%2023.2h.1L320.15%200h8.35L313.9%2035.4h-6.25zm46.6%200h7.8v35.4h-7.8zm22.2%200h24.05v7.2H370.1v6.6h15.35V21H370.1v7.2h17.15v7.2H362.3zm55%200H429a33.54%2033.54%200%200%201%208.07%201A18.55%2018.55%200%200%201%20443.75%204a15.1%2015.1%200%200%201%204.52%205.53A18.5%2018.5%200%200%201%20450%2017.8a16.91%2016.91%200%200%201-1.63%207.58%2016.37%2016.37%200%200%201-4.37%205.5%2019.52%2019.52%200%200%201-6.35%203.37A24.59%2024.59%200%200%201%20430%2035.4h-12.71zm7.81%2028.2h4a21.57%2021.57%200%200%200%205-.55%2010.87%2010.87%200%200%200%204-1.83%208.69%208.69%200%200%200%202.67-3.34%2011.92%2011.92%200%200%200%201-5.08%209.87%209.87%200%200%200-1-4.52%209%209%200%200%200-2.62-3.18%2011.68%2011.68%200%200%200-3.88-1.88%2017.43%2017.43%200%200%200-4.67-.62h-4.6zM461.24%200h13.2a34.42%2034.42%200%200%201%204.63.32%2012.9%2012.9%200%200%201%204.17%201.3%207.88%207.88%200%200%201%203%202.73A8.34%208.34%200%200%201%20487.39%209a7.42%207.42%200%200%201-1.67%205%209.28%209.28%200%200%201-4.43%202.82v.1a10%2010%200%200%201%203.18%201%208.38%208.38%200%200%201%202.45%201.85%207.79%207.79%200%200%201%201.57%202.62%209.16%209.16%200%200%201%20.55%203.2%208.52%208.52%200%200%201-1.2%204.68%209.42%209.42%200%200%201-3.1%203%2013.38%2013.38%200%200%201-4.27%201.65%2023.11%2023.11%200%200%201-4.73.5h-14.5ZM469%2014.15h5.65a8.16%208.16%200%200%200%201.78-.2A4.78%204.78%200%200%200%20478%2013.3a3.34%203.34%200%200%200%201.13-1.2%203.63%203.63%200%200%200%20.42-1.8%203.22%203.22%200%200%200-.47-1.82%203.33%203.33%200%200%200-1.23-1.13%205.77%205.77%200%200%200-1.7-.58%2010.79%2010.79%200%200%200-1.85-.17H469zm0%2014.65h7a8.91%208.91%200%200%200%201.83-.2%204.78%204.78%200%200%200%201.67-.7%204%204%200%200%200%201.23-1.3%203.71%203.71%200%200%200%20.47-2%203.13%203.13%200%200%200-.62-2A4%204%200%200%200%20479%2021.45%207.83%207.83%200%200%200%20477%2020.9a15.12%2015.12%200%200%200-2.05-.15H469zM204.06%2035.33H271a17.66%2017.66%200%200%200%2017.66-17.66%2017.67%2017.67%200%200%200-17.66-17.67h-66.94a17.67%2017.67%200%200%200-17.66%2017.67%2017.66%2017.66%200%200%200%2017.66%2017.66ZM10.1%206.9H0V0h28v6.9H17.9v28.5h-7.8ZM39%200h7.8v13.2H61.9V0h7.8v35.4h-7.8V20.1H46.75v15.3H39ZM80.2%200h24v7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25zm55%200H147l8.15%2023.1h.1L163.45%200h11.75v35.4h-7.8V8.25h-.1L158%2035.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/svg%3e", import.meta.url).href;
class we extends S {
  constructor() {
    super();
    b(this, "requestId", 0);
    b(this, "collectionArtworkRequestId", 0);
    b(this, "searchRequestId", 0);
    b(this, "searchTimer");
    b(this, "animationTimer");
    b(this, "requestCheckGeneration", 0);
    b(this, "jellyseerrUnconfigured", !1);
    b(this, "detailRequestId", 0);
    b(this, "availabilityRequestId", 0);
    b(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    b(this, "connection");
    b(this, "connected");
    b(this, "entryId");
    b(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.collectionArtwork = {}, this.collectionRefreshBusy = !1, this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle", this.requests = [], this.jellyseerrQuery = "", this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle", this.jellyseerrSearchError = "", this.selectedJellyseerrState = "idle", this.quickLogResult = "form", this.quickLogMessage = "", this.requestChecks = {};
  }
  updated() {
    var a, r, n, c;
    const t = (a = this.hass) == null ? void 0 : a.connection, e = (r = this.hass) == null ? void 0 : r.connected, s = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
    (t !== this.connection || e !== this.connected || s !== this.entryId) && (this.cancelPendingSearch(), this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, this.connection = t, this.connected = e, this.entryId = s, this.loadWorkspace().then(() => {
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
  async loadWorkspace(t = !1) {
    var r, n, c, u;
    const e = ++this.requestId, s = this.hass, a = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (t || (this.overview = void 0, this.profileId = void 0), !s || !a) {
      this.state = s && !a ? "error" : "loading";
      return;
    }
    if (!s.connected) {
      this.state = "offline";
      return;
    }
    t || (this.state = "loading");
    try {
      const p = await Jt(s, a), d = p.profile.id, [y, f, g, x, v, $] = await Promise.all([
        ut(s, a, d, "library"),
        ut(s, a, d, "watchlist"),
        Zt(s, a, d),
        pt(s, a, d, "library"),
        pt(s, a, d, "watchlist"),
        Ft(s, a, d)
      ]);
      if (e !== this.requestId || !this.isConnected) return;
      this.overview = p, this.profileId = d, this.library = y, this.watchlist = f, this.history = g, this.recentLibrary = x, this.recentWatchlist = v, this.requests = $, this.state = "ready", this.section === "overview" ? (this.loadCollectionArtwork(s, a, this.overviewMedia()), this.loadSuggestions(s, a, g)) : this.section === "library" || this.section === "watchlist" ? this.loadCollectionArtwork(
        s,
        a,
        this.section === "library" ? y : f
      ) : (this.section === "history" || this.section === "requests") && this.loadCollectionArtwork(
        s,
        a,
        this.section === "history" ? g.map((_) => _.media) : $.map((_) => _.media)
      ), this.section === "availability" && this.loadAvailabilityItems(s, a, d);
    } catch {
      if (e !== this.requestId || !this.isConnected) return;
      t && ((c = this.hass) != null && c.connected) ? this.notice = `${this.notice ? `${this.notice} ` : ""}Could not refresh CineTrack data. Try refreshing again.` : this.state = (u = this.hass) != null && u.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(t, e, s) {
    var n;
    const a = (n = s == null ? void 0 : s[0]) == null ? void 0 : n.media, r = a == null ? void 0 : a.external_ids.find((c) => c.namespace === "tmdb");
    if (!a || !r) {
      this.suggestions = [];
      return;
    }
    try {
      const c = await le(t, e, a.media_type, r.value);
      this.section === "overview" && this.isConnected && (this.suggestions = c.recommendations);
    } catch {
      this.suggestions = [];
    }
  }
  navigate(t) {
    var e, s, a, r, n, c, u, p;
    if (!(t === this.section && !this.selected)) {
      if (this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0, this.notice = "", this.previewKey = void 0, this.section = t, this.state === "ready" && (t === "library" || t === "watchlist")) {
        const d = this.hass, y = (s = (e = this.panel) == null ? void 0 : e.config) == null ? void 0 : s.config_entry_id;
        d && y && this.loadCollectionArtwork(
          d,
          y,
          t === "library" ? this.library : this.watchlist
        );
      }
      if (this.state === "ready" && t === "overview") {
        const d = this.hass, y = (r = (a = this.panel) == null ? void 0 : a.config) == null ? void 0 : r.config_entry_id;
        d && y && (this.loadCollectionArtwork(d, y, this.overviewMedia()), this.loadSuggestions(d, y, this.history));
      }
      if (this.state === "ready" && (t === "history" || t === "requests")) {
        const d = this.hass, y = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
        d && y && this.loadCollectionArtwork(
          d,
          y,
          t === "history" ? this.history.map((f) => f.media) : this.requests.map((f) => f.media)
        );
      }
      if (this.state === "ready" && t === "availability") {
        const d = this.hass, y = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id;
        d && y && this.profileId && this.loadAvailabilityItems(d, y, this.profileId);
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
    var s, a;
    if (this.collectionRefreshBusy) return;
    const t = this.hass, e = (a = (s = this.panel) == null ? void 0 : s.config) == null ? void 0 : a.config_entry_id;
    if (!(!t || !e)) {
      this.collectionRefreshBusy = !0, this.collectionArtworkRequestId++, this.collectionArtwork = {};
      try {
        await this.loadWorkspace(!0);
      } finally {
        this.collectionRefreshBusy = !1;
      }
    }
  }
  async loadCollectionArtwork(t, e, s) {
    const a = ++this.collectionArtworkRequestId, r = [...new Map(s.map((n) => [n.id, n])).values()].filter(
      (n) => !Object.prototype.hasOwnProperty.call(this.collectionArtwork, n.id) && n.external_ids.some((c) => c.namespace === "tmdb")
    );
    for (let n = 0; n < r.length; n += 6) {
      const c = await Promise.all(
        r.slice(n, n + 6).map(async (u) => {
          var d;
          const p = (d = u.external_ids.find((y) => y.namespace === "tmdb")) == null ? void 0 : d.value;
          if (!p) return [u.id, null];
          try {
            const y = await le(t, e, u.media_type, p);
            return [u.id, y.summary.poster_path];
          } catch {
            return [u.id, null];
          }
        })
      );
      if (a !== this.collectionArtworkRequestId || !this.isConnected) return;
      this.collectionArtwork = {
        ...this.collectionArtwork,
        ...Object.fromEntries(c)
      };
    }
  }
  collectionMediaCard(t) {
    const e = this.collectionArtwork[t.id];
    return {
      ...K(t),
      ...e ? { poster_path: e } : {}
    };
  }
  openSidebar() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  async openMedia(t) {
    var c, u, p;
    this.previewKey = void 0, this.selected = t, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.selectedJellyseerr = void 0, this.selectedJellyseerrError = void 0, this.selectedJellyseerrState = "idle", this.notice = "", this.detailState = "loading";
    const e = ++this.detailRequestId, s = this.hass, a = (u = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : u.config_entry_id, r = this.profileId;
    if (!s || !a || !r || !s.connected) {
      this.detailState = "error";
      return;
    }
    const n = ((p = t.external_ids) == null ? void 0 : p.find((d) => d.namespace === "tmdb")) ?? (t.external_id ? { namespace: "tmdb", value: t.external_id } : void 0);
    try {
      let d = t.id;
      if (!d && n) {
        const w = await ne(s, a, r, t.media_type, n);
        w.media && (d = w.media.id);
      }
      const y = d ? mt(s, a, r, d) : Promise.resolve(void 0), f = n ? le(s, a, t.media_type, n.value).catch(() => {
      }) : Promise.resolve(void 0), g = n ? ce(s, a, t.media_type, n.value).then((w) => ({ availability: w })).catch(() => ({ error: "Availability could not be checked. Try refreshing." })) : Promise.resolve({}), x = n ? Q(
        s,
        a,
        r,
        t.media_type,
        n.value
      ).then((w) => ({ status: w })).catch(() => ({ error: "Jellyseerr is unavailable. Local CineTrack tracking is unaffected." })) : Promise.resolve({}), [v, $, _, A] = await Promise.all([
        y,
        f,
        g,
        x
      ]);
      if (e !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = v, this.metadataDetails = $, _.availability ? (this.selectedAvailability = _.availability, this.selectedAvailabilityState = "ready") : _.error && (this.selectedAvailabilityError = _.error, this.selectedAvailabilityState = "error"), A.status ? (this.selectedJellyseerr = A.status, this.selectedJellyseerrState = A.status.configured ? "ready" : "unconfigured") : A.error && (this.selectedJellyseerrError = A.error, this.selectedJellyseerrState = "error"), this.detailState = "ready", n && !$ && (this.notice = "TMDB details are unavailable. Your local tracking data is still available.");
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
    const s = this.searchRequestId, a = this.discoverQuery.trim(), r = this.hass, n = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id;
    if (!a || !r || !n || !r.connected) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.previewKey = void 0, this.searchError = "", this.searchPage = e;
    const c = this.discoverType;
    try {
      const d = await Yt(r, n, c, a, e);
      if (s !== this.searchRequestId || !this.isConnected) return;
      this.searchResults = d, this.searchState = "ready";
    } catch {
      if (s !== this.searchRequestId || !this.isConnected) return;
      this.searchError = "TMDB search failed. Check your connection and try again.", this.searchState = "error";
    }
  }
  async searchJellyseerrCatalog(t) {
    var r, n;
    t == null || t.preventDefault();
    const e = this.jellyseerrQuery.trim(), s = this.hass, a = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!e || !s || !a) {
      this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle";
      return;
    }
    this.jellyseerrSearchState = "loading", this.jellyseerrSearchError = "";
    try {
      const c = await Qt(s, a, e);
      this.jellyseerrSearchResults = c.items, this.jellyseerrSearchState = c.configured ? "ready" : "unconfigured";
    } catch {
      this.jellyseerrSearchError = "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.", this.jellyseerrSearchState = "error";
    }
  }
  async refreshRequestStatus(t) {
    var a, r;
    const e = this.hass, s = (r = (a = this.panel) == null ? void 0 : a.config) == null ? void 0 : r.config_entry_id;
    if (!(!e || !s || !this.profileId || this.busy)) {
      this.busy = !0;
      try {
        const n = await de(e, s, this.profileId, t);
        this.notice = n.removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.", this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
      } catch {
        this.notice = "Could not confirm the request status. Check Jellyseerr before retrying.";
      } finally {
        this.busy = !1;
      }
    }
  }
  async deleteRequest(t) {
    var r, n;
    const e = this.hass, s = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id, a = this.profileId;
    if (!(!e || !s || !a || !this.overview || this.busy) && window.confirm(`Cancel the request for ${t.media.title} in Jellyseerr and remove its CineTrack record? This may affect other users.`)) {
      this.busy = !0;
      try {
        await Kt(e, s, a, this.overview.revision, t.request.id), this.notice = "The request was removed from Jellyseerr and CineTrack.", this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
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
    const s = /* @__PURE__ */ new Date(`${e}T00:00:00Z`);
    return !Number.isFinite(s.getTime()) || s.toISOString().slice(0, 10) !== e ? !1 : e > ie((/* @__PURE__ */ new Date()).toISOString()).slice(0, 10);
  }
  matchesMedia(t, e) {
    return t.media_type === e.media_type && (t.id === e.id || !!(e.external_id && t.external_ids.some(
      (s) => s.namespace === "tmdb" && s.value === e.external_id
    )));
  }
  requestInfo(t) {
    const e = this.requestChecks[this.mediaKey(t)], s = this.requests.find((n) => n.request.provider === "jellyseerr" && this.matchesMedia(n.media, t));
    let a, r = !1;
    if (e && typeof e != "string" && e.configured ? e.local_request_status === "unknown" ? (a = "unknown", r = !0) : e.library_status === "available" ? a = "available" : e.library_status === "partially_available" ? a = "partially available" : e.request_status && e.request_status !== "declined" ? a = e.request_status : e.library_status === "processing" || e.library_status === "pending" ? a = e.library_status === "processing" ? "being added" : "pending in media server" : (a = e.local_request_status, r = !!a) : (a = s == null ? void 0 : s.request.status, r = !!a), a && !["declined", "failed"].includes(a))
      return { label: `${r ? "Last CineTrack request" : "Jellyseerr"}: ${a}`, uncertain: a === "unknown" };
    if (e === "error") return { label: "Jellyseerr status unavailable", uncertain: !0 };
  }
  async inspectMedia(t) {
    var u, p;
    const { media: e } = t.detail, s = this.mediaKey(e), a = this.hass, r = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id, n = this.profileId;
    if (this.isUpcoming(e) || !e.external_id || !(a != null && a.connected) || !r || !n || this.jellyseerrUnconfigured || this.requestChecks[s]) return;
    const c = this.requestCheckGeneration;
    this.requestChecks = { ...this.requestChecks, [s]: "loading" };
    try {
      let d = await Q(a, r, n, e.media_type, e.external_id);
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      if (d.configured && d.local_request_id && !d.request_status) {
        const y = await de(a, r, n, d.local_request_id);
        if (c !== this.requestCheckGeneration || !this.isConnected) return;
        y.changed && (await this.loadWorkspace(!0), d = await Q(a, r, n, e.media_type, e.external_id));
      }
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [s]: d }, d.configured || (this.jellyseerrUnconfigured = !0);
    } catch {
      if (c !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [s]: "error" }, this.notice = "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.";
    }
  }
  celebrateQuickAction(t, e) {
    this.animationTimer && clearTimeout(this.animationTimer), this.animatedQuickAction = { key: this.mediaKey(t), action: e }, this.animationTimer = setTimeout(() => {
      this.animatedQuickAction = void 0;
    }, 700);
  }
  async handleQuickAction(t) {
    var d, y, f;
    const { media: e, action: s } = t.detail;
    if (this.busy || s !== "watchlist" && this.isUpcoming(e)) return;
    if (s === "log") {
      this.quickLogMedia = e, this.quickLogResult = "form", this.quickLogMessage = "";
      return;
    }
    const a = this.hass, r = (y = (d = this.panel) == null ? void 0 : d.config) == null ? void 0 : y.config_entry_id, n = this.profileId;
    if (!a || !r || !n || !a.connected) {
      this.notice = "Home Assistant is disconnected. Reconnect and try again.";
      return;
    }
    this.busy = !0, this.notice = "";
    let c = !1, u = !1;
    const p = s === "watchlist" ? this.watchlist.find((g) => this.matchesMedia(g, e)) : void 0;
    try {
      if (s === "request") {
        if (!e.external_id) throw new Error("Missing TMDB reference");
        if (!(await Q(a, r, n, e.media_type, e.external_id)).configured) {
          this.notice = "Jellyseerr is not configured. Configure it in CineTrack options to request titles.";
          return;
        }
      }
      let g;
      if (p) {
        if (!e.external_id) throw new Error("Missing TMDB reference");
        const x = await ne(a, r, n, e.media_type, {
          namespace: "tmdb",
          value: e.external_id
        });
        if (!x.media || x.media.id !== p.id) throw new Error("Watchlist changed");
        g = { mediaId: x.media.id, revision: x.revision };
      } else
        g = await this.resolveLocalMedia(a, r, n, e);
      if (s === "watchlist")
        await k(a, p ? "collection/remove" : "watchlist/add", r, n, g.revision, {
          media_id: g.mediaId,
          ...p ? { kind: "watchlist" } : {}
        }), this.notice = p ? `${e.title} was removed from your watchlist.` : `${e.title} is on your watchlist.`, u = !0;
      else {
        c = !0;
        const v = ((f = (await yt(a, r, n, g.revision, g.mediaId)).value) == null ? void 0 : f.status) ?? "unknown";
        this.notice = v === "unknown" ? "The request outcome is unknown. Check Requests and refresh its status before trying again." : `Jellyseerr request status for ${e.title}: ${v}.`, u = ["pending", "approved", "available"].includes(v);
      }
      this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0), u && this.celebrateQuickAction(e, s);
    } catch {
      this.notice = s === "request" ? c ? "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying." : "Jellyseerr could not be reached or the title could not be prepared. No request was submitted." : "Could not update your watchlist. Refresh and try again.";
    } finally {
      this.busy = !1;
    }
  }
  async saveQuickLog(t) {
    var p, d;
    const e = this.quickLogMedia, s = this.hass, a = (d = (p = this.panel) == null ? void 0 : p.config) == null ? void 0 : d.config_entry_id, r = this.profileId;
    if (!e || !s || !a || !r || this.busy) return;
    const n = t.detail;
    this.busy = !0, this.quickLogMessage = "";
    let c = !1, u = !1;
    try {
      const y = await this.resolveLocalMedia(s, a, r, e), f = await mt(s, a, r, y.mediaId);
      c = !0;
      const g = await k(s, "viewing/record", a, r, f.revision, {
        media_id: y.mediaId,
        watched_at: n.watchedAt,
        ...n.season !== void 0 ? { season: n.season, episode: n.episode } : {}
      });
      u = !0, this.quickLogResult = "saved", this.quickLogMessage = "Viewing saved in CineTrack.", n.rating !== void 0 && (await k(s, f.rating ? "rating/update" : "rating/set", a, r, g.revision, {
        media_id: y.mediaId,
        value: n.rating
      }), this.quickLogMessage = "Viewing and personal rating saved in CineTrack."), await this.loadWorkspace();
    } catch {
      u ? (this.quickLogMessage = "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again.", await this.loadWorkspace()) : c ? (this.quickLogResult = "uncertain", this.quickLogMessage = "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.") : this.quickLogMessage = "Could not prepare this title for logging. Check the connection and try again.";
    } finally {
      this.busy = !1;
    }
  }
  async handleTrackingAction(t) {
    var n, c, u, p, d, y, f, g, x;
    const e = t.detail;
    if (!e || !this.selected || this.busy) return;
    if (e.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (e.action === "request-refresh") {
      const v = e.requestId, $ = this.hass, _ = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
      if (typeof v != "string" || !$ || !_ || !this.profileId) return;
      this.busy = !0;
      try {
        const w = (await de($, _, this.profileId, v)).removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.";
        await this.loadWorkspace(), this.selected && await this.openMedia(this.selected), this.notice = w;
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
    const s = this.hass, a = (p = (u = this.panel) == null ? void 0 : u.config) == null ? void 0 : p.config_entry_id, r = this.profileId;
    if (!(!s || !a || !r || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (e.action === "collection") {
          const v = e.kind, $ = await this.ensureLocalMedia(s, a, r);
          e.present === !0 ? await k(
            s,
            `${v}/add`,
            a,
            r,
            $.revision,
            { media_id: $.mediaId }
          ) : await k(
            s,
            "collection/remove",
            a,
            r,
            this.overview.revision,
            { media_id: $.mediaId, kind: v }
          );
        } else if (e.action === "request") {
          const v = await this.ensureLocalMedia(s, a, r), _ = ((d = (await yt(
            s,
            a,
            r,
            v.revision,
            v.mediaId
          )).value) == null ? void 0 : d.status) ?? "unknown";
          this.notice = _ === "unknown" ? "The request outcome is unknown. Refresh its status before trying again." : `Jellyseerr request status: ${_}.`;
        } else if (e.action === "rating") {
          const v = this.localDetails;
          if (!v) throw new Error("Missing local media");
          const $ = v.media.id;
          if (e.value === 0)
            await k(
              s,
              "rating/remove",
              a,
              r,
              this.overview.revision,
              { media_id: $ }
            );
          else {
            const _ = v.rating ? "rating/update" : "rating/set";
            await k(
              s,
              _,
              a,
              r,
              this.overview.revision,
              { media_id: $, value: e.value }
            );
          }
        } else if (e.action === "record-viewing") {
          const v = await this.ensureLocalMedia(s, a, r);
          await k(
            s,
            "viewing/record",
            a,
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
          await k(
            s,
            "progress/set",
            a,
            r,
            this.overview.revision,
            { media_id: v, season: e.season, episode: e.episode }
          );
        } else if (e.action === "edit-viewing") {
          if (!((f = this.localDetails) == null ? void 0 : f.media.id)) throw new Error("Missing local media");
          await k(
            s,
            "viewing/update",
            a,
            r,
            this.overview.revision,
            { viewing_id: e.viewingId, watched_at: e.watchedAt }
          );
        } else if (e.action === "remove-viewing") {
          if (!((g = this.localDetails) == null ? void 0 : g.media.id)) throw new Error("Missing local media");
          await k(
            s,
            "viewing/remove",
            a,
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
  async ensureLocalMedia(t, e, s) {
    if (this.localDetails)
      return { mediaId: this.localDetails.media.id, revision: this.overview.revision };
    if (!this.selected) throw new Error("Missing selected title");
    return this.resolveLocalMedia(t, e, s, this.selected);
  }
  async resolveLocalMedia(t, e, s, a) {
    var u;
    const r = ((u = a.external_ids) == null ? void 0 : u.find((p) => p.namespace === "tmdb")) ?? (a.external_id ? { namespace: "tmdb", value: a.external_id } : void 0);
    if (!r) throw new Error("A provider reference is required for this title");
    const n = await ne(
      t,
      e,
      s,
      a.media_type,
      r
    );
    if (n.media) return { mediaId: n.media.id, revision: n.revision };
    const c = await k(
      t,
      "media/create",
      e,
      s,
      n.revision,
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
    var r, n, c;
    if (!this.selected) return;
    const t = ((r = this.selected.external_ids) == null ? void 0 : r.find((u) => u.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), e = this.hass, s = (c = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : c.config_entry_id;
    if (!t || !e || !s || !e.connected) return;
    const a = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const u = await ce(
        e,
        s,
        this.selected.media_type,
        t.value,
        !0
      );
      if (a !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = u, this.selectedAvailabilityState = "ready";
    } catch {
      if (a !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = "Availability could not be refreshed. Try again later.", this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(t, e, s) {
    const a = ++this.availabilityRequestId;
    this.availabilityState = "loading", this.availabilityChecks = {};
    try {
      const r = await Gt(t, e, s);
      if (a !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityMedia = r, this.availabilityState = "ready", this.section === "availability" && this.loadCollectionArtwork(t, e, r);
    } catch {
      if (a !== this.availabilityRequestId || !this.isConnected) return;
      this.availabilityState = "error";
    }
  }
  async checkAvailability(t, e = !1) {
    var c, u;
    const s = t.external_ids.find((p) => p.namespace === "tmdb"), a = this.hass, r = (u = (c = this.panel) == null ? void 0 : c.config) == null ? void 0 : u.config_entry_id;
    if (!s || !a || !r || !a.connected) return;
    const n = (this.availabilityCheckIds.get(t.id) ?? 0) + 1;
    this.availabilityCheckIds.set(t.id, n), this.availabilityChecks = {
      ...this.availabilityChecks,
      [t.id]: { state: "loading" }
    };
    try {
      const p = await ce(
        a,
        r,
        t.media_type,
        s.value,
        e
      );
      if (this.availabilityCheckIds.get(t.id) !== n || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [t.id]: { state: "ready", availability: p }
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
    const e = t.detail;
    if (!(e != null && e.viewingId) || !this.overview || !this.profileId || !window.confirm("Remove this viewing session? This cannot be undone.")) return;
    const s = this.hass, a = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!s || !a || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await k(
          s,
          "viewing/remove",
          a,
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
    var r, n;
    const e = t.detail;
    if (!(e != null && e.viewingId) || !this.overview || !this.profileId) return;
    const s = this.hass, a = (n = (r = this.panel) == null ? void 0 : r.config) == null ? void 0 : n.config_entry_id;
    if (!(!s || !a || this.historyBusy)) {
      this.historyBusy = !0, this.notice = "";
      try {
        await k(
          s,
          "viewing/update",
          a,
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
    const t = this.collectionItems().filter((s) => {
      if (this.filterType !== "all" && s.media_type !== this.filterType || this.filterQuery && !s.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase())) return !1;
      const a = this.history.some((n) => n.media.id === s.id), r = s.media_type === "movie" ? a : this.history.some(
        (n) => n.media.id === s.id && n.viewing.season === null && n.viewing.episode === null
      );
      return this.filterStatus === "all" || (this.filterStatus === "watched" ? r : !r);
    }), e = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((s, a) => [s.media.id, a])
    );
    return t.sort((s, a) => this.sortOrder === "title" ? s.title.localeCompare(a.title) : this.sortOrder === "type" ? s.media_type.localeCompare(a.media_type) || s.title.localeCompare(a.title) : (e.get(s.id) ?? Number.MAX_SAFE_INTEGER) - (e.get(a.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(t) {
    return this.section === "watchlist" ? "Watchlist" : t.media_type === "tv" ? this.history.some(
      (e) => e.media.id === t.id && e.viewing.season === null && e.viewing.episode === null
    ) ? "Watched" : this.history.some((e) => e.media.id === t.id) ? "Episode logged" : "Unstarted" : this.history.some((e) => e.media.id === t.id) ? "Watched" : "Unwatched";
  }
  cardFromSummary(t) {
    return _t(t);
  }
  renderState(t, e, s, a = !1) {
    return l`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${t}></ha-icon></div>
      <div><h2>${e}</h2><p class="muted">${s}</p></div>
      ${a ? l`<button class="retry" @click=${this.refresh}>Try again</button>` : h}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return h;
    const t = this.overview.counts, e = [
      { label: "In your library", value: t.library, icon: "mdi:movie-open-outline" },
      { label: "On your watchlist", value: t.watchlist, icon: "mdi:bookmark-outline" },
      { label: "Titles watched", value: t.watched, icon: "mdi:check-circle-outline" },
      { label: "Viewing sessions", value: t.viewings, icon: "mdi:history" }
    ], s = this.history.slice(0, 5);
    return l`
      <div class="summary">${e.map((a) => l`<div class="stat"><ha-icon icon=${a.icon}></ha-icon><strong>${a.value}</strong><span>${a.label}</span></div>`)}</div>
      <div class="subhead"><h2>Recently watched</h2><button @click=${() => this.navigate("history")}>All history</button></div>
      ${s.length ? l`<div class="rail">${s.map((a) => l`<cinetrack-media-tile .media=${this.collectionMediaCard(a.media)} .posterOnly=${!0} status=${a.viewing.diary_date ?? new Date(a.viewing.watched_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">Your viewing history will show up here after your first viewing.</div>`}
      <div class="subhead"><h2>Watchlist highlights</h2><button @click=${() => this.navigate("watchlist")}>View watchlist</button></div>
      ${this.recentWatchlist.length ? l`<div class="rail">${this.recentWatchlist.slice(0, 5).map((a) => l`<cinetrack-media-tile .media=${this.collectionMediaCard(a.media)} .posterOnly=${!0} status=${new Date(a.added_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">Your watchlist is empty. Search for a title in Discover to add one.</div>`}
      <div class="subhead"><h2>Recently added</h2><button @click=${() => this.navigate("library")}>Open library</button></div>
      ${this.recentLibrary.length ? l`<div class="rail">${this.recentLibrary.slice(0, 5).map((a) => l`<cinetrack-media-tile .media=${this.collectionMediaCard(a.media)} .posterOnly=${!0} status=${new Date(a.added_at).toLocaleDateString()} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : l`<div class="empty">Your library is empty. Add a title from Discover to get started.</div>`}
      ${this.suggestions.length ? l`<div class="subhead"><h2>Suggested for you</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((a) => l`<cinetrack-media-tile .media=${this.cardFromSummary(a)} .posterOnly=${!0} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : h}
      ${this.suggestions.length || this.overviewMedia().some((a) => a.external_ids.some((r) => r.namespace === "tmdb")) ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Z} alt="The Movie Database" loading="lazy"></a> · ${G} Poster images load from TMDB's image host and may disclose your IP address to it.</p>` : h}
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
      var e, s;
      this.filterQuery = "", (s = (e = this.shadowRoot) == null ? void 0 : e.querySelector("#collection-search")) == null || s.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : h}
            <button type="submit" aria-label="Search collection" title="Search collection"><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </form>
        <button type="button" class="action collection-refresh" aria-label="Refresh collection" title="Refresh collection"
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
      <form class="search-form discover-form" @submit=${(s) => this.search(s)}>
        <div class="discover-search">
          <label for="discover-search">Search movies and shows</label>
          <div class="search-field">
            <input id="discover-search" type="search" maxlength="500" .value=${this.discoverQuery}
              @input=${(s) => this.updateSearchQuery(s.target.value, s.isComposing)}
              @compositionend=${(s) => this.updateSearchQuery(s.target.value)}
              placeholder="Search by title">
            ${this.discoverQuery ? l`<button type="button" aria-label="Clear search" title="Clear search"
              @click=${() => {
      var s, a;
      this.updateSearchQuery(""), (a = (s = this.shadowRoot) == null ? void 0 : s.querySelector("#discover-search")) == null || a.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : h}
            <button type="submit" aria-label="Search" title="Search"><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </div>
        <button type="button" class="action discover-refresh" aria-label="Refresh search and library" title="Refresh search and library" @click=${this.refreshDiscover}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <div class="search-type" role="group" aria-label="Media type">
          <button type="button" aria-pressed=${this.discoverType === "movie"} @click=${() => this.changeDiscoverType("movie")}>Movies</button>
          <button type="button" aria-pressed=${this.discoverType === "tv"} @click=${() => this.changeDiscoverType("tv")}>TV shows</button>
        </div>
      </form>
      ${this.searchState === "loading" ? this.renderState("mdi:loading", "Searching TMDB", "Looking for matching titles.") : h}
      ${this.searchState === "error" ? l`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.search()}>Try again</button></div>` : h}
      ${this.searchState === "ready" && ((t = this.searchResults) != null && t.items.length) ? l`<div class="media-grid discover-grid">${this.searchResults.items.map((s) => {
      var r;
      const a = this.cardFromSummary(s);
      return l`<cinetrack-media-tile .media=${a} .quickActions=${!0}
              .preview=${this.previewKey === this.mediaKey(a)} .busy=${this.busy}
              .inWatchlist=${this.watchlist.some((n) => this.matchesMedia(n, a))}
              .upcoming=${this.isUpcoming(a)} .requestInfo=${this.requestInfo(a)}
              .animateAction=${((r = this.animatedQuickAction) == null ? void 0 : r.key) === this.mediaKey(a) ? this.animatedQuickAction.action : void 0}
              @inspect-media=${this.inspectMedia}
              @preview-media=${(n) => {
        this.previewKey = this.mediaKey(a), this.inspectMedia(n);
      }}
              @quick-action=${this.handleQuickAction}
              @select-media=${this.onSelectMedia}></cinetrack-media-tile>`;
    })}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>Previous</button><span>Page ${this.searchResults.page} of ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>Next</button></div>` : h}
      ${this.searchState === "ready" && !((e = this.searchResults) != null && e.items.length) ? l`<div class="empty">No results found. Try another title.</div>` : h}
      ${this.searchState === "idle" ? l`<div class="empty">Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.</div>` : h}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Z} alt="The Movie Database" loading="lazy"></a> · ${G} Poster images load from TMDB's image host and may disclose your IP address to it.</p>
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
      const s = !t.has(e.media.id);
      return t.add(e.media.id), l`<cinetrack-viewing-row .item=${e} .hass=${this.hass}
            .posterPath=${this.collectionArtwork[e.media.id]} .lastLogged=${s}
            .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`;
    })}</div>` : l`<div class="empty">No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.</div>`}
      ${this.renderPosterAttribution(this.history.map((e) => e.media))}
    `;
  }
  renderPosterAttribution(t) {
    return t.some((e) => e.external_ids.some((s) => s.namespace === "tmdb")) ? l`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Z} alt="The Movie Database" loading="lazy"></a> · ${G} Poster images load from TMDB's image host and may disclose your IP address to it.</p>` : h;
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
      const s = e.library_status === "available" ? "Available in library" : e.library_status === "partially_available" ? "Partially available" : e.library_status === "processing" ? "Being added" : e.request_status ? `Request ${e.request_status}` : "Not in library";
      return l`<cinetrack-media-tile
              .media=${{
        media_type: e.media_type,
        title: e.title,
        overview: e.overview,
        release_date: e.release_date,
        poster_path: e.poster_path,
        external_id: e.external_id
      }}
              status=${s}
              @select-media=${this.onSelectMedia}
            ></cinetrack-media-tile>`;
    })}</div>` : this.jellyseerrSearchState === "ready" ? l`<p class="empty">No Jellyseerr results found.</p>` : h}
      </section>
      <div class="subhead"><h2>Your requests</h2></div>
      ${this.requests.length ? l`<div class="availability-list">${this.requests.map((e) => l`
          <article class="availability-card">
            <cinetrack-row-poster .mediaType=${e.media.media_type} .posterPath=${this.collectionArtwork[e.media.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(K(e.media))}>
                ${e.media.title}
              </button>
              <p>${e.request.request_type === "movie" ? "Movie" : "TV show"} · ${t(e.request.status)}</p>
              <p>Created ${W(this.hass, e.request.created_at)}</p>
            </div>
            <div class="request-actions">
              <button class="action" aria-label="Refresh request for ${e.media.title}" title="Refresh request" ?disabled=${this.busy}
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
    if (!t.external_ids.some((a) => a.namespace === "tmdb")) return "No TMDB reference";
    if (!e) return "Availability not yet checked";
    if (e.state === "loading") return "Checking availability…";
    if (e.state === "error") return "Could not check availability";
    if (pe(e.availability))
      return `Last checked ${W(this.hass, e.availability.fetched_at)}; refresh to confirm`;
    const s = e.availability.providers;
    return s.length ? s.some((a) => a.included_in_subscription) ? `Available through your subscription in ${e.availability.region}` : s.some((a) => a.categories.includes("subscription")) ? `Other subscription services in ${e.availability.region}` : s.some(
      (a) => a.categories.includes("free") || a.categories.includes("free_with_ads")
    ) ? `Free options in ${e.availability.region}` : `Rental or purchase options in ${e.availability.region}` : `No known availability in ${e.availability.region}`;
  }
  availabilityMatchesFilter(t) {
    if (this.availabilityQuery && !t.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const e = this.availabilityChecks[t.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "not-checked") return e === void 0;
    if (!e || e.state !== "ready" || pe(e.availability)) return !1;
    const s = e.availability.providers;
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
    const t = this.availabilityMedia.filter((s) => this.availabilityMatchesFilter(s)), e = [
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
          @input=${(s) => {
      this.availabilityQuery = s.target.value;
    }}></label>
        <label>Availability<select @change=${(s) => {
      this.availabilityFilter = s.target.value;
    }}>
          ${e.map(([s, a]) => l`<option value=${s} ?selected=${s === this.availabilityFilter}>${a}</option>`)}
        </select></label>
      </div>
      ${t.length ? l`<div class="availability-list">
        ${t.map((s) => {
      const a = this.availabilityChecks[s.id], r = s.external_ids.some((p) => p.namespace === "tmdb"), n = (a == null ? void 0 : a.state) === "ready", c = (a == null ? void 0 : a.state) === "ready" || (a == null ? void 0 : a.state) === "error", u = (a == null ? void 0 : a.state) === "loading" ? "Checking availability" : n ? "Refresh availability" : (a == null ? void 0 : a.state) === "error" ? "Retry availability" : r ? "Check availability" : "No TMDB ID";
      return l`<article class="availability-card">
            <cinetrack-row-poster .mediaType=${s.media_type} .posterPath=${this.collectionArtwork[s.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(K(s))}>${s.title}</button>
              <p>${s.media_type === "movie" ? "Movie" : "TV show"} · ${this.availabilitySummary(s, a)}</p>
              ${(a == null ? void 0 : a.state) === "ready" && a.availability.providers.length ? l`<div class="provider-list">${a.availability.providers.map((p) => l`
                    <p><strong>${p.name}</strong> · ${p.categories.map((d) => ({
        subscription: "Subscription",
        free: "Free",
        free_with_ads: "Free with ads",
        rent: "Rent",
        buy: "Buy"
      })[d]).join(", ")}${p.included_in_subscription ? " · Included in your subscription" : ""}</p>
                  `)}</div>
                  ${a.availability.link ? l`<a href=${a.availability.link} target="_blank" rel="noopener noreferrer">View options on TMDB ↗</a>` : h}` : h}
              ${(a == null ? void 0 : a.state) === "error" ? l`<p role="alert">Provider data could not be refreshed; no availability conclusion is available.</p>` : h}
            </div>
            <button class="action" type="button" aria-label="${u} for ${s.title}" title=${u} ?disabled=${!r || (a == null ? void 0 : a.state) === "loading"}
              @click=${() => this.checkAvailability(s, c)}>
              <ha-icon icon=${(a == null ? void 0 : a.state) === "loading" ? "mdi:loading" : c ? "mdi:refresh" : "mdi:television-play"}></ha-icon>
            </button>
          </article>`;
    })}
      </div>` : l`<div class="empty">${this.availabilityMedia.length ? "No titles match this availability filter." : "No local media yet. Add titles in Discover to check their availability."}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Z} alt="The Movie Database" loading="lazy"></a>
        · ${G} Streaming availability data provided by
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        Availability varies by region and may be incomplete. Posters and provider logos
        load from TMDB's image host and may disclose your IP address.
      </p>
    `;
  }
  renderDetails() {
    var t;
    return this.detailState === "loading" ? this.renderState("mdi:loading", "Loading title", "Getting metadata and personal tracking details.") : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", "Title unavailable", "Could not load this title. Try again.", !0) : l`
      ${this.notice ? l`<p class="notice" role="status">${this.notice}</p>` : h}
      <button class="action detail-back" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← Back to ${(t = he.find((e) => e.id === this.section)) == null ? void 0 : t.label}</button>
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
    const t = ei[this.section];
    return t ? this.renderState(t.icon, t.title, t.text) : h;
  }
  render() {
    const t = this.selected ? { label: this.selected.title } : he.find((e) => e.id === this.section);
    return l`
      <header>
        ${this.narrow ? l`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : h}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">Your cinema</div>
          <div class="nav-items">${he.map((e) => l`<button type="button" class="nav-button" aria-current=${e.id === this.section ? "page" : h} @click=${() => this.navigate(e.id)}><ha-icon icon=${e.icon}></ha-icon><span>${e.label}</span></button>`)}</div>
        </nav>
        <main>
          ${!this.selected || this.detailState !== "ready" ? l`<div class="heading"><div><div class="eyebrow">CineTrack / ${t.label}</div><h1>${t.label}</h1><p class="subtitle">${this.selected ? "Metadata and personal tracking, kept distinct." : this.section === "overview" ? "A little space for everything you watch." : "Your movies and shows, in one place."}</p></div>${this.state === "ready" && !this.selected && this.section !== "discover" && this.section !== "library" && this.section !== "watchlist" ? l`<button class="refresh" @click=${this.refresh}>Refresh</button>` : h}</div>` : h}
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
b(we, "properties", {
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
}), b(we, "styles", [
  Vt,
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
      .collection-toolbar { align-items: end; }
      .collection-search { margin: 0; }
      .collection-refresh { display: grid; place-items: center; min-width: 42px; min-height: 42px; padding: 8px; }
      .collection-refresh:disabled { opacity: .6; cursor: wait; }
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
      .availability-list, .history-list { display: grid; gap: 12px; }
      .availability-card { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 14px; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); }
      .availability-title { border: 0; padding: 0; background: transparent; color: var(--primary-color); font: inherit; font-weight: 600; text-align: left; }
      .availability-card p { margin: 5px 0 0; color: var(--secondary-text-color); font-size: .86rem; }
      .availability-card .action { flex: none; }
      .request-actions { display: flex; flex: none; gap: 8px; }
      .request-actions .action, .availability-card > .action { display: grid; place-items: center; width: 40px; height: 40px; padding: 8px; }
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
        .availability-card { gap: 8px; padding: 10px; }
        .request-actions { flex-direction: column; }
      }
    `
]);
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", we);
export {
  we as CineTrackPanel
};
