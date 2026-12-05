import { d as e, f as t, h as n, l as r, m as i, o as a, t as o, u as s } from "./hooks.module-CwpmD7DF.js";
import { r as c } from "./session-CM7Phec2.js";
import { n as l } from "./icons-P4pw8tLs.js";
//#region node_modules/preact/compat/dist/compat.module.js
function u(e, t) {
	for (var n in t) e[n] = t[n];
	return e;
}
function d(e, t) {
	for (var n in e) if (n !== "__source" && !(n in t)) return !0;
	for (var r in t) if (r !== "__source" && e[r] !== t[r]) return !0;
	return !1;
}
function f(e, t) {
	this.props = e, this.context = t;
}
(f.prototype = new r()).isPureReactComponent = !0, f.prototype.shouldComponentUpdate = function(e, t) {
	return d(this.props, e) || d(this.state, t);
};
var p = n.__b;
n.__b = function(e) {
	e.type && e.type.__f && e.ref && (e.props.ref = e.ref, e.ref = null), p && p(e);
}, typeof Symbol < "u" && Symbol.for;
var m = n.__e;
n.__e = function(e, t, n, r) {
	if (e.then) {
		for (var i, a = t; a = a.__;) if ((i = a.__c) && i.__c) return t.__e ?? (t.__e = n.__e, t.__k = n.__k || []), i.__c(e, t);
	}
	m(e, t, n, r);
};
var h = n.unmount;
function g(e, t, n) {
	return e && (e.__c && e.__c.__H && (e.__c.__H.__.forEach(function(e) {
		typeof e.__c == "function" && e.__c();
	}), e.__c.__H = null), (e = u({}, e)).__c != null && (e.__c.__P === n && (e.__c.__P = t), e.__c.__e = !0, e.__c = null), e.__k = e.__k && e.__k.map(function(e) {
		return g(e, t, n);
	})), e;
}
function _(e, t, n) {
	return e && n && (e.__v = null, e.__k = e.__k && e.__k.map(function(e) {
		return _(e, t, n);
	}), e.__c && e.__c.__P === t && (e.__e && n.appendChild(e.__e), e.__c.__e = !0, e.__c.__P = n)), e;
}
function v() {
	this.__u = 0, this.o = null, this.__b = null;
}
function y(e) {
	var t = e.__ && e.__.__c;
	return t && t.__a && t.__a(e);
}
function b(e) {
	var t, n, r, a = null;
	function o(o) {
		if (t || (t = e()).then(function(e) {
			e && (a = e.default || e), r = !0;
		}, function(e) {
			n = e, r = !0;
		}), n) throw n;
		if (!r) throw t;
		return a ? i(a, o) : null;
	}
	return o.displayName = "Lazy", o.__f = !0, o;
}
function x() {
	this.i = null, this.l = null;
}
n.unmount = function(e) {
	var t = e.__c;
	t && (t.__z = !0), t && t.__R && t.__R(), t && 32 & e.__u && (e.type = null), h && h(e);
}, (v.prototype = new r()).__c = function(e, t) {
	var n = t.__c, r = this;
	r.o ??= [], r.o.push(n);
	var i = y(r.__v), a = !1, o = function() {
		a || r.__z || (a = !0, n.__R = null, i ? i(c) : c());
	};
	n.__R = o;
	var s = n.__P;
	n.__P = null;
	var c = function() {
		if (!--r.__u) {
			if (r.state.__a) {
				var e = r.state.__a;
				r.__v.__k[0] = _(e, e.__c.__P, e.__c.__O);
			}
			var t;
			for (r.setState({ __a: r.__b = null }); t = r.o.pop();) t.__P = s, t.forceUpdate();
		}
	};
	r.__u++ || 32 & t.__u || r.setState({ __a: r.__b = r.__v.__k[0] }), e.then(o, o);
}, v.prototype.componentWillUnmount = function() {
	this.o = [];
}, v.prototype.render = function(e, n) {
	if (this.__b) {
		if (this.__v.__k) {
			var r = document.createElement("div"), a = this.__v.__k[0].__c;
			this.__v.__k[0] = g(this.__b, r, a.__O = a.__P);
		}
		this.__b = null;
	}
	var o = n.__a && i(t, null, e.fallback);
	return o && (o.__u &= -33), [i(t, null, n.__a ? null : e.children), o];
};
var S = function(e, t, n) {
	if (++n[1] === n[0] && e.l.delete(t), e.props.revealOrder && (e.props.revealOrder[0] !== "t" || !e.l.size)) for (n = e.i; n;) {
		for (; n.length > 3;) n.pop()();
		if (n[1] < n[0]) break;
		e.i = n = n[2];
	}
};
function C(e) {
	return this.getChildContext = function() {
		return e.context;
	}, e.children;
}
function w(t) {
	var n = this, r = t.h;
	if (n.componentWillUnmount = function() {
		e(null, n.v), n.v = null, n.h = null;
	}, n.h && n.h !== r && n.componentWillUnmount(), !n.v) {
		for (var a = n.__v; a !== null && !a.__m && a.__ !== null;) a = a.__;
		n.h = r, n.v = {
			nodeType: 1,
			parentNode: r,
			childNodes: [],
			__k: { __m: a.__m },
			contains: function() {
				return !0;
			},
			namespaceURI: r.namespaceURI,
			insertBefore: function(e, t) {
				this.childNodes.push(e), n.h.insertBefore(e, t);
			},
			removeChild: function(e) {
				this.childNodes.splice(this.childNodes.indexOf(e) >>> 1, 1), n.h.removeChild(e);
			}
		};
	}
	e(i(C, { context: n.context }, t.__v), n.v);
}
function T(e, t) {
	var n = i(w, {
		__v: e,
		h: t
	});
	return n.containerInfo = t, n;
}
(x.prototype = new r()).__a = function(e) {
	var t = this, n = y(t.__v), r = t.l.get(e);
	return r[0]++, function(i) {
		var a = function() {
			t.props.revealOrder ? (r.push(i), S(t, e, r)) : i();
		};
		n ? n(a) : a();
	};
}, x.prototype.render = function(e) {
	this.i = null, this.l = /* @__PURE__ */ new Map();
	var t = s(e.children);
	e.revealOrder && e.revealOrder[0] === "b" && t.reverse();
	for (var n = t.length; n--;) this.l.set(t[n], this.i = [
		1,
		0,
		this.i
	]);
	return e.children;
}, x.prototype.componentDidUpdate = x.prototype.componentDidMount = function() {
	var e = this;
	this.l.forEach(function(t, n) {
		S(e, n, t);
	});
};
var E = typeof Symbol < "u" && Symbol.for && Symbol.for("react.element") || 60103, D = /^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/, O = /^on(Ani|Tra|Tou|BeforeInp|Compo)/, k = /[A-Z0-9]/g, A = typeof document < "u", j = function(e) {
	return (typeof Symbol < "u" && typeof Symbol() == "symbol" ? /fil|che|rad/ : /fil|che|ra/).test(e);
};
r.prototype.isReactComponent = !0, [
	"componentWillMount",
	"componentWillReceiveProps",
	"componentWillUpdate"
].forEach(function(e) {
	Object.defineProperty(r.prototype, e, {
		configurable: !0,
		get: function() {
			return this["UNSAFE_" + e];
		},
		set: function(t) {
			Object.defineProperty(this, e, {
				configurable: !0,
				writable: !0,
				value: t
			});
		}
	});
});
var M = n.event;
n.event = function(e) {
	return M && (e = M(e)), e.persist = function() {}, e.isPropagationStopped = function() {
		return this.cancelBubble;
	}, e.isDefaultPrevented = function() {
		return this.defaultPrevented;
	}, e.nativeEvent = e;
};
var N = {
	configurable: !0,
	get: function() {
		return this.class;
	}
}, P = n.vnode;
n.vnode = function(e) {
	typeof e.type == "string" && function(e) {
		var t = e.props, n = e.type, r = {}, i = n.indexOf("-") == -1;
		for (var a in t) {
			var o = t[a];
			if (!(a === "value" && "defaultValue" in t && o == null || A && a === "children" && n === "noscript" || a === "class" || a === "className")) {
				var c = a.toLowerCase();
				a === "defaultValue" && "value" in t && t.value == null ? a = "value" : a === "download" && !0 === o ? o = "" : c === "translate" && o === "no" ? o = !1 : c[0] === "o" && c[1] === "n" ? c === "ondoubleclick" ? a = "ondblclick" : c !== "onchange" || n !== "input" && n !== "textarea" || j(t.type) ? c === "onfocus" ? a = "onfocusin" : c === "onblur" ? a = "onfocusout" : O.test(a) && (a = c) : c = a = "oninput" : i && D.test(a) ? a = a.replace(k, "-$&").toLowerCase() : o === null && (o = void 0), c === "oninput" && r[a = c] && (a = "oninputCapture"), r[a] = o;
			}
		}
		n == "select" && (r.multiple && Array.isArray(r.value) && (r.value = s(t.children).forEach(function(e) {
			e.props.selected = r.value.indexOf(e.props.value) != -1;
		})), r.defaultValue != null && (r.value = s(t.children).forEach(function(e) {
			e.props.selected = r.multiple ? r.defaultValue.indexOf(e.props.value) != -1 : r.defaultValue == e.props.value;
		}))), t.class && !t.className ? (r.class = t.class, Object.defineProperty(r, "className", N)) : t.className && (r.class = r.className = t.className), e.props = r;
	}(e), e.$$typeof = E, P && P(e);
};
var F = n.__r;
n.__r = function(e) {
	F && F(e), e.__c;
};
var I = n.diffed;
n.diffed = function(e) {
	I && I(e);
	var t = e.props, n = e.__e;
	n != null && e.type === "textarea" && "value" in t && t.value !== n.value && (n.value = t.value == null ? "" : t.value);
};
//#endregion
//#region src/features/annotations/page-notes.tsx
function L(e, t, n) {
	let r = window.devicePixelRatio || 1, i = Math.round(window.innerWidth * r), a = Math.round(window.innerHeight * r);
	e.width !== i && (e.width = i), e.height !== a && (e.height = a);
	let o = e.getContext("2d");
	o && (o.setTransform(1, 0, 0, 1, 0, 0), o.clearRect(0, 0, i, a), o.setTransform(r, 0, 0, r, -window.scrollX * r, -window.scrollY * r), n(o, document.documentElement.clientWidth, t));
}
function R({ shapes: e }) {
	let { host: t } = c(), n = o(null);
	if (a(() => {
		if (e.length === 0) return;
		let t = null, r = 0, i = !0, a = () => {
			r = 0, n.current && t && L(n.current, e, t);
		}, o = () => {
			r ||= requestAnimationFrame(a);
		};
		return import("./rasterize-WuqPL1WW.js").then((e) => {
			i && (t = e.paintShapes, a());
		}), window.addEventListener("scroll", o, !0), window.addEventListener("resize", o), () => {
			i = !1, cancelAnimationFrame(r), window.removeEventListener("scroll", o, !0), window.removeEventListener("resize", o);
		};
	}, [e]), e.length === 0) return null;
	let r = /* @__PURE__ */ l("canvas", {
		ref: n,
		class: "vifee-page-notes",
		"aria-hidden": "true"
	}), i = t.shadowRoot?.getElementById("vifee-app");
	return i ? T(r, i) : r;
}
//#endregion
export { b as i, L as n, v as r, R as t };
