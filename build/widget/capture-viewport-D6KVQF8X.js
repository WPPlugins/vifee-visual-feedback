import { t as e } from "./i18n-BqCdTz5j.js";
import { t } from "./canvas-B0xeTW9-.js";
//#region src/features/screenshot/capture-viewport.ts
async function n({ maskSelector: n, excludeRoot: r, signal: i }) {
	s(i);
	let { default: c } = await import("./html2canvas-pro.esm-DjemMyhR.js");
	s(i);
	let { clientWidth: l, clientHeight: u } = document.documentElement, d = await o(c(document.documentElement, {
		useCORS: !1,
		allowTaint: !1,
		logging: !1,
		imageTimeout: 5e3,
		removeContainer: !0,
		signal: i,
		scale: Math.min(window.devicePixelRatio || 1, 2),
		windowWidth: l,
		windowHeight: u,
		width: l,
		height: u,
		x: window.scrollX,
		y: window.scrollY,
		scrollX: window.scrollX,
		scrollY: window.scrollY,
		ignoreElements: (e) => e === r || r.contains(e),
		onclone: (e) => {
			a(e), e.querySelectorAll(n).forEach((e) => {
				e.replaceChildren(), e.style.background = "#d1d5db";
			}), e.querySelectorAll("input[type=\"password\"]").forEach((e) => {
				e.value = "", e.placeholder = "••••••••", e.style.background = "#d1d5db";
			});
		}
	}), i);
	s(i);
	let f = await o(t(d, "image/webp", .86), i);
	if (f?.type === "image/webp") return f;
	let p = await o(t(d, "image/png"), i);
	if (!p) throw Error(e("Failed to prepare the image.", "vifee-visual-feedback"));
	return p;
}
var r = "___html2canvas___pseudoelement_before", i = "___html2canvas___pseudoelement_after";
function a(e) {
	e.querySelectorAll(`.${i}`).forEach((e) => {
		let t = e.querySelectorAll(":scope > html2canvaspseudoelement")[+!!e.classList.contains(r)];
		t && e.append(t);
	});
}
function o(t, n) {
	return n ? new Promise((r, i) => {
		let a = () => i(new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError"));
		n.addEventListener("abort", a, { once: !0 }), t.then(r, i).finally(() => n.removeEventListener("abort", a));
	}) : t;
}
function s(t) {
	if (t?.aborted) throw new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError");
}
//#endregion
export { n as captureViewport };
