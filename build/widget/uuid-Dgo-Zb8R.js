import { a as e, f as t, i as n, o as r, r as i, t as a } from "./hooks.module-CwpmD7DF.js";
import { t as o } from "./page-notes-B8yfb1fB.js";
import { t as s } from "./i18n-Brv26ETy.js";
import { r as c } from "./session-CM7Phec2.js";
import { n as l, t as u } from "./icons-P4pw8tLs.js";
import { r as d, t as f } from "./canvas-Cq3YkMmT.js";
import { a as p, i as m, n as h, r as g, t as _ } from "./composer-text-DErrRKjr.js";
//#region src/core/extension-registry.ts
var v = {
	mentionProvider: "mentions",
	sessionRecorder: "screen_recording"
}, y = {
	extensions: [],
	sealed: !1,
	capabilities: {}
}, b = Object.keys(v);
function x(e) {
	if (y.sealed) {
		console.warn(`[vifee] Extension "${e?.id ?? "unknown"}" was registered after the widget mounted and will be ignored. Load extension modules with a dependency on the "vifee-widget" module.`);
		return;
	}
	if (!e || typeof e.id != "string" || e.id === "") {
		console.warn("[vifee] Ignoring an extension without a string id.");
		return;
	}
	if (y.extensions.some((t) => t.id === e.id)) {
		console.warn(`[vifee] Extension "${e.id}" is already registered; ignoring the duplicate.`);
		return;
	}
	let t = { id: e.id }, n = t;
	for (let t of b) e[t] !== void 0 && (n[t] = e[t]);
	y.extensions.push(t);
}
function S(e) {
	y.capabilities = e.capabilities ?? {}, y.sealed = !1;
}
function C() {
	y.sealed = !0;
}
function w(e) {
	if (y.capabilities[v[e]]) for (let t of y.extensions) {
		let n = t[e];
		if (n !== void 0) return n;
	}
}
function T() {
	typeof window > "u" || (window.vifee = {
		...window.vifee ?? {},
		registerExtension: x
	});
}
//#endregion
//#region src/core/branding.ts
var E = null;
function D(e) {
	E = e ?? null;
}
function O() {
	return E?.name || "Vifee";
}
function k() {
	if (!E) return null;
	let e = new Map(Object.entries(E.tokens).filter(([e, t]) => /^--vifee-[a-z-]+$/.test(e) && /^[#(),.\d\sa-z%]+$/i.test(t))), t = e.get("--vifee-brand");
	if (t && A(t)) {
		let n = I(t), r = ee(t, n);
		e.set("--vifee-brand", r), e.set("--vifee-on-brand", n), e.set("--vifee-brand-hover", z(r, n, .12)), e.set("--vifee-brand-active", z(r, n, .24)), e.set("--vifee-brand-ink", F(t)), P(t, "#ffffff") < 1.5 && e.set("--vifee-pin-border", "#202020");
	}
	return `:host{${[...e].map(([e, t]) => `${e}:${t};`).join("")}}`;
}
function A(e) {
	return /^#[0-9a-f]{6}$/i.test(e);
}
var j = (e) => [
	1,
	3,
	5
].map((t) => parseInt(e.slice(t, t + 2), 16)), M = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`;
function N(e) {
	let [t, n, r] = j(e).map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function P(e, t) {
	let [n, r] = [N(e), N(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
function F(e, t = "#ffffff") {
	let n = j(e);
	for (; P(M(n), t) < 4.5 && n.some((e) => e > 0);) n = n.map((e) => Math.floor(e * .9));
	return M(n);
}
function I(e) {
	return P(e, "#ffffff") >= P(e, "#202020") ? "#ffffff" : "#202020";
}
function L(e, t = .9) {
	return M(j(e).map((e) => Math.round(e + (255 - e) * t)));
}
function R(e, t, n) {
	return M(j(e).map((e) => t === "#ffffff" ? Math.floor(e * (1 - n)) : Math.ceil(e + (255 - e) * n)));
}
function z(e, t, n) {
	let r = R(e, t, n);
	if (P(r, e) >= 1.05) return r;
	let i = R(e, t === "#ffffff" ? "#202020" : "#ffffff", n);
	return P(i, t) >= 4.5 ? i : r;
}
function ee(e, t = I(e)) {
	let n = e;
	for (; P(n, t) < 4.5;) n = R(n, t, .1);
	return n;
}
//#endregion
//#region src/core/workflow.ts
var B = [
	{
		key: "open",
		label: s("To do", "vifee-visual-feedback"),
		isDefault: !0
	},
	{
		key: "in_progress",
		label: s("In progress", "vifee-visual-feedback")
	},
	{
		key: "verification",
		label: s("Needs review", "vifee-visual-feedback")
	},
	{
		key: "resolved",
		label: s("Done", "vifee-visual-feedback")
	},
	{
		key: "archived",
		label: s("Archived", "vifee-visual-feedback")
	}
], te = [
	{
		key: "low",
		label: s("Low", "vifee-visual-feedback")
	},
	{
		key: "normal",
		label: s("Normal", "vifee-visual-feedback"),
		isDefault: !0
	},
	{
		key: "high",
		label: s("High", "vifee-visual-feedback")
	},
	{
		key: "urgent",
		label: s("Urgent", "vifee-visual-feedback")
	}
], ne = [
	{
		key: "bug",
		label: s("Bug", "vifee-visual-feedback"),
		color: "#dc2626"
	},
	{
		key: "task",
		label: s("Task", "vifee-visual-feedback"),
		color: "#0284c7",
		isDefault: !0
	},
	{
		key: "question",
		label: s("Question", "vifee-visual-feedback"),
		color: "#7c3aed"
	},
	{
		key: "idea",
		label: s("Idea", "vifee-visual-feedback"),
		color: "#a16207"
	}
], V = B, H = te, U = ne, W = !0, G = null, re = null;
function ie(e) {
	V = e.statuses?.length ? e.statuses : B, H = e.priorities?.length ? e.priorities : te, U = e.issueTypes?.length ? e.issueTypes : ne, W = e.actor?.isManager ?? !0, G = e.settableStatuses ?? null, re = e.statusTargets ?? null;
}
function ae() {
	return V;
}
function oe(e) {
	if (G === null) return W ? V.slice() : null;
	if (G.length === 0) return null;
	let t = re?.[e] ?? G;
	return V.filter((n) => n.key === e || t.includes(n.key)).map((e) => t.includes(e.key) ? e : {
		...e,
		disabled: !0
	});
}
function se() {
	return H;
}
function ce() {
	return U;
}
function le() {
	return (U.find((e) => e.isDefault) ?? U[0]).key;
}
function ue() {
	return (V.find((e) => e.isDefault) ?? V[0]).key;
}
function de() {
	return (H.find((e) => e.isDefault) ?? H[0]).key;
}
function fe(e) {
	let t = U.find((t) => t.key === e)?.color;
	if (!(!t || !A(t))) return {
		"--vifee-issue-type-color": t,
		"--vifee-issue-type-ink": F(t, L(t))
	};
}
function pe(e) {
	return V.find((t) => t.key === e)?.label ?? e;
}
function me(e) {
	return H.find((t) => t.key === e)?.label ?? e;
}
function he(e) {
	return U.find((t) => t.key === e)?.label ?? e;
}
function ge() {
	return W;
}
//#endregion
//#region src/ui/icon-button.tsx
function K({ label: e, icon: t, class: n = "", ...r }) {
	return /* @__PURE__ */ l("button", {
		...r,
		type: r.type ?? "button",
		class: `vifee-icon-button ${n}`.trim(),
		"aria-label": e,
		title: e,
		children: /* @__PURE__ */ l(u, { name: t })
	});
}
//#endregion
//#region src/core/gateway.ts
var q = class extends Error {
	kind;
	status;
	fields;
	code;
	constructor(e, t, n, r, i) {
		super(t), this.kind = e, this.status = n, this.fields = r, this.code = i, this.name = "GatewayError";
	}
};
function _e(e) {
	return e instanceof q && (e.kind === "network" && e.status === void 0 || (e.status ?? 0) >= 500);
}
function ve(e, t) {
	return e instanceof Error ? e.message : t;
}
//#endregion
//#region src/core/image-normalizer.ts
var ye = 16383, be = 2560;
async function xe(e) {
	let t = await createImageBitmap(e), n = Math.min(1, be / t.width, Math.sqrt(f / (t.width * t.height)), ye / t.width, ye / t.height), r = document.createElement("canvas");
	r.width = Math.max(1, Math.floor(t.width * n)), r.height = Math.max(1, Math.floor(t.height * n));
	let i = r.getContext("2d");
	if (!i) throw Error(s("The browser does not support image processing.", "vifee-visual-feedback"));
	i.drawImage(t, 0, 0, r.width, r.height), t.close();
	let a = await d(r);
	if (!a) throw Error(s("Failed to prepare the image.", "vifee-visual-feedback"));
	return a;
}
//#endregion
//#region src/features/attachments/use-attachments.ts
var Se = 6e4, Ce = 31457280, we = [
	"image/jpeg",
	"image/png",
	"image/webp"
];
function Te({ attachments: e, maximum: t, onChange: i, notes: o = [], onNotesChange: l, onBusyChange: u }) {
	let { gateway: d, bootstrap: f, host: p } = c(), [m, h] = n(!1), [g, _] = n(null), v = a(null), y = a(e);
	y.current = e;
	let b = f.uploads?.pdf === !0, x = e.length >= t;
	r(() => () => v.current?.abort(), []), r(() => (u?.(m), () => {
		m && u?.(!1);
	}), [m]);
	function S() {
		let e = p.shadowRoot;
		if (!e) throw Error(s("Unable to open the annotation editor.", "vifee-visual-feedback"));
		return import("./annotation-editor-CUCkbW8D.js").then((t) => ({
			module: t,
			shadow: e
		}));
	}
	async function C() {
		if (!(m || !l)) {
			_(null);
			try {
				let { module: e, shadow: t } = await S(), n = await e.annotatePage(t, o);
				n && l(n, {
					x: window.scrollX,
					y: window.scrollY
				});
			} catch (e) {
				_(J(e));
			}
		}
	}
	async function w(e) {
		if (m || x) return;
		let t = b && e.type === "application/pdf", n = () => _(s(b ? "Choose an image or a PDF up to 5 MB." : "Choose a JPEG, PNG or WebP image up to 5 MB.", "vifee-visual-feedback"));
		if (!t && !we.includes(e.type) || e.size > (t ? 5242880 : Ce)) {
			n();
			return;
		}
		let r = new AbortController();
		v.current = r, h(!0), _(null);
		try {
			if (t) {
				await T(e, r);
				return;
			}
			let i = await xe(e);
			if (i.size > 5242880) {
				n();
				return;
			}
			let { module: a, shadow: o } = await S(), s = await a.openAnnotationEditor(i, o, r.signal);
			s && await T(s, r);
		} catch (e) {
			e instanceof DOMException && e.name === "AbortError" || _(J(e));
		} finally {
			v.current === r && (v.current = null), h(!1);
		}
	}
	async function T(e, t) {
		await Ee(d.uploadTemporaryAttachment(e, "file").then((e) => {
			if (t.signal.aborted) {
				d.deleteTemporaryAttachment(e.uuid).catch(() => void 0), URL.revokeObjectURL(e.downloadUrl);
				return;
			}
			y.current = [...y.current, e], i(y.current);
		}), Se, t, s("Uploading the image took too long.", "vifee-visual-feedback"));
	}
	async function E(e) {
		try {
			await d.deleteTemporaryAttachment(e.uuid);
		} catch (e) {
			if (!(e instanceof q && e.status === 404)) {
				_(J(e));
				return;
			}
		}
		URL.revokeObjectURL(e.downloadUrl), y.current = y.current.filter((t) => t.uuid !== e.uuid), i(y.current);
	}
	return {
		working: m,
		error: g,
		pdf: b,
		full: x,
		annotate: C,
		uploadFile: w,
		remove: E,
		cancel: () => v.current?.abort()
	};
}
function Ee(e, t, n, r) {
	let { signal: i } = n;
	return new Promise((a, o) => {
		let s = () => o(new DOMException("Cancelled", "AbortError"));
		i.aborted && s(), i.addEventListener("abort", s, { once: !0 });
		let c = window.setTimeout(() => {
			o(Error(r)), n.abort();
		}, t);
		e.then(a, o).finally(() => {
			window.clearTimeout(c), i.removeEventListener("abort", s);
		});
	});
}
function J(e) {
	return ve(e, s("Failed to prepare the image.", "vifee-visual-feedback"));
}
//#endregion
//#region src/features/attachments/attachment-composer.tsx
function De(e) {
	let { attachments: t, notes: n = [], onNotesChange: r, uploadEnabled: i = !1 } = e, { working: a, error: c, pdf: d, full: f, annotate: p, uploadFile: m, remove: h, cancel: g } = Te(e), _ = s(d ? "Add file" : "Add image", "vifee-visual-feedback");
	return /* @__PURE__ */ l("div", {
		class: "vifee-screenshot-control",
		children: [
			/* @__PURE__ */ l("div", {
				class: "vifee-screenshot-control__sources",
				children: [
					r && /* @__PURE__ */ l("button", {
						type: "button",
						class: "vifee-capture-button",
						"aria-pressed": n.length > 0,
						disabled: a,
						onClick: () => void p(),
						children: [
							/* @__PURE__ */ l(u, {
								name: "pencil",
								size: 17
							}),
							/* @__PURE__ */ l("span", { children: s("Annotate", "vifee-visual-feedback") }),
							n.length > 0 && /* @__PURE__ */ l("span", {
								class: "vifee-capture-button__count",
								children: n.length
							})
						]
					}),
					i && /* @__PURE__ */ l("label", {
						class: "vifee-capture-button",
						children: [
							/* @__PURE__ */ l(u, {
								name: "paperclip",
								size: 17
							}),
							/* @__PURE__ */ l("span", { children: _ }),
							/* @__PURE__ */ l("input", {
								"aria-label": _,
								type: "file",
								accept: d ? "image/jpeg,image/png,image/webp,application/pdf" : "image/jpeg,image/png,image/webp",
								disabled: a || f,
								onChange: (e) => {
									let t = e.currentTarget, n = t.files?.[0];
									n && m(n), t.value = "";
								}
							})
						]
					}),
					a && /* @__PURE__ */ l("button", {
						type: "button",
						class: "vifee-button",
						onClick: g,
						children: s("Cancel", "vifee-visual-feedback")
					})
				]
			}),
			t.length > 0 && /* @__PURE__ */ l("ul", {
				"aria-label": s(d ? "Added files" : "Added images", "vifee-visual-feedback"),
				children: t.map((e) => e.mimeType === "application/pdf" ? /* @__PURE__ */ l("li", {
					class: "is-file",
					title: e.filename,
					children: [
						/* @__PURE__ */ l(u, {
							name: "file-text",
							size: 18
						}),
						/* @__PURE__ */ l("span", { children: "PDF" }),
						/* @__PURE__ */ l(K, {
							label: s("Remove file", "vifee-visual-feedback"),
							icon: "x",
							onClick: () => void h(e)
						})
					]
				}, e.uuid) : /* @__PURE__ */ l("li", { children: [/* @__PURE__ */ l("img", {
					src: e.downloadUrl,
					alt: s("Image preview", "vifee-visual-feedback")
				}), /* @__PURE__ */ l(K, {
					label: s("Remove image", "vifee-visual-feedback"),
					icon: "x",
					onClick: () => void h(e)
				})] }, e.uuid))
			}),
			c && /* @__PURE__ */ l("p", {
				class: "vifee-form-error",
				role: "alert",
				children: c
			}),
			/* @__PURE__ */ l(o, { shapes: n })
		]
	});
}
//#endregion
//#region src/shared/markdown/render.ts
var Oe = /^```[^\n]*\n([\s\S]*?)^```$/gm, ke = /\[([^[\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, Ae = /@\[([^[\]\n]+)\]\(mention:([A-Za-z0-9-]{1,64})\)/g, je = /\*\*([^*\n]+)\*\*/g, Me = /\*([^*\n]+)\*/g, Ne = /`([^`\n]+)`/g, Pe = /^- (.*)$/, Fe = /^\d+\. (.*)$/, Ie = /^\u0000(\d+)\u0000$/, Le = /\x01(\d+)\x01/g, Re = /\x02(\d+)\x02/g;
function ze(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Be(e) {
	let t = e.replace(/\r\n/g, "\n"), n = [], r = t.replace(Oe, (e, t) => {
		let r = t.endsWith("\n") ? t.slice(0, -1) : t, i = `\u0000${n.length}\u0000`;
		return n.push(`<pre><code>${ze(r)}</code></pre>`), `\n${i}\n`;
	});
	r = ze(r);
	let i = [];
	r = r.replace(Ne, (e, t) => (i.push(t), `\x02${i.length - 1}\x02`)), r = r.replace(Ae, "<span class=\"vifee-mention\" data-mention-id=\"$2\">@$1</span>");
	let a = [];
	r = r.replace(ke, (e, t, n) => {
		if (/["'\x02]/.test(n)) return e;
		let r = `\x01${a.length}\x01`;
		return a.push(n), `<a href="${r}" rel="nofollow noopener">${t}</a>`;
	}), r = r.replace(je, "<strong>$1</strong>"), r = r.replace(Me, "<em>$1</em>"), r = r.replace(Re, (e, t) => {
		let n = i[Number(t)];
		return n === void 0 ? e : `<code>${n}</code>`;
	}), r = r.replace(Le, (e, t) => a[Number(t)]);
	let o = [], s = null, c = [], l = () => {
		c.length > 0 && (o.push(`<p>${c.join("<br>")}</p>`), c = []);
	}, u = () => {
		s &&= (o.push(`<${s.tag}>${s.items.map((e) => `<li>${e}</li>`).join("")}</${s.tag}>`), null);
	};
	for (let e of r.split("\n")) {
		let t = e.trim();
		if (t === "") {
			l(), u();
			continue;
		}
		let r = Ie.exec(t);
		if (r) {
			l(), u(), o.push(n[Number(r[1])]);
			continue;
		}
		let i = Pe.exec(t);
		if (i) {
			l(), (!s || s.tag !== "ul") && (u(), s = {
				tag: "ul",
				items: []
			}), s.items.push(i[1]);
			continue;
		}
		let a = Fe.exec(t);
		if (a) {
			l(), (!s || s.tag !== "ol") && (u(), s = {
				tag: "ol",
				items: []
			}), s.items.push(a[1]);
			continue;
		}
		u(), c.push(t);
	}
	return l(), u(), o.join("");
}
//#endregion
//#region src/shared/markdown/serialize.ts
var Y = 3, Ve = /\u00a0/g, X = /\u200b/g, He = 1, Ue = /* @__PURE__ */ new Set([
	"P",
	"DIV",
	"LI",
	"PRE"
]);
function We(e) {
	return /^https?:\/\//i.test(e);
}
function Z(e) {
	let t = "";
	for (let n of Array.from(e.childNodes)) t += Q(n);
	return t;
}
function Ge(e, t) {
	return t.trim() === "" ? t : e + t + e;
}
function Ke(e) {
	return e.nodeName === "BR" ? "\n" : e.nodeType === Y ? (e.nodeValue ?? "").replace(X, "") : Array.from(e.childNodes).map(Ke).join("");
}
function Q(e) {
	if (e.nodeType === Y) return (e.nodeValue ?? "").replace(Ve, " ").replace(X, "");
	if (e.nodeType !== He) return "";
	let t = e;
	switch (t.tagName) {
		case "BR": return "\n";
		case "STRONG":
		case "B": return Ge("**", Z(t));
		case "EM":
		case "I": return Ge("*", Z(t));
		case "CODE": return Ge("`", Z(t));
		case "PRE": {
			let e = Ke(t);
			return e.trim() === "" ? "" : "```\n" + e + "\n```";
		}
		case "A": {
			let e = Z(t), n = t.getAttribute("href");
			return n && We(n) ? `[${e}](${n})` : e;
		}
		case "SPAN": {
			let e = t.dataset.mentionId ?? "", n = (t.textContent ?? "").replace(/^@/, "").replace(/[[\]\n]/g, "");
			return /^[A-Za-z0-9-]{1,64}$/.test(e) && n.trim() !== "" ? `@[${n}](mention:${e})` : Z(t);
		}
		default: return Z(t);
	}
}
function $(e) {
	let t = [], n = [], r = () => {
		let e = n.join("").trim();
		e !== "" && t.push(e), n = [];
	};
	for (let i of Array.from(e.childNodes)) {
		if (i.nodeType === Y) {
			n.push((i.nodeValue ?? "").replace(Ve, " ").replace(X, ""));
			continue;
		}
		if (i.nodeType !== He) continue;
		let e = i;
		if (e.tagName === "UL" || e.tagName === "OL") {
			r();
			let n = [];
			for (let t of Array.from(e.childNodes)) {
				let r = Q(t).trim();
				r !== "" && n.push(e.tagName === "UL" ? `- ${r}` : `${n.length + 1}. ${r}`);
			}
			n.length > 0 && t.push(n.join("\n"));
			continue;
		}
		if (Ue.has(e.tagName)) {
			r();
			let n = Q(e).trim();
			n !== "" && t.push(n);
			continue;
		}
		n.push(Q(e));
	}
	return r(), t.join("\n\n");
}
//#endregion
//#region src/features/comments/mention-query.ts
var qe = /(?:^|[\s​])@([^\s@]{0,30})$/;
function Je(e) {
	let t = h(e);
	if (!t?.collapsed) return null;
	let { startContainer: n, startOffset: r } = t;
	if (n.nodeType !== Node.TEXT_NODE) return null;
	let i = qe.exec((n.nodeValue ?? "").slice(0, r));
	return i ? {
		node: n,
		start: r - i[1].length - 1,
		end: r,
		query: i[1]
	} : null;
}
function Ye(e, t, n) {
	let r = n.label.replace(/[[\]\r\n]/g, "");
	if (!r.trim()) return;
	let i = e.ownerDocument, a = i.createRange();
	a.setStart(t.node, t.start), a.setEnd(t.node, t.end), a.deleteContents();
	let o = i.createElement("span");
	o.className = "vifee-mention", o.dataset.mentionId = n.id, o.setAttribute("contenteditable", "false"), o.textContent = `@${r}`;
	let s = i.createTextNode("\xA0");
	a.insertNode(s), a.insertNode(o), a.setStartAfter(s), a.collapse(!0), m(i, a);
}
//#endregion
//#region src/features/comments/composer.tsx
var Xe = null, Ze = () => import("./composer-toolbar-BBgH7kHb.js").then((e) => Xe = e.ComposerToolbar);
function Qe({ value: o, label: c, submitLabel: u, pending: d, busy: f = !1, error: m, retryable: h = !1, autoFocus: v = !1, onChange: y, onSubmit: b, onCancel: x, mentions: S, children: C }) {
	let w = a(null), [T, E] = n(() => Xe);
	r(() => {
		T || Ze().then((e) => E(() => e));
	}, []), i(() => {
		let e = w.current;
		e && o !== "" && (e.innerHTML = Be(o), e.querySelectorAll("[data-mention-id]").forEach((e) => e.setAttribute("contenteditable", "false"))), v && e?.focus();
	}, []), i(() => {
		o === "" && w.current?.innerHTML && (w.current.innerHTML = "");
	}, [o]);
	let D = () => {
		w.current && y($(w.current));
	}, O = a({
		onCancel: x,
		pending: d
	});
	O.current = {
		onCancel: x,
		pending: d
	}, i(() => {
		let e = w.current?.parentElement;
		if (!e) return;
		let t = (e) => {
			e.key !== "Escape" || !O.current.onCancel || (e.stopPropagation(), !O.current.pending && !e.isComposing && O.current.onCancel());
		};
		return e.addEventListener("keydown", t), () => e.removeEventListener("keydown", t);
	}, []);
	let k = e(), [A, j] = n(null), M = a(0), N = a(), P = a(null);
	r(() => () => clearTimeout(N.current), []);
	let F = () => {
		clearTimeout(N.current), M.current++, j(null);
	}, I = () => {
		let e = w.current;
		if (!S || !e) return;
		let t = Je(e);
		if (!t) {
			F();
			return;
		}
		clearTimeout(N.current);
		let n = t.query.toLowerCase();
		j((e) => {
			let t = e?.items.filter((e) => e.label.toLowerCase().includes(n)) ?? [];
			return t.length ? {
				items: t,
				active: Math.max(0, t.indexOf(e.items[e.active]))
			} : null;
		});
		let r = ++M.current;
		N.current = setTimeout(() => {
			S(t.query).then((e) => {
				r === M.current && j(e.length ? {
					items: e.slice(0, 8),
					active: 0
				} : null);
			}).catch(() => {
				r === M.current && j(null);
			});
		}, 150);
	}, L = (e) => {
		let t = w.current, n = t && Je(t);
		F(), !(!t || !n) && (Ye(t, n, e), D());
	}, R = A !== null;
	r(() => {
		P.current?.querySelector(".is-active")?.scrollIntoView?.({ block: "nearest" });
	}, [A]), r(() => {
		let e = w.current;
		if (!R || !e) return;
		let t = e.ownerDocument, n = () => {
			Je(e) || F();
		};
		return t.addEventListener("selectionchange", n), () => t.removeEventListener("selectionchange", n);
	}, [R]);
	let z = (e) => {
		let t = w.current;
		if (!t) return;
		e.preventDefault();
		let n = e.clipboardData?.getData("text/plain") ?? "";
		if (!n) return;
		let r = _ - $(t).length;
		if (r <= 0) return;
		let i = g(t, r < n.length ? n.slice(0, r) : n);
		if (!i) {
			D();
			return;
		}
		let a = $(t).length - _;
		for (; a > 0 && i.nodeValue;) {
			let e = Math.min(a, i.nodeValue.length);
			i.nodeValue = i.nodeValue.slice(0, i.nodeValue.length - e), a -= e;
		}
		D();
	}, ee = (e) => {
		e.inputType !== "insertText" || !w.current || p($(w.current).length) && e.preventDefault();
	}, B = (e) => {
		if (A && !e.isComposing) {
			if (e.key === "ArrowDown" || e.key === "ArrowUp") {
				e.preventDefault();
				let t = e.key === "ArrowDown" ? 1 : -1;
				j({
					...A,
					active: (A.active + t + A.items.length) % A.items.length
				});
				return;
			}
			if (e.key === "Enter" || e.key === "Tab") {
				e.preventDefault(), L(A.items[A.active]);
				return;
			}
			if (e.key === "Escape") {
				e.preventDefault(), e.stopPropagation(), F();
				return;
			}
		}
		(e.ctrlKey || e.metaKey) && e.key === "Enter" && !d && !f && o.trim() && (e.preventDefault(), b());
	};
	return /* @__PURE__ */ l(t, { children: [
		T ? /* @__PURE__ */ l(T, {
			editor: w,
			onEdit: D
		}) : /* @__PURE__ */ l("div", {
			class: "vifee-composer-toolbar",
			"aria-hidden": "true"
		}),
		/* @__PURE__ */ l("div", {
			ref: w,
			class: "vifee-composer",
			contentEditable: !0,
			...S ? {
				role: "combobox",
				"aria-expanded": R,
				"aria-autocomplete": "list",
				"aria-haspopup": "listbox",
				"aria-controls": R ? k : void 0,
				"aria-activedescendant": A ? `${k}-${A.active}` : void 0
			} : {
				role: "textbox",
				"aria-multiline": "true"
			},
			"aria-label": c,
			"data-placeholder": c,
			onInput: () => {
				D(), I();
			},
			onBlur: F,
			onPaste: z,
			onBeforeInput: ee,
			onKeyDown: B
		}),
		A && /* @__PURE__ */ l("ul", {
			ref: P,
			id: k,
			class: "vifee-mention-list",
			role: "listbox",
			"aria-label": s("Mention someone", "vifee-visual-feedback"),
			onMouseDown: (e) => e.preventDefault(),
			children: A.items.map((e, t) => /* @__PURE__ */ l("li", {
				id: `${k}-${t}`,
				role: "option",
				"aria-selected": t === A.active,
				class: t === A.active ? "is-active" : void 0,
				onMouseDown: (t) => {
					t.preventDefault(), L(e);
				},
				children: e.label
			}, e.id))
		}),
		C,
		/* @__PURE__ */ l("div", {
			class: "vifee-form-hint",
			children: [x && /* @__PURE__ */ l("button", {
				type: "button",
				class: "vifee-button",
				disabled: d,
				onClick: x,
				children: s("Cancel", "vifee-visual-feedback")
			}), /* @__PURE__ */ l("button", {
				class: "vifee-button vifee-button--primary",
				type: "submit",
				title: "Ctrl+Enter",
				"aria-keyshortcuts": "Control+Enter",
				disabled: d || f || !o.trim(),
				children: u
			})]
		}),
		m && /* @__PURE__ */ l("div", {
			class: "vifee-form-error",
			role: "alert",
			children: [/* @__PURE__ */ l("p", { children: [m, h && ` ${s("Your text is kept.", "vifee-visual-feedback")}`] }), h && /* @__PURE__ */ l("button", {
				type: "button",
				class: "vifee-button",
				disabled: d || f,
				onClick: b,
				children: s("Retry", "vifee-visual-feedback")
			})]
		})
	] });
}
//#endregion
//#region src/core/uuid.ts
function $e() {
	if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e), e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
	let t = Array.from(e, (e) => e.toString(16).padStart(2, "0")).join("");
	return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`;
}
//#endregion
export { k as C, T as D, S as E, C as O, O as S, w as T, oe as _, q as a, se as b, K as c, ue as d, ie as f, me as g, fe as h, De as i, le as l, he as m, Qe as n, ve as o, ge as p, Be as r, _e as s, $e as t, de as u, pe as v, D as w, ae as x, ce as y };
