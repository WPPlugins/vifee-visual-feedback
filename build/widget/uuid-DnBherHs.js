import { c as e, i as t, n, o as r, r as i, s as a, t as o } from "./icons-DOUpQQtC.js";
import { a as s, i as c, r as l, t as u } from "./hooks.module-BG45p6Fk.js";
import { i as d, t as f } from "./i18n-BqCdTz5j.js";
import { n as p } from "./privacy-DiyIdotG.js";
import { a as m, i as h, t as g, u as _ } from "./render-C_-40N9-.js";
import { t as v } from "./canvas-B0xeTW9-.js";
import { a as y, n as b, t as x } from "./composer-text-BMWzlrX2.js";
//#region node_modules/preact/compat/dist/compat.module.js
function S(e, t) {
	for (var n in t) e[n] = t[n];
	return e;
}
function C(e, t) {
	for (var n in e) if (n !== "__source" && !(n in t)) return !0;
	for (var r in t) if (r !== "__source" && e[r] !== t[r]) return !0;
	return !1;
}
function w(e, t) {
	this.props = e, this.context = t;
}
(w.prototype = new i()).isPureReactComponent = !0, w.prototype.shouldComponentUpdate = function(e, t) {
	return C(this.props, e) || C(this.state, t);
};
var T = e.__b;
e.__b = function(e) {
	e.type && e.type.__f && e.ref && (e.props.ref = e.ref, e.ref = null), T && T(e);
}, typeof Symbol < "u" && Symbol.for;
var E = e.__e;
e.__e = function(e, t, n, r) {
	if (e.then) {
		for (var i, a = t; a = a.__;) if ((i = a.__c) && i.__c) return t.__e ?? (t.__e = n.__e, t.__k = n.__k || []), i.__c(e, t);
	}
	E(e, t, n, r);
};
var D = e.unmount;
function O(e, t, n) {
	return e && (e.__c && e.__c.__H && (e.__c.__H.__.forEach(function(e) {
		typeof e.__c == "function" && e.__c();
	}), e.__c.__H = null), (e = S({}, e)).__c != null && (e.__c.__P === n && (e.__c.__P = t), e.__c.__e = !0, e.__c = null), e.__k = e.__k && e.__k.map(function(e) {
		return O(e, t, n);
	})), e;
}
function k(e, t, n) {
	return e && n && (e.__v = null, e.__k = e.__k && e.__k.map(function(e) {
		return k(e, t, n);
	}), e.__c && e.__c.__P === t && (e.__e && n.appendChild(e.__e), e.__c.__e = !0, e.__c.__P = n)), e;
}
function A() {
	this.__u = 0, this.o = null, this.__b = null;
}
function j(e) {
	var t = e.__ && e.__.__c;
	return t && t.__a && t.__a(e);
}
function M(e) {
	var t, n, r, i = null;
	function o(o) {
		if (t || (t = e()).then(function(e) {
			e && (i = e.default || e), r = !0;
		}, function(e) {
			n = e, r = !0;
		}), n) throw n;
		if (!r) throw t;
		return i ? a(i, o) : null;
	}
	return o.displayName = "Lazy", o.__f = !0, o;
}
function N() {
	this.i = null, this.l = null;
}
e.unmount = function(e) {
	var t = e.__c;
	t && (t.__z = !0), t && t.__R && t.__R(), t && 32 & e.__u && (e.type = null), D && D(e);
}, (A.prototype = new i()).__c = function(e, t) {
	var n = t.__c, r = this;
	r.o ??= [], r.o.push(n);
	var i = j(r.__v), a = !1, o = function() {
		a || r.__z || (a = !0, n.__R = null, i ? i(c) : c());
	};
	n.__R = o;
	var s = n.__P;
	n.__P = null;
	var c = function() {
		if (!--r.__u) {
			if (r.state.__a) {
				var e = r.state.__a;
				r.__v.__k[0] = k(e, e.__c.__P, e.__c.__O);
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
			var n = document.createElement("div"), i = this.__v.__k[0].__c;
			this.__v.__k[0] = O(this.__b, n, i.__O = i.__P);
		}
		this.__b = null;
	}
	var o = t.__a && a(r, null, e.fallback);
	return o && (o.__u &= -33), [a(r, null, t.__a ? null : e.children), o];
};
var P = function(e, t, n) {
	if (++n[1] === n[0] && e.l.delete(t), e.props.revealOrder && (e.props.revealOrder[0] !== "t" || !e.l.size)) for (n = e.i; n;) {
		for (; n.length > 3;) n.pop()();
		if (n[1] < n[0]) break;
		e.i = n = n[2];
	}
};
(N.prototype = new i()).__a = function(e) {
	var t = this, n = j(t.__v), r = t.l.get(e);
	return r[0]++, function(i) {
		var a = function() {
			t.props.revealOrder ? (r.push(i), P(t, e, r)) : i();
		};
		n ? n(a) : a();
	};
}, N.prototype.render = function(e) {
	this.i = null, this.l = /* @__PURE__ */ new Map();
	var n = t(e.children);
	e.revealOrder && e.revealOrder[0] === "b" && n.reverse();
	for (var r = n.length; r--;) this.l.set(n[r], this.i = [
		1,
		0,
		this.i
	]);
	return e.children;
}, N.prototype.componentDidUpdate = N.prototype.componentDidMount = function() {
	var e = this;
	this.l.forEach(function(t, n) {
		P(e, n, t);
	});
};
var ee = typeof Symbol < "u" && Symbol.for && Symbol.for("react.element") || 60103, te = /^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/, ne = /^on(Ani|Tra|Tou|BeforeInp|Compo)/, F = /[A-Z0-9]/g, re = typeof document < "u", ie = function(e) {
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
var I = e.event;
e.event = function(e) {
	return I && (e = I(e)), e.persist = function() {}, e.isPropagationStopped = function() {
		return this.cancelBubble;
	}, e.isDefaultPrevented = function() {
		return this.defaultPrevented;
	}, e.nativeEvent = e;
};
var ae = {
	configurable: !0,
	get: function() {
		return this.class;
	}
}, L = e.vnode;
e.vnode = function(e) {
	typeof e.type == "string" && function(e) {
		var n = e.props, r = e.type, i = {}, a = r.indexOf("-") == -1;
		for (var o in n) {
			var s = n[o];
			if (!(o === "value" && "defaultValue" in n && s == null || re && o === "children" && r === "noscript" || o === "class" || o === "className")) {
				var c = o.toLowerCase();
				o === "defaultValue" && "value" in n && n.value == null ? o = "value" : o === "download" && !0 === s ? s = "" : c === "translate" && s === "no" ? s = !1 : c[0] === "o" && c[1] === "n" ? c === "ondoubleclick" ? o = "ondblclick" : c !== "onchange" || r !== "input" && r !== "textarea" || ie(n.type) ? c === "onfocus" ? o = "onfocusin" : c === "onblur" ? o = "onfocusout" : ne.test(o) && (o = c) : c = o = "oninput" : a && te.test(o) ? o = o.replace(F, "-$&").toLowerCase() : s === null && (s = void 0), c === "oninput" && i[o = c] && (o = "oninputCapture"), i[o] = s;
			}
		}
		r == "select" && (i.multiple && Array.isArray(i.value) && (i.value = t(n.children).forEach(function(e) {
			e.props.selected = i.value.indexOf(e.props.value) != -1;
		})), i.defaultValue != null && (i.value = t(n.children).forEach(function(e) {
			e.props.selected = i.multiple ? i.defaultValue.indexOf(e.props.value) != -1 : i.defaultValue == e.props.value;
		}))), n.class && !n.className ? (i.class = n.class, Object.defineProperty(i, "className", ae)) : n.className && (i.class = i.className = n.className), e.props = i;
	}(e), e.$$typeof = ee, L && L(e);
};
var R = e.__r;
e.__r = function(e) {
	R && R(e), e.__c;
};
var z = e.diffed;
e.diffed = function(e) {
	z && z(e);
	var t = e.props, n = e.__e;
	n != null && e.type === "textarea" && "value" in t && t.value !== n.value && (n.value = t.value == null ? "" : t.value);
};
//#endregion
//#region src/core/image-normalizer.ts
var B = 16384;
async function oe(e, t = 2560) {
	let n = await createImageBitmap(e), r = Math.min(1, t / n.width, B / n.width, B / n.height), i = document.createElement("canvas");
	i.width = Math.max(1, Math.round(n.width * r)), i.height = Math.max(1, Math.round(n.height * r));
	let a = i.getContext("2d");
	if (!a) throw Error(f("The browser does not support image processing.", "vifee-visual-feedback"));
	a.drawImage(n, 0, 0, i.width, i.height), n.close();
	let o = await v(i, "image/webp", .86);
	if (o?.type === "image/webp") return o;
	let s = await v(i, "image/png");
	if (!s) throw Error(f("Failed to prepare the image.", "vifee-visual-feedback"));
	return s;
}
//#endregion
//#region src/features/screenshot/pin-position.ts
var V = (e) => Math.round(e * 100) / 100;
function H(e, t) {
	let { x: n, y: r } = h(e), i = t ?? {
		left: 0,
		top: 0,
		width: document.documentElement.clientWidth,
		height: document.documentElement.clientHeight
	}, a = n - window.scrollX - i.left, o = r - window.scrollY - i.top;
	return i.width <= 0 || i.height <= 0 || a < 0 || o < 0 || a > i.width || o > i.height ? null : {
		x: V(a / i.width * 100),
		y: V(o / i.height * 100)
	};
}
//#endregion
//#region src/features/screenshot/screenshot-control.tsx
var se = 2e4, ce = 15e3, le = 12e4;
async function U(e, t, n) {
	let r = document.getElementById("vifee-widget-root")?.shadowRoot;
	if (!r) throw Error(f("Unable to open the annotation editor.", "vifee-visual-feedback"));
	let { openAnnotationEditor: i } = await import("./annotation-editor-BUUHCv42.js");
	return W(n ? i(e, r, t.signal, n) : i(e, r, t.signal), le, t, f("Preparing the image took too long.", "vifee-visual-feedback"));
}
function ue({ gateway: e, attachments: t, maximum: r, excludeRoot: i, regionEnabled: a = !1, uploadEnabled: l = !1, onChange: d, anchor: h, onPinChange: g, autoCapture: _ = !1, priority: v }) {
	let [y, b] = c(() => _ && t.length === 0 ? "auto" : null), [x, S] = c(null), C = u(null), w = u(/* @__PURE__ */ new Map()), T = u(/* @__PURE__ */ new Set());
	s(() => (y === "auto" && E("auto"), () => C.current?.abort()), []);
	async function E(e) {
		if (y && e !== "auto" || t.length >= r) return;
		let n = new AbortController();
		C.current = n, b(e), S(null);
		try {
			let t = h && g ? H(h) : null, r = i ?? document.getElementById("vifee-widget-root") ?? document.documentElement, { captureViewport: a } = await import("./capture-viewport-DCxS6K9J.js"), o = await W(a({
				privacy: p(),
				excludeRoot: r,
				signal: n.signal
			}), se, n, f("Generating the screenshot took too long.", "vifee-visual-feedback"));
			if (e === "region") {
				let e = document.getElementById("vifee-widget-root")?.shadowRoot;
				if (!e) throw Error(f("Unable to start area selection.", "vifee-visual-feedback"));
				let { selectImageRegion: t } = await import("./region-selector-CWs2vC4o.js"), r = await t(o, e, n.signal);
				if (!r) return;
				o = r.blob;
				let i = await U(o, n, {
					width: r.cssWidth,
					height: r.cssHeight
				});
				if (!i) return;
				await O(i, n, "region", h && g ? H(h, {
					left: r.left,
					top: r.top,
					width: r.cssWidth,
					height: r.cssHeight
				}) : null);
				return;
			}
			if (e === "auto") {
				let { burnPin: e } = await import("./burn-pin-C5Pkr_5h.js");
				await O(t ? await e(o, t, v) : o, n, "viewport", t, !!t);
				return;
			}
			let s = await U(o, n);
			if (!s) return;
			await O(s, n, "viewport", t);
		} catch (t) {
			e !== "auto" && !(t instanceof DOMException && t.name === "AbortError") && S(G(t));
		} finally {
			C.current === n && (C.current = null), b(null);
		}
	}
	async function D(e) {
		if (y || t.length >= r) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(e.type) || e.size > 5242880) {
			S(f("Choose a JPEG, PNG or WebP image up to 5 MB.", "vifee-visual-feedback"));
			return;
		}
		let n = new AbortController();
		C.current = n, b("upload"), S(null);
		try {
			let t = await U(await oe(e), n);
			if (!t) return;
			await O(t, n, "file");
		} catch (e) {
			e instanceof DOMException && e.name === "AbortError" || S(G(e));
		} finally {
			C.current === n && (C.current = null), b(null);
		}
	}
	async function O(n, r, i, a = null, o = !1) {
		let s = await W(e.uploadTemporaryAttachment(n, i), ce, r, f("Uploading the image took too long.", "vifee-visual-feedback"));
		if (r.signal.aborted) {
			e.deleteTemporaryAttachment(s.uuid).catch(() => void 0), URL.revokeObjectURL(s.downloadUrl);
			return;
		}
		w.current.set(s.uuid, a), o && T.current.add(s.uuid), d([...t, s]), t.length === 0 && g?.(o ? null : a);
	}
	async function k(n) {
		try {
			await e.deleteTemporaryAttachment(n.uuid), URL.revokeObjectURL(n.downloadUrl);
			let r = t.filter((e) => e.uuid !== n.uuid);
			w.current.delete(n.uuid), d(r), t[0]?.uuid === n.uuid && g?.(r[0] && !T.current.has(r[0].uuid) ? w.current.get(r[0].uuid) ?? null : null);
		} catch (e) {
			S(G(e));
		}
	}
	let A = t.length >= r;
	return /* @__PURE__ */ n("div", {
		class: "vifee-screenshot-control",
		children: [
			/* @__PURE__ */ n("div", {
				class: "vifee-screenshot-control__sources",
				children: [
					/* @__PURE__ */ n("button", {
						type: "button",
						class: "vifee-capture-button",
						"aria-label": f("Viewport screenshot", "vifee-visual-feedback"),
						disabled: !!y || A,
						onClick: () => void E("viewport"),
						children: [/* @__PURE__ */ n(o, {
							name: "camera",
							size: 17
						}), /* @__PURE__ */ n("span", { children: f("Screenshot", "vifee-visual-feedback") })]
					}),
					a && /* @__PURE__ */ n("button", {
						type: "button",
						class: "vifee-capture-button",
						"aria-label": f("Select area", "vifee-visual-feedback"),
						disabled: !!y || A,
						onClick: () => void E("region"),
						children: [/* @__PURE__ */ n(o, {
							name: "crop",
							size: 17
						}), /* @__PURE__ */ n("span", { children: f("Select area", "vifee-visual-feedback") })]
					}),
					l && /* @__PURE__ */ n("label", {
						class: "vifee-capture-button",
						children: [
							/* @__PURE__ */ n(o, {
								name: "paperclip",
								size: 17
							}),
							/* @__PURE__ */ n("span", { children: f("Add image", "vifee-visual-feedback") }),
							/* @__PURE__ */ n("input", {
								"aria-label": f("Add image", "vifee-visual-feedback"),
								type: "file",
								accept: "image/jpeg,image/png,image/webp",
								disabled: !!y || A,
								onChange: (e) => {
									let t = e.currentTarget, n = t.files?.[0];
									n && D(n), t.value = "";
								}
							})
						]
					}),
					y && y !== "auto" && /* @__PURE__ */ n("button", {
						type: "button",
						class: "vifee-button",
						onClick: () => C.current?.abort(),
						children: f("Cancel", "vifee-visual-feedback")
					})
				]
			}),
			(t.length > 0 || y === "auto") && /* @__PURE__ */ n("ul", {
				"aria-label": f("Added images", "vifee-visual-feedback"),
				children: [t.map((e) => {
					let t = w.current.get(e.uuid);
					return /* @__PURE__ */ n("li", { children: [/* @__PURE__ */ n("img", {
						src: e.downloadUrl,
						alt: f("Image preview", "vifee-visual-feedback"),
						style: t ? { objectPosition: `${t.x}% ${t.y}%` } : void 0
					}), /* @__PURE__ */ n(m, {
						label: f("Remove image", "vifee-visual-feedback"),
						icon: "x",
						onClick: () => void k(e)
					})] }, e.uuid);
				}), y === "auto" && /* @__PURE__ */ n("li", {
					class: "is-pending",
					role: "status",
					children: f("Taking a screenshot…", "vifee-visual-feedback")
				})]
			}),
			x && /* @__PURE__ */ n("p", {
				class: "vifee-form-error",
				role: "alert",
				children: x
			})
		]
	});
}
function W(e, t, n, r) {
	return new Promise((i, a) => {
		let o = window.setTimeout(() => {
			n.abort(), a(Error(r));
		}, t);
		e.then(i, a).finally(() => window.clearTimeout(o));
	});
}
function G(e) {
	return e instanceof Error ? e.message : f("Failed to prepare the image.", "vifee-visual-feedback");
}
//#endregion
//#region src/shared/markdown/serialize.ts
var K = 3, q = 1, de = /* @__PURE__ */ new Set([
	"P",
	"DIV",
	"LI",
	"PRE"
]);
function fe(e) {
	return /^https?:\/\//i.test(e);
}
function J(e) {
	let t = "";
	for (let n of Array.from(e.childNodes)) t += X(n);
	return t;
}
function Y(e, t) {
	return t.trim() === "" ? t : e + t + e;
}
function X(e) {
	if (e.nodeType === K) return e.nodeValue ?? "";
	if (e.nodeType !== q) return "";
	let t = e;
	switch (t.tagName) {
		case "BR": return "\n";
		case "STRONG":
		case "B": return Y("**", J(t));
		case "EM":
		case "I": return Y("*", J(t));
		case "CODE": return Y("`", J(t));
		case "A": {
			let e = J(t), n = t.getAttribute("href");
			return n && fe(n) ? `[${e}](${n})` : e;
		}
		default: return J(t);
	}
}
function Z(e) {
	let t = [], n = [], r = () => {
		let e = n.join("").trim();
		e !== "" && t.push(e), n = [];
	};
	for (let i of Array.from(e.childNodes)) {
		if (i.nodeType === K) {
			n.push(i.nodeValue ?? "");
			continue;
		}
		if (i.nodeType !== q) continue;
		let e = i;
		if (e.tagName === "UL" || e.tagName === "OL") {
			r();
			let n = [];
			for (let t of Array.from(e.children)) {
				if (t.tagName !== "LI") continue;
				let r = J(t).trim();
				r !== "" && n.push(e.tagName === "UL" ? `- ${r}` : `${n.length + 1}. ${r}`);
			}
			n.length > 0 && t.push(n.join("\n"));
			continue;
		}
		if (de.has(e.tagName)) {
			r();
			let n = J(e).trim();
			n !== "" && t.push(n);
			continue;
		}
		n.push(X(e));
	}
	return r(), t.join("\n\n");
}
//#endregion
//#region src/features/comments/composer.tsx
var Q = M(() => import("./composer-toolbar-B-R8b0K-.js").then((e) => ({ default: e.ComposerToolbar })));
function pe({ value: e, label: t, submitLabel: i, pending: a, error: o, retryable: s = !1, autoFocus: d = !1, onChange: p, onSubmit: m, children: h }) {
	let v = u(null), [S, C] = c(!1);
	l(() => {
		let t = v.current;
		t && e !== "" && (t.innerHTML = g(e)), d && t?.focus();
	}, []), l(() => {
		e === "" && v.current?.innerHTML && (v.current.innerHTML = "");
	}, [e]);
	let w = () => {
		v.current && p(Z(v.current));
	};
	return /* @__PURE__ */ n(r, { children: [
		S && /* @__PURE__ */ n(A, {
			fallback: null,
			children: /* @__PURE__ */ n(Q, {
				editor: v,
				onEdit: w
			})
		}),
		/* @__PURE__ */ n("div", {
			ref: v,
			class: "vifee-composer",
			contentEditable: !0,
			role: "textbox",
			"aria-multiline": "true",
			"aria-label": t,
			"data-placeholder": t,
			onInput: w,
			onPaste: (e) => {
				let t = v.current;
				if (!t) return;
				e.preventDefault();
				let n = e.clipboardData?.getData("text/plain") ?? "";
				if (!n) return;
				let r = x - Z(t).length;
				if (r <= 0) return;
				let i = b(t, r < n.length ? n.slice(0, r) : n);
				if (!i) {
					w();
					return;
				}
				let a = Z(t).length - x;
				for (; a > 0 && i.nodeValue;) {
					let e = Math.min(a, i.nodeValue.length);
					i.nodeValue = i.nodeValue.slice(0, i.nodeValue.length - e), a -= e;
				}
				w();
			},
			onBeforeInput: (e) => {
				e.inputType !== "insertText" || !v.current || y(Z(v.current).length) && e.preventDefault();
			},
			onKeyDown: (t) => {
				(t.ctrlKey || t.metaKey) && t.key === "Enter" && !a && e.trim() && (t.preventDefault(), m());
			}
		}),
		h,
		/* @__PURE__ */ n("div", {
			class: "vifee-form-hint",
			children: [
				_() && /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-composer__format",
					"aria-label": f("Formatting", "vifee-visual-feedback"),
					title: f("Formatting", "vifee-visual-feedback"),
					"aria-pressed": S,
					onClick: () => C(!S),
					children: /* @__PURE__ */ n("span", {
						"aria-hidden": "true",
						children: "Aa"
					})
				}),
				/* @__PURE__ */ n("span", { children: [
					f("Press", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ n("kbd", { children: "Ctrl" }),
					" + ",
					/* @__PURE__ */ n("kbd", { children: "Enter" }),
					" ",
					f("to save quickly", "vifee-visual-feedback")
				] }),
				/* @__PURE__ */ n("button", {
					class: "vifee-button vifee-button--primary",
					type: "submit",
					disabled: a || !e.trim(),
					children: i
				})
			]
		}),
		o && /* @__PURE__ */ n("div", {
			class: "vifee-form-error",
			role: "alert",
			children: [/* @__PURE__ */ n("p", { children: [o, s && ` ${f("Your text is kept.", "vifee-visual-feedback")}`] }), s && /* @__PURE__ */ n("button", {
				type: "button",
				class: "vifee-button",
				disabled: a,
				onClick: m,
				children: f("Retry", "vifee-visual-feedback")
			})]
		})
	] });
}
//#endregion
//#region src/features/comments/technical-info.tsx
function me({ feedback: e, compact: t = !1 }) {
	let r = [
		[f("Browser", "vifee-visual-feedback"), e.metadata.browser],
		[f("OS", "vifee-visual-feedback"), e.metadata.os],
		[f("Viewport", "vifee-visual-feedback"), e.metadata.viewport],
		[f("Screen", "vifee-visual-feedback"), e.metadata.screen],
		[f("Scale", "vifee-visual-feedback"), e.metadata.scale],
		[f("URL", "vifee-visual-feedback"), e.page.canonicalUrl]
	].filter((e) => !!e[1]), i = e.metadata.errors ?? [];
	return /* @__PURE__ */ n("details", {
		class: `vifee-technical-info${t ? " is-compact" : ""}`,
		children: [
			/* @__PURE__ */ n("summary", { children: f("Technical information", "vifee-visual-feedback") }),
			/* @__PURE__ */ n("dl", { children: r.map(([e, t]) => /* @__PURE__ */ n("div", { children: [/* @__PURE__ */ n("dt", { children: e }), /* @__PURE__ */ n("dd", { children: t })] }, e)) }),
			i.length > 0 && /* @__PURE__ */ n("div", {
				class: "vifee-technical-info__errors",
				children: [/* @__PURE__ */ n("h4", { children: d(f("JavaScript errors (%d)", "vifee-visual-feedback"), i.length) }), /* @__PURE__ */ n("ul", { children: i.map((e, t) => /* @__PURE__ */ n("li", { children: [/* @__PURE__ */ n("code", { children: e.message }), e.source && /* @__PURE__ */ n("span", {
					class: "vifee-technical-info__origin",
					children: e.line ? `${e.source}:${e.line}` : e.source
				})] }, `${e.message}-${t}`)) })]
			})
		]
	});
}
//#endregion
//#region src/core/gateway.ts
var $ = class extends Error {
	kind;
	status;
	fields;
	code;
	constructor(e, t, n, r, i) {
		super(t), this.kind = e, this.status = n, this.fields = r, this.code = i, this.name = "GatewayError";
	}
};
function he(e) {
	return e instanceof $ && (e.kind === "network" && e.status === void 0 || (e.status ?? 0) >= 500);
}
//#endregion
//#region src/core/uuid.ts
function ge() {
	if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e), e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
	let t = Array.from(e, (e) => e.toString(16).padStart(2, "0")).join("");
	return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`;
}
//#endregion
export { pe as a, M as c, me as i, $ as n, ue as o, he as r, A as s, ge as t };
