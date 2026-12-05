//#region src/features/attachments/burn-pin.ts
function e(e, n, r) {
	let i = e.getContext("2d");
	if (!i) return;
	let a = e.width / document.documentElement.clientWidth, o = e.width * n.x / 100, s = e.height * n.y / 100, c = document.getElementById("vifee-widget-root"), l = c ? getComputedStyle(c) : null, u = l?.getPropertyValue(`--vifee-priority-${r}-dot`).trim() || l?.getPropertyValue("--vifee-brand").trim() || "#1b1c20";
	i.save(), i.setTransform(1, 0, 0, 1, 0, 0), i.shadowColor = "rgba(18, 19, 22, 0.25)", i.shadowBlur = 6 * a, i.shadowOffsetY = 2 * a, t(i, o, s, 16 * a, "#202020"), i.shadowColor = "transparent", t(i, o, s, 14 * a, "#ffffff"), t(i, o, s, 12 * a, u), i.restore();
}
function t(e, t, n, r, i) {
	e.beginPath(), e.arc(t, n, r, 0, Math.PI * 2), e.fillStyle = i, e.fill();
}
//#endregion
export { e as paintPin };
