import { t as e } from "./i18n-BqCdTz5j.js";
import { t } from "./canvas-B0xeTW9-.js";
//#region src/features/screenshot/burn-pin.ts
async function n(n, i, a) {
	let o = await createImageBitmap(n), s = document.createElement("canvas");
	s.width = o.width, s.height = o.height;
	let c = s.getContext("2d");
	if (!c) throw Error(e("The browser does not support image processing.", "vifee-visual-feedback"));
	c.drawImage(o, 0, 0), o.close();
	let l = s.width / document.documentElement.clientWidth, u = s.width * i.x / 100, d = s.height * i.y / 100, f = document.getElementById("vifee-widget-root"), p = f ? getComputedStyle(f) : null, m = p?.getPropertyValue(`--vifee-priority-${a}-dot`).trim() || p?.getPropertyValue("--vifee-brand").trim() || "#ff8800";
	c.shadowColor = "rgba(18, 19, 22, 0.25)", c.shadowBlur = 6 * l, c.shadowOffsetY = 2 * l, r(c, u, d, 16 * l, "#202020"), c.shadowColor = "transparent", r(c, u, d, 14 * l, "#ffffff"), r(c, u, d, 12 * l, m);
	let h = await t(s, "image/webp", .86);
	if (h?.type === "image/webp") return h;
	let g = await t(s, "image/png");
	if (!g) throw Error(e("Failed to prepare the image.", "vifee-visual-feedback"));
	return g;
}
function r(e, t, n, r, i) {
	e.beginPath(), e.arc(t, n, r, 0, Math.PI * 2), e.fillStyle = i, e.fill();
}
//#endregion
export { n as burnPin };
