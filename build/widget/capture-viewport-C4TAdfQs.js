import { t as e } from "./i18n-BqCdTz5j.js";
import { t } from "./canvas-B0xeTW9-.js";
//#region \0rolldown/runtime.js
var n = Object.create, r = Object.defineProperty, i = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.getPrototypeOf, s = Object.prototype.hasOwnProperty, c = (e, t) => () => (t || (e((t = { exports: {} }).exports, t), e = null), t.exports), l = (e, t, n, o) => {
	if (t && typeof t == "object" || typeof t == "function") for (var c = a(t), l = 0, u = c.length, d; l < u; l++) d = c[l], !s.call(e, d) && d !== n && r(e, d, {
		get: ((e) => t[e]).bind(null, d),
		enumerable: !(o = i(t, d)) || o.enumerable
	});
	return e;
}, u = (e, t, i) => (i = e == null ? {} : n(o(e)), l(t || !e || !e.__esModule || !s.call(e, "default") ? r(i, "default", {
	value: e,
	enumerable: !0
}) : i, e));
//#endregion
//#region src/features/screenshot/capture-viewport.ts
async function d({ maskSelector: n, excludeRoot: r, signal: i }) {
	h(i);
	let { default: a } = await import("./html2canvas-6oUM7waa.js").then((e) => /* @__PURE__ */ u(e.default, 1));
	h(i);
	let o = f(), { clientWidth: s, clientHeight: c } = document.documentElement, l = await m(a(document.documentElement, {
		useCORS: !1,
		allowTaint: !1,
		logging: !1,
		imageTimeout: 5e3,
		removeContainer: !0,
		scale: Math.min(window.devicePixelRatio || 1, 2),
		windowWidth: s,
		windowHeight: c,
		width: s,
		height: c,
		x: window.scrollX,
		y: window.scrollY,
		scrollX: window.scrollX,
		scrollY: window.scrollY,
		ignoreElements: (e) => e === r || r.contains(e),
		onclone: (e) => {
			e.querySelectorAll(n).forEach((e) => {
				e.replaceChildren(), e.style.background = "#d1d5db";
			}), e.querySelectorAll("input[type=\"password\"]").forEach((e) => {
				e.value = "", e.placeholder = "••••••••", e.style.background = "#d1d5db";
			});
		}
	}), i).finally(() => o.remove());
	h(i);
	let d = await m(t(l, "image/webp", .86), i);
	if (d?.type === "image/webp") return d;
	let p = await m(t(l, "image/png"), i);
	if (!p) throw Error(e("Failed to prepare the image.", "vifee-visual-feedback"));
	return p;
}
function f() {
	let e = document.createElement("style");
	return e.dataset.vifeeCapture = "", e.textContent = `img[src="${p}"] { display: inline !important; float: none !important; position: relative !important; top: -1px !important; }`, document.head.append(e), e;
}
var p = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
function m(t, n) {
	return n ? new Promise((r, i) => {
		let a = () => i(new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError"));
		n.addEventListener("abort", a, { once: !0 }), t.then(r, i).finally(() => n.removeEventListener("abort", a));
	}) : t;
}
function h(t) {
	if (t?.aborted) throw new DOMException(e("Capture cancelled.", "vifee-visual-feedback"), "AbortError");
}
//#endregion
export { d as captureViewport, c as t };
