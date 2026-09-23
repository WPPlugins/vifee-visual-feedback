//#region node_modules/preact/dist/preact.module.js
var e, t, n, r, i, a, o, s, c, l, u, d, f, p, m = {}, h = [], g = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, _ = Array.isArray;
function v(e, t) {
	for (var n in t) e[n] = t[n];
	return e;
}
function y(e) {
	e && e.parentNode && e.parentNode.removeChild(e);
}
function b(t, n, r) {
	var i, a, o, s = {};
	for (o in n) o == "key" ? i = n[o] : o == "ref" ? a = n[o] : s[o] = n[o];
	if (arguments.length > 2 && (s.children = arguments.length > 3 ? e.call(arguments, 2) : r), typeof t == "function" && t.defaultProps != null) for (o in t.defaultProps) s[o] === void 0 && (s[o] = t.defaultProps[o]);
	return x(t, s, i, a, null);
}
function x(e, r, i, a, o) {
	var s = {
		type: e,
		props: r,
		key: i,
		ref: a,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: void 0,
		__v: o ?? ++n,
		__i: -1,
		__u: 0
	};
	return o == null && t.vnode != null && t.vnode(s), s;
}
function S(e) {
	return e.children;
}
function C(e, t) {
	this.props = e, this.context = t;
}
function w(e, t) {
	if (t == null) return e.__ ? w(e.__, e.__i + 1) : null;
	for (var n; t < e.__k.length; t++) if ((n = e.__k[t]) != null && n.__e != null) return n.__e;
	return typeof e.type == "function" ? w(e) : null;
}
function T(e) {
	if (e.__P && e.__d) {
		var n = e.__v, r = n.__e, i = [], a = [], o = v({}, n);
		o.__v = n.__v + 1, t.vnode && t.vnode(o), I(e.__P, o, n, e.__n, e.__P.namespaceURI, 32 & n.__u ? [r] : null, i, r ?? w(n), !!(32 & n.__u), a), o.__v = n.__v, o.__.__k[o.__i] = o, ne(i, o, a), n.__e = n.__ = null, o.__e != r && E(o);
	}
}
function E(e) {
	if ((e = e.__) != null && e.__c != null) return e.__e = e.__c.base = null, e.__k.some(function(t) {
		if (t != null && t.__e != null) return e.__e = e.__c.base = t.__e;
	}), E(e);
}
function D(e) {
	(!e.__d && (e.__d = !0) && r.push(e) && !O.__r++ || i != t.debounceRendering) && ((i = t.debounceRendering) || a)(O);
}
function O() {
	try {
		for (var e, t = 1; r.length;) r.length > t && r.sort(o), e = r.shift(), t = r.length, T(e);
	} finally {
		r.length = O.__r = 0;
	}
}
function k(e, t, n, r, i, a, o, s, c, l, u) {
	var d, f, p, g, _, v, y = r && r.__k || h, b = t.length;
	for (c = A(n, t, y, c, b), d = 0; d < b; d++) (p = n.__k[d]) != null && (f = p.__i != -1 && y[p.__i] || m, p.__i = d, v = I(e, p, f, i, a, o, s, c, l, u), g = p.__e, p.ref && f.ref != p.ref && (f.ref && R(f.ref, null, p), u.push(p.ref, p.__c || g, p)), _ == null && g != null && (_ = g), 4 & p.__u ? (c = j(p, c, e), f.__e && (f.__e = null)) : typeof p.type == "function" && v !== void 0 ? c = v : g && (c = g.nextSibling), p.__u &= -7);
	return n.__e = _, c;
}
function A(e, t, n, r, i) {
	var a, o, s, c, l, u = n.length, d = u, f = 0;
	for (e.__k = Array(i), a = 0; a < i; a++) (o = t[a]) != null && typeof o != "boolean" && typeof o != "function" ? (typeof o == "string" || typeof o == "number" || typeof o == "bigint" || o.constructor == String ? o = e.__k[a] = x(null, o, null, null, null) : _(o) ? o = e.__k[a] = x(S, { children: o }, null, null, null) : o.constructor === void 0 && o.__b > 0 ? o = e.__k[a] = x(o.type, o.props, o.key, o.ref ? o.ref : null, o.__v) : e.__k[a] = o, c = a + f, o.__ = e, o.__b = e.__b + 1, s = null, (l = o.__i = N(o, n, c, d)) != -1 && (d--, (s = n[l]) && (s.__u |= 2)), s == null || s.__v == null ? (l == -1 && (i > u ? f-- : i < u && f++), typeof o.type != "function" && (o.__u |= 4)) : l != c && (l == c - 1 ? f-- : l == c + 1 ? f++ : (l > c ? f-- : f++, o.__u |= 4))) : e.__k[a] = null;
	if (d) for (a = 0; a < u; a++) (s = n[a]) != null && !(2 & s.__u) && (s.__e == r && (r = w(s)), ie(s, s));
	return r;
}
function j(e, t, n) {
	var r, i;
	if (typeof e.type == "function") {
		for (r = e.__k, i = 0; r && i < r.length; i++) r[i] && (r[i].__ = e, t = j(r[i], t, n));
		return t;
	}
	e.__e != t && (t && e.type && !t.parentNode && (t = w(e)), t = n.insertBefore(e.__e, t || null));
	do
		t &&= t.nextSibling;
	while (t != null && t.nodeType == 8);
	return t;
}
function M(e, t) {
	return t ||= [], e == null || typeof e == "boolean" || (_(e) ? e.some(function(e) {
		M(e, t);
	}) : t.push(e)), t;
}
function N(e, t, n, r) {
	var i, a, o, s = e.key, c = e.type, l = t[n], u = l != null && !(2 & l.__u);
	if (l === null && s == null || u && s == l.key && c == l.type) return n;
	if (r > +!!u) {
		for (i = n - 1, a = n + 1; i >= 0 || a < t.length;) if ((l = t[o = i >= 0 ? i-- : a++]) != null && !(2 & l.__u) && s == l.key && c == l.type) return o;
	}
	return -1;
}
function P(e, t, n) {
	t[0] == "-" ? e.setProperty(t, n ?? "") : e[t] = n == null ? "" : typeof n != "number" || g.test(t) ? n : n + "px";
}
function F(e, t, n, r, i) {
	var a, o;
	n: if (t == "style") {
		if (typeof n == "string") e.style.cssText = n;
		else {
			if (typeof r == "string" && (e.style.cssText = r = ""), r) for (t in r) n && t in n || P(e.style, t, "");
			if (n) for (t in n) r && n[t] == r[t] || P(e.style, t, n[t]);
		}
	} else if (t[0] == "o" && t[1] == "n") a = t != (t = t.replace(u, "$1")), o = t.toLowerCase(), t = o in e || t == "onFocusOut" || t == "onFocusIn" ? o.slice(2) : t.slice(2), e.l ||= {}, e.l[t + a] = n, n ? r ? n[l] = r[l] : (n[l] = d, e.addEventListener(t, a ? p : f, a)) : e.removeEventListener(t, a ? p : f, a);
	else {
		if (i == "http://www.w3.org/2000/svg") t = t.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
		else if (t != "width" && t != "height" && t != "href" && t != "list" && t != "form" && t != "tabIndex" && t != "download" && t != "rowSpan" && t != "colSpan" && t != "role" && t != "popover" && t in e) try {
			e[t] = n ?? "";
			break n;
		} catch {}
		typeof n == "function" || (n == null || !1 === n && t[4] != "-" ? e.removeAttribute(t) : e.setAttribute(t, t == "popover" && n == 1 ? "" : n));
	}
}
function ee(e) {
	return function(n) {
		if (this.l) {
			var r = this.l[n.type + e];
			if (n[c] == null) n[c] = d++;
			else if (n[c] < r[l]) return;
			return r(t.event ? t.event(n) : n);
		}
	};
}
function I(e, n, r, i, a, o, s, c, l, u) {
	var d, f, p, m, g, b, x, T, E, D, O, A, j, M, N, P, F = n.type;
	if (n.constructor !== void 0) return null;
	128 & r.__u && (l = !!(32 & r.__u), o = [c = n.__e = r.__e]), (d = t.__b) && d(n);
	n: if (typeof F == "function") {
		f = s.length;
		try {
			if (E = n.props, D = F.prototype && F.prototype.render, O = (d = F.contextType) && i[d.__c], A = d ? O ? O.props.value : d.__ : i, r.__c ? T = (p = n.__c = r.__c).__ = p.__E : (D ? n.__c = p = new F(E, A) : (n.__c = p = new C(E, A), p.constructor = F, p.render = ae), O && O.sub(p), p.state || (p.state = {}), p.__n = i, m = p.__d = !0, p.__h = [], p._sb = []), D && p.__s == null && (p.__s = p.state), D && F.getDerivedStateFromProps != null && (p.__s == p.state && (p.__s = v({}, p.__s)), v(p.__s, F.getDerivedStateFromProps(E, p.__s))), g = p.props, b = p.state, p.__v = n, m) D && F.getDerivedStateFromProps == null && p.componentWillMount != null && p.componentWillMount(), D && p.componentDidMount != null && p.__h.push(p.componentDidMount);
			else {
				if (D && F.getDerivedStateFromProps == null && E !== g && p.componentWillReceiveProps != null && p.componentWillReceiveProps(E, A), n.__v == r.__v || !p.__e && p.shouldComponentUpdate != null && !1 === p.shouldComponentUpdate(E, p.__s, A)) {
					n.__v != r.__v && (p.props = E, p.state = p.__s, p.__d = !1), n.__e = r.__e, n.__k = r.__k, n.__k.some(function(e) {
						e && (e.__ = n);
					}), h.push.apply(p.__h, p._sb), p._sb = [], p.__h.length && s.push(p), c = w(r);
					break n;
				}
				p.componentWillUpdate != null && p.componentWillUpdate(E, p.__s, A), D && p.componentDidUpdate != null && p.__h.push(function() {
					p.componentDidUpdate(g, b, x);
				});
			}
			if (p.context = A, p.props = E, p.__P = e, p.__e = !1, j = t.__r, M = 0, D) p.state = p.__s, p.__d = !1, j && j(n), d = p.render(p.props, p.state, p.context), h.push.apply(p.__h, p._sb), p._sb = [];
			else do
				p.__d = !1, j && j(n), d = p.render(p.props, p.state, p.context), p.state = p.__s;
			while (p.__d && ++M < 25);
			p.state = p.__s, p.getChildContext != null && (i = v(v({}, i), p.getChildContext())), D && !m && p.getSnapshotBeforeUpdate != null && (x = p.getSnapshotBeforeUpdate(g, b)), N = d != null && d.type === S && d.key == null ? L(d.props.children) : d, c = k(e, _(N) ? N : [N], n, r, i, a, o, s, c, l, u), p.base = n.__e, n.__u &= -161, p.__h.length && s.push(p), T && (p.__E = p.__ = null);
		} catch (e) {
			if (s.length = f, n.__v = null, l || o != null) {
				if (e.then) {
					for (n.__u |= l ? 160 : 128; c && c.nodeType == 8 && c.nextSibling;) c = c.nextSibling;
					o != null && (o[o.indexOf(c)] = null), n.__e = c;
				} else if (o != null) for (P = o.length; P--;) y(o[P]);
			} else n.__e = r.__e;
			n.__k ??= r.__k || [], e.then || te(n), t.__e(e, n, r);
		}
	} else o == null && n.__v == r.__v ? (n.__k = r.__k, n.__e = r.__e) : c = n.__e = re(r.__e, n, r, i, a, o, s, l, u);
	return (d = t.diffed) && d(n), 128 & n.__u ? void 0 : c;
}
function te(e) {
	e && (e.__c && (e.__c.__e = !0), e.__k && e.__k.some(te));
}
function ne(e, n, r) {
	for (var i = 0; i < r.length; i++) R(r[i], r[++i], r[++i]);
	t.__c && t.__c(n, e), e.some(function(n) {
		try {
			e = n.__h, n.__h = [], e.some(function(e) {
				e.call(n);
			});
		} catch (e) {
			t.__e(e, n.__v);
		}
	});
}
function L(e) {
	return typeof e != "object" || !e || e.__b > 0 ? e : _(e) ? e.map(L) : e.constructor === void 0 ? v({}, e) : null;
}
function re(n, r, i, a, o, s, c, l, u) {
	var d, f, p, h, g, v, b, x = i.props || m, S = r.props, C = r.type;
	if (C == "svg" ? o = "http://www.w3.org/2000/svg" : C == "math" ? o = "http://www.w3.org/1998/Math/MathML" : o ||= "http://www.w3.org/1999/xhtml", s != null) {
		for (d = 0; d < s.length; d++) if ((g = s[d]) && "setAttribute" in g == !!C && (C ? g.localName == C : g.nodeType == 3)) {
			n = g, s[d] = null;
			break;
		}
	}
	if (n == null) {
		if (C == null) return document.createTextNode(S);
		n = document.createElementNS(o, C, S.is && S), l &&= (t.__m && t.__m(r, s), !1), s = null;
	}
	if (C == null) x === S || l && n.data == S || (n.data = S);
	else {
		if (s = C == "textarea" && S.defaultValue != null ? null : s && e.call(n.childNodes), !l && s != null) for (x = {}, d = 0; d < n.attributes.length; d++) x[(g = n.attributes[d]).name] = g.value;
		for (d in x) g = x[d], d == "dangerouslySetInnerHTML" ? p = g : d == "children" || d in S || d == "value" && "defaultValue" in S || d == "checked" && "defaultChecked" in S || F(n, d, null, g, o);
		for (d in S) g = S[d], d == "children" ? h = g : d == "dangerouslySetInnerHTML" ? f = g : d == "value" ? v = g : d == "checked" ? b = g : l && typeof g != "function" || x[d] === g || F(n, d, g, x[d], o);
		if (f) l || p && (f.__html == p.__html || f.__html == n.innerHTML) || (n.innerHTML = f.__html), r.__k = [];
		else if (p && (n.innerHTML = ""), k(r.type == "template" ? n.content : n, _(h) ? h : [h], r, i, a, C == "foreignObject" ? "http://www.w3.org/1999/xhtml" : o, s, c, s ? s[0] : i.__k && w(i, 0), l, u), s != null) for (d = s.length; d--;) y(s[d]);
		l && C != "textarea" || (d = "value", C == "progress" && v == null ? n.removeAttribute("value") : v != null && (v !== n[d] || C == "progress" && !v || C == "option" && v != x[d]) && F(n, d, v, x[d], o), d = "checked", b != null && b != n[d] && F(n, d, b, x[d], o));
	}
	return n;
}
function R(e, n, r) {
	try {
		if (typeof e == "function") {
			var i = typeof e.__u == "function";
			i && e.__u(), i && n == null || (e.__u = e(n));
		} else e.current = n;
	} catch (e) {
		t.__e(e, r);
	}
}
function ie(e, n, r) {
	var i, a;
	if (t.unmount && t.unmount(e), (i = e.ref) && (i.current && i.current != e.__e || R(i, null, n)), (i = e.__c) != null) {
		if (i.componentWillUnmount) try {
			i.componentWillUnmount();
		} catch (e) {
			t.__e(e, n);
		}
		i.base = i.__P = i.__n = null;
	}
	if (i = e.__k) for (a = 0; a < i.length; a++) i[a] && ie(i[a], n, r || typeof e.type != "function");
	r || y(e.__e), e.__c = e.__ = e.__e = void 0;
}
function ae(e, t, n) {
	return this.constructor(e, n);
}
function oe(n, r, i) {
	var a, o, s, c;
	r == document && (r = document.documentElement), t.__ && t.__(n, r), o = (a = typeof i == "function") ? null : i && i.__k || r.__k, s = [], c = [], I(r, n = (!a && i || r).__k = b(S, null, [n]), o || m, m, r.namespaceURI, !a && i ? [i] : o ? null : r.firstChild ? e.call(r.childNodes) : null, s, !a && i ? i : o ? o.__e : r.firstChild, a, c), ne(s, n, c), n.props.children = null;
}
e = h.slice, t = { __e: function(e, t, n, r) {
	for (var i, a, o; t = t.__;) if ((i = t.__c) && !i.__) try {
		if ((a = i.constructor) && a.getDerivedStateFromError != null && (i.setState(a.getDerivedStateFromError(e)), o = i.__d), i.componentDidCatch != null && (i.componentDidCatch(e, r || {}), o = i.__d), o) return i.__E = i;
	} catch (t) {
		e = t;
	}
	throw e;
} }, n = 0, C.prototype.setState = function(e, t) {
	var n = this.__s != null && this.__s != this.state ? this.__s : this.__s = v({}, this.state);
	typeof e == "function" && (e = e(v({}, n), this.props)), e && v(n, e), e != null && this.__v && (t && this._sb.push(t), D(this));
}, C.prototype.forceUpdate = function(e) {
	this.__v && (this.__e = !0, e && this.__h.push(e), D(this));
}, C.prototype.render = S, r = [], a = typeof Promise == "function" ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, o = function(e, t) {
	return e.__v.__b - t.__v.__b;
}, O.__r = 0, s = Math.random().toString(8), c = "__d" + s, l = "__a" + s, u = /(PointerCapture)$|Capture$/i, d = 0, f = ee(!1), p = ee(!0);
//#endregion
//#region node_modules/preact/hooks/dist/hooks.module.js
var z, B, V, H, U = 0, W = [], G = t, K = G.__b, q = G.__r, se = G.diffed, ce = G.__c, le = G.unmount, ue = G.__;
function J(e, t) {
	G.__h && G.__h(B, e, U || t), U = 0;
	var n = B.__H || (B.__H = {
		__: [],
		__h: []
	});
	return e >= n.__.length && n.__.push({}), n.__[e];
}
function de(e) {
	return U = 1, fe(be, e);
}
function fe(e, t, n) {
	var r = J(z++, 2);
	if (r.t = e, !r.__c && (r.__ = [n ? n(t) : be(void 0, t), function(e) {
		var t = r.__N ? r.__N[0] : r.__[0], n = r.t(t, e);
		t !== n && (r.__N = [n, r.__[1]], r.__c.setState({}));
	}], r.__c = B, !B.__f)) {
		var i = function(e, t, n) {
			if (!r.__c.__H) return !0;
			var i = !1, o = r.__c.props !== e;
			if (r.__c.__H.__.some(function(e) {
				if (e.__N) {
					i = !0;
					var t = e.__[0];
					e.__ = e.__N, e.__N = void 0, t !== e.__[0] && (o = !0);
				}
			}), a) {
				var s = a.call(this, e, t, n);
				return i ? s || o : s;
			}
			return !i || o;
		};
		B.__f = !0;
		var a = B.shouldComponentUpdate, o = B.componentWillUpdate;
		B.componentWillUpdate = function(e, t, n) {
			if (this.__e) {
				var r = a;
				a = void 0, i(e, t, n), a = r;
			}
			o && o.call(this, e, t, n);
		}, B.shouldComponentUpdate = i;
	}
	return r.__N || r.__;
}
function pe(e, t) {
	var n = J(z++, 3);
	!G.__s && Q(n.__H, t) && (n.__ = e, n.u = t, B.__H.__h.push(n));
}
function me(e, t) {
	var n = J(z++, 4);
	!G.__s && Q(n.__H, t) && (n.__ = e, n.u = t, B.__h.push(n));
}
function he(e) {
	return U = 5, Y(function() {
		return { current: e };
	}, []);
}
function Y(e, t) {
	var n = J(z++, 7);
	return Q(n.__H, t) && (n.__ = e(), n.__H = t, n.__h = e), n.__;
}
function ge(e, t) {
	return U = 8, Y(function() {
		return e;
	}, t);
}
function _e() {
	for (var e; e = W.shift();) {
		var t = e.__H;
		if (e.__P && t) try {
			t.__h.some(X), t.__h.some(Z), t.__h = [];
		} catch (n) {
			t.__h = [], G.__e(n, e.__v);
		}
	}
}
G.__b = function(e) {
	B = null, K && K(e);
}, G.__ = function(e, t) {
	e && t.__k && t.__k.__m && (e.__m = t.__k.__m), ue && ue(e, t);
}, G.__r = function(e) {
	q && q(e), z = 0;
	var t = (B = e.__c).__H;
	t && (V === B ? (t.__h = [], B.__h = [], t.__.some(function(e) {
		e.__N && (e.__ = e.__N), e.u = e.__N = void 0;
	})) : (t.__h.some(X), t.__h.some(Z), t.__h = [], z = 0)), V = B;
}, G.diffed = function(e) {
	se && se(e);
	var t = e.__c;
	t && t.__H && (t.__H.__h.length && (W.push(t) !== 1 && H === G.requestAnimationFrame || ((H = G.requestAnimationFrame) || ye)(_e)), t.__H.__.some(function(e) {
		e.u &&= (e.__H = e.u, void 0);
	})), V = B = null;
}, G.__c = function(e, t) {
	t.some(function(e) {
		try {
			e.__h.some(X), e.__h = e.__h.filter(function(e) {
				return !e.__ || Z(e);
			});
		} catch (n) {
			t.some(function(e) {
				e.__h &&= [];
			}), t = [], G.__e(n, e.__v);
		}
	}), ce && ce(e, t);
}, G.unmount = function(e) {
	le && le(e);
	var t, n = e.__c;
	n && n.__H && (n.__H.__.some(function(e) {
		try {
			X(e);
		} catch (e) {
			t = e;
		}
	}), n.__H = void 0, t && G.__e(t, n.__v));
};
var ve = typeof requestAnimationFrame == "function";
function ye(e) {
	var t, n = function() {
		clearTimeout(r), ve && cancelAnimationFrame(t), setTimeout(e);
	}, r = setTimeout(n, 35);
	ve && (t = requestAnimationFrame(n));
}
function X(e) {
	var t = B, n = e.__c;
	typeof n == "function" && (e.__c = void 0, n()), B = t;
}
function Z(e) {
	var t = B;
	e.__c = e.__(), B = t;
}
function Q(e, t) {
	return !e || e.length !== t.length || t.some(function(t, n) {
		return t !== e[n];
	});
}
function be(e, t) {
	return typeof t == "function" ? t(e) : t;
}
//#endregion
//#region node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
var xe = 0;
Array.isArray;
function $(e, n, r, i, a, o) {
	n ||= {};
	var s, c, l = n;
	if ("ref" in l) for (c in l = {}, n) c == "ref" ? s = n[c] : l[c] = n[c];
	var u = {
		type: e,
		props: l,
		key: r,
		ref: s,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: void 0,
		__v: --xe,
		__i: -1,
		__u: 0,
		__source: a,
		__self: o
	};
	if (typeof e == "function" && (s = e.defaultProps)) for (c in s) l[c] === void 0 && (l[c] = s[c]);
	return t.vnode && t.vnode(u), u;
}
//#endregion
//#region src/ui/icons.tsx
var Se = {
	camera: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" }), /* @__PURE__ */ $("circle", {
		cx: "12",
		cy: "13",
		r: "3"
	})] }),
	crop: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M6 2v14a2 2 0 0 0 2 2h14" }), /* @__PURE__ */ $("path", { d: "M18 22V8a2 2 0 0 0-2-2H2" })] }),
	paperclip: /* @__PURE__ */ $("path", { d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" }),
	trash: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
		/* @__PURE__ */ $("path", { d: "M3 6h18" }),
		/* @__PURE__ */ $("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })
	] }),
	undo: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M3 7v6h6" }), /* @__PURE__ */ $("path", { d: "M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" })] }),
	redo: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M21 7v6h-6" }), /* @__PURE__ */ $("path", { d: "M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" })] }),
	"arrow-up-right": /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M7 7h10v10" }), /* @__PURE__ */ $("path", { d: "M7 17 17 7" })] }),
	square: /* @__PURE__ */ $("rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}),
	circle: /* @__PURE__ */ $("circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}),
	type: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M12 4v16" }),
		/* @__PURE__ */ $("path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" }),
		/* @__PURE__ */ $("path", { d: "M9 20h6" })
	] }),
	"blur-rect": /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("rect", {
			x: "4",
			y: "6",
			width: "7",
			height: "6"
		}),
		/* @__PURE__ */ $("rect", {
			x: "13",
			y: "12",
			width: "7",
			height: "6"
		}),
		/* @__PURE__ */ $("rect", {
			x: "8",
			y: "9",
			width: "8",
			height: "6",
			opacity: ".45"
		})
	] }),
	"blur-ellipse": /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("circle", {
		cx: "12",
		cy: "12",
		r: "8"
	}), /* @__PURE__ */ $("circle", {
		cx: "12",
		cy: "12",
		r: "3",
		opacity: ".45"
	})] }),
	bold: /* @__PURE__ */ $("path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }),
	italic: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("line", {
			x1: "19",
			x2: "10",
			y1: "4",
			y2: "4"
		}),
		/* @__PURE__ */ $("line", {
			x1: "14",
			x2: "5",
			y1: "20",
			y2: "20"
		}),
		/* @__PURE__ */ $("line", {
			x1: "15",
			x2: "9",
			y1: "4",
			y2: "20"
		})
	] }),
	code: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "m16 18 6-6-6-6" }), /* @__PURE__ */ $("path", { d: "m8 6-6 6 6 6" })] }),
	link: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }), /* @__PURE__ */ $("path", { d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" })] }),
	list: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M3 5h.01" }),
		/* @__PURE__ */ $("path", { d: "M3 12h.01" }),
		/* @__PURE__ */ $("path", { d: "M3 19h.01" }),
		/* @__PURE__ */ $("path", { d: "M8 5h13" }),
		/* @__PURE__ */ $("path", { d: "M8 12h13" }),
		/* @__PURE__ */ $("path", { d: "M8 19h13" })
	] }),
	"list-ordered": /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M11 5h10" }),
		/* @__PURE__ */ $("path", { d: "M11 12h10" }),
		/* @__PURE__ */ $("path", { d: "M11 19h10" }),
		/* @__PURE__ */ $("path", { d: "M4 4h1v5" }),
		/* @__PURE__ */ $("path", { d: "M4 9h2" }),
		/* @__PURE__ */ $("path", { d: "M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" })
	] }),
	calendar: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M8 2v3" }),
		/* @__PURE__ */ $("path", { d: "M16 2v3" }),
		/* @__PURE__ */ $("rect", {
			x: "3",
			y: "3",
			width: "18",
			height: "18",
			rx: "2"
		}),
		/* @__PURE__ */ $("path", { d: "M3 9h18" })
	] }),
	"message-circle": /* @__PURE__ */ $("path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }),
	eye: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" }), /* @__PURE__ */ $("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})] }),
	"eye-off": /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "m2 2 20 20" }),
		/* @__PURE__ */ $("path", { d: "M6.71 6.71C4.69 8.1 3.16 10 2.06 11.65a1 1 0 0 0 0 .7C4.22 15.59 7.54 19 12 19c1.3 0 2.49-.29 3.57-.78" }),
		/* @__PURE__ */ $("path", { d: "M10.73 5.08A8.9 8.9 0 0 1 12 5c4.46 0 7.78 3.41 9.94 6.65a1 1 0 0 1 0 .7 15.4 15.4 0 0 1-2.23 2.73" }),
		/* @__PURE__ */ $("path", { d: "M14.12 14.12A3 3 0 0 1 9.88 9.88" })
	] }),
	"maximize-2": /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M15 3h6v6" }),
		/* @__PURE__ */ $("path", { d: "m21 3-7 7" }),
		/* @__PURE__ */ $("path", { d: "m3 21 7-7" }),
		/* @__PURE__ */ $("path", { d: "M9 21H3v-6" })
	] }),
	send: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "m22 2-7 20-4-9-9-4Z" }), /* @__PURE__ */ $("path", { d: "M22 2 11 13" })] }),
	crosshair: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("circle", {
			cx: "12",
			cy: "12",
			r: "8"
		}),
		/* @__PURE__ */ $("path", { d: "M12 2v4" }),
		/* @__PURE__ */ $("path", { d: "M12 18v4" }),
		/* @__PURE__ */ $("path", { d: "M2 12h4" }),
		/* @__PURE__ */ $("path", { d: "M18 12h4" })
	] }),
	"chevron-down": /* @__PURE__ */ $("path", { d: "m6 9 6 6 6-6" }),
	"chevron-up": /* @__PURE__ */ $("path", { d: "m18 15-6-6-6 6" }),
	check: /* @__PURE__ */ $("path", { d: "M20 6 9 17l-5-5" }),
	plus: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M5 12h14" }), /* @__PURE__ */ $("path", { d: "M12 5v14" })] }),
	x: /* @__PURE__ */ $(S, { children: [/* @__PURE__ */ $("path", { d: "M18 6 6 18" }), /* @__PURE__ */ $("path", { d: "m6 6 12 12" })] }),
	menu: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M4 5h16" }),
		/* @__PURE__ */ $("path", { d: "M4 12h16" }),
		/* @__PURE__ */ $("path", { d: "M4 19h16" })
	] }),
	ellipsis: /* @__PURE__ */ $(S, { children: [
		/* @__PURE__ */ $("path", { d: "M12 12h.01" }),
		/* @__PURE__ */ $("path", { d: "M19 12h.01" }),
		/* @__PURE__ */ $("path", { d: "M5 12h.01" })
	] })
};
function Ce({ name: e, size: t = 16, class: n }) {
	return /* @__PURE__ */ $("svg", {
		viewBox: "0 0 24 24",
		width: t,
		height: t,
		fill: "none",
		stroke: "currentColor",
		"stroke-width": 2,
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"aria-hidden": "true",
		class: n,
		children: Se[e]
	});
}
//#endregion
export { me as a, ge as c, oe as d, S as f, Y as i, C as l, t as m, $ as n, de as o, b as p, he as r, pe as s, Ce as t, M as u };
