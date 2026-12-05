import { n as e } from "./icons-DOUpQQtC.js";
import { i as t, t as n } from "./hooks.module-D3JSSoiJ.js";
import { t as r } from "./i18n-BqCdTz5j.js";
import { a as i, d as a, f as o, p as s, t as c } from "./render-B_ZpNLxo.js";
import { t as l } from "./use-anchored-position-D946B5cC.js";
import { c as u, i as d, o as f, s as p, t as m } from "./use-full-feedback-BkSt3HOu.js";
//#region src/features/comments/comment-popover.tsx
function h({ feedback: h, gateway: g, onClose: _, onOpenDetails: v, onUpdated: y }) {
	let [b, x] = t(!1), [S, C] = t(null), [w] = m(h, g, !0, y), T = n(null), E = l(h.anchor, T);
	async function D(e) {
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
	let O = u(_);
	return E ? /* @__PURE__ */ e("section", {
		ref: (e) => {
			T.current = e, O(e);
		},
		class: "vifee-popover",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": r("Comment preview", "vifee-visual-feedback"),
		tabIndex: -1,
		style: {
			"--vifee-anchor-left": `${E.left}px`,
			"--vifee-anchor-top": `${E.top}px`
		},
		children: [
			/* @__PURE__ */ e("header", {
				class: "vifee-popover__header",
				children: [/* @__PURE__ */ e("div", {
					class: "vifee-popover__badge",
					children: [
						h.ref && /* @__PURE__ */ e("strong", { children: h.ref }),
						/* @__PURE__ */ e("span", {
							class: `vifee-priority-badge is-${h.priority}`,
							children: s(h.priority)
						}),
						h.issueType && /* @__PURE__ */ e("span", {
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
			/* @__PURE__ */ e(p, {
				attachments: h.attachments ?? [],
				gateway: g,
				pin: h.metadata.pin
			}),
			/* @__PURE__ */ e("footer", {
				class: "vifee-popover__footer",
				children: [/* @__PURE__ */ e("span", { children: f(h.createdAt) }), /* @__PURE__ */ e(d, {
					feedback: h,
					busy: b,
					onChange: (e) => D({ status: e })
				})]
			}),
			(S || w) && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: S ?? r("Failed to load comments.", "vifee-visual-feedback")
			})
		]
	}) : null;
}
//#endregion
export { h as CommentPopover };
