//#region src/shared/canvas.ts
var e = 5242880, t = 12e6;
function n(e, t, n) {
	return new Promise((r) => e.toBlob(r, t, n));
}
async function r(e) {
	let t = await i(e, "image/webp");
	if (t?.type === "image/webp") return t;
	let r = t?.type === "image/png" ? t : await n(e, "image/png");
	if (!r || r.size <= 5242880) return r;
	let a = document.createElement("canvas");
	a.width = e.width, a.height = e.height;
	let o = a.getContext("2d");
	return o ? (o.fillStyle = "#ffffff", o.fillRect(0, 0, a.width, a.height), o.drawImage(e, 0, 0), i(a, "image/jpeg")) : r;
}
async function i(e, t) {
	let r = null;
	for (let i of [
		.86,
		.7,
		.5,
		.3
	]) if (r = await n(e, t, i), !r || r.type !== t || r.size <= 5242880) break;
	return r;
}
//#endregion
export { e as n, r, t };
