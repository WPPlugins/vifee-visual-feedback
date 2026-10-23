function e(e, t, n) {
	return new Promise((r) => e.toBlob(r, t, n));
}
async function t(t) {
	let n = await e(t, "image/webp", .86);
	if (n?.type === "image/webp") return n;
	let r = n?.type === "image/png" ? n : await e(t, "image/png");
	if (!r || r.size <= 5242880) return r;
	let i = document.createElement("canvas");
	i.width = t.width, i.height = t.height;
	let a = i.getContext("2d");
	return a ? (a.fillStyle = "#ffffff", a.fillRect(0, 0, i.width, i.height), a.drawImage(t, 0, 0), e(i, "image/jpeg", .86)) : r;
}
//#endregion
export { t };
