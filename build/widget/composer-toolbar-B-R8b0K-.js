import { n as e, t } from "./icons-DOUpQQtC.js";
import { t as n } from "./i18n-BqCdTz5j.js";
import { i as r, r as i } from "./composer-text-BMWzlrX2.js";
//#region src/features/comments/composer-toolbar.tsx
var a = 3, o = [
	"P",
	"DIV",
	"PRE"
];
function s(e, t, n) {
	return e && t ? "shadow-root" : e && n ? "composed-ranges" : "document-fallback";
}
function c(e, t) {
	let n = t.startContainer, r = t.endContainer;
	if (!n || !r) return null;
	try {
		let i = e.createRange();
		return i.setStart(n, t.startOffset), i.setEnd(r, t.endOffset), i;
	} catch {
		return null;
	}
}
function l(e, t) {
	let n = e.getRootNode();
	if (!(n instanceof ShadowRoot)) return null;
	let r = t;
	if (typeof r.getComposedRanges != "function") return null;
	let i = r.getComposedRanges({ shadowRoots: [n] })[0];
	if (!i) return null;
	let a = c(e.ownerDocument, i);
	return a && e.contains(a.commonAncestorContainer) ? a : null;
}
function u(e) {
	let t = e.getRootNode(), n = t instanceof ShadowRoot, i = t, a = s(n, n && typeof i.getSelection == "function", typeof e.ownerDocument.getSelection()?.getComposedRanges == "function"), o;
	if (o = a === "shadow-root" ? i.getSelection() : r(e), !o || o.rangeCount === 0) return null;
	if (a === "composed-ranges") return l(e, o);
	let c = o.getRangeAt(0);
	return e.contains(c.commonAncestorContainer) ? c : null;
}
function d(e, t, n) {
	let r = e.nodeType === a ? e.parentNode : e;
	for (; r && r !== t;) {
		if (r.nodeType === 1 && n.includes(r.tagName)) return r;
		r = r.parentNode;
	}
	return null;
}
function f(e, t, n) {
	let r = n.createElement(e);
	r.appendChild(t.extractContents()), t.insertNode(r);
	let a = n.createRange();
	a.selectNodeContents(r), i(n, a);
}
function p(e, t) {
	let n = e.parentNode;
	if (!n) return;
	let r = Array.prototype.indexOf.call(n.childNodes, e), a = e.firstChild, o = e.lastChild;
	for (; e.firstChild;) n.insertBefore(e.firstChild, e);
	e.remove();
	let s = t.createRange();
	a && o ? (s.setStartBefore(a), s.setEndAfter(o)) : (s.setStart(n, Math.max(r, 0)), s.collapse(!0)), i(t, s);
}
function m(e, t, n, r) {
	let i = d(t.commonAncestorContainer, n, [e.toUpperCase()]);
	i ? p(i, r) : f(e, t, r);
}
function h(e, t) {
	let n = t;
	for (; n && n.parentNode !== e;) n = n.parentNode;
	if (!n || n.nodeType !== 1) return null;
	let r = n;
	return o.includes(r.tagName) ? r : null;
}
function g(e, t) {
	let n = h(e, t.startContainer), r = h(e, t.endContainer);
	if (!n || !r) return [];
	let i = [], a = n;
	for (; a && (o.includes(a.tagName) && i.push(a), a !== r);) a = a.nextElementSibling;
	return i;
}
function _(e, t) {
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
function v(e, t, n) {
	let r = n.createElement(t);
	e[0].parentNode?.insertBefore(r, e[0]);
	for (let t of e) {
		for (let e of _(t, n)) {
			let t = n.createElement("li");
			t.appendChild(e), r.appendChild(t);
		}
		t.remove();
	}
	let a = n.createRange();
	a.selectNodeContents(r), i(n, a);
}
function y(e, t) {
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
	let a = t.createRange();
	a.setStartBefore(r[0]), a.setEndAfter(r[r.length - 1]), i(t, a);
}
function b(e, t, n) {
	let r = n.createElement(t);
	for (; e.firstChild;) r.appendChild(e.firstChild);
	e.parentNode?.replaceChild(r, e);
	let a = n.createRange();
	a.selectNodeContents(r), i(n, a);
}
function x(e, t) {
	let n = t.ownerDocument, i = r(t);
	if (!i || i.rangeCount === 0 || !t.contains(i.anchorNode)) return;
	let a = i.getRangeAt(0), o = d(a.commonAncestorContainer, t, ["UL", "OL"]);
	if (o) {
		o.tagName.toLowerCase() === e ? y(o, n) : b(o, e, n);
		return;
	}
	let s = g(t, a);
	s.length > 0 && v(s, e, n);
}
function S(e) {
	let t = u(e);
	if (!t) return;
	let r = window.prompt(n("Link URL", "vifee-visual-feedback"));
	if (!r || !/^https?:\/\//i.test(r)) return;
	let a = e.ownerDocument, o = a.createElement("a");
	if (o.setAttribute("href", r), t.collapsed) {
		o.textContent = r, t.insertNode(o);
		let e = a.createRange();
		e.setStartAfter(o), e.collapse(!0), i(a, e);
		return;
	}
	o.appendChild(t.extractContents()), t.insertNode(o);
	let s = a.createRange();
	s.selectNodeContents(o), i(a, s);
}
function C(e, t) {
	return {
		label: e,
		run: (e) => {
			let n = u(e);
			n && m(t, n, e, e.ownerDocument);
		}
	};
}
var w = [
	{
		...C(n("Bold", "vifee-visual-feedback"), "strong"),
		glyph: "B",
		glyphClass: "bold"
	},
	{
		...C(n("Italic", "vifee-visual-feedback"), "em"),
		glyph: "I",
		glyphClass: "italic"
	},
	{
		...C(n("Inline code", "vifee-visual-feedback"), "code"),
		icon: "code"
	},
	{
		label: n("Link", "vifee-visual-feedback"),
		icon: "link",
		run: S
	},
	{
		label: n("List", "vifee-visual-feedback"),
		icon: "list",
		run: (e) => x("ul", e)
	},
	{
		label: n("Ordered list", "vifee-visual-feedback"),
		icon: "list-ordered",
		run: (e) => x("ol", e)
	}
];
function T({ editor: r, onEdit: i }) {
	let a = (e) => {
		let t = r.current;
		t && (e.run(t), t.focus(), i());
	};
	return /* @__PURE__ */ e("div", {
		class: "vifee-composer-toolbar",
		role: "toolbar",
		"aria-label": n("Formatting", "vifee-visual-feedback"),
		children: w.map((n) => /* @__PURE__ */ e("button", {
			type: "button",
			class: "vifee-composer-toolbar__button",
			"aria-label": n.label,
			title: n.label,
			onMouseDown: (e) => e.preventDefault(),
			onClick: () => a(n),
			children: n.icon ? /* @__PURE__ */ e(t, {
				name: n.icon,
				size: 14
			}) : /* @__PURE__ */ e("span", {
				class: `vifee-composer-toolbar__glyph vifee-composer-toolbar__glyph--${n.glyphClass}`,
				"aria-hidden": "true",
				children: n.glyph
			})
		}, n.label))
	});
}
//#endregion
export { T as ComposerToolbar };
