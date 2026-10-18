import { t as e } from "./i18n-BqCdTz5j.js";
import { t } from "./canvas-B0xeTW9-.js";
//#region src/features/screenshot/capture-viewport.ts
async function n({ privacy: n, excludeRoot: i, signal: a }) {
	f(a);
	let { default: o } = await import("./html2canvas-pro.esm-Cu-KQ1sI.js");
	f(a);
	let { clientWidth: s, clientHeight: c } = document.documentElement, l = await d(o(document.documentElement, {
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
			u(e), r(e, n);
		}
	}), a);
	f(a);
	let p = await d(t(l, "image/webp", .86), a);
	if (p?.type === "image/webp") return p;
	let m = await d(t(l, "image/png"), a);
	if (!m) throw Error(e("Failed to prepare the image.", "vifee-visual-feedback"));
	return m;
}
function r(e, t) {
	let n = [
		"[data-vifee-mask]",
		"input[type=\"password\"]",
		...t.maskFields ? [a] : [],
		...t.maskSelectors
	];
	for (let r of [e, ...i(e)]) {
		for (let e of n) {
			let t;
			try {
				t = r.querySelectorAll(e);
			} catch {
				continue;
			}
			t.forEach(o);
		}
		t.maskText && s(r === e ? e.body : r);
	}
}
function i(e) {
	return Array.from(e.querySelectorAll("*")).flatMap((e) => e.shadowRoot ? [e.shadowRoot, ...i(e.shadowRoot)] : []);
}
var a = "input:not([type=\"hidden\"], [type=\"submit\"], [type=\"button\"], [type=\"reset\"], [type=\"image\"], [type=\"checkbox\"], [type=\"radio\"], [type=\"range\"], [type=\"color\"], [type=\"file\"]), textarea, select, [contenteditable]:not([contenteditable=\"false\"])";
function o(e) {
	(e.localName === "input" || e.localName === "textarea") && (e.value = "", e.placeholder = "");
	let { style: t } = e;
	t.setProperty("background", "#d1d5db", "important"), t.setProperty("color", "transparent", "important"), t.setProperty("-webkit-text-fill-color", "transparent", "important"), t.setProperty("text-shadow", "none", "important"), e.querySelectorAll("*").forEach((e) => e.style.setProperty("visibility", "hidden", "important"));
}
function s(e) {
	if (!e) return;
	let t = (e.ownerDocument ?? document).createTreeWalker(e, NodeFilter.SHOW_TEXT);
	for (let e = t.nextNode(); e; e = t.nextNode()) e.parentElement?.closest("script, style, noscript, template") || (e.nodeValue = e.nodeValue?.replace(/\S/g, "•") ?? "");
}
var c = "___html2canvas___pseudoelement_before", l = "___html2canvas___pseudoelement_after";
function u(e) {
	e.querySelectorAll(`.${l}`).forEach((e) => {
		let t = e.querySelectorAll(":scope > html2canvaspseudoelement")[+!!e.classList.contains(c)];
		t && e.append(t);
	});
}
function d(t, n) {
	return n ? new Promise((r, i) => {
		let a = () => i(new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError"));
		n.addEventListener("abort", a, { once: !0 }), t.then(r, i).finally(() => n.removeEventListener("abort", a));
	}) : t;
}
function f(t) {
	if (t?.aborted) throw new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError");
}
//#endregion
export { n as captureViewport };
