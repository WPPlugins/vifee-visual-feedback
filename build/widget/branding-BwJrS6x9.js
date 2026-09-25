import { n as e, o as t, r as n, s as r, t as i } from "./icons-DaDMbNWK.js";
import { i as a, t as o } from "./i18n-BqCdTz5j.js";
import { t as s } from "./canvas-B0xeTW9-.js";
import { u as c } from "./workflow-BHgw53t-.js";
//#region src/core/image-normalizer.ts
var l = 16384;
async function u(e, t = 2560) {
	let n = await createImageBitmap(e), r = Math.min(1, t / n.width, l / n.width, l / n.height), i = document.createElement("canvas");
	i.width = Math.max(1, Math.round(n.width * r)), i.height = Math.max(1, Math.round(n.height * r));
	let a = i.getContext("2d");
	if (!a) throw Error(o("The browser does not support image processing.", "vifee-visual-feedback"));
	a.drawImage(n, 0, 0, i.width, i.height), n.close();
	let c = await s(i, "image/webp", .86);
	if (c?.type === "image/webp") return c;
	let u = await s(i, "image/png");
	if (!u) throw Error(o("Failed to prepare the image.", "vifee-visual-feedback"));
	return u;
}
//#endregion
//#region src/features/screenshot/screenshot-control.tsx
var d = 2e4, f = 15e3, p = 12e4;
async function m(e, t, n) {
	let r = document.getElementById("vifee-widget-root")?.shadowRoot;
	if (!r) throw Error(o("Unable to open the annotation editor.", "vifee-visual-feedback"));
	let { openAnnotationEditor: i } = await import("./annotation-editor-CpsYomrD.js");
	return g(n ? i(e, r, t.signal, n) : i(e, r, t.signal), p, t, o("Preparing the image took too long.", "vifee-visual-feedback"));
}
function h({ gateway: a, attachments: s, maximum: l, excludeRoot: p, regionEnabled: h = !1, uploadEnabled: v = !1, compact: y = !1, onChange: b }) {
	let [x, S] = t(null), [C, w] = t(null), T = n(null);
	r(() => () => T.current?.abort(), []);
	async function E(e) {
		if (x || s.length >= l) return;
		let t = new AbortController();
		T.current = t, S(e), w(null);
		try {
			let n = p ?? document.getElementById("vifee-widget-root") ?? document.documentElement, { captureViewport: r } = await import("./capture-viewport-C4TAdfQs.js"), i = await g(r({
				maskSelector: "[data-vifee-mask]",
				excludeRoot: n,
				signal: t.signal
			}), d, t, o("Generating the screenshot took too long.", "vifee-visual-feedback"));
			if (e === "region") {
				let e = document.getElementById("vifee-widget-root")?.shadowRoot;
				if (!e) throw Error(o("Unable to start area selection.", "vifee-visual-feedback"));
				let { selectImageRegion: n } = await import("./region-selector-CRlnNZX5.js"), r = await n(i, e, t.signal);
				if (!r) return;
				i = r.blob;
				let a = await m(i, t, {
					width: r.cssWidth,
					height: r.cssHeight
				});
				if (!a) return;
				await O(a, t, "region");
				return;
			}
			let a = await m(i, t);
			if (!a) return;
			await O(a, t, "viewport");
		} catch (e) {
			e instanceof DOMException && e.name === "AbortError" || w(_(e));
		} finally {
			T.current === t && (T.current = null), S(null);
		}
	}
	async function D(e) {
		if (x || s.length >= l) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(e.type) || e.size > 5242880) {
			w(o("Choose a JPEG, PNG or WebP image up to 5 MB.", "vifee-visual-feedback"));
			return;
		}
		let t = new AbortController();
		T.current = t, S("upload"), w(null);
		try {
			let n = await m(await u(e), t);
			if (!n) return;
			await O(n, t, "file");
		} catch (e) {
			e instanceof DOMException && e.name === "AbortError" || w(_(e));
		} finally {
			T.current === t && (T.current = null), S(null);
		}
	}
	async function O(e, t, n) {
		let r = await g(a.uploadTemporaryAttachment(e, n), f, t, o("Uploading the image took too long.", "vifee-visual-feedback"));
		b([...s, r]);
	}
	async function k(e) {
		try {
			await a.deleteTemporaryAttachment(e.uuid), URL.revokeObjectURL(e.downloadUrl), b(s.filter((t) => t.uuid !== e.uuid));
		} catch (e) {
			w(_(e));
		}
	}
	let A = s.length >= l;
	return /* @__PURE__ */ e("div", {
		class: `vifee-screenshot-control${y ? " is-compact" : ""}`,
		children: [
			/* @__PURE__ */ e("div", {
				class: "vifee-screenshot-control__sources",
				children: [
					y ? /* @__PURE__ */ e(c, {
						label: o("Viewport screenshot", "vifee-visual-feedback"),
						icon: "camera",
						disabled: !!x || A,
						onClick: () => void E("viewport")
					}) : /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-capture-button",
						title: o("Viewport screenshot", "vifee-visual-feedback"),
						"aria-label": o("Viewport screenshot", "vifee-visual-feedback"),
						disabled: !!x || A,
						onClick: () => void E("viewport"),
						children: /* @__PURE__ */ e(i, {
							name: "camera",
							size: 17
						})
					}),
					h && (y ? /* @__PURE__ */ e(c, {
						label: o("Select area", "vifee-visual-feedback"),
						icon: "crop",
						disabled: !!x || A,
						onClick: () => void E("region")
					}) : /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-capture-button",
						title: o("Select area", "vifee-visual-feedback"),
						"aria-label": o("Select area", "vifee-visual-feedback"),
						disabled: !!x || A,
						onClick: () => void E("region"),
						children: /* @__PURE__ */ e(i, {
							name: "crop",
							size: 17
						})
					})),
					v && /* @__PURE__ */ e("label", {
						class: y ? "vifee-icon-button" : "vifee-capture-button",
						title: o("Add image", "vifee-visual-feedback"),
						children: [/* @__PURE__ */ e(i, {
							name: "paperclip",
							size: y ? 16 : 17
						}), /* @__PURE__ */ e("input", {
							"aria-label": o("Add image", "vifee-visual-feedback"),
							type: "file",
							accept: "image/jpeg,image/png,image/webp",
							disabled: !!x || A,
							onChange: (e) => {
								let t = e.currentTarget, n = t.files?.[0];
								n && D(n), t.value = "";
							}
						})]
					}),
					x && (y ? /* @__PURE__ */ e(c, {
						label: o("Cancel", "vifee-visual-feedback"),
						icon: "x",
						onClick: () => T.current?.abort()
					}) : /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-button",
						onClick: () => T.current?.abort(),
						children: o("Cancel", "vifee-visual-feedback")
					}))
				]
			}),
			s.length > 0 && /* @__PURE__ */ e("ul", {
				"aria-label": o("Added images", "vifee-visual-feedback"),
				children: s.map((t) => /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("img", {
					src: t.downloadUrl,
					alt: o("Image preview", "vifee-visual-feedback")
				}), /* @__PURE__ */ e(c, {
					label: o("Remove image", "vifee-visual-feedback"),
					icon: "x",
					onClick: () => void k(t)
				})] }, t.uuid))
			}),
			C && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: C
			})
		]
	});
}
function g(e, t, n, r) {
	return new Promise((i, a) => {
		let o = window.setTimeout(() => {
			n.abort(), a(Error(r));
		}, t);
		e.then(i, a).finally(() => window.clearTimeout(o));
	});
}
function _(e) {
	return e instanceof Error ? e.message : o("Failed to prepare the image.", "vifee-visual-feedback");
}
//#endregion
//#region src/features/comments/technical-info.tsx
function v({ feedback: t, compact: n = !1 }) {
	let r = [
		[o("Browser", "vifee-visual-feedback"), t.metadata.browser],
		[o("OS", "vifee-visual-feedback"), t.metadata.os],
		[o("Viewport", "vifee-visual-feedback"), t.metadata.viewport],
		[o("Screen", "vifee-visual-feedback"), t.metadata.screen],
		[o("Scale", "vifee-visual-feedback"), t.metadata.scale],
		[o("URL", "vifee-visual-feedback"), t.page.canonicalUrl]
	].filter((e) => !!e[1]), i = t.metadata.errors ?? [];
	return /* @__PURE__ */ e("details", {
		class: `vifee-technical-info${n ? " is-compact" : ""}`,
		children: [
			/* @__PURE__ */ e("summary", { children: o("Technical information", "vifee-visual-feedback") }),
			/* @__PURE__ */ e("dl", { children: r.map(([t, n]) => /* @__PURE__ */ e("div", { children: [/* @__PURE__ */ e("dt", { children: t }), /* @__PURE__ */ e("dd", { children: n })] }, t)) }),
			i.length > 0 && /* @__PURE__ */ e("div", {
				class: "vifee-technical-info__errors",
				children: [/* @__PURE__ */ e("h4", { children: a(o("JavaScript errors (%d)", "vifee-visual-feedback"), i.length) }), /* @__PURE__ */ e("ul", { children: i.map((t, n) => /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("code", { children: t.message }), t.source && /* @__PURE__ */ e("span", {
					class: "vifee-technical-info__origin",
					children: t.line ? `${t.source}:${t.line}` : t.source
				})] }, `${t.message}-${n}`)) })]
			})
		]
	});
}
//#endregion
//#region src/core/uuid.ts
function y() {
	if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e), e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
	let t = Array.from(e, (e) => e.toString(16).padStart(2, "0")).join("");
	return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`;
}
//#endregion
//#region src/core/branding.ts
var b = null;
function x(e) {
	b = e ?? null;
}
function S() {
	return b?.name || "vifee";
}
function C() {
	return b ? `:host{${Object.entries(b.tokens).filter(([e, t]) => /^--vifee-[a-z-]+$/.test(e) && /^[#(),.\d\sa-z%]+$/i.test(t)).map(([e, t]) => `${e}:${t};`).join("")}}` : null;
}
//#endregion
export { v as a, y as i, C as n, h as o, x as r, S as t };
