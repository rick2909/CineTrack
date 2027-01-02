var It = Object.defineProperty;
var Lt = (o, i, e) => i in o ? It(o, i, { enumerable: !0, configurable: !0, writable: !0, value: e }) : o[i] = e;
var w = (o, i, e) => Lt(o, typeof i != "symbol" ? i + "" : i, e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ce = globalThis, Ie = ce.ShadowRoot && (ce.ShadyCSS === void 0 || ce.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Le = Symbol(), nt = /* @__PURE__ */ new WeakMap();
let xt = class {
  constructor(i, e, t) {
    if (this._$cssResult$ = !0, t !== Le) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = i, this.t = e;
  }
  get styleSheet() {
    let i = this.o;
    const e = this.t;
    if (Ie && i === void 0) {
      const t = e !== void 0 && e.length === 1;
      t && (i = nt.get(e)), i === void 0 && ((this.o = i = new CSSStyleSheet()).replaceSync(this.cssText), t && nt.set(e, i));
    }
    return i;
  }
  toString() {
    return this.cssText;
  }
};
const Pt = (o) => new xt(typeof o == "string" ? o : o + "", void 0, Le), R = (o, ...i) => {
  const e = o.length === 1 ? o[0] : i.reduce((t, a, s) => t + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + o[s + 1], o[0]);
  return new xt(e, o, Le);
}, Et = (o, i) => {
  if (Ie) o.adoptedStyleSheets = i.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of i) {
    const t = document.createElement("style"), a = ce.litNonce;
    a !== void 0 && t.setAttribute("nonce", a), t.textContent = e.cssText, o.appendChild(t);
  }
}, lt = Ie ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((i) => {
  let e = "";
  for (const t of i.cssRules) e += t.cssText;
  return Pt(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Vt, defineProperty: Bt, getOwnPropertyDescriptor: Jt, getOwnPropertyNames: zt, getOwnPropertySymbols: Nt, getPrototypeOf: Wt } = Object, I = globalThis, ct = I.trustedTypes, Ot = ct ? ct.emptyScript : "", ye = I.reactiveElementPolyfillSupport, te = (o, i) => o, Ce = { toAttribute(o, i) {
  switch (i) {
    case Boolean:
      o = o ? Ot : null;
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
} }, Ct = (o, i) => !Vt(o, i), dt = { attribute: !0, type: String, converter: Ce, reflect: !1, useDefault: !1, hasChanged: Ct };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), I.litPropertyMetadata ?? (I.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let F = class extends HTMLElement {
  static addInitializer(i) {
    this._$Ei(), (this.l ?? (this.l = [])).push(i);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(i, e = dt) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(i) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(i, e), !e.noAccessor) {
      const t = Symbol(), a = this.getPropertyDescriptor(i, t, e);
      a !== void 0 && Bt(this.prototype, i, a);
    }
  }
  static getPropertyDescriptor(i, e, t) {
    const { get: a, set: s } = Jt(this.prototype, i) ?? { get() {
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
    return this.elementProperties.get(i) ?? dt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(te("elementProperties"))) return;
    const i = Wt(this);
    i.finalize(), i.l !== void 0 && (this.l = [...i.l]), this.elementProperties = new Map(i.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(te("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(te("properties"))) {
      const e = this.properties, t = [...zt(e), ...Nt(e)];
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
      for (const a of t) e.unshift(lt(a));
    } else i !== void 0 && e.push(lt(i));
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
    return Et(i, this.constructor.elementStyles), i;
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
      const r = (((s = t.converter) == null ? void 0 : s.toAttribute) !== void 0 ? t.converter : Ce).toAttribute(e, t.type);
      this._$Em = i, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(i, e) {
    var s, r;
    const t = this.constructor, a = t._$Eh.get(i);
    if (a !== void 0 && this._$Em !== a) {
      const n = t.getPropertyOptions(a), l = typeof n.converter == "function" ? { fromAttribute: n.converter } : ((s = n.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? n.converter : Ce;
      this._$Em = a;
      const h = l.fromAttribute(e, n.type);
      this[a] = h ?? ((r = this._$Ej) == null ? void 0 : r.get(a)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(i, e, t, a = !1, s) {
    var r;
    if (i !== void 0) {
      const n = this.constructor;
      if (a === !1 && (s = this[i]), t ?? (t = n.getPropertyOptions(i)), !((t.hasChanged ?? Ct)(s, e) || t.useDefault && t.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(i)) && !this.hasAttribute(n._$Eu(i, t)))) return;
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
        const { wrapped: n } = r, l = this[s];
        n !== !0 || this._$AL.has(s) || l === void 0 || this.C(s, void 0, r, l);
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
F.elementStyles = [], F.shadowRootOptions = { mode: "open" }, F[te("elementProperties")] = /* @__PURE__ */ new Map(), F[te("finalized")] = /* @__PURE__ */ new Map(), ye == null || ye({ ReactiveElement: F }), (I.reactiveElementVersions ?? (I.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ie = globalThis, ht = (o) => o, he = ie.trustedTypes, ut = he ? he.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, _t = "$lit$", j = `lit$${Math.random().toFixed(9).slice(2)}$`, Tt = "?" + j, Ht = `<${Tt}>`, H = document, ae = () => H.createComment(""), se = (o) => o === null || typeof o != "object" && typeof o != "function", Pe = Array.isArray, Gt = (o) => Pe(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", me = `[ 	
\f\r]`, Z = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, pt = /-->/g, gt = />/g, J = RegExp(`>|${me}(?:([^\\s"'>=/]+)(${me}*=${me}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), vt = /'/g, yt = /"/g, St = /^(?:script|style|textarea|title)$/i, Ut = (o) => (i, ...e) => ({ _$litType$: o, strings: i, values: e }), c = Ut(1), Y = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), mt = /* @__PURE__ */ new WeakMap(), z = H.createTreeWalker(H, 129);
function qt(o, i) {
  if (!Pe(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ut !== void 0 ? ut.createHTML(i) : i;
}
const Ft = (o, i) => {
  const e = o.length - 1, t = [];
  let a, s = i === 2 ? "<svg>" : i === 3 ? "<math>" : "", r = Z;
  for (let n = 0; n < e; n++) {
    const l = o[n];
    let h, v, d = -1, p = 0;
    for (; p < l.length && (r.lastIndex = p, v = r.exec(l), v !== null); ) p = r.lastIndex, r === Z ? v[1] === "!--" ? r = pt : v[1] !== void 0 ? r = gt : v[2] !== void 0 ? (St.test(v[2]) && (a = RegExp("</" + v[2], "g")), r = J) : v[3] !== void 0 && (r = J) : r === J ? v[0] === ">" ? (r = a ?? Z, d = -1) : v[1] === void 0 ? d = -2 : (d = r.lastIndex - v[2].length, h = v[1], r = v[3] === void 0 ? J : v[3] === '"' ? yt : vt) : r === yt || r === vt ? r = J : r === pt || r === gt ? r = Z : (r = J, a = void 0);
    const b = r === J && o[n + 1].startsWith("/>") ? " " : "";
    s += r === Z ? l + Ht : d >= 0 ? (t.push(h), l.slice(0, d) + _t + l.slice(d) + j + b) : l + j + (d === -2 ? n : b);
  }
  return [qt(o, s + (o[e] || "<?>") + (i === 2 ? "</svg>" : i === 3 ? "</math>" : "")), t];
};
class re {
  constructor({ strings: i, _$litType$: e }, t) {
    let a;
    this.parts = [];
    let s = 0, r = 0;
    const n = i.length - 1, l = this.parts, [h, v] = Ft(i, e);
    if (this.el = re.createElement(h, t), z.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (a = z.nextNode()) !== null && l.length < n; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const d of a.getAttributeNames()) if (d.endsWith(_t)) {
          const p = v[r++], b = a.getAttribute(d).split(j), f = /([.?@])?(.*)/.exec(p);
          l.push({ type: 1, index: s, name: f[2], strings: b, ctor: f[1] === "." ? Qt : f[1] === "?" ? Zt : f[1] === "@" ? Kt : pe }), a.removeAttribute(d);
        } else d.startsWith(j) && (l.push({ type: 6, index: s }), a.removeAttribute(d));
        if (St.test(a.tagName)) {
          const d = a.textContent.split(j), p = d.length - 1;
          if (p > 0) {
            a.textContent = he ? he.emptyScript : "";
            for (let b = 0; b < p; b++) a.append(d[b], ae()), z.nextNode(), l.push({ type: 2, index: ++s });
            a.append(d[p], ae());
          }
        }
      } else if (a.nodeType === 8) if (a.data === Tt) l.push({ type: 2, index: s });
      else {
        let d = -1;
        for (; (d = a.data.indexOf(j, d + 1)) !== -1; ) l.push({ type: 7, index: s }), d += j.length - 1;
      }
      s++;
    }
  }
  static createElement(i, e) {
    const t = H.createElement("template");
    return t.innerHTML = i, t;
  }
}
function Q(o, i, e = o, t) {
  var r, n;
  if (i === Y) return i;
  let a = t !== void 0 ? (r = e._$Co) == null ? void 0 : r[t] : e._$Cl;
  const s = se(i) ? void 0 : i._$litDirective$;
  return (a == null ? void 0 : a.constructor) !== s && ((n = a == null ? void 0 : a._$AO) == null || n.call(a, !1), s === void 0 ? a = void 0 : (a = new s(o), a._$AT(o, e, t)), t !== void 0 ? (e._$Co ?? (e._$Co = []))[t] = a : e._$Cl = a), a !== void 0 && (i = Q(o, a._$AS(o, i.values), a, t)), i;
}
class Yt {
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
    const { el: { content: e }, parts: t } = this._$AD, a = ((i == null ? void 0 : i.creationScope) ?? H).importNode(e, !0);
    z.currentNode = a;
    let s = z.nextNode(), r = 0, n = 0, l = t[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let h;
        l.type === 2 ? h = new oe(s, s.nextSibling, this, i) : l.type === 1 ? h = new l.ctor(s, l.name, l.strings, this, i) : l.type === 6 && (h = new Xt(s, this, i)), this._$AV.push(h), l = t[++n];
      }
      r !== (l == null ? void 0 : l.index) && (s = z.nextNode(), r++);
    }
    return z.currentNode = H, a;
  }
  p(i) {
    let e = 0;
    for (const t of this._$AV) t !== void 0 && (t.strings !== void 0 ? (t._$AI(i, t, e), e += t.strings.length - 2) : t._$AI(i[e])), e++;
  }
}
class oe {
  get _$AU() {
    var i;
    return ((i = this._$AM) == null ? void 0 : i._$AU) ?? this._$Cv;
  }
  constructor(i, e, t, a) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = i, this._$AB = e, this._$AM = t, this.options = a, this._$Cv = (a == null ? void 0 : a.isConnected) ?? !0;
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
    i = Q(this, i, e), se(i) ? i === u || i == null || i === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : i !== this._$AH && i !== Y && this._(i) : i._$litType$ !== void 0 ? this.$(i) : i.nodeType !== void 0 ? this.T(i) : Gt(i) ? this.k(i) : this._(i);
  }
  O(i) {
    return this._$AA.parentNode.insertBefore(i, this._$AB);
  }
  T(i) {
    this._$AH !== i && (this._$AR(), this._$AH = this.O(i));
  }
  _(i) {
    this._$AH !== u && se(this._$AH) ? this._$AA.nextSibling.data = i : this.T(H.createTextNode(i)), this._$AH = i;
  }
  $(i) {
    var s;
    const { values: e, _$litType$: t } = i, a = typeof t == "number" ? this._$AC(i) : (t.el === void 0 && (t.el = re.createElement(qt(t.h, t.h[0]), this.options)), t);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === a) this._$AH.p(e);
    else {
      const r = new Yt(a, this), n = r.u(this.options);
      r.p(e), this.T(n), this._$AH = r;
    }
  }
  _$AC(i) {
    let e = mt.get(i.strings);
    return e === void 0 && mt.set(i.strings, e = new re(i)), e;
  }
  k(i) {
    Pe(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let t, a = 0;
    for (const s of i) a === e.length ? e.push(t = new oe(this.O(ae()), this.O(ae()), this, this.options)) : t = e[a], t._$AI(s), a++;
    a < e.length && (this._$AR(t && t._$AB.nextSibling, a), e.length = a);
  }
  _$AR(i = this._$AA.nextSibling, e) {
    var t;
    for ((t = this._$AP) == null ? void 0 : t.call(this, !1, !0, e); i !== this._$AB; ) {
      const a = ht(i).nextSibling;
      ht(i).remove(), i = a;
    }
  }
  setConnected(i) {
    var e;
    this._$AM === void 0 && (this._$Cv = i, (e = this._$AP) == null || e.call(this, i));
  }
}
class pe {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(i, e, t, a, s) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = i, this.name = e, this._$AM = a, this.options = s, t.length > 2 || t[0] !== "" || t[1] !== "" ? (this._$AH = Array(t.length - 1).fill(new String()), this.strings = t) : this._$AH = u;
  }
  _$AI(i, e = this, t, a) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) i = Q(this, i, e, 0), r = !se(i) || i !== this._$AH && i !== Y, r && (this._$AH = i);
    else {
      const n = i;
      let l, h;
      for (i = s[0], l = 0; l < s.length - 1; l++) h = Q(this, n[t + l], e, l), h === Y && (h = this._$AH[l]), r || (r = !se(h) || h !== this._$AH[l]), h === u ? i = u : i !== u && (i += (h ?? "") + s[l + 1]), this._$AH[l] = h;
    }
    r && !a && this.j(i);
  }
  j(i) {
    i === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, i ?? "");
  }
}
class Qt extends pe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(i) {
    this.element[this.name] = i === u ? void 0 : i;
  }
}
class Zt extends pe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(i) {
    this.element.toggleAttribute(this.name, !!i && i !== u);
  }
}
class Kt extends pe {
  constructor(i, e, t, a, s) {
    super(i, e, t, a, s), this.type = 5;
  }
  _$AI(i, e = this) {
    if ((i = Q(this, i, e, 0) ?? u) === Y) return;
    const t = this._$AH, a = i === u && t !== u || i.capture !== t.capture || i.once !== t.once || i.passive !== t.passive, s = i !== u && (t === u || a);
    a && this.element.removeEventListener(this.name, this, t), s && this.element.addEventListener(this.name, this, i), this._$AH = i;
  }
  handleEvent(i) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, i) : this._$AH.handleEvent(i);
  }
}
class Xt {
  constructor(i, e, t) {
    this.element = i, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = t;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(i) {
    Q(this, i);
  }
}
const be = ie.litHtmlPolyfillSupport;
be == null || be(re, oe), (ie.litHtmlVersions ?? (ie.litHtmlVersions = [])).push("3.3.3");
const ei = (o, i, e) => {
  const t = (e == null ? void 0 : e.renderBefore) ?? i;
  let a = t._$litPart$;
  if (a === void 0) {
    const s = (e == null ? void 0 : e.renderBefore) ?? null;
    t._$litPart$ = a = new oe(i.insertBefore(ae(), s), s, void 0, e ?? {});
  }
  return a._$AI(o), a;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const N = globalThis;
class A extends F {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(i), this._$Do = ei(e, this.renderRoot, this.renderOptions);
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
    return Y;
  }
}
var $t;
A._$litElement$ = !0, A.finalized = !0, ($t = N.litElementHydrateSupport) == null || $t.call(N, { LitElement: A });
const fe = N.litElementPolyfillSupport;
fe == null || fe({ LitElement: A });
(N.litElementVersions ?? (N.litElementVersions = [])).push("4.2.2");
const ti = "1.0.0-rc-1", ii = {
  version: ti
}, ai = "Terrible", si = "Poor", ri = "Average", oi = "Good", ni = "Great", li = "Excellent", ci = "Masterpiece", di = "Overview", hi = "Discover", ui = "Watchlist", pi = "History", gi = "Requests", vi = "Settings", yi = "Version", mi = "Title", bi = "Movies", fi = "Library", wi = "Movie", ki = "Refresh", $i = "Watched", xi = "Unwatched", Ci = "Unstarted", _i = "Type", Ti = "All", Si = "Sort", qi = "Search", Ai = "Previous", Ri = "Next", Mi = "Page", Di = "of", ji = "Releases", Ii = "Save", Li = "Cancel", Pi = "Season", Ei = "Episode", Vi = "Logged", Bi = "Log", Ji = "Done", zi = "Skip", Ni = "Free", Wi = "Rent", Oi = "Buy", Hi = "Declined", Gi = "Available", Ui = "Failed", Fi = "Unknown", Yi = "Region", Qi = "stars", Zi = "Remove", Ki = "Cast", Xi = "Crew", ea = "Recommended", ta = "Request", ia = "Created", aa = "Availability", sa = "pending", ra = "approved", oa = "declined", na = "available", la = "failed", ca = "unknown", da = "library", ha = "watchlist", At = {
  "Not rated": "Not rated",
  Terrible: ai,
  "Very Poor": "Very Poor",
  Poor: si,
  "Below Average": "Below Average",
  Average: ri,
  Good: oi,
  Great: ni,
  Excellent: li,
  Masterpiece: ci,
  Overview: di,
  Discover: hi,
  "My Library": "My Library",
  Watchlist: ui,
  History: pi,
  "Where to Watch": "Where to Watch",
  Requests: gi,
  Settings: vi,
  "About & credits": "About & credits",
  "CineTrack repository": "CineTrack repository",
  "Report an issue or request a feature": "Report an issue or request a feature",
  "Join the discussion": "Join the discussion",
  Version: yi,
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
  Title: mi,
  "Maximum items": "Maximum items",
  "Media type": "Media type",
  "Movies and TV shows": "Movies and TV shows",
  Movies: bi,
  "TV shows": "TV shows",
  "Choose from": "Choose from",
  "Library and watchlist": "Library and watchlist",
  Library: fi,
  Movie: wi,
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
  Refresh: ki,
  "This product uses the TMDB API but is not endorsed or certified by TMDB.": "This product uses the TMDB API but is not endorsed or certified by TMDB.",
  "Powered by": "Powered by",
  Watched: $i,
  Unwatched: xi,
  "Episode logged": "Episode logged",
  Unstarted: Ci,
  "Search this collection": "Search this collection",
  "Search by title": "Search by title",
  "Clear search": "Clear search",
  "Search collection": "Search collection",
  "Refresh collection": "Refresh collection",
  Type: _i,
  "All titles": "All titles",
  "Viewing status": "Viewing status",
  All: Ti,
  Sort: Si,
  "No titles match these filters.": "No titles match these filters.",
  "Your library is empty. Find a movie or show in Discover.": "Your library is empty. Find a movie or show in Discover.",
  "Your watchlist is empty. Find a movie or show in Discover.": "Your watchlist is empty. Find a movie or show in Discover.",
  "Search movies and shows": "Search movies and shows",
  Search: qi,
  "Refresh search and library": "Refresh search and library",
  "Searching TMDB": "Searching TMDB",
  "Loading recommendations": "Loading recommendations",
  "Loading popular titles from TMDB.": "Loading popular titles from TMDB.",
  "Looking for matching titles.": "Looking for matching titles.",
  "Recommended movies": "Recommended movies",
  "Recommended TV shows": "Recommended TV shows",
  Previous: Ai,
  Next: Ri,
  Page: Mi,
  of: Di,
  "No results found. Try another title.": "No results found. Try another title.",
  "No recommendations available. Try again later.": "No recommendations available. Try again later.",
  "Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.": "Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.",
  "Poster images load from TMDB's image host and may disclose your IP address to it.": "Poster images load from TMDB's image host and may disclose your IP address to it.",
  "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.": "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.",
  "View details for": "View details for",
  "Poster for": "Poster for",
  Releases: ji,
  "Remove from watchlist": "Remove from watchlist",
  "Add to watchlist": "Add to watchlist",
  "Request on Jellyseerr": "Request on Jellyseerr",
  "Log viewing": "Log viewing",
  "Watched at": "Watched at",
  Save: Ii,
  Cancel: Li,
  Season: Pi,
  Episode: Ei,
  "Diary rating": "Diary rating",
  "Personal rating": "Personal rating",
  "Last logged": "Last logged",
  Logged: Vi,
  "Letterboxd diary date": "Letterboxd diary date",
  "Updated viewing": "Updated viewing",
  "Open Letterboxd to log manually": "Open Letterboxd to log manually",
  "Edit viewing": "Edit viewing",
  "Remove viewing": "Remove viewing",
  "Edit viewing of": "Edit viewing of",
  "Remove viewing of": "Remove viewing of",
  "Enter both season and episode, or leave both blank.": "Enter both season and episode, or leave both blank.",
  Log: Bi,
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
  Done: Ji,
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
  Skip: zi,
  "Create a new movie": "Create a new movie",
  "review the possible matches": "review the possible matches",
  "possible match": "possible match",
  "already viewed on this date": "already viewed on this date",
  "Confirm selected imports": "Confirm selected imports",
  "Included in your subscriptions (last checked)": "Included in your subscriptions (last checked)",
  "Included in your subscriptions": "Included in your subscriptions",
  "Other subscriptions": "Other subscriptions",
  Free: Ni,
  "Free with ads": "Free with ads",
  Rent: Wi,
  Buy: Oi,
  "Approved, not yet available": "Approved, not yet available",
  Declined: Hi,
  Available: Gi,
  Failed: Ui,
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
  Unknown: Fi,
  "CineTrack will reconcile this uncertain request before another submission.": "CineTrack will reconcile this uncertain request before another submission.",
  "Refresh request status": "Refresh request status",
  "Request movie": "Request movie",
  "Request TV show": "Request TV show",
  "Streaming availability": "Streaming availability",
  "Where to watch": "Where to watch",
  Region: Yi,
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
  "My personal rating": "My personal rating",
  "not rated": "not rated",
  stars: Qi,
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
  Remove: Zi,
  "No viewings recorded.": "No viewings recorded.",
  "Cast and crew": "Cast and crew",
  Cast: Ki,
  Crew: Xi,
  "No cast information available.": "No cast information available.",
  Recommended: ea,
  "Artwork is loaded from TMDB and may disclose your IP address to its image host.": "Artwork is loaded from TMDB and may disclose your IP address to its image host.",
  "Search Jellyseerr": "Search Jellyseerr",
  "Search Jellyseerr's catalog and see whether a title is already in your media server library.": "Search Jellyseerr's catalog and see whether a title is already in your media server library.",
  "Search movies and TV shows": "Search movies and TV shows",
  "Searching…": "Searching…",
  "Approved · not yet available": "Approved · not yet available",
  "Available in library": "Available in library",
  "Not in library": "Not in library",
  Request: ta,
  "No Jellyseerr results found.": "No Jellyseerr results found.",
  "Your requests": "Your requests",
  Created: ia,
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
  Availability: aa,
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
  pending: sa,
  approved: ra,
  declined: oa,
  available: na,
  failed: la,
  unknown: ca,
  "partially available": "partially available",
  "being added": "being added",
  "pending in media server": "pending in media server",
  library: da,
  watchlist: ha,
  "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.",
  "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB."
}, ua = "Verschrikkelijk", pa = "Slecht", ga = "Gemiddeld", va = "Goed", ya = "Erg goed", ma = "Uitstekend", ba = "Meesterwerk", fa = "Overzicht", wa = "Ontdekken", ka = "Kijklijst", $a = "Geschiedenis", xa = "Aanvragen", Ca = "Instellingen", _a = "Versie", Ta = "Titel", Sa = "Films", qa = "Bibliotheek", Aa = "Film", Ra = "Vernieuwen", Ma = "Bekeken", Da = "Niet bekeken", ja = "Niet begonnen", Ia = "Type", La = "Alles", Pa = "Sorteren", Ea = "Zoeken", Va = "Vorige", Ba = "Volgende", Ja = "Pagina", za = "van", Na = "Verschijnt op", Wa = "Opslaan", Oa = "Annuleren", Ha = "Seizoen", Ga = "Aflevering", Ua = "Vastgelegd", Fa = "Vastleggen:", Ya = "Klaar", Qa = "Overslaan", Za = "Gratis", Ka = "Huren", Xa = "Kopen", es = "Afgewezen", ts = "Beschikbaar", is = "Mislukt", as = "Onbekend", ss = "Regio", rs = "sterren", os = "Verwijderen", ns = "Cast", ls = "Crew", cs = "Aanbevolen", ds = "Aanvraag", hs = "Aangemaakt", us = "Beschikbaarheid", ps = "wacht op goedkeuring", gs = "goedgekeurd, nog niet beschikbaar", vs = "afgewezen", ys = "beschikbaar", ms = "mislukt", bs = "onbekend", fs = "bibliotheek", ws = "kijklijst", ks = {
  "Not rated": "Niet beoordeeld",
  Terrible: ua,
  "Very Poor": "Zeer slecht",
  Poor: pa,
  "Below Average": "Onder gemiddeld",
  Average: ga,
  Good: va,
  Great: ya,
  Excellent: ma,
  Masterpiece: ba,
  Overview: fa,
  Discover: wa,
  "My Library": "Mijn bibliotheek",
  Watchlist: ka,
  History: $a,
  "Where to Watch": "Waar te kijken",
  Requests: xa,
  Settings: Ca,
  "About & credits": "Over & credits",
  "CineTrack repository": "CineTrack-repository",
  "Report an issue or request a feature": "Meld een probleem of vraag een functie aan",
  "Join the discussion": "Neem deel aan de discussie",
  Version: _a,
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
  Title: Ta,
  "Maximum items": "Maximumaantal",
  "Media type": "Mediatype",
  "Movies and TV shows": "Films en series",
  Movies: Sa,
  "TV shows": "Series",
  "Choose from": "Kiezen uit",
  "Library and watchlist": "Bibliotheek en kijklijst",
  Library: qa,
  Movie: Aa,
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
  Refresh: Ra,
  "This product uses the TMDB API but is not endorsed or certified by TMDB.": "Dit product gebruikt de TMDB-API, maar wordt niet ondersteund of gecertificeerd door TMDB.",
  "Powered by": "Mogelijk gemaakt door",
  Watched: Ma,
  Unwatched: Da,
  "Episode logged": "Aflevering vastgelegd",
  Unstarted: ja,
  "Search this collection": "Doorzoek deze verzameling",
  "Search by title": "Zoek op titel",
  "Clear search": "Zoekopdracht wissen",
  "Search collection": "Verzameling doorzoeken",
  "Refresh collection": "Verzameling vernieuwen",
  Type: Ia,
  "All titles": "Alle titels",
  "Viewing status": "Kijkstatus",
  All: La,
  Sort: Pa,
  "No titles match these filters.": "Geen titels voldoen aan deze filters.",
  "Your library is empty. Find a movie or show in Discover.": "Je bibliotheek is leeg. Zoek een film of serie bij Ontdekken.",
  "Your watchlist is empty. Find a movie or show in Discover.": "Je kijklijst is leeg. Zoek een film of serie bij Ontdekken.",
  "Search movies and shows": "Zoek films en series",
  Search: Ea,
  "Refresh search and library": "Zoekresultaten en bibliotheek vernieuwen",
  "Searching TMDB": "TMDB doorzoeken",
  "Loading recommendations": "Aanbevelingen laden",
  "Loading popular titles from TMDB.": "Populaire titels van TMDB laden.",
  "Looking for matching titles.": "Zoeken naar overeenkomende titels.",
  "Recommended movies": "Aanbevolen films",
  "Recommended TV shows": "Aanbevolen series",
  Previous: Va,
  Next: Ba,
  Page: Ja,
  of: za,
  "No results found. Try another title.": "Geen resultaten gevonden. Probeer een andere titel.",
  "No recommendations available. Try again later.": "Geen aanbevelingen beschikbaar. Probeer het later opnieuw.",
  "Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.": "Zoek in TMDB naar een film of serie. Je lokale bibliotheek wordt pas gewijzigd wanneer je een actie bij een titel kiest.",
  "Poster images load from TMDB's image host and may disclose your IP address to it.": "Posters worden geladen van de afbeeldingenserver van TMDB, die daarbij mogelijk je IP-adres ontvangt.",
  "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.": "Nog geen kijkbeurten. Leg elke kijkbeurt vast op de detailpagina van een titel; opnieuw bekijken wordt als aparte kijkbeurt opgeslagen.",
  "View details for": "Details bekijken voor",
  "Poster for": "Poster van",
  Releases: Na,
  "Remove from watchlist": "Van kijklijst verwijderen",
  "Add to watchlist": "Aan kijklijst toevoegen",
  "Request on Jellyseerr": "Aanvragen via Jellyseerr",
  "Log viewing": "Kijkbeurt vastleggen",
  "Watched at": "Bekeken op",
  Save: Wa,
  Cancel: Oa,
  Season: Ha,
  Episode: Ga,
  "Diary rating": "Dagboekwaardering",
  "Personal rating": "Persoonlijke waardering",
  "Last logged": "Laatst vastgelegd",
  Logged: Ua,
  "Letterboxd diary date": "Letterboxd-dagboekdatum",
  "Updated viewing": "Bijgewerkte kijkbeurt",
  "Open Letterboxd to log manually": "Open Letterboxd om handmatig vast te leggen",
  "Edit viewing": "Kijkbeurt bewerken",
  "Remove viewing": "Kijkbeurt verwijderen",
  "Edit viewing of": "Kijkbeurt bewerken van",
  "Remove viewing of": "Kijkbeurt verwijderen van",
  "Enter both season and episode, or leave both blank.": "Vul zowel seizoen als aflevering in, of laat beide leeg.",
  Log: Fa,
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
  Done: Ya,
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
  Skip: Qa,
  "Create a new movie": "Nieuwe film aanmaken",
  "review the possible matches": "controleer de mogelijke overeenkomsten",
  "possible match": "mogelijke overeenkomst",
  "already viewed on this date": "al bekeken op deze datum",
  "Confirm selected imports": "Geselecteerde imports bevestigen",
  "Included in your subscriptions (last checked)": "Inbegrepen in je abonnementen (laatste controle)",
  "Included in your subscriptions": "Inbegrepen in je abonnementen",
  "Other subscriptions": "Andere abonnementen",
  Free: Za,
  "Free with ads": "Gratis met advertenties",
  Rent: Ka,
  Buy: Xa,
  "Approved, not yet available": "Goedgekeurd, nog niet beschikbaar",
  Declined: es,
  Available: ts,
  Failed: is,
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
  Unknown: as,
  "CineTrack will reconcile this uncertain request before another submission.": "CineTrack controleert deze onzekere aanvraag voordat een nieuwe wordt ingediend.",
  "Refresh request status": "Aanvraagstatus vernieuwen",
  "Request movie": "Film aanvragen",
  "Request TV show": "Serie aanvragen",
  "Streaming availability": "Streamingbeschikbaarheid",
  "Where to watch": "Waar te kijken",
  Region: ss,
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
  "My personal rating": "Mijn persoonlijke beoordeling",
  "not rated": "niet beoordeeld",
  stars: rs,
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
  Remove: os,
  "No viewings recorded.": "Geen kijkbeurten vastgelegd.",
  "Cast and crew": "Cast en crew",
  Cast: ns,
  Crew: ls,
  "No cast information available.": "Geen informatie over de cast beschikbaar.",
  Recommended: cs,
  "Artwork is loaded from TMDB and may disclose your IP address to its image host.": "Afbeeldingen worden geladen van TMDB, waarvan de afbeeldingenserver mogelijk je IP-adres ontvangt.",
  "Search Jellyseerr": "Jellyseerr doorzoeken",
  "Search Jellyseerr's catalog and see whether a title is already in your media server library.": "Doorzoek de catalogus van Jellyseerr en bekijk of een titel al in je mediaserverbibliotheek staat.",
  "Search movies and TV shows": "Zoek films en series",
  "Searching…": "Zoeken…",
  "Approved · not yet available": "Goedgekeurd · nog niet beschikbaar",
  "Available in library": "Beschikbaar in bibliotheek",
  "Not in library": "Niet in bibliotheek",
  Request: ds,
  "No Jellyseerr results found.": "Geen Jellyseerr-resultaten gevonden.",
  "Your requests": "Jouw aanvragen",
  Created: hs,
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
  Availability: us,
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
  pending: ps,
  approved: gs,
  declined: vs,
  available: ys,
  failed: ms,
  unknown: bs,
  "partially available": "gedeeltelijk beschikbaar",
  "being added": "wordt toegevoegd",
  "pending in media server": "in afwachting op de mediaserver",
  library: fs,
  watchlist: ws,
  "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "{checked} van {total} titels gecontroleerd. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB.",
  "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB.": "{checked} van {total} titels gecontroleerd; {failures} controles mislukt of verlopen. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB."
}, bt = /* @__PURE__ */ Object.assign({
  "./translations/en.json": At,
  "./translations/nl.json": ks
});
function $s(o) {
  var i;
  return ((o == null ? void 0 : o.language) ?? ((i = o == null ? void 0 : o.locale) == null ? void 0 : i.language) ?? "en").toLowerCase().split(/[-_]/)[0];
}
function g(o, i) {
  var t, a, s;
  const e = ((o == null ? void 0 : o.language) ?? ((t = o == null ? void 0 : o.locale) == null ? void 0 : t.language) ?? "en").toLowerCase().replace(/_/g, "-");
  return ((a = bt[`./translations/${e}.json`]) == null ? void 0 : a[i]) ?? ((s = bt[`./translations/${$s(o)}.json`]) == null ? void 0 : s[i]) ?? At[i];
}
function q(o, i, e) {
  return g(o, i).replace(/\{(\w+)\}/g, (t, a) => a in e ? String(e[a]) : t);
}
const Ee = R`
  border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
`, M = R`
  ${Ee}
  box-shadow: var(--ha-card-box-shadow, none);
`, xs = R`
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
function Rt(o, i = []) {
  const e = o.filter((n) => n.season !== null && n.episode !== null).reduce((n, l) => !n || new Date(l.watched_at).getTime() > new Date(n.watched_at).getTime() ? l : n, void 0);
  if (!e || e.season === null || e.episode === null)
    return { season: 1, episode: 1 };
  const { season: t, episode: a } = e, s = i.find((n) => n.season_number === t), r = i.find((n) => n.season_number === t + 1 && n.episode_count > 0);
  return s && r && s.episode_count > 0 && a === s.episode_count ? { season: r.season_number, episode: 1 } : { season: t, episode: a + 1 };
}
function Mt(o) {
  return {
    ...o,
    media_type: o.reference.media_type,
    external_id: o.reference.external_id.value
  };
}
function _e(o, i = Date.now()) {
  const e = Date.parse(o.fetched_at);
  return !Number.isFinite(e) || i - e >= 720 * 60 * 1e3;
}
function Cs(o, i) {
  return o.callWS({ type: "cinetrack/v1/overview", config_entry_id: i });
}
async function _s(o, i, e) {
  return (await Dt(o, "requests", i, e)).items;
}
async function Ts(o, i, e) {
  return await o.callWS({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: i,
    query: e
  });
}
async function K(o, i, e, t, a) {
  return (await o.callWS({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: i,
    profile_id: e,
    media_type: t,
    external_id: a
  })).status;
}
async function ft(o, i, e, t) {
  return (await o.callWS({
    type: `cinetrack/v1/${t}`,
    config_entry_id: i,
    profile_id: e
  })).items;
}
async function Ss(o, i, e) {
  return (await Dt(o, "history/detailed", i, e)).items;
}
async function wt(o, i, e, t) {
  return (await o.callWS({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: i,
    profile_id: e,
    kind: t
  })).items;
}
async function we(o, i, e, t) {
  return o.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: i,
    profile_id: e,
    media_id: t
  });
}
async function ne(o, i, e, t, a) {
  return o.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: i,
    profile_id: e,
    media_type: t,
    namespace: a.namespace,
    external_id: a.value
  });
}
async function qs(o, i, e, t, a = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: i,
    media_type: e,
    query: t,
    page: a,
    ...o.language ? { language: o.language } : {}
  })).metadata;
}
async function As(o, i, e, t = 1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/discover",
    config_entry_id: i,
    media_type: e,
    page: t
  })).metadata;
}
async function le(o, i, e, t) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: i,
    media_type: e,
    external_id: t,
    ...o.language ? { language: o.language } : {}
  })).metadata;
}
async function ke(o, i, e, t, a = !1) {
  return (await o.callWS({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: i,
    media_type: e,
    external_id: t,
    refresh: a
  })).availability;
}
async function kt(o, i, e, t, a) {
  return T(
    o,
    "request/create",
    i,
    e,
    t,
    { media_id: a }
  );
}
async function $e(o, i, e, t) {
  return o.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: i,
    profile_id: e,
    request_id: t
  });
}
async function Rs(o, i, e, t, a) {
  return o.callWS({
    type: "cinetrack/v1/requests/remove",
    config_entry_id: i,
    profile_id: e,
    expected_revision: t,
    request_id: a
  });
}
async function Dt(o, i, e, t) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t
  });
}
async function T(o, i, e, t, a, s) {
  return o.callWS({
    type: `cinetrack/v1/${i}`,
    config_entry_id: e,
    profile_id: t,
    expected_revision: a,
    ...s
  });
}
function W(o, i = "w342") {
  if (!(!o || !/^\/[A-Za-z0-9._/-]+$/.test(o) || o.includes("..")))
    return `https://image.tmdb.org/t/p/${i}${o}`;
}
function de(o) {
  var e;
  const i = (e = o.external_ids) == null ? void 0 : e.find((t) => t.namespace === "tmdb");
  return { ...o, external_id: i == null ? void 0 : i.value };
}
function ge(o) {
  const i = new Date(o), e = i.getTimezoneOffset() * 6e4;
  return new Date(i.getTime() - e).toISOString().slice(0, 16);
}
function O(o, i) {
  var h, v, d, p;
  const e = o == null ? void 0 : o.locale, t = (e == null ? void 0 : e.date_format) === "system" ? void 0 : (e == null ? void 0 : e.language) ?? (o == null ? void 0 : o.language), a = /^\d{4}-\d{2}-\d{2}$/.test(i), s = a ? "UTC" : (e == null ? void 0 : e.time_zone) === "server" ? (h = o == null ? void 0 : o.config) == null ? void 0 : h.time_zone : void 0, r = new Date(a ? `${i}T00:00:00Z` : i), n = new Intl.DateTimeFormat(t, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: s
  });
  if ((e == null ? void 0 : e.date_format) === "custom" && e.date_format_custom) {
    const b = e.date_format_custom, f = b.match(/YYYY|YY|MM|M|DD|D|[-/. ]/g), _ = f == null ? void 0 : f.filter((x) => /^[YMD]/.test(x)).map((x) => x[0]);
    if ((f == null ? void 0 : f.join("")) === b && (_ == null ? void 0 : _.length) === 3 && new Set(_).size === 3)
      return f.map((x) => {
        const m = x[0] === "Y" ? "year" : x[0] === "M" ? "month" : x[0] === "D" ? "day" : void 0;
        if (!m) return x;
        const k = x === "YY" || x === "MM" || x === "DD" ? "2-digit" : "numeric";
        return new Intl.DateTimeFormat(t, { [m]: k, timeZone: s }).formatToParts(r).find(($) => $.type === m).value;
      }).join("");
  }
  let l = n.format(r);
  if ((e == null ? void 0 : e.date_format) === "DMY" || (e == null ? void 0 : e.date_format) === "MDY" || (e == null ? void 0 : e.date_format) === "YMD") {
    const b = n.formatToParts(r), f = {
      D: (v = b.find((m) => m.type === "day")) == null ? void 0 : v.value,
      M: (d = b.find((m) => m.type === "month")) == null ? void 0 : d.value,
      Y: (p = b.find((m) => m.type === "year")) == null ? void 0 : p.value
    }, _ = e.date_format.split("").map((m) => f[m]);
    let x = 0;
    l = b.map(
      (m) => m.type === "day" || m.type === "month" || m.type === "year" ? _[x++] : m.value
    ).join("");
  }
  return l;
}
function L(o, i, e = !1) {
  var v;
  const t = O(o, i);
  if (e) return t;
  const a = o == null ? void 0 : o.locale, s = (a == null ? void 0 : a.language) ?? (o == null ? void 0 : o.language), r = (a == null ? void 0 : a.time_format) === "system" ? void 0 : s, n = (a == null ? void 0 : a.time_format) === "12" ? !0 : (a == null ? void 0 : a.time_format) === "24" ? !1 : new Intl.DateTimeFormat(r, { hour: "numeric" }).resolvedOptions().hour12, l = (a == null ? void 0 : a.time_zone) === "server" ? (v = o == null ? void 0 : o.config) == null ? void 0 : v.time_zone : void 0, h = new Intl.DateTimeFormat(s, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: n ? "h12" : "h23",
    timeZone: l
  }).format(new Date(i));
  return `${t}, ${h}`;
}
function ue(o, i) {
  if (i)
    try {
      const e = new URL(i);
      if (e.protocol === "https:" && !e.username && !e.password && !e.port && !e.search && !e.hash && (["letterboxd.com", "www.letterboxd.com"].includes(e.hostname) && /^\/film\/[a-zA-Z0-9-]+\/?$/.test(e.pathname) || e.hostname === "boxd.it" && /^\/[a-zA-Z0-9]+$/.test(e.pathname)))
        return e.href;
    } catch {
    }
  return `https://letterboxd.com/search/${encodeURIComponent(o)}/`;
}
class Te extends A {
  constructor() {
    super();
    w(this, "touchPointer", !1);
    this.compact = !1, this.posterOnly = !1, this.posterFailed = !1, this.quickActions = !1, this.preview = !1, this.busy = !1, this.inWatchlist = !1, this.inLibrary = !1, this.seen = !1, this.upcoming = !1;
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
    var l, h, v, d;
    if (!this.media) return u;
    const e = W(this.media.poster_path), t = !!(e && !this.posterFailed), a = this.media.media_type === "movie" ? "mdi:movie-open-outline" : "mdi:television", s = (l = this.media.release_date) == null ? void 0 : l.slice(0, 4), r = (p) => g(this.hass, p), n = this.seen ? "seen" : this.inLibrary ? "library" : this.requestInfo && !this.requestInfo.uncertain ? "request" : this.inWatchlist ? "watchlist" : void 0;
    return this.quickActions ? c`<div class="search-card ${this.preview ? "active" : ""}" @pointerenter=${this.inspect} @focusin=${this.inspect}>
      <div class="poster ${n ? `tracked glow-${n}` : ""}">
        <div class="fallback-icon"><ha-icon icon=${a}></ha-icon></div>
        ${t ? c`<img src=${e} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : u}
        <button class="open-card" type="button" aria-label="${r("View details for")} ${this.media.title}"
          @pointerdown=${(p) => {
      this.touchPointer = p.pointerType === "touch" || p.pointerType === "pen";
    }}
          @click=${this.select}></button>
        <div class="overlay ${this.upcoming ? "upcoming" : ""}" aria-hidden="true">
          ${this.upcoming && this.media.release_date ? c`<p>${r("Releases")} ${O(this.hass, this.media.release_date)}</p>` : s ? c`<p>${s}</p>` : u}
          <h3>${this.media.title}</h3>
          ${this.media.overview ? c`<p class="overview">${this.media.overview}</p>` : u}
        </div>
        <div class="quick-controls">
          <button type="button" class="icon-action watchlist ${this.inWatchlist ? "marked" : ""} ${this.animateAction === "watchlist" ? "celebrate" : ""}" aria-label="${r(this.inWatchlist ? "Remove from watchlist" : "Add to watchlist")}: ${this.media.title}" title=${r(this.inWatchlist ? "Remove from watchlist" : "Add to watchlist")} aria-pressed=${this.inWatchlist} ?disabled=${this.busy} @click=${() => this.quickAction("watchlist")}><ha-icon icon=${this.inWatchlist ? "mdi:bookmark" : "mdi:bookmark-plus-outline"}></ha-icon></button>
          ${this.upcoming ? u : c`
            <button type="button" class="icon-action request ${this.requestInfo ? "marked" : ""} ${(h = this.requestInfo) != null && h.uncertain ? "uncertain" : ""} ${this.animateAction === "request" ? "celebrate" : ""}" aria-label="${this.requestInfo ? this.requestInfo.label : r("Request on Jellyseerr")}: ${this.media.title}" title=${((v = this.requestInfo) == null ? void 0 : v.label) ?? r("Request on Jellyseerr")} ?disabled=${this.busy} @click=${() => this.requestInfo ? this.select() : this.quickAction("request")}><ha-icon icon=${(d = this.requestInfo) != null && d.uncertain ? "mdi:help-circle-outline" : this.requestInfo ? "mdi:check-circle" : "mdi:download-outline"}></ha-icon></button>
            <button type="button" class="log" ?disabled=${this.busy} @click=${() => this.quickAction("log")}><ha-icon icon="mdi:eye-check-outline"></ha-icon>${r("Log viewing")}</button>
          `}
        </div>
      </div>
    </div>` : c`<button type="button" aria-label="${r("View details for")} ${this.media.title}" @click=${this.select}>
      <div class="poster ${this.posterOnly ? "poster-only" : ""} ${this.posterOnly && !t ? "poster-fallback" : ""}">
        <div class="fallback-icon"><ha-icon icon=${a}></ha-icon></div>
        ${t ? c`<img src=${e} alt="${r("Poster for")} ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.posterFailed = !0;
    }}>` : u}
        ${this.posterOnly && t ? c`<span class="media-type" aria-label=${r(this.media.media_type === "movie" ? "Movie" : "TV show")} title=${r(this.media.media_type === "movie" ? "Movie" : "TV show")}><ha-icon icon=${a}></ha-icon></span>` : u}
        ${this.posterOnly && !t ? c`<h3 class="fallback-title">${this.media.title}</h3>` : u}
        ${this.status ? c`<span class="status">${this.status}</span>` : u}
      </div>
      ${this.posterOnly ? u : c`
        <h3>${this.media.title}</h3>
        <p>${r(this.media.media_type === "movie" ? "Movie" : "TV show")}${s ? ` · ${s}` : ""}</p>
        ${!this.compact && this.media.overview ? c`<p class="overview">${this.media.overview}</p>` : u}
      `}
    </button>`;
  }
}
w(Te, "properties", {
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
  inLibrary: { type: Boolean },
  seen: { type: Boolean },
  upcoming: { type: Boolean },
  requestInfo: { attribute: !1 },
  animateAction: { type: String }
}), w(Te, "styles", R`
    :host { display: block; min-width: 0; color: var(--primary-text-color); }
    button { width: 100%; padding: 0; border: 0; text-align: left; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .poster { position: relative; aspect-ratio: 2 / 3; display: grid; place-items: center; overflow: hidden; border-radius: var(--ha-card-border-radius, 12px); background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); ${M} }
    .poster.glow-seen { --glow-color: var(--purple-color, var(--accent-color, var(--primary-color))); }
    .poster.glow-library { --glow-color: var(--green-color, var(--success-color, var(--primary-color))); }
    .poster.glow-request { --glow-color: var(--blue-color, var(--info-color, var(--primary-color))); }
    .poster.glow-watchlist { --glow-color: var(--amber-color, var(--warning-color, var(--primary-color))); }
    .poster.tracked { box-shadow: 0 0 8px 1px color-mix(in srgb, var(--glow-color) 45%, transparent); }
    .poster.tracked::after { content: ""; position: absolute; inset: 0; z-index: 4; border-radius: inherit; box-shadow: inset 0 0 7px 2px color-mix(in srgb, var(--glow-color) 55%, transparent); pointer-events: none; }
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
customElements.get("cinetrack-media-tile") || customElements.define("cinetrack-media-tile", Te);
const Ms = [
  "Terrible",
  "Very Poor",
  "Poor",
  "Below Average",
  "Average",
  "Good",
  "Great",
  "Excellent",
  "Masterpiece"
];
class Se extends A {
  constructor() {
    super();
    w(this, "pointerId", null);
    this.value = null, this.disabled = !1, this.allowClear = !1;
  }
  change(e) {
    this.disabled || e === this.value || (this.value = e, this.dispatchEvent(new CustomEvent("rating-change", {
      detail: { value: e },
      bubbles: !0,
      composed: !0
    })));
  }
  updatePointer(e) {
    const a = e.currentTarget.getBoundingClientRect();
    if (!a.width) return;
    const s = Math.max(0, Math.min(1, (e.clientX - a.left) / a.width));
    this.change(Math.max(1, Math.ceil(s * 20) / 2));
  }
  pointerDown(e) {
    if (this.disabled || !e.isPrimary || e.button !== 0) return;
    this.pointerId = e.pointerId;
    const t = e.currentTarget;
    t.focus(), t.setPointerCapture(e.pointerId), this.updatePointer(e), e.preventDefault();
  }
  pointerMove(e) {
    e.pointerId === this.pointerId && this.updatePointer(e);
  }
  pointerEnd(e) {
    e.pointerId === this.pointerId && (this.pointerId = null);
  }
  keyDown(e) {
    if (this.disabled) return;
    let t;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        t = this.value === null ? 1 : this.value + 0.5;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        t = this.value === null ? 1 : this.value - 0.5;
        break;
      case "Home":
        t = 1;
        break;
      case "End":
        t = 10;
        break;
      case "PageUp":
        t = (this.value ?? 1) + 1;
        break;
      case "PageDown":
        t = (this.value ?? 1) - 1;
        break;
      default:
        return;
    }
    e.preventDefault(), this.change(Math.max(1, Math.min(10, t)));
  }
  render() {
    const e = (a) => g(this.hass, a), t = this.value === null ? e("Not rated") : e(Ms[Math.min(8, Math.floor(this.value) - 1)]);
    return c`
      <div class="heading">${e("Personal rating")}</div>
      <div class="score"><span class="number">${this.value === null ? "—" : this.value.toFixed(1)}</span><span class="out-of">/ 10</span></div>
      <div class="description">${t}</div>
      <div class="film" role="slider" tabindex=${this.disabled ? -1 : 0}
        aria-label=${e("Personal rating")} aria-valuemin="1" aria-valuemax="10"
        aria-valuenow=${this.value ?? 1} aria-valuetext=${this.value === null ? t : `${this.value.toFixed(1)} / 10 · ${t}`}
        aria-disabled=${String(this.disabled)}
        @pointerdown=${this.pointerDown} @pointermove=${this.pointerMove}
        @pointerup=${this.pointerEnd} @pointercancel=${this.pointerEnd}
        @lostpointercapture=${this.pointerEnd} @keydown=${this.keyDown}>
        ${Array.from({ length: 10 }, (a, s) => c`<div class="frame" aria-hidden="true"><div class="fill" style="width: ${Math.max(0, Math.min(1, (this.value ?? 0) - s)) * 100}%"></div></div>`)}
      </div>
      <div class="scale" aria-hidden="true"><span>1.0</span><span>10.0</span></div>
      ${this.allowClear && this.value !== null ? c`<button type="button" ?disabled=${this.disabled} @click=${() => this.change(null)}>${e("Leave rating unchanged")}</button>` : u}
    `;
  }
}
w(Se, "properties", {
  value: { attribute: !1 },
  hass: { attribute: !1 },
  disabled: { type: Boolean },
  allowClear: { type: Boolean }
}), w(Se, "styles", R`
    :host { display: block; min-width: 0; }
    .heading { color: var(--secondary-text-color); font-size: .82rem; }
    .score { display: flex; align-items: baseline; gap: 6px; margin-top: 8px; line-height: 1; }
    .number { font-size: clamp(2.6rem, 8vw, 3.5rem); font-weight: 700; letter-spacing: -.05em; }
    .out-of { color: var(--secondary-text-color); font-size: .9rem; }
    .description { min-height: 1.2em; margin: 7px 0 10px; color: var(--primary-color); font-size: .72rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
    .film { --film-rail: color-mix(in srgb, var(--primary-text-color) 22%, var(--card-background-color)); box-sizing: border-box; position: relative; display: flex; width: 100%; height: 68px; padding: 11px 2px; border: 1px solid var(--divider-color); border-radius: 5px; background: var(--film-rail); cursor: pointer; touch-action: none; user-select: none; }
    .film::before, .film::after { content: ""; position: absolute; left: 3px; right: 3px; height: 6px; background: repeating-linear-gradient(to right, var(--secondary-text-color) 0 5px, transparent 5px 11px); opacity: .8; pointer-events: none; }
    .film::before { top: 2px; }
    .film::after { bottom: 2px; }
    .frame { box-sizing: border-box; flex: 1; min-width: 0; border-right: 2px solid var(--film-rail); background: color-mix(in srgb, var(--secondary-text-color) 12%, var(--card-background-color)); overflow: hidden; }
    .fill { height: 100%; background: var(--primary-color); transition: width 150ms ease; }
    .film:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    .film[aria-disabled="true"] { opacity: .6; cursor: default; }
    .scale { display: flex; justify-content: space-between; margin-top: 5px; color: var(--secondary-text-color); font-size: .72rem; }
    button { margin-top: 8px; padding: 3px 0; border: 0; background: none; color: var(--primary-color); font: inherit; font-size: .82rem; cursor: pointer; }
    @media (prefers-reduced-motion: reduce) { .fill { transition: none; } }
  `);
customElements.get("cinetrack-cine-score") || customElements.define("cinetrack-cine-score", Se);
const Ds = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
class qe extends A {
  constructor() {
    super(), this.busy = !1, this.ratingDraft = null;
  }
  willUpdate(i) {
    var e, t, a, s, r, n;
    if (i.has("local")) {
      const l = i.get("local");
      ((l == null ? void 0 : l.media.id) !== ((e = this.local) == null ? void 0 : e.media.id) || ((t = l == null ? void 0 : l.rating) == null ? void 0 : t.value) !== ((s = (a = this.local) == null ? void 0 : a.rating) == null ? void 0 : s.value)) && (this.ratingDraft = ((n = (r = this.local) == null ? void 0 : r.rating) == null ? void 0 : n.value) ?? null);
    }
  }
  emit(i) {
    this.dispatchEvent(new CustomEvent("tracking-action", {
      detail: i,
      bubbles: !0,
      composed: !0
    }));
  }
  async setRating(i) {
    i.preventDefault(), this.ratingDraft != null && !this.busy && this.emit({ action: "rating", value: this.ratingDraft });
  }
  async recordViewing(i) {
    var n, l, h;
    i.preventDefault();
    const e = i.currentTarget, t = new FormData(e), a = String(t.get("watched_at")), s = String(t.get("season") ?? ""), r = String(t.get("episode") ?? "");
    if (((n = this.media) == null ? void 0 : n.media_type) === "tv" && s === "" != (r === "")) {
      const v = e.querySelectorAll("[name=season], [name=episode]");
      v.forEach((d) => d.setCustomValidity(g(this.hass, "Enter both season and episode, or leave both blank."))), (l = v[0]) == null || l.reportValidity(), v.forEach((d) => d.setCustomValidity(""));
      return;
    }
    this.emit({
      action: "record-viewing",
      watchedAt: new Date(a).toISOString(),
      ...((h = this.media) == null ? void 0 : h.media_type) === "tv" && s !== "" && r !== "" ? { season: Number(s), episode: Number(r) } : {}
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
    var G, U, P, E, D, V, B, Ve, Be, Je, ze, Ne, We, Oe, He, Ge, Ue, Fe, Ye, Qe, Ze, Ke, Xe, et, tt, it, at, st, rt, ot;
    if (!this.media) return u;
    const i = (y) => g(this.hass, y), e = (G = this.metadata) == null ? void 0 : G.summary, t = (e == null ? void 0 : e.title) ?? this.media.title, a = (e == null ? void 0 : e.overview) ?? this.media.overview, s = W((e == null ? void 0 : e.poster_path) ?? this.media.poster_path), r = W((e == null ? void 0 : e.backdrop_path) ?? this.media.backdrop_path, "w500"), n = (U = this.local) == null ? void 0 : U.media.id, l = (e == null ? void 0 : e.release_date) ?? this.media.release_date, h = (e == null ? void 0 : e.reference.external_id.value) ?? this.media.external_id, v = h && /^\d{1,12}$/.test(h) ? `https://www.themoviedb.org/${this.media.media_type}/${h}` : void 0, d = this.media.media_type === "movie" ? !!((P = this.local) != null && P.viewings.length) : !!((E = this.local) != null && E.viewings.some(
      (y) => y.season === null && y.episode === null
    )), p = (D = this.local) == null ? void 0 : D.progress, b = Rt(((V = this.local) == null ? void 0 : V.viewings) ?? [], (B = this.metadata) == null ? void 0 : B.seasons), f = (Ve = this.availability) == null ? void 0 : Ve.providers.some(
      (y) => y.categories.includes("subscription")
    ), _ = (Be = this.availability) == null ? void 0 : Be.providers.some(
      (y) => y.included_in_subscription && y.categories.includes("subscription")
    ), x = this.availability ? _e(this.availability) : !1, m = ((Je = this.availability) == null ? void 0 : Je.providers) ?? [], k = [
      {
        title: i(x ? "Included in your subscriptions (last checked)" : "Included in your subscriptions"),
        providers: m.filter((y) => y.included_in_subscription && y.categories.includes("subscription"))
      },
      {
        title: i("Other subscriptions"),
        providers: m.filter((y) => !y.included_in_subscription && y.categories.includes("subscription"))
      },
      ...[
        ["Free", "free"],
        ["Free with ads", "free_with_ads"],
        ["Rent", "rent"],
        ["Buy", "buy"]
      ].map(([y, ve]) => ({
        title: i(y),
        providers: m.filter((jt) => jt.categories.includes(ve))
      }))
    ], $ = ((ze = this.jellyseerr) == null ? void 0 : ze.local_request_status) ?? ((Ne = this.jellyseerr) == null ? void 0 : Ne.request_status) ?? null, C = ["pending", "approved", "available", "unknown"].includes(
      $ ?? ""
    ), S = {
      pending: i("Pending approval"),
      approved: i("Approved, not yet available"),
      declined: i("Declined"),
      available: i("Available"),
      failed: i("Failed"),
      unknown: i("Outcome not confirmed")
    };
    return c`
      <div class="hero">
        ${r ? c`<img class="backdrop" src=${r} alt="" loading="lazy" referrerpolicy="no-referrer">` : u}
        ${s ? c`<img class="poster" src=${s} alt="${i("Poster for")} ${t}" loading="lazy" referrerpolicy="no-referrer">` : c`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${i(this.media.media_type === "movie" ? "Movie" : "TV show")}${l ? ` · ${l.slice(0, 4)}` : ""}${d ? ` · ${i("Watched")}` : ""}</div>
          <h1>${t}</h1>
          ${(We = this.metadata) != null && We.genres.length ? c`<div class="genres">${this.metadata.genres.map((y) => c`<span class="chip">${y.name}</span>`)}</div>` : u}
          <p>${a || i("No overview is available for this title.")}</p>
          <div class="actions">
            <button class="action ${(Oe = this.local) != null && Oe.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => {
      var y;
      return this.emit({ action: "collection", kind: "library", present: !((y = this.local) != null && y.in_library) });
    }}>
              ${i((He = this.local) != null && He.in_library ? "Remove from library" : "Add to library")}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => {
      var y;
      return this.emit({ action: "collection", kind: "watchlist", present: !((y = this.local) != null && y.in_watchlist) });
    }}>
              ${i((Ge = this.local) != null && Ge.in_watchlist ? "Remove from watchlist" : "Add to watchlist")}
            </button>
          </div>
          <div class="metadata-line">
            ${this.media.media_type === "tv" && p ? c`<span>${i("Currently watching")} · ${i("Season")} ${p.season}, ${i("Episode").toLowerCase()} ${p.episode}</span>` : this.media.media_type === "tv" && !d ? c`<span>${i((Ue = this.local) != null && Ue.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted")}</span>` : u}
            ${this.media.media_type === "tv" && ((Fe = this.local) != null && Fe.viewings.length) ? c`<span>${i("Viewing history recorded · episode sessions do not mark the show watched")}</span>` : u}
            ${v ? c`<a href=${v} target="_blank" rel="noopener noreferrer">${i("View on TMDB ↗")}</a>` : u}
            ${this.media.media_type === "movie" ? c`<a href=${ue(t, (Qe = (Ye = this.local) == null ? void 0 : Ye.viewings.find((y) => y.diary_url)) == null ? void 0 : Qe.diary_url)} target="_blank" rel="noopener noreferrer">${i("Open Letterboxd ↗")}</a>` : u}
          </div>
        </div>
      </div>
      <div class="sections">
        ${this.media.media_type === "movie" ? c`<section aria-label=${i("Letterboxd assisted logging")}>
          <h2>Letterboxd</h2>
          <p class="muted">${i("CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.")}</p>
          <a href=${ue(t, (Ke = (Ze = this.local) == null ? void 0 : Ze.viewings.find((y) => y.diary_url)) == null ? void 0 : Ke.diary_url)} target="_blank" rel="noopener noreferrer">${i("Open Letterboxd ↗")}</a>
        </section>` : u}
        <section class="jellyseerr" aria-label=${i("Jellyseerr request status")}>
          <h2>${i("Media server requests")}</h2>
          ${this.jellyseerrState === "loading" ? c`<p role="status">${i("Checking Jellyseerr…")}</p>` : u}
          ${this.jellyseerrState === "unconfigured" ? c`<p class="muted">${i("Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.")}</p>` : u}
          ${this.jellyseerrState === "error" ? c`<p class="muted" role="alert">${this.jellyseerrError ?? i("Jellyseerr is unavailable. Local CineTrack tracking is unaffected.")}</p>` : u}
          ${this.jellyseerrState === "ready" && ((Xe = this.jellyseerr) != null && Xe.configured) ? c`
              <p class="muted">
                ${i("Library status")}: ${i(this.jellyseerr.library_status === "available" ? "Available" : this.jellyseerr.library_status === "partially_available" ? "Partially available" : this.jellyseerr.library_status === "processing" ? "Being added" : this.jellyseerr.library_status === "pending" ? "Pending in the media server" : this.jellyseerr.library_status === "removed" ? "Previously removed" : "Not in the library")}
              </p>
              ${$ ? c`<p class="muted">${i("Request status")}: ${S[$] ?? i("Unknown")}</p>` : u}
              ${$ === "unknown" ? c`<p class="muted" role="status">${i("CineTrack will reconcile this uncertain request before another submission.")}</p>` : u}
              ${this.jellyseerr.local_request_id ? c`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
      action: "request-refresh",
      requestId: this.jellyseerr.local_request_id
    })}>${i("Refresh request status")}</button>` : u}
              ${!this.jellyseerr.already_in_library && !C ? c`<button class="action primary" ?disabled=${this.busy || !h}
                    @click=${() => this.emit({ action: "request" })}>
                    ${i(this.media.media_type === "movie" ? "Request movie" : "Request TV show")}
                  </button>` : u}
            ` : u}
        </section>
        <section class="availability" aria-label=${i("Streaming availability")}>
          <h2>${i("Where to watch")}</h2>
          <p class="muted availability-status">${i("Region")}: ${((et = this.availability) == null ? void 0 : et.region) ?? i("your configured region")}</p>
          ${this.availabilityState === "loading" ? c`<p role="status">${i("Checking provider availability…")}</p>` : u}
          ${this.availabilityState === "error" ? c`<p class="muted" role="alert">${this.availabilityError ?? i("Availability could not be checked. Try again.")}</p>` : u}
          ${this.availabilityState === "idle" && !h ? c`<p class="muted">${i("This title has no TMDB reference, so availability has not been checked.")}</p>` : u}
          ${this.availabilityState === "ready" && x ? c`<p class="muted availability-status" role="status">${i("Last checked")} ${Number.isNaN(Date.parse(this.availability.fetched_at)) ? i("Unknown") : L(this.hass, this.availability.fetched_at)}. ${i("This availability data may be out of date.")}</p>` : u}
          ${this.availabilityState === "ready" && ((tt = this.availability) != null && tt.providers.length) ? c`
              ${f && !_ ? c`<p class="muted availability-status">${i(x ? "At the last check, subscription services were listed, but none matched your subscriptions." : "Subscription services are available, but none match your subscriptions.")}</p>` : u}
              ${k.filter((y) => y.providers.length).map((y) => c`
                <div class="provider-group">
                  <h3>${y.title}</h3>
                  <ul class="provider-list" aria-label=${y.title}>
                    ${y.providers.map((ve) => this.renderProvider(ve))}
                  </ul>
                </div>`)}
            ` : this.availabilityState === "ready" ? c`<p class="muted">${x ? i("No providers were listed at the last check; refresh to confirm.") : q(this.hass, "No known availability in {region}.", { region: ((it = this.availability) == null ? void 0 : it.region) ?? "" })}</p>` : u}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !h}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${i(this.availabilityState === "ready" ? "Refresh availability" : "Check availability")}
          </button>
          <p class="muted small">${i("Streaming availability data provided by")} <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. ${i("Regional listings can be incomplete or change over time.")}</p>
        </section>
        <section>
          <h2>${i("My personal rating")}</h2>
          ${n ? c`
            <form @submit=${this.setRating}>
              <cinetrack-cine-score .hass=${this.hass} .value=${this.ratingDraft} ?disabled=${this.busy}
                @rating-change=${(y) => {
      this.ratingDraft = y.detail.value;
    }}></cinetrack-cine-score>
              <div class="rating-actions">
                <button class="action primary" ?disabled=${this.busy || this.ratingDraft === null} type="submit"><ha-icon icon="mdi:content-save-outline" aria-hidden="true"></ha-icon>${i((at = this.local) != null && at.rating ? "Update rating" : "Set rating")}</button>
                ${(st = this.local) != null && st.rating ? c`<button class="action destructive" type="button" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}><ha-icon icon="mdi:delete-outline" aria-hidden="true"></ha-icon>${i("Remove rating")}</button>` : u}
              </div>
            </form>
          ` : u}
        </section>
        ${this.media.media_type === "tv" && n ? c`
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
          </section>` : u}
        <section>
          <h2>${i("Record a viewing")}</h2>
          <form @submit=${this.recordViewing}>
            <div class="fields">
              <label>${i("Watched at")}<input name="watched_at" type="datetime-local" required .value=${ge((/* @__PURE__ */ new Date()).toISOString())}></label>
              ${this.media.media_type === "tv" ? c`
                <label>${i("Season")}<input name="season" type="number" min="0" max="10000" .value=${String(b.season)}></label>
                <label>${i("Episode")}<input name="episode" type="number" min="1" max="10000" .value=${String(b.episode)}></label>` : u}
              <button class="action primary" ?disabled=${this.busy} type="submit">${i("Record viewing")}</button>
            </div>
          </form>
        </section>
        ${n ? c`
          <section>
            <h2>${i("Viewing history")}</h2>
            ${(rt = this.local) != null && rt.viewings.length ? c`<div class="history">${this.local.viewings.map((y) => c`<div class="viewing"><span class="small">${y.diary_date ? `${i("Letterboxd diary date")} ${O(this.hass, y.diary_date)}${y.updated_at !== y.created_at ? ` · ${i("Updated viewing")}: ${L(this.hass, y.watched_at)}` : ""}` : L(this.hass, y.watched_at)}${y.diary_rating != null ? ` · ${i("Diary rating")} ${y.diary_rating / 2} / 5` : ""}${y.season !== null ? ` · S${y.season} E${y.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: y.id })}>${i("Remove")}</button></div>`)}</div>` : c`<p class="muted">${i("No viewings recorded.")}</p>`}
          </section>` : u}
      </div>
      ${this.metadata ? c`<section class="credits" aria-label=${i("Cast and crew")}>
        <h2>${i("Cast")}</h2>
        ${this.metadata.cast.length ? c`<ul class="credit-list">${this.metadata.cast.slice(0, 8).map((y) => c`<li><strong>${y.name}</strong>${y.role ? c`<span>${y.role}</span>` : u}</li>`)}</ul>` : c`<p class="muted">${i("No cast information available.")}</p>`}
        ${this.metadata.crew.length ? c`<h2 class="crew-heading">${i("Crew")}</h2><ul class="credit-list">${this.metadata.crew.slice(0, 4).map((y) => c`<li><strong>${y.name}</strong>${y.role ? c`<span>${y.role}</span>` : u}</li>`)}</ul>` : u}
      </section>` : u}
      ${(ot = this.metadata) != null && ot.recommendations.length ? c`<section class="recommended"><h2>${i("Recommended")}</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((y) => c`<cinetrack-media-tile .hass=${this.hass} .media=${Mt(y)} compact></cinetrack-media-tile>`)}</div></section>` : u}
      ${this.metadata ? c`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${Ds} alt="The Movie Database" loading="lazy"></a> · ${i("This product uses the TMDB API but is not endorsed or certified by TMDB.")} ${i("Artwork is loaded from TMDB and may disclose your IP address to its image host.")}</p>` : u}
    `;
  }
  renderProvider(i) {
    const e = W(i.logo_path, "w92");
    return c`<li title=${i.name}>
      ${e ? c`<img class="provider-logo" src=${e} alt=${i.name} loading="lazy" referrerpolicy="no-referrer" @load=${(t) => {
      const a = t.currentTarget;
      a.hidden = !1;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !0);
    }} @error=${(t) => {
      const a = t.currentTarget;
      a.hidden = !0;
      const s = a.nextElementSibling;
      s instanceof HTMLElement && (s.hidden = !1);
    }}>` : u}
      <span class="provider-fallback" ?hidden=${!!e}>${i.name}</span>
    </li>`;
  }
}
w(qe, "properties", {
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
  busy: { type: Boolean },
  ratingDraft: { state: !0 }
}), w(qe, "styles", R`
    :host { display: block; color: var(--primary-text-color); container-type: inline-size; }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .hero { position: relative; overflow: hidden; display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: clamp(20px, 3vw, 36px); padding: clamp(20px, 3vw, 36px); ${M} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
    .backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .14; pointer-events: none; }
    .poster, .hero-copy { position: relative; min-width: 0; }
    .poster { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; ${Ee} background: var(--secondary-background-color, var(--card-background-color)); }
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
    section { ${M} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); padding: 18px; min-width: 0; }
    .credits, .recommended { margin-top: 16px; }
    .credit-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; list-style: none; margin: 0; padding: 0; }
    .credit-list li { min-width: 0; overflow-wrap: anywhere; }
    .credit-list span { display: block; margin-top: 3px; color: var(--secondary-text-color); font-size: .84rem; }
    .crew-heading { margin-top: 24px; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .action { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 8px 12px; }
    .action.primary { border-color: var(--primary-color); background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
    .rating-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    .rating-actions .action { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 40px; }
    .rating-actions ha-icon { --mdc-icon-size: 18px; }
    .rating-actions .destructive { color: var(--error-color, var(--error-state-color, var(--primary-text-color))); }
    .rating-actions .action:disabled { opacity: .55; cursor: default; }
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
customElements.get("cinetrack-media-detail") || customElements.define("cinetrack-media-detail", qe);
class Ae extends A {
  constructor() {
    super(), this.mediaType = "movie", this.failed = !1;
  }
  willUpdate(i) {
    i.has("posterPath") && (this.failed = !1);
  }
  render() {
    const i = W(this.posterPath);
    return c`<div class="poster" aria-hidden="true">
      <ha-icon icon=${this.mediaType === "movie" ? "mdi:movie-open-outline" : "mdi:television"}></ha-icon>
      ${i && !this.failed ? c`<img src=${i} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => {
      this.failed = !0;
    }}>` : u}
    </div>`;
  }
}
w(Ae, "properties", {
  mediaType: { attribute: !1 },
  posterPath: { attribute: !1 },
  failed: { state: !0 }
}), w(Ae, "styles", R`
    :host { display: block; width: 60px; height: 90px; flex: none; }
    .poster { position: relative; display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; ${Ee} border-radius: 6px; background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); box-sizing: border-box; }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 28px; }
  `);
customElements.get("cinetrack-row-poster") || customElements.define("cinetrack-row-poster", Ae);
class Re extends A {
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
    if (!this.item) return u;
    const { viewing: i, media: e, rating: t } = this.item, a = (s) => g(this.hass, s);
    return c`<article>
      <cinetrack-row-poster .mediaType=${e.media_type} .posterPath=${this.posterPath}></cinetrack-row-poster>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: de(e) })}>${e.title}</button>
        <div class="meta">${a(e.media_type === "movie" ? "Movie" : "TV show")} · ${a(this.lastLogged ? "Last logged" : "Logged")}: ${i.diary_date ? `${a("Letterboxd diary date")} ${L(this.hass, i.diary_date, !0)}${i.updated_at !== i.created_at ? ` · ${a("Updated viewing")}: ${L(this.hass, i.watched_at)}` : ""}` : L(this.hass, i.watched_at)}${i.season !== null ? ` · ${a("Season")} ${i.season}, ${a("Episode").toLowerCase()} ${i.episode}` : ""}${t ? ` · ${a("Personal rating")} ${t.value.toFixed(1)} / 10` : ""}${i.diary_rating != null ? ` · ${a("Diary rating")} ${i.diary_rating / 2} / 5` : ""}</div>
        ${e.media_type === "movie" ? c`<a href=${ue(e.title, i.diary_url)} target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>${a("Open Letterboxd to log manually")}</a>` : u}
      </div>
      <div class="actions">
        <button class="action" type="button" aria-label="${a("Edit viewing of")} ${e.title}" title=${a("Edit viewing")} ?disabled=${this.busy} @click=${() => {
      this.editing = !this.editing;
    }}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
        <button class="action" type="button" aria-label="${a("Remove viewing of")} ${e.title}" title=${a("Remove viewing")} ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: i.id })}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
      </div>
      ${this.editing ? c`<form @submit=${this.save}>
        <label>${a("Watched at")}<input name="watched_at" type="datetime-local" required .value=${ge(i.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>${a("Save")}</button>
        <button class="action" type="button" @click=${() => {
      this.editing = !1;
    }}>${a("Cancel")}</button>
      </form>` : u}
    </article>`;
  }
}
w(Re, "properties", {
  item: { attribute: !1 },
  hass: { attribute: !1 },
  posterPath: { attribute: !1 },
  lastLogged: { type: Boolean },
  busy: { type: Boolean },
  editing: { type: Boolean }
}), w(Re, "styles", R`
    :host { display: block; }
    article { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 12px; align-items: center; ${M} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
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
customElements.get("cinetrack-viewing-row") || customElements.define("cinetrack-viewing-row", Re);
class Me extends A {
  constructor() {
    super();
    w(this, "csv", "");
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
    if (window.confirm(q(this.hass, "Import {count} selected diary entries into CineTrack?", { count: a.length }))) {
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
        this.csv = "", this.preview = void 0, this.message = q(this.hass, "Imported {count} viewing sessions. Personal ratings were not changed.", { count: s.count }), this.dispatchEvent(new CustomEvent("diary-imported", {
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
    return c`<section>
      <h2>${e("Import Letterboxd diary")}</h2>
      <p>${e("Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.")}</p>
      <label>${e("Diary CSV")}<input type="file" accept=".csv,text/csv" ?disabled=${this.busy} @change=${this.selectFile}></label>
      ${this.message ? c`<p role="status">${this.message}</p>` : u}
      ${this.preview ? c`<form @submit=${this.importRows}>
        <p>${e("Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.")}</p>
        ${this.preview.rows.map((t) => {
      const a = new Map(t.candidates.map((s) => [s.id, s]));
      return c`<div class="row">
            <strong>${t.title}${t.year ? ` (${t.year})` : ""}</strong>
            <p>${O(this.hass, t.watched_date)}${t.rating !== null ? ` · ${e("Diary rating")} ${t.rating / 2} / 5` : ""}</p>
            <label>${e("Import as")}<select name=${String(t.index)} ?disabled=${this.busy}>
              <option value="skip">${e("Skip")}</option>
              <option value="new" ?disabled=${t.candidates.length > 0}>${e("Create a new movie")}${t.candidates.length ? ` · ${e("review the possible matches")}` : ""}</option>
              ${this.preview.media.map((s) => {
        var r, n;
        return c`<option value=${s.id} ?disabled=${((r = a.get(s.id)) == null ? void 0 : r.duplicate) ?? !1}>${s.title}${a.has(s.id) ? ` · ${e("possible match")}` : ""}${(n = a.get(s.id)) != null && n.duplicate ? ` · ${e("already viewed on this date")}` : ""}</option>`;
      })}
            </select></label>
          </div>`;
    })}
        <button type="submit" ?disabled=${this.busy}>${e("Confirm selected imports")}</button>
      </form>` : u}
    </section>`;
  }
}
w(Me, "properties", {
  hass: { attribute: !1 },
  entryId: { attribute: !1 },
  profileId: { attribute: !1 },
  preview: { state: !0 },
  busy: { state: !0 },
  message: { state: !0 }
}), w(Me, "styles", R`
    :host { display: block; color: var(--primary-text-color); }
    section { ${M} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 18px; margin-bottom: 20px; }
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
customElements.get("cinetrack-letterboxd-import") || customElements.define("cinetrack-letterboxd-import", Me);
class De extends A {
  constructor() {
    super();
    w(this, "now", ge((/* @__PURE__ */ new Date()).toISOString()));
    this.busy = !1, this.result = "form", this.message = "";
  }
  firstUpdated() {
    this.shadowRoot.querySelector("dialog").showModal();
  }
  close() {
    this.busy || this.dispatchEvent(new CustomEvent("quick-close", { bubbles: !0, composed: !0 }));
  }
  submit(e) {
    var v, d;
    if (e.preventDefault(), this.busy) return;
    const t = e.currentTarget, a = new FormData(t), s = String(a.get("watched_at") ?? ""), r = String(a.get("season") ?? ""), n = String(a.get("episode") ?? "");
    if (r === "" != (n === "")) {
      const p = t.querySelector(r === "" ? '[name="season"]' : '[name="episode"]');
      p.setCustomValidity(g(this.hass, "Enter both season and episode, or leave both blank.")), p.reportValidity(), p.setCustomValidity("");
      return;
    }
    const l = new Date(s);
    if (!s || !Number.isFinite(l.getTime())) {
      (v = t.querySelector('[name="watched_at"]')) == null || v.reportValidity();
      return;
    }
    const h = (d = t.querySelector("cinetrack-cine-score")) == null ? void 0 : d.value;
    this.dispatchEvent(new CustomEvent("quick-log-save", {
      detail: {
        watchedAt: l.toISOString(),
        ...h != null ? { rating: h } : {},
        ...r !== "" ? { season: Number(r), episode: Number(n) } : {}
      },
      bubbles: !0,
      composed: !0
    }));
  }
  render() {
    var t, a;
    const e = (s) => g(this.hass, s);
    return c`<dialog aria-labelledby="quick-log-title" @cancel=${(s) => {
      s.preventDefault(), this.close();
    }}>
      <h2 id="quick-log-title">${this.result === "form" ? `${e("Log")} ${this.media.title}` : e(this.result === "saved" ? "Viewing saved" : "Viewing not confirmed")}</h2>
      ${this.message ? c`<p role="status">${this.message}</p>` : u}
      ${this.result === "form" ? c`<form @submit=${this.submit}>
        <label>${e("Watched at")}<input name="watched_at" type="datetime-local" required .value=${this.now} ?disabled=${this.busy}></label>
        <cinetrack-cine-score .hass=${this.hass} ?disabled=${this.busy} allowClear></cinetrack-cine-score>
        <p>${e("Choosing a rating replaces any existing personal rating for this title.")}</p>
        ${this.media.media_type === "tv" ? c`<div class="episodes">
          <label>${e("Season")}<input name="season" type="number" min="0" max="10000" .value=${String(((t = this.suggestedEpisode) == null ? void 0 : t.season) ?? 1)} ?disabled=${this.busy}></label>
          <label>${e("Episode")}<input name="episode" type="number" min="1" max="10000" .value=${String(((a = this.suggestedEpisode) == null ? void 0 : a.episode) ?? 1)} ?disabled=${this.busy}></label>
        </div><p>${e("Enter both to log an episode, or leave both blank to log the whole show.")}</p>` : u}
        <div class="actions">
          <button type="submit" class="primary" ?disabled=${this.busy}>${e(this.busy ? "Saving…" : "Save viewing")}</button>
          <button type="button" ?disabled=${this.busy} @click=${this.close}>${e("Cancel")}</button>
        </div>
      </form>` : c`
        ${this.result === "saved" && this.media.media_type === "movie" ? c`
          <p>${e("Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.")}</p>
          <div class="actions"><a class="link primary" href=${ue(this.media.title)} target="_blank" rel="noopener noreferrer">${e("Open Letterboxd ↗")}</a><button type="button" @click=${this.close}>${e("Done")}</button></div>
        ` : c`<button type="button" @click=${this.close}>${e("Done")}</button>`}
      `}
    </dialog>`;
  }
}
w(De, "properties", {
  media: { attribute: !1 },
  hass: { attribute: !1 },
  busy: { type: Boolean },
  result: { type: String },
  message: { type: String },
  suggestedEpisode: { attribute: !1 }
}), w(De, "styles", R`
    dialog { width: min(440px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; box-sizing: border-box; ${M} border-radius: var(--ha-card-border-radius, 12px); padding: 22px; background: var(--card-background-color); color: var(--primary-text-color); font: inherit; }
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
customElements.get("cinetrack-quick-log") || customElements.define("cinetrack-quick-log", De);
const xe = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" },
  { id: "credits", label: "About & credits", icon: "mdi:information-outline" }
], js = {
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
}, X = "This product uses the TMDB API but is not endorsed or certified by TMDB.", ee = new URL("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%20viewBox='0%200%20423.04%2035.4'%3e%3cdefs%3e%3cstyle%3e.cls-1{fill:url(%23linear-gradient);}%3c/style%3e%3clinearGradient%20id='linear-gradient'%20y1='17.7'%20x2='423.04'%20y2='17.7'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20offset='0'%20stop-color='%2390cea1'/%3e%3cstop%20offset='0.56'%20stop-color='%233cbec9'/%3e%3cstop%20offset='1'%20stop-color='%2300b3e5'/%3e%3c/linearGradient%3e%3c/defs%3e%3ctitle%3eAsset%201%3c/title%3e%3cg%20id='Layer_2'%20data-name='Layer%202'%3e%3cg%20id='Layer_1-2'%20data-name='Layer%201'%3e%3cpath%20class='cls-1'%20d='M227.5,0h8.9l8.75,23.2h.1L254.15,0h8.35L247.9,35.4h-6.25Zm46.6,0h7.8V35.4h-7.8Zm22.2,0h24.05V7.2H304.1v6.6h15.35V21H304.1v7.2h17.15v7.2H296.3Zm55,0H363a33.54,33.54,0,0,1,8.07,1A18.55,18.55,0,0,1,377.75,4a15.1,15.1,0,0,1,4.52,5.53A18.5,18.5,0,0,1,384,17.8a16.91,16.91,0,0,1-1.63,7.58,16.37,16.37,0,0,1-4.37,5.5,19.52,19.52,0,0,1-6.35,3.37A24.59,24.59,0,0,1,364,35.4H351.29Zm7.81,28.2h4a21.57,21.57,0,0,0,5-.55,10.87,10.87,0,0,0,4-1.83,8.69,8.69,0,0,0,2.67-3.34,11.92,11.92,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9,9,0,0,0-2.62-3.18,11.68,11.68,0,0,0-3.88-1.88,17.43,17.43,0,0,0-4.67-.62h-4.6ZM395.24,0h13.2a34.42,34.42,0,0,1,4.63.32,12.9,12.9,0,0,1,4.17,1.3,7.88,7.88,0,0,1,3,2.73A8.34,8.34,0,0,1,421.39,9a7.42,7.42,0,0,1-1.67,5,9.28,9.28,0,0,1-4.43,2.82v.1a10,10,0,0,1,3.18,1,8.38,8.38,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.42,9.42,0,0,1-3.1,3,13.38,13.38,0,0,1-4.27,1.65,23.11,23.11,0,0,1-4.73.5h-14.5ZM403,14.15h5.65a8.16,8.16,0,0,0,1.78-.2A4.78,4.78,0,0,0,412,13.3a3.34,3.34,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8,3.22,3.22,0,0,0-.47-1.82,3.33,3.33,0,0,0-1.23-1.13,5.77,5.77,0,0,0-1.7-.58,10.79,10.79,0,0,0-1.85-.17H403Zm0,14.65h7a8.91,8.91,0,0,0,1.83-.2,4.78,4.78,0,0,0,1.67-.7,4,4,0,0,0,1.23-1.3,3.71,3.71,0,0,0,.47-2,3.13,3.13,0,0,0-.62-2A4,4,0,0,0,413,21.45,7.83,7.83,0,0,0,411,20.9a15.12,15.12,0,0,0-2.05-.15H403Zm-199,6.53H205a17.66,17.66,0,0,0,17.66-17.66h0A17.67,17.67,0,0,0,205,0h-.91A17.67,17.67,0,0,0,186.4,17.67h0A17.66,17.66,0,0,0,204.06,35.33ZM10.1,6.9H0V0H28V6.9H17.9V35.4H10.1ZM39,0h7.8V13.2H61.9V0h7.8V35.4H61.9V20.1H46.75V35.4H39ZM80.2,0h24V7.2H88v6.6h15.35V21H88v7.2h17.15v7.2h-25Zm55,0H147l8.15,23.1h.1L163.45,0H175.2V35.4h-7.8V8.25h-.1L158,35.4h-5.95l-9-27.15H143V35.4h-7.8Z'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e", import.meta.url).href;
class je extends A {
  constructor() {
    super();
    w(this, "requestId", 0);
    w(this, "collectionArtworkRequestId", 0);
    w(this, "searchRequestId", 0);
    w(this, "searchTimer");
    w(this, "animationTimer");
    w(this, "requestCheckGeneration", 0);
    w(this, "jellyseerrUnconfigured", !1);
    w(this, "detailRequestId", 0);
    w(this, "availabilityRequestId", 0);
    w(this, "availabilityCheckIds", /* @__PURE__ */ new Map());
    w(this, "availabilityServerCheckIds", /* @__PURE__ */ new Map());
    w(this, "connection");
    w(this, "connected");
    w(this, "sessionGeneration", 0);
    w(this, "userId");
    w(this, "metadataLanguage");
    w(this, "entryId");
    w(this, "profileId");
    this.narrow = !1, this.section = "overview", this.state = "loading", this.library = [], this.watchlist = [], this.collectionArtwork = {}, this.collectionRefreshBusy = !1, this.history = [], this.recentLibrary = [], this.recentWatchlist = [], this.suggestions = [], this.detailState = "loading", this.notice = "", this.busy = !1, this.discoverQuery = "", this.discoverType = "movie", this.searchPage = 1, this.searchState = "idle", this.searchError = "", this.filterType = "all", this.filterStatus = "all", this.filterQuery = "", this.sortOrder = "recent", this.historyBusy = !1, this.availabilityMedia = [], this.availabilityState = "loading", this.availabilityChecks = {}, this.availabilityServerChecks = {}, this.availabilityFilter = "all", this.availabilityQuery = "", this.selectedAvailabilityState = "idle", this.requests = [], this.jellyseerrQuery = "", this.jellyseerrSearchResults = [], this.jellyseerrSearchState = "idle", this.jellyseerrSearchError = "", this.selectedJellyseerrState = "idle", this.quickLogResult = "form", this.quickLogMessage = "", this.requestChecks = {};
  }
  updated() {
    var l, h, v, d, p, b, f;
    const e = (l = this.hass) == null ? void 0 : l.connection, t = (h = this.hass) == null ? void 0 : h.connected, a = (d = (v = this.panel) == null ? void 0 : v.config) == null ? void 0 : d.config_entry_id, s = (b = (p = this.hass) == null ? void 0 : p.user) == null ? void 0 : b.id, r = (f = this.hass) == null ? void 0 : f.language, n = this.metadataLanguage !== r;
    this.metadataLanguage = r, e !== this.connection || t !== this.connected || s !== this.userId || a !== this.entryId ? (this.sessionGeneration++, this.requestId++, this.detailRequestId++, this.availabilityRequestId++, this.overview = void 0, this.profileId = void 0, this.history = [], this.suggestions = [], this.selected = void 0, this.localDetails = void 0, this.quickLogMedia = void 0, this.quickLogMessage = "", this.notice = "", this.busy = !1, this.historyBusy = !1, this.cancelPendingSearch(), this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, this.connection = e, this.connected = t, this.userId = s, this.entryId = a, this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() ? this.search() : this.state === "ready" && this.section === "discover" && this.loadDiscover();
    })) : n && this.hass && a && this.state === "ready" && (this.selected ? this.openMedia(this.selected) : this.section === "discover" && this.discoverQuery.trim() ? this.search() : this.section === "overview" && this.loadSuggestions(this.hass, a, this.history));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.sessionGeneration++, this.busy = !1, this.historyBusy = !1, this.requestId++, this.availabilityRequestId++, this.detailRequestId++, this.cancelPendingSearch(), this.requestCheckGeneration++, this.animationTimer && clearTimeout(this.animationTimer);
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.loadWorkspace().then(() => {
      this.state === "ready" && this.section === "discover" && this.discoverQuery.trim() && this.searchState === "loading" ? this.search() : this.state === "ready" && this.section === "discover" && !this.discoverQuery.trim() && this.loadDiscover();
    });
  }
  async loadWorkspace(e = !1) {
    var r, n, l, h;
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
      const v = await Cs(a, s), d = v.profile.id, [p, b, f, _, x, m] = await Promise.all([
        ft(a, s, d, "library"),
        ft(a, s, d, "watchlist"),
        Ss(a, s, d),
        wt(a, s, d, "library"),
        wt(a, s, d, "watchlist"),
        _s(a, s, d)
      ]);
      if (t !== this.requestId || !this.isConnected) return;
      this.overview = v, this.profileId = d, this.library = p, this.watchlist = b, this.history = f, this.recentLibrary = _, this.recentWatchlist = x, this.requests = m, this.state = "ready", this.section === "overview" ? (this.loadCollectionArtwork(a, s, this.overviewMedia()), this.loadSuggestions(a, s, f)) : this.section === "library" || this.section === "watchlist" ? this.loadCollectionArtwork(
        a,
        s,
        this.section === "library" ? p : b
      ) : (this.section === "history" || this.section === "requests") && this.loadCollectionArtwork(
        a,
        s,
        this.section === "history" ? f.map((k) => k.media) : m.map((k) => k.media)
      ), this.section === "availability" && this.loadAvailabilityItems(a, s, d), this.section === "discover" && !this.discoverQuery.trim() && this.loadDiscover();
    } catch {
      if (t !== this.requestId || !this.isConnected) return;
      e && ((l = this.hass) != null && l.connected) ? this.notice = `${this.notice ? `${this.notice} ` : ""}${g(this.hass, "Could not refresh CineTrack data. Try refreshing again.")}` : this.state = (h = this.hass) != null && h.connected ? "error" : "offline";
    }
  }
  async loadSuggestions(e, t, a) {
    var l, h, v;
    const s = this.requestId, r = (l = a == null ? void 0 : a[0]) == null ? void 0 : l.media, n = r == null ? void 0 : r.external_ids.find((d) => d.namespace === "tmdb");
    if (!r || !n) {
      this.suggestions = [];
      return;
    }
    try {
      const d = await le(e, t, r.media_type, n.value);
      s === this.requestId && this.section === "overview" && this.isConnected && e.language === ((h = this.hass) == null ? void 0 : h.language) && (this.suggestions = d.recommendations);
    } catch {
      s === this.requestId && e.language === ((v = this.hass) == null ? void 0 : v.language) && (this.suggestions = []);
    }
  }
  navigate(e) {
    var t, a, s, r, n, l, h, v;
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
      if (this.state === "ready" && e === "discover" && !this.discoverQuery.trim() && this.loadDiscover(), this.state === "ready" && (e === "history" || e === "requests")) {
        const d = this.hass, p = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id;
        d && p && this.loadCollectionArtwork(
          d,
          p,
          e === "history" ? this.history.map((b) => b.media) : this.requests.map((b) => b.media)
        );
      }
      if (this.state === "ready" && e === "availability") {
        const d = this.hass, p = (v = (h = this.panel) == null ? void 0 : h.config) == null ? void 0 : v.config_entry_id;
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
      (n) => !Object.prototype.hasOwnProperty.call(this.collectionArtwork, n.id) && n.external_ids.some((l) => l.namespace === "tmdb")
    );
    for (let n = 0; n < r.length; n += 6) {
      const l = await Promise.all(
        r.slice(n, n + 6).map(async (h) => {
          var d;
          const v = (d = h.external_ids.find((p) => p.namespace === "tmdb")) == null ? void 0 : d.value;
          if (!v) return [h.id, null];
          try {
            const p = await le(e, t, h.media_type, v);
            return [h.id, p.summary.poster_path];
          } catch {
            return [h.id, null];
          }
        })
      );
      if (s !== this.collectionArtworkRequestId || !this.isConnected) return;
      this.collectionArtwork = {
        ...this.collectionArtwork,
        ...Object.fromEntries(l)
      };
    }
  }
  collectionMediaCard(e) {
    const t = this.collectionArtwork[e.id];
    return {
      ...de(e),
      ...t ? { poster_path: t } : {}
    };
  }
  openSidebar() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  async openMedia(e) {
    var l, h, v;
    this.previewKey = void 0, this.selected = e, this.localDetails = void 0, this.metadataDetails = void 0, this.selectedAvailability = void 0, this.selectedAvailabilityError = void 0, this.selectedAvailabilityState = "idle", this.selectedJellyseerr = void 0, this.selectedJellyseerrError = void 0, this.selectedJellyseerrState = "idle", this.notice = "", this.detailState = "loading";
    const t = ++this.detailRequestId, a = this.hass, s = (h = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : h.config_entry_id, r = this.profileId;
    if (!a || !s || !r || !a.connected) {
      this.detailState = "error";
      return;
    }
    const n = ((v = e.external_ids) == null ? void 0 : v.find((d) => d.namespace === "tmdb")) ?? (e.external_id ? { namespace: "tmdb", value: e.external_id } : void 0);
    try {
      let d = e.id;
      if (!d && n) {
        const C = await ne(a, s, r, e.media_type, n);
        C.media && (d = C.media.id);
      }
      const p = d ? we(a, s, r, d) : Promise.resolve(void 0), b = n ? le(a, s, e.media_type, n.value).catch(() => {
      }) : Promise.resolve(void 0), f = n ? ke(a, s, e.media_type, n.value).then((C) => ({ availability: C })).catch(() => ({ error: g(this.hass, "Availability could not be checked. Try refreshing.") })) : Promise.resolve({}), _ = n ? K(
        a,
        s,
        r,
        e.media_type,
        n.value
      ).then((C) => ({ status: C })).catch(() => ({ error: g(this.hass, "Jellyseerr is unavailable. Local CineTrack tracking is unaffected.") })) : Promise.resolve({}), [x, m, k, $] = await Promise.all([
        p,
        b,
        f,
        _
      ]);
      if (t !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = x, this.metadataDetails = m, k.availability ? (this.selectedAvailability = k.availability, this.selectedAvailabilityState = "ready") : k.error && (this.selectedAvailabilityError = k.error, this.selectedAvailabilityState = "error"), $.status ? (this.selectedJellyseerr = $.status, this.selectedJellyseerrState = $.status.configured ? "ready" : "unconfigured") : $.error && (this.selectedJellyseerrError = $.error, this.selectedJellyseerrState = "error"), this.detailState = "ready", n && !m && (this.notice = g(this.hass, "TMDB details are unavailable. Your local tracking data is still available."));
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
    }, 350))) : this.loadDiscover();
  }
  changeDiscoverType(e) {
    this.discoverType !== e && (this.discoverType = e, this.discoverQuery.trim() ? this.search() : this.loadDiscover());
  }
  async refreshDiscover() {
    this.requestCheckGeneration++, this.requestChecks = {}, this.jellyseerrUnconfigured = !1, await Promise.all([
      this.loadWorkspace(!0),
      this.discoverQuery.trim() ? this.search() : this.loadDiscover()
    ]);
  }
  async loadDiscover(e = 1) {
    var n, l;
    this.cancelPendingSearch();
    const t = this.searchRequestId, a = this.hass, s = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id;
    if (!a || !s || !a.connected) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.previewKey = void 0, this.searchError = "", this.searchPage = e;
    const r = this.discoverType;
    try {
      const h = await As(a, s, r, e);
      if (t !== this.searchRequestId || !this.isConnected) return;
      this.searchResults = h, this.searchState = "ready";
    } catch {
      if (t !== this.searchRequestId || !this.isConnected) return;
      this.searchError = "TMDB discovery failed. Check your connection and try again.", this.searchState = "error";
    }
  }
  async search(e, t = 1) {
    var h, v;
    e == null || e.preventDefault(), this.cancelPendingSearch();
    const a = this.searchRequestId, s = this.discoverQuery.trim(), r = this.hass, n = (v = (h = this.panel) == null ? void 0 : h.config) == null ? void 0 : v.config_entry_id;
    if (!s) return this.loadDiscover(t);
    if (!r || !n || !r.connected) {
      this.searchResults = void 0, this.searchState = "idle";
      return;
    }
    this.searchState = "loading", this.previewKey = void 0, this.searchError = "", this.searchPage = t;
    const l = this.discoverType;
    try {
      const d = await qs(r, n, l, s, t);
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
      const l = await Ts(a, s, t);
      this.jellyseerrSearchResults = l.items, this.jellyseerrSearchState = l.configured ? "ready" : "unconfigured";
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
        const n = await $e(t, a, this.profileId, e);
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
    if (!(!t || !a || !s || !this.overview || this.busy) && window.confirm(q(this.hass, "Cancel the request for {title} in Jellyseerr and remove its CineTrack record? This may affect other users.", { title: e.media.title }))) {
      this.busy = !0;
      try {
        await Rs(t, a, s, this.overview.revision, e.request.id), this.notice = g(this.hass, "The request was removed from Jellyseerr and CineTrack."), this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0);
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
    return !Number.isFinite(a.getTime()) || a.toISOString().slice(0, 10) !== t ? !1 : t > ge((/* @__PURE__ */ new Date()).toISOString()).slice(0, 10);
  }
  matchesMedia(e, t) {
    return e.media_type === t.media_type && (e.id === t.id || !!(t.external_id && e.external_ids.some(
      (a) => a.namespace === "tmdb" && a.value === t.external_id
    )));
  }
  isWatched(e) {
    return this.history.some((t) => this.matchesMedia(t.media, e) && (e.media_type === "movie" || t.viewing.season === null && t.viewing.episode === null));
  }
  latestViewing(e) {
    let t;
    for (const a of this.history)
      this.matchesMedia(a.media, e) && (!t || Date.parse(a.viewing.watched_at) > Date.parse(t.viewing.watched_at)) && (t = a);
    return t;
  }
  requestStatusLabel(e) {
    const a = {
      pending: "pending",
      approved: "approved",
      declined: "declined",
      available: "available",
      failed: "failed",
      unknown: "unknown",
      "partially available": "partially available",
      "being added": "being added",
      "pending in media server": "pending in media server"
    }[e];
    return a ? g(this.hass, a) : e;
  }
  requestInfo(e) {
    const t = this.requestChecks[this.mediaKey(e)], a = this.requests.find((n) => n.request.provider === "jellyseerr" && this.matchesMedia(n.media, e));
    let s, r = !1;
    if (t && typeof t != "string" && t.configured ? t.local_request_status === "unknown" ? (s = "unknown", r = !0) : t.library_status === "available" ? s = "available" : t.library_status === "partially_available" ? s = "partially available" : t.request_status && t.request_status !== "declined" ? s = t.request_status : t.library_status === "processing" || t.library_status === "pending" ? s = t.library_status === "processing" ? "being added" : "pending in media server" : (s = t.local_request_status, r = !!s) : (s = a == null ? void 0 : a.request.status, r = !!s), s && !["declined", "failed"].includes(s))
      return { label: `${r ? g(this.hass, "Last CineTrack request") : "Jellyseerr"}: ${this.requestStatusLabel(s)}`, uncertain: s === "unknown" };
    if (t === "error") return { label: g(this.hass, "Jellyseerr status unavailable"), uncertain: !0 };
  }
  async inspectMedia(e) {
    var h, v;
    const { media: t } = e.detail, a = this.mediaKey(t), s = this.hass, r = (v = (h = this.panel) == null ? void 0 : h.config) == null ? void 0 : v.config_entry_id, n = this.profileId;
    if (this.isUpcoming(t) || !t.external_id || !(s != null && s.connected) || !r || !n || this.jellyseerrUnconfigured || this.requestChecks[a]) return;
    const l = this.requestCheckGeneration;
    this.requestChecks = { ...this.requestChecks, [a]: "loading" };
    try {
      let d = await K(s, r, n, t.media_type, t.external_id);
      if (l !== this.requestCheckGeneration || !this.isConnected) return;
      if (d.configured && d.local_request_id && !d.request_status) {
        const p = await $e(s, r, n, d.local_request_id);
        if (l !== this.requestCheckGeneration || !this.isConnected) return;
        p.changed && (await this.loadWorkspace(!0), d = await K(s, r, n, t.media_type, t.external_id));
      }
      if (l !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [a]: d }, d.configured || (this.jellyseerrUnconfigured = !0);
    } catch {
      if (l !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [a]: "error" }, this.notice = g(this.hass, "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.");
    }
  }
  celebrateQuickAction(e, t) {
    this.animationTimer && clearTimeout(this.animationTimer), this.animatedQuickAction = { key: this.mediaKey(e), action: t }, this.animationTimer = setTimeout(() => {
      this.animatedQuickAction = void 0;
    }, 700);
  }
  async handleQuickAction(e) {
    var p, b, f, _, x, m, k;
    const { media: t, action: a } = e.detail;
    if (this.busy || a !== "watchlist" && this.isUpcoming(t)) return;
    if (a === "log") {
      let $ = "";
      if (t.media_type === "tv") {
        const C = this.hass, S = (b = (p = this.panel) == null ? void 0 : p.config) == null ? void 0 : b.config_entry_id, G = this.profileId;
        if (!(C != null && C.connected) || !S || !G) {
          this.notice = g(this.hass, "Home Assistant is disconnected. Reconnect and try again.");
          return;
        }
        const U = this.sessionGeneration;
        this.busy = !0;
        try {
          let P = t.id;
          const E = ((f = t.external_ids) == null ? void 0 : f.find((B) => B.namespace === "tmdb")) ?? (t.external_id ? { namespace: "tmdb", value: t.external_id } : void 0);
          !P && E && (P = (_ = (await ne(C, S, G, t.media_type, E)).media) == null ? void 0 : _.id);
          const D = P ? await we(C, S, G, P) : void 0;
          let V;
          if (E && (D != null && D.viewings.some((B) => B.season !== null)))
            try {
              V = await le(C, S, t.media_type, E.value);
            } catch {
              $ = g(this.hass, "TMDB details are unavailable. Your local tracking data is still available.");
            }
          if (U !== this.sessionGeneration) return;
          this.quickLogEpisode = Rt((D == null ? void 0 : D.viewings) ?? [], V == null ? void 0 : V.seasons);
        } catch {
          if (U !== this.sessionGeneration) return;
          this.notice = g(this.hass, "Could not prepare this title for logging. Check the connection and try again.");
          return;
        } finally {
          U === this.sessionGeneration && (this.busy = !1);
        }
      }
      this.quickLogMedia = t, this.quickLogResult = "form", this.quickLogMessage = $;
      return;
    }
    const s = this.hass, r = (m = (x = this.panel) == null ? void 0 : x.config) == null ? void 0 : m.config_entry_id, n = this.profileId;
    if (!s || !r || !n || !s.connected) {
      this.notice = g(this.hass, "Home Assistant is disconnected. Reconnect and try again.");
      return;
    }
    const l = this.sessionGeneration;
    this.busy = !0, this.notice = "";
    let h = !1, v = !1;
    const d = a === "watchlist" ? this.watchlist.find(($) => this.matchesMedia($, t)) : void 0;
    try {
      if (a === "request") {
        if (!t.external_id) throw new Error("Missing TMDB reference");
        const C = await K(s, r, n, t.media_type, t.external_id);
        if (l !== this.sessionGeneration) return;
        if (!C.configured) {
          this.notice = g(this.hass, "Jellyseerr is not configured. Configure it in CineTrack options to request titles.");
          return;
        }
      }
      let $;
      if (d) {
        if (!t.external_id) throw new Error("Missing TMDB reference");
        const C = await ne(s, r, n, t.media_type, {
          namespace: "tmdb",
          value: t.external_id
        });
        if (!C.media || C.media.id !== d.id) throw new Error("Watchlist changed");
        $ = { mediaId: C.media.id, revision: C.revision };
      } else
        $ = await this.resolveLocalMedia(s, r, n, t);
      if (l !== this.sessionGeneration) return;
      if (a === "watchlist") {
        if (await T(s, d ? "collection/remove" : "watchlist/add", r, n, $.revision, {
          media_id: $.mediaId,
          ...d ? { kind: "watchlist" } : {}
        }), l !== this.sessionGeneration) return;
        this.notice = q(this.hass, d ? "{title} was removed from your watchlist." : "{title} is on your watchlist.", { title: t.title }), v = !0;
      } else {
        h = !0;
        const C = await kt(s, r, n, $.revision, $.mediaId);
        if (l !== this.sessionGeneration) return;
        const S = ((k = C.value) == null ? void 0 : k.status) ?? "unknown";
        this.notice = S === "unknown" ? g(this.hass, "The request outcome is unknown. Check Requests and refresh its status before trying again.") : q(this.hass, "Jellyseerr request status for {title}: {status}.", { title: t.title, status: this.requestStatusLabel(S) }), v = ["pending", "approved", "available"].includes(S);
      }
      if (this.requestCheckGeneration++, this.requestChecks = {}, await this.loadWorkspace(!0), l !== this.sessionGeneration) return;
      v && this.celebrateQuickAction(t, a);
    } catch {
      if (l !== this.sessionGeneration) return;
      this.notice = g(this.hass, a === "request" ? h ? "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying." : "Jellyseerr could not be reached or the title could not be prepared. No request was submitted." : "Could not update your watchlist. Refresh and try again.");
    } finally {
      l === this.sessionGeneration && (this.busy = !1);
    }
  }
  async saveQuickLog(e) {
    var d, p;
    const t = this.quickLogMedia, a = this.hass, s = (p = (d = this.panel) == null ? void 0 : d.config) == null ? void 0 : p.config_entry_id, r = this.profileId;
    if (!t || !a || !s || !r || this.busy) return;
    const n = this.sessionGeneration, l = e.detail;
    this.busy = !0, this.quickLogMessage = "";
    let h = !1, v = !1;
    try {
      const b = await this.resolveLocalMedia(a, s, r, t);
      if (n !== this.sessionGeneration) return;
      const f = await we(a, s, r, b.mediaId);
      if (n !== this.sessionGeneration) return;
      h = !0;
      const _ = await T(a, "viewing/record", s, r, f.revision, {
        media_id: b.mediaId,
        watched_at: l.watchedAt,
        ...l.season !== void 0 ? { season: l.season, episode: l.episode } : {}
      });
      if (n !== this.sessionGeneration) return;
      if (v = !0, this.quickLogResult = "saved", this.quickLogMessage = g(this.hass, "Viewing saved in CineTrack."), l.rating !== void 0) {
        if (await T(a, f.rating ? "rating/update" : "rating/set", s, r, _.revision, {
          media_id: b.mediaId,
          value: l.rating
        }), n !== this.sessionGeneration) return;
        this.quickLogMessage = g(this.hass, "Viewing and personal rating saved in CineTrack.");
      }
      await this.loadWorkspace();
    } catch {
      if (n !== this.sessionGeneration) return;
      v ? (this.quickLogMessage = g(this.hass, "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again."), await this.loadWorkspace()) : h ? (this.quickLogResult = "uncertain", this.quickLogMessage = g(this.hass, "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.")) : this.quickLogMessage = g(this.hass, "Could not prepare this title for logging. Check the connection and try again.");
    } finally {
      n === this.sessionGeneration && (this.busy = !1);
    }
  }
  async handleTrackingAction(e) {
    var l, h, v, d, p, b, f, _, x;
    const t = e.detail;
    if (!t || !this.selected || this.busy) return;
    const a = this.sessionGeneration;
    if (t.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (t.action === "request-refresh") {
      const m = t.requestId, k = this.hass, $ = (h = (l = this.panel) == null ? void 0 : l.config) == null ? void 0 : h.config_entry_id;
      if (typeof m != "string" || !k || !$ || !this.profileId) return;
      this.busy = !0;
      try {
        const C = await $e(k, $, this.profileId, m);
        if (a !== this.sessionGeneration) return;
        const S = g(this.hass, C.removed ? "The deleted Jellyseerr request was removed from CineTrack." : "Jellyseerr request status refreshed.");
        if (await this.loadWorkspace(), a !== this.sessionGeneration || (this.selected && await this.openMedia(this.selected), a !== this.sessionGeneration)) return;
        this.notice = S;
      } catch {
        if (a !== this.sessionGeneration) return;
        this.notice = g(this.hass, "Could not confirm the request status. Do not retry until Jellyseerr has been checked.");
      } finally {
        a === this.sessionGeneration && (this.busy = !1);
      }
      return;
    }
    if (t.action === "collection" && t.present === !1 && !window.confirm(q(
      this.hass,
      "Remove {title} from your {kind}? Viewing history and ratings will remain.",
      { title: this.selected.title, kind: t.kind === "library" || t.kind === "watchlist" ? g(this.hass, t.kind) : String(t.kind) }
    )) || t.action === "remove-viewing" && !window.confirm(g(this.hass, "Remove this viewing session? This cannot be undone.")) || t.action === "rating" && t.value === 0 && !window.confirm(g(this.hass, "Remove your personal rating?"))) return;
    const s = this.hass, r = (d = (v = this.panel) == null ? void 0 : v.config) == null ? void 0 : d.config_entry_id, n = this.profileId;
    if (!(!s || !r || !n || !this.overview)) {
      this.busy = !0, this.notice = "";
      try {
        if (t.action === "collection") {
          const m = t.kind, k = await this.ensureLocalMedia(s, r, n);
          if (a !== this.sessionGeneration) return;
          t.present === !0 ? await T(
            s,
            `${m}/add`,
            r,
            n,
            k.revision,
            { media_id: k.mediaId }
          ) : await T(
            s,
            "collection/remove",
            r,
            n,
            this.overview.revision,
            { media_id: k.mediaId, kind: m }
          );
        } else if (t.action === "request") {
          const m = await this.ensureLocalMedia(s, r, n);
          if (a !== this.sessionGeneration) return;
          const k = await kt(
            s,
            r,
            n,
            m.revision,
            m.mediaId
          );
          if (a !== this.sessionGeneration) return;
          const $ = ((p = k.value) == null ? void 0 : p.status) ?? "unknown";
          this.notice = $ === "unknown" ? g(this.hass, "The request outcome is unknown. Refresh its status before trying again.") : q(this.hass, "Jellyseerr request status: {status}.", { status: this.requestStatusLabel($) });
        } else if (t.action === "rating") {
          const m = this.localDetails;
          if (!m) throw new Error("Missing local media");
          const k = m.media.id;
          if (t.value === 0)
            await T(
              s,
              "rating/remove",
              r,
              n,
              this.overview.revision,
              { media_id: k }
            );
          else {
            const $ = m.rating ? "rating/update" : "rating/set";
            await T(
              s,
              $,
              r,
              n,
              this.overview.revision,
              { media_id: k, value: t.value }
            );
          }
        } else if (t.action === "record-viewing") {
          const m = await this.ensureLocalMedia(s, r, n);
          if (a !== this.sessionGeneration) return;
          await T(
            s,
            "viewing/record",
            r,
            n,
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
          await T(
            s,
            "progress/set",
            r,
            n,
            this.overview.revision,
            { media_id: m, season: t.season, episode: t.episode }
          );
        } else if (t.action === "edit-viewing") {
          if (!((f = this.localDetails) == null ? void 0 : f.media.id)) throw new Error("Missing local media");
          await T(
            s,
            "viewing/update",
            r,
            n,
            this.overview.revision,
            { viewing_id: t.viewingId, watched_at: t.watchedAt }
          );
        } else if (t.action === "remove-viewing") {
          if (!((_ = this.localDetails) == null ? void 0 : _.media.id)) throw new Error("Missing local media");
          await T(
            s,
            "viewing/remove",
            r,
            n,
            this.overview.revision,
            { viewing_id: t.viewingId }
          );
        }
        if (a !== this.sessionGeneration || (this.notice = g(this.hass, t.action === "record-viewing" && ((x = this.selected) == null ? void 0 : x.media_type) === "movie" ? "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there." : "Your changes have been saved."), await this.loadWorkspace(), a !== this.sessionGeneration)) return;
        this.selected && await this.openMedia(this.selected);
      } catch {
        if (a !== this.sessionGeneration) return;
        this.notice = g(this.hass, t.action === "request" ? "Could not confirm the Jellyseerr request. Refresh request status before retrying." : "Could not save your change. Your data may have changed; refresh and try again.");
      } finally {
        a === this.sessionGeneration && (this.busy = !1);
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
    var h;
    const r = ((h = s.external_ids) == null ? void 0 : h.find((v) => v.namespace === "tmdb")) ?? (s.external_id ? { namespace: "tmdb", value: s.external_id } : void 0);
    if (!r) throw new Error("A provider reference is required for this title");
    const n = await ne(
      e,
      t,
      a,
      s.media_type,
      r
    );
    if (n.media) return { mediaId: n.media.id, revision: n.revision };
    const l = await T(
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
    if (!l.value) throw new Error("Media creation returned no record");
    return { mediaId: l.value.id, revision: l.revision };
  }
  async refreshSelectedAvailability() {
    var r, n, l;
    if (!this.selected) return;
    const e = ((r = this.selected.external_ids) == null ? void 0 : r.find((h) => h.namespace === "tmdb")) ?? (this.selected.external_id ? { namespace: "tmdb", value: this.selected.external_id } : void 0), t = this.hass, a = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id;
    if (!e || !t || !a || !t.connected) return;
    const s = this.detailRequestId;
    this.selectedAvailabilityState = "loading", this.selectedAvailabilityError = void 0;
    try {
      const h = await ke(
        t,
        a,
        this.selected.media_type,
        e.value,
        !0
      );
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = h, this.selectedAvailabilityState = "ready";
    } catch {
      if (s !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = g(this.hass, "Availability could not be refreshed. Try again later."), this.selectedAvailabilityState = "error";
    }
  }
  async loadAvailabilityItems(e, t, a) {
    const s = ++this.availabilityRequestId;
    this.availabilityChecks = {}, this.availabilityServerChecks = {};
    const r = this.requests.filter(
      (l) => ["pending", "approved", "available", "unknown"].includes(l.request.status)
    ), n = [...new Map(
      [...this.library, ...this.watchlist, ...r.map((l) => l.media)].map((l) => [l.id, l])
    ).values()];
    this.availabilityMedia = n, this.availabilityState = "ready", this.loadCollectionArtwork(e, t, n), this.loadAvailabilityStatuses(e, t, a, n, s);
  }
  async loadAvailabilityStatuses(e, t, a, s, r) {
    let n = !1;
    const l = s.filter((h) => h.external_ids.some((v) => v.namespace === "tmdb"));
    for (let h = 0; h < l.length; h += 4) {
      if (r !== this.availabilityRequestId || !this.isConnected) return;
      const v = l.slice(h, h + 4);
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
    const n = s.external_ids.find((h) => h.namespace === "tmdb");
    if (!n) return;
    const l = (this.availabilityServerCheckIds.get(s.id) ?? 0) + 1;
    this.availabilityServerCheckIds.set(s.id, l), this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: "loading" };
    try {
      const h = await K(e, t, a, s.media_type, n.value);
      if (r !== this.availabilityRequestId || this.availabilityServerCheckIds.get(s.id) !== l || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: h };
    } catch {
      if (r !== this.availabilityRequestId || this.availabilityServerCheckIds.get(s.id) !== l || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [s.id]: "error" };
    }
  }
  async refreshAvailabilityRow(e, t) {
    var n, l;
    const a = this.hass, s = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id, r = this.profileId;
    !a || !s || !r || await Promise.all([
      this.checkAvailability(e, t),
      this.checkAvailabilityServer(a, s, r, e, this.availabilityRequestId)
    ]);
  }
  async checkAvailability(e, t = !1) {
    var h, v;
    const a = e.external_ids.find((d) => d.namespace === "tmdb"), s = this.hass, r = (v = (h = this.panel) == null ? void 0 : h.config) == null ? void 0 : v.config_entry_id;
    if (!a || !s || !r || !s.connected) return;
    const n = this.availabilityRequestId, l = (this.availabilityCheckIds.get(e.id) ?? 0) + 1;
    this.availabilityCheckIds.set(e.id, l), this.availabilityChecks = {
      ...this.availabilityChecks,
      [e.id]: { state: "loading" }
    };
    try {
      const d = await ke(
        s,
        r,
        e.media_type,
        a.value,
        t
      );
      if (n !== this.availabilityRequestId || this.availabilityCheckIds.get(e.id) !== l || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [e.id]: { state: "ready", availability: d }
      };
    } catch {
      if (n !== this.availabilityRequestId || this.availabilityCheckIds.get(e.id) !== l || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [e.id]: { state: "error" }
      };
    }
  }
  async onHistoryRemove(e) {
    var n, l;
    const t = e.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId || !window.confirm(g(this.hass, "Remove this viewing session? This cannot be undone."))) return;
    const a = this.hass, s = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id;
    if (!a || !s || this.historyBusy) return;
    const r = this.sessionGeneration;
    this.historyBusy = !0, this.notice = "";
    try {
      if (await T(
        a,
        "viewing/remove",
        s,
        this.profileId,
        this.overview.revision,
        { viewing_id: t.viewingId }
      ), r !== this.sessionGeneration) return;
      this.notice = g(this.hass, "Viewing session removed."), await this.loadWorkspace();
    } catch {
      if (r !== this.sessionGeneration) return;
      this.notice = g(this.hass, "Could not remove the viewing. Refresh and try again.");
    } finally {
      r === this.sessionGeneration && (this.historyBusy = !1);
    }
  }
  async onHistoryEdit(e) {
    var n, l;
    const t = e.detail;
    if (!(t != null && t.viewingId) || !this.overview || !this.profileId) return;
    const a = this.hass, s = (l = (n = this.panel) == null ? void 0 : n.config) == null ? void 0 : l.config_entry_id;
    if (!a || !s || this.historyBusy) return;
    const r = this.sessionGeneration;
    this.historyBusy = !0, this.notice = "";
    try {
      if (await T(
        a,
        "viewing/update",
        s,
        this.profileId,
        this.overview.revision,
        { viewing_id: t.viewingId, watched_at: t.watchedAt }
      ), r !== this.sessionGeneration) return;
      this.notice = g(this.hass, "Viewing session updated."), await this.loadWorkspace();
    } catch {
      if (r !== this.sessionGeneration) return;
      this.notice = g(this.hass, "Could not update the viewing. Refresh and try again.");
    } finally {
      r === this.sessionGeneration && (this.historyBusy = !1);
    }
  }
  collectionItems() {
    return this.section === "library" ? this.library : this.watchlist;
  }
  filteredMedia() {
    const e = this.collectionItems().filter((a) => this.filterType !== "all" && a.media_type !== this.filterType || this.filterQuery && !a.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase()) ? !1 : this.filterStatus === "all" || (this.filterStatus === "watched" ? this.isWatched(a) : !this.isWatched(a))), t = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist).map((a, s) => [a.media.id, s])
    );
    return e.sort((a, s) => this.sortOrder === "title" ? a.title.localeCompare(s.title) : this.sortOrder === "type" ? a.media_type.localeCompare(s.media_type) || a.title.localeCompare(s.title) : (t.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (t.get(s.id) ?? Number.MAX_SAFE_INTEGER));
  }
  statusFor(e) {
    var a;
    const t = (a = this.latestViewing(e)) == null ? void 0 : a.viewing;
    return e.media_type === "tv" && t && t.season !== null && t.episode !== null ? `S${t.season} E${t.episode}` : this.section === "watchlist" ? t ? g(this.hass, "Watched") : "" : e.media_type === "tv" ? this.isWatched(e) ? g(this.hass, "Watched") : g(this.hass, this.history.some((s) => s.media.id === e.id) ? "Episode logged" : "Unstarted") : g(this.hass, this.isWatched(e) ? "Watched" : "Unwatched");
  }
  cardFromSummary(e) {
    return Mt(e);
  }
  renderState(e, t, a, s = !1) {
    return c`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${e}></ha-icon></div>
      <div><h2>${t}</h2><p class="muted">${a}</p></div>
      ${s ? c`<button class="retry" @click=${this.refresh}>${g(this.hass, "Try again")}</button>` : u}
    </div>`;
  }
  renderOverview() {
    if (!this.overview) return u;
    const e = (r) => g(this.hass, r), t = this.overview.counts, a = [
      { label: e("In your library"), value: t.library, icon: "mdi:movie-open-outline" },
      { label: e("On your watchlist"), value: t.watchlist, icon: "mdi:bookmark-outline" },
      { label: e("Titles watched"), value: t.watched, icon: "mdi:check-circle-outline" },
      { label: e("Viewing sessions"), value: t.viewings, icon: "mdi:history" }
    ], s = this.history.slice(0, 5);
    return c`
      <div class="summary">${a.map((r) => c`<div class="stat"><ha-icon icon=${r.icon}></ha-icon><strong>${r.value}</strong><span>${r.label}</span></div>`)}</div>
      <div class="subhead"><h2>${e("Recently watched")}</h2><button @click=${() => this.navigate("history")}>${e("All history")}</button></div>
      ${s.length ? c`<div class="rail">${s.map((r) => c`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${O(this.hass, r.viewing.diary_date ?? r.viewing.watched_at)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">${e("Your viewing history will show up here after your first viewing.")}</div>`}
      <div class="subhead"><h2>${e("Watchlist highlights")}</h2><button @click=${() => this.navigate("watchlist")}>${e("View watchlist")}</button></div>
      ${this.recentWatchlist.length ? c`<div class="rail">${this.recentWatchlist.slice(0, 5).map((r) => c`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${O(this.hass, r.added_at)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">${e("Your watchlist is empty. Search for a title in Discover to add one.")}</div>`}
      <div class="subhead"><h2>${e("Recently added")}</h2><button @click=${() => this.navigate("library")}>${e("Open library")}</button></div>
      ${this.recentLibrary.length ? c`<div class="rail">${this.recentLibrary.slice(0, 5).map((r) => c`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(r.media)} .posterOnly=${!0} status=${O(this.hass, r.added_at)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">${e("Your library is empty. Add a title from Discover to get started.")}</div>`}
      ${this.suggestions.length ? c`<div class="subhead"><h2>${e("Suggested for you")}</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((r) => c`<cinetrack-media-tile .hass=${this.hass} .media=${this.cardFromSummary(r)} .posterOnly=${!0} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : u}
      ${this.suggestions.length || this.overviewMedia().some((r) => r.external_ids.some((n) => n.namespace === "tmdb")) ? c`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ee} alt="The Movie Database" loading="lazy"></a> · ${e(X)} ${e("Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>` : u}
    `;
  }
  renderCollection() {
    const e = this.filteredMedia(), t = (a) => g(this.hass, a);
    return c`
      <div class="toolbar collection-toolbar">
        <form class="discover-search collection-search" @submit=${(a) => a.preventDefault()}>
          <label for="collection-search">${t("Search this collection")}</label>
          <div class="search-field">
            <input id="collection-search" type="search" .value=${this.filterQuery}
              @input=${(a) => {
      this.filterQuery = a.target.value;
    }}
              placeholder=${t("Search by title")}>
            ${this.filterQuery ? c`<button type="button" aria-label=${t("Clear search")} title=${t("Clear search")}
              @click=${() => {
      var a, s;
      this.filterQuery = "", (s = (a = this.shadowRoot) == null ? void 0 : a.querySelector("#collection-search")) == null || s.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : u}
            <button type="submit" aria-label=${t("Search collection")} title=${t("Search collection")}><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </form>
        <button type="button" class="action collection-refresh refresh-control" aria-label=${t("Refresh collection")} title=${t("Refresh collection")}
          ?disabled=${this.collectionRefreshBusy} @click=${this.refreshCollection}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <label>${t("Type")}<select .value=${this.filterType} @change=${(a) => {
      this.filterType = a.target.value;
    }}><option value="all">${t("All titles")}</option><option value="movie">${t("Movies")}</option><option value="tv">${t("TV shows")}</option></select></label>
        ${this.section === "library" ? c`<label>${t("Viewing status")}<select .value=${this.filterStatus} @change=${(a) => {
      this.filterStatus = a.target.value;
    }}><option value="all">${t("All")}</option><option value="watched">${t("Watched")}</option><option value="unwatched">${t("Unwatched")}</option></select></label>` : u}
        <label>${t("Sort")}<select .value=${this.sortOrder} @change=${(a) => {
      this.sortOrder = a.target.value;
    }}><option value="recent">${t("Recently added")}</option><option value="title">${t("Title")}</option><option value="type">${t("Media type")}</option></select></label>
      </div>
      ${e.length ? c`<div class="media-grid">${e.map((a) => c`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(a)} .posterOnly=${!0} status=${this.statusFor(a)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : c`<div class="empty">${t(this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover.")}</div>`}
    `;
  }
  renderDiscover() {
    var t, a;
    const e = (s) => g(this.hass, s);
    return c`
      <form class="search-form discover-form" @submit=${(s) => this.search(s)}>
        <div class="discover-search">
          <label for="discover-search">${e("Search movies and shows")}</label>
          <div class="search-field">
            <input id="discover-search" type="search" maxlength="500" .value=${this.discoverQuery}
              @input=${(s) => this.updateSearchQuery(s.target.value, s.isComposing)}
              @compositionend=${(s) => this.updateSearchQuery(s.target.value)}
              placeholder=${e("Search by title")}>
            ${this.discoverQuery ? c`<button type="button" aria-label=${e("Clear search")} title=${e("Clear search")}
              @click=${() => {
      var s, r;
      this.updateSearchQuery(""), (r = (s = this.shadowRoot) == null ? void 0 : s.querySelector("#discover-search")) == null || r.focus();
    }}><ha-icon icon="mdi:close"></ha-icon></button>` : u}
            <button type="submit" aria-label=${e("Search")} title=${e("Search")}><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </div>
        <button type="button" class="action discover-refresh refresh-control" aria-label=${e("Refresh search and library")} title=${e("Refresh search and library")} @click=${this.refreshDiscover}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <div class="search-type" role="group" aria-label=${e("Media type")}>
          <button type="button" aria-pressed=${this.discoverType === "movie"} @click=${() => this.changeDiscoverType("movie")}><ha-icon icon="mdi:movie-open-outline" aria-hidden="true"></ha-icon>${e("Movies")}</button>
          <button type="button" aria-pressed=${this.discoverType === "tv"} @click=${() => this.changeDiscoverType("tv")}><ha-icon icon="mdi:television" aria-hidden="true"></ha-icon>${e("TV shows")}</button>
        </div>
      </form>
      ${this.searchState === "loading" ? this.renderState("mdi:loading", this.discoverQuery.trim() ? e("Searching TMDB") : e("Loading recommendations"), this.discoverQuery.trim() ? e("Looking for matching titles.") : e("Loading popular titles from TMDB.")) : u}
      ${this.searchState === "error" ? c`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.discoverQuery.trim() ? this.search() : this.loadDiscover()}>${e("Try again")}</button></div>` : u}
      ${this.searchState === "ready" && ((t = this.searchResults) != null && t.items.length) ? c`${this.discoverQuery.trim() ? u : c`<h2>${this.discoverType === "movie" ? e("Recommended movies") : e("Recommended TV shows")}</h2>`}<div class="media-grid discover-grid">${this.searchResults.items.map((s) => {
      var n;
      const r = this.cardFromSummary(s);
      return c`<cinetrack-media-tile .hass=${this.hass} .media=${r} .quickActions=${!0}
              .preview=${this.previewKey === this.mediaKey(r)} .busy=${this.busy}
              .inWatchlist=${this.watchlist.some((l) => this.matchesMedia(l, r))}
              .inLibrary=${this.library.some((l) => this.matchesMedia(l, r))}
              .seen=${this.isWatched(r)}
              .upcoming=${this.isUpcoming(r)} .requestInfo=${this.requestInfo(r)}
              .animateAction=${((n = this.animatedQuickAction) == null ? void 0 : n.key) === this.mediaKey(r) ? this.animatedQuickAction.action : void 0}
              @inspect-media=${this.inspectMedia}
              @preview-media=${(l) => {
        this.previewKey = this.mediaKey(r), this.inspectMedia(l);
      }}
              @quick-action=${this.handleQuickAction}
              @select-media=${this.onSelectMedia}></cinetrack-media-tile>`;
    })}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(void 0, this.searchPage - 1)}>${e("Previous")}</button><span>${e("Page")} ${this.searchResults.page} ${e("of")} ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(void 0, this.searchPage + 1)}>${e("Next")}</button></div>` : u}
      ${this.searchState === "ready" && !((a = this.searchResults) != null && a.items.length) ? c`<div class="empty">${e(this.discoverQuery.trim() ? "No results found. Try another title." : "No recommendations available. Try again later.")}</div>` : u}
      ${this.searchState === "idle" ? c`<div class="empty">${e("Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.")}</div>` : u}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ee} alt="The Movie Database" loading="lazy"></a> · ${e(X)} ${e("Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>
    `;
  }
  renderHistory() {
    const e = /* @__PURE__ */ new Set();
    return c`
      <cinetrack-letterboxd-import .hass=${this.hass}
        .entryId=${this.entryId} .profileId=${this.profileId}
        @diary-imported=${(t) => {
      this.notice = q(this.hass, "Imported {count} viewing sessions. Personal ratings were not changed.", { count: t.detail.count }), this.loadWorkspace();
    }}></cinetrack-letterboxd-import>
      ${this.history.length ? c`<div class="history-list">${this.history.map((t) => {
      const a = !e.has(t.media.id);
      return e.add(t.media.id), c`<cinetrack-viewing-row .item=${t} .hass=${this.hass}
            .posterPath=${this.collectionArtwork[t.media.id]} .lastLogged=${a}
            .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`;
    })}</div>` : c`<div class="empty">${g(this.hass, "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.")}</div>`}
      ${this.renderPosterAttribution(this.history.map((t) => t.media))}
    `;
  }
  renderPosterAttribution(e) {
    return e.some((t) => t.external_ids.some((a) => a.namespace === "tmdb")) ? c`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ee} alt="The Movie Database" loading="lazy"></a> · ${g(this.hass, X)} ${g(this.hass, "Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>` : u;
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
    return c`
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
        ${this.jellyseerrSearchState === "unconfigured" ? c`<p class="empty">${e("Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.")}</p>` : u}
        ${this.jellyseerrSearchState === "error" ? c`<p class="empty error" role="alert">${this.jellyseerrSearchError}</p>` : u}
        ${this.jellyseerrSearchState === "ready" && this.jellyseerrSearchResults.length ? c`<div class="media-grid">${this.jellyseerrSearchResults.map((a) => {
      const s = a.library_status === "available" ? e("Available in library") : a.library_status === "partially_available" ? e("Partially available") : a.library_status === "processing" ? e("Being added") : a.request_status ? `${e("Request")} ${this.requestStatusLabel(a.request_status)}` : e("Not in library");
      return c`<cinetrack-media-tile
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
    })}</div>` : this.jellyseerrSearchState === "ready" ? c`<p class="empty">${e("No Jellyseerr results found.")}</p>` : u}
      </section>
      <div class="subhead"><h2>${e("Your requests")}</h2></div>
      ${this.requests.length ? c`<div class="availability-list">${this.requests.map((a) => c`
          <article class="availability-card">
            <cinetrack-row-poster .mediaType=${a.media.media_type} .posterPath=${this.collectionArtwork[a.media.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(de(a.media))}>
                ${a.media.title}
              </button>
              <p>${e(a.request.request_type === "movie" ? "Movie" : "TV show")} · ${t(a.request.status)}</p>
              <p>${e("Created")} ${L(this.hass, a.request.created_at)}</p>
            </div>
            <div class="request-actions">
              <button class="action refresh-control" aria-label="${e("Refresh request for")} ${a.media.title}" title=${e("Refresh request")} ?disabled=${this.busy}
                @click=${() => this.refreshRequestStatus(a.request.id)}><ha-icon icon="mdi:refresh"></ha-icon></button>
              <button class="action" aria-label="${e("Delete request for")} ${a.media.title}" title=${e("Delete request")} ?disabled=${this.busy}
                @click=${() => this.deleteRequest(a)}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
            </div>
          </article>
        `)}</div>` : c`<p class="empty">${e("No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.")}</p>`}
      ${this.renderPosterAttribution(this.requests.map((a) => a.media))}
    `;
  }
  availabilitySummary(e, t) {
    return e.external_ids.some((s) => s.namespace === "tmdb") ? t ? t.state === "loading" ? g(this.hass, "Checking availability…") : t.state === "error" ? g(this.hass, "Could not check availability") : _e(t.availability) ? q(this.hass, "Last checked {date}; refresh to confirm", { date: L(this.hass, t.availability.fetched_at) }) : t.availability.providers.some((s) => s.included_in_subscription) ? q(this.hass, "Available through your subscription in {region}", { region: t.availability.region }) : q(this.hass, "No matching subscriptions in {region}", { region: t.availability.region }) : g(this.hass, "Availability not yet checked") : g(this.hass, "No TMDB reference");
  }
  availabilityMatchesFilter(e) {
    if (this.availabilityQuery && !e.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase()))
      return !1;
    const t = this.availabilityChecks[e.id];
    if (this.availabilityFilter === "all") return !0;
    if (this.availabilityFilter === "unavailable") return (t == null ? void 0 : t.state) === "error";
    if (!t || t.state !== "ready" || _e(t.availability)) return !1;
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
    return c`
      <div class="toolbar">
        <label>${e("Search titles")}<input type="search" .value=${this.availabilityQuery}
          @input=${(s) => {
      this.availabilityQuery = s.target.value;
    }}></label>
        <label>${e("Availability")}<select @change=${(s) => {
      this.availabilityFilter = s.target.value;
    }}>
          ${a.map(([s, r]) => c`<option value=${s} ?selected=${s === this.availabilityFilter}>${e(r)}</option>`)}
        </select></label>
      </div>
      ${t.length ? c`<div class="availability-list">
        ${t.map((s) => {
      const r = this.availabilityChecks[s.id], n = s.external_ids.some((k) => k.namespace === "tmdb"), l = (r == null ? void 0 : r.state) === "ready", h = (r == null ? void 0 : r.state) === "ready" || (r == null ? void 0 : r.state) === "error", v = e((r == null ? void 0 : r.state) === "loading" ? "Checking availability" : l ? "Refresh availability" : (r == null ? void 0 : r.state) === "error" ? "Retry availability" : n ? "Check availability" : "No TMDB ID"), d = this.availabilityServerChecks[s.id], p = d && typeof d != "string" && d.configured ? d : void 0, b = this.requests.find(
        (k) => k.media.id === s.id && ["pending", "approved", "available", "unknown"].includes(k.request.status)
      ), f = p != null && p.request_status && p.request_status !== "declined" ? `${e("Jellyseerr request")}: ${this.requestStatusLabel(p.request_status)}` : b ? `${e("Last recorded request")}: ${this.requestStatusLabel(b.request.status)}` : void 0, _ = (p == null ? void 0 : p.library_status) === "available" ? "Available on media server" : (p == null ? void 0 : p.library_status) === "partially_available" ? "Partially available on media server" : (p == null ? void 0 : p.library_status) === "processing" ? "Processing on media server" : (p == null ? void 0 : p.library_status) === "pending" ? "Pending on media server" : p && (!p.library_status || p.library_status === "unknown") ? "Media server status unknown" : d === "error" ? "Jellyseerr status unavailable" : void 0, x = _ ? e(_) : void 0, m = (r == null ? void 0 : r.state) === "ready" ? r.availability.providers.filter((k) => k.included_in_subscription) : [];
      return c`<article class="availability-card">
            <cinetrack-row-poster .mediaType=${s.media_type} .posterPath=${this.collectionArtwork[s.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(de(s))}>${s.title}</button>
              <p>${e(s.media_type === "movie" ? "Movie" : "TV show")} · ${this.availabilitySummary(s, r)}</p>
              ${f || x ? c`<div class="availability-badges">
                ${f ? c`<span class="availability-badge" title=${f}><ha-icon icon="mdi:download-outline"></ha-icon>${f}</span>` : u}
                ${x ? c`<span class="availability-badge" title="${x} (${e("via Jellyseerr")})"><ha-icon icon=${d === "error" || (p == null ? void 0 : p.library_status) === "unknown" || p && !p.library_status ? "mdi:alert-circle-outline" : "mdi:play-network-outline"}></ha-icon>${x}</span>` : u}
              </div>` : u}
              ${m.length && (r == null ? void 0 : r.state) === "ready" ? c`<div class="provider-list">${m.map((k) => c`
                    <p>${W(k.logo_path, "w92") ? c`<img src=${W(k.logo_path, "w92")} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${($) => {
        $.currentTarget.hidden = !0;
      }}>` : u}<strong>${k.name}</strong> · ${e("Included in your subscription")}</p>
                  `)}</div>
                  ${r.availability.link ? c`<a href=${r.availability.link} target="_blank" rel="noopener noreferrer">${e("View options on TMDB ↗")}</a>` : u}` : u}
              ${(r == null ? void 0 : r.state) === "error" ? c`<p role="alert">${e("Provider data could not be refreshed; no availability conclusion is available.")}</p>` : u}
            </div>
            <button class="action refresh-control" type="button" aria-label="${v} ${e("for")} ${s.title}" title=${v} ?disabled=${!n || (r == null ? void 0 : r.state) === "loading"}
              @click=${() => this.refreshAvailabilityRow(s, h)}>
              <ha-icon icon=${(r == null ? void 0 : r.state) === "loading" ? "mdi:loading" : h ? "mdi:refresh" : "mdi:television-play"}></ha-icon>
            </button>
          </article>`;
    })}
      </div>` : c`<div class="empty">${this.availabilityMedia.length ? e("No titles match this availability filter.") : e("No titles in your library, watchlist, or active requests.")}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${ee} alt="The Movie Database" loading="lazy"></a>
        · ${e(X)} ${e("Streaming availability data provided by")}
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        ${e("Availability varies by region and may be incomplete. Posters and provider logos load from TMDB's image host and may disclose your IP address.")}
      </p>
    `;
  }
  renderDetails() {
    return this.detailState === "loading" ? this.renderState("mdi:loading", g(this.hass, "Loading title"), g(this.hass, "Getting metadata and personal tracking details.")) : this.detailState === "error" || !this.selected ? this.renderState("mdi:alert-circle-outline", g(this.hass, "Title unavailable"), g(this.hass, "Could not load this title. Try again."), !0) : c`
      ${this.notice ? c`<p class="notice" role="status">${this.notice}</p>` : u}
      <button class="action detail-back" @click=${() => {
      this.selected = void 0, this.localDetails = void 0, this.metadataDetails = void 0;
    }}>← ${g(this.hass, "Back to")} ${g(this.hass, xe.find((e) => e.id === this.section).label)}</button>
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
    return c`
      <section class="credits-page" aria-label=${e("CineTrack credits")}>
        <article class="credit-card">
          <h2>CineTrack on GitHub</h2>
          <p>Explore the project, report issues, or suggest improvements.</p>
          <p>I'm primarily a C# developer, not a Python or TypeScript developer. I use AI to help set up and maintain CineTrack.</p>
          <div class="credit-actions">
            <a class="action" href="https://github.com/rick2909/CineTrack" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:github" aria-hidden="true"></ha-icon>${e("CineTrack repository")}</a>
            <a class="action" href="https://github.com/rick2909/CineTrack/issues" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:alert-circle-outline" aria-hidden="true"></ha-icon>${e("Report an issue or request a feature")}</a>
            <a class="action" href="https://github.com/rick2909/CineTrack/discussions" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:forum-outline" aria-hidden="true"></ha-icon>${e("Join the discussion")}</a>
          </div>
          <span class="credit-version">${e("Version")} ${ii.version}</span>
        </article>
        <article class="credit-card">
          <h2>${e("Movie and TV data")}</h2>
          <a class="credit-logo" href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
            <img src=${ee} alt="The Movie Database">
          </a>
          <p>${e(X)}</p>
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
    const e = js[this.section];
    return e ? this.renderState(e.icon, g(this.hass, e.title), g(this.hass, e.text)) : u;
  }
  render() {
    const e = this.selected ? { label: this.selected.title } : { label: g(this.hass, xe.find((t) => t.id === this.section).label) };
    return c`
      <header>
        ${this.narrow ? c`<button class="menu" type="button" aria-label=${g(this.hass, "Open Home Assistant navigation menu")} @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : u}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label=${g(this.hass, "CineTrack navigation")}>
          <div class="nav-label">${g(this.hass, "Your cinema")}</div>
          <div class="nav-items">${xe.map((t) => c`<button type="button" class="nav-button" aria-current=${t.id === this.section ? "page" : u} @click=${() => this.navigate(t.id)}><ha-icon icon=${t.icon}></ha-icon><span>${g(this.hass, t.label)}</span></button>`)}</div>
        </nav>
        <main>
          ${!this.selected || this.detailState !== "ready" ? c`<div class="heading"><h1>${e.label}</h1>${this.state === "ready" && !this.selected && this.section !== "discover" && this.section !== "library" && this.section !== "watchlist" && this.section !== "credits" && this.section !== "settings" ? c`<button type="button" class="refresh refresh-control" aria-label=${g(this.hass, "Refresh")} title=${g(this.hass, "Refresh")} @click=${this.refresh}><ha-icon icon="mdi:refresh"></ha-icon></button>` : u}</div>` : u}
          ${this.notice && !this.selected ? c`<p class="notice" role="status">${this.notice}</p>` : u}
          ${this.renderContent()}
        </main>
      </div>
      ${this.quickLogMedia ? c`<cinetrack-quick-log
        .hass=${this.hass} .media=${this.quickLogMedia} .busy=${this.busy}
        .suggestedEpisode=${this.quickLogEpisode}
        .result=${this.quickLogResult} .message=${this.quickLogMessage}
        @quick-log-save=${this.saveQuickLog}
        @quick-close=${() => {
      this.quickLogMedia = void 0;
    }}
      ></cinetrack-quick-log>` : u}`;
  }
}
w(je, "properties", {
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
  quickLogEpisode: { state: !0 },
  requestChecks: { state: !0 },
  animatedQuickAction: { state: !0 }
}), w(je, "styles", [
  xs,
  R`
      :host { min-height: 100%; container-type: inline-size; }
      * { box-sizing: border-box; }
      header { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 20px; color: var(--app-header-text-color, var(--primary-text-color)); background: var(--app-header-background-color, var(--primary-background-color)); border-bottom: 1px solid var(--divider-color); }
      .brand { display: flex; align-items: center; gap: 10px; font-size: 1.15rem; font-weight: 600; letter-spacing: -.02em; }
      .brand ha-icon { color: var(--primary-color); }
      button, input, select { font: inherit; color: inherit; }
      button { cursor: pointer; }
      .menu { border: 0; background: transparent; padding: 8px; border-radius: 8px; }
      .layout { display: grid; grid-template-columns: 220px minmax(0, 1fr); min-height: calc(100vh - 56px); }
      nav { padding: 28px 12px; border-right: 1px solid var(--divider-color); }
      .nav-label { color: var(--secondary-text-color); font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; }
      .nav-label { padding: 0 12px 12px; }
      .nav-items { display: flex; flex-direction: column; gap: 4px; }
      .nav-button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: 0; border-radius: 10px; background: transparent; color: var(--secondary-text-color); text-align: left; white-space: nowrap; }
      .nav-button:hover { background: var(--secondary-background-color, var(--card-background-color)); color: var(--primary-text-color); }
      .nav-button[aria-current="page"] { color: var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); font-weight: 600; }
      ha-icon { --mdc-icon-size: 21px; flex: none; }
      main { width: 100%; max-width: 1220px; min-width: 0; margin-inline: auto; padding: 36px clamp(20px, 4vw, 56px) 64px; }
      .heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
      h1 { margin: 0; font-family: var(--ha-font-family-heading, var(--paper-font-headline_-_font-family, inherit)); font-size: var(--ha-font-size-2xl, 1.7rem); font-weight: var(--ha-font-weight-heading, 700); line-height: var(--ha-line-height-condensed, 1.2); }
      h2 { margin: 0; font-size: 1.12rem; }
      .muted { color: var(--secondary-text-color); line-height: 1.5; margin: 0; }
      .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
      .stat { ${M} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); padding: 20px; min-width: 0; }
      .stat ha-icon { color: var(--primary-color); }
      .stat strong { display: block; font-size: 1.75rem; margin: 14px 0 3px; }
      .stat span { color: var(--secondary-text-color); font-size: .88rem; }
      .section-title { margin: 34px 0 14px; }
      .welcome, .state, .empty { ${M} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); }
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
      .search-type button { display: flex; flex: 1 1 0; align-items: center; justify-content: center; gap: 6px; height: 42px; min-height: 42px; padding: 4px 12px; background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 8px; white-space: nowrap; }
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
      .credit-card { display: grid; justify-items: start; gap: 12px; padding: 20px; ${M} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
      .credit-card h2, .credit-card p { margin: 0; }
      .credit-card p { color: var(--secondary-text-color); line-height: 1.5; }
      .credit-actions { display: flex; flex-wrap: wrap; gap: 8px; }
      .credit-actions a { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; min-height: 42px; color: var(--primary-text-color); text-decoration: none; }
      .credit-actions a:hover { color: var(--primary-color); border-color: var(--primary-color); }
      .credit-version { justify-self: end; color: var(--secondary-text-color); font-size: .8rem; }
      .credit-logo { display: block; width: 180px; max-width: 100%; }
      .credit-logo img { display: block; width: 100%; height: auto; }
      .availability-list, .history-list { display: grid; gap: 12px; }
      .availability-card { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 14px; ${M} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); }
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
customElements.get("cinetrack-panel") || customElements.define("cinetrack-panel", je);
export {
  je as CineTrackPanel
};
