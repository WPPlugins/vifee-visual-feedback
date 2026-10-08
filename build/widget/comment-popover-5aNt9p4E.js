import { n as e } from "./icons-DOUpQQtC.js";
import { i as t, t as n } from "./hooks.module-BG45p6Fk.js";
import { t as r } from "./i18n-BqCdTz5j.js";
import { a as i, d as a, f as o, p as s, t as c, u as l } from "./render-C_-40N9-.js";
import { t as u } from "./use-anchored-position-BExkXJXl.js";
import { a as d, o as f, r as p, s as m } from "./workflow-selects-ChWnELwY.js";
//#region src/features/comments/comment-popover.tsx
function h({ feedback: h, gateway: g, onClose: _, onOpenDetails: v, onUpdated: y }) {
	let [b, x] = t(!1), [S, C] = t(null), w = n(null), T = u(h.anchor, w);
	async function E(e) {
		if (b) return !1;
		x(!0), C(null);
		try {
			return y(await g.update(h.uuid, h.recordVersion, e)), !0;
		} catch (e) {
			return C(e instanceof Error ? e.message : r("Failed to save the change.", "vifee-visual-feedback")), !1;
		} finally {
			x(!1);
		}
	}
	let D = m(_);
	return T ? /* @__PURE__ */ e("section", {
		ref: (e) => {
			w.current = e, D(e);
		},
		class: "vifee-popover",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": r("Comment preview", "vifee-visual-feedback"),
		tabIndex: -1,
		style: {
			left: T.left,
			top: T.top
		},
		children: [
			/* @__PURE__ */ e("header", {
				class: "vifee-popover__header",
				children: [/* @__PURE__ */ e("div", {
					class: "vifee-popover__badge",
					children: [
						h.ref && /* @__PURE__ */ e("strong", { children: h.ref }),
						l() && /* @__PURE__ */ e("span", {
							class: `vifee-priority-badge is-${h.priority}`,
							children: s(h.priority)
						}),
						l() && h.issueType && /* @__PURE__ */ e("span", {
							class: `vifee-issue-type-badge is-${h.issueType}`,
							style: o(h.issueType),
							children: a(h.issueType)
						})
					]
				}), /* @__PURE__ */ e("div", {
					class: "vifee-popover__header-actions",
					children: [/* @__PURE__ */ e(i, {
						class: "vifee-popover__details",
						label: r("Open full thread", "vifee-visual-feedback"),
						icon: "maximize-2",
						onClick: v
					}), /* @__PURE__ */ e(i, {
						label: r("Close", "vifee-visual-feedback"),
						icon: "x",
						onClick: _
					})]
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-popover__content vifee-md",
				dangerouslySetInnerHTML: { __html: c(h.content) }
			}),
			/* @__PURE__ */ e(f, {
				attachments: h.attachments ?? [],
				gateway: g,
				pin: h.metadata.pin
			}),
			/* @__PURE__ */ e("footer", {
				class: "vifee-popover__footer",
				children: [/* @__PURE__ */ e("span", { children: d(h.createdAt) }), /* @__PURE__ */ e(p, {
					feedback: h,
					busy: b,
					onChange: (e) => E({ status: e })
				})]
			}),
			S && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: S
			})
		]
	}) : null;
}
//#endregion
export { h as CommentPopover };
