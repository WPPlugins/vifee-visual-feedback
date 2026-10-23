import { a as e, c as t, i as n, n as r, o as i, r as a, s as o, t as s } from "./icons-DOUpQQtC.js";
import { i as c, n as l, o as u, r as d, t as f } from "./hooks.module-D3JSSoiJ.js";
import { i as p, n as m, r as h, t as g } from "./i18n-BqCdTz5j.js";
import { a as _, c as v, i as y, l as b, o as x, r as S, s as C, t as w, u as T } from "./uuid-BUOcfM7g.js";
import { n as E, t as D } from "./privacy-DiyIdotG.js";
import { _ as O, a as k, b as A, c as ee, g as j, h as M, i as N, l as P, n as te, o as ne, r as F, s as re, u as ie, x as I, y as L } from "./render-B_ZpNLxo.js";
import { n as ae, t as oe } from "./use-anchored-position-D946B5cC.js";
import { t as se } from "./pointer-KwNxvTuC.js";
//#region node_modules/preact/compat/dist/compat.module.js
function ce(e, t) {
	for (var n in t) e[n] = t[n];
	return e;
}
function le(e, t) {
	for (var n in e) if (n !== "__source" && !(n in t)) return !0;
	for (var r in t) if (r !== "__source" && e[r] !== t[r]) return !0;
	return !1;
}
function ue(e, t) {
	this.props = e, this.context = t;
}
(ue.prototype = new a()).isPureReactComponent = !0, ue.prototype.shouldComponentUpdate = function(e, t) {
	return le(this.props, e) || le(this.state, t);
};
var de = t.__b;
t.__b = function(e) {
	e.type && e.type.__f && e.ref && (e.props.ref = e.ref, e.ref = null), de && de(e);
}, typeof Symbol < "u" && Symbol.for;
var fe = t.__e;
t.__e = function(e, t, n, r) {
	if (e.then) {
		for (var i, a = t; a = a.__;) if ((i = a.__c) && i.__c) return t.__e ?? (t.__e = n.__e, t.__k = n.__k || []), i.__c(e, t);
	}
	fe(e, t, n, r);
};
var pe = t.unmount;
function me(e, t, n) {
	return e && (e.__c && e.__c.__H && (e.__c.__H.__.forEach(function(e) {
		typeof e.__c == "function" && e.__c();
	}), e.__c.__H = null), (e = ce({}, e)).__c != null && (e.__c.__P === n && (e.__c.__P = t), e.__c.__e = !0, e.__c = null), e.__k = e.__k && e.__k.map(function(e) {
		return me(e, t, n);
	})), e;
}
function he(e, t, n) {
	return e && n && (e.__v = null, e.__k = e.__k && e.__k.map(function(e) {
		return he(e, t, n);
	}), e.__c && e.__c.__P === t && (e.__e && n.appendChild(e.__e), e.__c.__e = !0, e.__c.__P = n)), e;
}
function R() {
	this.__u = 0, this.o = null, this.__b = null;
}
function ge(e) {
	var t = e.__ && e.__.__c;
	return t && t.__a && t.__a(e);
}
function _e(e) {
	var t, n, r, i = null;
	function a(a) {
		if (t || (t = e()).then(function(e) {
			e && (i = e.default || e), r = !0;
		}, function(e) {
			n = e, r = !0;
		}), n) throw n;
		if (!r) throw t;
		return i ? o(i, a) : null;
	}
	return a.displayName = "Lazy", a.__f = !0, a;
}
function z() {
	this.i = null, this.l = null;
}
t.unmount = function(e) {
	var t = e.__c;
	t && (t.__z = !0), t && t.__R && t.__R(), t && 32 & e.__u && (e.type = null), pe && pe(e);
}, (R.prototype = new a()).__c = function(e, t) {
	var n = t.__c, r = this;
	r.o ??= [], r.o.push(n);
	var i = ge(r.__v), a = !1, o = function() {
		a || r.__z || (a = !0, n.__R = null, i ? i(c) : c());
	};
	n.__R = o;
	var s = n.__P;
	n.__P = null;
	var c = function() {
		if (!--r.__u) {
			if (r.state.__a) {
				var e = r.state.__a;
				r.__v.__k[0] = he(e, e.__c.__P, e.__c.__O);
			}
			var t;
			for (r.setState({ __a: r.__b = null }); t = r.o.pop();) t.__P = s, t.forceUpdate();
		}
	};
	r.__u++ || 32 & t.__u || r.setState({ __a: r.__b = r.__v.__k[0] }), e.then(o, o);
}, R.prototype.componentWillUnmount = function() {
	this.o = [];
}, R.prototype.render = function(e, t) {
	if (this.__b) {
		if (this.__v.__k) {
			var n = document.createElement("div"), r = this.__v.__k[0].__c;
			this.__v.__k[0] = me(this.__b, n, r.__O = r.__P);
		}
		this.__b = null;
	}
	var a = t.__a && o(i, null, e.fallback);
	return a && (a.__u &= -33), [o(i, null, t.__a ? null : e.children), a];
};
var ve = function(e, t, n) {
	if (++n[1] === n[0] && e.l.delete(t), e.props.revealOrder && (e.props.revealOrder[0] !== "t" || !e.l.size)) for (n = e.i; n;) {
		for (; n.length > 3;) n.pop()();
		if (n[1] < n[0]) break;
		e.i = n = n[2];
	}
};
(z.prototype = new a()).__a = function(e) {
	var t = this, n = ge(t.__v), r = t.l.get(e);
	return r[0]++, function(i) {
		var a = function() {
			t.props.revealOrder ? (r.push(i), ve(t, e, r)) : i();
		};
		n ? n(a) : a();
	};
}, z.prototype.render = function(e) {
	this.i = null, this.l = /* @__PURE__ */ new Map();
	var t = n(e.children);
	e.revealOrder && e.revealOrder[0] === "b" && t.reverse();
	for (var r = t.length; r--;) this.l.set(t[r], this.i = [
		1,
		0,
		this.i
	]);
	return e.children;
}, z.prototype.componentDidUpdate = z.prototype.componentDidMount = function() {
	var e = this;
	this.l.forEach(function(t, n) {
		ve(e, n, t);
	});
};
var ye = typeof Symbol < "u" && Symbol.for && Symbol.for("react.element") || 60103, be = /^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/, xe = /^on(Ani|Tra|Tou|BeforeInp|Compo)/, Se = /[A-Z0-9]/g, Ce = typeof document < "u", we = function(e) {
	return (typeof Symbol < "u" && typeof Symbol() == "symbol" ? /fil|che|rad/ : /fil|che|ra/).test(e);
};
a.prototype.isReactComponent = !0, [
	"componentWillMount",
	"componentWillReceiveProps",
	"componentWillUpdate"
].forEach(function(e) {
	Object.defineProperty(a.prototype, e, {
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
var Te = t.event;
t.event = function(e) {
	return Te && (e = Te(e)), e.persist = function() {}, e.isPropagationStopped = function() {
		return this.cancelBubble;
	}, e.isDefaultPrevented = function() {
		return this.defaultPrevented;
	}, e.nativeEvent = e;
};
var Ee = {
	configurable: !0,
	get: function() {
		return this.class;
	}
}, De = t.vnode;
t.vnode = function(e) {
	typeof e.type == "string" && function(e) {
		var t = e.props, r = e.type, i = {}, a = r.indexOf("-") == -1;
		for (var o in t) {
			var s = t[o];
			if (!(o === "value" && "defaultValue" in t && s == null || Ce && o === "children" && r === "noscript" || o === "class" || o === "className")) {
				var c = o.toLowerCase();
				o === "defaultValue" && "value" in t && t.value == null ? o = "value" : o === "download" && !0 === s ? s = "" : c === "translate" && s === "no" ? s = !1 : c[0] === "o" && c[1] === "n" ? c === "ondoubleclick" ? o = "ondblclick" : c !== "onchange" || r !== "input" && r !== "textarea" || we(t.type) ? c === "onfocus" ? o = "onfocusin" : c === "onblur" ? o = "onfocusout" : xe.test(o) && (o = c) : c = o = "oninput" : a && be.test(o) ? o = o.replace(Se, "-$&").toLowerCase() : s === null && (s = void 0), c === "oninput" && i[o = c] && (o = "oninputCapture"), i[o] = s;
			}
		}
		r == "select" && (i.multiple && Array.isArray(i.value) && (i.value = n(t.children).forEach(function(e) {
			e.props.selected = i.value.indexOf(e.props.value) != -1;
		})), i.defaultValue != null && (i.value = n(t.children).forEach(function(e) {
			e.props.selected = i.multiple ? i.defaultValue.indexOf(e.props.value) != -1 : i.defaultValue == e.props.value;
		}))), t.class && !t.className ? (i.class = t.class, Object.defineProperty(i, "className", Ee)) : t.className && (i.class = i.className = t.className), e.props = i;
	}(e), e.$$typeof = ye, De && De(e);
};
var Oe = t.__r;
t.__r = function(e) {
	Oe && Oe(e), e.__c;
};
var ke = t.diffed;
t.diffed = function(e) {
	ke && ke(e);
	var t = e.props, n = e.__e;
	n != null && e.type === "textarea" && "value" in t && t.value !== n.value && (n.value = t.value == null ? "" : t.value);
};
//#endregion
//#region src/core/page-identity.ts
var Ae = /* @__PURE__ */ new Set([
	"gclid",
	"fbclid",
	"msclkid",
	"vifee_token",
	"vifee_feedback",
	"_wpnonce"
]);
function je(e, t) {
	let n;
	try {
		n = new URL(e, window.location.href);
	} catch {
		return null;
	}
	return n.protocol !== "http:" && n.protocol !== "https:" || t && n.origin !== window.location.origin ? null : n.href;
}
function Me(e) {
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
		return !t.startsWith("utm_") && !Ae.has(t);
	}).sort((e, t) => e.key < t.key ? -1 : e.key > t.key ? 1 : e.position - t.position), i = t.port ? `:${t.port}` : "", a = r.length > 0 ? `?${r.map(({ pair: e }) => e).join("&")}` : "", o = `${t.hostname.toLowerCase()}${i}${n}${a}`;
	return {
		canonicalUrl: `${t.protocol}//${o}`,
		pageKey: o
	};
}
//#endregion
//#region src/core/navigation-observer.ts
var B = /* @__PURE__ */ new Set(), V = null, H = null, U = null;
function Ne() {
	try {
		return Me(window.location.href);
	} catch {
		return null;
	}
}
function W() {
	let e = Ne();
	!e || e.pageKey === U || (U = e.pageKey, B.forEach((t) => t(e)));
}
function Pe() {
	V || (U = Ne()?.pageKey ?? null, V = history.pushState, H = history.replaceState, history.pushState = function(...e) {
		V?.apply(this, e), W();
	}, history.replaceState = function(...e) {
		H?.apply(this, e), W();
	}, window.addEventListener("popstate", W));
}
function Fe() {
	!V || !H || (history.pushState = V, history.replaceState = H, V = null, H = null, U = null, window.removeEventListener("popstate", W));
}
function Ie(e) {
	B.add(e), Pe();
	let t = !0;
	return () => {
		t && (t = !1, B.delete(e), B.size === 0 && Fe());
	};
}
//#endregion
//#region src/core/safe-storage.ts
function Le(e, t) {
	try {
		return e().getItem(t);
	} catch {
		return null;
	}
}
function Re(e, t, n) {
	try {
		e().setItem(t, n);
	} catch {}
}
function ze(e, t) {
	try {
		e().removeItem(t);
	} catch {}
}
var G = () => window.sessionStorage, Be = (e) => Le(G, e), Ve = (e, t) => Re(G, e, t), He = (e) => ze(G, e), Ue = "vifee:replay-notice";
function We({ draft: e, anchor: t, pending: n, error: i, retryable: a = !1, onChange: o, onSubmit: l, onCancel: d, gateway: m, screenshotEnabled: h, regionScreenshotEnabled: _, imageUploadEnabled: v, attachmentLimit: b, autoScreenshot: x = !1, replaySeconds: C }) {
	let w = f(null), T = oe(t, w), [E] = c(() => C !== void 0 && Le(() => localStorage, Ue) === null);
	return u(() => {
		E && Re(() => localStorage, Ue, "1");
	}, [E]), /* @__PURE__ */ r("form", {
		ref: w,
		class: T ? "vifee-comment-form is-anchored" : "vifee-comment-form",
		style: T ? {
			"--vifee-anchor-left": `${T.left}px`,
			"--vifee-anchor-top": `${T.top}px`
		} : void 0,
		"aria-label": g("New comment", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), l();
		},
		onKeyDown: (e) => {
			e.key === "Escape" && d();
		},
		children: [/* @__PURE__ */ r("div", {
			class: "vifee-comment-form__header",
			children: [/* @__PURE__ */ r("div", {
				class: "vifee-comment-form__title",
				children: [/* @__PURE__ */ r(s, {
					name: "message-circle",
					size: 16
				}), /* @__PURE__ */ r("span", { children: g("Add comment", "vifee-visual-feedback") })]
			}), /* @__PURE__ */ r(k, {
				label: g("Close", "vifee-visual-feedback"),
				icon: "x",
				onClick: d
			})]
		}), /* @__PURE__ */ r(S, {
			value: e.content,
			label: g("Describe the issue or what needs fixing on this element…", "vifee-visual-feedback"),
			submitLabel: g(n ? "Adding…" : "Add comment", "vifee-visual-feedback"),
			pending: n,
			error: i,
			retryable: a,
			autoFocus: !0,
			onChange: (e) => o({ content: e }),
			onSubmit: l,
			children: [
				(h || _ || v) && /* @__PURE__ */ r(y, {
					gateway: m,
					attachments: e.attachments,
					maximum: b,
					regionEnabled: _,
					uploadEnabled: v,
					anchor: t,
					priority: e.priority,
					autoCapture: x && h,
					onPinChange: (t) => o({ metadata: {
						...e.metadata,
						pin: t ?? void 0
					} }),
					onChange: (e) => o({ attachments: e })
				}),
				C !== void 0 && /* @__PURE__ */ r("label", {
					class: "vifee-replay-option",
					children: [/* @__PURE__ */ r("input", {
						type: "checkbox",
						checked: e.attachReplay,
						onChange: (e) => o({ attachReplay: e.currentTarget.checked })
					}), /* @__PURE__ */ r("span", { children: p(g("Attach a replay of the last %d seconds", "vifee-visual-feedback"), C) })]
				}),
				E && /* @__PURE__ */ r("p", {
					class: "vifee-replay-notice",
					children: g("This review records what happens on the page so the team can see the problem. Form fields and hidden elements stay hidden. Untick the box to send your comment without it.", "vifee-visual-feedback")
				}),
				ie() && /* @__PURE__ */ r("div", {
					class: "vifee-comment-form__footer",
					children: [/* @__PURE__ */ r("label", { children: [/* @__PURE__ */ r("span", { children: g("Priority:", "vifee-visual-feedback") }), /* @__PURE__ */ r("select", {
						value: e.priority,
						onChange: (e) => o({ priority: e.currentTarget.value }),
						children: O().map((e) => /* @__PURE__ */ r("option", {
							value: e.key,
							children: e.label
						}, e.key))
					})] }), /* @__PURE__ */ r("label", { children: [/* @__PURE__ */ r("span", { children: g("Issue type:", "vifee-visual-feedback") }), /* @__PURE__ */ r("select", {
						value: e.issueType,
						onChange: (e) => o({ issueType: e.currentTarget.value }),
						children: j().map((e) => /* @__PURE__ */ r("option", {
							value: e.key,
							children: e.label
						}, e.key))
					})] })]
				})
			]
		})]
	});
}
//#endregion
//#region src/core/error-collector.ts
var Ge = 10, Ke = 300, qe = 300, K = [], Je = !1;
function Ye(e, t) {
	let n = String(e ?? "").trim();
	return n.length > t ? `${n.slice(0, t)}…` : n;
}
var q = "[redacted]";
function Xe(e) {
	return e.replace(/(https?:\/\/[^\s?#"'<>]+)[?#][^\s"'<>]*/gi, "$1").replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, q).replace(/\b(Bearer)\s+[\w.~+/-]+=*/gi, `$1 ${q}`).replace(/\b([A-Za-z_-]*(?:key|token|secret|password))=[^\s&#"',;]+/gi, `$1=${q}`).replace(/(^|[^\w+-])(?=[\w+-]*\d)(?=[\w+-]*[A-Za-z])[\w+-]{32,}={0,2}/g, `$1${q}`);
}
function Ze(e) {
	if (e = {
		...e,
		message: Ye(Xe(e.message), Ke),
		source: e.source === void 0 ? void 0 : Ye(Xe(e.source), qe)
	}, e.message === "") return;
	let t = K[K.length - 1];
	t && t.message === e.message && t.line === e.line || (K.push(e), K.length > Ge && K.shift());
}
function Qe(e) {
	Ze({
		message: e.message,
		source: e.filename || void 0,
		line: typeof e.lineno == "number" && e.lineno > 0 ? e.lineno : void 0
	});
}
function $e(e) {
	let t = e.reason;
	Ze({ message: `Unhandled promise rejection: ${t instanceof Error ? t.message : String(t)}` });
}
function et(e = window) {
	Je || (Je = !0, e.addEventListener("error", Qe), e.addEventListener("unhandledrejection", $e));
}
function tt() {
	return K.slice();
}
//#endregion
//#region src/core/technical-metadata.ts
function nt(e = rt()) {
	let t = Number.isFinite(e.devicePixelRatio) && e.devicePixelRatio > 0 ? e.devicePixelRatio : 1;
	return {
		browser: it(e.userAgent),
		os: at(e.userAgentDataPlatform, e.platform, e.userAgent),
		viewport: `${Math.round(e.viewportWidth)}x${Math.round(e.viewportHeight)}`,
		screen: `${Math.round(e.screenWidth * t)}x${Math.round(e.screenHeight * t)}`,
		scale: `${Number((t * 100).toFixed(1))}%`,
		errors: tt()
	};
}
function rt() {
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
function it(e) {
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
function at(e, t, n) {
	let r = ot(e ?? "");
	if (r) return r;
	let i = ot(t);
	return i && i !== "Linux" ? i : /Windows NT/i.test(n) ? "Windows" : /Android/i.test(n) ? "Android" : /iPhone|iPad|iPod/i.test(n) ? "iOS" : /Mac OS X/i.test(n) ? "macOS" : /Linux/i.test(n) ? "Linux" : i ?? g("Unknown", "vifee-visual-feedback");
}
function ot(e) {
	return /Windows|Win32|Win64/i.test(e) ? "Windows" : /macOS|MacIntel|MacPPC/i.test(e) ? "macOS" : /Android/i.test(e) ? "Android" : /iPhone|iPad|iPod/i.test(e) ? "iOS" : /Linux/i.test(e) ? "Linux" : null;
}
//#endregion
//#region src/features/picker/picker-overlay.tsx
function st({ onSelect: e, onCancel: t }) {
	let n = f(null), [i, a] = c(null);
	function o(e, t) {
		let r = n.current?.getRootNode(), i = r instanceof ShadowRoot && r.host instanceof HTMLElement ? r.host : null, a = i?.style.display ?? "";
		i && (i.style.display = "none");
		try {
			return te(e, t);
		} finally {
			i && (i.style.display = a);
		}
	}
	function s(e, t) {
		return document.elementsFromPoint(e, t).find((e) => !F(e)) ?? null;
	}
	return d(() => {
		let n = (n) => {
			if (n.key === "Escape") {
				t();
				return;
			}
			if (n.key !== "Enter") return;
			let r = document.activeElement;
			if (!(r instanceof HTMLElement) || r === document.body || F(r)) return;
			n.preventDefault();
			let i = r.getBoundingClientRect();
			e(o(i.left + i.width / 2, i.top + i.height / 2));
		}, r = (e) => {
			let t = e.target;
			a(t instanceof HTMLElement && t !== document.body && !F(t) ? t.getBoundingClientRect() : null);
		};
		return document.addEventListener("keydown", n), document.addEventListener("focusin", r), () => {
			document.removeEventListener("keydown", n), document.removeEventListener("focusin", r);
		};
	}, [t, e]), /* @__PURE__ */ r("div", {
		ref: n,
		class: "vifee-picker",
		role: "button",
		tabIndex: 0,
		"aria-label": g("Select comment location", "vifee-visual-feedback"),
		onPointerMove: (e) => a(s(e.clientX, e.clientY)?.getBoundingClientRect() ?? null),
		onPointerDown: (e) => {
			e.target.closest(".vifee-picker__hint") || e.preventDefault();
		},
		onClick: (t) => {
			t.target.closest(".vifee-picker__hint") || e(o(t.clientX, t.clientY));
		},
		children: [i && /* @__PURE__ */ r("div", {
			class: "vifee-picker__highlight",
			style: {
				left: i.left,
				top: i.top,
				width: i.width,
				height: i.height
			}
		}), /* @__PURE__ */ r("div", {
			class: "vifee-picker__hint",
			children: [/* @__PURE__ */ r("span", { children: se() ? g("Tap the spot to place a pin", "vifee-visual-feedback") : g("Click the spot, or press Tab then Enter to select the focused element", "vifee-visual-feedback") }), /* @__PURE__ */ r("button", {
				type: "button",
				onClick: t,
				children: [
					g("Cancel", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ r("kbd", { children: "Esc" })
				]
			})]
		})]
	});
}
function ct(e, t = 44) {
	let n = [];
	for (let r of e) {
		let e = n.find((e) => Math.abs(e.x - r.x) < t && Math.abs(e.y - r.y) < t);
		e ? e.uuids.push(r.uuid) : n.push({
			x: r.x,
			y: r.y,
			uuids: [r.uuid]
		});
	}
	return n;
}
//#endregion
//#region src/features/pins/pin.tsx
var lt = 80;
function ut({ feedback: e, position: t, active: n, onOpen: i }) {
	let a = e.status === "resolved", o = [
		"vifee-pin",
		`is-priority-${e.priority}`,
		a && "is-done",
		n && "is-active",
		e.uuid.startsWith("pending:") && "is-pending"
	].filter(Boolean).join(" ");
	return /* @__PURE__ */ r("button", {
		type: "button",
		class: o,
		style: {
			left: t.x,
			top: t.y
		},
		"aria-label": dt(e),
		onClick: i,
		children: a && /* @__PURE__ */ r("span", {
			class: "vifee-pin__done",
			"aria-hidden": "true",
			children: /* @__PURE__ */ r(s, {
				name: "check",
				size: 10
			})
		})
	});
}
function dt(e) {
	let t = M(e.status);
	return e.ref ? p(g("%s, %s: %s", "vifee-visual-feedback"), e.ref, t, J(e.content)) : p(g("Comment, %s: %s", "vifee-visual-feedback"), t, J(e.content));
}
function J(e) {
	let t = e.replace(/^```[^\n]*$/gm, "").replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1").replace(/\*\*([^*\n]+)\*\*/g, "$1").replace(/\*([^*\n]+)\*/g, "$1").replace(/`([^`\n]+)`/g, "$1").replace(/^(- |\d+\. )/gm, "").replace(/\s+/g, " ").trim();
	return t.length > lt ? `${t.slice(0, lt).trimEnd()}…` : t;
}
function ft({ items: e, position: t, open: n, active: a, onToggle: o, onOpen: s, onShowAll: c }) {
	let l = f(null), d = f(null), m = p(g("Comments here: %d", "vifee-visual-feedback"), e.length);
	u(() => {
		if (!n) return;
		let e = (e) => {
			let t = e.composedPath();
			!t.includes(l.current) && !t.includes(d.current) && o();
		};
		return window.addEventListener("pointerdown", e, !0), () => window.removeEventListener("pointerdown", e, !0);
	}, [n, o]);
	let h = (e) => {
		e.key !== "Escape" || !n || (e.stopPropagation(), o(), l.current?.focus());
	};
	return /* @__PURE__ */ r(i, { children: [/* @__PURE__ */ r("button", {
		ref: l,
		type: "button",
		class: `vifee-pin vifee-pin--cluster${a ? " is-active" : ""}`,
		style: {
			left: t.x,
			top: t.y
		},
		"aria-expanded": n,
		"aria-label": m,
		onClick: o,
		onKeyDown: h,
		children: /* @__PURE__ */ r("span", {
			class: "vifee-pin__count",
			"aria-hidden": "true",
			children: e.length
		})
	}), n && /* @__PURE__ */ r("ul", {
		ref: d,
		class: "vifee-pin-cluster__list",
		"aria-label": g("Choose a comment", "vifee-visual-feedback"),
		style: {
			left: Math.max(16, Math.min(t.x + 20, window.innerWidth - 296)),
			top: Math.max(16, Math.min(t.y + 20, window.innerHeight - 260))
		},
		onKeyDown: h,
		children: [e.slice(0, 10).map((e) => /* @__PURE__ */ r("li", { children: /* @__PURE__ */ r("button", {
			type: "button",
			onClick: () => s(e.uuid),
			children: [
				e.ref && /* @__PURE__ */ r("strong", { children: e.ref }),
				/* @__PURE__ */ r("span", {
					class: "vifee-pin-cluster__excerpt",
					children: J(e.content)
				}),
				e.status === "resolved" && /* @__PURE__ */ r("span", {
					class: "vifee-pin-cluster__state",
					children: M(e.status)
				})
			]
		}) }, e.uuid)), e.length > 10 && /* @__PURE__ */ r("li", {
			class: "vifee-pin-cluster__more-row",
			children: /* @__PURE__ */ r("button", {
				type: "button",
				class: "vifee-pin-cluster__more",
				onClick: c,
				children: p(g("+%d more — show all in the list", "vifee-visual-feedback"), e.length - 10)
			})
		})]
	})] });
}
//#endregion
//#region src/features/pins/pin-layer.tsx
var pt = "vifee:draft";
function mt({ feedback: e, openUuid: t, draft: n = null, draftPriority: i, inert: a = !1, onOpen: o, onShowAll: s }) {
	let [l, d] = c(/* @__PURE__ */ new Map()), [p, m] = c(null), h = f(null);
	u(() => (h.current = ae(d), () => {
		h.current?.destroy(), h.current = null;
	}), []), u(() => {
		let t = new Map(e.map((e) => [e.uuid, e.anchor]));
		n && t.set(pt, n), h.current?.set(t);
	}, [e, n]);
	let _ = (e, t) => {
		let n = l.get(e) ?? N(t);
		return {
			x: n.x - window.scrollX,
			y: n.y - window.scrollY
		};
	}, v = new Map(e.map((e) => [e.uuid, e])), y = ct(e.map((e) => ({
		uuid: e.uuid,
		..._(e.uuid, e.anchor)
	}))), b = n ? _(pt, n) : null;
	return /* @__PURE__ */ r("div", {
		class: "vifee-pin-layer",
		inert: a,
		"aria-label": g("Comments on the page", "vifee-visual-feedback"),
		children: [y.map((e) => {
			let n = e.uuids.map((e) => v.get(e));
			if (n.length === 1) {
				let [i] = n;
				return /* @__PURE__ */ r(ut, {
					feedback: i,
					position: e,
					active: t === i.uuid,
					onOpen: () => o(i.uuid)
				}, i.uuid);
			}
			let i = n[0].uuid;
			return /* @__PURE__ */ r(ft, {
				items: n,
				position: e,
				open: p === i,
				active: t !== null && e.uuids.includes(t),
				onToggle: () => m(p === i ? null : i),
				onOpen: (e) => {
					m(null), o(e);
				},
				onShowAll: () => {
					m(null), s();
				}
			}, i);
		}), b && /* @__PURE__ */ r("span", {
			class: `vifee-pin is-draft is-priority-${i}`,
			style: {
				left: b.x,
				top: b.y
			},
			"aria-hidden": "true"
		})]
	});
}
//#endregion
//#region src/state/feedback-store.ts
var ht = () => ({
	content: "",
	priority: re(),
	issueType: ne(),
	metadata: {},
	attachments: [],
	attachReplay: !0
}), gt = class {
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
		draft: ht(),
		error: null,
		retryable: !1,
		replayFailed: !1,
		sent: !1
	};
	listeners = /* @__PURE__ */ new Set();
	loadController = null;
	feedbackVersion = 0;
	createKey = null;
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
			error: null,
			replayFailed: !1,
			sent: !1
		});
	}
	cancelPick() {
		let { attachments: e, metadata: t } = this.state.draft;
		e.forEach((e) => {
			this.gateway.deleteTemporaryAttachment(e.uuid).catch(() => void 0), URL.revokeObjectURL(e.downloadUrl);
		});
		let { pin: n, ...r } = t;
		this.setState({
			mode: "idle",
			selectedAnchor: null,
			draft: {
				...this.state.draft,
				attachments: [],
				metadata: r
			}
		});
	}
	selectAnchor(e) {
		this.createKey = null, this.setState({
			mode: "composing",
			selectedAnchor: e,
			openFeedbackUuid: null,
			error: null
		});
	}
	async uploadReplay(e) {
		try {
			let t = await e();
			if (!t) return null;
			let n = await this.gateway.uploadTemporaryAttachment(t, "replay");
			return URL.revokeObjectURL(n.downloadUrl), n.uuid;
		} catch {
			return null;
		}
	}
	clearReplayFailed() {
		this.setState({ replayFailed: !1 });
	}
	clearSent() {
		this.setState({ sent: !1 });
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
	async createFeedback(e) {
		let { page: t, selectedAnchor: n, draft: r } = this.state;
		if (!t || !n || !r.content.trim() || this.state.pendingUuid) return null;
		let i = `pending:${w()}`, a = (/* @__PURE__ */ new Date()).toISOString(), o = {
			uuid: i,
			page: t,
			anchor: n,
			content: r.content.trim(),
			status: ee(),
			priority: r.priority,
			issueType: r.issueType,
			author: { identity: "pending" },
			metadata: r.metadata,
			recordVersion: 0,
			createdAt: a,
			updatedAt: a
		};
		this.feedbackVersion += 1, this.setState({
			feedback: [...this.state.feedback, o],
			pendingUuid: i,
			error: null,
			retryable: !1
		}), this.createKey ??= w();
		try {
			let a = r.attachments.map((e) => e.uuid), o = !!(r.attachReplay && e), s = o ? await this.uploadReplay(e) : null;
			s && a.push(s);
			let c = await this.gateway.create({
				page: t,
				anchor: n,
				content: r.content.trim(),
				priority: r.priority,
				issueType: r.issueType,
				attachmentUuids: a,
				metadata: r.metadata
			}, this.createKey);
			return this.createKey = null, this.feedbackVersion += 1, this.setState({
				feedback: this.state.feedback.map((e) => e.uuid === i ? c : e),
				pendingUuid: null,
				selectedAnchor: null,
				mode: "idle",
				draft: ht(),
				openFeedbackUuid: c.uuid,
				replayFailed: o && !s,
				sent: !0
			}), r.attachments.forEach((e) => URL.revokeObjectURL(e.downloadUrl)), c;
		} catch (e) {
			return this.feedbackVersion += 1, this.setState({
				feedback: this.state.feedback.filter((e) => e.uuid !== i),
				pendingUuid: null,
				retryable: x(e),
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
		this.state.feedback.find((t) => t.uuid === e.uuid)?.recordVersion !== e.recordVersion && (this.feedbackVersion += 1), this.setState({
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
}, _t = 80, vt = 160;
function Y(e) {
	let t = N(e), n = t.y - window.scrollY;
	(n < _t || n > window.innerHeight - vt) && window.scrollTo({
		top: Math.max(0, t.y - window.innerHeight / 3),
		behavior: "smooth"
	});
}
//#endregion
//#region src/features/sidebar/account-footer.ts
function yt(e, t, n) {
	let r = e.links;
	if (!r) return;
	let i = !!e.account, a = new URL(r.login);
	return a.searchParams.set("return", n.href), {
		member: i,
		dashboardUrl: r.dashboard,
		loginUrl: i ? null : a.toString(),
		canRegister: !i && !!e.capabilities.reviewer_registration && typeof t.requestAccountUrl == "function",
		onLogout() {
			(t.endSession?.() ?? Promise.resolve()).catch(() => void 0).finally(() => n.reload());
		},
		onRegister() {
			t.requestAccountUrl?.(n.href).then((e) => n.assign(e)).catch((e) => console.warn("[vifee] Could not start account creation.", e));
		}
	};
}
//#endregion
//#region src/ui/launcher.tsx
function bt({ label: e, caption: t, count: n = 0, onClick: i, icon: a, iconSize: o = 20, class: c = "", hidden: l = !1, recording: u = !1, buttonRef: d }) {
	return /* @__PURE__ */ r("button", {
		ref: d,
		hidden: l,
		class: `vifee-launcher ${c}${u ? " is-recording" : ""}`.trim(),
		type: "button",
		"aria-label": e,
		title: t ? void 0 : e,
		onClick: i,
		children: [
			a && /* @__PURE__ */ r(s, {
				name: a,
				size: o,
				class: "vifee-launcher__icon"
			}),
			n > 0 && /* @__PURE__ */ r("span", {
				class: "vifee-launcher__count",
				children: n > 99 ? "99+" : n
			}),
			t && /* @__PURE__ */ r("span", {
				class: "vifee-launcher__caption",
				"aria-hidden": "true",
				children: t
			})
		]
	});
}
//#endregion
//#region src/app.tsx
var xt = "vifee:pins-hidden", St = _e(() => import("./comment-popover-BQoXGS3H.js").then((e) => ({ default: e.CommentPopover }))), Ct = _e(() => import("./sidebar-D6TA53T6.js").then((e) => ({ default: e.Sidebar })));
function wt({ bootstrap: e, gateway: t }) {
	let n = l(() => new gt(t), [t]), [a, o] = c(n.snapshot()), [s, d] = c(!1), [m, h] = c(!1), [_, v] = c(null), [y, b] = c(() => Be(xt) !== "1"), [x, S] = c(!1), [w] = c(() => {
		let t = C("sessionRecorder"), n = document.getElementById("vifee-widget-root");
		try {
			return t && n ? t({
				bootstrap: e,
				privacy: E(),
				widgetRoot: n
			}) : null;
		} catch {
			return null;
		}
	});
	u(() => () => w?.stop(), [w]);
	let T = e.rights?.pageKey ?? null, D = T !== null && a.page !== null && a.page.pageKey !== T, O = () => {
		d(!1), D ? S(!0) : n.beginPick();
	}, A = f(O);
	A.current = O, u(() => n.subscribe(() => o(n.snapshot())), [n]), u(() => {
		n.loadPage(Me(window.location.href));
		let e = Ie((e) => void n.loadPage(e));
		return () => {
			e(), n.destroy();
		};
	}, [n]), u(() => {
		s && n.loadOtherPages();
	}, [n, s]), u(() => {
		let e = Be("vifee:pending-feedback");
		if (e && a.feedback.some((t) => t.uuid === e)) {
			He("vifee:pending-feedback");
			let t = a.feedback.find((t) => t.uuid === e)?.anchor;
			t && Y(t), n.openFeedback(e);
		}
	}, [a.feedback, n]), u(() => {
		let e = new URLSearchParams(window.location.search), t = e.get("vifee_feedback");
		if (t && a.feedback.some((e) => e.uuid === t)) {
			e.delete("vifee_feedback"), e.delete("_wpnonce");
			let r = e.toString(), i = new URL(window.location.href);
			i.search = r ? `?${r}` : "", window.history.replaceState(window.history.state, "", i.toString());
			let o = a.feedback.find((e) => e.uuid === t)?.anchor;
			o && Y(o), n.openFeedback(t);
		}
	}, [a.feedback, n]), u(() => {
		let e = (e) => {
			if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey || e.key.toLowerCase() !== "v") return;
			let t = e.target;
			t && (t.isContentEditable || [
				"INPUT",
				"TEXTAREA",
				"SELECT"
			].includes(t.tagName)) || n.snapshot().mode === "idle" && (e.preventDefault(), A.current());
		};
		return document.addEventListener("keydown", e), () => document.removeEventListener("keydown", e);
	}, [n]);
	let ee = () => {
		b((e) => {
			let t = !e;
			return Ve(xt, t ? "0" : "1"), t || n.closeFeedback(), t;
		});
	}, j = a.feedback.find((e) => e.uuid === a.openFeedbackUuid) ?? null, M = a.mode !== "idle" || j !== null, N = a.mode === "picking", P = () => {
		h(!0), d(!0);
	};
	return /* @__PURE__ */ r(i, { children: [
		y && a.feedback.length > 0 && !N && /* @__PURE__ */ r("button", {
			type: "button",
			class: "vifee-skip-pins",
			onClick: (e) => {
				let t = e.currentTarget.getRootNode();
				[
					".vifee-launcher--sidebar:not([hidden])",
					".vifee-popover",
					".vifee-comment-form .vifee-composer"
				].map((e) => t.querySelector(e)).find(Boolean)?.focus();
			},
			children: p(g("Skip comment pins (%d)", "vifee-visual-feedback"), a.feedback.length)
		}),
		/* @__PURE__ */ r(mt, {
			feedback: y ? a.feedback : [],
			openUuid: a.openFeedbackUuid,
			draft: a.mode === "composing" ? a.selectedAnchor : null,
			draftPriority: a.draft.priority,
			inert: N,
			onOpen: (e) => n.openFeedback(e),
			onShowAll: P
		}),
		a.mode === "picking" && /* @__PURE__ */ r(st, {
			onSelect: (e) => {
				n.setDraft({ metadata: nt() }), n.selectAnchor(e);
			},
			onCancel: () => n.cancelPick()
		}),
		a.mode === "composing" && /* @__PURE__ */ r(We, {
			draft: a.draft,
			anchor: a.selectedAnchor ?? void 0,
			pending: !!a.pendingUuid,
			error: a.error,
			retryable: a.retryable,
			onChange: (e) => n.setDraft(e),
			onSubmit: () => void n.createFeedback(w ? () => w.snapshot() : void 0),
			onCancel: () => n.cancelPick(),
			gateway: t,
			screenshotEnabled: !!e.capabilities.viewport_screenshot,
			regionScreenshotEnabled: !!e.capabilities.region_screenshot,
			imageUploadEnabled: !!e.capabilities.image_upload,
			attachmentLimit: e.limits.attachmentsPerMessage,
			autoScreenshot: e.privacy?.autoScreenshot === !0,
			replaySeconds: w?.seconds
		}),
		j && /* @__PURE__ */ r(R, {
			fallback: null,
			children: /* @__PURE__ */ r(St, {
				feedback: j,
				gateway: t,
				onUpdated: (e) => n.replaceFeedback(e),
				onClose: () => n.closeFeedback(),
				onOpenDetails: () => {
					v(j.uuid), P(), n.closeFeedback();
				}
			})
		}),
		m && /* @__PURE__ */ r(R, {
			fallback: /* @__PURE__ */ r("div", {
				class: "vifee-sidebar-loading",
				children: g("Loading comments…", "vifee-visual-feedback")
			}),
			children: /* @__PURE__ */ r(Ct, {
				open: s,
				currentPageKey: a.page?.pageKey ?? "",
				currentFeedback: a.feedback,
				allFeedback: a.allFeedback.length > 0 ? a.allFeedback : a.feedback,
				loadingOther: a.loadingOther,
				gateway: t,
				actorName: e.actor.displayName,
				account: yt(e, t, window.location),
				initialExpandedUuid: _,
				onAdd: O,
				onLocate: (e) => {
					v(null);
					let t = a.feedback.find((t) => t.uuid === e)?.anchor;
					t && Y(t), n.openFeedback(e), d(!1);
				},
				onNavigate: (t, n) => {
					let r = je(t, !e.links);
					r && (Ve("vifee:pending-feedback", n), window.location.assign(r));
				},
				onClose: () => d(!1),
				onUpdated: (e) => n.replaceFeedback(e),
				onRemoved: (e) => n.removeFeedback(e)
			})
		}),
		/* @__PURE__ */ r(k, {
			hidden: M,
			class: "vifee-pin-toggle",
			label: g(y ? "Hide comment pins" : "Show comment pins", "vifee-visual-feedback"),
			icon: y ? "eye-off" : "eye",
			"aria-pressed": !y,
			onClick: ee
		}),
		/* @__PURE__ */ r(bt, {
			hidden: M,
			class: "vifee-launcher--sidebar",
			label: p(g("Open feedback list (%d) — %s", "vifee-visual-feedback"), a.feedback.length, e.actor.displayName),
			caption: p(g("Comments on this page: %d", "vifee-visual-feedback"), a.feedback.length),
			icon: "message-circle",
			count: a.feedback.length,
			onClick: () => {
				s ? d(!1) : P();
			}
		}),
		/* @__PURE__ */ r(bt, {
			hidden: M,
			class: "vifee-launcher--add",
			label: w ? p(g("Add a new pin (Alt+Shift+V). The last %d seconds of the page are being recorded for your feedback.", "vifee-visual-feedback"), w.seconds) : g("Add a new pin (Alt+Shift+V)", "vifee-visual-feedback"),
			recording: w !== null,
			icon: "plus",
			iconSize: 28,
			onClick: O
		}),
		a.replayFailed && /* @__PURE__ */ r("div", {
			class: "vifee-scope-notice vifee-replay-failed",
			role: "status",
			children: [/* @__PURE__ */ r("p", { children: g("Your comment was sent without the replay.", "vifee-visual-feedback") }), /* @__PURE__ */ r(k, {
				label: g("Close", "vifee-visual-feedback"),
				icon: "x",
				onClick: () => n.clearReplayFailed()
			})]
		}),
		a.sent && !a.replayFailed && !ie() && /* @__PURE__ */ r("div", {
			class: "vifee-scope-notice vifee-sent-notice",
			role: "status",
			children: [/* @__PURE__ */ r("p", { children: g("Sent — the team has your comment.", "vifee-visual-feedback") }), /* @__PURE__ */ r(k, {
				label: g("Close", "vifee-visual-feedback"),
				icon: "x",
				onClick: () => n.clearSent()
			})]
		}),
		x && D && /* @__PURE__ */ r("div", {
			class: "vifee-scope-notice",
			role: "status",
			children: [/* @__PURE__ */ r("p", { children: [
				g("Your review link covers a single page. Comments can be added only there.", "vifee-visual-feedback"),
				" ",
				/* @__PURE__ */ r("a", {
					href: `${window.location.protocol}//${T}`,
					children: g("Go to that page", "vifee-visual-feedback")
				})
			] }), /* @__PURE__ */ r(k, {
				label: g("Close", "vifee-visual-feedback"),
				icon: "x",
				onClick: () => S(!1)
			})]
		})
	] });
}
//#endregion
//#region src/core/bootstrap.ts
async function Tt(e) {
	try {
		return await e.bootstrap();
	} catch (e) {
		if (e instanceof Error && e.name === "GatewayError" && "kind" in e && e.kind === "auth") return null;
		throw e;
	}
}
//#endregion
//#region src/styles/index.scss?inline
var Et = ".vifee-sidebar{z-index:2147483600;border-left:1px solid var(--vifee-line-subtle);width:min(420px,100vw);height:100dvh;color:var(--vifee-ink-900);background:#fff;flex-direction:column;animation:.2s cubic-bezier(.16,1,.3,1) vifee-slide-left;display:flex;position:fixed;top:0;right:0;overflow:hidden;box-shadow:-12px 0 32px #0f101314}.vifee-sidebar[hidden]{display:none}@keyframes vifee-slide-left{0%{transform:translate(100%)}to{transform:translate(0)}}.vifee-sidebar__header{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;justify-content:space-between;align-items:center;min-height:56px;padding:12px 20px;display:flex}.vifee-sidebar__brand{color:var(--vifee-ink-900);align-items:center;gap:8px;font-size:16px;font-weight:700;display:flex}.vifee-sidebar__brand-dot{background:var(--vifee-brand);border-radius:50%;width:8px;height:8px}.vifee-sidebar__count{border-radius:var(--vifee-radius-round);background:var(--vifee-surface-100);min-width:20px;height:20px;color:var(--vifee-ink-600);justify-content:center;align-items:center;margin-left:8px;padding:0 8px;font-size:12px;font-weight:600;display:inline-flex}.vifee-sidebar__scope{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;grid-template-columns:1fr 1fr;gap:4px;padding:8px 16px;display:grid}.vifee-sidebar__scope button{border-radius:var(--vifee-radius-sm);min-height:32px;color:var(--vifee-ink-600);cursor:pointer;font:inherit;background:0 0;border:0;justify-content:center;align-items:center;padding:4px 12px;font-size:12px;font-weight:500;transition:all .12s;display:flex}.vifee-sidebar__scope button:hover{color:var(--vifee-ink-900);background:var(--vifee-surface-100)}.vifee-sidebar__scope button[aria-pressed=true]{background:var(--vifee-surface-100);color:var(--vifee-ink-900);font-weight:600}.vifee-sidebar__filter-bar{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;justify-content:flex-end;gap:6px;padding:8px 16px;display:flex}.vifee-sidebar__filter-toggle{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-sm);min-height:32px;color:var(--vifee-ink-700);font:inherit;cursor:pointer;background:#fff;align-items:center;gap:6px;padding:4px 10px;font-size:12px;font-weight:600;display:inline-flex}.vifee-sidebar__filter-toggle:hover,.vifee-sidebar__filter-toggle[aria-expanded=true]{border-color:var(--vifee-line-strong);background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-sidebar__filter-toggle:focus-visible,.vifee-sidebar__add:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-sidebar__filter-count{border-radius:var(--vifee-radius-round);background:var(--vifee-brand);min-width:20px;height:20px;color:var(--vifee-on-brand);place-items:center;padding:0 5px;font-size:11px;display:grid}.vifee-sidebar__filters{border-bottom:1px solid var(--vifee-line-subtle);background:#fff;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:8px 16px 12px;display:grid}.vifee-sidebar__filters label{color:var(--vifee-ink-600);text-transform:uppercase;letter-spacing:.04em;gap:3px;font-size:12px;font-weight:600;display:grid}.vifee-sidebar__filters select{border:1px solid var(--vifee-line-field);border-radius:var(--vifee-radius-sm);width:100%;min-height:28px;color:var(--vifee-ink-800);font:inherit;cursor:pointer;background:#fff;padding:2px 20px 2px 8px;font-size:12px;font-weight:500;transition:all .12s}.vifee-sidebar__filters select:focus{outline:2px solid var(--vifee-color-focus);outline-offset:1px;background:#fff}.vifee-sidebar__clear-filters{border-radius:var(--vifee-radius-xs);min-height:32px;color:var(--vifee-brand-ink);font:inherit;cursor:pointer;background:0 0;border:0;padding:4px 8px;font-size:12px;font-weight:600}.vifee-sidebar__clear-filters:hover{background:var(--vifee-brand-light)}.vifee-sidebar__clear-filters:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-sidebar__content{background:#f5f5f5;flex-direction:column;flex:auto;gap:8px;min-height:0;padding:12px 10px;display:flex;overflow-y:auto}.vifee-feedback-card{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-md);box-shadow:none;background:#fff;transition:all .14s;position:relative}.vifee-feedback-card:hover{border-color:var(--vifee-line-medium)}.vifee-feedback-card.is-expanded{border-color:var(--vifee-ink-900);background:var(--vifee-surface-50);box-shadow:0 0 0 1px var(--vifee-ink-900), var(--vifee-shadow-sm)}.vifee-feedback-card__summary{cursor:pointer;grid-template-columns:minmax(0,1fr);align-items:center;gap:8px;padding:12px 14px;display:grid}.vifee-feedback-card__heading{grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;display:grid}.vifee-feedback-card__identity{min-width:0;color:var(--vifee-ink-500);align-items:center;gap:4px;display:flex;overflow:hidden}.vifee-feedback-card__identity strong{color:var(--vifee-ink-600);text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:550;overflow:hidden}.vifee-feedback-card__identity small,.vifee-feedback-card__url{color:var(--vifee-ink-600);font-size:12px}.vifee-feedback-card__actions,.vifee-feedback-card__tags{align-items:center;gap:4px;display:flex}.vifee-feedback-card__actions .vifee-icon-button{width:28px;height:28px}.vifee-feedback-card__content,.vifee-feedback-card__edit,.vifee-feedback-card__url,.vifee-feedback-card__footer,.vifee-feedback-card__tags,.vifee-feedback-card .vifee-attachment-gallery,.vifee-feedback-card .vifee-form-error{grid-column:1/-1}.vifee-feedback-card__content{margin:2px 0 4px;padding:6px 0}.vifee-feedback-card__content p{overflow-wrap:anywhere;margin:0;font-size:14px;line-height:1.5}.vifee-feedback-card__url{text-overflow:ellipsis;white-space:nowrap;border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);padding:2px 8px;overflow:hidden}.vifee-feedback-card__edit textarea{resize:vertical;border:1px solid var(--vifee-line-field);border-radius:var(--vifee-radius-sm);width:100%;min-height:72px;font:inherit;padding:8px 12px;font-size:14px}.vifee-feedback-card__edit textarea:focus{outline:2px solid var(--vifee-color-focus);outline-offset:1px}.vifee-feedback-card__edit>div{justify-content:flex-end;gap:4px;margin-top:4px;display:flex}.vifee-feedback-card__edit>.vifee-feedback-card__edit-workflow{justify-content:flex-start;gap:8px;margin-top:8px}.vifee-feedback-card__edit-workflow .vifee-workflow-select{flex:auto}.vifee-feedback-card__footer{border-top:1px solid var(--vifee-line-subtle);grid-template-columns:auto 1fr;align-items:center;gap:8px;margin-top:4px;padding-top:8px;display:grid}.vifee-feedback-card__toggle{border-radius:var(--vifee-radius-round);background:var(--vifee-surface-100);color:var(--vifee-ink-600);cursor:pointer;font:inherit;border:0;justify-self:start;align-items:center;gap:4px;padding:3px 8px;font-size:12px;font-weight:500;transition:all .12s;display:inline-flex}.vifee-feedback-card__toggle .vifee-arr{display:block}.vifee-feedback-card__toggle:hover{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}.vifee-feedback-card__toggle .vifee-icon{width:12px;height:12px}.vifee-feedback-card__number{color:var(--vifee-ink-700);font-size:12px;font-weight:700}.vifee-feedback-card__details{border-top:1px solid var(--vifee-line-subtle);border-radius:0 0 var(--vifee-radius-md) var(--vifee-radius-md);background:#fff;padding:0 16px 16px}.vifee-priority-badge{border-radius:var(--vifee-radius-round);letter-spacing:.02em;align-self:start;padding:1px 6px;font-size:12px;font-weight:550}.vifee-priority-badge.is-urgent{background:var(--vifee-priority-urgent-bg);color:var(--vifee-priority-urgent-text)}.vifee-priority-badge.is-high{background:var(--vifee-priority-high-bg);color:var(--vifee-priority-high-text)}.vifee-priority-badge.is-normal{background:var(--vifee-priority-normal-bg);color:var(--vifee-priority-normal-text)}.vifee-priority-badge.is-low{background:var(--vifee-priority-low-bg);color:var(--vifee-priority-low-text)}.vifee-issue-type-badge{border-radius:var(--vifee-radius-round);letter-spacing:.02em;color:var(--vifee-issue-type-ink,var(--vifee-ink-600));background:color-mix(in srgb, var(--vifee-issue-type-color,var(--vifee-ink-600)) 10%, #fff);align-self:start;padding:1px 6px;font-size:12px;font-weight:550}.vifee-sidebar__page-group{flex-direction:column;gap:4px;display:flex}.vifee-sidebar__page-group h3{color:var(--vifee-ink-600);text-overflow:ellipsis;white-space:nowrap;margin:12px 4px 8px;font-size:12px;font-weight:600;overflow:hidden}.vifee-sidebar__empty{color:var(--vifee-ink-600);text-align:center;padding:36px 16px;font-size:12px}.vifee-sidebar__empty p{margin:0}.vifee-sidebar__footer{border-top:1px solid var(--vifee-line-subtle);background:#fff;justify-content:space-between;align-items:center;gap:8px;padding:12px 20px;display:flex}.vifee-sidebar__footer--account{flex-wrap:wrap}.vifee-sidebar__user{align-items:center;gap:8px;min-width:0;display:flex}.vifee-avatar--sm{width:24px;height:24px;font-size:11px}.vifee-sidebar__user-name{color:var(--vifee-ink-800);text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:600;overflow:hidden}.vifee-sidebar__account{flex-wrap:wrap;flex-basis:100%;gap:4px 12px;font-size:12px;display:flex}.vifee-sidebar__account a,.vifee-sidebar__account button{color:var(--vifee-ink-800);font:inherit;cursor:pointer;background:0 0;border:0;align-items:center;min-height:24px;padding:0;text-decoration:underline;display:inline-flex}.vifee-sidebar__account a:focus-visible,.vifee-sidebar__account button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-sidebar__add{border-radius:var(--vifee-radius-md);min-height:36px;font:inherit;cursor:pointer;box-shadow:0 2px 8px color-mix(in srgb, var(--vifee-brand) 30%, transparent);border:0;justify-content:center;align-items:center;gap:7px;padding:7px 14px;font-size:12px;font-weight:650;transition:all .14s;display:inline-flex;background:var(--vifee-brand)!important;color:var(--vifee-on-brand)!important}.vifee-sidebar__add-symbol{font-size:22px;font-weight:400;line-height:1}.vifee-sidebar__add:hover{box-shadow:0 4px 12px color-mix(in srgb, var(--vifee-brand) 45%, transparent);transform:scale(1.06)}@media (width<=640px){.vifee-sidebar{width:100vw;height:min(88dvh,740px);padding-bottom:env(safe-area-inset-bottom,0px);border-top:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-lg) var(--vifee-radius-lg) 0 0;border-left:0;top:auto;bottom:0}.vifee-feedback-card__summary{padding-bottom:16px}}.screen-reader-text{clip:rect(0, 0, 0, 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;position:absolute!important}.vifee-avatar{background:var(--vifee-ink-800);color:#fff;letter-spacing:.02em;border-radius:50%;flex:none;place-items:center;width:28px;height:28px;font-size:12px;font-weight:700;display:grid}.vifee-action-menu{position:relative}.vifee-action-menu__panel{z-index:20;border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-md);width:160px;box-shadow:var(--vifee-shadow-floating);background:#fff;padding:4px;animation:.12s cubic-bezier(.16,1,.3,1) vifee-menu-in;display:grid;position:absolute;top:calc(100% + 4px);right:0}@keyframes vifee-menu-in{0%{opacity:0;transform:scale(.96)translateY(-4px)}to{opacity:1;transform:scale(1)translateY(0)}}.vifee-action-menu__panel button{border-radius:var(--vifee-radius-xs);min-height:32px;color:var(--vifee-ink-700);cursor:pointer;font:inherit;text-align:left;background:0 0;border:0;align-items:center;gap:8px;padding:4px 8px;font-size:12px;font-weight:500;transition:all .1s;display:flex}.vifee-action-menu__panel button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-950)}.vifee-action-menu__panel button.is-danger{color:#dc2626}.vifee-action-menu__panel button.is-danger:hover{background:#fef2f2}.vifee-workflow-select select{border:1px solid var(--vifee-line-field);border-radius:var(--vifee-radius-round);width:100%;min-height:28px;color:var(--vifee-ink-800);font:inherit;cursor:pointer;background:#fff;padding:2px 20px 2px 8px;font-size:12px;font-weight:600;transition:border-color .12s}.vifee-workflow-select select:focus{outline:2px solid var(--vifee-color-focus);outline-offset:1px}.vifee-workflow-select select:disabled{opacity:.65;cursor:default}.vifee-reply-composer{margin-top:8px;display:grid}.vifee-reply-composer .vifee-composer{min-height:60px}.vifee-popover{z-index:2147483599;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 24px - env(safe-area-inset-bottom,0px));border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-lg);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-900);background:#fff;padding:16px;animation:.16s cubic-bezier(.16,1,.3,1) vifee-pop-in;position:fixed;left:12px;overflow-y:auto}@media (width>=641px){.vifee-popover{top:var(--vifee-anchor-top);bottom:auto;right:auto;left:var(--vifee-anchor-left);width:352px;max-height:calc(100vh - 32px)}}.vifee-popover__header{border-bottom:1px solid var(--vifee-line-subtle);justify-content:space-between;align-items:center;padding-bottom:8px;display:flex}.vifee-popover__badge{color:var(--vifee-ink-950);align-items:center;gap:4px;font-size:12px;font-weight:750;display:inline-flex}.vifee-popover__header-actions{align-items:center;gap:6px;display:flex}.vifee-popover__badge strong{white-space:nowrap}.vifee-popover__details:hover{background:var(--vifee-brand-light);color:var(--vifee-brand-ink)}.vifee-popover__content{color:var(--vifee-ink-900);border-radius:var(--vifee-radius-md);border:1px solid var(--vifee-line-subtle);background:#f8f9fb;margin:16px 0;padding:12px;font-size:14px;font-weight:500;line-height:1.5}.vifee-popover .vifee-technical-info{border-bottom:1px solid var(--vifee-line-subtle);padding-bottom:8px}.vifee-popover__footer{border-top:1px solid var(--vifee-line-subtle);grid-template-columns:1fr auto;align-items:center;gap:8px;margin-top:12px;padding-top:8px;display:grid}.vifee-popover__footer>span{color:var(--vifee-ink-600);text-align:left;font-size:12px;font-weight:550}.vifee-thread{gap:12px;max-height:none;margin:8px 0 0;padding:0;display:grid;overflow:visible}.vifee-thread__replies{gap:16px;margin:0;padding:0;list-style:none;display:grid}.vifee-chat-row{align-items:flex-start;gap:8px;display:flex}.vifee-chat-bubble{background:var(--vifee-surface-50);border:1px solid var(--vifee-line-subtle);border-radius:16px;flex:auto;min-width:0;padding:10px 14px}.vifee-chat-bubble .vifee-md{color:var(--vifee-ink-900);font-weight:400}.vifee-chat-meta{color:var(--vifee-ink-600);gap:6px;padding-left:36px;font-size:12px;display:flex}.vifee-technical-info summary{cursor:pointer;color:var(--vifee-ink-600);-webkit-user-select:none;user-select:none;font-size:12px;font-weight:600;transition:color .12s}.vifee-technical-info summary:hover{color:var(--vifee-ink-900)}.vifee-technical-info dl{background:var(--vifee-surface-50);border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-xs);gap:3px;margin:8px 0 0;padding:8px;font-size:12px;display:grid}.vifee-technical-info dl div{grid-template-columns:72px minmax(0,1fr);gap:8px;display:grid}.vifee-technical-info dt{color:var(--vifee-ink-600);font-weight:550}.vifee-technical-info dd{min-width:0;color:var(--vifee-ink-800);overflow-wrap:anywhere;margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-state{border-radius:var(--vifee-radius-round);background:var(--vifee-status-open-bg);color:var(--vifee-status-open-text);align-items:center;gap:4px;padding:2px 8px;font-size:12px;font-weight:600;display:inline-flex}.vifee-state.is-in_progress{background:var(--vifee-status-progress-bg);color:var(--vifee-status-progress-text)}.vifee-state.is-verification{background:var(--vifee-status-verification-bg);color:var(--vifee-status-verification-text)}.vifee-state.is-resolved{background:var(--vifee-status-resolved-bg);color:var(--vifee-status-resolved-text)}.vifee-status-control{align-items:center;gap:6px;display:inline-flex}.vifee-status-dot{background:var(--vifee-ink-600);border-radius:50%;flex:none;width:8px;height:8px}.vifee-status-dot.is-open{background:var(--vifee-status-open-dot)}.vifee-status-dot.is-in_progress{background:var(--vifee-status-progress-dot)}.vifee-status-dot.is-verification{background:var(--vifee-status-verification-dot)}.vifee-status-dot.is-resolved{background:var(--vifee-status-resolved-dot)}.vifee-status-dot.is-archived{background:var(--vifee-status-archived-dot)}.vifee-saved{color:var(--vifee-status-resolved-text);font-size:12px;font-weight:600}.vifee-form-error p{margin:0}.vifee-form-error .vifee-button{margin-top:8px}.vifee-chat-meta .vifee-action-menu{margin-inline-start:auto}.vifee-chat-meta__edited{color:var(--vifee-ink-600)}.vifee-mention{border-radius:var(--vifee-radius-md);background:var(--vifee-brand-subtle);color:var(--vifee-brand-ink);padding:0 2px;font-weight:600}.vifee-mention-list{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-md);background:var(--vifee-color-surface);max-height:220px;margin:4px 0 0;padding:4px;list-style:none;overflow-y:auto}.vifee-mention-list li{border-radius:var(--vifee-radius-md);cursor:pointer;align-items:center;min-height:36px;padding:0 8px;display:flex}.vifee-mention-list li.is-active{background:var(--vifee-brand-subtle);color:var(--vifee-brand-ink)}@media (pointer:coarse){.vifee-mention-list li{min-height:44px}}.vifee-annotation-editor{z-index:2147483646;-webkit-user-select:none;user-select:none;background:#0f101399;position:fixed;inset:0;overflow:hidden}.vifee-annotation-editor__stage{touch-action:none;position:absolute;inset:0}.vifee-annotation-editor__surface{cursor:crosshair;touch-action:none;margin:auto;position:absolute;inset:0}.vifee-annotation-editor__stage img,.vifee-annotation-editor__canvas{object-fit:contain;pointer-events:none;width:100%;height:100%;margin:auto;position:absolute;inset:0}.vifee-annotation-editor__text{border:1px solid var(--vifee-brand-ink);border-radius:var(--vifee-radius-xs);min-width:140px;font:inherit;box-shadow:var(--vifee-shadow-popover);background:#fffffff5;padding:4px 8px;font-weight:550;position:absolute}.vifee-annotation-editor__toolbar{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-round);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);max-width:calc(100vw - 16px);box-shadow:var(--vifee-shadow-floating);background:#fffffff7;flex-wrap:wrap;align-items:center;gap:4px;padding:5px 8px;display:flex;position:absolute;top:16px;left:50%;transform:translate(-50%)}.vifee-annotation-editor__group{align-items:center;gap:4px;display:flex}.vifee-annotation-editor__group+.vifee-annotation-editor__group{border-left:1px solid var(--vifee-line-medium);margin-left:6px;padding-left:8px}.vifee-annotation-editor__tool,.vifee-annotation-editor__cell{justify-content:center;align-items:center;width:28px;height:28px;padding:0;display:flex}.vifee-annotation-editor__tool{border-radius:var(--vifee-radius-sm);color:var(--vifee-ink-700);cursor:pointer;font:inherit;background:0 0;border:0;transition:background .12s,color .12s}.vifee-annotation-editor__tool svg{display:block}@media (hover:hover){.vifee-annotation-editor__tool:not([aria-pressed=true]):hover:not(:disabled){background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-annotation-editor__swatch:hover{transform:scale(1.08)}}.vifee-annotation-editor__tool[aria-pressed=true]{background:var(--vifee-brand);color:var(--vifee-on-brand)}.vifee-annotation-editor__tool:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-annotation-editor__tool:disabled{cursor:not-allowed;opacity:.45}.vifee-annotation-editor__swatch{cursor:pointer;background:currentColor;border:0;border-radius:50%;width:15px;height:15px;padding:0;transition:transform .12s;box-shadow:inset 0 0 0 1px #0000001f}.vifee-annotation-editor__swatch[aria-pressed=true]{outline:2px solid var(--vifee-brand-ink);outline-offset:1px}.vifee-annotation-editor__swatch:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:3px}.vifee-annotation-editor__swatch:focus-visible[aria-pressed=true]{outline-color:var(--vifee-color-focus)}.vifee-annotation-editor__hint{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-round);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);max-width:calc(100vw - 32px);color:var(--vifee-ink-700);text-align:center;box-shadow:var(--vifee-shadow-floating);pointer-events:none;background:#ffffffeb;padding:8px 16px;font-size:12px;font-weight:550;position:absolute;bottom:20px;left:50%;transform:translate(-50%)}.vifee-annotation-editor__hint--error{color:#dc2626;background:#fef2f2;border-color:#fecaca}.vifee-annotation-editor__actions{gap:8px;display:flex;position:absolute;bottom:64px;right:16px}@media (width<=640px){.vifee-annotation-editor__toolbar{border-radius:var(--vifee-radius-lg);justify-content:center;gap:4px 16px;max-width:none;padding:6px;top:8px;left:8px;right:8px;transform:none}.vifee-annotation-editor__group+.vifee-annotation-editor__group{border-left:0;margin-left:0;padding-left:0}.vifee-annotation-editor__tool,.vifee-annotation-editor__cell{width:40px;height:40px}.vifee-annotation-editor__swatch{width:22px;height:22px}.vifee-annotation-editor__hint{right:12px;bottom:calc(72px + env(safe-area-inset-bottom,0px));border-radius:var(--vifee-radius-lg);max-width:none;font-size:13px;left:12px;transform:none}.vifee-annotation-editor__actions{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:12px}.vifee-annotation-editor__actions .vifee-button{flex:1;justify-content:center;min-height:44px}}:host{--vifee-brand:#f80;--vifee-brand-hover:#ff971f;--vifee-brand-active:#ffa53e;--vifee-brand-light:#fff3e6;--vifee-brand-subtle:var(--vifee-brand-light);--vifee-brand-border:#ffd9b3;--vifee-brand-glow:#ff88002e;--vifee-brand-ink:#a65800;--vifee-on-brand:#202020;--vifee-ink-950:#0a0a0a;--vifee-ink-900:#202020;--vifee-ink-800:#303238;--vifee-ink-700:#404040;--vifee-ink-600:#686b70;--vifee-ink-400:#a3a3a3;--vifee-ink-300:#d4d4d4;--vifee-surface-0:#fff;--vifee-surface-translucent:#fffffff0;--vifee-surface-50:#f8f9fb;--vifee-surface-100:#f5f5f5;--vifee-surface-200:#ebebeb;--vifee-line-hairline:#0000000d;--vifee-line-subtle:#f0f0f0;--vifee-line-medium:#e5e5e5;--vifee-line-strong:#d4d4d4;--vifee-line-field:#858585;--vifee-color-ink:var(--vifee-ink-900);--vifee-color-surface:var(--vifee-surface-0);--vifee-color-accent:var(--vifee-brand);--vifee-color-focus:#3b82f6;--vifee-status-open-bg:#f0f6ff;--vifee-status-open-text:#2563eb;--vifee-status-open-border:#dbeafe;--vifee-status-open-dot:#3b82f6;--vifee-status-progress-bg:#fff5e6;--vifee-status-progress-text:#b45309;--vifee-status-progress-border:#fce3b6;--vifee-status-progress-dot:#ff9d00;--vifee-status-verification-bg:#f8f6ff;--vifee-status-verification-text:#7c3aed;--vifee-status-verification-border:#ede9fe;--vifee-status-verification-dot:#8b5cf6;--vifee-status-resolved-bg:#e6f7ec;--vifee-status-resolved-text:#047857;--vifee-status-resolved-border:#cdeed9;--vifee-status-resolved-dot:#00a63e;--vifee-status-archived-bg:#f5f5f5;--vifee-status-archived-text:#525252;--vifee-status-archived-border:#e5e5e5;--vifee-status-archived-dot:#a3a3a3;--vifee-priority-urgent-bg:#fef2f2;--vifee-priority-urgent-text:#b91c1c;--vifee-priority-urgent-dot:#ef4444;--vifee-priority-high-bg:#fff7ed;--vifee-priority-high-text:#c2410c;--vifee-priority-high-dot:#f97316;--vifee-priority-normal-bg:#f0f9ff;--vifee-priority-normal-text:#0369a1;--vifee-priority-normal-dot:#0ea5e9;--vifee-priority-low-bg:#f5f5f5;--vifee-priority-low-text:#525252;--vifee-priority-low-dot:#a3a3a3;--vifee-shadow-sm:0 1px 2px #0000000a;--vifee-shadow-md:0 2px 8px -1px #0000000d, 0 8px 16px -3px #0000000a;--vifee-shadow-floating:0 8px 24px -4px #0f101314, 0 16px 40px -8px #0f10131f, 0 0 0 1px #0000000a;--vifee-shadow-popover:0 12px 32px -8px #0f10131f, 0 20px 48px -12px #0f101324, 0 0 0 1px #0000000d;--vifee-shadow-launcher:0 4px 16px -2px color-mix(in srgb, var(--vifee-brand) 32%, transparent), 0 8px 24px -4px #0f101326, 0 0 0 1px #0000000f;--vifee-radius-xs:4px;--vifee-radius-sm:8px;--vifee-radius-md:8px;--vifee-radius-lg:12px;--vifee-radius-xl:16px;--vifee-radius-round:9999px;all:initial;display:contents}:host>div{all:initial;color:var(--vifee-color-ink);letter-spacing:-.01em;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-tap-highlight-color:transparent;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,SF Pro Text,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5;display:block}*,:before,:after{box-sizing:border-box}.vifee-launcher{all:unset;z-index:2147483599;cursor:pointer;border-radius:var(--vifee-radius-round);box-shadow:var(--vifee-shadow-launcher);-webkit-user-select:none;user-select:none;background:0 0;place-items:center;transition:transform .18s cubic-bezier(.16,1,.3,1),box-shadow .18s,background .14s;display:grid;position:fixed;right:24px}.vifee-launcher[hidden],.vifee-pin-toggle[hidden]{display:none}.vifee-launcher:hover{transform:translateY(-2px)scale(1.05)}.vifee-launcher:active{transform:translateY(0)scale(.96)}.vifee-launcher:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:3px}.vifee-launcher__icon{transition:transform .16s;display:block}.vifee-launcher:hover .vifee-launcher__icon{transform:scale(1.06)}.vifee-launcher__count{border:2px solid var(--vifee-surface-0);border-radius:var(--vifee-radius-round);background:var(--vifee-brand);min-width:20px;height:20px;color:var(--vifee-on-brand);place-items:center;padding:0 4px;font-size:11px;font-weight:750;line-height:1;animation:.2s cubic-bezier(.16,1,.3,1) vifee-badge-pop;display:grid;position:absolute;top:-3px;right:-3px;box-shadow:0 1px 4px #0000002e}.vifee-launcher__caption{border-radius:var(--vifee-radius-sm);background:var(--vifee-ink-900);color:#fff;white-space:nowrap;opacity:0;pointer-events:none;padding:4px 8px;font-size:12px;font-weight:600;transition:opacity .12s;position:absolute;right:calc(100% + 10px)}.vifee-launcher:hover .vifee-launcher__caption,.vifee-launcher:focus-visible .vifee-launcher__caption{opacity:1}.vifee-launcher--add{color:var(--vifee-on-brand);border:1px solid #fff;bottom:24px;background:var(--vifee-brand)!important;width:48px!important;height:48px!important}.vifee-launcher--add:hover{box-shadow:0 8px 20px -2px color-mix(in srgb, var(--vifee-brand) 45%, transparent), 0 12px 32px -4px #0f101338}.vifee-launcher--add.is-recording:after{content:\"\";background:#dc2626;border:2px solid #fff;border-radius:50%;width:10px;height:10px;position:absolute;top:1px;right:1px}.vifee-replay-option{color:var(--vifee-ink-700);align-items:center;gap:8px;margin-top:8px;font-size:12px;display:flex}.vifee-replay-notice{color:var(--vifee-ink-600);margin:6px 0 0;font-size:12px}.vifee-launcher--sidebar{border:1px solid var(--vifee-line-subtle);color:var(--vifee-brand-ink);bottom:80px;right:24px;background:#fff!important;width:40px!important;height:40px!important}.vifee-pin-toggle{z-index:2147483599;border-radius:var(--vifee-radius-round);border:1px solid var(--vifee-line-subtle);box-shadow:var(--vifee-shadow-launcher);position:fixed;bottom:130px;right:24px;border-radius:var(--vifee-radius-round)!important;background:#fff!important;width:40px!important;height:40px!important}.vifee-pin-toggle svg{width:20px;height:20px}.vifee-pin-toggle[aria-pressed=true]{color:var(--vifee-brand-ink);background:var(--vifee-brand-light)!important}.vifee-scope-notice{z-index:2147483599;border-radius:var(--vifee-radius-lg);width:max-content;max-width:min(320px,100vw - 108px);box-shadow:var(--vifee-shadow-popover);background:#fff;align-items:flex-start;gap:4px;padding:10px 6px 10px 14px;font-size:13px;display:flex;position:fixed;bottom:24px;right:84px}.vifee-scope-notice p{margin:0}.vifee-scope-notice a{color:var(--vifee-brand-ink);font-weight:550}@keyframes vifee-badge-pop{0%{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}@media (width<=640px){.vifee-launcher--add{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:48px!important;height:48px!important}.vifee-launcher--sidebar{right:16px;bottom:calc(72px + env(safe-area-inset-bottom,0px));width:40px!important;height:40px!important}.vifee-pin-toggle{right:16px;bottom:calc(124px + env(safe-area-inset-bottom,0px))}.vifee-scope-notice{right:72px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 88px)}}.vifee-pin-layer{z-index:2147483590;pointer-events:none;position:fixed;inset:0}.vifee-pin{all:unset;box-sizing:border-box;pointer-events:auto;cursor:pointer;border:2px solid var(--vifee-pin-border,#fff);border-radius:var(--vifee-radius-round);background:var(--vifee-pin-color,var(--vifee-brand));color:#fff;-webkit-user-select:none;user-select:none;place-items:center;min-width:28px;height:28px;padding:0 6px;font:700 12px/1 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;transition:transform .15s cubic-bezier(.16,1,.3,1);display:grid;position:fixed;transform:translate(-50%,-50%);box-shadow:0 2px 6px #12131640}.vifee-pin.is-priority-urgent{--vifee-pin-color:var(--vifee-priority-urgent-dot)}.vifee-pin.is-priority-high{--vifee-pin-color:var(--vifee-priority-high-dot)}.vifee-pin.is-priority-normal{--vifee-pin-color:var(--vifee-priority-normal-dot)}.vifee-pin.is-priority-low{--vifee-pin-color:var(--vifee-priority-low-dot);color:var(--vifee-ink-900)}.vifee-pin.is-done{border-color:var(--vifee-line-strong);background:var(--vifee-surface-0);color:var(--vifee-ink-600)}.vifee-pin__done{background:var(--vifee-status-resolved-text);color:#fff;border:1.5px solid #fff;border-radius:50%;place-items:center;width:14px;height:14px;display:grid;position:absolute;top:-5px;right:-5px}.vifee-pin:hover,.vifee-pin.is-active{z-index:10;transform:translate(-50%,-50%)scale(1.15)}.vifee-pin:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-pin.is-pending,.vifee-pin.is-draft{opacity:.9;animation:.9s cubic-bezier(.4,0,.6,1) infinite alternate vifee-pulse}.vifee-pin.is-draft{pointer-events:none;box-shadow:0 0 0 2px var(--vifee-ink-900), 0 2px 6px #12131640}.vifee-pin.is-draft:after{content:none}@keyframes vifee-pulse{to{opacity:.6;transform:translate(-50%,-50%)scale(.92)}}.vifee-pin--cluster{background:var(--vifee-ink-900);color:#fff;border-color:#fff}.vifee-pin-cluster__list{z-index:2147483596;pointer-events:auto;border-radius:var(--vifee-radius-lg);width:min(280px,100vw - 32px);max-height:240px;box-shadow:var(--vifee-shadow-popover);background:linear-gradient(#fff 30%,#0000) top/100% 24px no-repeat local,linear-gradient(#0000,#fff 70%) bottom/100% 24px no-repeat local,radial-gradient(farthest-side at 50% 0,#0000002e,#0000) top/100% 8px no-repeat,radial-gradient(farthest-side at 50% 100%,#0000002e,#0000) bottom/100% 8px no-repeat,#fff;gap:2px;margin:0;padding:6px;list-style:none;display:grid;position:fixed;overflow-y:auto}.vifee-pin-cluster__list button{all:unset;box-sizing:border-box;cursor:pointer;border-radius:var(--vifee-radius-sm);width:100%;min-height:36px;color:var(--vifee-ink-900);align-items:center;gap:8px;padding:8px 10px;font-size:13px;display:flex}.vifee-pin-cluster__list button:hover,.vifee-pin-cluster__list button:focus-visible{background:var(--vifee-surface-100)}.vifee-pin-cluster__excerpt{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.vifee-pin-cluster__state{color:var(--vifee-ink-600);white-space:nowrap;flex:none;font-size:12px}.vifee-pin-cluster__more-row{background:#fff;padding-bottom:6px;position:sticky;bottom:-6px}.vifee-pin-cluster__list .vifee-pin-cluster__more{color:var(--vifee-brand-ink);justify-content:center;font-weight:600}.vifee-skip-pins{all:unset;z-index:2147483600;border-radius:var(--vifee-radius-md);background:var(--vifee-ink-900);color:#fff;padding:12px 16px;font:600 14px/1.4 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;position:fixed;top:8px;left:8px;transform:translateY(-200%)}.vifee-skip-pins:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px;transform:none}.vifee-picker{z-index:2147483595;cursor:crosshair;pointer-events:auto;-webkit-backdrop-filter:blur(1px);backdrop-filter:blur(1px);background:#0f101314;position:fixed;inset:0}.vifee-picker__highlight{border:1.5px solid var(--vifee-brand-ink);background:color-mix(in srgb, var(--vifee-brand) 8%, transparent);border-radius:var(--vifee-radius-xs);box-shadow:0 0 0 2px color-mix(in srgb, var(--vifee-brand) 20%, transparent);pointer-events:none;transition:all 60ms ease-out;position:fixed}.vifee-picker__hint{pointer-events:auto;border-radius:var(--vifee-radius-round);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;background:#1b1d22eb;border:1px solid #ffffff1a;align-items:center;gap:12px;padding:8px 16px;font-size:12px;font-weight:550;animation:.16s cubic-bezier(.16,1,.3,1) vifee-slide-down;display:flex;position:fixed;top:20px;left:50%;transform:translate(-50%);box-shadow:0 8px 24px #00000029}@keyframes vifee-slide-down{0%{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%)}}.vifee-picker__hint button{all:unset;border-radius:var(--vifee-radius-round);color:#fff;cursor:pointer;background:#ffffff1f;align-items:center;padding:3px 8px;font-size:12px;font-weight:600;transition:background .12s;display:flex}.vifee-picker__hint button:hover{background:#ffffff38}@media (width<=640px){.vifee-picker__hint{border-radius:var(--vifee-radius-lg);justify-content:space-between;padding:8px 8px 8px 14px;font-size:13px;animation:none;top:12px;left:12px;right:12px;transform:none}}.vifee-picker__hint kbd{background:#ffffff29;border-radius:4px;padding:1px 4px;font-family:inherit;font-size:12px;font-weight:650;display:inline-block}.vifee-comment-form{z-index:2147483599;border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-translucent);-webkit-backdrop-filter:blur(16px)saturate(180%);backdrop-filter:blur(16px)saturate(180%);border:1px solid var(--vifee-line-subtle);width:min(392px,100vw - 32px);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-900);padding:16px 20px;animation:.18s cubic-bezier(.16,1,.3,1) vifee-pop-in;position:fixed;bottom:24px;right:80px}@media (width<=640px){.vifee-comment-form{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 32px - env(safe-area-inset-bottom,0px));overflow-y:auto}}@media (width>=641px){.vifee-comment-form.is-anchored{top:var(--vifee-anchor-top);bottom:auto;right:auto;left:var(--vifee-anchor-left);max-height:calc(100vh - 16px);overflow-y:auto}}@keyframes vifee-pop-in{0%{opacity:0;transform:scale(.96)translateY(8px)}to{opacity:1;transform:scale(1)translateY(0)}}.vifee-comment-form__header{border-bottom:1px solid var(--vifee-line-subtle);justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;display:flex}.vifee-comment-form__title{color:var(--vifee-ink-900);align-items:center;gap:8px;font-size:12px;font-weight:650;display:flex}.vifee-comment-form__title svg{color:var(--vifee-brand-ink);width:16px;height:16px}.vifee-composer-toolbar{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-50);gap:2px;margin-top:12px;padding:3px;display:flex}.vifee-composer-toolbar:empty{box-sizing:border-box;height:34px}.vifee-composer-toolbar__button{border-radius:var(--vifee-radius-xs);width:26px;height:26px;color:var(--vifee-ink-600);cursor:pointer;background:0 0;border:0;place-items:center;padding:0;transition:background .12s,color .12s;display:grid}.vifee-composer-toolbar__button:hover{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}.vifee-composer-toolbar__button:active{background:var(--vifee-brand-subtle);color:var(--vifee-brand-ink)}.vifee-composer-toolbar__button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:1px}.vifee-composer-toolbar__button svg{width:14px;height:14px;display:block}.vifee-composer-toolbar__glyph{font-size:13px;line-height:1}.vifee-composer-toolbar__glyph--bold{font-weight:750}.vifee-composer-toolbar__glyph--italic{font-style:italic}.vifee-composer{border:1px solid var(--vifee-line-field);border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);width:100%;min-height:84px;color:var(--vifee-ink-900);font:inherit;overflow-wrap:anywhere;cursor:text;margin:8px 0;padding:12px;font-size:12px;line-height:1.55;transition:border-color .14s,box-shadow .14s,background .14s;overflow-y:auto}.vifee-composer:focus{background:var(--vifee-surface-0);outline:2px solid var(--vifee-color-focus);outline-offset:1px}.vifee-composer:empty:before{color:var(--vifee-ink-400);content:attr(data-placeholder);pointer-events:none}.vifee-composer :is(p,div){margin:0 0 4px}.vifee-composer :is(p,div):last-child{margin-bottom:0}.vifee-composer ul,.vifee-composer ol{margin:4px 0;padding-left:18px}.vifee-composer li{margin:2px 0}.vifee-composer code{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-200);padding:1px 4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-composer a{color:var(--vifee-brand-ink);text-underline-offset:2px}.vifee-md{color:var(--vifee-ink-900);overflow-wrap:anywhere;font-size:14px;line-height:1.5}.vifee-md p{margin:0 0 6px}.vifee-md p:last-child{margin-bottom:0}.vifee-md ul,.vifee-md ol{margin:4px 0;padding-left:18px}.vifee-md li{margin:2px 0}.vifee-md code{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-200);padding:1px 4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-md pre{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);margin:6px 0;padding:8px 10px;overflow-x:auto}.vifee-md pre code{background:0 0;padding:0;font-size:11px}.vifee-md a{color:var(--vifee-brand-ink);text-underline-offset:2px;text-decoration:underline}.vifee-comment-form__footer{border-top:1px solid var(--vifee-line-subtle);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;padding-top:12px;display:flex}.vifee-comment-form label{color:var(--vifee-ink-600);white-space:nowrap;align-items:center;gap:8px;font-size:12px;font-weight:550;display:flex}.vifee-comment-form select{border:1px solid var(--vifee-line-field);border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-0);min-height:32px;color:var(--vifee-ink-800);font:inherit;cursor:pointer;padding:3px 20px 3px 8px;font-size:12px;font-weight:550;transition:border-color .14s}.vifee-comment-form select:focus{outline:2px solid var(--vifee-color-focus);outline-offset:1px}.vifee-form-hint{color:var(--vifee-ink-600);justify-content:space-between;align-items:center;gap:8px;margin:8px 0 0;font-size:12px;display:flex}.vifee-form-hint>span{align-items:center;gap:4px;display:flex}.vifee-form-hint .vifee-button{margin-left:auto}.vifee-form-error{border-radius:var(--vifee-radius-sm);color:#dc2626;background:#fef2f2;border:1px solid #fee2e2;margin:8px 0 0;padding:8px 12px;font-size:12px;font-weight:550}.vifee-button,.vifee-icon-button{font:inherit;cursor:pointer;border:0;transition:all .13s}.vifee-button{border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);min-height:36px;color:var(--vifee-ink-800);-webkit-user-select:none;user-select:none;justify-content:center;align-items:center;gap:8px;padding:8px 16px;font-size:12px;font-weight:600;display:inline-flex}.vifee-button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-950)}.vifee-button--primary{background:var(--vifee-brand);color:var(--vifee-on-brand);box-shadow:0 1px 4px color-mix(in srgb, var(--vifee-brand) 28%, transparent);border-color:#0000;font-weight:650}.vifee-button--primary:hover{background:var(--vifee-brand-hover);color:var(--vifee-on-brand);box-shadow:0 3px 8px color-mix(in srgb, var(--vifee-brand) 38%, transparent)}.vifee-button:focus-visible,.vifee-icon-button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-button:disabled,.vifee-icon-button:disabled{cursor:not-allowed;opacity:.45;box-shadow:none}.vifee-icon-button{border-radius:var(--vifee-radius-sm);width:32px;height:32px;color:var(--vifee-ink-600);background:0 0;place-items:center;padding:0;display:grid}.vifee-icon-button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-screenshot-control{gap:8px;margin:8px 0;display:grid}.vifee-screenshot-control__sources{flex-wrap:wrap;gap:4px;display:flex}.vifee-screenshot-control__sources .vifee-button{border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-100);min-height:28px;padding:3px 8px;font-size:12px;font-weight:550}.vifee-screenshot-control__sources .vifee-button:hover{background:var(--vifee-surface-200)}.vifee-capture-button{border:1px solid var(--vifee-line-medium);background:var(--vifee-surface-0);min-width:34px;height:34px;color:var(--vifee-ink-700);font-size:12px;font-weight:550;font:inherit;cursor:pointer;box-shadow:var(--vifee-shadow-sm);border-radius:9px;justify-content:center;align-items:center;gap:6px;padding:0 10px;transition:all .13s;display:inline-flex}.vifee-capture-button:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-capture-button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-capture-button:disabled{cursor:not-allowed;opacity:.45;box-shadow:none}.vifee-capture-button svg{display:block}.vifee-screenshot-control__sources label{display:inline-flex;position:relative}.vifee-screenshot-control__sources input[type=file]{clip:rect(0 0 0 0);width:1px;height:1px;position:absolute;overflow:hidden}.vifee-screenshot-control ul{flex-wrap:wrap;gap:8px;margin:4px 0 0;padding:0;list-style:none;display:flex}.vifee-screenshot-control li{width:68px;height:48px;position:relative}.vifee-screenshot-control li.is-pending{text-align:center;color:var(--vifee-ink-600);border:1px dashed var(--vifee-line-medium);border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);place-items:center;padding:4px;font-size:11px;line-height:1.2;animation:1.4s ease-in-out infinite vifee-pending-pulse;display:grid}@keyframes vifee-pending-pulse{50%{opacity:.55}}@media (prefers-reduced-motion:reduce){.vifee-screenshot-control li.is-pending{animation:none}}.vifee-screenshot-control img{object-fit:cover;border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-xs);width:100%;height:100%;box-shadow:var(--vifee-shadow-sm)}.vifee-screenshot-control li button{cursor:pointer;border:1px solid var(--vifee-line-medium);width:20px;height:20px;color:var(--vifee-ink-700);box-shadow:var(--vifee-shadow-sm);background:#fff;border-radius:50%;place-items:center;padding:0;transition:all .12s;display:grid;position:absolute;top:-4px;right:-4px}.vifee-screenshot-control li button:hover{color:#dc2626;background:#fef2f2;border-color:#fecaca}.vifee-region-selector{z-index:2147483645;cursor:crosshair;touch-action:none;background:#0f1013b3;position:fixed;inset:0;overflow:hidden}.vifee-region-selector>img{pointer-events:none;width:100%;height:100%}.vifee-region-selector__selection{pointer-events:none;background:0 0;border:2px solid #fff;position:fixed;box-shadow:0 0 0 1px #0f101399,0 0 0 9999px #0f101399}.vifee-region-selector__bar{z-index:1;border-radius:var(--vifee-radius-lg);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;white-space:nowrap;box-shadow:var(--vifee-shadow-floating);cursor:default;background:#1b1d22e6;align-items:center;gap:8px;padding:6px 6px 6px 16px;font-size:12px;font-weight:550;display:flex;position:fixed;bottom:20px;left:50%;transform:translate(-50%)}.vifee-region-selector__bar span{margin-right:4px}@media (width<=640px){.vifee-region-selector__bar{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));white-space:normal;flex-wrap:wrap;font-size:13px;left:12px;transform:none}.vifee-region-selector__bar span{flex:1 0 100%;margin:2px 0 4px}.vifee-region-selector__bar .vifee-button{flex:1;justify-content:center}}.vifee-attachment-gallery{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0 0;padding:0;list-style:none;display:grid}.vifee-attachment-gallery img{aspect-ratio:16/10;object-fit:cover;border:1px solid var(--vifee-line-subtle);border-radius:var(--vifee-radius-xs);width:100%;transition:transform .12s;display:block}.vifee-attachment-gallery__thumb{cursor:zoom-in;background:0 0;border:0;width:100%;padding:0;display:block}.vifee-attachment-gallery__thumb:hover img,.vifee-attachment-gallery__thumb:focus-visible img{transform:scale(1.02)}.vifee-attachment-gallery span{color:var(--vifee-ink-600);font-size:12px}.vifee-lightbox{z-index:2147483647;place-items:center;padding:24px;display:grid;position:fixed;inset:0}.vifee-lightbox__backdrop{background:#0f1013b8;position:absolute;inset:0}.vifee-lightbox__frame{z-index:1;max-width:min(90vw,960px);max-height:90vh;display:grid;position:relative}.vifee-lightbox__frame img{border-radius:var(--vifee-radius-md);max-width:100%;max-height:90vh;box-shadow:var(--vifee-shadow-popover);object-fit:contain;display:block}.vifee-lightbox__actions{z-index:2;gap:8px;display:flex;position:absolute;top:-16px;right:-16px}.vifee-lightbox__actions .vifee-icon-button{box-shadow:var(--vifee-shadow-sm);background:#fff!important}.vifee-activation{z-index:2147483640;border-radius:var(--vifee-radius-lg);border:1px solid var(--vifee-line-subtle);width:min(360px,100vw - 32px);box-shadow:var(--vifee-shadow-popover);background:#fff;gap:14px;padding:20px;animation:.18s cubic-bezier(.16,1,.3,1) vifee-pop-in;display:grid;position:fixed;bottom:24px;right:24px}.vifee-activation:focus{outline:none}.vifee-activation h2{color:var(--vifee-ink-950);margin:0;font-size:18px;font-weight:650;line-height:1.2}.vifee-activation .vifee-activation__brand{margin-top:3px}.vifee-activation form{gap:14px;display:grid}.vifee-activation__actions{flex-wrap:wrap;justify-content:flex-end;gap:8px;display:flex}.vifee-activation__actions .vifee-button{min-height:44px;font-size:14px}.vifee-activation__header{align-items:center;gap:12px;display:flex}.vifee-activation__icon{border-radius:var(--vifee-radius-round);background:var(--vifee-brand-light);width:40px;height:40px;color:var(--vifee-brand-ink);flex-shrink:0;place-items:center;display:grid}.vifee-activation p{color:var(--vifee-ink-600);margin:0;font-size:13px}.vifee-activation label{color:var(--vifee-ink-800);gap:4px;font-size:12px;font-weight:600;display:grid}.vifee-activation label span{color:var(--vifee-ink-600);font-weight:400}.vifee-activation input{border:1px solid var(--vifee-line-field);border-radius:var(--vifee-radius-md);min-height:44px;color:var(--vifee-ink-900);font:inherit;background:#fff;padding:8px 12px;font-size:14px;transition:all .12s}@media (width<=640px){.vifee-activation{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px))}.vifee-activation input{font-size:16px}}.vifee-activation input:focus{outline:2px solid var(--vifee-color-focus);outline-offset:1px;background:#fff}@media (prefers-reduced-motion:reduce){.vifee-launcher,.vifee-launcher__count,.vifee-pin,.vifee-comment-form,.vifee-activation,.vifee-popover,.vifee-sidebar,.vifee-action-menu__panel,.vifee-picker__hint,.vifee-picker__highlight{transition:none!important;animation:none!important}}@media (pointer:coarse){.vifee-picker__hint kbd,.vifee-form-hint>span{display:none}}@media (width<=640px),(pointer:coarse){.vifee-icon-button,.vifee-feedback-card__actions .vifee-icon-button,.vifee-capture-button,.vifee-composer-toolbar__button{min-width:44px;min-height:44px}.vifee-action-menu__panel button{min-height:44px}.vifee-composer-toolbar:empty{height:52px}.vifee-launcher--sidebar,.vifee-pin-toggle{width:44px!important;height:44px!important}.vifee-button,.vifee-picker__hint button,.vifee-comment-form select,.vifee-workflow-select select,.vifee-sidebar__filters select,.vifee-sidebar__scope button,.vifee-sidebar__filter-toggle,.vifee-sidebar__clear-filters,.vifee-sidebar__add,.vifee-feedback-card__toggle,.vifee-pin-cluster__list button{min-height:44px}.vifee-sidebar__account a,.vifee-sidebar__account button{justify-content:center;min-width:44px;min-height:44px}.vifee-pin:after{content:\"\";position:absolute;inset:-8px}}";
//#endregion
//#region src/features/review/review-activation.tsx
function Dt({ gateway: e, token: t, valid: n = !0, originBlocked: a = !1, onActivated: o, onClose: l }) {
	let [u, p] = c(""), [m, h] = c(""), [v, y] = c(!1), [b, x] = c(null), [S, C] = c(n ? null : a ? "origin" : "dead"), [w, T] = c(!1), E = f(null), D = f(null), O = f(null);
	d(() => {
		w ? O.current?.focus() : (S ? E.current : D.current)?.focus();
	}, [w, S]);
	async function k(n) {
		if (n.preventDefault(), !(!e.activateReview || !u.trim() || v)) {
			y(!0), x(null);
			try {
				o(await e.activateReview(t, {
					name: u.trim(),
					email: m.trim() || void 0
				}));
			} catch (e) {
				let t = e instanceof _ ? e.code : void 0;
				t === "invalid_review_link" ? C("dead") : t === "origin_not_allowed" ? C("origin") : x(e instanceof Error ? e.message : g("Failed to activate the link.", "vifee-visual-feedback")), y(!1);
			}
		}
	}
	return w ? /* @__PURE__ */ r(bt, {
		class: "vifee-launcher--add",
		label: g("Start commenting", "vifee-visual-feedback"),
		icon: "plus",
		iconSize: 28,
		buttonRef: O,
		onClick: () => T(!1)
	}) : /* @__PURE__ */ r("section", {
		ref: E,
		class: "vifee-activation",
		role: "dialog",
		"aria-labelledby": "vifee-activation-title",
		tabIndex: -1,
		onKeyDown: (e) => {
			e.key === "Escape" && !S && T(!0);
		},
		children: [/* @__PURE__ */ r("div", {
			class: "vifee-activation__header",
			children: [/* @__PURE__ */ r("span", {
				class: "vifee-activation__icon",
				"aria-hidden": "true",
				children: /* @__PURE__ */ r(s, {
					name: "message-circle",
					size: 24
				})
			}), /* @__PURE__ */ r("div", { children: [/* @__PURE__ */ r("h2", {
				id: "vifee-activation-title",
				children: g(S === "dead" ? "This review link no longer works" : S === "origin" ? "Comments are not switched on for this address" : "Leave comments on this page", "vifee-visual-feedback")
			}), /* @__PURE__ */ r("p", {
				class: "vifee-activation__brand",
				children: L() === "Vifee" ? "Vifee Visual Feedback" : L()
			})] })]
		}), S ? /* @__PURE__ */ r(i, { children: [/* @__PURE__ */ r("p", { children: g(S === "dead" ? "It may have expired or been switched off. Ask the person who sent it for a new link." : "The link works, but this site address has not been added to the review yet. Let the person who sent it know so they can add it.", "vifee-visual-feedback") }), /* @__PURE__ */ r("div", {
			class: "vifee-activation__actions",
			children: /* @__PURE__ */ r("button", {
				class: "vifee-button",
				type: "button",
				onClick: l,
				children: g("Close", "vifee-visual-feedback")
			})
		})] }) : /* @__PURE__ */ r("form", {
			onSubmit: (e) => void k(e),
			children: [
				/* @__PURE__ */ r("p", { children: g("Look around first if you like. Your name is needed only when you add a comment.", "vifee-visual-feedback") }),
				/* @__PURE__ */ r("label", { children: [
					g("Your name", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ r("span", { children: g("(others on this review will see it)", "vifee-visual-feedback") }),
					/* @__PURE__ */ r("input", {
						ref: D,
						required: !0,
						maxLength: 80,
						autoComplete: "name",
						value: u,
						onInput: (e) => p(e.currentTarget.value)
					})
				] }),
				/* @__PURE__ */ r("label", { children: [
					g("Email address", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ r("span", { children: g("(optional, for notifications)", "vifee-visual-feedback") }),
					/* @__PURE__ */ r("input", {
						type: "email",
						maxLength: 254,
						autoComplete: "email",
						value: m,
						onInput: (e) => h(e.currentTarget.value)
					})
				] }),
				/* @__PURE__ */ r("div", {
					class: "vifee-activation__actions",
					children: [/* @__PURE__ */ r("button", {
						class: "vifee-button",
						type: "button",
						onClick: () => T(!0),
						children: g("Look around first", "vifee-visual-feedback")
					}), /* @__PURE__ */ r("button", {
						class: "vifee-button vifee-button--primary",
						type: "submit",
						disabled: v || !u.trim(),
						children: g(v ? "Starting…" : "Start commenting", "vifee-visual-feedback")
					})]
				}),
				b && /* @__PURE__ */ r("p", {
					class: "vifee-form-error",
					role: "alert",
					children: b
				})
			]
		})]
	});
}
//#endregion
//#region src/features/review/handoff-prompt.tsx
function Ot({ member: e, onContinue: t, onCancel: n }) {
	let [i, a] = c(!1), [o, l] = c(null), u = f(null);
	d(() => u.current?.focus(), []);
	async function m() {
		a(!0), l(null);
		try {
			await t();
		} catch (e) {
			l(e instanceof Error ? e.message : g("Failed to activate the link.", "vifee-visual-feedback")), a(!1);
		}
	}
	return /* @__PURE__ */ r("section", {
		class: "vifee-activation",
		role: "dialog",
		"aria-labelledby": "vifee-handoff-title",
		children: [
			/* @__PURE__ */ r("div", {
				class: "vifee-activation__header",
				children: [/* @__PURE__ */ r("span", {
					class: "vifee-activation__icon",
					"aria-hidden": "true",
					children: /* @__PURE__ */ r(s, {
						name: "message-circle",
						size: 24
					})
				}), /* @__PURE__ */ r("div", { children: [/* @__PURE__ */ r("h2", {
					id: "vifee-handoff-title",
					children: e ? p(g("Continue as %s?", "vifee-visual-feedback"), e.displayName) : g("Sign in to leave comments?", "vifee-visual-feedback")
				}), /* @__PURE__ */ r("p", {
					class: "vifee-activation__brand",
					children: L() === "Vifee" ? "Vifee Visual Feedback" : L()
				})] })]
			}),
			e?.email && /* @__PURE__ */ r("p", { children: /* @__PURE__ */ r("strong", { children: e.email }) }),
			/* @__PURE__ */ r("p", { children: g("This link signs you in to comment on this site. If it is not your account, cancel.", "vifee-visual-feedback") }),
			/* @__PURE__ */ r("div", {
				class: "vifee-activation__actions",
				children: [/* @__PURE__ */ r("button", {
					class: "vifee-button",
					type: "button",
					disabled: i,
					onClick: n,
					children: g("Cancel", "vifee-visual-feedback")
				}), /* @__PURE__ */ r("button", {
					ref: u,
					class: "vifee-button vifee-button--primary",
					type: "button",
					disabled: i,
					onClick: () => void m(),
					children: g(i ? "Starting…" : "Continue", "vifee-visual-feedback")
				})]
			}),
			o && /* @__PURE__ */ r("p", {
				class: "vifee-form-error",
				role: "alert",
				children: o
			})
		]
	});
}
b(), typeof window < "u" && et();
var kt = "vifee-widget-root", X = null, Z = null;
function At(e) {
	return X ? Promise.resolve(X) : Z || (I(e.branding), Z = Mt(e).finally(() => {
		Z = null;
	}), Z);
}
function jt() {
	document.getElementById(kt)?.remove();
	let t = document.createElement("div");
	t.id = kt, t.dataset.vifeeOwned = "true";
	let n = t.attachShadow({ mode: "open" }), r = document.createElement("style");
	r.dataset.vifeeStyles = "true", r.textContent = Et;
	let i = document.createElement("div");
	i.id = "vifee-app", n.append(r);
	let a = A();
	if (a) {
		let e = document.createElement("style");
		e.textContent = a, n.append(e);
	}
	n.append(i), document.documentElement.append(t);
	let o = { destroy() {
		e(null, i), t.remove(), X === o && (X = null);
	} };
	return X = o, {
		root: i,
		handle: o
	};
}
async function Mt(t) {
	let n = await Tt(t.gateway);
	if (!n) {
		let e = t.activationToken;
		if (!e || !t.gateway.activateReview) return { destroy: () => void 0 };
		let n = await t.gateway.checkReview?.(e) ?? { valid: !0 };
		return n.branding && I(n.branding), e.startsWith("hc_") && n.valid ? Pt(t, e, n) : Nt(t, n);
	}
	if (n.mode === "clean") return { destroy: () => void 0 };
	t.activationToken && Q(), I(n.branding ?? t.branding), P(n), D(n.privacy), v(n);
	let { root: i, handle: a } = jt();
	return T(), e(/* @__PURE__ */ r(wt, {
		bootstrap: n,
		gateway: t.gateway
	}), i), a;
}
function Nt(t, n) {
	let { root: i, handle: a } = jt();
	return e(/* @__PURE__ */ r(Dt, {
		gateway: t.gateway,
		token: t.activationToken ?? "",
		valid: n.valid,
		originBlocked: n.originBlocked,
		onClose: () => a.destroy(),
		onActivated: (e) => {
			let n = t.onActivated?.(e) ?? t.gateway;
			a.destroy(), Q(), At({
				gateway: n,
				branding: t.branding
			});
		}
	}), i), a;
}
function Pt(t, n, i) {
	let { root: a, handle: o } = jt();
	return e(/* @__PURE__ */ r(Ot, {
		member: i.member,
		onContinue: async () => {
			await Ft(t, n, () => o.destroy());
		},
		onCancel: () => {
			o.destroy(), Q(), window.location.reload();
		}
	}), a), o;
}
async function Ft(e, t, n) {
	let r = await e.gateway.activateReview?.(t, {});
	if (!r) return { destroy: () => void 0 };
	n(), Q();
	let i = e.onActivated?.(r) ?? e.gateway;
	return Mt({
		...e,
		gateway: i,
		activationToken: void 0
	});
}
function Q() {
	let e = new URL(window.location.href);
	e.searchParams.delete("vifee_token"), window.history.replaceState(window.history.state, "", e.toString());
}
//#endregion
//#region src/adapters/wordpress/wp-i18n.ts
function $() {
	let e = typeof window < "u" ? window.wp?.i18n : void 0;
	return typeof e?.__ == "function" && typeof e._n == "function" && typeof e._x == "function" && typeof e.sprintf == "function" ? e : void 0;
}
var It = {
	__: (e, t) => $()?.__(e, t) ?? e,
	_n: (e, t, n, r) => {
		let i = $();
		return i ? i._n(e, t, n, r) : n === 1 ? e : t;
	},
	_x: (e, t, n) => $()?._x(e, t, n) ?? e,
	sprintf: (e, ...t) => {
		let n = $();
		return n ? n.sprintf(e, ...t) : m(e, ...t);
	}
};
function Lt() {
	h(It);
}
//#endregion
//#region src/adapters/base-gateway.ts
function Rt(e) {
	return typeof e.code == "string" && typeof e.message == "string" && e.message !== "" ? e.message : void 0;
}
function zt(e) {
	return e.type === "image/webp" ? "screenshot.webp" : e.type === "image/jpeg" ? "screenshot.jpg" : "screenshot.png";
}
var Bt = class {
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
		let n = e.anchor.elementXPath, r = n ? {
			...e,
			anchor: {
				...e.anchor,
				elementXPath: n.replace(/\[(\d+)\]/g, "($1)")
			}
		} : e;
		return this.request("/feedback", {
			method: "POST",
			body: JSON.stringify(r),
			headers: { "Idempotency-Key": t }
		});
	}
	update(e, t, n) {
		return this.request(`/feedback/${encodeURIComponent(e)}`, {
			method: "PATCH",
			body: JSON.stringify(n),
			headers: {
				"If-Match": String(t),
				"X-Vifee-Version": String(t)
			}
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
	updateReply(e, t, n) {
		return this.request(this.replyPath(e, t), {
			method: "PATCH",
			body: JSON.stringify({ content: n })
		});
	}
	async deleteReply(e, t) {
		await this.request(this.replyPath(e, t), { method: "DELETE" });
	}
	replyPath(e, t) {
		return `/feedback/${encodeURIComponent(e)}/replies/${encodeURIComponent(t)}`;
	}
	uploadTemporaryAttachment(e, t = "viewport") {
		return this.request("/attachments", {
			method: "POST",
			body: e,
			headers: {
				"Content-Type": e.type,
				"X-Vifee-Filename": zt(e),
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
		if (!t.ok) throw new _(this.errorKind(t.status), g("Failed to load the image.", "vifee-visual-feedback"), t.status);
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
			throw new _("network", g("Couldn't reach the server. Check your connection and try again.", "vifee-visual-feedback"));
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
		});
		if (r.status === 204) return { data: null };
		let i;
		try {
			i = await r.json();
		} catch {
			throw r.status === 403 ? new _("forbidden", g("The server firewall blocked this request. The site owner can ask the hosting provider to allow it.", "vifee-visual-feedback"), 403) : new _("network", g("The server returned an invalid response.", "vifee-visual-feedback"), r.status);
		}
		if (!r.ok || i.error) throw new _(this.errorKind(r.status), i.error?.message ?? Rt(i) ?? g("The request could not be completed.", "vifee-visual-feedback"), r.status, i.error?.fields, i.error?.code ?? i.code);
		return i;
	}
	errorKind(e) {
		return e === 400 || e === 422 ? "validation" : e === 401 ? "auth" : e === 403 ? "forbidden" : e === 409 ? "conflict" : e === 429 ? "rate-limit" : "network";
	}
}, Vt = class extends Bt {
	options;
	credentialsMode = "same-origin";
	nonce;
	refreshing;
	constructor(e) {
		super(e.fetch), this.options = e, this.nonce = e.restNonce;
	}
	create(e, t) {
		let { pin: n, ...r } = e.metadata;
		return super.create({
			...e,
			metadata: r
		}, t);
	}
	uploadTemporaryAttachment(e, t = "viewport") {
		let n = new FormData();
		return n.append("file", e, t === "replay" ? "replay.json.gz" : zt(e)), this.request("/attachments", {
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
	checkReview() {
		return Promise.resolve({ valid: this.options.reviewLinkValid !== !1 });
	}
	applyAuthHeaders(e, t) {
		this.nonce && e.set("X-WP-Nonce", this.nonce), !this.nonce && this.options.csrfToken && e.set("X-Vifee-CSRF", this.options.csrfToken);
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
Lt();
function Ht() {
	let e = document.getElementById("vifee-runtime-config");
	if (!e?.textContent) return null;
	try {
		return JSON.parse(e.textContent);
	} catch {
		return null;
	}
}
var Ut = typeof document < "u" ? Ht() : null;
if (Ut) {
	let { activationToken: e, branding: t, ...n } = Ut;
	At({
		gateway: new Vt(n),
		activationToken: e,
		branding: t,
		onActivated: (e) => new Vt({
			...n,
			csrfToken: e.csrfToken
		})
	}).catch((e) => {
		console.warn("[vifee] The feedback widget could not start.", e);
	});
}
//#endregion
export { Vt as WordPressGateway, At as mountVifee };
