//#region src/anchors/legacy-anchor.ts
var e = [
	"data-testid",
	"data-cy",
	"data-test",
	"data-section",
	"data-block",
	"id"
];
function t(e, t) {
	let n = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0, 1), a = Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0, 1), o = Math.max(0, e + window.scrollX), c = Math.max(0, t + window.scrollY), l = document.elementFromPoint(e, t), u = {
		xPct: m(o / n * 100),
		yPct: m(c / a * 100)
	};
	if (!l || l === document.body || i(l)) return {
		...u,
		elementSelector: null,
		elementXPath: null,
		elementXOffset: null,
		elementYOffset: null
	};
	let d = l.getBoundingClientRect();
	return d.width <= 0 || d.height <= 0 ? {
		...u,
		elementSelector: null,
		elementXPath: null,
		elementXOffset: null,
		elementYOffset: null
	} : {
		...u,
		elementSelector: r(l),
		elementXPath: s(l),
		elementXOffset: p((e - d.left) / d.width),
		elementYOffset: p((t - d.top) / d.height)
	};
}
function n(e) {
	let t = c(e.elementSelector), n = t ? null : l(e.elementXPath), r = t ?? n;
	if (r && e.elementXOffset !== null && e.elementYOffset !== null) {
		let n = r.getBoundingClientRect();
		if (n.width > 0 && n.height > 0) return {
			element: r,
			x: n.left + window.scrollX + e.elementXOffset * n.width,
			y: n.top + window.scrollY + e.elementYOffset * n.height,
			strategy: t ? "selector" : "xpath"
		};
	}
	let i = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0, 1), a = Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0, 1);
	return {
		element: null,
		x: e.xPct / 100 * i,
		y: e.yPct / 100 * a,
		strategy: "document"
	};
}
function r(e) {
	if (!e || i(e)) return null;
	let t = a(e);
	if (t) return t;
	let n = [], r = e;
	for (; r && r !== document.body;) {
		let e = a(r);
		n.unshift(e ?? o(r));
		let t = n.join(" > ");
		if (u(t).length === 1) return t;
		if (e) break;
		r = r.parentElement;
	}
	return n.join(" > ") || "body";
}
function i(e) {
	let t = e.getRootNode();
	return t instanceof ShadowRoot && (t.host.id === "vifee-widget-root" || t.host.hasAttribute("data-vifee-owned")) ? !0 : !!e.closest("#vifee-widget-root, [data-vifee-owned=\"true\"]");
}
function a(t) {
	for (let n of e) {
		let e = t.getAttribute(n);
		if (e) return n === "id" ? `#${d(e)}` : `${t.tagName.toLowerCase()}[${n}="${f(e)}"]`;
	}
	return null;
}
function o(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement ? Array.from(e.parentElement.children).filter((t) => t.tagName === e.tagName) : [];
	return n.length <= 1 ? t : `${t}:nth-of-type(${n.indexOf(e) + 1})`;
}
function s(e) {
	let t = [], n = e;
	for (; n;) {
		let e = 1, r = n.previousElementSibling;
		for (; r;) r.tagName === n.tagName && (e += 1), r = r.previousElementSibling;
		t.unshift(`${n.tagName.toLowerCase()}[${e}]`), n = n.parentElement;
	}
	return `/${t.join("/")}`;
}
function c(e) {
	if (!e) return null;
	try {
		return document.querySelector(e);
	} catch {
		return null;
	}
}
function l(e) {
	if (!e) return null;
	try {
		let t = document.evaluate(e, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
		return t instanceof Element ? t : null;
	} catch {
		return null;
	}
}
function u(e) {
	try {
		return Array.from(document.querySelectorAll(e));
	} catch {
		return [];
	}
}
function d(e) {
	let t = globalThis.CSS?.escape;
	return t ? t(e) : e.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
}
function f(e) {
	return e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}
function p(e) {
	return Math.min(1, Math.max(0, e));
}
function m(e) {
	return Math.min(100, Math.max(0, e));
}
//#endregion
//#region src/anchors/position-observer.ts
function h(e, t) {
	let r = 0, i = null, a = new ResizeObserver(c), o = new MutationObserver((e) => {
		e.some((e) => !g(e)) && c();
	});
	function s() {
		r = 0;
		let o = n(e);
		o.element !== i && (a.disconnect(), i = o.element, i && a.observe(i)), t(o);
	}
	function c() {
		r ||= requestAnimationFrame(s);
	}
	return window.addEventListener("scroll", c, !0), window.addEventListener("resize", c), o.observe(document.documentElement, {
		childList: !0,
		subtree: !0,
		attributes: !0
	}), c(), () => {
		r && cancelAnimationFrame(r), window.removeEventListener("scroll", c, !0), window.removeEventListener("resize", c), a.disconnect(), o.disconnect();
	};
}
function g(e) {
	return !!(e.target instanceof Element ? e.target : e.target.parentElement)?.closest("#vifee-widget-root, [data-vifee-owned=\"true\"]");
}
//#endregion
export { n as i, t as n, i as r, h as t };
