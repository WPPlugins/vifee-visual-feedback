import { a as e, n as t, o as n, r, s as i, t as a } from "./icons-DaDMbNWK.js";
import { t as o } from "./i18n-BqCdTz5j.js";
import { c as s, n as c, r as l, s as u } from "./workflow-D4munZ2O.js";
import { t as d } from "./position-observer-DgDoGB8o.js";
import { a as f, o as p, r as m, s as h } from "./workflow-selects-DkzrlReQ.js";
//#region src/features/comments/comment-popover.tsx
function g({ feedback: g, number: _, gateway: v, onClose: y, onOpenDetails: b, onUpdated: x }) {
	let [S, C] = n(null), [w, T] = n(!1), [E, D] = n(null);
	i(() => d(g.anchor, (e) => {
		C({
			left: e.x - window.scrollX + 24,
			top: e.y - window.scrollY - 24
		});
	}), [g.anchor]);
	let O = r(null), k = r(!1);
	e(() => {
		let e = O.current;
		if (!e || !S) return;
		let t = () => {
			let t = e.getBoundingClientRect(), n = Math.max(8, window.innerWidth - t.width - 8), r = Math.max(8, window.innerHeight - t.height - 8), i = Math.min(Math.max(S.left, 8), n), a = Math.min(Math.max(S.top, 8), r);
			(i !== S.left || a !== S.top) && C({
				left: i,
				top: a
			});
		};
		if (k.current || getComputedStyle(e).animationName === "none") {
			t();
			return;
		}
		let n = () => {
			k.current = !0, t();
		};
		return e.addEventListener("animationend", n, { once: !0 }), () => e.removeEventListener("animationend", n);
	}, [S]);
	async function A(e) {
		if (!w) {
			T(!0), D(null);
			try {
				x(await v.update(g.uuid, g.recordVersion, e));
			} catch (e) {
				D(e instanceof Error ? e.message : o("Failed to save the change.", "vifee-visual-feedback"));
			} finally {
				T(!1);
			}
		}
	}
	let j = h(y);
	return S ? /* @__PURE__ */ t("section", {
		ref: (e) => {
			O.current = e, j(e);
		},
		class: `vifee-popover is-priority-${g.priority}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": o("Comment preview", "vifee-visual-feedback"),
		tabIndex: -1,
		style: S,
		children: [
			/* @__PURE__ */ t("header", {
				class: "vifee-popover__header",
				children: [/* @__PURE__ */ t("div", {
					class: "vifee-popover__badge",
					children: [
						/* @__PURE__ */ t("strong", { children: ["#", _] }),
						/* @__PURE__ */ t("span", {
							class: `vifee-priority-badge is-${g.priority}`,
							children: l(g.priority)
						}),
						g.issueType && /* @__PURE__ */ t("span", {
							class: `vifee-issue-type-badge is-${g.issueType}`,
							children: c(g.issueType)
						})
					]
				}), /* @__PURE__ */ t("div", {
					class: "vifee-popover__header-actions",
					children: [/* @__PURE__ */ t("button", {
						type: "button",
						class: "vifee-popover__details",
						onClick: b,
						children: [/* @__PURE__ */ t(a, {
							name: "maximize-2",
							size: 14
						}), /* @__PURE__ */ t("span", { children: o("Open full thread", "vifee-visual-feedback") })]
					}), /* @__PURE__ */ t(s, {
						label: o("Close", "vifee-visual-feedback"),
						icon: "x",
						onClick: y
					})]
				})]
			}),
			/* @__PURE__ */ t("div", {
				class: "vifee-popover__content vifee-md",
				dangerouslySetInnerHTML: { __html: u(g.content) }
			}),
			/* @__PURE__ */ t(p, {
				attachments: g.attachments ?? [],
				gateway: v
			}),
			/* @__PURE__ */ t("footer", {
				class: "vifee-popover__footer",
				children: [/* @__PURE__ */ t("span", { children: [
					"#",
					_,
					" · ",
					f(g.createdAt)
				] }), /* @__PURE__ */ t(m, {
					value: g.status,
					disabled: w || !g.permissions?.canChangeStatus,
					onChange: (e) => void A({ status: e })
				})]
			}),
			E && /* @__PURE__ */ t("p", {
				class: "vifee-form-error",
				role: "alert",
				children: E
			})
		]
	}) : null;
}
//#endregion
export { g as CommentPopover };
