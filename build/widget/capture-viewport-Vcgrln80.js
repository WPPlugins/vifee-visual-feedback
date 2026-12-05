import { t as e } from "./i18n-Brv26ETy.js";
import { t } from "./canvas-Cq3YkMmT.js";
//#region src/features/attachments/capture-viewport.ts
async function n({ privacy: e, excludeRoot: n, signal: i, origin: a }) {
	f(i);
	let { default: o } = await import("./html2canvas-pro.esm-DjemMyhR.js");
	f(i);
	let { clientWidth: s, clientHeight: c } = document.documentElement, l = a ?? {
		x: window.scrollX,
		y: window.scrollY
	}, p = await d(o(document.documentElement, {
		useCORS: !1,
		allowTaint: !1,
		logging: !1,
		imageTimeout: 5e3,
		removeContainer: !0,
		signal: i,
		scale: Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(t / (s * c))),
		windowWidth: s,
		windowHeight: c,
		width: s,
		height: c,
		x: l.x,
		y: l.y,
		scrollX: l.x,
		scrollY: l.y,
		ignoreElements: (e) => e === n || n.contains(e),
		onclone: (t) => {
			u(t), r(t, e);
		}
	}), i);
	return f(i), p;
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
