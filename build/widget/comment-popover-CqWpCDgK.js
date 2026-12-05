import { i as e, o as t, t as n } from "./hooks.module-CwpmD7DF.js";
import { i as r, n as i, t as a } from "./i18n-Brv26ETy.js";
import { c as o, g as s, h as c, m as l, r as u } from "./uuid-Dgo-Zb8R.js";
import { n as d, t as f } from "./icons-P4pw8tLs.js";
import { t as p } from "./use-anchored-position-gwwacZC7.js";
import { a as m, d as h, l as g, n as _, o as v, t as y, u as b } from "./use-full-feedback-BKhJRP1n.js";
//#region src/features/comments/comment-popover.tsx
function x({ feedback: x, onClose: S, onOpenDetails: C, onUpdated: w, onGone: T }) {
	let { busy: E, error: D, update: O } = _(x, w, T), [k] = y(x, !0, w), [A, j] = e(!1), [M, N] = e(x.replyCount ?? 0);
	t(() => {
		N(x.replyCount ?? 0);
	}, [x.replyCount]);
	let P = n(null), F = p(x.anchor, P), I = h(S);
	return F ? /* @__PURE__ */ d("section", {
		ref: (e) => {
			P.current = e, I(e);
		},
		class: "vifee-popover",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": a("Comment preview", "vifee-visual-feedback"),
		tabIndex: -1,
		style: {
			"--vifee-anchor-left": `${F.left}px`,
			"--vifee-anchor-top": `${F.top}px`
		},
		children: [
			/* @__PURE__ */ d("header", {
				class: "vifee-popover__header",
				children: [/* @__PURE__ */ d("div", {
					class: "vifee-popover__badge",
					children: [
						x.ref && /* @__PURE__ */ d("strong", { children: x.ref }),
						/* @__PURE__ */ d("span", {
							class: "vifee-popover__author",
							children: x.author.displayName ?? x.author.identity
						}),
						/* @__PURE__ */ d("span", { children: g(x.createdAt) })
					]
				}), /* @__PURE__ */ d("div", {
					class: "vifee-popover__header-actions",
					children: [/* @__PURE__ */ d(o, {
						class: "vifee-popover__details",
						label: a("Open full thread", "vifee-visual-feedback"),
						icon: "panel-right",
						onClick: C
					}), /* @__PURE__ */ d(o, {
						label: a("Close", "vifee-visual-feedback"),
						icon: "x",
						onClick: S
					})]
				})]
			}),
			/* @__PURE__ */ d("div", {
				class: "vifee-popover__content vifee-md",
				dangerouslySetInnerHTML: { __html: u(x.content) }
			}),
			/* @__PURE__ */ d(b, {
				attachments: x.attachments ?? [],
				pin: x.metadata.pin
			}),
			M > 0 && /* @__PURE__ */ d("button", {
				type: "button",
				class: "vifee-popover__replies",
				"aria-expanded": A,
				onClick: () => j(!A),
				children: [
					/* @__PURE__ */ d(f, {
						name: "message-circle",
						size: 14
					}),
					/* @__PURE__ */ d("span", { children: r(i("%d reply", "%d replies", M, "vifee-visual-feedback"), M) }),
					/* @__PURE__ */ d(f, {
						name: A ? "chevron-up" : "chevron-down",
						size: 14
					})
				]
			}),
			/* @__PURE__ */ d(v, {
				feedback: x,
				open: A,
				technical: !1,
				onReplyCountChange: N,
				onReplied: () => {
					A || N((e) => e + 1), j(!0);
				}
			}),
			/* @__PURE__ */ d("footer", {
				class: "vifee-popover__footer",
				children: [/* @__PURE__ */ d(m, {
					feedback: x,
					busy: E,
					onChange: (e) => O({ status: e })
				}), /* @__PURE__ */ d("div", {
					class: "vifee-popover__tags",
					children: [x.issueType && /* @__PURE__ */ d("span", {
						class: `vifee-issue-type-badge is-${x.issueType}`,
						style: c(x.issueType),
						children: l(x.issueType)
					}), x.priority !== "normal" && /* @__PURE__ */ d("span", {
						class: `vifee-priority-badge is-${x.priority}`,
						children: s(x.priority)
					})]
				})]
			}),
			(D || k) && /* @__PURE__ */ d("p", {
				class: "vifee-form-error",
				role: "alert",
				children: D ?? a("Failed to load comments.", "vifee-visual-feedback")
			})
		]
	}) : null;
}
//#endregion
export { x as CommentPopover };
