import { c as e, f as t, n, o as r, r as i, s as a } from "./icons-DaDMbNWK.js";
import { i as o, t as s } from "./i18n-BqCdTz5j.js";
import { a as c, c as l, i as u, o as d } from "./workflow-D4munZ2O.js";
//#region src/ui/use-focus-trap.ts
var f = "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex=\"-1\"])";
function p(e) {
	return Array.from(e.querySelectorAll(f)).filter((t) => t.offsetParent !== null || t === e.ownerDocument.activeElement);
}
function m(t) {
	let n = i(null), o = i(t);
	o.current = t;
	let [s, c] = r(null), l = e((e) => c(e), []);
	return a(() => {
		if (!s) return;
		let e = s.getRootNode();
		n.current = e.activeElement instanceof HTMLElement ? e.activeElement : null, (p(s)[0] ?? s).focus();
		let t = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation(), o.current();
				return;
			}
			if (e.key !== "Tab") return;
			let t = p(s);
			if (t.length === 0) {
				e.preventDefault();
				return;
			}
			let n = s.getRootNode(), r = t[0], i = t[t.length - 1];
			e.shiftKey && n.activeElement === r ? (e.preventDefault(), i.focus()) : !e.shiftKey && n.activeElement === i && (e.preventDefault(), r.focus());
		};
		return s.addEventListener("keydown", t), () => {
			s.removeEventListener("keydown", t);
			let e = n.current;
			e?.isConnected && e.focus();
		};
	}, [s]), l;
}
//#endregion
//#region src/features/screenshot/attachment-gallery.tsx
function h({ attachments: e, gateway: i }) {
	let [a, o] = r(null);
	return e.length === 0 ? null : /* @__PURE__ */ n(t, { children: [/* @__PURE__ */ n("ul", {
		class: "vifee-attachment-gallery",
		"aria-label": s("Screenshots", "vifee-visual-feedback"),
		children: e.map((e) => /* @__PURE__ */ n(g, {
			attachment: e,
			gateway: i,
			onOpen: o
		}, e.uuid))
	}), a && /* @__PURE__ */ n("div", {
		class: "vifee-lightbox",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": s("Screenshot preview", "vifee-visual-feedback"),
		children: [/* @__PURE__ */ n("div", {
			class: "vifee-lightbox__backdrop",
			onClick: () => o(null)
		}), /* @__PURE__ */ n("div", {
			class: "vifee-lightbox__frame",
			children: [/* @__PURE__ */ n("div", {
				class: "vifee-lightbox__actions",
				children: [/* @__PURE__ */ n(l, {
					label: s("Open in a new tab", "vifee-visual-feedback"),
					icon: "arrow-up-right",
					onClick: () => window.open(a, "_blank", "noopener,noreferrer")
				}), /* @__PURE__ */ n(l, {
					label: s("Close preview", "vifee-visual-feedback"),
					icon: "x",
					onClick: () => o(null)
				})]
			}), /* @__PURE__ */ n("img", {
				src: a,
				alt: s("Comment screenshot", "vifee-visual-feedback")
			})]
		})]
	})] });
}
function g({ attachment: e, gateway: t, onOpen: i }) {
	let o = e.downloadUrl.startsWith("blob:") ? e.downloadUrl : null, [c, l] = r(o);
	return a(() => {
		if (o) return;
		let n = !0, r = null;
		return t.downloadAttachment(e.uuid).then((e) => {
			n && (r = URL.createObjectURL(e), l(r));
		}).catch(() => void 0), () => {
			n = !1, r && URL.revokeObjectURL(r);
		};
	}, [e.uuid, t]), /* @__PURE__ */ n("li", { children: c ? /* @__PURE__ */ n("button", {
		type: "button",
		class: "vifee-attachment-gallery__thumb",
		onClick: () => i(c),
		"aria-label": s("Open screenshot", "vifee-visual-feedback"),
		children: /* @__PURE__ */ n("img", {
			src: c,
			alt: s("Comment screenshot", "vifee-visual-feedback")
		})
	}) : /* @__PURE__ */ n("span", { children: s("Loading image…", "vifee-visual-feedback") }) });
}
//#endregion
//#region src/features/comments/discussion-meta.ts
function _(e) {
	let t = Math.max(1, Math.floor((Date.now() - Date.parse(e)) / 1e3));
	return t < 60 ? s("now", "vifee-visual-feedback") : t < 3600 ? o(s("%d min", "vifee-visual-feedback"), Math.floor(t / 60)) : t < 86400 ? o(s("%d hr", "vifee-visual-feedback"), Math.floor(t / 3600)) : o(s("%d d", "vifee-visual-feedback"), Math.floor(t / 86400));
}
function v(e) {
	let t = (e ?? "").trim();
	if (t === "") return "?";
	let n = t.split(/\s+/).filter(Boolean);
	return (n.length > 1 ? n.slice(0, 2).map((e) => e[0]).join("") : t.slice(0, 2)).toUpperCase();
}
//#endregion
//#region src/features/comments/workflow-selects.tsx
function y({ value: e, disabled: t, onChange: r }) {
	return /* @__PURE__ */ n("label", {
		class: "vifee-workflow-select",
		children: [/* @__PURE__ */ n("span", {
			class: "screen-reader-text",
			children: s("Status", "vifee-visual-feedback")
		}), /* @__PURE__ */ n("select", {
			"aria-label": s("Status", "vifee-visual-feedback"),
			value: e,
			disabled: t,
			onChange: (e) => r(e.currentTarget.value),
			children: d().map((e) => /* @__PURE__ */ n("option", {
				value: e.key,
				children: e.label
			}, e.key))
		})]
	});
}
function b({ value: e, disabled: t, onChange: r }) {
	return /* @__PURE__ */ n("label", {
		class: "vifee-workflow-select",
		children: [/* @__PURE__ */ n("span", {
			class: "screen-reader-text",
			children: s("Priority", "vifee-visual-feedback")
		}), /* @__PURE__ */ n("select", {
			"aria-label": s("Priority", "vifee-visual-feedback"),
			value: e,
			disabled: t,
			onChange: (e) => r(e.currentTarget.value),
			children: c().map((e) => /* @__PURE__ */ n("option", {
				value: e.key,
				children: e.label
			}, e.key))
		})]
	});
}
function x({ value: e, disabled: t, onChange: r }) {
	return /* @__PURE__ */ n("label", {
		class: "vifee-workflow-select",
		children: [/* @__PURE__ */ n("span", {
			class: "screen-reader-text",
			children: s("Issue type", "vifee-visual-feedback")
		}), /* @__PURE__ */ n("select", {
			"aria-label": s("Issue type", "vifee-visual-feedback"),
			value: e,
			disabled: t,
			onChange: (e) => r(e.currentTarget.value),
			children: u().map((e) => /* @__PURE__ */ n("option", {
				value: e.key,
				children: e.label
			}, e.key))
		})]
	});
}
//#endregion
export { _ as a, v as i, b as n, h as o, y as r, m as s, x as t };
