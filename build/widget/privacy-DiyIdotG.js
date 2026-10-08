//#region src/core/privacy.ts
var e = {
	maskFields: !0,
	maskText: !1,
	maskSelectors: []
}, t = e;
function n(n) {
	t = {
		...e,
		...n
	};
}
function r() {
	return t;
}
//#endregion
export { r as n, n as t };
