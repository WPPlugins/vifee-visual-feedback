import { c as e, i as t, n, o as r, r as i, s as a, t as o } from "./icons-DaDMbNWK.js";
import { i as s, t as c } from "./i18n-BqCdTz5j.js";
import { a as l, i as u, o as d, t as f } from "./branding-Dell717I.js";
import { a as p, c as m, d as h, f as g, l as _, o as v, s as y, u as b } from "./workflow-Dw8L1KCM.js";
import { a as x, i as S, n as C, o as w, r as T, s as E, t as D } from "./workflow-selects-BHIyJq-1.js";
//#region src/ui/action-menu.tsx
function O({ label: e = c("More actions", "vifee-visual-feedback"), items: t }) {
	let [s, l] = r(!1), u = i(null);
	return a(() => {
		if (!s) return;
		let e = (e) => {
			u.current && !e.composedPath().includes(u.current) && l(!1);
		};
		return document.addEventListener("pointerdown", e), () => document.removeEventListener("pointerdown", e);
	}, [s]), a(() => {
		if (!s || !u.current) return;
		let e = u.current, t = (e) => {
			e.key === "Escape" && (e.stopPropagation(), l(!1));
		};
		return e.addEventListener("keydown", t), () => e.removeEventListener("keydown", t);
	}, [s]), t.length === 0 ? null : /* @__PURE__ */ n("div", {
		class: "vifee-action-menu",
		ref: u,
		children: [/* @__PURE__ */ n("button", {
			type: "button",
			class: "vifee-icon-button",
			"aria-label": e,
			title: e,
			"aria-expanded": s,
			"aria-haspopup": "menu",
			onClick: () => l((e) => !e),
			children: /* @__PURE__ */ n(o, { name: "ellipsis" })
		}), s && /* @__PURE__ */ n("div", {
			class: "vifee-action-menu__panel",
			role: "menu",
			children: t.map((e) => /* @__PURE__ */ n("button", {
				type: "button",
				role: "menuitem",
				class: e.tone === "danger" ? "is-danger" : "",
				onClick: () => {
					l(!1), e.onSelect();
				},
				children: /* @__PURE__ */ n("span", { children: e.label })
			}))
		})]
	});
}
//#endregion
//#region src/features/comments/reply-composer.tsx
function k({ feedbackUuid: e, gateway: t, onCreated: i, onError: a }) {
	let [o, s] = r(""), [l, f] = r([]), [p, m] = r(!1);
	async function h(n) {
		if (n.preventDefault(), !(!o.trim() || p)) {
			m(!0);
			try {
				let n = await t.createReply(e, {
					content: o.trim(),
					attachmentUuids: l.map((e) => e.uuid)
				}, u());
				s(""), f([]), i(n);
			} catch (e) {
				a(e instanceof Error ? e.message : c("Failed to add the reply.", "vifee-visual-feedback"));
			} finally {
				m(!1);
			}
		}
	}
	return /* @__PURE__ */ n("form", {
		class: "vifee-reply-composer",
		onSubmit: (e) => void h(e),
		children: [
			/* @__PURE__ */ n("label", {
				class: "screen-reader-text",
				htmlFor: `vifee-reply-${e}`,
				children: c("Add reply", "vifee-visual-feedback")
			}),
			/* @__PURE__ */ n("textarea", {
				id: `vifee-reply-${e}`,
				placeholder: c("Add a reply…", "vifee-visual-feedback"),
				value: o,
				onInput: (e) => s(e.currentTarget.value)
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-reply-composer__actions",
				children: [/* @__PURE__ */ n(d, {
					compact: !0,
					gateway: t,
					attachments: l,
					maximum: 3,
					uploadEnabled: !0,
					onChange: f
				}), /* @__PURE__ */ n(g, {
					class: "vifee-reply-composer__send",
					label: c("Send reply", "vifee-visual-feedback"),
					icon: "send",
					type: "submit",
					disabled: p || !o.trim()
				})]
			})
		]
	});
}
//#endregion
//#region src/features/comments/thread.tsx
function A({ feedback: e, gateway: t, onReplyCountChange: i }) {
	let [o, s] = r([]), [u, d] = r(null), [f, p] = r(!1);
	a(() => {
		let n = !0;
		return t.listReplies(e.uuid).then((e) => {
			n && (s((t) => {
				let n = new Set(e.map((e) => e.uuid)), r = [...e, ...t.filter((e) => !n.has(e.uuid))];
				return i?.(r.length), r;
			}), p(!0));
		}).catch((e) => {
			n && (d(j(e)), p(!0));
		}), () => {
			n = !1;
		};
	}, [e.uuid, t]);
	function m(e) {
		s((t) => {
			let n = [...t, e];
			return i?.(n.length), n;
		});
	}
	return /* @__PURE__ */ n("div", {
		class: "vifee-thread",
		children: [
			/* @__PURE__ */ n("ol", {
				class: "vifee-thread__replies",
				"aria-label": c("Replies", "vifee-visual-feedback"),
				"aria-live": f ? "polite" : void 0,
				"aria-relevant": "additions",
				children: o.map((e) => /* @__PURE__ */ n("li", { children: [/* @__PURE__ */ n("div", {
					class: "vifee-chat-row",
					children: [/* @__PURE__ */ n("div", {
						class: "vifee-avatar",
						"aria-hidden": "true",
						children: S(e.author.displayName)
					}), /* @__PURE__ */ n("div", {
						class: "vifee-chat-bubble",
						children: [/* @__PURE__ */ n("div", {
							class: "vifee-md",
							dangerouslySetInnerHTML: { __html: h(e.content) }
						}), /* @__PURE__ */ n(w, {
							attachments: e.attachments ?? [],
							gateway: t
						})]
					})]
				}), /* @__PURE__ */ n("div", {
					class: "vifee-chat-meta",
					children: [/* @__PURE__ */ n("span", { children: e.author.displayName }), /* @__PURE__ */ n("time", {
						dateTime: e.createdAt,
						children: x(e.createdAt)
					})]
				})] }, e.uuid))
			}),
			e.permissions?.canReply && /* @__PURE__ */ n(k, {
				feedbackUuid: e.uuid,
				gateway: t,
				onCreated: m,
				onError: d
			}),
			/* @__PURE__ */ n(l, {
				feedback: e,
				compact: !0
			}),
			u && /* @__PURE__ */ n("p", {
				class: "vifee-form-error",
				role: "alert",
				children: u
			})
		]
	});
}
function j(e) {
	return e instanceof Error ? e.message : c("Failed to load replies.", "vifee-visual-feedback");
}
//#endregion
//#region src/features/sidebar/feedback-card.tsx
function M({ feedback: e, number: t, gateway: i, expanded: l, otherPage: u = !1, onToggle: d, onShowPin: f, onUpdated: m, onRemoved: _ }) {
	let [b, S] = r(e.replyCount ?? 0), [E, k] = r(!1), [j, M] = r(e.content), [N, P] = r(e.priority), [F, I] = r(e.issueType), [L, R] = r(!1), [z, B] = r(null);
	a(() => {
		l || S(e.replyCount ?? 0);
	}, [e.replyCount, l]);
	async function V(t) {
		if (!L) {
			R(!0), B(null);
			try {
				m(await i.update(e.uuid, e.recordVersion, t)), k(!1);
			} catch (e) {
				B(e instanceof Error ? e.message : c("Failed to save the change.", "vifee-visual-feedback"));
			} finally {
				R(!1);
			}
		}
	}
	async function H() {
		if (!(L || !window.confirm(c("Delete this comment?", "vifee-visual-feedback")))) {
			R(!0);
			try {
				await i.remove(e.uuid), _();
			} catch (e) {
				B(e instanceof Error ? e.message : c("Failed to delete the comment.", "vifee-visual-feedback")), R(!1);
			}
		}
	}
	let U = [...e.permissions?.canEdit ? [{
		label: c("Edit comment", "vifee-visual-feedback"),
		onSelect: () => {
			M(e.content), P(e.priority), I(e.issueType), k(!0);
		}
	}] : [], ...e.permissions?.canDelete ? [{
		label: c("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void H()
	}] : []], W = e.author.displayName ?? e.author.identity;
	return /* @__PURE__ */ n("article", {
		class: `vifee-feedback-card is-priority-${e.priority}${l ? " is-expanded" : ""}`,
		"data-feedback-uuid": e.uuid,
		children: [/* @__PURE__ */ n("div", {
			class: "vifee-feedback-card__summary",
			onClick: (e) => {
				e.target?.closest("button, select, a, textarea, input, label, [role=\"menu\"]") || d();
			},
			children: [
				/* @__PURE__ */ n("div", {
					class: "vifee-feedback-card__heading",
					children: [
						t !== void 0 && /* @__PURE__ */ n("span", {
							class: "vifee-feedback-card__number",
							children: ["#", t]
						}),
						/* @__PURE__ */ n("div", {
							class: "vifee-feedback-card__identity",
							children: [
								/* @__PURE__ */ n("strong", { children: W }),
								/* @__PURE__ */ n("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ n("small", { children: x(e.createdAt) })
							]
						}),
						/* @__PURE__ */ n("div", {
							class: "vifee-feedback-card__actions",
							children: [/* @__PURE__ */ n(g, {
								label: c(u ? "Open page" : "Show on page", "vifee-visual-feedback"),
								icon: "crosshair",
								onClick: f
							}), /* @__PURE__ */ n(O, { items: U })]
						})
					]
				}),
				E ? /* @__PURE__ */ n("form", {
					class: "vifee-feedback-card__edit",
					onSubmit: (e) => {
						e.preventDefault(), V({
							content: j.trim(),
							priority: N,
							issueType: F
						});
					},
					children: [
						/* @__PURE__ */ n("textarea", {
							value: j,
							onInput: (e) => M(e.currentTarget.value)
						}),
						/* @__PURE__ */ n("div", {
							class: "vifee-feedback-card__edit-workflow",
							children: [/* @__PURE__ */ n(C, {
								value: N,
								onChange: P
							}), /* @__PURE__ */ n(D, {
								value: F,
								onChange: I
							})]
						}),
						/* @__PURE__ */ n("div", { children: [/* @__PURE__ */ n("button", {
							type: "button",
							class: "vifee-icon-button",
							"aria-label": c("Cancel editing", "vifee-visual-feedback"),
							title: c("Cancel editing", "vifee-visual-feedback"),
							onClick: () => k(!1),
							children: /* @__PURE__ */ n(o, { name: "x" })
						}), /* @__PURE__ */ n("button", {
							type: "submit",
							class: "vifee-icon-button",
							"aria-label": c("Save comment", "vifee-visual-feedback"),
							title: c("Save comment", "vifee-visual-feedback"),
							disabled: L || !j.trim(),
							children: /* @__PURE__ */ n(o, { name: "check" })
						})] })
					]
				}) : /* @__PURE__ */ n("div", {
					class: "vifee-feedback-card__content",
					children: /* @__PURE__ */ n("div", {
						class: "vifee-md",
						dangerouslySetInnerHTML: { __html: h(e.content) }
					})
				}),
				/* @__PURE__ */ n(w, {
					attachments: e.attachments ?? [],
					gateway: i
				}),
				u && /* @__PURE__ */ n("small", {
					class: "vifee-feedback-card__url",
					children: e.page.canonicalUrl
				}),
				/* @__PURE__ */ n("div", {
					class: "vifee-feedback-card__tags",
					children: [/* @__PURE__ */ n("span", {
						class: `vifee-priority-badge is-${e.priority}`,
						children: y(e.priority)
					}), e.issueType && /* @__PURE__ */ n("span", {
						class: `vifee-issue-type-badge is-${e.issueType}`,
						style: v(e.issueType),
						children: p(e.issueType)
					})]
				}),
				/* @__PURE__ */ n("div", {
					class: "vifee-feedback-card__footer",
					children: [/* @__PURE__ */ n(T, {
						value: e.status,
						disabled: L || !e.permissions?.canChangeStatus,
						onChange: (e) => void V({ status: e })
					}), /* @__PURE__ */ n("button", {
						type: "button",
						class: "vifee-feedback-card__toggle",
						"aria-label": c(l ? "Collapse comment" : "Expand comment", "vifee-visual-feedback"),
						"aria-expanded": l,
						onClick: d,
						children: [
							/* @__PURE__ */ n(o, {
								name: "message-circle",
								size: 12
							}),
							/* @__PURE__ */ n("span", { children: s(c(b === 1 ? "%d reply" : "%d replies", "vifee-visual-feedback"), b) }),
							/* @__PURE__ */ n(o, {
								name: l ? "chevron-up" : "chevron-down",
								size: 12,
								class: "vifee-arr"
							})
						]
					})]
				}),
				z && /* @__PURE__ */ n("p", {
					class: "vifee-form-error",
					role: "alert",
					children: z
				})
			]
		}), l && /* @__PURE__ */ n("div", {
			class: "vifee-feedback-card__details",
			children: /* @__PURE__ */ n(A, {
				feedback: e,
				gateway: i,
				onReplyCountChange: S
			})
		})]
	});
}
//#endregion
//#region src/features/sidebar/filters.ts
function N(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.filter((e) => e.page.pageKey !== t).forEach((e) => n.set(e.page.canonicalUrl, [...n.get(e.page.canonicalUrl) ?? [], e])), n;
}
function P(e, t) {
	let n = e.filter((e) => !(t.statuses.length > 0 && !t.statuses.includes(e.status) || t.priorities.length > 0 && !t.priorities.includes(e.priority) || t.issueTypes.length > 0 && !t.issueTypes.includes(e.issueType))), r = _(), i = new Map(r.map((e, t) => [e.key, e.rank ?? r.length - 1 - t])), a = (e, t, n) => {
		let r = i.get(e.priority), a = i.get(t.priority);
		return r === void 0 || a === void 0 ? Number(r === void 0) - Number(a === void 0) : (r - a) * n;
	};
	return n.sort((e, n) => t.sort === "oldest" ? Date.parse(e.createdAt) - Date.parse(n.createdAt) : t.sort === "priority_high" ? a(e, n, 1) : t.sort === "priority_low" ? a(e, n, -1) : Date.parse(n.createdAt) - Date.parse(e.createdAt));
}
//#endregion
//#region src/features/sidebar/sidebar.tsx
var F = {
	statuses: [],
	priorities: [],
	issueTypes: [],
	sort: "newest"
};
function I({ open: o, currentPageKey: l, currentPageNumbers: u, currentFeedback: d, allFeedback: p, loadingOther: h, gateway: v, actorName: y, initialExpandedUuid: x = null, onAdd: C, onLocate: w, onNavigate: T, onClose: D, onUpdated: O, onRemoved: k }) {
	let [A, j] = r("current-page"), [I, R] = r(F), [B, V] = r(!1), [H, U] = r(x);
	a(() => {
		x && U(x);
	}, [x]), a(() => {
		o || V(!1);
	}, [o]);
	let W = t(() => N(p, l), [p, l]), G = [...W.values()].reduce((e, t) => e + t.length, 0), K = P(d, I), q = new Map([...W.entries()].map(([e, t]) => [e, P(t, I)]).filter(([, e]) => e.length > 0)), J = [...q.values()].reduce((e, t) => e + t.length, 0), Y = I.statuses.length + I.priorities.length + I.issueTypes.length, X = Y > 0 || I.sort !== "newest", Z = () => R(F), Q = E(D), $ = i(null), ee = e((e) => {
		$.current = e, Q(o ? e : null);
	}, [o, Q]);
	return a(() => {
		if (!o || !x || H !== x) return;
		let e = requestAnimationFrame(() => {
			[...$.current?.querySelectorAll("[data-feedback-uuid]") ?? []].find((e) => e.dataset.feedbackUuid === H)?.scrollIntoView({ block: "nearest" });
		});
		return () => cancelAnimationFrame(e);
	}, [
		H,
		x,
		o
	]), /* @__PURE__ */ n("aside", {
		ref: ee,
		hidden: !o,
		class: "vifee-sidebar",
		role: "dialog",
		"aria-modal": "true",
		tabIndex: -1,
		"aria-label": s(c("%s comments", "vifee-visual-feedback"), f()),
		children: [
			/* @__PURE__ */ n("header", {
				class: "vifee-sidebar__header",
				children: [/* @__PURE__ */ n("div", {
					class: "vifee-sidebar__brand",
					children: [
						/* @__PURE__ */ n("span", {
							class: "vifee-sidebar__brand-dot",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ n("span", { children: c("Comments", "vifee-visual-feedback") }),
						/* @__PURE__ */ n("span", {
							class: "vifee-sidebar__count",
							children: d.length + G
						})
					]
				}), /* @__PURE__ */ n(g, {
					label: c("Close comments", "vifee-visual-feedback"),
					icon: "x",
					onClick: D
				})]
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-sidebar__scope",
				role: "group",
				"aria-label": c("Comment scope", "vifee-visual-feedback"),
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					"aria-pressed": A === "current-page",
					onClick: () => j("current-page"),
					children: s(c("This page (%d)", "vifee-visual-feedback"), d.length)
				}), /* @__PURE__ */ n("button", {
					type: "button",
					"aria-pressed": A === "other-pages",
					onClick: () => j("other-pages"),
					children: s(c("Other pages (%d)", "vifee-visual-feedback"), G)
				})]
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-sidebar__filter-bar",
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-sidebar__filter-toggle",
					"aria-expanded": B,
					"aria-controls": "vifee-sidebar-filters",
					onClick: () => V((e) => !e),
					children: [/* @__PURE__ */ n("span", { children: c("Filters", "vifee-visual-feedback") }), Y > 0 && /* @__PURE__ */ n("span", {
						class: "vifee-sidebar__filter-count",
						children: Y
					})]
				}), X && /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-sidebar__clear-filters",
					onClick: Z,
					children: c("Clear filters", "vifee-visual-feedback")
				})]
			}),
			B && /* @__PURE__ */ n("div", {
				id: "vifee-sidebar-filters",
				class: "vifee-sidebar__filters",
				children: [
					/* @__PURE__ */ n(z, {
						label: c("Status", "vifee-visual-feedback"),
						value: I.statuses[0] ?? "",
						options: b().map((e) => e.key).filter((e) => e !== "archived"),
						onChange: (e) => R({
							...I,
							statuses: e ? [e] : []
						})
					}),
					/* @__PURE__ */ n(z, {
						label: c("Priority", "vifee-visual-feedback"),
						value: I.priorities[0] ?? "",
						options: [..._()].reverse().map((e) => e.key),
						onChange: (e) => R({
							...I,
							priorities: e ? [e] : []
						})
					}),
					/* @__PURE__ */ n(z, {
						label: c("Issue type", "vifee-visual-feedback"),
						value: I.issueTypes[0] ?? "",
						options: m().map((e) => e.key),
						onChange: (e) => R({
							...I,
							issueTypes: e ? [e] : []
						})
					}),
					/* @__PURE__ */ n("label", { children: [/* @__PURE__ */ n("span", { children: c("Sort by", "vifee-visual-feedback") }), /* @__PURE__ */ n("select", {
						"aria-label": c("Sort by", "vifee-visual-feedback"),
						value: I.sort,
						onChange: (e) => R({
							...I,
							sort: e.currentTarget.value
						}),
						children: [
							/* @__PURE__ */ n("option", {
								value: "newest",
								children: c("Newest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ n("option", {
								value: "oldest",
								children: c("Oldest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ n("option", {
								value: "priority_high",
								children: c("Priority: highest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ n("option", {
								value: "priority_low",
								children: c("Priority: lowest", "vifee-visual-feedback")
							})
						]
					})] })
				]
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-sidebar__content",
				children: [A === "current-page" && (K.length > 0 ? K.map((e) => /* @__PURE__ */ n(M, {
					number: u.get(e.uuid),
					feedback: e,
					gateway: v,
					expanded: H === e.uuid,
					onToggle: () => U(H === e.uuid ? null : e.uuid),
					onShowPin: () => w(e.uuid),
					onUpdated: O,
					onRemoved: () => {
						k(e.uuid), U(null);
					}
				}, e.uuid)) : Y > 0 ? /* @__PURE__ */ n(L, {}) : /* @__PURE__ */ n("p", {
					class: "vifee-sidebar__empty",
					children: c("No comments on this page.", "vifee-visual-feedback")
				})), A === "other-pages" && (h ? /* @__PURE__ */ n("p", {
					class: "vifee-sidebar__empty",
					children: c("Loading comments…", "vifee-visual-feedback")
				}) : J > 0 ? [...q.entries()].map(([e, t]) => /* @__PURE__ */ n("section", {
					class: "vifee-sidebar__page-group",
					children: [/* @__PURE__ */ n("h3", { children: e }), t.map((t) => /* @__PURE__ */ n(M, {
						feedback: t,
						gateway: v,
						otherPage: !0,
						expanded: H === t.uuid,
						onToggle: () => U(H === t.uuid ? null : t.uuid),
						onShowPin: () => T(e, t.uuid),
						onUpdated: O,
						onRemoved: () => {
							k(t.uuid), U(null);
						}
					}, t.uuid))]
				}, e)) : Y > 0 ? /* @__PURE__ */ n(L, {}) : /* @__PURE__ */ n("p", {
					class: "vifee-sidebar__empty",
					children: c("No comments on other pages.", "vifee-visual-feedback")
				}))]
			}),
			/* @__PURE__ */ n("footer", {
				class: "vifee-sidebar__footer",
				children: [/* @__PURE__ */ n("span", {
					class: "vifee-sidebar__user",
					children: [/* @__PURE__ */ n("span", {
						class: "vifee-avatar vifee-avatar--sm",
						"aria-hidden": "true",
						children: S(y)
					}), /* @__PURE__ */ n("span", {
						class: "vifee-sidebar__user-name",
						children: y
					})]
				}), /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-sidebar__add",
					onClick: C,
					children: [/* @__PURE__ */ n("span", {
						class: "vifee-sidebar__add-symbol",
						"aria-hidden": "true",
						children: "+"
					}), /* @__PURE__ */ n("span", { children: c("Add comment", "vifee-visual-feedback") })]
				})]
			})
		]
	});
}
function L() {
	return /* @__PURE__ */ n("div", {
		class: "vifee-sidebar__empty",
		children: /* @__PURE__ */ n("p", { children: c("No comments match these filters.", "vifee-visual-feedback") })
	});
}
function R(e) {
	let t = b().find((t) => t.key === e);
	if (t) return t.label;
	let n = _().find((t) => t.key === e);
	return n ? n.label : m().find((t) => t.key === e)?.label ?? e;
}
function z({ label: e, value: t, options: r, onChange: i }) {
	return /* @__PURE__ */ n("label", { children: [/* @__PURE__ */ n("span", { children: e }), /* @__PURE__ */ n("select", {
		"aria-label": e,
		value: t,
		onChange: (e) => i(e.currentTarget.value),
		children: [/* @__PURE__ */ n("option", {
			value: "",
			children: c("All", "vifee-visual-feedback")
		}), r.map((e) => /* @__PURE__ */ n("option", {
			value: e,
			children: R(e)
		}, e))]
	})] });
}
//#endregion
export { I as Sidebar };
