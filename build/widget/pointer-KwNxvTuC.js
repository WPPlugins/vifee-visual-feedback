//#region src/core/pointer.ts
function e() {
	return window.matchMedia?.("(pointer: coarse)").matches ?? !1;
}
//#endregion
export { e as t };
