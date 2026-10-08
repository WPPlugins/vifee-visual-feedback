//#region src/features/comments/composer-text.ts
var e = 1e4;
function t(t) {
	return t >= e;
}
function n(e) {
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t : e.ownerDocument ?? e;
}
function r(e) {
	let t = n(e);
	return typeof t.getSelection == "function" ? t.getSelection() : t.defaultView?.getSelection() ?? null;
}
function i(e, t) {
	let n = r(t.startContainer) ?? e.defaultView?.getSelection() ?? null;
	n && (n.removeAllRanges(), n.addRange(t));
}
function a(e, t) {
	let n = e.ownerDocument, a = r(e);
	if (!a || a.rangeCount === 0) return null;
	let o = a.getRangeAt(0);
	if (!e.contains(o.commonAncestorContainer)) return null;
	o.deleteContents();
	let s = n.createTextNode(t);
	return o.insertNode(s), o.collapse(!1), i(n, o), s;
}
//#endregion
export { t as a, r as i, a as n, i as r, e as t };
