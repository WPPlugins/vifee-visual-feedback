import { n as e, t } from "./icons-DOUpQQtC.js";
import { t as n } from "./i18n-BqCdTz5j.js";
import { a as r, i, n as a } from "./composer-text-DmsnrAA0.js";
//#region src/features/comments/composer-toolbar.tsx
var o = 3, s = [
	"P",
	"DIV",
	"PRE"
];
function c(e, t, n) {
	let r = e.nodeType === o ? e.parentNode : e;
	for (; r && r !== t;) {
		if (r.nodeType === 1 && n.includes(r.tagName)) return r;
		r = r.parentNode;
	}
	return null;
}
function l(e, t, n) {
	let r = n.createElement(e);
	r.appendChild(t.extractContents()), t.insertNode(r);
	let a = n.createRange();
	a.selectNodeContents(r), i(n, a);
}
function u(e, t) {
	let n = e.parentNode;
	if (!n) return;
	let r = Array.prototype.indexOf.call(n.childNodes, e), a = e.firstChild, o = e.lastChild;
	for (; e.firstChild;) n.insertBefore(e.firstChild, e);
	e.remove();
	let s = t.createRange();
	a && o ? (s.setStartBefore(a), s.setEndAfter(o)) : (s.setStart(n, Math.max(r, 0)), s.collapse(!0)), i(t, s);
}
function d(e, t, n, r) {
	let i = c(t.commonAncestorContainer, n, [e.toUpperCase()]);
	i ? u(i, r) : l(e, t, r);
}
function f(e, t) {
	let n = t;
	for (; n && n.parentNode !== e;) n = n.parentNode;
	if (!n || n.nodeType !== 1) return null;
	let r = n;
	return s.includes(r.tagName) ? r : null;
}
function p(e, t) {
	let n = f(e, t.startContainer), r = f(e, t.endContainer);
	if (!n || !r) return [];
	let i = [], a = n;
	for (; a && (s.includes(a.tagName) && i.push(a), a !== r);) a = a.nextElementSibling;
	return i;
}
function m(e, t) {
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
function h(e, t, n) {
	let r = n.createElement(t);
	e[0].parentNode?.insertBefore(r, e[0]);
	for (let t of e) {
		for (let e of m(t, n)) {
			let t = n.createElement("li");
			t.appendChild(e), r.appendChild(t);
		}
		t.remove();
	}
	let a = n.createRange();
	a.selectNodeContents(r), i(n, a);
}
function g(e, t) {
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
function _(e, t, n) {
	let r = n.createElement(t);
	for (; e.firstChild;) r.appendChild(e.firstChild);
	e.parentNode?.replaceChild(r, e);
	let a = n.createRange();
	a.selectNodeContents(r), i(n, a);
}
function v(e, t) {
	let n = t.ownerDocument, i = r(t);
	if (!i || i.rangeCount === 0 || !t.contains(i.anchorNode)) return;
	let a = i.getRangeAt(0), o = c(a.commonAncestorContainer, t, ["UL", "OL"]);
	if (o) {
		o.tagName.toLowerCase() === e ? g(o, n) : _(o, e, n);
		return;
	}
	let s = p(t, a);
	s.length > 0 && h(s, e, n);
}
function y(e) {
	let t = a(e);
	if (!t) return;
	let r = window.prompt(n("Link URL", "vifee-visual-feedback"));
	if (!r || !/^https?:\/\//i.test(r)) return;
	let o = e.ownerDocument, s = o.createElement("a");
	if (s.setAttribute("href", r), t.collapsed) {
		s.textContent = r, t.insertNode(s);
		let e = o.createRange();
		e.setStartAfter(s), e.collapse(!0), i(o, e);
		return;
	}
	s.appendChild(t.extractContents()), t.insertNode(s);
	let c = o.createRange();
	c.selectNodeContents(s), i(o, c);
}
function b(e, t) {
	return {
		label: e,
		run: (e) => {
			let n = a(e);
			n && d(t, n, e, e.ownerDocument);
		}
	};
}
var x = [
	{
		...b(n("Bold", "vifee-visual-feedback"), "strong"),
		glyph: "B",
		glyphClass: "bold"
	},
	{
		...b(n("Italic", "vifee-visual-feedback"), "em"),
		glyph: "I",
		glyphClass: "italic"
	},
	{
		...b(n("Inline code", "vifee-visual-feedback"), "code"),
		icon: "code"
	},
	{
		label: n("Link", "vifee-visual-feedback"),
		icon: "link",
		run: y
	},
	{
		label: n("List", "vifee-visual-feedback"),
		icon: "list",
		run: (e) => v("ul", e)
	},
	{
		label: n("Ordered list", "vifee-visual-feedback"),
		icon: "list-ordered",
		run: (e) => v("ol", e)
	}
];
function S({ editor: r, onEdit: i }) {
	let a = (e) => {
		let t = r.current;
		t && (e.run(t), t.focus(), i());
	};
	return /* @__PURE__ */ e("div", {
		class: "vifee-composer-toolbar",
		role: "toolbar",
		"aria-label": n("Formatting", "vifee-visual-feedback"),
		children: x.map((n) => /* @__PURE__ */ e("button", {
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
export { S as ComposerToolbar };
