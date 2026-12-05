import { n as e, t } from "./icons-DaDMbNWK.js";
import { t as n } from "./i18n-BqCdTz5j.js";
//#region src/ui/icon-button.tsx
function r({ label: n, icon: r, class: i = "", ...a }) {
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
//#region src/shared/markdown/render.ts
var i = /^```[^\n]*\n([\s\S]*?)^```$/gm, a = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, o = /\*\*([^*\n]+)\*\*/g, s = /\*([^*\n]+)\*/g, c = /`([^`\n]+)`/g, l = /^- (.*)$/, u = /^\d+\. (.*)$/, d = /^\u0000(\d+)\u0000$/, f = /\x01(\d+)\x01/g;
function p(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function m(e) {
	let t = e.replace(/\r\n/g, "\n"), n = [], r = t.replace(i, (e, t) => {
		let r = t.endsWith("\n") ? t.slice(0, -1) : t, i = `\u0000${n.length}\u0000`;
		return n.push(`<pre><code>${p(r)}</code></pre>`), `\n${i}\n`;
	});
	r = p(r);
	let m = [];
	r = r.replace(a, (e, t, n) => {
		if (/["']/.test(n)) return e;
		let r = `\x01${m.length}\x01`;
		return m.push(n), `<a href="${r}" rel="nofollow noopener">${t}</a>`;
	}), r = r.replace(o, "<strong>$1</strong>"), r = r.replace(s, "<em>$1</em>"), r = r.replace(c, "<code>$1</code>"), r = r.replace(f, (e, t) => m[Number(t)]);
	let h = [], g = null, _ = [], v = () => {
		_.length > 0 && (h.push(`<p>${_.join("<br>")}</p>`), _ = []);
	}, y = () => {
		g &&= (h.push(`<${g.tag}>${g.items.map((e) => `<li>${e}</li>`).join("")}</${g.tag}>`), null);
	};
	for (let e of r.split("\n")) {
		let t = e.trim();
		if (t === "") {
			v(), y();
			continue;
		}
		let r = d.exec(t);
		if (r) {
			v(), y(), h.push(n[Number(r[1])]);
			continue;
		}
		let i = l.exec(t);
		if (i) {
			v(), (!g || g.tag !== "ul") && (y(), g = {
				tag: "ul",
				items: []
			}), g.items.push(i[1]);
			continue;
		}
		let a = u.exec(t);
		if (a) {
			v(), (!g || g.tag !== "ol") && (y(), g = {
				tag: "ol",
				items: []
			}), g.items.push(a[1]);
			continue;
		}
		y(), _.push(t);
	}
	return v(), y(), h.join("");
}
//#endregion
//#region src/core/workflow.ts
var h = [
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
], g = [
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
], _ = [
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
], v = h, y = g, b = _;
function x(e) {
	v = e.statuses?.length ? e.statuses : h, y = e.priorities?.length ? e.priorities : g, b = e.issueTypes?.length ? e.issueTypes : _;
}
function S() {
	return v;
}
function C() {
	return y;
}
function w() {
	return b;
}
function T() {
	return (b.find((e) => e.isDefault) ?? b[0]).key;
}
function E() {
	return (v.find((e) => e.isDefault) ?? v[0]).key;
}
function D() {
	return (y.find((e) => e.isDefault) ?? y[0]).key;
}
function O(e) {
	let t = b.find((t) => t.key === e)?.color;
	return t ? { "--vifee-issue-type-color": t } : void 0;
}
function k(e) {
	return y.find((t) => t.key === e)?.label ?? e;
}
function A(e) {
	return b.find((t) => t.key === e)?.label ?? e;
}
//#endregion
export { A as a, w as c, m as d, r as f, x as i, C as l, D as n, O as o, E as r, k as s, T as t, S as u };
