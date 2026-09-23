import { c as e, i as t, n, o as r, r as i, s as a, t as o } from "./icons-DaDMbNWK.js";
import { i as s, t as c } from "./i18n-BqCdTz5j.js";
import { n as l, r as u, t as d } from "./uuid-CW__fbmB.js";
import { a as f, c as p, i as m, n as h, o as g, r as _, s as v } from "./workflow-D4munZ2O.js";
import { a as y, i as b, n as x, o as S, r as C, s as w, t as T } from "./workflow-selects-DkzrlReQ.js";
//#region src/ui/action-menu.tsx
function E({ label: e = c("More actions", "vifee-visual-feedback"), items: t }) {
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
function D({ feedbackUuid: e, gateway: t, onCreated: i, onError: a }) {
	let [o, s] = r(""), [l, f] = r([]), [m, h] = r(!1);
	async function g(n) {
		if (n.preventDefault(), !(!o.trim() || m)) {
			h(!0);
			try {
				let n = await t.createReply(e, {
					content: o.trim(),
					attachmentUuids: l.map((e) => e.uuid)
				}, d());
				s(""), f([]), i(n);
			} catch (e) {
				a(e instanceof Error ? e.message : c("Failed to add the reply.", "vifee-visual-feedback"));
			} finally {
				h(!1);
			}
		}
	}
	return /* @__PURE__ */ n("form", {
		class: "vifee-reply-composer",
		onSubmit: (e) => void g(e),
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
				children: [/* @__PURE__ */ n(u, {
					compact: !0,
					gateway: t,
					attachments: l,
					maximum: 3,
					uploadEnabled: !0,
					onChange: f
				}), /* @__PURE__ */ n(p, {
					class: "vifee-reply-composer__send",
					label: c("Send reply", "vifee-visual-feedback"),
					icon: "send",
					type: "submit",
					disabled: m || !o.trim()
				})]
			})
		]
	});
}
//#endregion
//#region src/features/comments/thread.tsx
function O({ feedback: e, gateway: t, onReplyCountChange: i }) {
	let [o, s] = r([]), [u, d] = r(null), [f, p] = r(!1);
	a(() => {
		let n = !0;
		return t.listReplies(e.uuid).then((e) => {
			n && (s((t) => {
				let n = new Set(e.map((e) => e.uuid)), r = [...e, ...t.filter((e) => !n.has(e.uuid))];
				return i?.(r.length), r;
			}), p(!0));
		}).catch((e) => {
			n && (d(k(e)), p(!0));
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
						children: b(e.author.displayName)
					}), /* @__PURE__ */ n("div", {
						class: "vifee-chat-bubble",
						children: [/* @__PURE__ */ n("div", {
							class: "vifee-md",
							dangerouslySetInnerHTML: { __html: v(e.content) }
						}), /* @__PURE__ */ n(S, {
							attachments: e.attachments ?? [],
							gateway: t
						})]
					})]
				}), /* @__PURE__ */ n("div", {
					class: "vifee-chat-meta",
					children: [/* @__PURE__ */ n("span", { children: e.author.displayName }), /* @__PURE__ */ n("time", {
						dateTime: e.createdAt,
						children: y(e.createdAt)
					})]
				})] }, e.uuid))
			}),
			e.permissions?.canReply && /* @__PURE__ */ n(D, {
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
function k(e) {
	return e instanceof Error ? e.message : c("Failed to load replies.", "vifee-visual-feedback");
}
//#endregion
//#region src/features/sidebar/feedback-card.tsx
function A({ feedback: e, number: t, gateway: i, expanded: l, otherPage: u = !1, onToggle: d, onShowPin: f, onUpdated: m, onRemoved: g }) {
	let [b, w] = r(e.replyCount ?? 0), [D, k] = r(!1), [A, j] = r(e.content), [M, N] = r(e.priority), [P, F] = r(e.issueType), [I, L] = r(!1), [R, z] = r(null);
	a(() => {
		l || w(e.replyCount ?? 0);
	}, [e.replyCount, l]);
	async function B(t) {
		if (!I) {
			L(!0), z(null);
			try {
				m(await i.update(e.uuid, e.recordVersion, t)), k(!1);
			} catch (e) {
				z(e instanceof Error ? e.message : c("Failed to save the change.", "vifee-visual-feedback"));
			} finally {
				L(!1);
			}
		}
	}
	async function V() {
		if (!(I || !window.confirm(c("Delete this comment?", "vifee-visual-feedback")))) {
			L(!0);
			try {
				await i.remove(e.uuid), g();
			} catch (e) {
				z(e instanceof Error ? e.message : c("Failed to delete the comment.", "vifee-visual-feedback")), L(!1);
			}
		}
	}
	let H = [...e.permissions?.canEdit ? [{
		label: c("Edit comment", "vifee-visual-feedback"),
		onSelect: () => {
			j(e.content), N(e.priority), F(e.issueType), k(!0);
		}
	}] : [], ...e.permissions?.canDelete ? [{
		label: c("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void V()
	}] : []], U = e.author.displayName ?? e.author.identity;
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
								/* @__PURE__ */ n("strong", { children: U }),
								/* @__PURE__ */ n("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ n("small", { children: y(e.createdAt) })
							]
						}),
						/* @__PURE__ */ n("div", {
							class: "vifee-feedback-card__actions",
							children: [/* @__PURE__ */ n(p, {
								label: c(u ? "Open page" : "Show on page", "vifee-visual-feedback"),
								icon: "crosshair",
								onClick: f
							}), /* @__PURE__ */ n(E, { items: H })]
						})
					]
				}),
				D ? /* @__PURE__ */ n("form", {
					class: "vifee-feedback-card__edit",
					onSubmit: (e) => {
						e.preventDefault(), B({
							content: A.trim(),
							priority: M,
							issueType: P
						});
					},
					children: [
						/* @__PURE__ */ n("textarea", {
							value: A,
							onInput: (e) => j(e.currentTarget.value)
						}),
						/* @__PURE__ */ n("div", {
							class: "vifee-feedback-card__edit-workflow",
							children: [/* @__PURE__ */ n(x, {
								value: M,
								onChange: N
							}), /* @__PURE__ */ n(T, {
								value: P,
								onChange: F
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
							disabled: I || !A.trim(),
							children: /* @__PURE__ */ n(o, { name: "check" })
						})] })
					]
				}) : /* @__PURE__ */ n("div", {
					class: "vifee-feedback-card__content",
					children: /* @__PURE__ */ n("div", {
						class: "vifee-md",
						dangerouslySetInnerHTML: { __html: v(e.content) }
					})
				}),
				/* @__PURE__ */ n(S, {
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
						children: _(e.priority)
					}), e.issueType && /* @__PURE__ */ n("span", {
						class: `vifee-issue-type-badge is-${e.issueType}`,
						children: h(e.issueType)
					})]
				}),
				/* @__PURE__ */ n("div", {
					class: "vifee-feedback-card__footer",
					children: [/* @__PURE__ */ n(C, {
						value: e.status,
						disabled: I || !e.permissions?.canChangeStatus,
						onChange: (e) => void B({ status: e })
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
				R && /* @__PURE__ */ n("p", {
					class: "vifee-form-error",
					role: "alert",
					children: R
				})
			]
		}), l && /* @__PURE__ */ n("div", {
			class: "vifee-feedback-card__details",
			children: /* @__PURE__ */ n(O, {
				feedback: e,
				gateway: i,
				onReplyCountChange: w
			})
		})]
	});
}
//#endregion
//#region src/features/sidebar/filters.ts
var j = {
	urgent: 4,
	high: 3,
	normal: 2,
	low: 1
};
function M(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.filter((e) => e.page.pageKey !== t).forEach((e) => n.set(e.page.canonicalUrl, [...n.get(e.page.canonicalUrl) ?? [], e])), n;
}
function N(e, t) {
	return e.filter((e) => !(t.statuses.length > 0 && !t.statuses.includes(e.status) || t.priorities.length > 0 && !t.priorities.includes(e.priority) || t.issueTypes.length > 0 && !t.issueTypes.includes(e.issueType))).sort((e, n) => t.sort === "oldest" ? Date.parse(e.createdAt) - Date.parse(n.createdAt) : t.sort === "priority_high" ? j[n.priority] - j[e.priority] : t.sort === "priority_low" ? j[e.priority] - j[n.priority] : Date.parse(n.createdAt) - Date.parse(e.createdAt));
}
//#endregion
//#region src/features/sidebar/sidebar.tsx
var P = {
	statuses: [],
	priorities: [],
	issueTypes: [],
	sort: "newest"
};
function F({ open: o, currentPageKey: l, currentPageNumbers: u, currentFeedback: d, allFeedback: h, loadingOther: _, gateway: v, actorName: y, initialExpandedUuid: x = null, onAdd: S, onLocate: C, onNavigate: T, onClose: E, onUpdated: D, onRemoved: O }) {
	let [k, j] = r("current-page"), [F, L] = r(P), [z, B] = r(!1), [V, H] = r(x);
	a(() => {
		x && H(x);
	}, [x]), a(() => {
		o || B(!1);
	}, [o]);
	let U = t(() => M(h, l), [h, l]), W = [...U.values()].reduce((e, t) => e + t.length, 0), G = N(d, F), K = new Map([...U.entries()].map(([e, t]) => [e, N(t, F)]).filter(([, e]) => e.length > 0)), q = [...K.values()].reduce((e, t) => e + t.length, 0), J = F.statuses.length + F.priorities.length + F.issueTypes.length, Y = J > 0 || F.sort !== "newest", X = () => L(P), Z = w(E), Q = i(null), $ = e((e) => {
		Q.current = e, Z(o ? e : null);
	}, [o, Z]);
	return a(() => {
		if (!o || !x || V !== x) return;
		let e = requestAnimationFrame(() => {
			[...Q.current?.querySelectorAll("[data-feedback-uuid]") ?? []].find((e) => e.dataset.feedbackUuid === V)?.scrollIntoView({ block: "nearest" });
		});
		return () => cancelAnimationFrame(e);
	}, [
		V,
		x,
		o
	]), /* @__PURE__ */ n("aside", {
		ref: $,
		hidden: !o,
		class: "vifee-sidebar",
		role: "dialog",
		"aria-modal": "true",
		tabIndex: -1,
		"aria-label": c("vifee comments", "vifee-visual-feedback"),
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
							children: d.length + W
						})
					]
				}), /* @__PURE__ */ n(p, {
					label: c("Close comments", "vifee-visual-feedback"),
					icon: "x",
					onClick: E
				})]
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-sidebar__scope",
				role: "group",
				"aria-label": c("Comment scope", "vifee-visual-feedback"),
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					"aria-pressed": k === "current-page",
					onClick: () => j("current-page"),
					children: s(c("This page (%d)", "vifee-visual-feedback"), d.length)
				}), /* @__PURE__ */ n("button", {
					type: "button",
					"aria-pressed": k === "other-pages",
					onClick: () => j("other-pages"),
					children: s(c("Other pages (%d)", "vifee-visual-feedback"), W)
				})]
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-sidebar__filter-bar",
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-sidebar__filter-toggle",
					"aria-expanded": z,
					"aria-controls": "vifee-sidebar-filters",
					onClick: () => B((e) => !e),
					children: [/* @__PURE__ */ n("span", { children: c("Filters", "vifee-visual-feedback") }), J > 0 && /* @__PURE__ */ n("span", {
						class: "vifee-sidebar__filter-count",
						children: J
					})]
				}), Y && /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-sidebar__clear-filters",
					onClick: X,
					children: c("Clear filters", "vifee-visual-feedback")
				})]
			}),
			z && /* @__PURE__ */ n("div", {
				id: "vifee-sidebar-filters",
				class: "vifee-sidebar__filters",
				children: [
					/* @__PURE__ */ n(R, {
						label: c("Status", "vifee-visual-feedback"),
						value: F.statuses[0] ?? "",
						options: g().map((e) => e.key).filter((e) => e !== "archived"),
						onChange: (e) => L({
							...F,
							statuses: e ? [e] : []
						})
					}),
					/* @__PURE__ */ n(R, {
						label: c("Priority", "vifee-visual-feedback"),
						value: F.priorities[0] ?? "",
						options: [...f()].reverse().map((e) => e.key),
						onChange: (e) => L({
							...F,
							priorities: e ? [e] : []
						})
					}),
					/* @__PURE__ */ n(R, {
						label: c("Issue type", "vifee-visual-feedback"),
						value: F.issueTypes[0] ?? "",
						options: m().map((e) => e.key),
						onChange: (e) => L({
							...F,
							issueTypes: e ? [e] : []
						})
					}),
					/* @__PURE__ */ n("label", { children: [/* @__PURE__ */ n("span", { children: c("Sort by", "vifee-visual-feedback") }), /* @__PURE__ */ n("select", {
						"aria-label": c("Sort by", "vifee-visual-feedback"),
						value: F.sort,
						onChange: (e) => L({
							...F,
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
				children: [k === "current-page" && (G.length > 0 ? G.map((e) => /* @__PURE__ */ n(A, {
					number: u.get(e.uuid),
					feedback: e,
					gateway: v,
					expanded: V === e.uuid,
					onToggle: () => H(V === e.uuid ? null : e.uuid),
					onShowPin: () => C(e.uuid),
					onUpdated: D,
					onRemoved: () => {
						O(e.uuid), H(null);
					}
				}, e.uuid)) : J > 0 ? /* @__PURE__ */ n(I, {}) : /* @__PURE__ */ n("p", {
					class: "vifee-sidebar__empty",
					children: c("No comments on this page.", "vifee-visual-feedback")
				})), k === "other-pages" && (_ ? /* @__PURE__ */ n("p", {
					class: "vifee-sidebar__empty",
					children: c("Loading comments…", "vifee-visual-feedback")
				}) : q > 0 ? [...K.entries()].map(([e, t]) => /* @__PURE__ */ n("section", {
					class: "vifee-sidebar__page-group",
					children: [/* @__PURE__ */ n("h3", { children: e }), t.map((t) => /* @__PURE__ */ n(A, {
						feedback: t,
						gateway: v,
						otherPage: !0,
						expanded: V === t.uuid,
						onToggle: () => H(V === t.uuid ? null : t.uuid),
						onShowPin: () => T(e, t.uuid),
						onUpdated: D,
						onRemoved: () => {
							O(t.uuid), H(null);
						}
					}, t.uuid))]
				}, e)) : J > 0 ? /* @__PURE__ */ n(I, {}) : /* @__PURE__ */ n("p", {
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
						children: b(y)
					}), /* @__PURE__ */ n("span", {
						class: "vifee-sidebar__user-name",
						children: y
					})]
				}), /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-sidebar__add",
					onClick: S,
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
function I() {
	return /* @__PURE__ */ n("div", {
		class: "vifee-sidebar__empty",
		children: /* @__PURE__ */ n("p", { children: c("No comments match these filters.", "vifee-visual-feedback") })
	});
}
function L(e) {
	let t = g().find((t) => t.key === e);
	if (t) return t.label;
	let n = f().find((t) => t.key === e);
	return n ? n.label : m().find((t) => t.key === e)?.label ?? e;
}
function R({ label: e, value: t, options: r, onChange: i }) {
	return /* @__PURE__ */ n("label", { children: [/* @__PURE__ */ n("span", { children: e }), /* @__PURE__ */ n("select", {
		"aria-label": e,
		value: t,
		onChange: (e) => i(e.currentTarget.value),
		children: [/* @__PURE__ */ n("option", {
			value: "",
			children: c("All", "vifee-visual-feedback")
		}), r.map((e) => /* @__PURE__ */ n("option", {
			value: e,
			children: L(e)
		}, e))]
	})] });
}
//#endregion
export { F as Sidebar };
