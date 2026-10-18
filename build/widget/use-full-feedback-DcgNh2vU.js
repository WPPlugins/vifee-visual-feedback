import { n as e, o as t, t as n } from "./icons-BhS7eNqX.js";
import { i as r, o as i, s as a, t as o } from "./hooks.module-gcH7tUCZ.js";
import { i as s, t as c } from "./i18n-BqCdTz5j.js";
import { _ as l, a as u, g as d, h as f, m as p, v as m } from "./render-Ck6R6_h8.js";
//#region src/ui/use-focus-trap.ts
var h = "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex=\"-1\"])";
function g(e) {
	return Array.from(e.querySelectorAll(h)).filter((t) => t.offsetParent !== null || t === e.ownerDocument.activeElement);
}
function _(e, t = !0) {
	let n = o(null), s = o(e);
	s.current = e;
	let [c, l] = r(null), u = a((e) => l(e), []);
	return i(() => {
		if (!c) return;
		let e = c.getRootNode();
		n.current = e.activeElement instanceof HTMLElement ? e.activeElement : null, (g(c)[0] ?? c).focus();
		let r = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation(), s.current();
				return;
			}
			if (e.key !== "Tab" || !t) return;
			let n = g(c);
			if (n.length === 0) {
				e.preventDefault();
				return;
			}
			let r = c.getRootNode(), i = n[0], a = n[n.length - 1];
			e.shiftKey && r.activeElement === i ? (e.preventDefault(), a.focus()) : !e.shiftKey && r.activeElement === a && (e.preventDefault(), i.focus());
		};
		return c.addEventListener("keydown", r), () => {
			c.removeEventListener("keydown", r);
			let t = n.current;
			t?.isConnected ? t.focus() : e.querySelector(".vifee-launcher--sidebar:not([hidden])")?.focus();
		};
	}, [c, t]), u;
}
//#endregion
//#region src/features/screenshot/attachment-gallery.tsx
function v({ attachments: n, gateway: i, pin: a }) {
	let [o, s] = r(null), l = n.filter((e) => e.mimeType.startsWith("image/"));
	return l.length === 0 ? null : /* @__PURE__ */ e(t, { children: [/* @__PURE__ */ e("ul", {
		class: "vifee-attachment-gallery",
		"aria-label": c("Screenshots", "vifee-visual-feedback"),
		children: l.map((t, n) => /* @__PURE__ */ e(y, {
			attachment: t,
			gateway: i,
			onOpen: s,
			focus: n === 0 ? a : void 0
		}, t.uuid))
	}), o && /* @__PURE__ */ e("div", {
		class: "vifee-lightbox",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": c("Screenshot preview", "vifee-visual-feedback"),
		children: [/* @__PURE__ */ e("div", {
			class: "vifee-lightbox__backdrop",
			onClick: () => s(null)
		}), /* @__PURE__ */ e("div", {
			class: "vifee-lightbox__frame",
			children: [/* @__PURE__ */ e("div", {
				class: "vifee-lightbox__actions",
				children: [/* @__PURE__ */ e(u, {
					label: c("Open in a new tab", "vifee-visual-feedback"),
					icon: "arrow-up-right",
					onClick: () => window.open(o, "_blank", "noopener,noreferrer")
				}), /* @__PURE__ */ e(u, {
					label: c("Close preview", "vifee-visual-feedback"),
					icon: "x",
					onClick: () => s(null)
				})]
			}), /* @__PURE__ */ e("img", {
				src: o,
				alt: c("Comment screenshot", "vifee-visual-feedback")
			})]
		})]
	})] });
}
function y({ attachment: t, gateway: n, onOpen: a, focus: o }) {
	let s = t.downloadUrl.startsWith("blob:") ? t.downloadUrl : null, [l, u] = r(s);
	return i(() => {
		if (s) return;
		let e = !0, r = null;
		return n.downloadAttachment(t.uuid).then((t) => {
			e && (r = URL.createObjectURL(t), u(r));
		}).catch(() => void 0), () => {
			e = !1, r && URL.revokeObjectURL(r);
		};
	}, [t.uuid, n]), /* @__PURE__ */ e("li", { children: l ? /* @__PURE__ */ e("button", {
		type: "button",
		class: "vifee-attachment-gallery__thumb",
		onClick: () => a(l),
		"aria-label": c("Open screenshot", "vifee-visual-feedback"),
		children: /* @__PURE__ */ e("img", {
			src: l,
			alt: c("Comment screenshot", "vifee-visual-feedback"),
			style: o ? { objectPosition: `${o.x}% ${o.y}%` } : void 0
		})
	}) : /* @__PURE__ */ e("span", { children: c("Loading image…", "vifee-visual-feedback") }) });
}
//#endregion
//#region src/features/comments/discussion-meta.ts
function b(e) {
	let t = Math.max(1, Math.floor((Date.now() - Date.parse(e)) / 1e3));
	return t < 60 ? c("now", "vifee-visual-feedback") : t < 3600 ? s(c("%d min", "vifee-visual-feedback"), Math.floor(t / 60)) : t < 86400 ? s(c("%d hr", "vifee-visual-feedback"), Math.floor(t / 3600)) : s(c("%d d", "vifee-visual-feedback"), Math.floor(t / 86400));
}
function x(e) {
	let t = (e ?? "").trim();
	if (t === "") return "?";
	let n = t.split(/\s+/).filter(Boolean);
	return (n.length > 1 ? n.slice(0, 2).map((e) => e[0]).join("") : t.slice(0, 2)).toUpperCase();
}
//#endregion
//#region src/features/comments/workflow-selects.tsx
function S({ value: t, disabled: n, options: r = m(), onChange: i }) {
	return /* @__PURE__ */ e("label", {
		class: "vifee-workflow-select",
		children: [/* @__PURE__ */ e("span", {
			class: "screen-reader-text",
			children: c("Status", "vifee-visual-feedback")
		}), /* @__PURE__ */ e("select", {
			"aria-label": c("Status", "vifee-visual-feedback"),
			value: t,
			disabled: n,
			onChange: (e) => i(e.currentTarget.value),
			children: r.map((t) => /* @__PURE__ */ e("option", {
				value: t.key,
				disabled: t.disabled,
				children: t.label
			}, t.key))
		})]
	});
}
function C({ feedback: t, busy: a, onChange: o }) {
	let [s, l] = r(!1);
	i(() => {
		if (!s) return;
		let e = window.setTimeout(() => l(!1), 2e3);
		return () => window.clearTimeout(e);
	}, [s]);
	let u = p(t.status);
	return t.permissions?.canChangeStatus && u ? /* @__PURE__ */ e("span", {
		class: "vifee-status-control",
		children: [
			/* @__PURE__ */ e("span", {
				class: `vifee-status-dot is-${t.status}`,
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ e(S, {
				value: t.status,
				options: u,
				disabled: a,
				onChange: async (e) => {
					l(!1), await o(e) && l(!0);
				}
			}),
			/* @__PURE__ */ e("span", {
				class: "vifee-saved",
				role: "status",
				children: s ? c("Saved", "vifee-visual-feedback") : ""
			})
		]
	}) : /* @__PURE__ */ e("span", {
		class: `vifee-state is-${t.status}`,
		children: [t.status === "resolved" && /* @__PURE__ */ e(n, {
			name: "check",
			size: 12
		}), f(t.status)]
	});
}
function w({ value: t, disabled: n, onChange: r }) {
	return /* @__PURE__ */ e("label", {
		class: "vifee-workflow-select",
		children: [/* @__PURE__ */ e("span", {
			class: "screen-reader-text",
			children: c("Priority", "vifee-visual-feedback")
		}), /* @__PURE__ */ e("select", {
			"aria-label": c("Priority", "vifee-visual-feedback"),
			value: t,
			disabled: n,
			onChange: (e) => r(e.currentTarget.value),
			children: l().map((t) => /* @__PURE__ */ e("option", {
				value: t.key,
				children: t.label
			}, t.key))
		})]
	});
}
function T({ value: t, disabled: n, onChange: r }) {
	return /* @__PURE__ */ e("label", {
		class: "vifee-workflow-select",
		children: [/* @__PURE__ */ e("span", {
			class: "screen-reader-text",
			children: c("Issue type", "vifee-visual-feedback")
		}), /* @__PURE__ */ e("select", {
			"aria-label": c("Issue type", "vifee-visual-feedback"),
			value: t,
			disabled: n,
			onChange: (e) => r(e.currentTarget.value),
			children: d().map((t) => /* @__PURE__ */ e("option", {
				value: t.key,
				children: t.label
			}, t.key))
		})]
	});
}
//#endregion
//#region src/features/comments/use-full-feedback.ts
function E(e, t, n, a) {
	let [o, s] = r(!1), [c, l] = r(0);
	return i(() => {
		if (!n || !e.partial || !t.getFeedback) return;
		let r = !0;
		return s(!1), t.getFeedback(e.uuid).then((e) => {
			r && a(e);
		}, () => {
			r && s(!0);
		}), () => {
			r = !1;
		};
	}, [
		e.uuid,
		e.partial,
		n,
		t,
		c
	]), [o, () => l((e) => e + 1)];
}
//#endregion
export { x as a, _ as c, C as i, T as n, b as o, w as r, v as s, E as t };
