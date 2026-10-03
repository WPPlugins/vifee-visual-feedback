import { a as e, d as t, f as n, i as r, l as i, m as a, n as o, o as s, p as c, r as l, s as u, t as d, u as f } from "./icons-DaDMbNWK.js";
import { i as p, n as m, r as h, t as g } from "./i18n-BqCdTz5j.js";
import { i as _, n as v, o as ee, r as y, t as b } from "./branding-Dfk8zNSN.js";
import { c as x, d as S, f as C, i as w, l as te, n as T, r as E, t as D } from "./workflow-Dw8L1KCM.js";
import { a as O, i as k, r as ne, t as re } from "./position-observer-Ca1OQG43.js";
import { t as ie } from "./pointer-KwNxvTuC.js";
//#region node_modules/preact/compat/dist/compat.module.js
function ae(e, t) {
	for (var n in t) e[n] = t[n];
	return e;
}
function oe(e, t) {
	for (var n in e) if (n !== "__source" && !(n in t)) return !0;
	for (var r in t) if (r !== "__source" && e[r] !== t[r]) return !0;
	return !1;
}
function se(e, t) {
	this.props = e, this.context = t;
}
(se.prototype = new i()).isPureReactComponent = !0, se.prototype.shouldComponentUpdate = function(e, t) {
	return oe(this.props, e) || oe(this.state, t);
};
var ce = a.__b;
a.__b = function(e) {
	e.type && e.type.__f && e.ref && (e.props.ref = e.ref, e.ref = null), ce && ce(e);
}, typeof Symbol < "u" && Symbol.for;
var le = a.__e;
a.__e = function(e, t, n, r) {
	if (e.then) {
		for (var i, a = t; a = a.__;) if ((i = a.__c) && i.__c) return t.__e ?? (t.__e = n.__e, t.__k = n.__k || []), i.__c(e, t);
	}
	le(e, t, n, r);
};
var ue = a.unmount;
function de(e, t, n) {
	return e && (e.__c && e.__c.__H && (e.__c.__H.__.forEach(function(e) {
		typeof e.__c == "function" && e.__c();
	}), e.__c.__H = null), (e = ae({}, e)).__c != null && (e.__c.__P === n && (e.__c.__P = t), e.__c.__e = !0, e.__c = null), e.__k = e.__k && e.__k.map(function(e) {
		return de(e, t, n);
	})), e;
}
function fe(e, t, n) {
	return e && n && (e.__v = null, e.__k = e.__k && e.__k.map(function(e) {
		return fe(e, t, n);
	}), e.__c && e.__c.__P === t && (e.__e && n.appendChild(e.__e), e.__c.__e = !0, e.__c.__P = n)), e;
}
function A() {
	this.__u = 0, this.o = null, this.__b = null;
}
function pe(e) {
	var t = e.__ && e.__.__c;
	return t && t.__a && t.__a(e);
}
function me(e) {
	var t, n, r, i = null;
	function a(a) {
		if (t || (t = e()).then(function(e) {
			e && (i = e.default || e), r = !0;
		}, function(e) {
			n = e, r = !0;
		}), n) throw n;
		if (!r) throw t;
		return i ? c(i, a) : null;
	}
	return a.displayName = "Lazy", a.__f = !0, a;
}
function j() {
	this.i = null, this.l = null;
}
a.unmount = function(e) {
	var t = e.__c;
	t && (t.__z = !0), t && t.__R && t.__R(), t && 32 & e.__u && (e.type = null), ue && ue(e);
}, (A.prototype = new i()).__c = function(e, t) {
	var n = t.__c, r = this;
	r.o ??= [], r.o.push(n);
	var i = pe(r.__v), a = !1, o = function() {
		a || r.__z || (a = !0, n.__R = null, i ? i(c) : c());
	};
	n.__R = o;
	var s = n.__P;
	n.__P = null;
	var c = function() {
		if (!--r.__u) {
			if (r.state.__a) {
				var e = r.state.__a;
				r.__v.__k[0] = fe(e, e.__c.__P, e.__c.__O);
			}
			var t;
			for (r.setState({ __a: r.__b = null }); t = r.o.pop();) t.__P = s, t.forceUpdate();
		}
	};
	r.__u++ || 32 & t.__u || r.setState({ __a: r.__b = r.__v.__k[0] }), e.then(o, o);
}, A.prototype.componentWillUnmount = function() {
	this.o = [];
}, A.prototype.render = function(e, t) {
	if (this.__b) {
		if (this.__v.__k) {
			var r = document.createElement("div"), i = this.__v.__k[0].__c;
			this.__v.__k[0] = de(this.__b, r, i.__O = i.__P);
		}
		this.__b = null;
	}
	var a = t.__a && c(n, null, e.fallback);
	return a && (a.__u &= -33), [c(n, null, t.__a ? null : e.children), a];
};
var he = function(e, t, n) {
	if (++n[1] === n[0] && e.l.delete(t), e.props.revealOrder && (e.props.revealOrder[0] !== "t" || !e.l.size)) for (n = e.i; n;) {
		for (; n.length > 3;) n.pop()();
		if (n[1] < n[0]) break;
		e.i = n = n[2];
	}
};
(j.prototype = new i()).__a = function(e) {
	var t = this, n = pe(t.__v), r = t.l.get(e);
	return r[0]++, function(i) {
		var a = function() {
			t.props.revealOrder ? (r.push(i), he(t, e, r)) : i();
		};
		n ? n(a) : a();
	};
}, j.prototype.render = function(e) {
	this.i = null, this.l = /* @__PURE__ */ new Map();
	var t = f(e.children);
	e.revealOrder && e.revealOrder[0] === "b" && t.reverse();
	for (var n = t.length; n--;) this.l.set(t[n], this.i = [
		1,
		0,
		this.i
	]);
	return e.children;
}, j.prototype.componentDidUpdate = j.prototype.componentDidMount = function() {
	var e = this;
	this.l.forEach(function(t, n) {
		he(e, n, t);
	});
};
var ge = typeof Symbol < "u" && Symbol.for && Symbol.for("react.element") || 60103, _e = /^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/, ve = /^on(Ani|Tra|Tou|BeforeInp|Compo)/, ye = /[A-Z0-9]/g, be = typeof document < "u", xe = function(e) {
	return (typeof Symbol < "u" && typeof Symbol() == "symbol" ? /fil|che|rad/ : /fil|che|ra/).test(e);
};
i.prototype.isReactComponent = !0, [
	"componentWillMount",
	"componentWillReceiveProps",
	"componentWillUpdate"
].forEach(function(e) {
	Object.defineProperty(i.prototype, e, {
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
var Se = a.event;
a.event = function(e) {
	return Se && (e = Se(e)), e.persist = function() {}, e.isPropagationStopped = function() {
		return this.cancelBubble;
	}, e.isDefaultPrevented = function() {
		return this.defaultPrevented;
	}, e.nativeEvent = e;
};
var Ce = {
	configurable: !0,
	get: function() {
		return this.class;
	}
}, we = a.vnode;
a.vnode = function(e) {
	typeof e.type == "string" && function(e) {
		var t = e.props, n = e.type, r = {}, i = n.indexOf("-") == -1;
		for (var a in t) {
			var o = t[a];
			if (!(a === "value" && "defaultValue" in t && o == null || be && a === "children" && n === "noscript" || a === "class" || a === "className")) {
				var s = a.toLowerCase();
				a === "defaultValue" && "value" in t && t.value == null ? a = "value" : a === "download" && !0 === o ? o = "" : s === "translate" && o === "no" ? o = !1 : s[0] === "o" && s[1] === "n" ? s === "ondoubleclick" ? a = "ondblclick" : s !== "onchange" || n !== "input" && n !== "textarea" || xe(t.type) ? s === "onfocus" ? a = "onfocusin" : s === "onblur" ? a = "onfocusout" : ve.test(a) && (a = s) : s = a = "oninput" : i && _e.test(a) ? a = a.replace(ye, "-$&").toLowerCase() : o === null && (o = void 0), s === "oninput" && r[a = s] && (a = "oninputCapture"), r[a] = o;
			}
		}
		n == "select" && (r.multiple && Array.isArray(r.value) && (r.value = f(t.children).forEach(function(e) {
			e.props.selected = r.value.indexOf(e.props.value) != -1;
		})), r.defaultValue != null && (r.value = f(t.children).forEach(function(e) {
			e.props.selected = r.multiple ? r.defaultValue.indexOf(e.props.value) != -1 : r.defaultValue == e.props.value;
		}))), t.class && !t.className ? (r.class = t.class, Object.defineProperty(r, "className", Ce)) : t.className && (r.class = r.className = t.className), e.props = r;
	}(e), e.$$typeof = ge, we && we(e);
};
var Te = a.__r;
a.__r = function(e) {
	Te && Te(e), e.__c;
};
var Ee = a.diffed;
a.diffed = function(e) {
	Ee && Ee(e);
	var t = e.props, n = e.__e;
	n != null && e.type === "textarea" && "value" in t && t.value !== n.value && (n.value = t.value == null ? "" : t.value);
};
//#endregion
//#region src/core/page-identity.ts
var De = /* @__PURE__ */ new Set([
	"gclid",
	"fbclid",
	"msclkid",
	"vifee_token",
	"vifee_feedback",
	"_wpnonce"
]);
function Oe(e) {
	let t = new URL(e, window.location.href);
	if (t.protocol !== "http:" && t.protocol !== "https:") throw TypeError("Page URL must be HTTP or HTTPS.");
	let n = (t.pathname || "/").replace(/\/{2,}/g, "/"), r = t.search.slice(1).split("&").filter(Boolean).map((e, t) => {
		let n = e.split("=", 1)[0], r;
		try {
			r = decodeURIComponent(n);
		} catch {
			r = n;
		}
		return {
			pair: e,
			position: t,
			key: r
		};
	}).filter(({ key: e }) => {
		let t = e.toLowerCase();
		return !t.startsWith("utm_") && !De.has(t);
	}).sort((e, t) => e.key < t.key ? -1 : e.key > t.key ? 1 : e.position - t.position), i = t.port ? `:${t.port}` : "", a = r.length > 0 ? `?${r.map(({ pair: e }) => e).join("&")}` : "", o = `${t.hostname.toLowerCase()}${i}${n}${a}`;
	return {
		canonicalUrl: `${t.protocol}//${o}`,
		pageKey: o
	};
}
//#endregion
//#region src/core/navigation-observer.ts
var M = /* @__PURE__ */ new Set(), N = null, P = null, F = null;
function ke() {
	try {
		return Oe(window.location.href);
	} catch {
		return null;
	}
}
function I() {
	let e = ke();
	!e || e.pageKey === F || (F = e.pageKey, M.forEach((t) => t(e)));
}
function Ae() {
	N || (F = ke()?.pageKey ?? null, N = history.pushState, P = history.replaceState, history.pushState = function(...e) {
		N?.apply(this, e), I();
	}, history.replaceState = function(...e) {
		P?.apply(this, e), I();
	}, window.addEventListener("popstate", I));
}
function je() {
	!N || !P || (history.pushState = N, history.replaceState = P, N = null, P = null, F = null, window.removeEventListener("popstate", I));
}
function Me(e) {
	M.add(e), Ae();
	let t = !0;
	return () => {
		t && (t = !1, M.delete(e), M.size === 0 && je());
	};
}
//#endregion
//#region src/features/comments/composer-toolbar.tsx
var L = 1e4;
function Ne(e) {
	return e >= L;
}
var Pe = 3, Fe = [
	"P",
	"DIV",
	"PRE"
];
function Ie(e) {
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t : e.ownerDocument ?? e;
}
function Le(e, t, n) {
	return e && t ? "shadow-root" : e && n ? "composed-ranges" : "document-fallback";
}
function Re(e, t) {
	let n = t.startContainer, r = t.endContainer;
	if (!n || !r) return null;
	try {
		let i = e.createRange();
		return i.setStart(n, t.startOffset), i.setEnd(r, t.endOffset), i;
	} catch {
		return null;
	}
}
function R(e) {
	let t = Ie(e);
	return typeof t.getSelection == "function" ? t.getSelection() : t.defaultView?.getSelection() ?? null;
}
function ze(e) {
	return R(e);
}
function z(e, t) {
	let n = R(t.startContainer) ?? e.defaultView?.getSelection() ?? null;
	n && (n.removeAllRanges(), n.addRange(t));
}
function Be(e, t) {
	let n = e.getRootNode();
	if (!(n instanceof ShadowRoot)) return null;
	let r = t;
	if (typeof r.getComposedRanges != "function") return null;
	let i = r.getComposedRanges({ shadowRoots: [n] })[0];
	if (!i) return null;
	let a = Re(e.ownerDocument, i);
	return a && e.contains(a.commonAncestorContainer) ? a : null;
}
function Ve(e) {
	let t = e.getRootNode(), n = t instanceof ShadowRoot, r = t, i = Le(n, n && typeof r.getSelection == "function", typeof e.ownerDocument.getSelection()?.getComposedRanges == "function"), a;
	if (a = i === "shadow-root" ? r.getSelection() : R(e), !a || a.rangeCount === 0) return null;
	if (i === "composed-ranges") return Be(e, a);
	let o = a.getRangeAt(0);
	return e.contains(o.commonAncestorContainer) ? o : null;
}
function He(e, t, n) {
	let r = e.nodeType === Pe ? e.parentNode : e;
	for (; r && r !== t;) {
		if (r.nodeType === 1 && n.includes(r.tagName)) return r;
		r = r.parentNode;
	}
	return null;
}
function Ue(e, t, n) {
	let r = n.createElement(e);
	r.appendChild(t.extractContents()), t.insertNode(r);
	let i = n.createRange();
	i.selectNodeContents(r), z(n, i);
}
function We(e, t) {
	let n = e.parentNode;
	if (!n) return;
	let r = Array.prototype.indexOf.call(n.childNodes, e), i = e.firstChild, a = e.lastChild;
	for (; e.firstChild;) n.insertBefore(e.firstChild, e);
	e.remove();
	let o = t.createRange();
	i && a ? (o.setStartBefore(i), o.setEndAfter(a)) : (o.setStart(n, Math.max(r, 0)), o.collapse(!0)), z(t, o);
}
function Ge(e, t, n, r) {
	let i = He(t.commonAncestorContainer, n, [e.toUpperCase()]);
	i ? We(i, r) : Ue(e, t, r);
}
function Ke(e, t) {
	let n = t;
	for (; n && n.parentNode !== e;) n = n.parentNode;
	if (!n || n.nodeType !== 1) return null;
	let r = n;
	return Fe.includes(r.tagName) ? r : null;
}
function qe(e, t) {
	let n = Ke(e, t.startContainer), r = Ke(e, t.endContainer);
	if (!n || !r) return [];
	let i = [], a = n;
	for (; a && (Fe.includes(a.tagName) && i.push(a), a !== r);) a = a.nextElementSibling;
	return i;
}
function Je(e, t) {
	let n = [], r = t.createDocumentFragment();
	for (let i of Array.from(e.childNodes)) {
		if (i.nodeName === "BR") {
			n.push(r), r = t.createDocumentFragment();
			continue;
		}
		r.appendChild(i);
	}
	n.push(r);
	let i = n.filter((e) => e.hasChildNodes());
	return i.length > 0 ? i : n.slice(0, 1);
}
function Ye(e, t, n) {
	let r = n.createElement(t);
	e[0].parentNode?.insertBefore(r, e[0]);
	for (let t of e) {
		for (let e of Je(t, n)) {
			let t = n.createElement("li");
			t.appendChild(e), r.appendChild(t);
		}
		t.remove();
	}
	let i = n.createRange();
	i.selectNodeContents(r), z(n, i);
}
function Xe(e, t) {
	let n = e.parentNode;
	if (!n) return;
	let r = [];
	for (let i of Array.from(e.children)) {
		if (i.tagName !== "LI") continue;
		let a = t.createElement("p");
		for (; i.firstChild;) a.appendChild(i.firstChild);
		r.push(a), n.insertBefore(a, e);
	}
	if (e.remove(), r.length === 0) return;
	let i = t.createRange();
	i.setStartBefore(r[0]), i.setEndAfter(r[r.length - 1]), z(t, i);
}
function Ze(e, t, n) {
	let r = n.createElement(t);
	for (; e.firstChild;) r.appendChild(e.firstChild);
	e.parentNode?.replaceChild(r, e);
	let i = n.createRange();
	i.selectNodeContents(r), z(n, i);
}
function Qe(e, t) {
	let n = t.ownerDocument, r = ze(t);
	if (!r || r.rangeCount === 0 || !t.contains(r.anchorNode)) return;
	let i = r.getRangeAt(0), a = He(i.commonAncestorContainer, t, ["UL", "OL"]);
	if (a) {
		a.tagName.toLowerCase() === e ? Xe(a, n) : Ze(a, e, n);
		return;
	}
	let o = qe(t, i);
	o.length > 0 && Ye(o, e, n);
}
function $e(e, t) {
	let n = e.ownerDocument, r = ze(e);
	if (!r || r.rangeCount === 0) return null;
	let i = r.getRangeAt(0);
	if (!e.contains(i.commonAncestorContainer)) return null;
	i.deleteContents();
	let a = n.createTextNode(t);
	return i.insertNode(a), i.collapse(!1), z(n, i), a;
}
function et(e) {
	let t = Ve(e);
	if (!t) return;
	let n = window.prompt(g("Link URL", "vifee-visual-feedback"));
	if (!n || !/^https?:\/\//i.test(n)) return;
	let r = e.ownerDocument, i = r.createElement("a");
	if (i.setAttribute("href", n), t.collapsed) {
		i.textContent = n, t.insertNode(i);
		let e = r.createRange();
		e.setStartAfter(i), e.collapse(!0), z(r, e);
		return;
	}
	i.appendChild(t.extractContents()), t.insertNode(i);
	let a = r.createRange();
	a.selectNodeContents(i), z(r, a);
}
function B(e, t) {
	return {
		label: e,
		run: (e) => {
			let n = Ve(e);
			n && Ge(t, n, e, e.ownerDocument);
		}
	};
}
var tt = [
	{
		...B(g("Bold", "vifee-visual-feedback"), "strong"),
		glyph: "B",
		glyphClass: "bold"
	},
	{
		...B(g("Italic", "vifee-visual-feedback"), "em"),
		glyph: "I",
		glyphClass: "italic"
	},
	{
		...B(g("Inline code", "vifee-visual-feedback"), "code"),
		icon: "code"
	},
	{
		label: g("Link", "vifee-visual-feedback"),
		icon: "link",
		run: et
	},
	{
		label: g("List", "vifee-visual-feedback"),
		icon: "list",
		run: (e) => Qe("ul", e)
	},
	{
		label: g("Ordered list", "vifee-visual-feedback"),
		icon: "list-ordered",
		run: (e) => Qe("ol", e)
	}
];
function nt({ editor: e, onEdit: t }) {
	let n = (n) => {
		let r = e.current;
		r && (n.run(r), r.focus(), t());
	};
	return /* @__PURE__ */ o("div", {
		class: "vifee-composer-toolbar",
		role: "toolbar",
		"aria-label": g("Markdown formatting", "vifee-visual-feedback"),
		children: tt.map((e) => /* @__PURE__ */ o("button", {
			type: "button",
			class: "vifee-composer-toolbar__button",
			"aria-label": e.label,
			title: e.label,
			onMouseDown: (e) => e.preventDefault(),
			onClick: () => n(e),
			children: e.icon ? /* @__PURE__ */ o(d, {
				name: e.icon,
				size: 14
			}) : /* @__PURE__ */ o("span", {
				class: `vifee-composer-toolbar__glyph vifee-composer-toolbar__glyph--${e.glyphClass}`,
				"aria-hidden": "true",
				children: e.glyph
			})
		}, e.label))
	});
}
//#endregion
//#region src/shared/markdown/serialize.ts
var rt = 3, it = 1, at = /* @__PURE__ */ new Set([
	"P",
	"DIV",
	"LI",
	"PRE"
]);
function ot(e) {
	return /^https?:\/\//i.test(e);
}
function V(e) {
	let t = "";
	for (let n of Array.from(e.childNodes)) t += st(n);
	return t;
}
function st(e) {
	if (e.nodeType === rt) return e.nodeValue ?? "";
	if (e.nodeType !== it) return "";
	let t = e;
	switch (t.tagName) {
		case "BR": return "\n";
		case "STRONG":
		case "B": return `**${V(t)}**`;
		case "EM":
		case "I": return `*${V(t)}*`;
		case "CODE": return `\`${V(t)}\``;
		case "A": {
			let e = V(t), n = t.getAttribute("href");
			return n && ot(n) ? `[${e}](${n})` : e;
		}
		default: return V(t);
	}
}
function H(e) {
	let t = [], n = [], r = () => {
		let e = n.join("").trim();
		e !== "" && t.push(e), n = [];
	};
	for (let i of Array.from(e.childNodes)) {
		if (i.nodeType === rt) {
			n.push(i.nodeValue ?? "");
			continue;
		}
		if (i.nodeType !== it) continue;
		let e = i;
		if (e.tagName === "UL" || e.tagName === "OL") {
			r();
			let n = [];
			for (let t of Array.from(e.children)) {
				if (t.tagName !== "LI") continue;
				let r = V(t).trim();
				r !== "" && n.push(e.tagName === "UL" ? `- ${r}` : `${n.length + 1}. ${r}`);
			}
			n.length > 0 && t.push(n.join("\n"));
			continue;
		}
		if (at.has(e.tagName)) {
			r();
			let n = V(e).trim();
			n !== "" && t.push(n);
			continue;
		}
		n.push(st(e));
	}
	return r(), t.join("\n\n");
}
//#endregion
//#region src/features/comments/comment-form.tsx
var ct = "Describe the issue or what needs fixing on this element…";
function lt({ draft: t, pending: n, error: r, onChange: i, onSubmit: a, onCancel: s, gateway: c, screenshotEnabled: u, regionScreenshotEnabled: f, imageUploadEnabled: p, attachmentLimit: m }) {
	let h = l(null);
	e(() => {
		let e = h.current;
		e && t.content !== "" && (e.innerHTML = S(t.content)), e?.focus();
	}, []);
	let _ = () => {
		h.current && i({ content: H(h.current) });
	}, v = (e) => {
		let t = h.current;
		if (!t) return;
		e.preventDefault();
		let n = e.clipboardData?.getData("text/plain") ?? "";
		if (!n) return;
		let r = L - H(t).length;
		if (r <= 0) return;
		let i = $e(t, r < n.length ? n.slice(0, r) : n);
		if (!i) {
			_();
			return;
		}
		let a = H(t).length - L;
		for (; a > 0 && i.nodeValue;) {
			let e = Math.min(a, i.nodeValue.length);
			i.nodeValue = i.nodeValue.slice(0, i.nodeValue.length - e), a -= e;
		}
		_();
	}, y = (e) => {
		e.inputType !== "insertText" || !h.current || Ne(H(h.current).length) && e.preventDefault();
	}, b = (e) => {
		e.key === "Escape" ? s() : (e.ctrlKey || e.metaKey) && e.key === "Enter" && !n && t.content.trim() && (e.preventDefault(), a());
	}, w = g(ct, "vifee-visual-feedback");
	return /* @__PURE__ */ o("form", {
		class: "vifee-comment-form",
		"aria-label": g("New comment", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), a();
		},
		onKeyDown: b,
		children: [
			/* @__PURE__ */ o("div", {
				class: "vifee-comment-form__header",
				children: [/* @__PURE__ */ o("div", {
					class: "vifee-comment-form__title",
					children: [/* @__PURE__ */ o(d, {
						name: "message-circle",
						size: 16
					}), /* @__PURE__ */ o("span", { children: g("Add comment", "vifee-visual-feedback") })]
				}), /* @__PURE__ */ o(C, {
					label: g("Close", "vifee-visual-feedback"),
					icon: "x",
					onClick: s
				})]
			}),
			/* @__PURE__ */ o(nt, {
				editor: h,
				onEdit: _
			}),
			/* @__PURE__ */ o("div", {
				ref: h,
				class: "vifee-composer",
				contentEditable: !0,
				role: "textbox",
				"aria-multiline": "true",
				"aria-label": w,
				"data-placeholder": w,
				onInput: _,
				onPaste: v,
				onBeforeInput: y
			}),
			(u || f || p) && /* @__PURE__ */ o(ee, {
				gateway: c,
				attachments: t.attachments,
				maximum: m,
				regionEnabled: f,
				uploadEnabled: p,
				onChange: (e) => i({ attachments: e })
			}),
			/* @__PURE__ */ o("div", {
				class: "vifee-comment-form__footer",
				children: [/* @__PURE__ */ o("label", { children: [/* @__PURE__ */ o("span", { children: g("Priority:", "vifee-visual-feedback") }), /* @__PURE__ */ o("select", {
					value: t.priority,
					onChange: (e) => i({ priority: e.currentTarget.value }),
					children: te().map((e) => /* @__PURE__ */ o("option", {
						value: e.key,
						children: e.label
					}, e.key))
				})] }), /* @__PURE__ */ o("label", { children: [/* @__PURE__ */ o("span", { children: g("Issue type:", "vifee-visual-feedback") }), /* @__PURE__ */ o("select", {
					value: t.issueType,
					onChange: (e) => i({ issueType: e.currentTarget.value }),
					children: x().map((e) => /* @__PURE__ */ o("option", {
						value: e.key,
						children: e.label
					}, e.key))
				})] })]
			}),
			/* @__PURE__ */ o("div", {
				class: "vifee-form-hint",
				children: [/* @__PURE__ */ o("span", { children: [
					g("Press", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ o("kbd", { children: "Ctrl" }),
					" + ",
					/* @__PURE__ */ o("kbd", { children: "Enter" }),
					" ",
					g("to save quickly", "vifee-visual-feedback")
				] }), /* @__PURE__ */ o("button", {
					class: "vifee-button vifee-button--primary",
					type: "submit",
					disabled: n || !t.content.trim(),
					children: g(n ? "Adding…" : "Add comment", "vifee-visual-feedback")
				})]
			}),
			r && /* @__PURE__ */ o("p", {
				class: "vifee-form-error",
				role: "alert",
				children: r
			})
		]
	});
}
//#endregion
//#region src/core/error-collector.ts
var ut = 10, dt = 300, ft = 300, U = [], pt = !1;
function W(e, t) {
	let n = String(e ?? "").trim();
	return n.length > t ? `${n.slice(0, t)}…` : n;
}
function mt(e) {
	if (e.message === "") return;
	let t = U[U.length - 1];
	t && t.message === e.message && t.line === e.line || (U.push(e), U.length > ut && U.shift());
}
function ht(e) {
	mt({
		message: W(e.message, dt),
		source: e.filename ? W(e.filename, ft) : void 0,
		line: typeof e.lineno == "number" && e.lineno > 0 ? e.lineno : void 0
	});
}
function gt(e) {
	let t = e.reason;
	mt({ message: W(`Unhandled promise rejection: ${t instanceof Error ? t.message : String(t)}`, dt) });
}
function _t(e = window) {
	pt || (pt = !0, e.addEventListener("error", ht), e.addEventListener("unhandledrejection", gt));
}
function vt() {
	return U.slice();
}
//#endregion
//#region src/core/technical-metadata.ts
function yt(e = bt()) {
	let t = Number.isFinite(e.devicePixelRatio) && e.devicePixelRatio > 0 ? e.devicePixelRatio : 1;
	return {
		browser: xt(e.userAgent),
		os: St(e.userAgentDataPlatform, e.platform, e.userAgent),
		viewport: `${Math.round(e.viewportWidth)}x${Math.round(e.viewportHeight)}`,
		screen: `${Math.round(e.screenWidth * t)}x${Math.round(e.screenHeight * t)}`,
		scale: `${Number((t * 100).toFixed(1))}%`,
		errors: vt()
	};
}
function bt() {
	let e = navigator;
	return {
		userAgent: navigator.userAgent,
		platform: navigator.platform ?? "",
		userAgentDataPlatform: e.userAgentData?.platform,
		viewportWidth: window.innerWidth,
		viewportHeight: window.innerHeight,
		screenWidth: window.screen.width,
		screenHeight: window.screen.height,
		devicePixelRatio: window.devicePixelRatio
	};
}
function xt(e) {
	for (let [t, n] of [
		[/Edg\/(\d+(?:\.\d+)?)/, "Edge"],
		[/OPR\/(\d+(?:\.\d+)?)/, "Opera"],
		[/Firefox\/(\d+(?:\.\d+)?)/, "Firefox"],
		[/Chrome\/(\d+(?:\.\d+)?)/, "Chrome"],
		[/Version\/(\d+(?:\.\d+)?).*Safari\//, "Safari"]
	]) {
		let r = e.match(t);
		if (r) return `${n} ${r[1]}`;
	}
	return g("Unknown", "vifee-visual-feedback");
}
function St(e, t, n) {
	let r = Ct(e ?? "");
	if (r) return r;
	let i = Ct(t);
	return i && i !== "Linux" ? i : /Windows NT/i.test(n) ? "Windows" : /Android/i.test(n) ? "Android" : /iPhone|iPad|iPod/i.test(n) ? "iOS" : /Mac OS X/i.test(n) ? "macOS" : /Linux/i.test(n) ? "Linux" : i ?? g("Unknown", "vifee-visual-feedback");
}
function Ct(e) {
	return /Windows|Win32|Win64/i.test(e) ? "Windows" : /macOS|MacIntel|MacPPC/i.test(e) ? "macOS" : /Android/i.test(e) ? "Android" : /iPhone|iPad|iPod/i.test(e) ? "iOS" : /Linux/i.test(e) ? "Linux" : null;
}
//#endregion
//#region src/features/picker/picker-overlay.tsx
function wt({ onSelect: e, onCancel: t }) {
	let n = l(null), [r, i] = s(null);
	function a(e, t) {
		let r = n.current?.getRootNode(), i = r instanceof ShadowRoot && r.host instanceof HTMLElement ? r.host : null, a = i?.style.display ?? "";
		i && (i.style.display = "none");
		try {
			return ne(e, t);
		} finally {
			i && (i.style.display = a);
		}
	}
	function c(e, t) {
		return document.elementsFromPoint(e, t).find((e) => !k(e)) ?? null;
	}
	return u(() => {
		let n = (n) => {
			if (n.key === "Escape") {
				t();
				return;
			}
			if (n.key !== "Enter") return;
			let r = document.activeElement;
			if (!(r instanceof HTMLElement) || r === document.body || k(r)) return;
			n.preventDefault();
			let i = r.getBoundingClientRect();
			e(a(i.left + i.width / 2, i.top + i.height / 2));
		}, r = (e) => {
			let t = e.target;
			i(t instanceof HTMLElement && t !== document.body && !k(t) ? t.getBoundingClientRect() : null);
		};
		return document.addEventListener("keydown", n), document.addEventListener("focusin", r), () => {
			document.removeEventListener("keydown", n), document.removeEventListener("focusin", r);
		};
	}, [t, e]), /* @__PURE__ */ o("div", {
		ref: n,
		class: "vifee-picker",
		role: "button",
		tabIndex: 0,
		"aria-label": g("Select comment location", "vifee-visual-feedback"),
		onPointerMove: (e) => i(c(e.clientX, e.clientY)?.getBoundingClientRect() ?? null),
		onPointerDown: (e) => {
			e.target.closest(".vifee-picker__hint") || e.preventDefault();
		},
		onClick: (t) => {
			t.target.closest(".vifee-picker__hint") || e(a(t.clientX, t.clientY));
		},
		children: [r && /* @__PURE__ */ o("div", {
			class: "vifee-picker__highlight",
			style: {
				left: r.left,
				top: r.top,
				width: r.width,
				height: r.height
			}
		}), /* @__PURE__ */ o("div", {
			class: "vifee-picker__hint",
			children: [/* @__PURE__ */ o("span", { children: ie() ? g("Tap the spot to place a pin", "vifee-visual-feedback") : g("Click the spot, or press Tab then Enter to select the focused element", "vifee-visual-feedback") }), /* @__PURE__ */ o("button", {
				type: "button",
				onClick: t,
				children: [
					g("Cancel", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ o("kbd", { children: "Esc" })
				]
			})]
		})]
	});
}
//#endregion
//#region assets/vifee-pin.svg?raw
var Tt = "<svg width=\"150\" height=\"150\" viewBox=\"0 0 150 150\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<ellipse cx=\"75.1882\" cy=\"75.0672\" rx=\"69.0906\" ry=\"68.0965\" fill=\"#0EA5E9\"/>\n<path d=\"M53.6799 125.135C53.9734 125.006 54.2332 124.812 54.4389 124.565C54.7832 124.176 55.0835 123.749 55.3343 123.293C55.8005 122.421 56.235 121.518 56.6552 120.645L59.3905 114.963C62.5875 108.323 65.8936 101.457 69.1262 94.6945C69.3133 94.3012 69.5111 93.9129 69.709 93.5229C70.4258 92.1086 71.1644 90.6513 71.4739 88.9643C72.0896 89.3133 72.6986 89.6609 73.3 90.0066C74.997 90.9807 76.5982 91.9017 78.2867 92.727C80.6425 93.8795 83.0886 94.9351 85.4543 95.9562C86.1108 96.2393 86.7669 96.523 87.4223 96.8081C88.5848 97.3145 89.6688 97.0032 90.4749 95.9316L90.5446 95.8393C90.8429 95.4668 91.1077 95.0686 91.3364 94.6496C95.6744 86.1236 95.4958 78.1731 90.7836 70.3566C91.5955 69.7855 92.4016 69.2201 93.2014 68.6604C95.2671 67.2129 97.2181 65.8456 99.2002 64.4349C102.86 61.8306 107.186 58.7429 111.52 55.5943C112.302 55.0404 113.004 54.3807 113.607 53.6342C114.95 51.9246 114.673 49.6355 112.948 48.1921C108.246 44.2555 102.854 40.7459 95.9855 37.146C92.5211 35.33 88.9617 33.5592 85.5197 31.8461C83.8765 31.0285 82.2347 30.2083 80.5942 29.3856C79.7509 28.9604 78.911 28.5263 78.0718 28.0915C76.3576 27.2032 74.5865 26.2874 72.8008 25.4701C71.2699 24.769 69.9851 24.675 68.9794 25.1954C67.9504 25.7263 67.254 26.8805 66.9153 28.6238C65.7226 34.7622 65.3262 40.9051 65.0976 48.2402C65.0264 50.4951 64.9856 52.7734 64.9456 54.977C64.9281 55.9014 64.9105 56.8209 64.8928 57.7358C64.0496 58.1837 63.1919 58.6232 62.3612 59.0486C60.3741 60.066 58.3193 61.1187 56.4056 62.3234C52.2855 64.9557 48.8512 68.5373 46.3875 72.771C45.509 74.2454 45.7152 75.2304 47.1222 76.2836C47.4377 76.516 47.7723 76.7211 48.1224 76.8965C52.7934 79.293 57.4663 81.6852 62.1414 84.0733C63.4483 84.7404 64.7585 85.4061 66.0867 86.078L67.5869 86.8384C67.4236 87.1206 67.2618 87.3951 67.1026 87.6647C66.6302 88.4651 66.1839 89.2215 65.8037 90.0199L65.7813 90.0664C63.5922 94.6667 61.3286 99.4239 59.1913 104.146C57.1814 108.587 55.1921 113.127 53.2688 117.518L51.6864 121.128C51.4047 121.716 51.2048 122.341 51.0924 122.984C51.0096 123.402 51.0706 123.837 51.2652 124.216C51.4599 124.596 51.7768 124.898 52.1642 125.073C52.3983 125.191 52.6543 125.257 52.9157 125.268C53.177 125.278 53.4375 125.233 53.6799 125.135ZM88.2555 82.2439C88.7861 84.8035 88.3573 88.6628 87.1894 91.9625C80.6763 89.0834 74.381 85.594 68.2899 82.2175C62.8109 79.1804 57.149 76.0421 51.3059 73.3308C52.6973 71.3711 54.4549 69.7022 56.4812 68.4165C58.6159 67.1049 60.8605 65.8834 63.031 64.7018C63.9614 64.1951 64.892 63.6887 65.8172 63.1733C65.9178 63.1175 66.0048 63.0909 66.1521 63.0205C69.7425 61.3073 69.8519 61.1429 70.0543 57.1571C70.1786 54.7116 70.2942 52.2658 70.4015 49.8197C70.5817 45.8483 70.7686 41.7417 71.0105 37.7082C71.1189 35.9149 71.3601 34.1509 71.616 32.2822C71.7097 31.599 71.8037 30.9063 71.8935 30.2075C82.5009 35.8513 92.358 41.9707 102.785 48.4442C104.529 49.5266 106.279 50.611 108.034 51.6974C107.549 52.0637 107.077 52.4232 106.612 52.7759C105.332 53.748 104.124 54.6682 102.891 55.561L101.277 56.73C96.5536 60.152 91.6692 63.6892 86.8213 67.1037C85.2982 68.1782 84.7875 69.5653 85.2619 71.3493C85.4876 72.1972 85.7444 73.0482 85.9923 73.8706C86.2014 74.5632 86.4177 75.2795 86.6129 75.9863C86.7424 76.4555 86.8747 76.9239 87.0068 77.392C87.4543 78.9756 87.9173 80.6139 88.2549 82.2426L88.2555 82.2439Z\" fill=\"#FAFAFA\"/>\n<path d=\"M2.65331 54.9581C-3.97529 81.0578 1.82924 104.082 19.9177 123.404C20.3883 123.903 20.8686 124.402 21.3482 124.883C31.065 134.617 43.1677 140.627 52.7572 144.809C56.8732 146.61 77.9922 148.796 83.7065 147.944C117.665 142.863 140.012 123.676 147.795 91.5755C149.281 85.2874 150.021 78.8457 150 72.3838C150.036 57.1616 143.639 39.4646 130.445 26.2105C129.086 25.0853 127.732 23.9197 126.424 22.7901C123.585 20.3454 120.651 17.8141 117.581 15.6556C94.1321 -0.878477 69.7679 -0.970835 45.1687 7.79685C22.8964 15.7268 8.59357 31.5982 2.65331 54.9581ZM45.2641 15.6094C66.8474 6.62356 88.5037 5.03784 109.626 18.496C113.488 20.9593 123.784 29.2959 125.405 30.5481L125.509 30.625L125.595 30.7207C133.836 39.4749 143.272 55.4816 143.064 71.9361C142.995 78.972 142.044 85.9714 140.233 92.7699C134.868 112.306 122.041 126.544 101.019 136.283C79.6475 146.534 48.9991 136.17 40.8447 130.777C31.8317 124.604 23.9452 116.924 17.5299 108.074C7.46919 93.804 5.21201 73.2922 10.6182 54.5412C13.148 45.8833 17.5695 37.8978 23.562 31.164C29.5545 24.4303 36.9677 19.117 45.2641 15.6094V15.6094Z\" fill=\"#FAFAFA\"/>\n</svg>\n", Et = 80;
function Dt({ feedback: e, position: t, active: n, onOpen: r }) {
	let i = `is-priority-${e.priority}`, a = n ? " is-active" : "", s = e.uuid.startsWith("pending:") ? " is-pending" : "";
	return /* @__PURE__ */ o("button", {
		type: "button",
		class: `vifee-pin ${i}${a}${s}`,
		style: {
			left: t.x,
			top: t.y
		},
		"aria-label": p(g("Comment: %s", "vifee-visual-feedback"), Ot(e.content)),
		onClick: r,
		children: /* @__PURE__ */ o("span", {
			"aria-hidden": "true",
			dangerouslySetInnerHTML: { __html: Tt }
		})
	});
}
function Ot(e) {
	let t = e.replace(/\s+/g, " ").trim();
	return t.length > Et ? `${t.slice(0, Et).trimEnd()}…` : t;
}
//#endregion
//#region src/features/pins/pin-layer.tsx
function kt({ feedback: e, openUuid: t, onOpen: n }) {
	let [r, i] = s(/* @__PURE__ */ new Map()), a = l(null);
	return u(() => (a.current = re(i), () => {
		a.current?.destroy(), a.current = null;
	}), []), u(() => {
		a.current?.set(new Map(e.map((e) => [e.uuid, e.anchor])));
	}, [e]), /* @__PURE__ */ o("div", {
		class: "vifee-pin-layer",
		"aria-label": g("Comments on the page", "vifee-visual-feedback"),
		children: e.map((e) => {
			let i = r.get(e.uuid) ?? O(e.anchor);
			return /* @__PURE__ */ o(Dt, {
				feedback: e,
				position: {
					x: i.x - window.scrollX,
					y: i.y - window.scrollY
				},
				active: t === e.uuid,
				onOpen: () => n(e.uuid)
			}, e.uuid);
		})
	});
}
//#endregion
//#region src/state/feedback-store.ts
var At = () => ({
	content: "",
	priority: T(),
	issueType: D(),
	metadata: {},
	attachments: []
}), jt = class {
	gateway;
	state = {
		page: null,
		feedback: [],
		allFeedback: [],
		mode: "idle",
		selectedAnchor: null,
		openFeedbackUuid: null,
		loading: !1,
		loadingOther: !1,
		pendingUuid: null,
		draft: At(),
		error: null
	};
	listeners = /* @__PURE__ */ new Set();
	loadController = null;
	feedbackVersion = 0;
	constructor(e) {
		this.gateway = e;
	}
	snapshot = () => this.state;
	subscribe = (e) => (this.listeners.add(e), () => this.listeners.delete(e));
	async loadPage(e) {
		this.loadController?.abort();
		let t = new AbortController();
		this.loadController = t, this.setState({
			page: e,
			loading: !0,
			error: null,
			openFeedbackUuid: null
		});
		let n = this.feedbackVersion;
		try {
			let r = await this.gateway.list({ pageKey: e.pageKey }, { signal: t.signal });
			if (t.signal.aborted) return;
			if (this.feedbackVersion !== n) {
				this.setState({ loading: !1 });
				return;
			}
			this.setState({
				feedback: r.items,
				loading: !1
			});
		} catch (e) {
			if (t.signal.aborted) return;
			this.setState({
				loading: !1,
				error: e instanceof Error ? e.message : g("Failed to load comments.", "vifee-visual-feedback")
			});
		}
	}
	async loadOtherPages() {
		if (!this.state.loadingOther) {
			this.setState({ loadingOther: !0 });
			try {
				let e = await this.gateway.list({});
				this.setState({
					allFeedback: e.items,
					loadingOther: !1
				});
			} catch (e) {
				this.setState({
					loadingOther: !1,
					error: e instanceof Error ? e.message : g("Failed to load other comments.", "vifee-visual-feedback")
				});
			}
		}
	}
	beginPick() {
		this.setState({
			mode: "picking",
			selectedAnchor: null,
			openFeedbackUuid: null,
			error: null
		});
	}
	cancelPick() {
		this.setState({
			mode: "idle",
			selectedAnchor: null
		});
	}
	selectAnchor(e) {
		this.setState({
			mode: "composing",
			selectedAnchor: e,
			openFeedbackUuid: null,
			error: null
		});
	}
	setDraft(e) {
		this.setState({
			draft: {
				...this.state.draft,
				...e
			},
			error: null
		});
	}
	async createFeedback() {
		let { page: e, selectedAnchor: t, draft: n } = this.state;
		if (!e || !t || !n.content.trim() || this.state.pendingUuid) return null;
		let r = `pending:${_()}`, i = (/* @__PURE__ */ new Date()).toISOString(), a = {
			uuid: r,
			page: e,
			anchor: t,
			content: n.content.trim(),
			status: E(),
			priority: n.priority,
			issueType: n.issueType,
			author: { identity: "pending" },
			metadata: n.metadata,
			recordVersion: 0,
			createdAt: i,
			updatedAt: i
		};
		this.feedbackVersion += 1, this.setState({
			feedback: [...this.state.feedback, a],
			pendingUuid: r,
			error: null
		});
		try {
			let i = await this.gateway.create({
				page: e,
				anchor: t,
				content: n.content.trim(),
				priority: n.priority,
				issueType: n.issueType,
				attachmentUuids: n.attachments.map((e) => e.uuid),
				metadata: n.metadata
			}, _());
			return this.feedbackVersion += 1, this.setState({
				feedback: this.state.feedback.map((e) => e.uuid === r ? i : e),
				pendingUuid: null,
				selectedAnchor: null,
				mode: "idle",
				draft: At(),
				openFeedbackUuid: i.uuid
			}), n.attachments.forEach((e) => URL.revokeObjectURL(e.downloadUrl)), i;
		} catch (e) {
			return this.feedbackVersion += 1, this.setState({
				feedback: this.state.feedback.filter((e) => e.uuid !== r),
				pendingUuid: null,
				error: e instanceof Error ? e.message : g("Failed to add the comment.", "vifee-visual-feedback")
			}), null;
		}
	}
	openFeedback(e) {
		this.setState({ openFeedbackUuid: e });
	}
	closeFeedback() {
		this.setState({ openFeedbackUuid: null });
	}
	replaceFeedback(e) {
		if (e.status === "archived") {
			this.removeFeedback(e.uuid);
			return;
		}
		this.feedbackVersion += 1, this.setState({
			feedback: this.state.feedback.map((t) => t.uuid === e.uuid ? e : t),
			allFeedback: this.state.allFeedback.map((t) => t.uuid === e.uuid ? e : t)
		});
	}
	removeFeedback(e) {
		this.feedbackVersion += 1, this.setState({
			feedback: this.state.feedback.filter((t) => t.uuid !== e),
			allFeedback: this.state.allFeedback.filter((t) => t.uuid !== e),
			openFeedbackUuid: this.state.openFeedbackUuid === e ? null : this.state.openFeedbackUuid
		});
	}
	destroy() {
		this.loadController?.abort(), this.listeners.clear();
	}
	setState(e) {
		this.state = {
			...this.state,
			...e
		}, this.listeners.forEach((e) => e());
	}
}, Mt = 80, Nt = 160;
function G(e) {
	let t = O(e), n = t.y - window.scrollY;
	(n < Mt || n > window.innerHeight - Nt) && window.scrollTo({
		top: Math.max(0, t.y - window.innerHeight / 3),
		behavior: "smooth"
	});
}
//#endregion
//#region src/core/safe-storage.ts
function Pt(e, t) {
	try {
		return e().getItem(t);
	} catch {
		return null;
	}
}
function Ft(e, t, n) {
	try {
		e().setItem(t, n);
	} catch {}
}
function It(e, t) {
	try {
		e().removeItem(t);
	} catch {}
}
var K = () => window.sessionStorage, Lt = (e) => Pt(K, e), Rt = (e, t) => Ft(K, e, t), zt = (e) => It(K, e);
//#endregion
//#region src/ui/launcher.tsx
function Bt({ label: e, count: t = 0, onClick: n, icon: r, iconSize: i = 20, class: a = "", hidden: s = !1 }) {
	return /* @__PURE__ */ o("button", {
		hidden: s,
		class: `vifee-launcher ${a}`.trim(),
		type: "button",
		"aria-label": e,
		title: e,
		onClick: n,
		children: [r && /* @__PURE__ */ o(d, {
			name: r,
			size: i,
			class: "vifee-launcher__icon"
		}), t > 0 && /* @__PURE__ */ o("span", {
			class: "vifee-launcher__count",
			children: t
		})]
	});
}
//#endregion
//#region src/app.tsx
var Vt = "vifee:pins-hidden", Ht = me(() => import("./comment-popover-6OdY8d_I.js").then((e) => ({ default: e.CommentPopover }))), Ut = me(() => import("./sidebar-BTYiz8PZ.js").then((e) => ({ default: e.Sidebar })));
function Wt({ bootstrap: e, gateway: t }) {
	let i = r(() => new jt(t), [t]), [a, c] = s(i.snapshot()), [l, d] = s(!1), [f, m] = s(!1), [h, _] = s(null), [v, ee] = s(() => Lt(Vt) !== "1"), [y, b] = s(!1), x = e.rights?.pageKey ?? null, S = x !== null && a.page !== null && a.page.pageKey !== x, w = () => {
		d(!1), S ? b(!0) : i.beginPick();
	};
	u(() => i.subscribe(() => c(i.snapshot())), [i]), u(() => {
		i.loadPage(Oe(window.location.href));
		let e = Me((e) => void i.loadPage(e));
		return () => {
			e(), i.destroy();
		};
	}, [i]), u(() => {
		l && i.loadOtherPages();
	}, [i, l]), u(() => {
		let e = Lt("vifee:pending-feedback");
		if (e && a.feedback.some((t) => t.uuid === e)) {
			zt("vifee:pending-feedback");
			let t = a.feedback.find((t) => t.uuid === e)?.anchor;
			t && G(t), i.openFeedback(e);
		}
	}, [a.feedback, i]), u(() => {
		let e = new URLSearchParams(window.location.search), t = e.get("vifee_feedback");
		if (t && a.feedback.some((e) => e.uuid === t)) {
			e.delete("vifee_feedback"), e.delete("_wpnonce");
			let n = e.toString(), r = new URL(window.location.href);
			r.search = n ? `?${n}` : "", window.history.replaceState(window.history.state, "", r.toString());
			let o = a.feedback.find((e) => e.uuid === t)?.anchor;
			o && G(o), i.openFeedback(t);
		}
	}, [a.feedback, i]), u(() => {
		let e = (e) => {
			if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey || e.key.toLowerCase() !== "v") return;
			let t = e.target;
			t && (t.isContentEditable || [
				"INPUT",
				"TEXTAREA",
				"SELECT"
			].includes(t.tagName)) || a.mode === "idle" && (e.preventDefault(), w());
		};
		return document.addEventListener("keydown", e), () => document.removeEventListener("keydown", e);
	}, [
		a.mode,
		i,
		S
	]);
	let te = () => {
		ee((e) => {
			let t = !e;
			return Rt(Vt, t ? "0" : "1"), t || i.closeFeedback(), t;
		});
	}, T = a.feedback.find((e) => e.uuid === a.openFeedbackUuid) ?? null, E = r(() => new Map(a.feedback.map((e, t) => [e.uuid, t + 1])), [a.feedback]), D = a.mode !== "idle" || T !== null, O = () => {
		m(!0), d(!0);
	};
	return /* @__PURE__ */ o(n, { children: [
		v && /* @__PURE__ */ o(kt, {
			feedback: a.feedback,
			openUuid: a.openFeedbackUuid,
			onOpen: (e) => i.openFeedback(e)
		}),
		a.mode === "picking" && /* @__PURE__ */ o(wt, {
			onSelect: (e) => {
				i.setDraft({ metadata: yt() }), i.selectAnchor(e);
			},
			onCancel: () => i.cancelPick()
		}),
		a.mode === "composing" && /* @__PURE__ */ o(lt, {
			draft: a.draft,
			pending: !!a.pendingUuid,
			error: a.error,
			onChange: (e) => i.setDraft(e),
			onSubmit: () => void i.createFeedback(),
			onCancel: () => i.cancelPick(),
			gateway: t,
			screenshotEnabled: !!e.capabilities.viewport_screenshot,
			regionScreenshotEnabled: !!e.capabilities.region_screenshot,
			imageUploadEnabled: !!e.capabilities.image_upload,
			attachmentLimit: e.limits.attachmentsPerMessage
		}),
		T && /* @__PURE__ */ o(A, {
			fallback: null,
			children: /* @__PURE__ */ o(Ht, {
				feedback: T,
				number: E.get(T.uuid),
				gateway: t,
				onUpdated: (e) => i.replaceFeedback(e),
				onClose: () => i.closeFeedback(),
				onOpenDetails: () => {
					_(T.uuid), O(), i.closeFeedback();
				}
			})
		}),
		f && /* @__PURE__ */ o(A, {
			fallback: /* @__PURE__ */ o("div", {
				class: "vifee-sidebar-loading",
				children: g("Loading comments…", "vifee-visual-feedback")
			}),
			children: /* @__PURE__ */ o(Ut, {
				open: l,
				currentPageKey: a.page?.pageKey ?? "",
				currentPageNumbers: E,
				currentFeedback: a.feedback,
				allFeedback: a.allFeedback.length > 0 ? a.allFeedback : a.feedback,
				loadingOther: a.loadingOther,
				gateway: t,
				actorName: e.actor.displayName,
				initialExpandedUuid: h,
				onAdd: w,
				onLocate: (e) => {
					_(null);
					let t = a.feedback.find((t) => t.uuid === e)?.anchor;
					t && G(t), i.openFeedback(e), d(!1);
				},
				onNavigate: (e, t) => {
					Rt("vifee:pending-feedback", t), window.location.assign(e);
				},
				onClose: () => d(!1),
				onUpdated: (e) => i.replaceFeedback(e),
				onRemoved: (e) => i.removeFeedback(e)
			})
		}),
		/* @__PURE__ */ o(C, {
			hidden: D,
			class: "vifee-pin-toggle",
			label: g(v ? "Hide comment pins" : "Show comment pins", "vifee-visual-feedback"),
			icon: v ? "eye-off" : "eye",
			"aria-pressed": !v,
			onClick: te
		}),
		/* @__PURE__ */ o(Bt, {
			hidden: D,
			class: "vifee-launcher--sidebar",
			label: p(g("Open feedback list — %s", "vifee-visual-feedback"), e.actor.displayName),
			icon: "message-circle",
			count: a.feedback.length,
			onClick: () => {
				l ? d(!1) : O();
			}
		}),
		/* @__PURE__ */ o(Bt, {
			hidden: D,
			class: "vifee-launcher--add",
			label: g("Add a new pin (Alt+Shift+V)", "vifee-visual-feedback"),
			icon: "plus",
			iconSize: 28,
			onClick: w
		}),
		y && S && /* @__PURE__ */ o("div", {
			class: "vifee-scope-notice",
			role: "status",
			children: [/* @__PURE__ */ o("p", { children: [
				g("Your review link covers a single page. Comments can be added only there.", "vifee-visual-feedback"),
				" ",
				/* @__PURE__ */ o("a", {
					href: `${window.location.protocol}//${x}`,
					children: g("Go to that page", "vifee-visual-feedback")
				})
			] }), /* @__PURE__ */ o(C, {
				label: g("Close", "vifee-visual-feedback"),
				icon: "x",
				onClick: () => b(!1)
			})]
		})
	] });
}
//#endregion
//#region src/core/bootstrap.ts
async function Gt(e) {
	try {
		return await e.bootstrap();
	} catch (e) {
		if (e instanceof Error && e.name === "GatewayError" && "kind" in e && e.kind === "auth") return null;
		throw e;
	}
}
//#endregion
//#region src/core/extension-registry.ts
var Kt = {
	workflowEditor: "custom_workflow",
	mentionProvider: "mentions",
	assigneePicker: "assignees",
	brandingTokens: "white_label"
}, q = {
	extensions: [],
	sealed: !1,
	capabilities: {}
}, qt = Object.keys(Kt);
function Jt(e) {
	if (q.sealed) {
		console.warn(`[vifee] Extension "${e?.id ?? "unknown"}" was registered after the widget mounted and will be ignored. Load extension modules with a dependency on the "vifee-widget" module.`);
		return;
	}
	if (!e || typeof e.id != "string" || e.id === "") {
		console.warn("[vifee] Ignoring an extension without a string id.");
		return;
	}
	if (q.extensions.some((t) => t.id === e.id)) {
		console.warn(`[vifee] Extension "${e.id}" is already registered; ignoring the duplicate.`);
		return;
	}
	let t = { id: e.id }, n = t;
	for (let t of qt) e[t] !== void 0 && (n[t] = e[t]);
	q.extensions.push(t);
}
function Yt(e) {
	q.capabilities = e.capabilities ?? {}, q.sealed = !1;
}
function Xt() {
	q.sealed = !0;
}
function Zt() {
	typeof window > "u" || (window.vifee = {
		...window.vifee ?? {},
		registerExtension: Jt
	});
}
//#endregion
//#region src/styles/index.scss?inline
var Qt = ".vifee-sidebar{z-index:2147483600;border-left:1px solid var(--vifee-line-subtle);width:min(420px,100vw);height:100dvh;color:var(--vifee-ink-900);background:#fff;flex-direction:column;animation:.2s cubic-bezier(.16,1,.3,1) vifee-slide-left;display:flex;position:fixed;top:0;right:0;overflow:hidden;box-shadow:-12px 0 32px #0f101314}.vifee-sidebar[hidden]{display:none}@keyframes vifee-slide-left{0%{transform:translate(100%)}to{transform:translate(0)}}.vifee-sidebar__header{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;justify-content:space-between;align-items:center;min-height:56px;padding:12px 20px;display:flex}.vifee-sidebar__brand{color:var(--vifee-ink-900);align-items:center;gap:8px;font-size:16px;font-weight:700;display:flex}.vifee-sidebar__brand-dot{background:var(--vifee-brand);border-radius:50%;width:8px;height:8px}.vifee-sidebar__count{border-radius:var(--vifee-radius-round);background:var(--vifee-surface-100);min-width:20px;height:20px;color:var(--vifee-ink-600);justify-content:center;align-items:center;margin-left:8px;padding:0 8px;font-size:12px;font-weight:600;display:inline-flex}.vifee-sidebar__scope{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;grid-template-columns:1fr 1fr;gap:4px;padding:8px 16px;display:grid}.vifee-sidebar__scope button{border-radius:var(--vifee-radius-sm);min-height:32px;color:var(--vifee-ink-600);cursor:pointer;font:inherit;background:0 0;border:0;justify-content:center;align-items:center;padding:4px 12px;font-size:12px;font-weight:500;transition:all .12s;display:flex}.vifee-sidebar__scope button:hover{color:var(--vifee-ink-900);background:var(--vifee-surface-100)}.vifee-sidebar__scope button[aria-pressed=true]{background:var(--vifee-surface-100);color:var(--vifee-ink-900);font-weight:600}.vifee-sidebar__filter-bar{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;justify-content:flex-end;gap:6px;padding:8px 16px;display:flex}.vifee-sidebar__filter-toggle{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-sm);min-height:32px;color:var(--vifee-ink-700);font:inherit;cursor:pointer;background:#fff;align-items:center;gap:6px;padding:4px 10px;font-size:12px;font-weight:600;display:inline-flex}.vifee-sidebar__filter-toggle:hover,.vifee-sidebar__filter-toggle[aria-expanded=true]{border-color:var(--vifee-line-strong);background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-sidebar__filter-toggle:focus-visible,.vifee-sidebar__add:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-sidebar__filter-count{border-radius:var(--vifee-radius-round);background:var(--vifee-brand);min-width:20px;height:20px;color:var(--vifee-on-brand,#fff);place-items:center;padding:0 5px;font-size:11px;display:grid}.vifee-sidebar__filters{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:8px 16px 12px;display:grid}.vifee-sidebar__filters label{color:var(--vifee-ink-600);text-transform:uppercase;letter-spacing:.04em;gap:3px;font-size:12px;font-weight:600;display:grid}.vifee-sidebar__filters select{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-sm);width:100%;min-height:28px;color:var(--vifee-ink-800);font:inherit;cursor:pointer;background:#fff;padding:2px 20px 2px 8px;font-size:12px;font-weight:500;transition:all .12s}.vifee-sidebar__filters select:focus{border-color:var(--vifee-brand);background:#fff;outline:0}.vifee-sidebar__clear-filters{border-radius:var(--vifee-radius-xs);min-height:32px;color:var(--vifee-brand-active);font:inherit;cursor:pointer;background:0 0;border:0;padding:4px 8px;font-size:12px;font-weight:600}.vifee-sidebar__clear-filters:hover{background:var(--vifee-brand-light)}.vifee-sidebar__clear-filters:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-sidebar__content{background:#f5f5f5;flex-direction:column;flex:auto;gap:8px;min-height:0;padding:12px 10px;display:flex;overflow-y:auto}.vifee-feedback-card{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-md);box-shadow:none;background:#fff;transition:all .14s;position:relative}.vifee-feedback-card:hover{border-color:var(--vifee-line-medium)}.vifee-feedback-card.is-expanded{border-color:var(--vifee-brand-border);box-shadow:var(--vifee-shadow-sm)}.vifee-feedback-card:before{top:var(--vifee-radius-md);bottom:var(--vifee-radius-md);content:\"\";background:0 0;width:3px;transition:background .14s;position:absolute;left:0}.vifee-feedback-card.is-expanded:before{background:var(--vifee-brand)}.vifee-feedback-card__summary{cursor:pointer;grid-template-columns:minmax(0,1fr);align-items:center;gap:8px;padding:12px 14px;display:grid}.vifee-feedback-card__heading{grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;display:grid}.vifee-feedback-card__identity{min-width:0;color:var(--vifee-ink-500);align-items:center;gap:4px;display:flex;overflow:hidden}.vifee-feedback-card__identity strong{color:var(--vifee-ink-600);text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:550;overflow:hidden}.vifee-feedback-card__identity small,.vifee-feedback-card__url{color:var(--vifee-ink-600);font-size:12px}.vifee-feedback-card__actions,.vifee-feedback-card__tags{align-items:center;gap:4px;display:flex}.vifee-feedback-card__actions .vifee-icon-button{width:28px;height:28px}.vifee-feedback-card__content,.vifee-feedback-card__edit,.vifee-feedback-card__url,.vifee-feedback-card__footer,.vifee-feedback-card__tags,.vifee-feedback-card .vifee-attachment-gallery,.vifee-feedback-card .vifee-form-error{grid-column:1/-1}.vifee-feedback-card__content{margin:2px 0 4px;padding:6px 0}.vifee-feedback-card__content p{overflow-wrap:anywhere;margin:0;font-size:14px;line-height:1.5}.vifee-feedback-card__url{text-overflow:ellipsis;white-space:nowrap;border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);padding:2px 8px;overflow:hidden}.vifee-feedback-card__edit textarea{resize:vertical;border:1px solid var(--vifee-brand);border-radius:var(--vifee-radius-sm);width:100%;min-height:72px;font:inherit;box-shadow:0 0 0 2px var(--vifee-brand-glow);padding:8px 12px;font-size:14px}.vifee-feedback-card__edit>div{justify-content:flex-end;gap:4px;margin-top:4px;display:flex}.vifee-feedback-card__edit>.vifee-feedback-card__edit-workflow{justify-content:flex-start;gap:8px;margin-top:8px}.vifee-feedback-card__edit-workflow .vifee-workflow-select{flex:auto}.vifee-feedback-card__footer{border-top:1px solid var(--vifee-line-subtle);grid-template-columns:auto 1fr;align-items:center;gap:8px;margin-top:4px;padding-top:8px;display:grid}.vifee-feedback-card__toggle{border-radius:var(--vifee-radius-round);background:var(--vifee-surface-100);color:var(--vifee-ink-600);cursor:pointer;font:inherit;border:0;justify-self:start;align-items:center;gap:4px;padding:3px 8px;font-size:12px;font-weight:500;transition:all .12s;display:inline-flex}.vifee-feedback-card__toggle .vifee-arr{display:block}.vifee-feedback-card__toggle:hover{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}.vifee-feedback-card__toggle .vifee-icon{width:12px;height:12px}.vifee-feedback-card__number{color:var(--vifee-ink-700);font-size:12px;font-weight:700}.vifee-feedback-card__details{border-top:1px solid var(--vifee-line-subtle);border-radius:0 0 var(--vifee-radius-md) var(--vifee-radius-md);background:#fff;padding:0 16px 16px}.vifee-priority-badge{border-radius:var(--vifee-radius-round);letter-spacing:.02em;align-self:start;padding:1px 6px;font-size:12px;font-weight:550}.vifee-priority-badge.is-urgent{background:var(--vifee-priority-urgent-bg);color:var(--vifee-priority-urgent-text)}.vifee-priority-badge.is-high{background:var(--vifee-priority-high-bg);color:var(--vifee-priority-high-text)}.vifee-priority-badge.is-normal{background:var(--vifee-priority-normal-bg);color:var(--vifee-priority-normal-text)}.vifee-priority-badge.is-low{background:var(--vifee-priority-low-bg);color:var(--vifee-priority-low-text)}.vifee-issue-type-badge{border-radius:var(--vifee-radius-round);letter-spacing:.02em;color:var(--vifee-issue-type-color,var(--vifee-ink-600));background:color-mix(in srgb, var(--vifee-issue-type-color,var(--vifee-ink-600)) 10%, #fff);align-self:start;padding:1px 6px;font-size:12px;font-weight:550}.vifee-sidebar__page-group{flex-direction:column;gap:4px;display:flex}.vifee-sidebar__page-group h3{color:var(--vifee-ink-600);text-overflow:ellipsis;white-space:nowrap;margin:12px 4px 8px;font-size:12px;font-weight:600;overflow:hidden}.vifee-sidebar__empty{color:var(--vifee-ink-600);text-align:center;padding:36px 16px;font-size:12px}.vifee-sidebar__empty p{margin:0}.vifee-sidebar__footer{border-top:1px solid var(--vifee-line-subtle);background:#fff;justify-content:space-between;align-items:center;gap:8px;padding:12px 20px;display:flex}.vifee-sidebar__user{align-items:center;gap:8px;min-width:0;display:flex}.vifee-avatar--sm{width:24px;height:24px;font-size:8px}.vifee-sidebar__user-name{color:var(--vifee-ink-800);text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:600;overflow:hidden}.vifee-sidebar__add{border-radius:var(--vifee-radius-md);min-height:36px;font:inherit;cursor:pointer;box-shadow:0 2px 8px color-mix(in srgb, var(--vifee-brand) 30%, transparent);border:0;justify-content:center;align-items:center;gap:7px;padding:7px 14px;font-size:12px;font-weight:650;transition:all .14s;display:inline-flex;background:var(--vifee-brand)!important;color:var(--vifee-on-brand,#fff)!important}.vifee-sidebar__add-symbol{font-size:22px;font-weight:400;line-height:1}.vifee-sidebar__add:hover{box-shadow:0 4px 12px color-mix(in srgb, var(--vifee-brand) 45%, transparent);transform:scale(1.06)}@media (width<=640px){.vifee-sidebar{width:100vw;height:min(88dvh,740px);padding-bottom:env(safe-area-inset-bottom,0px);border-top:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-lg) var(--vifee-radius-lg) 0 0;border-left:0;top:auto;bottom:0}.vifee-feedback-card__summary{padding-bottom:16px}}.screen-reader-text{clip:rect(0, 0, 0, 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;position:absolute!important}.vifee-avatar{background:var(--vifee-ink-800);color:#fff;letter-spacing:.02em;border-radius:50%;flex:none;place-items:center;width:28px;height:28px;font-size:12px;font-weight:700;display:grid}.vifee-action-menu{position:relative}.vifee-action-menu__panel{z-index:20;border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-md);width:160px;box-shadow:var(--vifee-shadow-floating);background:#fff;padding:4px;animation:.12s cubic-bezier(.16,1,.3,1) vifee-menu-in;display:grid;position:absolute;top:calc(100% + 4px);right:0}@keyframes vifee-menu-in{0%{opacity:0;transform:scale(.96)translateY(-4px)}to{opacity:1;transform:scale(1)translateY(0)}}.vifee-action-menu__panel button{border-radius:var(--vifee-radius-xs);min-height:32px;color:var(--vifee-ink-700);cursor:pointer;font:inherit;text-align:left;background:0 0;border:0;align-items:center;gap:8px;padding:4px 8px;font-size:12px;font-weight:500;transition:all .1s;display:flex}.vifee-action-menu__panel button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-950)}.vifee-action-menu__panel button.is-danger{color:#dc2626}.vifee-action-menu__panel button.is-danger:hover{background:#fef2f2}.vifee-workflow-select select{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-round);width:100%;min-height:28px;color:var(--vifee-ink-800);font:inherit;cursor:pointer;background:#fff;padding:2px 20px 2px 8px;font-size:12px;font-weight:600;transition:border-color .12s}.vifee-workflow-select select:focus{border-color:var(--vifee-brand);outline:0}.vifee-workflow-select select:disabled{opacity:.65;cursor:default}.vifee-reply-composer{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-md);box-shadow:var(--vifee-shadow-sm);background:#fff;transition:border-color .12s,box-shadow .12s;display:grid;overflow:hidden}.vifee-reply-composer:focus-within{border-color:var(--vifee-brand);box-shadow:0 0 0 2px var(--vifee-brand-glow)}.vifee-reply-composer textarea{resize:vertical;width:100%;min-height:60px;color:var(--vifee-ink-900);font:inherit;background:0 0;border:0;outline:0;padding:8px 12px;font-size:12px;line-height:1.4}.vifee-reply-composer__actions{border-top:1px solid var(--vifee-line-subtle);background:var(--vifee-surface-50);justify-content:space-between;align-items:center;min-height:36px;padding:3px 8px;display:flex}.vifee-reply-composer__send{place-content:center;width:24px;display:grid;color:var(--vifee-ink-950)!important;border-radius:var(--vifee-radius-sm)!important;background:0 0!important;min-height:24px!important;padding:4px 12px!important;font-size:12px!important;font-weight:650!important}.vifee-screenshot-control.is-compact{min-width:0}.vifee-screenshot-control.is-compact .vifee-screenshot-control__sources{flex-wrap:nowrap}.vifee-screenshot-control.is-compact ul{margin-top:4px}.vifee-popover{z-index:2147483599;border:1px solid var(--vifee-line-subtle);border-top:3px solid var(--vifee-brand);border-radius:var(--vifee-radius-lg);width:min(352px,100vw - 24px);max-height:calc(100vh - 32px);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-900);background:#fff;padding:16px;animation:.16s cubic-bezier(.16,1,.3,1) vifee-pop-in;position:fixed;bottom:auto;right:auto;overflow-y:auto}.vifee-popover.is-priority-urgent{border-top-color:#ef4444}.vifee-popover.is-priority-high{border-top-color:#f97316}.vifee-popover.is-priority-normal{border-top-color:#0ea5e9}.vifee-popover.is-priority-low{border-top-color:#94a3b8}.vifee-popover__header{border-bottom:1px solid var(--vifee-line-subtle);justify-content:space-between;align-items:center;padding-bottom:8px;display:flex}.vifee-popover__badge{color:var(--vifee-ink-950);align-items:center;gap:4px;font-size:12px;font-weight:750;display:inline-flex}.vifee-popover.is-priority-urgent .vifee-popover__badge strong{color:#dc2626}.vifee-popover.is-priority-high .vifee-popover__badge strong{color:#ea580c}.vifee-popover.is-priority-normal .vifee-popover__badge strong{color:#0284c7}.vifee-popover.is-priority-low .vifee-popover__badge strong{color:#64748b}.vifee-popover__header-actions{align-items:center;gap:6px;display:flex}.vifee-popover__details{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-sm);min-height:32px;color:var(--vifee-ink-800);font:inherit;cursor:pointer;background:#fff;align-items:center;gap:6px;padding:4px 9px;font-size:12px;font-weight:600;display:inline-flex}.vifee-popover__details:hover{border-color:var(--vifee-brand-border);background:var(--vifee-brand-light);color:var(--vifee-brand-active)}.vifee-popover__details:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-popover__details svg{width:14px;height:14px}.vifee-popover__content{color:var(--vifee-ink-900);border-radius:var(--vifee-radius-md);border:1px solid var(--vifee-line-subtle);background:#f8f9fb;margin:16px 0;padding:12px;font-size:14px;font-weight:500;line-height:1.5}.vifee-popover .vifee-technical-info{border-bottom:1px solid var(--vifee-line-subtle);padding-bottom:8px}.vifee-popover__footer{border-top:1px solid var(--vifee-line-subtle);grid-template-columns:1fr auto;align-items:center;gap:8px;margin-top:12px;padding-top:8px;display:grid}.vifee-popover__footer>span{color:var(--vifee-ink-600);text-align:left;font-size:12px;font-weight:550}.vifee-thread{gap:12px;max-height:none;margin:8px 0 0;padding:0;display:grid;overflow:visible}.vifee-thread__replies{gap:16px;margin:0;padding:0;list-style:none;display:grid}.vifee-chat-row{align-items:flex-start;gap:8px;display:flex}.vifee-chat-bubble{background:var(--vifee-surface-50);border:1px solid var(--vifee-line-subtle);border-radius:16px;flex:auto;min-width:0;padding:10px 14px}.vifee-chat-bubble .vifee-md{color:var(--vifee-ink-900);font-weight:400}.vifee-chat-meta{color:var(--vifee-ink-600);gap:6px;padding-left:36px;font-size:12px;display:flex}.vifee-technical-info summary{cursor:pointer;color:var(--vifee-ink-600);-webkit-user-select:none;user-select:none;font-size:12px;font-weight:600;transition:color .12s}.vifee-technical-info summary:hover{color:var(--vifee-ink-900)}.vifee-technical-info dl{background:var(--vifee-surface-50);border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-xs);gap:3px;margin:8px 0 0;padding:8px;font-size:12px;display:grid}.vifee-technical-info dl div{grid-template-columns:72px minmax(0,1fr);gap:8px;display:grid}.vifee-technical-info dt{color:var(--vifee-ink-600);font-weight:550}.vifee-technical-info dd{min-width:0;color:var(--vifee-ink-800);overflow-wrap:anywhere;margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:8px}.vifee-annotation-editor{z-index:2147483646;-webkit-user-select:none;user-select:none;background:#0f101399;position:fixed;inset:0;overflow:hidden}.vifee-annotation-editor__stage{touch-action:none;position:absolute;inset:0}.vifee-annotation-editor__surface{cursor:crosshair;touch-action:none;margin:auto;position:absolute;inset:0}.vifee-annotation-editor__stage img,.vifee-annotation-editor__canvas{object-fit:contain;pointer-events:none;width:100%;height:100%;margin:auto;position:absolute;inset:0}.vifee-annotation-editor__text{border:1px solid var(--vifee-brand);border-radius:var(--vifee-radius-xs);min-width:140px;font:inherit;box-shadow:var(--vifee-shadow-popover);background:#fffffff5;padding:4px 8px;font-weight:550;position:absolute}.vifee-annotation-editor__toolbar{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-round);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);max-width:calc(100vw - 16px);box-shadow:var(--vifee-shadow-floating);background:#fffffff7;flex-wrap:wrap;align-items:center;gap:4px;padding:5px 8px;display:flex;position:absolute;top:16px;left:50%;transform:translate(-50%)}.vifee-annotation-editor__group{align-items:center;gap:4px;display:flex}.vifee-annotation-editor__group+.vifee-annotation-editor__group{border-left:1px solid var(--vifee-line-medium);margin-left:6px;padding-left:8px}.vifee-annotation-editor__tool,.vifee-annotation-editor__cell{justify-content:center;align-items:center;width:28px;height:28px;padding:0;display:flex}.vifee-annotation-editor__tool{border-radius:var(--vifee-radius-sm);color:var(--vifee-ink-700);cursor:pointer;font:inherit;background:0 0;border:0;transition:background .12s,color .12s}.vifee-annotation-editor__tool svg{display:block}@media (hover:hover){.vifee-annotation-editor__tool:not([aria-pressed=true]):hover:not(:disabled){background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-annotation-editor__swatch:hover{transform:scale(1.08)}}.vifee-annotation-editor__tool[aria-pressed=true]{background:var(--vifee-brand);color:var(--vifee-on-brand,#fff)}.vifee-annotation-editor__tool:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-annotation-editor__tool:disabled{cursor:not-allowed;opacity:.45}.vifee-annotation-editor__swatch{cursor:pointer;background:currentColor;border:0;border-radius:50%;width:15px;height:15px;padding:0;transition:transform .12s;box-shadow:inset 0 0 0 1px #0000001f}.vifee-annotation-editor__swatch[aria-pressed=true]{outline:2px solid var(--vifee-brand);outline-offset:1px}.vifee-annotation-editor__swatch:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:3px}.vifee-annotation-editor__swatch:focus-visible[aria-pressed=true]{outline-color:var(--vifee-color-focus)}.vifee-annotation-editor__hint{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-round);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);max-width:calc(100vw - 32px);color:var(--vifee-ink-700);text-align:center;box-shadow:var(--vifee-shadow-floating);pointer-events:none;background:#ffffffeb;padding:8px 16px;font-size:12px;font-weight:550;position:absolute;bottom:20px;left:50%;transform:translate(-50%)}.vifee-annotation-editor__hint--error{color:#dc2626;background:#fef2f2;border-color:#fecaca}.vifee-annotation-editor__actions{gap:8px;display:flex;position:absolute;bottom:64px;right:16px}@media (width<=640px){.vifee-annotation-editor__toolbar{border-radius:var(--vifee-radius-lg);justify-content:center;gap:4px 16px;max-width:none;padding:6px;top:8px;left:8px;right:8px;transform:none}.vifee-annotation-editor__group+.vifee-annotation-editor__group{border-left:0;margin-left:0;padding-left:0}.vifee-annotation-editor__tool,.vifee-annotation-editor__cell{width:40px;height:40px}.vifee-annotation-editor__swatch{width:22px;height:22px}.vifee-annotation-editor__hint{right:12px;bottom:calc(72px + env(safe-area-inset-bottom,0px));border-radius:var(--vifee-radius-lg);max-width:none;font-size:13px;left:12px;transform:none}.vifee-annotation-editor__actions{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:12px}.vifee-annotation-editor__actions .vifee-button{flex:1;justify-content:center;min-height:44px}}:host{--vifee-brand:#f80;--vifee-brand-hover:#e67a00;--vifee-brand-active:#cc6d00;--vifee-brand-light:#fff3e6;--vifee-brand-subtle:var(--vifee-brand-light);--vifee-brand-border:#ffd9b3;--vifee-brand-glow:#ff88002e;--vifee-ink-950:#0a0a0a;--vifee-ink-900:#202020;--vifee-ink-800:#303238;--vifee-ink-700:#404040;--vifee-ink-600:#686b70;--vifee-ink-400:#a3a3a3;--vifee-ink-300:#d4d4d4;--vifee-surface-0:#fff;--vifee-surface-translucent:#fffffff0;--vifee-surface-50:#f8f9fb;--vifee-surface-100:#f5f5f5;--vifee-surface-200:#ebebeb;--vifee-line-hairline:#0000000d;--vifee-line-subtle:#f0f0f0;--vifee-line-medium:#e5e5e5;--vifee-line-strong:#d4d4d4;--vifee-color-ink:var(--vifee-ink-900);--vifee-color-surface:var(--vifee-surface-0);--vifee-color-accent:var(--vifee-brand);--vifee-color-focus:#3b82f6;--vifee-status-open-bg:#f0f6ff;--vifee-status-open-text:#2563eb;--vifee-status-open-border:#dbeafe;--vifee-status-open-dot:#3b82f6;--vifee-status-progress-bg:#fff5e6;--vifee-status-progress-text:#b45309;--vifee-status-progress-border:#fce3b6;--vifee-status-progress-dot:#ff9d00;--vifee-status-verification-bg:#f8f6ff;--vifee-status-verification-text:#7c3aed;--vifee-status-verification-border:#ede9fe;--vifee-status-verification-dot:#8b5cf6;--vifee-status-resolved-bg:#e6f7ec;--vifee-status-resolved-text:#00a63e;--vifee-status-resolved-border:#cdeed9;--vifee-status-resolved-dot:#00a63e;--vifee-status-archived-bg:#f5f5f5;--vifee-status-archived-text:#737373;--vifee-status-archived-border:#e5e5e5;--vifee-status-archived-dot:#a3a3a3;--vifee-priority-urgent-bg:#fef2f2;--vifee-priority-urgent-text:#dc2626;--vifee-priority-urgent-dot:#ef4444;--vifee-priority-high-bg:#fff7ed;--vifee-priority-high-text:#ea580c;--vifee-priority-high-dot:#f97316;--vifee-priority-normal-bg:#f0f9ff;--vifee-priority-normal-text:#0284c7;--vifee-priority-normal-dot:#0ea5e9;--vifee-priority-low-bg:#f5f5f5;--vifee-priority-low-text:#737373;--vifee-priority-low-dot:#a3a3a3;--vifee-shadow-sm:0 1px 2px #0000000a;--vifee-shadow-md:0 2px 8px -1px #0000000d, 0 8px 16px -3px #0000000a;--vifee-shadow-floating:0 8px 24px -4px #0f101314, 0 16px 40px -8px #0f10131f, 0 0 0 1px #0000000a;--vifee-shadow-popover:0 12px 32px -8px #0f10131f, 0 20px 48px -12px #0f101324, 0 0 0 1px #0000000d;--vifee-shadow-launcher:0 4px 16px -2px color-mix(in srgb, var(--vifee-brand) 32%, transparent), 0 8px 24px -4px #0f101326, 0 0 0 1px #0000000f;--vifee-radius-xs:4px;--vifee-radius-sm:8px;--vifee-radius-md:8px;--vifee-radius-lg:12px;--vifee-radius-xl:16px;--vifee-radius-round:9999px;all:initial;display:contents}:host>div{all:initial;color:var(--vifee-color-ink);letter-spacing:-.01em;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-tap-highlight-color:transparent;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,SF Pro Text,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5;display:block}*,:before,:after{box-sizing:border-box}.vifee-launcher{all:unset;z-index:2147483599;cursor:pointer;border-radius:var(--vifee-radius-round);box-shadow:var(--vifee-shadow-launcher);-webkit-user-select:none;user-select:none;background:0 0;place-items:center;transition:transform .18s cubic-bezier(.16,1,.3,1),box-shadow .18s,background .14s;display:grid;position:fixed;right:24px}.vifee-launcher[hidden],.vifee-pin-toggle[hidden]{display:none}.vifee-launcher:hover{transform:translateY(-2px)scale(1.05)}.vifee-launcher:active{transform:translateY(0)scale(.96)}.vifee-launcher:focus-visible{outline:2px solid var(--vifee-brand);outline-offset:3px}.vifee-launcher__icon{transition:transform .16s;display:block}.vifee-launcher:hover .vifee-launcher__icon{transform:scale(1.06)}.vifee-launcher__count{border:2px solid var(--vifee-surface-0);border-radius:var(--vifee-radius-round);background:var(--vifee-brand);min-width:20px;height:20px;color:var(--vifee-on-brand,#fff);place-items:center;padding:0 4px;font-size:10px;font-weight:750;line-height:1;animation:.2s cubic-bezier(.16,1,.3,1) vifee-badge-pop;display:grid;position:absolute;top:-3px;right:-3px;box-shadow:0 1px 4px #0000002e}.vifee-launcher--add{color:var(--vifee-on-brand,#fff);border:1px solid #fff;bottom:24px;background:var(--vifee-brand)!important;width:48px!important;height:48px!important}.vifee-launcher--add:hover{box-shadow:0 8px 20px -2px color-mix(in srgb, var(--vifee-brand) 45%, transparent), 0 12px 32px -4px #0f101338}.vifee-launcher--sidebar{border:1px solid var(--vifee-line-subtle);color:var(--vifee-brand);bottom:80px;right:24px;background:#fff!important;width:40px!important;height:40px!important}.vifee-pin-toggle{z-index:2147483599;border-radius:var(--vifee-radius-round);border:1px solid var(--vifee-line-subtle);box-shadow:var(--vifee-shadow-launcher);position:fixed;bottom:130px;right:24px;border-radius:var(--vifee-radius-round)!important;background:#fff!important;width:40px!important;height:40px!important}.vifee-pin-toggle svg{width:20px;height:20px}.vifee-pin-toggle[aria-pressed=true]{color:var(--vifee-brand);background:var(--vifee-brand-light)!important}.vifee-scope-notice{z-index:2147483599;border-radius:var(--vifee-radius-lg);width:max-content;max-width:min(320px,100vw - 108px);box-shadow:var(--vifee-shadow-popover);background:#fff;align-items:flex-start;gap:4px;padding:10px 6px 10px 14px;font-size:13px;display:flex;position:fixed;bottom:24px;right:84px}.vifee-scope-notice p{margin:0}.vifee-scope-notice a{color:var(--vifee-brand);font-weight:550}@keyframes vifee-badge-pop{0%{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}@media (width<=640px){.vifee-launcher--add{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:48px!important;height:48px!important}.vifee-launcher--sidebar{right:16px;bottom:calc(72px + env(safe-area-inset-bottom,0px));width:40px!important;height:40px!important}.vifee-pin-toggle{right:16px;bottom:calc(124px + env(safe-area-inset-bottom,0px))}.vifee-scope-notice{right:72px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 88px)}}.vifee-pin-layer{z-index:2147483590;pointer-events:none;position:fixed;inset:0}.vifee-pin{all:unset;pointer-events:auto;cursor:pointer;border-radius:var(--vifee-radius-round);filter:drop-shadow(0 4px 12px #12131633);-webkit-user-select:none;user-select:none;width:32px;height:32px;transition:transform .15s cubic-bezier(.16,1,.3,1),filter .15s;position:fixed;transform:translate(-50%,-50%)}.vifee-pin svg{border-radius:50%;width:100%;height:100%;display:block}.vifee-pin ellipse{transition:fill .15s}.vifee-pin.is-priority-urgent ellipse{fill:#ef4444}.vifee-pin.is-priority-high ellipse{fill:#f97316}.vifee-pin.is-priority-normal ellipse{fill:#0ea5e9}.vifee-pin.is-priority-low ellipse{fill:#94a3b8}.vifee-pin:hover,.vifee-pin.is-active{filter:drop-shadow(0 8px 16px color-mix(in srgb, var(--vifee-brand) 45%, transparent));z-index:10;transform:translate(-50%,-50%)scale(1.2)}.vifee-pin.is-priority-urgent:hover,.vifee-pin.is-priority-urgent.is-active{filter:drop-shadow(0 8px 16px #ef444480)}.vifee-pin.is-priority-high:hover,.vifee-pin.is-priority-high.is-active{filter:drop-shadow(0 8px 16px #f9731680)}.vifee-pin.is-priority-normal:hover,.vifee-pin.is-priority-normal.is-active{filter:drop-shadow(0 8px 16px color-mix(in srgb, var(--vifee-brand) 50%, transparent))}.vifee-pin.is-priority-low:hover,.vifee-pin.is-priority-low.is-active{filter:drop-shadow(0 8px 16px #94a3b873)}.vifee-pin.is-pending{opacity:.7;animation:.9s cubic-bezier(.4,0,.6,1) infinite alternate vifee-pulse}@keyframes vifee-pulse{to{opacity:.3;transform:translate(-50%,-50%)scale(.92)}}.vifee-picker{z-index:2147483595;cursor:crosshair;pointer-events:auto;-webkit-backdrop-filter:blur(1px);backdrop-filter:blur(1px);background:#0f101314;position:fixed;inset:0}.vifee-picker__highlight{border:1.5px solid var(--vifee-brand);background:color-mix(in srgb, var(--vifee-brand) 8%, transparent);border-radius:var(--vifee-radius-xs);box-shadow:0 0 0 2px color-mix(in srgb, var(--vifee-brand) 20%, transparent);pointer-events:none;transition:all 60ms ease-out;position:fixed}.vifee-picker__hint{pointer-events:auto;border-radius:var(--vifee-radius-round);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;background:#1b1d22eb;border:1px solid #ffffff1a;align-items:center;gap:12px;padding:8px 16px;font-size:12px;font-weight:550;animation:.16s cubic-bezier(.16,1,.3,1) vifee-slide-down;display:flex;position:fixed;top:20px;left:50%;transform:translate(-50%);box-shadow:0 8px 24px #00000029}@keyframes vifee-slide-down{0%{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%)}}.vifee-picker__hint button{all:unset;border-radius:var(--vifee-radius-round);color:#fff;cursor:pointer;background:#ffffff1f;align-items:center;padding:3px 8px;font-size:12px;font-weight:600;transition:background .12s;display:flex}.vifee-picker__hint button:hover{background:#ffffff38}@media (width<=640px){.vifee-picker__hint{border-radius:var(--vifee-radius-lg);justify-content:space-between;padding:8px 8px 8px 14px;font-size:13px;animation:none;top:12px;left:12px;right:12px;transform:none}}.vifee-picker__hint kbd{background:#ffffff29;border-radius:4px;padding:1px 4px;font-family:inherit;font-size:12px;font-weight:650;display:inline-block}.vifee-comment-form{z-index:2147483599;border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-translucent);-webkit-backdrop-filter:blur(16px)saturate(180%);backdrop-filter:blur(16px)saturate(180%);border:1px solid var(--vifee-line-subtle);width:min(392px,100vw - 32px);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-900);padding:16px 20px;animation:.18s cubic-bezier(.16,1,.3,1) vifee-pop-in;position:fixed;bottom:24px;right:80px}@media (width<=640px){.vifee-comment-form{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 32px - env(safe-area-inset-bottom,0px));overflow-y:auto}}@keyframes vifee-pop-in{0%{opacity:0;transform:scale(.96)translateY(8px)}to{opacity:1;transform:scale(1)translateY(0)}}.vifee-comment-form__header{border-bottom:1px solid var(--vifee-line-subtle);justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;display:flex}.vifee-comment-form__title{color:var(--vifee-ink-900);align-items:center;gap:8px;font-size:12px;font-weight:650;display:flex}.vifee-comment-form__title svg{color:var(--vifee-brand);width:16px;height:16px}.vifee-composer-toolbar{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-50);gap:2px;margin-top:12px;padding:3px;display:flex}.vifee-composer-toolbar__button{border-radius:var(--vifee-radius-xs);width:26px;height:26px;color:var(--vifee-ink-600);cursor:pointer;background:0 0;border:0;place-items:center;padding:0;transition:background .12s,color .12s;display:grid}.vifee-composer-toolbar__button:hover{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}.vifee-composer-toolbar__button:active{background:var(--vifee-brand-subtle);color:var(--vifee-brand-active)}.vifee-composer-toolbar__button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:1px}.vifee-composer-toolbar__button svg{width:14px;height:14px;display:block}.vifee-composer-toolbar__glyph{font-size:13px;line-height:1}.vifee-composer-toolbar__glyph--bold{font-weight:750}.vifee-composer-toolbar__glyph--italic{font-style:italic}.vifee-composer{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);width:100%;min-height:84px;color:var(--vifee-ink-900);font:inherit;overflow-wrap:anywhere;cursor:text;margin:8px 0;padding:12px;font-size:12px;line-height:1.55;transition:border-color .14s,box-shadow .14s,background .14s;overflow-y:auto}.vifee-composer:focus{background:var(--vifee-surface-0);border-color:var(--vifee-brand);box-shadow:0 0 0 4px var(--vifee-brand-glow);outline:0}.vifee-composer:empty:before{color:var(--vifee-ink-400);content:attr(data-placeholder);pointer-events:none}.vifee-composer :is(p,div){margin:0 0 4px}.vifee-composer :is(p,div):last-child{margin-bottom:0}.vifee-composer ul,.vifee-composer ol{margin:4px 0;padding-left:18px}.vifee-composer li{margin:2px 0}.vifee-composer code{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-200);padding:1px 4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-composer a{color:var(--vifee-brand);text-underline-offset:2px}.vifee-md{color:var(--vifee-ink-900);overflow-wrap:anywhere;font-size:14px;line-height:1.5}.vifee-md p{margin:0 0 6px}.vifee-md p:last-child{margin-bottom:0}.vifee-md ul,.vifee-md ol{margin:4px 0;padding-left:18px}.vifee-md li{margin:2px 0}.vifee-md code{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-200);padding:1px 4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-md pre{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);margin:6px 0;padding:8px 10px;overflow-x:auto}.vifee-md pre code{background:0 0;padding:0;font-size:11px}.vifee-md a{color:var(--vifee-brand);text-underline-offset:2px;text-decoration:underline}.vifee-comment-form__footer{border-top:1px solid var(--vifee-line-subtle);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;padding-top:12px;display:flex}.vifee-comment-form label{color:var(--vifee-ink-600);white-space:nowrap;align-items:center;gap:8px;font-size:12px;font-weight:550;display:flex}.vifee-comment-form select{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-0);min-height:32px;color:var(--vifee-ink-800);font:inherit;cursor:pointer;padding:3px 20px 3px 8px;font-size:12px;font-weight:550;transition:border-color .14s}.vifee-comment-form select:focus{border-color:var(--vifee-brand);outline:0}.vifee-form-hint{color:var(--vifee-ink-600);justify-content:space-between;align-items:center;gap:8px;margin:8px 0 0;font-size:12px;display:flex}.vifee-form-hint span{align-items:center;gap:4px;display:flex}.vifee-form-hint .vifee-button{margin-left:auto}.vifee-form-error{border-radius:var(--vifee-radius-sm);color:#dc2626;background:#fef2f2;border:1px solid #fee2e2;margin:8px 0 0;padding:8px 12px;font-size:12px;font-weight:550}.vifee-button,.vifee-icon-button{font:inherit;cursor:pointer;border:0;transition:all .13s}.vifee-button{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);min-height:36px;color:var(--vifee-ink-800);-webkit-user-select:none;user-select:none;justify-content:center;align-items:center;gap:8px;padding:8px 16px;font-size:12px;font-weight:600;display:inline-flex}.vifee-button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-950)}.vifee-button--primary{background:var(--vifee-brand);color:var(--vifee-on-brand,#fff);box-shadow:0 1px 4px color-mix(in srgb, var(--vifee-brand) 28%, transparent);border-color:#0000;font-weight:650}.vifee-button--primary:hover{background:var(--vifee-brand-hover);color:var(--vifee-on-brand,#fff);box-shadow:0 3px 8px color-mix(in srgb, var(--vifee-brand) 38%, transparent)}.vifee-button:focus-visible,.vifee-icon-button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-button:disabled,.vifee-icon-button:disabled{cursor:not-allowed;opacity:.45;box-shadow:none}.vifee-icon-button{border-radius:var(--vifee-radius-sm);width:32px;height:32px;color:var(--vifee-ink-600);background:0 0;place-items:center;padding:0;display:grid}.vifee-icon-button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-screenshot-control{gap:8px;margin:8px 0;display:grid}.vifee-screenshot-control__sources{flex-wrap:wrap;gap:4px;display:flex}.vifee-screenshot-control__sources .vifee-button{border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-100);min-height:28px;padding:3px 8px;font-size:12px;font-weight:550}.vifee-screenshot-control__sources .vifee-button:hover{background:var(--vifee-surface-200)}.vifee-capture-button{border:1px solid var(--vifee-line-medium);background:var(--vifee-surface-0);width:34px;height:34px;color:var(--vifee-ink-700);font:inherit;cursor:pointer;box-shadow:var(--vifee-shadow-sm);border-radius:9px;justify-content:center;align-items:center;padding:0;transition:all .13s;display:inline-flex}.vifee-capture-button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-capture-button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-capture-button:disabled{cursor:not-allowed;opacity:.45;box-shadow:none}.vifee-capture-button svg{display:block}.vifee-screenshot-control__sources label{display:inline-flex;position:relative}.vifee-screenshot-control__sources input[type=file]{clip:rect(0 0 0 0);width:1px;height:1px;position:absolute;overflow:hidden}.vifee-screenshot-control ul{flex-wrap:wrap;gap:8px;margin:4px 0 0;padding:0;list-style:none;display:flex}.vifee-screenshot-control li{width:68px;height:48px;position:relative}.vifee-screenshot-control img{object-fit:cover;border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-xs);width:100%;height:100%;box-shadow:var(--vifee-shadow-sm)}.vifee-screenshot-control li button{cursor:pointer;border:1px solid var(--vifee-line-medium);width:20px;height:20px;color:var(--vifee-ink-700);box-shadow:var(--vifee-shadow-sm);background:#fff;border-radius:50%;place-items:center;padding:0;transition:all .12s;display:grid;position:absolute;top:-4px;right:-4px}.vifee-screenshot-control li button:hover{color:#dc2626;background:#fef2f2;border-color:#fecaca}.vifee-region-selector{z-index:2147483645;cursor:crosshair;touch-action:none;background:#0f1013b3;position:fixed;inset:0;overflow:hidden}.vifee-region-selector>img{pointer-events:none;width:100%;height:100%}.vifee-region-selector__selection{border:1.5px solid var(--vifee-brand);background:color-mix(in srgb, var(--vifee-brand) 12%, transparent);pointer-events:none;position:fixed;box-shadow:0 0 0 9999px #0f101399}.vifee-region-selector__bar{z-index:1;border-radius:var(--vifee-radius-lg);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;white-space:nowrap;box-shadow:var(--vifee-shadow-floating);cursor:default;background:#1b1d22e6;align-items:center;gap:8px;padding:6px 6px 6px 16px;font-size:12px;font-weight:550;display:flex;position:fixed;bottom:20px;left:50%;transform:translate(-50%)}.vifee-region-selector__bar span{margin-right:4px}@media (width<=640px){.vifee-region-selector__bar{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));white-space:normal;flex-wrap:wrap;font-size:13px;left:12px;transform:none}.vifee-region-selector__bar span{flex:1 0 100%;margin:2px 0 4px}.vifee-region-selector__bar .vifee-button{flex:1;justify-content:center}}.vifee-attachment-gallery{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0 0;padding:0;list-style:none;display:grid}.vifee-attachment-gallery img{aspect-ratio:16/10;object-fit:cover;border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-xs);width:100%;transition:transform .12s;display:block}.vifee-attachment-gallery__thumb{cursor:zoom-in;background:0 0;border:0;width:100%;padding:0;display:block}.vifee-attachment-gallery__thumb:hover img,.vifee-attachment-gallery__thumb:focus-visible img{transform:scale(1.02)}.vifee-attachment-gallery span{color:var(--vifee-ink-600);font-size:12px}.vifee-lightbox{z-index:2147483647;place-items:center;padding:24px;display:grid;position:fixed;inset:0}.vifee-lightbox__backdrop{background:#0f1013b8;position:absolute;inset:0}.vifee-lightbox__frame{z-index:1;max-width:min(90vw,960px);max-height:90vh;display:grid;position:relative}.vifee-lightbox__frame img{border-radius:var(--vifee-radius-md);max-width:100%;max-height:90vh;box-shadow:var(--vifee-shadow-popover);object-fit:contain;display:block}.vifee-lightbox__actions{z-index:2;gap:8px;display:flex;position:absolute;top:-16px;right:-16px}.vifee-lightbox__actions .vifee-icon-button{box-shadow:var(--vifee-shadow-sm);background:#fff!important}.vifee-activation-backdrop{z-index:2147483640;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);background:#0f101373;place-items:center;padding:20px;display:grid;position:fixed;inset:0}.vifee-activation{border-radius:var(--vifee-radius-lg);border:1px solid var(--vifee-line-subtle);width:min(400px,100%);box-shadow:var(--vifee-shadow-popover);background:#fff;gap:16px;padding:24px;animation:.18s cubic-bezier(.16,1,.3,1) vifee-pop-in;display:grid}.vifee-activation__header{align-items:center;gap:12px;display:flex}.vifee-activation__icon{border-radius:var(--vifee-radius-round);background:var(--vifee-brand-light);width:40px;height:40px;color:var(--vifee-brand-active);flex-shrink:0;place-items:center;display:grid}.vifee-activation strong{color:var(--vifee-ink-900);font-size:16px;font-weight:700}.vifee-activation p{color:var(--vifee-ink-600);margin:0;font-size:12px}.vifee-activation label{color:var(--vifee-ink-800);gap:4px;font-size:12px;font-weight:600;display:grid}.vifee-activation label span{color:var(--vifee-ink-600);font-weight:400}.vifee-activation input{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-md);min-height:40px;color:var(--vifee-ink-900);font:inherit;background:#fff;padding:8px 12px;font-size:12px;transition:all .12s}.vifee-activation input:focus{border-color:var(--vifee-brand);box-shadow:0 0 0 4px var(--vifee-brand-glow);background:#fff;outline:0}@media (prefers-reduced-motion:reduce){.vifee-launcher,.vifee-launcher__count,.vifee-pin,.vifee-comment-form,.vifee-activation,.vifee-popover,.vifee-sidebar,.vifee-action-menu__panel,.vifee-picker__hint,.vifee-picker__highlight{transition:none!important;animation:none!important}}@media (pointer:coarse){.vifee-picker__hint kbd,.vifee-form-hint span{display:none}}";
//#endregion
//#region src/features/review/review-activation.tsx
function $t({ gateway: e, token: t, onActivated: n }) {
	let [r, i] = s(""), [a, c] = s(""), [l, u] = s(!1), [f, p] = s(null);
	async function m(i) {
		if (i.preventDefault(), !(!e.activateReview || !r.trim() || l)) {
			u(!0), p(null);
			try {
				n(await e.activateReview(t, {
					name: r.trim(),
					email: a.trim() || void 0
				}));
			} catch (e) {
				p(e instanceof Error ? e.message : g("Failed to activate the link.", "vifee-visual-feedback")), u(!1);
			}
		}
	}
	return /* @__PURE__ */ o("div", {
		class: "vifee-activation-backdrop",
		children: /* @__PURE__ */ o("form", {
			class: "vifee-activation",
			"aria-label": g("Access to commenting", "vifee-visual-feedback"),
			onSubmit: (e) => void m(e),
			children: [
				/* @__PURE__ */ o("div", {
					class: "vifee-activation__header",
					children: [/* @__PURE__ */ o("span", {
						class: "vifee-activation__icon",
						"aria-hidden": "true",
						children: /* @__PURE__ */ o(d, {
							name: "message-circle",
							size: 24
						})
					}), /* @__PURE__ */ o("div", { children: [/* @__PURE__ */ o("strong", {
						style: {
							display: "block",
							fontSize: "18px",
							lineHeight: 1.2
						},
						children: g("Start a review", "vifee-visual-feedback")
					}), /* @__PURE__ */ o("p", {
						style: {
							margin: "3px 0 0",
							fontSize: "12px",
							color: "var(--vifee-ink-600)"
						},
						children: b() === "Vifee" ? "Vifee Visual Feedback" : b()
					})] })]
				}),
				/* @__PURE__ */ o("p", {
					style: {
						fontSize: "13px",
						color: "var(--vifee-ink-700)",
						lineHeight: 1.45
					},
					children: g("Enter your name or nickname so you can leave comments directly on the page.", "vifee-visual-feedback")
				}),
				/* @__PURE__ */ o("label", { children: [g("Your name or signature *", "vifee-visual-feedback"), /* @__PURE__ */ o("input", {
					required: !0,
					maxLength: 80,
					autoComplete: "name",
					placeholder: g("e.g. Jane Doe", "vifee-visual-feedback"),
					value: r,
					onInput: (e) => i(e.currentTarget.value)
				})] }),
				/* @__PURE__ */ o("label", { children: [
					g("Email address", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ o("span", { children: g("(optional, for notifications)", "vifee-visual-feedback") }),
					/* @__PURE__ */ o("input", {
						type: "email",
						maxLength: 254,
						autoComplete: "email",
						placeholder: "jane@example.com",
						value: a,
						onInput: (e) => c(e.currentTarget.value)
					})
				] }),
				/* @__PURE__ */ o("button", {
					class: "vifee-button vifee-button--primary",
					type: "submit",
					disabled: l || !r.trim(),
					style: {
						minHeight: "44px",
						fontSize: "14px",
						marginTop: "4px"
					},
					children: g(l ? "Activating access…" : "Go to page review", "vifee-visual-feedback")
				}),
				f && /* @__PURE__ */ o("p", {
					class: "vifee-form-error",
					role: "alert",
					children: f
				})
			]
		})
	});
}
Zt(), typeof window < "u" && _t();
var en = "vifee-widget-root", J = null, Y = null;
function X(e) {
	return J ? Promise.resolve(J) : Y || (y(e.branding), Y = nn(e).finally(() => {
		Y = null;
	}), Y);
}
function tn() {
	document.getElementById(en)?.remove();
	let e = document.createElement("div");
	e.id = en, e.dataset.vifeeOwned = "true";
	let n = e.attachShadow({ mode: "open" }), r = document.createElement("style");
	r.dataset.vifeeStyles = "true", r.textContent = Qt;
	let i = document.createElement("div");
	i.id = "vifee-app", n.append(r);
	let a = v();
	if (a) {
		let e = document.createElement("style");
		e.textContent = a, n.append(e);
	}
	n.append(i), document.documentElement.append(e);
	let o = { destroy() {
		t(null, i), e.remove(), J === o && (J = null);
	} };
	return J = o, {
		root: i,
		handle: o
	};
}
async function nn(e) {
	let n = await Gt(e.gateway);
	if (!n) return e.activationToken && e.gateway.activateReview ? rn(e) : { destroy: () => void 0 };
	w(n), Yt(n);
	let { root: r, handle: i } = tn();
	return Xt(), t(/* @__PURE__ */ o(Wt, {
		bootstrap: n,
		gateway: e.gateway
	}), r), i;
}
function rn(e) {
	let { root: n, handle: r } = tn();
	return t(/* @__PURE__ */ o($t, {
		gateway: e.gateway,
		token: e.activationToken ?? "",
		onActivated: (t) => {
			let n = e.onActivated?.(t) ?? e.gateway;
			r.destroy(), an(), X({
				gateway: n,
				branding: e.branding
			});
		}
	}), n), r;
}
function an() {
	let e = new URL(window.location.href);
	e.searchParams.delete("vifee_token"), window.history.replaceState(window.history.state, "", e.toString());
}
//#endregion
//#region src/adapters/wordpress/wp-i18n.ts
function Z() {
	return typeof window < "u" ? window.wp?.i18n : void 0;
}
var on = {
	__: (e, t) => Z()?.__(e, t) ?? e,
	_n: (e, t, n, r) => {
		let i = Z();
		return i ? i._n(e, t, n, r) : n === 1 ? e : t;
	},
	_x: (e, t, n) => Z()?._x(e, t, n) ?? e,
	sprintf: (e, ...t) => {
		let n = Z();
		return n ? n.sprintf(e, ...t) : m(e, ...t);
	}
};
function sn() {
	h(on);
}
//#endregion
//#region src/core/gateway.ts
var Q = class extends Error {
	kind;
	status;
	fields;
	constructor(e, t, n, r) {
		super(t), this.kind = e, this.status = n, this.fields = r, this.name = "GatewayError";
	}
};
//#endregion
//#region src/adapters/base-gateway.ts
function cn(e) {
	return typeof e.code == "string" && typeof e.message == "string" && e.message !== "" ? e.message : void 0;
}
var ln = class {
	fetcher;
	constructor(e) {
		this.fetcher = e ?? globalThis.fetch.bind(globalThis);
	}
	bootstrap() {
		return this.request("/bootstrap");
	}
	async list(e, t = {}) {
		let n = new URLSearchParams();
		e.pageKey && n.set("pageKey", e.pageKey), e.status?.forEach((e) => n.append("status[]", e)), e.priority?.forEach((e) => n.append("priority[]", e)), e.issueType?.forEach((e) => n.append("issueType[]", e)), e.sort && n.set("sort", e.sort);
		let r = n.toString(), i = await this.requestEnvelope(`/feedback${r ? `?${r}` : ""}`, { signal: t.signal });
		return {
			items: i.data,
			total: i.meta?.total
		};
	}
	create(e, t) {
		return this.request("/feedback", {
			method: "POST",
			body: JSON.stringify(e),
			headers: { "Idempotency-Key": t }
		});
	}
	update(e, t, n) {
		return this.request(`/feedback/${encodeURIComponent(e)}`, {
			method: "PATCH",
			body: JSON.stringify(n),
			headers: { "If-Match": String(t) }
		});
	}
	async remove(e) {
		await this.request(`/feedback/${encodeURIComponent(e)}`, { method: "DELETE" });
	}
	listReplies(e) {
		return this.request(`/feedback/${encodeURIComponent(e)}/replies`);
	}
	createReply(e, t, n) {
		return this.request(`/feedback/${encodeURIComponent(e)}/replies`, {
			method: "POST",
			body: JSON.stringify(t),
			headers: { "Idempotency-Key": n }
		});
	}
	uploadTemporaryAttachment(e, t = "viewport") {
		return this.request("/attachments", {
			method: "POST",
			body: e,
			headers: {
				"Content-Type": e.type,
				"X-Vifee-Filename": e.type === "image/webp" ? "screenshot.webp" : "screenshot.png",
				"X-Vifee-Source": t
			}
		}).then((t) => ({
			...t,
			downloadUrl: URL.createObjectURL(e)
		}));
	}
	async deleteTemporaryAttachment(e) {
		await this.request("/attachments/" + encodeURIComponent(e), { method: "DELETE" });
	}
	async downloadAttachment(e) {
		let t = await this.send(`/attachments/${encodeURIComponent(e)}/content`);
		if (!t.ok) throw new Q(this.errorKind(t.status), g("Failed to load the image.", "vifee-visual-feedback"), t.status);
		return t.blob();
	}
	async request(e, t = {}) {
		return (await this.requestEnvelope(e, t)).data;
	}
	async refreshAuth(e) {
		return !1;
	}
	async send(e, t = {}, n = !0) {
		let r = (t.method ?? "GET").toUpperCase(), i = new Headers(t.headers);
		this.applyAuthHeaders(i, r);
		let a;
		try {
			a = await this.fetcher(this.buildUrl(e), {
				...t,
				method: r,
				headers: i,
				credentials: this.credentialsMode
			});
		} catch {
			throw new Q("network", g("Network request failed.", "vifee-visual-feedback"));
		}
		if (a.ok || !n) return a;
		let o = await a.clone().json().catch(() => null);
		return o && await this.refreshAuth(o) ? this.send(e, t, !1) : a;
	}
	async requestEnvelope(e, t = {}) {
		let n = new Headers(t.headers);
		n.set("Accept", "application/json"), typeof t.body == "string" && n.set("Content-Type", "application/json");
		let r = await this.send(e, {
			...t,
			headers: n
		}), i;
		try {
			i = await r.json();
		} catch {
			throw r.status === 403 ? new Q("forbidden", g("The server firewall blocked this request. The site owner can ask the hosting provider to allow it.", "vifee-visual-feedback"), 403) : new Q("network", g("The server returned an invalid response.", "vifee-visual-feedback"), r.status);
		}
		if (!r.ok || i.error) throw new Q(this.errorKind(r.status), i.error?.message ?? cn(i) ?? g("The request could not be completed.", "vifee-visual-feedback"), r.status, i.error?.fields);
		return i;
	}
	errorKind(e) {
		return e === 400 || e === 422 ? "validation" : e === 401 ? "auth" : e === 403 ? "forbidden" : e === 409 ? "conflict" : e === 429 ? "rate-limit" : "network";
	}
}, $ = class extends ln {
	options;
	credentialsMode = "same-origin";
	nonce;
	refreshing;
	constructor(e) {
		super(e.fetch), this.options = e, this.nonce = e.restNonce;
	}
	create(e, t) {
		let n = e.anchor.elementXPath;
		return n ? super.create({
			...e,
			anchor: {
				...e.anchor,
				elementXPath: n.replace(/\[(\d+)\]/g, "($1)")
			}
		}, t) : super.create(e, t);
	}
	uploadTemporaryAttachment(e, t = "viewport") {
		let n = new FormData();
		return n.append("file", e, e.type === "image/webp" ? "screenshot.webp" : "screenshot.png"), this.request("/attachments", {
			method: "POST",
			body: n,
			headers: { "X-Vifee-Source": t }
		}).then((t) => ({
			...t,
			downloadUrl: URL.createObjectURL(e)
		}));
	}
	activateReview(e, t) {
		return this.request("/review/activate", {
			method: "POST",
			body: JSON.stringify({
				token: e,
				...t
			})
		});
	}
	applyAuthHeaders(e, t) {
		this.nonce && e.set("X-WP-Nonce", this.nonce), !this.nonce && t !== "GET" && t !== "HEAD" && this.options.csrfToken && e.set("X-Vifee-CSRF", this.options.csrfToken);
	}
	refreshAuth(e) {
		return e.code !== "rest_cookie_invalid_nonce" || !this.options.nonceEndpoint || !this.nonce ? Promise.resolve(!1) : (this.refreshing ??= this.fetchNonce(this.options.nonceEndpoint).finally(() => {
			this.refreshing = void 0;
		}), this.refreshing);
	}
	async fetchNonce(e) {
		try {
			let t = await this.fetcher(e, { credentials: "same-origin" });
			if (!t.ok) return !1;
			let n = (await t.text()).trim();
			return /^[\w-]{1,64}$/.test(n) ? (this.nonce = n, !0) : !1;
		} catch {
			return !1;
		}
	}
	buildUrl(e) {
		let t = e.indexOf("?"), n = t === -1 ? e : e.slice(0, t), r = t === -1 ? "" : e.slice(t + 1), i = this.options.apiBase.match(/^(.*[?&]rest_route=)([^&]*)(.*)$/), a;
		return a = i ? `${i[1]}${i[2]}${n}${i[3]}` : `${this.options.apiBase.replace(/\/$/, "")}${n}`, r && (a += (a.includes("?") ? "&" : "?") + r), a;
	}
};
//#endregion
//#region src/adapters/wordpress/entry.ts
sn();
function un() {
	let e = document.getElementById("vifee-runtime-config");
	if (!e?.textContent) return null;
	try {
		return JSON.parse(e.textContent);
	} catch {
		return null;
	}
}
var dn = typeof document < "u" ? un() : null;
if (dn) {
	let { activationToken: e, branding: t, ...n } = dn;
	X({
		gateway: new $(n),
		activationToken: e,
		branding: t,
		onActivated: (e) => new $({
			...n,
			csrfToken: e.csrfToken
		})
	}).catch((e) => {
		console.warn("[vifee] The feedback widget could not start.", e);
	});
}
//#endregion
export { $ as WordPressGateway, X as mountVifee };
