import { n as e, t } from "./icons-DOUpQQtC.js";
import { t as n } from "./i18n-BqCdTz5j.js";
//#region src/core/branding.ts
var r = null;
function i(e) {
	r = e ?? null;
}
function a() {
	return r?.name || "Vifee";
}
function o() {
	if (!r) return null;
	let e = new Map(Object.entries(r.tokens).filter(([e, t]) => /^--vifee-[a-z-]+$/.test(e) && /^[#(),.\d\sa-z%]+$/i.test(t))), t = e.get("--vifee-brand");
	if (t && s(t)) {
		let n = p(t), r = _(t, n);
		e.set("--vifee-brand", r), e.set("--vifee-on-brand", n), e.set("--vifee-brand-hover", g(r, n, .12)), e.set("--vifee-brand-active", g(r, n, .24)), e.set("--vifee-brand-ink", f(t)), d(t, "#ffffff") < 1.5 && e.set("--vifee-pin-border", "#202020");
	}
	return `:host{${[...e].map(([e, t]) => `${e}:${t};`).join("")}}`;
}
function s(e) {
	return /^#[0-9a-f]{6}$/i.test(e);
}
var c = (e) => [
	1,
	3,
	5
].map((t) => parseInt(e.slice(t, t + 2), 16)), l = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`;
function u(e) {
	let [t, n, r] = c(e).map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function d(e, t) {
	let [n, r] = [u(e), u(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
function f(e, t = "#ffffff") {
	let n = c(e);
	for (; d(l(n), t) < 4.5 && n.some((e) => e > 0);) n = n.map((e) => Math.floor(e * .9));
	return l(n);
}
function p(e) {
	return d(e, "#ffffff") >= d(e, "#202020") ? "#ffffff" : "#202020";
}
function m(e, t = .9) {
	return l(c(e).map((e) => Math.round(e + (255 - e) * t)));
}
function h(e, t, n) {
	return l(c(e).map((e) => t === "#ffffff" ? Math.floor(e * (1 - n)) : Math.ceil(e + (255 - e) * n)));
}
function g(e, t, n) {
	let r = h(e, t, n);
	if (d(r, e) >= 1.05) return r;
	let i = h(e, t === "#ffffff" ? "#202020" : "#ffffff", n);
	return d(i, t) >= 4.5 ? i : r;
}
function _(e, t = p(e)) {
	let n = e;
	for (; d(n, t) < 4.5;) n = h(n, t, .1);
	return n;
}
//#endregion
//#region src/core/workflow.ts
var v = [
	{
		key: "open",
		label: n("To do", "vifee-visual-feedback"),
		isDefault: !0
	},
	{
		key: "in_progress",
		label: n("In progress", "vifee-visual-feedback")
	},
	{
		key: "verification",
		label: n("Needs review", "vifee-visual-feedback")
	},
	{
		key: "resolved",
		label: n("Done", "vifee-visual-feedback")
	},
	{
		key: "archived",
		label: n("Archived", "vifee-visual-feedback")
	}
], y = [
	{
		key: "low",
		label: n("Low", "vifee-visual-feedback")
	},
	{
		key: "normal",
		label: n("Normal", "vifee-visual-feedback"),
		isDefault: !0
	},
	{
		key: "high",
		label: n("High", "vifee-visual-feedback")
	},
	{
		key: "urgent",
		label: n("Urgent", "vifee-visual-feedback")
	}
], b = [
	{
		key: "bug",
		label: n("Bug", "vifee-visual-feedback"),
		color: "#dc2626"
	},
	{
		key: "task",
		label: n("Task", "vifee-visual-feedback"),
		color: "#0284c7",
		isDefault: !0
	},
	{
		key: "question",
		label: n("Question", "vifee-visual-feedback"),
		color: "#7c3aed"
	},
	{
		key: "idea",
		label: n("Idea", "vifee-visual-feedback"),
		color: "#a16207"
	}
], x = v, S = y, C = b, w = !0, T = null;
function E(e) {
	x = e.statuses?.length ? e.statuses : v, S = e.priorities?.length ? e.priorities : y, C = e.issueTypes?.length ? e.issueTypes : b, w = e.actor?.isManager ?? !0, T = e.settableStatuses ?? null;
}
function D() {
	return x;
}
function ee(e) {
	if (T === null) return w ? x.slice() : null;
	if (T.length === 0) return null;
	let t = T;
	return x.filter((n) => n.key === e || t.includes(n.key)).map((e) => t.includes(e.key) ? e : {
		...e,
		disabled: !0
	});
}
function te() {
	return S;
}
function O() {
	return C;
}
function k() {
	return (C.find((e) => e.isDefault) ?? C[0]).key;
}
function A() {
	return (x.find((e) => e.isDefault) ?? x[0]).key;
}
function j() {
	return (S.find((e) => e.isDefault) ?? S[0]).key;
}
function M(e) {
	let t = C.find((t) => t.key === e)?.color;
	if (!(!t || !s(t))) return {
		"--vifee-issue-type-color": t,
		"--vifee-issue-type-ink": f(t, m(t))
	};
}
function N(e) {
	return x.find((t) => t.key === e)?.label ?? e;
}
function P(e) {
	return S.find((t) => t.key === e)?.label ?? e;
}
function F(e) {
	return C.find((t) => t.key === e)?.label ?? e;
}
function I() {
	return w;
}
//#endregion
//#region src/ui/icon-button.tsx
function L({ label: n, icon: r, class: i = "", ...a }) {
	return /* @__PURE__ */ e("button", {
		...a,
		type: a.type ?? "button",
		class: `vifee-icon-button ${i}`.trim(),
		"aria-label": n,
		title: n,
		children: /* @__PURE__ */ e(t, { name: r })
	});
}
//#endregion
//#region src/anchors/legacy-anchor.ts
var R = [
	"data-testid",
	"data-cy",
	"data-test",
	"data-section",
	"data-block",
	"id"
];
function z(e, t) {
	let n = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0, 1), r = Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0, 1), i = Math.max(0, e + window.scrollX), a = Math.max(0, t + window.scrollY), o = document.elementFromPoint(e, t), s = {
		xPct: Z(i / n * 100),
		yPct: Z(a / r * 100)
	};
	if (!o || o === document.body || o === document.documentElement || H(o)) return {
		...s,
		elementSelector: null,
		elementXPath: null,
		elementXOffset: null,
		elementYOffset: null
	};
	let c = o.getBoundingClientRect();
	return c.width <= 0 || c.height <= 0 ? {
		...s,
		elementSelector: null,
		elementXPath: null,
		elementXOffset: null,
		elementYOffset: null
	} : {
		...s,
		elementSelector: V(o),
		elementXPath: W(o),
		elementXOffset: X((e - c.left) / c.width),
		elementYOffset: X((t - c.top) / c.height)
	};
}
function B(e) {
	let t = G(e.elementSelector), n = t ? null : K(e.elementXPath), r = t ?? n;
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
function V(e) {
	if (!e || H(e)) return null;
	let t = U(e);
	if (t) return t;
	let n = [], r = e;
	for (; r && r !== document.body;) {
		let e = U(r);
		n.unshift(e ?? ne(r));
		let t = n.join(" > ");
		if (q(t).length === 1) return t;
		if (e) break;
		r = r.parentElement;
	}
	return n.join(" > ") || "body";
}
function H(e) {
	let t = e.getRootNode();
	return t instanceof ShadowRoot && (t.host.id === "vifee-widget-root" || t.host.hasAttribute("data-vifee-owned")) ? !0 : !!e.closest("#vifee-widget-root, [data-vifee-owned=\"true\"]");
}
function U(e) {
	for (let t of R) {
		let n = e.getAttribute(t);
		if (n) return t === "id" ? `#${J(n)}` : `${e.tagName.toLowerCase()}[${t}="${Y(n)}"]`;
	}
	return null;
}
function ne(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement ? Array.from(e.parentElement.children).filter((t) => t.tagName === e.tagName) : [];
	return n.length <= 1 ? t : `${t}:nth-of-type(${n.indexOf(e) + 1})`;
}
function W(e) {
	let t = [], n = e;
	for (; n;) {
		let e = 1, r = n.previousElementSibling;
		for (; r;) r.tagName === n.tagName && (e += 1), r = r.previousElementSibling;
		t.unshift(`${n.tagName.toLowerCase()}[${e}]`), n = n.parentElement;
	}
	return `/${t.join("/")}`;
}
function G(e) {
	if (!e) return null;
	try {
		return document.querySelector(e);
	} catch {
		return null;
	}
}
function K(e) {
	if (!e) return null;
	try {
		let t = document.evaluate(e, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
		return t instanceof Element ? t : null;
	} catch {
		return null;
	}
}
function q(e) {
	try {
		return Array.from(document.querySelectorAll(e));
	} catch {
		return [];
	}
}
function J(e) {
	let t = globalThis.CSS?.escape;
	return t ? t(e) : e.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
}
function Y(e) {
	return e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}
function X(e) {
	return Math.min(1, Math.max(0, e));
}
function Z(e) {
	return Math.min(100, Math.max(0, e));
}
//#endregion
//#region src/shared/markdown/render.ts
var re = /^```[^\n]*\n([\s\S]*?)^```$/gm, ie = /\[([^[\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, ae = /@\[([^[\]\n]+)\]\(mention:([A-Za-z0-9-]{1,64})\)/g, oe = /\*\*([^*\n]+)\*\*/g, se = /\*([^*\n]+)\*/g, Q = /`([^`\n]+)`/g, ce = /^- (.*)$/, le = /^\d+\. (.*)$/, ue = /^\u0000(\d+)\u0000$/, de = /\x01(\d+)\x01/g;
function $(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function fe(e) {
	let t = e.replace(/\r\n/g, "\n"), n = [], r = t.replace(re, (e, t) => {
		let r = t.endsWith("\n") ? t.slice(0, -1) : t, i = `\u0000${n.length}\u0000`;
		return n.push(`<pre><code>${$(r)}</code></pre>`), `\n${i}\n`;
	});
	r = $(r), r = r.replace(ae, "<span class=\"vifee-mention\" data-mention-id=\"$2\">@$1</span>");
	let i = [];
	r = r.replace(ie, (e, t, n) => {
		if (/["']/.test(n)) return e;
		let r = `\x01${i.length}\x01`;
		return i.push(n), `<a href="${r}" rel="nofollow noopener">${t}</a>`;
	}), r = r.replace(oe, "<strong>$1</strong>"), r = r.replace(se, "<em>$1</em>"), r = r.replace(Q, "<code>$1</code>"), r = r.replace(de, (e, t) => i[Number(t)]);
	let a = [], o = null, s = [], c = () => {
		s.length > 0 && (a.push(`<p>${s.join("<br>")}</p>`), s = []);
	}, l = () => {
		o &&= (a.push(`<${o.tag}>${o.items.map((e) => `<li>${e}</li>`).join("")}</${o.tag}>`), null);
	};
	for (let e of r.split("\n")) {
		let t = e.trim();
		if (t === "") {
			c(), l();
			continue;
		}
		let r = ue.exec(t);
		if (r) {
			c(), l(), a.push(n[Number(r[1])]);
			continue;
		}
		let i = ce.exec(t);
		if (i) {
			c(), (!o || o.tag !== "ul") && (l(), o = {
				tag: "ul",
				items: []
			}), o.items.push(i[1]);
			continue;
		}
		let u = le.exec(t);
		if (u) {
			c(), (!o || o.tag !== "ol") && (l(), o = {
				tag: "ol",
				items: []
			}), o.items.push(u[1]);
			continue;
		}
		l(), s.push(t);
	}
	return c(), l(), a.join("");
}
//#endregion
export { te as _, L as a, o as b, A as c, F as d, M as f, O as g, N as h, B as i, E as l, ee as m, z as n, k as o, P as p, H as r, j as s, fe as t, I as u, D as v, i as x, a as y };
