import { n as e } from "./icons-DOUpQQtC.js";
import { i as t, t as n } from "./hooks.module-D3JSSoiJ.js";
import { t as r } from "./i18n-BqCdTz5j.js";
import { a as i, d as a, f as o, p as s, t as c } from "./render-C3q9eDxl.js";
import { t as l } from "./use-anchored-position-fmSQ3tLo.js";
import { a as u, o as d, r as f, s as p } from "./workflow-selects-BSAigQA1.js";
//#region src/features/comments/comment-popover.tsx
function m({ feedback: m, gateway: h, onClose: g, onOpenDetails: _, onUpdated: v }) {
	let [y, b] = t(!1), [x, S] = t(null), C = n(null), w = l(m.anchor, C);
	async function T(e) {
		if (y) return !1;
		b(!0), S(null);
		try {
			return v(await h.update(m.uuid, m.recordVersion, e)), !0;
		} catch (e) {
			return S(e instanceof Error ? e.message : r("Failed to save the change.", "vifee-visual-feedback")), !1;
		} finally {
			b(!1);
		}
	}
	let E = p(g);
	return w ? /* @__PURE__ */ e("section", {
		ref: (e) => {
			C.current = e, E(e);
		},
		class: "vifee-popover",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": r("Comment preview", "vifee-visual-feedback"),
		tabIndex: -1,
		style: {
			"--vifee-anchor-left": `${w.left}px`,
			"--vifee-anchor-top": `${w.top}px`
		},
		children: [
			/* @__PURE__ */ e("header", {
				class: "vifee-popover__header",
				children: [/* @__PURE__ */ e("div", {
					class: "vifee-popover__badge",
					children: [
						m.ref && /* @__PURE__ */ e("strong", { children: m.ref }),
						/* @__PURE__ */ e("span", {
							class: `vifee-priority-badge is-${m.priority}`,
							children: s(m.priority)
						}),
						m.issueType && /* @__PURE__ */ e("span", {
							class: `vifee-issue-type-badge is-${m.issueType}`,
							style: o(m.issueType),
							children: a(m.issueType)
						})
					]
				}), /* @__PURE__ */ e("div", {
					class: "vifee-popover__header-actions",
					children: [/* @__PURE__ */ e(i, {
						class: "vifee-popover__details",
						label: r("Open full thread", "vifee-visual-feedback"),
						icon: "maximize-2",
						onClick: _
					}), /* @__PURE__ */ e(i, {
						label: r("Close", "vifee-visual-feedback"),
						icon: "x",
						onClick: g
					})]
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-popover__content vifee-md",
				dangerouslySetInnerHTML: { __html: c(m.content) }
			}),
			/* @__PURE__ */ e(d, {
				attachments: m.attachments ?? [],
				gateway: h,
				pin: m.metadata.pin
			}),
			/* @__PURE__ */ e("footer", {
				class: "vifee-popover__footer",
				children: [/* @__PURE__ */ e("span", { children: u(m.createdAt) }), /* @__PURE__ */ e(f, {
					feedback: m,
					busy: y,
					onChange: (e) => T({ status: e })
				})]
			}),
			x && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: x
			})
		]
	}) : null;
}
//#endregion
export { m as CommentPopover };
