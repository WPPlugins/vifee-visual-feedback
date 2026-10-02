import { a as e, n as t, o as n, r, s as i, t as a } from "./icons-DaDMbNWK.js";
import { t as o } from "./i18n-BqCdTz5j.js";
import { a as s, d as c, f as l, o as u, s as d } from "./workflow-Dw8L1KCM.js";
import { n as f } from "./position-observer-Ca1OQG43.js";
import { a as p, o as m, r as h, s as g } from "./workflow-selects-BHIyJq-1.js";
//#region src/features/comments/comment-popover.tsx
function _({ feedback: _, number: v, gateway: y, onClose: b, onOpenDetails: x, onUpdated: S }) {
	let [C, w] = n(null), [T, E] = n(!1), [D, O] = n(null);
	i(() => f(_.anchor, (e) => {
		w({
			left: e.x - window.scrollX + 24,
			top: e.y - window.scrollY - 24
		});
	}), [_.anchor]);
	let k = r(null), A = r(!1);
	e(() => {
		let e = k.current;
		if (!e || !C) return;
		let t = () => {
			let t = e.getBoundingClientRect(), n = Math.max(8, window.innerWidth - t.width - 8), r = Math.max(8, window.innerHeight - t.height - 8), i = Math.min(Math.max(C.left, 8), n), a = Math.min(Math.max(C.top, 8), r);
			(i !== C.left || a !== C.top) && w({
				left: i,
				top: a
			});
		};
		if (A.current || getComputedStyle(e).animationName === "none") {
			t();
			return;
		}
		let n = () => {
			A.current = !0, t();
		};
		return e.addEventListener("animationend", n, { once: !0 }), () => e.removeEventListener("animationend", n);
	}, [C]);
	async function j(e) {
		if (!T) {
			E(!0), O(null);
			try {
				S(await y.update(_.uuid, _.recordVersion, e));
			} catch (e) {
				O(e instanceof Error ? e.message : o("Failed to save the change.", "vifee-visual-feedback"));
			} finally {
				E(!1);
			}
		}
	}
	let M = g(b);
	return C ? /* @__PURE__ */ t("section", {
		ref: (e) => {
			k.current = e, M(e);
		},
		class: `vifee-popover is-priority-${_.priority}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": o("Comment preview", "vifee-visual-feedback"),
		tabIndex: -1,
		style: C,
		children: [
			/* @__PURE__ */ t("header", {
				class: "vifee-popover__header",
				children: [/* @__PURE__ */ t("div", {
					class: "vifee-popover__badge",
					children: [
						/* @__PURE__ */ t("strong", { children: ["#", v] }),
						/* @__PURE__ */ t("span", {
							class: `vifee-priority-badge is-${_.priority}`,
							children: d(_.priority)
						}),
						_.issueType && /* @__PURE__ */ t("span", {
							class: `vifee-issue-type-badge is-${_.issueType}`,
							style: u(_.issueType),
							children: s(_.issueType)
						})
					]
				}), /* @__PURE__ */ t("div", {
					class: "vifee-popover__header-actions",
					children: [/* @__PURE__ */ t("button", {
						type: "button",
						class: "vifee-popover__details",
						onClick: x,
						children: [/* @__PURE__ */ t(a, {
							name: "maximize-2",
							size: 14
						}), /* @__PURE__ */ t("span", { children: o("Open full thread", "vifee-visual-feedback") })]
					}), /* @__PURE__ */ t(l, {
						label: o("Close", "vifee-visual-feedback"),
						icon: "x",
						onClick: b
					})]
				})]
			}),
			/* @__PURE__ */ t("div", {
				class: "vifee-popover__content vifee-md",
				dangerouslySetInnerHTML: { __html: c(_.content) }
			}),
			/* @__PURE__ */ t(m, {
				attachments: _.attachments ?? [],
				gateway: y
			}),
			/* @__PURE__ */ t("footer", {
				class: "vifee-popover__footer",
				children: [/* @__PURE__ */ t("span", { children: [
					"#",
					v,
					" · ",
					p(_.createdAt)
				] }), /* @__PURE__ */ t(h, {
					value: _.status,
					disabled: T || !_.permissions?.canChangeStatus,
					onChange: (e) => void j({ status: e })
				})]
			}),
			D && /* @__PURE__ */ t("p", {
				class: "vifee-form-error",
				role: "alert",
				children: D
			})
		]
	}) : null;
}
//#endregion
export { _ as CommentPopover };
