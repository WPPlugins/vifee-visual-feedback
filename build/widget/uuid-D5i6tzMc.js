import { n as e, o as t, t as n } from "./icons-DOUpQQtC.js";
import { a as r, i, r as a, t as o } from "./hooks.module-BG45p6Fk.js";
import { i as s, t as c } from "./i18n-BqCdTz5j.js";
import { n as l } from "./privacy-DiyIdotG.js";
import { a as u, i as d, t as f } from "./render-DPWocDg7.js";
import { t as p } from "./canvas-B0xeTW9-.js";
import { a as m, n as h, t as g } from "./composer-text-BMWzlrX2.js";
//#region src/core/image-normalizer.ts
var _ = 16384;
async function v(e, t = 2560) {
	let n = await createImageBitmap(e), r = Math.min(1, t / n.width, _ / n.width, _ / n.height), i = document.createElement("canvas");
	i.width = Math.max(1, Math.round(n.width * r)), i.height = Math.max(1, Math.round(n.height * r));
	let a = i.getContext("2d");
	if (!a) throw Error(c("The browser does not support image processing.", "vifee-visual-feedback"));
	a.drawImage(n, 0, 0, i.width, i.height), n.close();
	let o = await p(i, "image/webp", .86);
	if (o?.type === "image/webp") return o;
	let s = await p(i, "image/png");
	if (!s) throw Error(c("Failed to prepare the image.", "vifee-visual-feedback"));
	return s;
}
//#endregion
//#region src/features/screenshot/pin-position.ts
var y = (e) => Math.round(e * 100) / 100;
function b(e, t) {
	let { x: n, y: r } = d(e), i = t ?? {
		left: 0,
		top: 0,
		width: document.documentElement.clientWidth,
		height: document.documentElement.clientHeight
	}, a = n - window.scrollX - i.left, o = r - window.scrollY - i.top;
	return i.width <= 0 || i.height <= 0 || a < 0 || o < 0 || a > i.width || o > i.height ? null : {
		x: y(a / i.width * 100),
		y: y(o / i.height * 100)
	};
}
//#endregion
//#region src/features/screenshot/screenshot-control.tsx
var x = 2e4, S = 15e3, C = 12e4;
async function w(e, t, n) {
	let r = document.getElementById("vifee-widget-root")?.shadowRoot;
	if (!r) throw Error(c("Unable to open the annotation editor.", "vifee-visual-feedback"));
	let { openAnnotationEditor: i } = await import("./annotation-editor-BUUHCv42.js");
	return E(n ? i(e, r, t.signal, n) : i(e, r, t.signal), C, t, c("Preparing the image took too long.", "vifee-visual-feedback"));
}
function T({ gateway: t, attachments: a, maximum: s, excludeRoot: d, regionEnabled: f = !1, uploadEnabled: p = !1, onChange: m, anchor: h, onPinChange: g, autoCapture: _ = !1, priority: y }) {
	let [C, T] = i(() => _ && a.length === 0 ? "auto" : null), [O, k] = i(null), A = o(null), j = o(/* @__PURE__ */ new Map()), M = o(/* @__PURE__ */ new Set());
	r(() => (C === "auto" && N("auto"), () => A.current?.abort()), []);
	async function N(e) {
		if (C && e !== "auto" || a.length >= s) return;
		let t = new AbortController();
		A.current = t, T(e), k(null);
		try {
			let n = h && g ? b(h) : null, r = d ?? document.getElementById("vifee-widget-root") ?? document.documentElement, { captureViewport: i } = await import("./capture-viewport-DCxS6K9J.js"), a = await E(i({
				privacy: l(),
				excludeRoot: r,
				signal: t.signal
			}), x, t, c("Generating the screenshot took too long.", "vifee-visual-feedback"));
			if (e === "region") {
				let e = document.getElementById("vifee-widget-root")?.shadowRoot;
				if (!e) throw Error(c("Unable to start area selection.", "vifee-visual-feedback"));
				let { selectImageRegion: n } = await import("./region-selector-CWs2vC4o.js"), r = await n(a, e, t.signal);
				if (!r) return;
				a = r.blob;
				let i = await w(a, t, {
					width: r.cssWidth,
					height: r.cssHeight
				});
				if (!i) return;
				await F(i, t, "region", h && g ? b(h, {
					left: r.left,
					top: r.top,
					width: r.cssWidth,
					height: r.cssHeight
				}) : null);
				return;
			}
			if (e === "auto") {
				let { burnPin: e } = await import("./burn-pin-C5Pkr_5h.js");
				await F(n ? await e(a, n, y) : a, t, "viewport", n, !!n);
				return;
			}
			let o = await w(a, t);
			if (!o) return;
			await F(o, t, "viewport", n);
		} catch (t) {
			e !== "auto" && !(t instanceof DOMException && t.name === "AbortError") && k(D(t));
		} finally {
			A.current === t && (A.current = null), T(null);
		}
	}
	async function P(e) {
		if (C || a.length >= s) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(e.type) || e.size > 5242880) {
			k(c("Choose a JPEG, PNG or WebP image up to 5 MB.", "vifee-visual-feedback"));
			return;
		}
		let t = new AbortController();
		A.current = t, T("upload"), k(null);
		try {
			let n = await w(await v(e), t);
			if (!n) return;
			await F(n, t, "file");
		} catch (e) {
			e instanceof DOMException && e.name === "AbortError" || k(D(e));
		} finally {
			A.current === t && (A.current = null), T(null);
		}
	}
	async function F(e, n, r, i = null, o = !1) {
		let s = await E(t.uploadTemporaryAttachment(e, r), S, n, c("Uploading the image took too long.", "vifee-visual-feedback"));
		if (n.signal.aborted) {
			t.deleteTemporaryAttachment(s.uuid).catch(() => void 0), URL.revokeObjectURL(s.downloadUrl);
			return;
		}
		j.current.set(s.uuid, i), o && M.current.add(s.uuid), m([...a, s]), a.length === 0 && g?.(o ? null : i);
	}
	async function I(e) {
		try {
			await t.deleteTemporaryAttachment(e.uuid), URL.revokeObjectURL(e.downloadUrl);
			let n = a.filter((t) => t.uuid !== e.uuid);
			j.current.delete(e.uuid), m(n), a[0]?.uuid === e.uuid && g?.(n[0] && !M.current.has(n[0].uuid) ? j.current.get(n[0].uuid) ?? null : null);
		} catch (e) {
			k(D(e));
		}
	}
	let L = a.length >= s;
	return /* @__PURE__ */ e("div", {
		class: "vifee-screenshot-control",
		children: [
			/* @__PURE__ */ e("div", {
				class: "vifee-screenshot-control__sources",
				children: [
					/* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-capture-button",
						"aria-label": c("Viewport screenshot", "vifee-visual-feedback"),
						disabled: !!C || L,
						onClick: () => void N("viewport"),
						children: [/* @__PURE__ */ e(n, {
							name: "camera",
							size: 17
						}), /* @__PURE__ */ e("span", { children: c("Screenshot", "vifee-visual-feedback") })]
					}),
					f && /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-capture-button",
						"aria-label": c("Select area", "vifee-visual-feedback"),
						disabled: !!C || L,
						onClick: () => void N("region"),
						children: [/* @__PURE__ */ e(n, {
							name: "crop",
							size: 17
						}), /* @__PURE__ */ e("span", { children: c("Select area", "vifee-visual-feedback") })]
					}),
					p && /* @__PURE__ */ e("label", {
						class: "vifee-capture-button",
						children: [
							/* @__PURE__ */ e(n, {
								name: "paperclip",
								size: 17
							}),
							/* @__PURE__ */ e("span", { children: c("Add image", "vifee-visual-feedback") }),
							/* @__PURE__ */ e("input", {
								"aria-label": c("Add image", "vifee-visual-feedback"),
								type: "file",
								accept: "image/jpeg,image/png,image/webp",
								disabled: !!C || L,
								onChange: (e) => {
									let t = e.currentTarget, n = t.files?.[0];
									n && P(n), t.value = "";
								}
							})
						]
					}),
					C && C !== "auto" && /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-button",
						onClick: () => A.current?.abort(),
						children: c("Cancel", "vifee-visual-feedback")
					})
				]
			}),
			(a.length > 0 || C === "auto") && /* @__PURE__ */ e("ul", {
				"aria-label": c("Added images", "vifee-visual-feedback"),
				children: [a.map((t) => {
					let n = j.current.get(t.uuid);
					return /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("img", {
						src: t.downloadUrl,
						alt: c("Image preview", "vifee-visual-feedback"),
						style: n ? { objectPosition: `${n.x}% ${n.y}%` } : void 0
					}), /* @__PURE__ */ e(u, {
						label: c("Remove image", "vifee-visual-feedback"),
						icon: "x",
						onClick: () => void I(t)
					})] }, t.uuid);
				}), C === "auto" && /* @__PURE__ */ e("li", {
					class: "is-pending",
					role: "status",
					children: c("Taking a screenshot…", "vifee-visual-feedback")
				})]
			}),
			O && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: O
			})
		]
	});
}
function E(e, t, n, r) {
	return new Promise((i, a) => {
		let o = window.setTimeout(() => {
			n.abort(), a(Error(r));
		}, t);
		e.then(i, a).finally(() => window.clearTimeout(o));
	});
}
function D(e) {
	return e instanceof Error ? e.message : c("Failed to prepare the image.", "vifee-visual-feedback");
}
//#endregion
//#region src/shared/markdown/serialize.ts
var O = 3, k = 1, A = /* @__PURE__ */ new Set([
	"P",
	"DIV",
	"LI",
	"PRE"
]);
function j(e) {
	return /^https?:\/\//i.test(e);
}
function M(e) {
	let t = "";
	for (let n of Array.from(e.childNodes)) t += P(n);
	return t;
}
function N(e, t) {
	return t.trim() === "" ? t : e + t + e;
}
function P(e) {
	if (e.nodeType === O) return e.nodeValue ?? "";
	if (e.nodeType !== k) return "";
	let t = e;
	switch (t.tagName) {
		case "BR": return "\n";
		case "STRONG":
		case "B": return N("**", M(t));
		case "EM":
		case "I": return N("*", M(t));
		case "CODE": return N("`", M(t));
		case "A": {
			let e = M(t), n = t.getAttribute("href");
			return n && j(n) ? `[${e}](${n})` : e;
		}
		default: return M(t);
	}
}
function F(e) {
	let t = [], n = [], r = () => {
		let e = n.join("").trim();
		e !== "" && t.push(e), n = [];
	};
	for (let i of Array.from(e.childNodes)) {
		if (i.nodeType === O) {
			n.push(i.nodeValue ?? "");
			continue;
		}
		if (i.nodeType !== k) continue;
		let e = i;
		if (e.tagName === "UL" || e.tagName === "OL") {
			r();
			let n = [];
			for (let t of Array.from(e.children)) {
				if (t.tagName !== "LI") continue;
				let r = M(t).trim();
				r !== "" && n.push(e.tagName === "UL" ? `- ${r}` : `${n.length + 1}. ${r}`);
			}
			n.length > 0 && t.push(n.join("\n"));
			continue;
		}
		if (A.has(e.tagName)) {
			r();
			let n = M(e).trim();
			n !== "" && t.push(n);
			continue;
		}
		n.push(P(e));
	}
	return r(), t.join("\n\n");
}
//#endregion
//#region src/features/comments/composer.tsx
var I = null, L = () => import("./composer-toolbar-B-R8b0K-.js").then((e) => I = e.ComposerToolbar);
function R({ value: n, label: s, submitLabel: l, pending: u, error: d, retryable: p = !1, autoFocus: _ = !1, onChange: v, onSubmit: y, children: b }) {
	let x = o(null), [S, C] = i(() => I);
	r(() => {
		S || L().then((e) => C(() => e));
	}, []), a(() => {
		let e = x.current;
		e && n !== "" && (e.innerHTML = f(n)), _ && e?.focus();
	}, []), a(() => {
		n === "" && x.current?.innerHTML && (x.current.innerHTML = "");
	}, [n]);
	let w = () => {
		x.current && v(F(x.current));
	};
	return /* @__PURE__ */ e(t, { children: [
		S ? /* @__PURE__ */ e(S, {
			editor: x,
			onEdit: w
		}) : /* @__PURE__ */ e("div", {
			class: "vifee-composer-toolbar",
			"aria-hidden": "true"
		}),
		/* @__PURE__ */ e("div", {
			ref: x,
			class: "vifee-composer",
			contentEditable: !0,
			role: "textbox",
			"aria-multiline": "true",
			"aria-label": s,
			"data-placeholder": s,
			onInput: w,
			onPaste: (e) => {
				let t = x.current;
				if (!t) return;
				e.preventDefault();
				let n = e.clipboardData?.getData("text/plain") ?? "";
				if (!n) return;
				let r = g - F(t).length;
				if (r <= 0) return;
				let i = h(t, r < n.length ? n.slice(0, r) : n);
				if (!i) {
					w();
					return;
				}
				let a = F(t).length - g;
				for (; a > 0 && i.nodeValue;) {
					let e = Math.min(a, i.nodeValue.length);
					i.nodeValue = i.nodeValue.slice(0, i.nodeValue.length - e), a -= e;
				}
				w();
			},
			onBeforeInput: (e) => {
				e.inputType !== "insertText" || !x.current || m(F(x.current).length) && e.preventDefault();
			},
			onKeyDown: (e) => {
				(e.ctrlKey || e.metaKey) && e.key === "Enter" && !u && n.trim() && (e.preventDefault(), y());
			}
		}),
		b,
		/* @__PURE__ */ e("div", {
			class: "vifee-form-hint",
			children: [/* @__PURE__ */ e("span", { children: [
				c("Press", "vifee-visual-feedback"),
				" ",
				/* @__PURE__ */ e("kbd", { children: "Ctrl" }),
				" + ",
				/* @__PURE__ */ e("kbd", { children: "Enter" }),
				" ",
				c("to save quickly", "vifee-visual-feedback")
			] }), /* @__PURE__ */ e("button", {
				class: "vifee-button vifee-button--primary",
				type: "submit",
				disabled: u || !n.trim(),
				children: l
			})]
		}),
		d && /* @__PURE__ */ e("div", {
			class: "vifee-form-error",
			role: "alert",
			children: [/* @__PURE__ */ e("p", { children: [d, p && ` ${c("Your text is kept.", "vifee-visual-feedback")}`] }), p && /* @__PURE__ */ e("button", {
				type: "button",
				class: "vifee-button",
				disabled: u,
				onClick: y,
				children: c("Retry", "vifee-visual-feedback")
			})]
		})
	] });
}
//#endregion
//#region src/features/comments/technical-info.tsx
function z({ feedback: t, compact: n = !1 }) {
	let r = [
		[c("Browser", "vifee-visual-feedback"), t.metadata.browser],
		[c("OS", "vifee-visual-feedback"), t.metadata.os],
		[c("Viewport", "vifee-visual-feedback"), t.metadata.viewport],
		[c("Screen", "vifee-visual-feedback"), t.metadata.screen],
		[c("Scale", "vifee-visual-feedback"), t.metadata.scale],
		[c("URL", "vifee-visual-feedback"), t.page.canonicalUrl]
	].filter((e) => !!e[1]), i = t.metadata.errors ?? [];
	return /* @__PURE__ */ e("details", {
		class: `vifee-technical-info${n ? " is-compact" : ""}`,
		children: [
			/* @__PURE__ */ e("summary", { children: c("Technical information", "vifee-visual-feedback") }),
			/* @__PURE__ */ e("dl", { children: r.map(([t, n]) => /* @__PURE__ */ e("div", { children: [/* @__PURE__ */ e("dt", { children: t }), /* @__PURE__ */ e("dd", { children: n })] }, t)) }),
			i.length > 0 && /* @__PURE__ */ e("div", {
				class: "vifee-technical-info__errors",
				children: [/* @__PURE__ */ e("h4", { children: s(c("JavaScript errors (%d)", "vifee-visual-feedback"), i.length) }), /* @__PURE__ */ e("ul", { children: i.map((t, n) => /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("code", { children: t.message }), t.source && /* @__PURE__ */ e("span", {
					class: "vifee-technical-info__origin",
					children: t.line ? `${t.source}:${t.line}` : t.source
				})] }, `${t.message}-${n}`)) })]
			})
		]
	});
}
//#endregion
//#region src/core/gateway.ts
var B = class extends Error {
	kind;
	status;
	fields;
	code;
	constructor(e, t, n, r, i) {
		super(t), this.kind = e, this.status = n, this.fields = r, this.code = i, this.name = "GatewayError";
	}
};
function V(e) {
	return e instanceof B && (e.kind === "network" && e.status === void 0 || (e.status ?? 0) >= 500);
}
//#endregion
//#region src/core/uuid.ts
function H() {
	if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e), e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
	let t = Array.from(e, (e) => e.toString(16).padStart(2, "0")).join("");
	return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`;
}
//#endregion
export { R as a, z as i, B as n, T as o, V as r, H as t };
