import { t as e } from "./i18n-Brv26ETy.js";
import { n as t } from "./privacy-DiyIdotG.js";
import { r as n } from "./canvas-Cq3YkMmT.js";
import { o as r } from "./anchor-BkyAVteG.js";
//#region src/features/attachments/pin-position.ts
var i = (e) => Math.round(e * 100) / 100;
function a(e, t) {
	let n = t ?? {
		left: 0,
		top: 0,
		width: document.documentElement.clientWidth,
		height: document.documentElement.clientHeight
	}, r = e.x - n.left, a = e.y - n.top;
	return n.width <= 0 || n.height <= 0 || r < 0 || a < 0 || r > n.width || a > n.height ? null : {
		x: i(r / n.width * 100),
		y: i(a / n.height * 100)
	};
}
//#endregion
//#region src/features/attachments/page-screenshot.ts
var o = 2e4;
async function s({ notes: i, origin: s, anchor: c, priority: l }, u) {
	let d = s ?? {
		x: window.scrollX,
		y: window.scrollY
	}, f = new AbortController(), p = window.setTimeout(() => f.abort(), o);
	try {
		let { captureViewport: o } = await import("./capture-viewport-Vcgrln80.js"), s = await o({
			privacy: t(),
			excludeRoot: u,
			signal: f.signal,
			origin: d
		}), p = document.documentElement.clientWidth, m = s.width / p;
		if (i.length > 0) {
			let t = s.getContext("2d");
			if (!t) throw Error(e("The browser does not support image processing.", "vifee-visual-feedback"));
			let { paintShapes: n } = await import("./rasterize-WuqPL1WW.js");
			t.save(), t.setTransform(m, 0, 0, m, -d.x * m, -d.y * m), n(t, p, i), t.restore();
		}
		if (c) {
			let e = r(c), t = e.hidden ? null : a({
				x: e.x - d.x,
				y: e.y - d.y
			});
			t && (await import("./burn-pin-CvEQsDP2.js")).paintPin(s, t, l);
		}
		let h = await n(s);
		if (!h) throw Error(e("Failed to prepare the image.", "vifee-visual-feedback"));
		return h;
	} finally {
		window.clearTimeout(p);
	}
}
async function c(e, t, n) {
	try {
		let r = await n.uploadTemporaryAttachment(await s(e, t), "viewport");
		return URL.revokeObjectURL(r.downloadUrl), r.uuid;
	} catch {
		return null;
	}
}
//#endregion
export { c as uploadPageScreenshot };
