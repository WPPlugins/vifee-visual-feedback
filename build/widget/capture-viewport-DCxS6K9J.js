import { t as e } from "./i18n-BqCdTz5j.js";
import { t } from "./canvas-B0xeTW9-.js";
//#region src/features/screenshot/capture-viewport.ts
async function n({ privacy: n, excludeRoot: i, signal: a }) {
	d(a);
	let { default: o } = await import("./html2canvas-pro.esm-DjemMyhR.js");
	d(a);
	let { clientWidth: s, clientHeight: c } = document.documentElement, f = await u(o(document.documentElement, {
		useCORS: !1,
		allowTaint: !1,
		logging: !1,
		imageTimeout: 5e3,
		removeContainer: !0,
		signal: a,
		scale: Math.min(window.devicePixelRatio || 1, 2),
		windowWidth: s,
		windowHeight: c,
		width: s,
		height: c,
		x: window.scrollX,
		y: window.scrollY,
		scrollX: window.scrollX,
		scrollY: window.scrollY,
		ignoreElements: (e) => e === i || i.contains(e),
		onclone: (e) => {
			l(e), r(e, n);
		}
	}), a);
	d(a);
	let p = await u(t(f, "image/webp", .86), a);
	if (p?.type === "image/webp") return p;
	let m = await u(t(f, "image/png"), a);
	if (!m) throw Error(e("Failed to prepare the image.", "vifee-visual-feedback"));
	return m;
}
function r(e, t) {
	let n = [
		"[data-vifee-mask]",
		"input[type=\"password\"]",
		...t.maskFields ? [i] : [],
		...t.maskSelectors
	];
	for (let t of n) {
		let n;
		try {
			n = e.querySelectorAll(t);
		} catch {
			continue;
		}
		n.forEach(a);
	}
	t.maskText && e.body && o(e.body);
}
var i = "input:not([type=\"hidden\"], [type=\"submit\"], [type=\"button\"], [type=\"reset\"], [type=\"image\"], [type=\"checkbox\"], [type=\"radio\"], [type=\"range\"], [type=\"color\"], [type=\"file\"]), textarea, select, [contenteditable]:not([contenteditable=\"false\"])";
function a(e) {
	(e.localName === "input" || e.localName === "textarea") && (e.value = "", e.placeholder = "");
	let { style: t } = e;
	t.setProperty("background", "#d1d5db", "important"), t.setProperty("color", "transparent", "important"), t.setProperty("-webkit-text-fill-color", "transparent", "important"), t.setProperty("text-shadow", "none", "important"), e.querySelectorAll("*").forEach((e) => e.style.setProperty("visibility", "hidden", "important"));
}
function o(e) {
	let t = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_TEXT);
	for (let e = t.nextNode(); e; e = t.nextNode()) e.parentElement?.closest("script, style, noscript, template") || (e.nodeValue = e.nodeValue?.replace(/\S/g, "•") ?? "");
}
var s = "___html2canvas___pseudoelement_before", c = "___html2canvas___pseudoelement_after";
function l(e) {
	e.querySelectorAll(`.${c}`).forEach((e) => {
		let t = e.querySelectorAll(":scope > html2canvaspseudoelement")[+!!e.classList.contains(s)];
		t && e.append(t);
	});
}
function u(t, n) {
	return n ? new Promise((r, i) => {
		let a = () => i(new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError"));
		n.addEventListener("abort", a, { once: !0 }), t.then(r, i).finally(() => n.removeEventListener("abort", a));
	}) : t;
}
function d(t) {
	if (t?.aborted) throw new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError");
}
//#endregion
export { n as captureViewport };
