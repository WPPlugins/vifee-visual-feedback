import { n as e } from "./session-CM7Phec2.js";
//#region src/anchors/anchor.ts
var t = [
	"data-testid",
	"data-cy",
	"data-test",
	"data-section",
	"data-block",
	"id"
];
function n(e, t, n = r(e, t)) {
	let { width: i, height: a } = c(), o = {
		xPct: b(Math.max(0, e + window.scrollX) / i * 100),
		yPct: b(Math.max(0, t + window.scrollY) / a * 100)
	}, s = n?.getBoundingClientRect();
	return !n || !s || n === document.body || n === document.documentElement || s.width <= 0 || s.height <= 0 ? {
		...o,
		elementSelector: null,
		elementXPath: null,
		elementXOffset: null,
		elementYOffset: null
	} : {
		...o,
		elementSelector: l(n),
		elementXPath: p(n),
		elementXOffset: y((e - s.left) / s.width),
		elementYOffset: y((t - s.top) / s.height)
	};
}
function r(e, t) {
	return document.elementsFromPoint(e, t).find((e) => !u(e)) ?? null;
}
function i(e) {
	return o(e, a(e));
}
function a(e) {
	let t = m(e.elementSelector);
	if (t && p(t) === e.elementXPath) return t;
	let n = g(e.elementXPath);
	return t && n && !n.matches(e.elementSelector) ? t : n ?? t;
}
function o(e, t) {
	if (t && e.elementXOffset !== null && e.elementYOffset !== null) {
		let n = t.getBoundingClientRect();
		return n.width > 0 && n.height > 0 ? {
			element: t,
			x: n.left + window.scrollX + e.elementXOffset * n.width,
			y: n.top + window.scrollY + e.elementYOffset * n.height,
			hidden: !1
		} : {
			element: t,
			...s(e),
			hidden: !0
		};
	}
	return {
		element: null,
		...s(e),
		hidden: !1
	};
}
function s(e) {
	let { width: t, height: n } = c();
	return {
		x: e.xPct / 100 * t,
		y: e.yPct / 100 * n
	};
}
function c() {
	return {
		width: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0, 1),
		height: Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0, 1)
	};
}
function l(e) {
	let t = [], n = e;
	for (; n && n !== document.body;) {
		t.unshift(d(n) ?? f(n));
		let e = t.join(" > ");
		if (_(e).length === 1) return e;
		n = n.parentElement;
	}
	return t.join(" > ");
}
function u(t) {
	return !!t.closest(`#${e}, [data-vifee-owned="true"]`);
}
function d(e) {
	for (let n of t) {
		let t = e.getAttribute(n);
		if (t) return n === "id" ? `#${CSS.escape(t)}` : `${e.tagName.toLowerCase()}[${n}="${v(t)}"]`;
	}
	return null;
}
function f(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement ? Array.from(e.parentElement.children).filter((t) => t.tagName === e.tagName) : [];
	return n.length <= 1 ? t : `${t}:nth-of-type(${n.indexOf(e) + 1})`;
}
function p(e) {
	let t = [], n = e;
	for (; n;) {
		let e = 1, r = n.previousElementSibling;
		for (; r;) r.tagName === n.tagName && (e += 1), r = r.previousElementSibling;
		t.unshift(`${n.tagName.toLowerCase()}[${e}]`), n = n.parentElement;
	}
	return `/${t.join("/")}`;
}
function m(e) {
	if (!e) return null;
	try {
		return document.querySelector(e);
	} catch {
		return null;
	}
}
var h = /^(?:\/[a-z][a-z0-9-]*\[\d+\])+$/;
function g(e) {
	if (!e || !h.test(e)) return null;
	try {
		let t = document.evaluate(e, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
		return t instanceof Element ? t : null;
	} catch {
		return null;
	}
}
function _(e) {
	try {
		return Array.from(document.querySelectorAll(e));
	} catch {
		return [];
	}
}
function v(e) {
	return e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}
function y(e) {
	return Math.min(1, Math.max(0, e));
}
function b(e) {
	return Math.min(100, Math.max(0, e));
}
//#endregion
export { u as a, a as i, n, i as o, r, t as s, o as t };
