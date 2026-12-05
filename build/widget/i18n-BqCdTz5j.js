//#region src/core/i18n.ts
function e(e, ...t) {
	let n = 0;
	return e.replace(/%[sd]/g, () => String(t[n++] ?? ""));
}
var t = {
	__: (e) => e,
	_n: (e, t, n) => n === 1 ? e : t,
	_x: (e) => e,
	sprintf: e
}, n = t;
function r(e) {
	n = e ?? t;
}
function i(e, t) {
	return n.__(e, t);
}
function a(e, ...t) {
	return n.sprintf(e, ...t);
}
//#endregion
export { a as i, e as n, r, i as t };
