import { i as e, o as t } from "./hooks.module-CwpmD7DF.js";
import { t as n } from "./i18n-Brv26ETy.js";
import { n as r, t as i } from "./icons-P4pw8tLs.js";
import { i as a, n as o } from "./composer-text-DErrRKjr.js";
//#region src/features/comments/composer-toolbar.tsx
var s = 3, c = [
	"P",
	"DIV",
	"PRE"
], l = "p,div,pre,ul,ol,li", u = {
	strong: "strong,b",
	em: "em,i",
	code: "code",
	a: "a"
};
function d(e, t, n) {
	let r = e.nodeType === s ? e.parentNode : e;
	for (; r && r !== t;) {
		if (r.nodeType === 1 && n.includes(r.tagName)) return r;
		r = r.parentNode;
	}
	return null;
}
function f(e) {
	return e.cloneContents().querySelector(l) !== null;
}
function p(e, t, n) {
	let r = t === "code" ? "pre,[data-mention-id]" : "pre,code,[data-mention-id]", i = n.createTreeWalker(e.commonAncestorContainer, NodeFilter.SHOW_TEXT), a = [];
	for (; i.nextNode();) {
		let t = i.currentNode;
		if (!e.intersectsNode(t) || t.parentElement?.closest(r)) continue;
		let n = t === e.startContainer ? e.startOffset : 0, o = t === e.endContainer ? e.endOffset : t.length;
		t.data.slice(n, o).trim() !== "" && a.push({
			text: t,
			start: n,
			end: o
		});
	}
	return a;
}
function m(e, t, n) {
	let r = e.tagName.toLowerCase(), i = p(t, r, n);
	if (i.length === 0) return;
	let o = n.createRange();
	i.forEach(({ text: t, start: n, end: i }, a) => {
		let s = t, c = n, l = i;
		if (!t.parentElement?.closest(u[r])) {
			s = n > 0 ? t.splitText(n) : t, i - n < s.length && s.splitText(i - n);
			let r = e.cloneNode(!1);
			s.parentNode?.insertBefore(r, s), r.appendChild(s), c = 0, l = i - n;
		}
		a === 0 && o.setStart(s, c), o.setEnd(s, l);
	}), a(n, o);
}
function h(e, t, n) {
	let r = n.createElement(e);
	if (f(t)) {
		m(r, t, n);
		return;
	}
	if (t.collapsed) {
		let e = n.createTextNode("​");
		r.appendChild(e), t.insertNode(r);
		let i = n.createRange();
		i.setStart(e, 1), i.collapse(!0), a(n, i);
		return;
	}
	r.appendChild(t.extractContents()), t.insertNode(r);
	let i = n.createRange();
	i.selectNodeContents(r), a(n, i);
}
function g(e, t) {
	let n = e.parentNode;
	if (!n) return;
	let r = Array.prototype.indexOf.call(n.childNodes, e), i = e.firstChild, o = e.lastChild;
	for (; e.firstChild;) n.insertBefore(e.firstChild, e);
	e.remove();
	let s = t.createRange();
	i && o ? (s.setStartBefore(i), s.setEndAfter(o)) : (s.setStart(n, Math.max(r, 0)), s.collapse(!0)), a(t, s);
}
var _ = /​/g;
function v(e, t, n) {
	let r = n.createRange();
	return r.setStart(e.endContainer, e.endOffset), r.setEndAfter(t.lastChild ?? t), r.toString().replace(_, "") === "";
}
function y(e, t) {
	let n = t.createTextNode("​");
	e.after(n), (e.textContent ?? "").replace(_, "") === "" && e.remove();
	let r = t.createRange();
	r.setStart(n, 1), r.collapse(!0), a(t, r);
}
function b(e, t, n, r) {
	let i = d(t.commonAncestorContainer, n, [e.toUpperCase()]);
	if (i) {
		t.collapsed && v(t, i, r) ? y(i, r) : g(i, r);
		return;
	}
	if (f(t)) {
		let n = p(t, e, r), i = n.map(({ text: t }) => t.parentElement?.closest(u[e]));
		if (n.length > 0 && i.every(Boolean)) {
			new Set(i).forEach((e) => g(e, r));
			let e = r.createRange();
			e.setStart(n[0].text, n[0].start), e.setEnd(n[n.length - 1].text, n[n.length - 1].end), a(r, e);
			return;
		}
	}
	h(e, t, r);
}
function x(e, t, n) {
	if (t === e) return e.childNodes[Math.min(n, e.childNodes.length - 1)];
	let r = t;
	for (; r.parentNode !== e;) r = r.parentNode;
	return r;
}
var S = (e) => !e.matches?.(l);
function C(e, t, n) {
	e.firstChild || e.append(n.createElement("br"));
	let r = Array.from(e.childNodes), i = r.indexOf(x(e, t.startContainer, t.startOffset)), a = t.collapsed ? i : r.indexOf(x(e, t.endContainer, t.endOffset - 1));
	for (; i > 0 && S(r[i]) && S(r[i - 1]);) i--;
	for (; a < r.length - 1 && S(r[a]) && S(r[a + 1]);) a++;
	let o = [], s = null;
	for (let t of r.slice(i, a + 1)) {
		if (S(t)) {
			s || (s = n.createElement("div"), e.insertBefore(s, t), o.push(s)), s.appendChild(t);
			continue;
		}
		s = null, c.includes(t.tagName) && o.push(t);
	}
	return o;
}
function w(e, t) {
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
function T(e, t, n) {
	let r = n.createElement(t);
	e[0].parentNode?.insertBefore(r, e[0]);
	for (let t of e) {
		for (let e of w(t, n)) {
			let t = n.createElement("li");
			t.appendChild(e), r.appendChild(t);
		}
		t.remove();
	}
	let i = n.createRange();
	i.selectNodeContents(r), a(n, i);
}
function E(e, t) {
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
	i.setStartBefore(r[0]), i.setEndAfter(r[r.length - 1]), a(t, i);
}
function D(e, t, n) {
	let r = n.createElement(t);
	for (; e.firstChild;) r.appendChild(e.firstChild);
	e.parentNode?.replaceChild(r, e);
	let i = n.createRange();
	i.selectNodeContents(r), a(n, i);
}
function O(e, t) {
	let n = t.ownerDocument, r = o(t);
	if (!r) return;
	let i = d(r.commonAncestorContainer, t, ["UL", "OL"]);
	if (i) {
		i.tagName.toLowerCase() === e ? E(i, n) : D(i, e, n);
		return;
	}
	let a = C(t, r, n);
	a.length > 0 && T(a, e, n);
}
function k(e) {
	let t = o(e);
	if (!t) return;
	let r = window.prompt(n("Link URL", "vifee-visual-feedback"));
	if (!r || !/^https?:\/\//i.test(r)) return;
	let i = e.ownerDocument, s = i.createElement("a");
	if (s.setAttribute("href", r), t.collapsed) {
		s.textContent = r, t.insertNode(s);
		let e = i.createRange();
		e.setStartAfter(s), e.collapse(!0), a(i, e);
		return;
	}
	if (f(t)) {
		m(s, t, i);
		return;
	}
	s.appendChild(t.extractContents()), t.insertNode(s);
	let c = i.createRange();
	c.selectNodeContents(s), a(i, c);
}
function A(e, t) {
	return {
		label: e,
		tags: u[t].toUpperCase().split(","),
		run: (e) => {
			let n = o(e);
			n && b(t, n, e, e.ownerDocument);
		}
	};
}
var j = [
	{
		...A(n("Bold", "vifee-visual-feedback"), "strong"),
		glyph: "B",
		glyphClass: "bold"
	},
	{
		...A(n("Italic", "vifee-visual-feedback"), "em"),
		glyph: "I",
		glyphClass: "italic"
	},
	{
		...A(n("Inline code", "vifee-visual-feedback"), "code"),
		icon: "code"
	},
	{
		label: n("Link", "vifee-visual-feedback"),
		icon: "link",
		run: k
	},
	{
		label: n("List", "vifee-visual-feedback"),
		icon: "list",
		tags: ["UL"],
		run: (e) => O("ul", e)
	},
	{
		label: n("Ordered list", "vifee-visual-feedback"),
		icon: "list-ordered",
		tags: ["OL"],
		run: (e) => O("ol", e)
	}
];
function M(e) {
	let t = e && o(e);
	return !e || !t ? "" : j.filter((n) => n.tags && d(t.startContainer, e, n.tags)).map((e) => e.label).join("|");
}
function N({ editor: a, onEdit: o }) {
	let [s, c] = e(""), l = () => c(M(a.current));
	t(() => {
		let e = a.current?.ownerDocument;
		return e?.addEventListener("selectionchange", l), () => e?.removeEventListener("selectionchange", l);
	}, []);
	let u = s.split("|"), d = (e) => {
		let t = a.current;
		t && (e.run(t), t.focus(), o(), l());
	};
	return /* @__PURE__ */ r("div", {
		class: "vifee-composer-toolbar",
		role: "toolbar",
		"aria-label": n("Formatting", "vifee-visual-feedback"),
		children: j.map((e) => /* @__PURE__ */ r("button", {
			type: "button",
			class: "vifee-composer-toolbar__button",
			"aria-label": e.label,
			"aria-pressed": e.tags ? u.includes(e.label) : void 0,
			title: e.label,
			onMouseDown: (e) => e.preventDefault(),
			onClick: () => d(e),
			children: e.icon ? /* @__PURE__ */ r(i, {
				name: e.icon,
				size: 14
			}) : /* @__PURE__ */ r("span", {
				class: `vifee-composer-toolbar__glyph vifee-composer-toolbar__glyph--${e.glyphClass}`,
				"aria-hidden": "true",
				children: e.glyph
			})
		}, e.label))
	});
}
//#endregion
export { N as ComposerToolbar };
