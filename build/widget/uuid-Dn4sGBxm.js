import { n as e, o as t, t as n } from "./icons-BhS7eNqX.js";
import { a as r, i, o as a, r as o, t as s } from "./hooks.module-gcH7tUCZ.js";
import { i as c, t as l } from "./i18n-BqCdTz5j.js";
import { n as u } from "./privacy-DiyIdotG.js";
import { a as d, i as f, t as p } from "./render-Ck6R6_h8.js";
import { t as m } from "./canvas-B0xeTW9-.js";
import { i as h, n as g, o as _, r as v, t as y } from "./composer-text-DmsnrAA0.js";
//#region src/core/extension-registry.ts
var b = {
	workflowEditor: "custom_workflow",
	mentionProvider: "mentions",
	assigneePicker: "assignees",
	brandingTokens: "white_label",
	sessionRecorder: "screen_recording"
}, x = {
	extensions: [],
	sealed: !1,
	capabilities: {}
}, S = Object.keys(b);
function C(e) {
	if (x.sealed) {
		console.warn(`[vifee] Extension "${e?.id ?? "unknown"}" was registered after the widget mounted and will be ignored. Load extension modules with a dependency on the "vifee-widget" module.`);
		return;
	}
	if (!e || typeof e.id != "string" || e.id === "") {
		console.warn("[vifee] Ignoring an extension without a string id.");
		return;
	}
	if (x.extensions.some((t) => t.id === e.id)) {
		console.warn(`[vifee] Extension "${e.id}" is already registered; ignoring the duplicate.`);
		return;
	}
	let t = { id: e.id }, n = t;
	for (let t of S) e[t] !== void 0 && (n[t] = e[t]);
	x.extensions.push(t);
}
function w(e) {
	x.capabilities = e.capabilities ?? {}, x.sealed = !1;
}
function T() {
	x.sealed = !0;
}
function E(e) {
	if (x.capabilities[b[e]]) for (let t of x.extensions) {
		let n = t[e];
		if (n !== void 0) return n;
	}
}
function D() {
	typeof window < "u" && (window.vifee = {
		...window.vifee ?? {},
		registerExtension: C
	});
}
//#endregion
//#region src/core/gateway.ts
var O = class extends Error {
	kind;
	status;
	fields;
	code;
	constructor(e, t, n, r, i) {
		super(t), this.kind = e, this.status = n, this.fields = r, this.code = i, this.name = "GatewayError";
	}
};
function k(e) {
	return e instanceof O && (e.kind === "network" && e.status === void 0 || (e.status ?? 0) >= 500);
}
//#endregion
//#region src/core/image-normalizer.ts
var A = 16384;
async function j(e, t = 2560) {
	let n = await createImageBitmap(e), r = Math.min(1, t / n.width, A / n.width, A / n.height), i = document.createElement("canvas");
	i.width = Math.max(1, Math.round(n.width * r)), i.height = Math.max(1, Math.round(n.height * r));
	let a = i.getContext("2d");
	if (!a) throw Error(l("The browser does not support image processing.", "vifee-visual-feedback"));
	a.drawImage(n, 0, 0, i.width, i.height), n.close();
	let o = await m(i, "image/webp", .86);
	if (o?.type === "image/webp") return o;
	let s = await m(i, "image/png");
	if (!s) throw Error(l("Failed to prepare the image.", "vifee-visual-feedback"));
	return s;
}
//#endregion
//#region src/features/screenshot/pin-position.ts
var M = (e) => Math.round(e * 100) / 100;
function N(e, t) {
	let { x: n, y: r } = f(e), i = t ?? {
		left: 0,
		top: 0,
		width: document.documentElement.clientWidth,
		height: document.documentElement.clientHeight
	}, a = n - window.scrollX - i.left, o = r - window.scrollY - i.top;
	return i.width <= 0 || i.height <= 0 || a < 0 || o < 0 || a > i.width || o > i.height ? null : {
		x: M(a / i.width * 100),
		y: M(o / i.height * 100)
	};
}
//#endregion
//#region src/features/screenshot/screenshot-control.tsx
var P = 2e4, F = 15e3, I = 12e4;
async function L(e, t, n) {
	let r = document.getElementById("vifee-widget-root")?.shadowRoot;
	if (!r) throw Error(l("Unable to open the annotation editor.", "vifee-visual-feedback"));
	let { openAnnotationEditor: i } = await import("./annotation-editor-fNof1zxx.js");
	return z(n ? i(e, r, t.signal, n) : i(e, r, t.signal), I, t, l("Preparing the image took too long.", "vifee-visual-feedback"));
}
function R({ gateway: t, attachments: r, maximum: o, excludeRoot: c, regionEnabled: f = !1, uploadEnabled: p = !1, onChange: m, anchor: h, onPinChange: g, autoCapture: _ = !1, priority: v }) {
	let [y, b] = i(() => _ && r.length === 0 ? "auto" : null), [x, S] = i(null), C = s(null), w = s(/* @__PURE__ */ new Map()), T = s(/* @__PURE__ */ new Set());
	a(() => (y === "auto" && E("auto"), () => C.current?.abort()), []);
	async function E(e) {
		if (y && e !== "auto" || r.length >= o) return;
		let t = new AbortController();
		C.current = t, b(e), S(null);
		try {
			let n = h && g ? N(h) : null, r = c ?? document.getElementById("vifee-widget-root") ?? document.documentElement, { captureViewport: i } = await import("./capture-viewport-JgeWX671.js"), a = await z(i({
				privacy: u(),
				excludeRoot: r,
				signal: t.signal
			}), P, t, l("Generating the screenshot took too long.", "vifee-visual-feedback"));
			if (e === "region") {
				let e = document.getElementById("vifee-widget-root")?.shadowRoot;
				if (!e) throw Error(l("Unable to start area selection.", "vifee-visual-feedback"));
				let { selectImageRegion: n } = await import("./region-selector-t_qDGyeC.js"), r = await n(a, e, t.signal);
				if (!r) return;
				a = r.blob;
				let i = await L(a, t, {
					width: r.cssWidth,
					height: r.cssHeight
				});
				if (!i) return;
				await k(i, t, "region", h && g ? N(h, {
					left: r.left,
					top: r.top,
					width: r.cssWidth,
					height: r.cssHeight
				}) : null);
				return;
			}
			if (e === "auto") {
				let { burnPin: e } = await import("./burn-pin-C5Pkr_5h.js");
				await k(n ? await e(a, n, v) : a, t, "viewport", n, !!n);
				return;
			}
			let o = await L(a, t);
			if (!o) return;
			await k(o, t, "viewport", n);
		} catch (t) {
			(e !== "auto" || t instanceof O && t.code === "storage_full") && !(t instanceof DOMException && t.name === "AbortError") && S(B(t));
		} finally {
			C.current === t && (C.current = null), b(null);
		}
	}
	async function D(e) {
		if (y || r.length >= o) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(e.type) || e.size > 5242880) {
			S(l("Choose a JPEG, PNG or WebP image up to 5 MB.", "vifee-visual-feedback"));
			return;
		}
		let t = new AbortController();
		C.current = t, b("upload"), S(null);
		try {
			let n = await L(await j(e), t);
			if (!n) return;
			await k(n, t, "file");
		} catch (e) {
			e instanceof DOMException && e.name === "AbortError" || S(B(e));
		} finally {
			C.current === t && (C.current = null), b(null);
		}
	}
	async function k(e, n, i, a = null, o = !1) {
		let s = await z(t.uploadTemporaryAttachment(e, i), F, n, l("Uploading the image took too long.", "vifee-visual-feedback"));
		n.signal.aborted ? (t.deleteTemporaryAttachment(s.uuid).catch(() => void 0), URL.revokeObjectURL(s.downloadUrl)) : (w.current.set(s.uuid, a), o && T.current.add(s.uuid), m([...r, s]), r.length === 0 && g?.(o ? null : a));
	}
	async function A(e) {
		try {
			await t.deleteTemporaryAttachment(e.uuid), URL.revokeObjectURL(e.downloadUrl);
			let n = r.filter((t) => t.uuid !== e.uuid);
			w.current.delete(e.uuid), m(n), r[0]?.uuid === e.uuid && g?.(n[0] && !T.current.has(n[0].uuid) ? w.current.get(n[0].uuid) ?? null : null);
		} catch (e) {
			S(B(e));
		}
	}
	let M = r.length >= o;
	return /* @__PURE__ */ e("div", {
		class: "vifee-screenshot-control",
		children: [
			/* @__PURE__ */ e("div", {
				class: "vifee-screenshot-control__sources",
				children: [
					/* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-capture-button",
						"aria-label": l("Viewport screenshot", "vifee-visual-feedback"),
						disabled: !!y || M,
						onClick: () => void E("viewport"),
						children: [/* @__PURE__ */ e(n, {
							name: "camera",
							size: 17
						}), /* @__PURE__ */ e("span", { children: l("Screenshot", "vifee-visual-feedback") })]
					}),
					f && /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-capture-button",
						"aria-label": l("Select area", "vifee-visual-feedback"),
						disabled: !!y || M,
						onClick: () => void E("region"),
						children: [/* @__PURE__ */ e(n, {
							name: "crop",
							size: 17
						}), /* @__PURE__ */ e("span", { children: l("Select area", "vifee-visual-feedback") })]
					}),
					p && /* @__PURE__ */ e("label", {
						class: "vifee-capture-button",
						children: [
							/* @__PURE__ */ e(n, {
								name: "paperclip",
								size: 17
							}),
							/* @__PURE__ */ e("span", { children: l("Add image", "vifee-visual-feedback") }),
							/* @__PURE__ */ e("input", {
								"aria-label": l("Add image", "vifee-visual-feedback"),
								type: "file",
								accept: "image/jpeg,image/png,image/webp",
								disabled: !!y || M,
								onChange: (e) => {
									let t = e.currentTarget, n = t.files?.[0];
									n && D(n), t.value = "";
								}
							})
						]
					}),
					y && y !== "auto" && /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-button",
						onClick: () => C.current?.abort(),
						children: l("Cancel", "vifee-visual-feedback")
					})
				]
			}),
			(r.length > 0 || y === "auto") && /* @__PURE__ */ e("ul", {
				"aria-label": l("Added images", "vifee-visual-feedback"),
				children: [r.map((t) => {
					let n = w.current.get(t.uuid);
					return /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("img", {
						src: t.downloadUrl,
						alt: l("Image preview", "vifee-visual-feedback"),
						style: n ? { objectPosition: `${n.x}% ${n.y}%` } : void 0
					}), /* @__PURE__ */ e(d, {
						label: l("Remove image", "vifee-visual-feedback"),
						icon: "x",
						onClick: () => void A(t)
					})] }, t.uuid);
				}), y === "auto" && /* @__PURE__ */ e("li", {
					class: "is-pending",
					role: "status",
					children: l("Taking a screenshot…", "vifee-visual-feedback")
				})]
			}),
			x && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: x
			})
		]
	});
}
function z(e, t, n, r) {
	return new Promise((i, a) => {
		let o = window.setTimeout(() => {
			n.abort(), a(Error(r));
		}, t);
		e.then(i, a).finally(() => window.clearTimeout(o));
	});
}
function B(e) {
	return e instanceof Error ? e.message : l("Failed to prepare the image.", "vifee-visual-feedback");
}
//#endregion
//#region src/shared/markdown/serialize.ts
var V = 3, H = /\u00a0/g, U = 1, W = /* @__PURE__ */ new Set([
	"P",
	"DIV",
	"LI",
	"PRE"
]);
function G(e) {
	return /^https?:\/\//i.test(e);
}
function K(e) {
	let t = "";
	for (let n of Array.from(e.childNodes)) t += J(n);
	return t;
}
function q(e, t) {
	return t.trim() === "" ? t : e + t + e;
}
function J(e) {
	if (e.nodeType === V) return (e.nodeValue ?? "").replace(H, " ");
	if (e.nodeType !== U) return "";
	let t = e;
	switch (t.tagName) {
		case "BR": return "\n";
		case "STRONG":
		case "B": return q("**", K(t));
		case "EM":
		case "I": return q("*", K(t));
		case "CODE": return q("`", K(t));
		case "A": {
			let e = K(t), n = t.getAttribute("href");
			return n && G(n) ? `[${e}](${n})` : e;
		}
		case "SPAN": {
			let e = t.dataset.mentionId ?? "", n = (t.textContent ?? "").replace(/^@/, "").replace(/[[\]\n]/g, "");
			return /^[A-Za-z0-9-]{1,64}$/.test(e) && n.trim() !== "" ? `@[${n}](mention:${e})` : K(t);
		}
		default: return K(t);
	}
}
function Y(e) {
	let t = [], n = [], r = () => {
		let e = n.join("").trim();
		e !== "" && t.push(e), n = [];
	};
	for (let i of Array.from(e.childNodes)) {
		if (i.nodeType === V) {
			n.push((i.nodeValue ?? "").replace(H, " "));
			continue;
		}
		if (i.nodeType !== U) continue;
		let e = i;
		if (e.tagName === "UL" || e.tagName === "OL") {
			r();
			let n = [];
			for (let t of Array.from(e.children)) {
				if (t.tagName !== "LI") continue;
				let r = K(t).trim();
				r !== "" && n.push(e.tagName === "UL" ? `- ${r}` : `${n.length + 1}. ${r}`);
			}
			n.length > 0 && t.push(n.join("\n"));
		} else if (W.has(e.tagName)) {
			r();
			let n = K(e).trim();
			n !== "" && t.push(n);
		} else n.push(J(e));
	}
	return r(), t.join("\n\n");
}
//#endregion
//#region src/features/comments/mention-query.ts
var X = /(?:^|\s)@([^\s@]{0,30})$/;
function Z(e) {
	let t = g(e);
	if (!t?.collapsed) return null;
	let { startContainer: n, startOffset: r } = t;
	if (n.nodeType !== Node.TEXT_NODE) return null;
	let i = X.exec((n.nodeValue ?? "").slice(0, r));
	return i ? {
		node: n,
		start: r - i[1].length - 1,
		end: r,
		query: i[1]
	} : null;
}
function Q(e, t, n) {
	let r = n.label.replace(/[[\]\r\n]/g, "");
	if (!r.trim()) return;
	let i = e.ownerDocument, a = i.createRange();
	a.setStart(t.node, t.start), a.setEnd(t.node, t.end), a.deleteContents();
	let o = i.createElement("span");
	o.className = "vifee-mention", o.dataset.mentionId = n.id, o.setAttribute("contenteditable", "false"), o.textContent = `@${r}`;
	let s = i.createTextNode("\xA0");
	a.insertNode(s), a.insertNode(o), a.setStartAfter(s), a.collapse(!0), h(i, a);
}
//#endregion
//#region src/features/comments/composer.tsx
var $ = null, ee = () => import("./composer-toolbar-Ck7q2Om-.js").then((e) => $ = e.ComposerToolbar);
function te({ value: n, label: c, submitLabel: u, pending: d, error: f, retryable: m = !1, autoFocus: h = !1, onChange: g, onSubmit: b, onCancel: x, mentions: S, children: C }) {
	let w = s(null), [T, E] = i(() => $);
	a(() => {
		T || ee().then((e) => E(() => e));
	}, []), o(() => {
		let e = w.current;
		e && n !== "" && (e.innerHTML = p(n), e.querySelectorAll("[data-mention-id]").forEach((e) => e.setAttribute("contenteditable", "false"))), h && e?.focus();
	}, []), o(() => {
		n === "" && w.current?.innerHTML && (w.current.innerHTML = "");
	}, [n]);
	let D = () => {
		w.current && g(Y(w.current));
	}, O = r(), [k, A] = i(null), j = s(0), M = s(), N = s(null);
	a(() => () => clearTimeout(M.current), []);
	let P = () => {
		clearTimeout(M.current), j.current++, A(null);
	}, F = () => {
		let e = w.current;
		if (!S || !e) return;
		let t = Z(e);
		if (!t) {
			P();
			return;
		}
		clearTimeout(M.current);
		let n = t.query.toLowerCase();
		A((e) => {
			let t = e?.items.filter((e) => e.label.toLowerCase().includes(n)) ?? [];
			return t.length ? {
				items: t,
				active: Math.max(0, t.indexOf(e.items[e.active]))
			} : null;
		});
		let r = ++j.current;
		M.current = setTimeout(() => {
			S(t.query).then((e) => {
				r === j.current && A(e.length ? {
					items: e.slice(0, 8),
					active: 0
				} : null);
			}).catch(() => {
				r === j.current && A(null);
			});
		}, 150);
	}, I = (e) => {
		let t = w.current, n = t && Z(t);
		P(), t && n && (Q(t, n, e), D());
	}, L = k !== null;
	a(() => {
		N.current?.querySelector(".is-active")?.scrollIntoView?.({ block: "nearest" });
	}, [k]), a(() => {
		let e = w.current;
		if (!L || !e) return;
		let t = e.ownerDocument, n = () => {
			Z(e) || P();
		};
		return t.addEventListener("selectionchange", n), () => t.removeEventListener("selectionchange", n);
	}, [L]);
	let R = (e) => {
		let t = w.current;
		if (!t) return;
		e.preventDefault();
		let n = e.clipboardData?.getData("text/plain") ?? "";
		if (!n) return;
		let r = y - Y(t).length;
		if (r <= 0) return;
		let i = v(t, r < n.length ? n.slice(0, r) : n);
		if (!i) {
			D();
			return;
		}
		let a = Y(t).length - y;
		for (; a > 0 && i.nodeValue;) {
			let e = Math.min(a, i.nodeValue.length);
			i.nodeValue = i.nodeValue.slice(0, i.nodeValue.length - e), a -= e;
		}
		D();
	}, z = (e) => {
		e.inputType === "insertText" && w.current && _(Y(w.current).length) && e.preventDefault();
	}, B = (e) => {
		if (k && !e.isComposing) {
			if (e.key === "ArrowDown" || e.key === "ArrowUp") {
				e.preventDefault();
				let t = e.key === "ArrowDown" ? 1 : -1;
				A({
					...k,
					active: (k.active + t + k.items.length) % k.items.length
				});
				return;
			}
			if (e.key === "Enter" || e.key === "Tab") {
				e.preventDefault(), I(k.items[k.active]);
				return;
			}
			if (e.key === "Escape") {
				e.preventDefault(), e.stopPropagation(), P();
				return;
			}
		}
		e.key === "Escape" && x ? (e.stopPropagation(), x()) : (e.ctrlKey || e.metaKey) && e.key === "Enter" && !d && n.trim() && (e.preventDefault(), b());
	};
	return /* @__PURE__ */ e(t, { children: [
		T ? /* @__PURE__ */ e(T, {
			editor: w,
			onEdit: D
		}) : /* @__PURE__ */ e("div", {
			class: "vifee-composer-toolbar",
			"aria-hidden": "true"
		}),
		/* @__PURE__ */ e("div", {
			ref: w,
			class: "vifee-composer",
			contentEditable: !0,
			...S ? {
				role: "combobox",
				"aria-expanded": L,
				"aria-autocomplete": "list",
				"aria-haspopup": "listbox",
				"aria-controls": L ? O : void 0,
				"aria-activedescendant": k ? `${O}-${k.active}` : void 0
			} : {
				role: "textbox",
				"aria-multiline": "true"
			},
			"aria-label": c,
			"data-placeholder": c,
			onInput: () => {
				D(), F();
			},
			onBlur: P,
			onPaste: R,
			onBeforeInput: z,
			onKeyDown: B
		}),
		k && /* @__PURE__ */ e("ul", {
			ref: N,
			id: O,
			class: "vifee-mention-list",
			role: "listbox",
			"aria-label": l("Mention someone", "vifee-visual-feedback"),
			onMouseDown: (e) => e.preventDefault(),
			children: k.items.map((t, n) => /* @__PURE__ */ e("li", {
				id: `${O}-${n}`,
				role: "option",
				"aria-selected": n === k.active,
				class: n === k.active ? "is-active" : void 0,
				onMouseDown: (e) => {
					e.preventDefault(), I(t);
				},
				children: t.label
			}, t.id))
		}),
		C,
		/* @__PURE__ */ e("div", {
			class: "vifee-form-hint",
			children: [
				/* @__PURE__ */ e("span", { children: [
					l("Press", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ e("kbd", { children: "Ctrl" }),
					" + ",
					/* @__PURE__ */ e("kbd", { children: "Enter" }),
					" ",
					l("to save quickly", "vifee-visual-feedback")
				] }),
				x && /* @__PURE__ */ e("button", {
					type: "button",
					class: "vifee-button",
					disabled: d,
					onClick: x,
					children: l("Cancel", "vifee-visual-feedback")
				}),
				/* @__PURE__ */ e("button", {
					class: "vifee-button vifee-button--primary",
					type: "submit",
					disabled: d || !n.trim(),
					children: u
				})
			]
		}),
		f && /* @__PURE__ */ e("div", {
			class: "vifee-form-error",
			role: "alert",
			children: [/* @__PURE__ */ e("p", { children: [f, m && ` ${l("Your text is kept.", "vifee-visual-feedback")}`] }), m && /* @__PURE__ */ e("button", {
				type: "button",
				class: "vifee-button",
				disabled: d,
				onClick: b,
				children: l("Retry", "vifee-visual-feedback")
			})]
		})
	] });
}
//#endregion
//#region src/features/comments/technical-info.tsx
function ne({ feedback: t, compact: n = !1 }) {
	let r = [
		[l("Browser", "vifee-visual-feedback"), t.metadata.browser],
		[l("OS", "vifee-visual-feedback"), t.metadata.os],
		[l("Viewport", "vifee-visual-feedback"), t.metadata.viewport],
		[l("Screen", "vifee-visual-feedback"), t.metadata.screen],
		[l("Scale", "vifee-visual-feedback"), t.metadata.scale],
		[l("URL", "vifee-visual-feedback"), t.page.canonicalUrl]
	].filter((e) => !!e[1]), i = Array.isArray(t.metadata.errors) ? t.metadata.errors.filter((e) => typeof e?.message == "string") : [];
	return /* @__PURE__ */ e("details", {
		class: `vifee-technical-info${n ? " is-compact" : ""}`,
		children: [
			/* @__PURE__ */ e("summary", { children: l("Technical information", "vifee-visual-feedback") }),
			/* @__PURE__ */ e("dl", { children: r.map(([t, n]) => /* @__PURE__ */ e("div", { children: [/* @__PURE__ */ e("dt", { children: t }), /* @__PURE__ */ e("dd", { children: n })] }, t)) }),
			i.length > 0 && /* @__PURE__ */ e("div", {
				class: "vifee-technical-info__errors",
				children: [/* @__PURE__ */ e("h4", { children: c(l("JavaScript errors (%d)", "vifee-visual-feedback"), i.length) }), /* @__PURE__ */ e("ul", { children: i.map((t, n) => /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("code", { children: t.message }), t.source && /* @__PURE__ */ e("span", {
					class: "vifee-technical-info__origin",
					children: t.line ? `${t.source}:${t.line}` : t.source
				})] }, `${t.message}-${n}`)) })]
			})
		]
	});
}
//#endregion
//#region src/core/uuid.ts
function re() {
	if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e), e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
	let t = Array.from(e, (e) => e.toString(16).padStart(2, "0")).join("");
	return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`;
}
//#endregion
export { O as a, w as c, R as i, D as l, ne as n, k as o, te as r, E as s, re as t, T as u };
