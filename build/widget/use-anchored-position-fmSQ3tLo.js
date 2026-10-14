import { i as e, o as t, r as n, t as r } from "./hooks.module-D3JSSoiJ.js";
import { i } from "./render-C3q9eDxl.js";
//#region src/anchors/position-observer.ts
function a(e) {
	let t = 0, n = /* @__PURE__ */ new Map(), r = !1, a = null, o = "", u = /* @__PURE__ */ new Set(), d = typeof ResizeObserver > "u" ? null : new ResizeObserver(m), f = new MutationObserver((e) => {
		e.some((e) => !l(e)) && m();
	});
	function p() {
		t = 0;
		let r = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set();
		n.forEach((e, t) => {
			let n = i(e);
			n.element && l.add(n.element), r.set(t, n);
		}), d && !c(l, u) && (d.disconnect(), u.clear(), l.forEach((e) => {
			d.observe(e), u.add(e);
		}));
		let f = `${window.scrollX},${window.scrollY}`;
		a && f === o && s(a, r) || (a = r, o = f, e(r));
	}
	function m() {
		t ||= requestAnimationFrame(p);
	}
	function h(e) {
		if (e !== r) {
			if (r = e, e) {
				window.addEventListener("scroll", m, !0), window.addEventListener("resize", m), f.observe(document.documentElement, {
					childList: !0,
					subtree: !0,
					attributes: !0
				});
				return;
			}
			window.removeEventListener("scroll", m, !0), window.removeEventListener("resize", m), f.disconnect(), d?.disconnect(), u.clear();
		}
	}
	return {
		set(e) {
			n = e, h(e.size > 0), m();
		},
		destroy() {
			t && cancelAnimationFrame(t), h(!1);
		}
	};
}
function o(e, t) {
	let n = a((e) => {
		let n = e.get("anchor");
		n && t(n);
	});
	return n.set(/* @__PURE__ */ new Map([["anchor", e]])), n.destroy;
}
function s(e, t) {
	if (e.size !== t.size) return !1;
	for (let [n, r] of t) {
		let t = e.get(n);
		if (!t || t.x !== r.x || t.y !== r.y || t.element !== r.element) return !1;
	}
	return !0;
}
function c(e, t) {
	if (e.size !== t.size) return !1;
	for (let n of e) if (!t.has(n)) return !1;
	return !0;
}
function l(e) {
	return !!(e.target instanceof Element ? e.target : e.target.parentElement)?.closest("#vifee-widget-root, [data-vifee-owned=\"true\"]");
}
//#endregion
//#region src/ui/use-anchored-position.ts
var u = 24, d = 8;
function f(e, t, n = {
	width: window.innerWidth,
	height: window.innerHeight
}) {
	if (!t) return {
		left: e.x + u,
		top: e.y - u
	};
	let r = e.x + u, i = r + t.width + d <= n.width ? r : e.x - u - t.width, a = e.y - u;
	i < d && (i = e.x - t.width / 2, a = e.y + u + t.height + d <= n.height ? e.y + u : e.y - u - t.height);
	let o = Math.min(Math.max(a, d), Math.max(d, n.height - t.height - d));
	return {
		left: Math.min(Math.max(i, d), Math.max(d, n.width - t.width - d)),
		top: Math.min(Math.max(o, e.y - u - t.height), e.y + u)
	};
}
function p(i, a) {
	let [s, c] = e(null), [l, u] = e(null), d = r(!1), p = r(null);
	return t(() => {
		if (i) return o(i, (e) => c({
			x: e.x - window.scrollX,
			y: e.y - window.scrollY
		}));
	}, [i]), t(() => () => p.current?.observer.disconnect(), []), n(() => {
		let e = a.current;
		if (!e) return;
		let t = () => {
			d.current = !0;
			let { width: t, height: n } = e.getBoundingClientRect();
			u((e) => e && e.width === t && e.height === n ? e : {
				width: t,
				height: n
			});
		};
		if (p.current?.element !== e && typeof ResizeObserver < "u") {
			p.current?.observer.disconnect();
			let n = new ResizeObserver(() => {
				d.current && t();
			});
			n.observe(e), p.current = {
				element: e,
				observer: n
			};
		}
		if (d.current || ["", "none"].includes(getComputedStyle(e).animationName)) {
			t();
			return;
		}
		return e.addEventListener("animationend", t, { once: !0 }), () => e.removeEventListener("animationend", t);
	}), s ? f(s, l) : null;
}
//#endregion
export { a as n, p as t };
