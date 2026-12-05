//#region src/features/comments/composer-text.ts
var e = 1e4;
function t(t) {
	return t >= e;
}
function n(e) {
	let t = e.getRootNode();
	return typeof t.getSelection == "function" ? t.getSelection() : (e.ownerDocument ?? e).defaultView?.getSelection() ?? null;
}
function r(e, t) {
	let r = n(t.startContainer) ?? e.defaultView?.getSelection() ?? null;
	r && (r.removeAllRanges(), r.addRange(t));
}
function i(e, t, n) {
	return e && t ? "shadow-root" : e && n ? "composed-ranges" : "document-fallback";
}
function a(e, t) {
	let n = t.startContainer, r = t.endContainer;
	if (!n || !r) return null;
	try {
		let i = e.createRange();
		return i.setStart(n, t.startOffset), i.setEnd(r, t.endOffset), i;
	} catch {
		return null;
	}
}
function o(e, t) {
	let n = e.getRootNode();
	if (!(n instanceof ShadowRoot)) return null;
	let r = t;
	if (typeof r.getComposedRanges != "function") return null;
	let i = r.getComposedRanges({ shadowRoots: [n] })[0];
	if (!i) return null;
	let o = a(e.ownerDocument, i);
	return o && e.contains(o.commonAncestorContainer) ? o : null;
}
function s(e) {
	let t = e.getRootNode(), r = t instanceof ShadowRoot, a = t, s = i(r, r && typeof a.getSelection == "function", typeof e.ownerDocument.getSelection()?.getComposedRanges == "function"), c;
	if (c = s === "shadow-root" ? a.getSelection() : n(e), !c || c.rangeCount === 0) return null;
	if (s === "composed-ranges") return o(e, c);
	let l = c.getRangeAt(0);
	return e.contains(l.commonAncestorContainer) ? l : null;
}
function c(e, t) {
	let n = e.ownerDocument, i = s(e);
	if (!i) return null;
	i.deleteContents();
	let a = n.createTextNode(t);
	return i.insertNode(a), i.collapse(!1), r(n, i), a;
}
//#endregion
export { n as a, r as i, s as n, t as o, c as r, e as t };
