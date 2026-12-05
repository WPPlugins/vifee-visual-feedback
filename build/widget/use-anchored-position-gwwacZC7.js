import { i as e, o as t, r as n, t as r } from "./hooks.module-CwpmD7DF.js";
import { a as i, i as a, s as o, t as s } from "./anchor-BkyAVteG.js";
//#region src/anchors/position-observer.ts
var c = [
	...o,
	"class",
	"hidden",
	"open"
];
function l(e) {
	let t = 0, n = /* @__PURE__ */ new Map(), r = !1, i = null, l = "", u = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new WeakSet(), h = /* @__PURE__ */ new Set(), g = typeof ResizeObserver > "u" ? null : new ResizeObserver(b), _ = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((e) => {
		e.forEach(({ target: e, isIntersecting: t }) => {
			t ? m.delete(e) : m.add(e);
		}), b();
	}, { rootMargin: "100000px" }), v = new MutationObserver((e) => {
		let t = !1;
		for (let n of e) if (!p(n) && (t = !0, n.type === "childList" || o.includes(n.attributeName ?? ""))) {
			u.clear();
			break;
		}
		t && b();
	});
	function y() {
		t = 0;
		let r = /* @__PURE__ */ new Map(), o = new Set(n.size ? [document.body] : []);
		n.forEach((e, t) => {
			let n = u.get(t);
			(n === void 0 || n?.isConnected === !1) && (n = a(e), u.set(t, n));
			let i = s(e, n);
			i.element && (o.add(i.element), m.has(i.element) && (i.hidden = !0)), r.set(t, i);
		}), f(o, h) || (g?.disconnect(), _?.disconnect(), h.clear(), o.forEach((e) => {
			g?.observe(e), _?.observe(e), h.add(e);
		}));
		let c = `${window.scrollX},${window.scrollY}`;
		i && c === l && d(i, r) || (i = r, l = c, e(r));
	}
	function b() {
		t ||= requestAnimationFrame(y);
	}
	function x(e) {
		if (e !== r) {
			if (r = e, e) {
				window.addEventListener("scroll", b, !0), window.addEventListener("resize", b), window.addEventListener("transitionend", b, !0), window.addEventListener("animationend", b, !0), document.addEventListener("load", b, !0), v.observe(document.documentElement, {
					childList: !0,
					subtree: !0,
					attributeFilter: c,
					characterData: !0
				});
				return;
			}
			window.removeEventListener("scroll", b, !0), window.removeEventListener("resize", b), window.removeEventListener("transitionend", b, !0), window.removeEventListener("animationend", b, !0), document.removeEventListener("load", b, !0), v.disconnect(), g?.disconnect(), _?.disconnect(), h.clear();
		}
	}
	return {
		set(e) {
			n = e, u.clear(), x(e.size > 0), b();
		},
		destroy() {
			t && cancelAnimationFrame(t), x(!1);
		}
	};
}
function u(e, t) {
	let n = l((e) => {
		let n = e.get("anchor");
		n && t(n);
	});
	return n.set(/* @__PURE__ */ new Map([["anchor", e]])), n.destroy;
}
function d(e, t) {
	if (e.size !== t.size) return !1;
	for (let [n, r] of t) {
		let t = e.get(n);
		if (!t || t.x !== r.x || t.y !== r.y || t.element !== r.element || t.hidden !== r.hidden) return !1;
	}
	return !0;
}
function f(e, t) {
	if (e.size !== t.size) return !1;
	for (let n of e) if (!t.has(n)) return !1;
	return !0;
}
function p(e) {
	let t = e.target instanceof Element ? e.target : e.target.parentElement;
	return t ? i(t) : !1;
}
//#endregion
//#region src/ui/use-anchored-position.ts
var m = 24, h = 8;
function g(e, t, n = {
	width: window.innerWidth,
	height: window.innerHeight
}) {
	if (!t) return {
		left: e.x + m,
		top: e.y - m
	};
	let r = e.x + m, i = r + t.width + h <= n.width ? r : e.x - m - t.width, a = e.y - m;
	i < h && (i = e.x - t.width / 2, a = e.y + m + t.height + h <= n.height ? e.y + m : e.y - m - t.height);
	let o = Math.min(Math.max(a, h), Math.max(h, n.height - t.height - h));
	return {
		left: Math.min(Math.max(i, h), Math.max(h, n.width - t.width - h)),
		top: Math.min(Math.max(o, e.y - m - t.height), e.y + m)
	};
}
function _(i, a) {
	let [o, s] = e(null), [c, l] = e(null), d = r(!1), f = r(null);
	return t(() => {
		if (i) return u(i, (e) => s({
			x: e.x - window.scrollX,
			y: e.y - window.scrollY
		}));
	}, [i]), t(() => () => f.current?.observer.disconnect(), []), n(() => {
		let e = a.current;
		if (!e) return;
		let t = () => {
			d.current = !0;
			let { width: t, height: n } = e.getBoundingClientRect();
			l((e) => e && e.width === t && e.height === n ? e : {
				width: t,
				height: n
			});
		};
		if (f.current?.element !== e && typeof ResizeObserver < "u") {
			f.current?.observer.disconnect();
			let n = new ResizeObserver(() => {
				d.current && t();
			});
			n.observe(e), f.current = {
				element: e,
				observer: n
			};
		}
		if (d.current || ["", "none"].includes(getComputedStyle(e).animationName)) {
			t();
			return;
		}
		return e.addEventListener("animationend", t, { once: !0 }), () => e.removeEventListener("animationend", t);
	}), o ? g(o, c) : null;
}
//#endregion
export { l as n, _ as t };
