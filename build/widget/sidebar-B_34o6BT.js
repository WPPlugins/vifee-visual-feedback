import { i as e, n as t, o as n, s as r, t as i } from "./hooks.module-CwpmD7DF.js";
import { i as a, n as o, t as s } from "./i18n-Brv26ETy.js";
import { S as c, b as l, c as ee, g as u, h as d, m as f, n as p, o as m, p as h, r as g, x as _, y as v } from "./uuid-Dgo-Zb8R.js";
import { r as y } from "./session-CM7Phec2.js";
import { n as b, t as x } from "./icons-P4pw8tLs.js";
import { a as S, c as C, d as w, i as te, l as ne, n as T, o as E, r as D, s as O, t as k, u as A } from "./use-full-feedback-BKhJRP1n.js";
//#region src/features/sidebar/feedback-card.tsx
function j({ feedback: t, expanded: r, otherPage: c = !1, onToggle: l, onShowPin: _, onUpdated: v, onRemoved: C }) {
	let { gateway: w } = y(), [j, M] = e(t.replyCount ?? 0), [N, P] = e(!1), [F, I] = e(t.content), [L, R] = e(t.priority), [z, B] = e(t.issueType), { busy: V, setBusy: H, error: U, setError: W, update: G } = T(t, v, C);
	n(() => {
		M(t.replyCount ?? 0);
	}, [t.replyCount]);
	let [K, q] = e(!1), [J, Y] = k(t, r || N, v);
	n(() => {
		!K || t.partial || (q(!1), I(t.content));
	}, [t.partial]);
	function X() {
		let e = F.trim();
		e && G(h() ? {
			content: e,
			priority: L,
			issueType: z
		} : { content: e }).then((e) => {
			e && P(!1);
		});
	}
	let Z = i(null), Q = i(!1);
	n(() => {
		Q.current && !N && Z.current?.querySelector(".vifee-action-menu > button")?.focus(), Q.current = N;
	}, [N]);
	async function $() {
		if (!(V || !window.confirm(s("Delete this comment?", "vifee-visual-feedback")))) {
			H(!0);
			try {
				await w.remove(t.uuid), C();
			} catch (e) {
				W(m(e, s("Failed to delete the comment.", "vifee-visual-feedback"))), H(!1);
			}
		}
	}
	let re = [...t.permissions?.canEdit ? [{
		label: s("Edit comment", "vifee-visual-feedback"),
		onSelect: () => {
			I(t.content), R(t.priority), B(t.issueType), q(!!t.partial), J && Y(), P(!0);
		}
	}] : [], ...t.permissions?.canDelete ? [{
		label: s("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void $()
	}] : []], ie = t.author.displayName ?? t.author.identity;
	return /* @__PURE__ */ b("article", {
		ref: Z,
		class: `vifee-feedback-card${r ? " is-expanded" : ""}${N ? " is-editing" : ""}`,
		"data-feedback-uuid": t.uuid,
		children: [/* @__PURE__ */ b("div", {
			class: "vifee-feedback-card__summary",
			onClick: (e) => {
				e.target?.closest("button, select, a, textarea, input, label, form, [role=\"menu\"]") || l();
			},
			children: [
				/* @__PURE__ */ b("div", {
					class: "vifee-feedback-card__heading",
					children: [/* @__PURE__ */ b("div", {
						class: "vifee-feedback-card__identity",
						children: [
							t.ref && /* @__PURE__ */ b("strong", {
								class: "vifee-feedback-card__number",
								children: t.ref
							}),
							/* @__PURE__ */ b("small", {
								class: "vifee-feedback-card__author",
								children: ie
							}),
							/* @__PURE__ */ b("small", { children: ne(t.createdAt) })
						]
					}), /* @__PURE__ */ b("div", {
						class: "vifee-feedback-card__actions",
						children: [/* @__PURE__ */ b(ee, {
							label: s(c ? "Open page" : "Show on page", "vifee-visual-feedback"),
							icon: "eye",
							onClick: _
						}), /* @__PURE__ */ b(O, { items: re })]
					})]
				}),
				N && /* @__PURE__ */ b("form", {
					class: "vifee-feedback-card__edit",
					onSubmit: (e) => {
						e.preventDefault(), X();
					},
					children: K ? /* @__PURE__ */ b("p", {
						class: "vifee-sidebar__empty",
						children: s("Loading comments…", "vifee-visual-feedback")
					}) : /* @__PURE__ */ b(p, {
						value: F,
						label: s("Edit comment", "vifee-visual-feedback"),
						submitLabel: s("Save comment", "vifee-visual-feedback"),
						pending: V,
						error: null,
						autoFocus: !0,
						onChange: I,
						onSubmit: X,
						onCancel: () => P(!1),
						children: h() && /* @__PURE__ */ b("div", {
							class: "vifee-feedback-card__edit-workflow",
							children: [/* @__PURE__ */ b(te, {
								value: L,
								onChange: R
							}), /* @__PURE__ */ b(D, {
								value: z,
								onChange: B
							})]
						})
					})
				}),
				!N && /* @__PURE__ */ b("div", {
					class: "vifee-feedback-card__content",
					children: /* @__PURE__ */ b("div", {
						class: "vifee-md",
						dangerouslySetInnerHTML: { __html: g(t.content) }
					})
				}),
				/* @__PURE__ */ b(A, {
					attachments: t.attachments ?? [],
					pin: t.metadata.pin
				}),
				c && /* @__PURE__ */ b("small", {
					class: "vifee-feedback-card__url",
					children: t.page.canonicalUrl
				}),
				/* @__PURE__ */ b("div", {
					class: "vifee-feedback-card__footer",
					children: [
						/* @__PURE__ */ b(S, {
							feedback: t,
							busy: V,
							onChange: (e) => G({ status: e })
						}),
						/* @__PURE__ */ b("div", {
							class: "vifee-feedback-card__tags",
							children: [t.issueType && /* @__PURE__ */ b("span", {
								class: `vifee-issue-type-badge is-${t.issueType}`,
								style: d(t.issueType),
								children: f(t.issueType)
							}), t.priority !== "normal" && /* @__PURE__ */ b("span", {
								class: `vifee-priority-badge is-${t.priority}`,
								children: u(t.priority)
							})]
						}),
						/* @__PURE__ */ b("button", {
							type: "button",
							class: "vifee-feedback-card__toggle",
							"aria-label": s(r ? "Collapse comment" : "Expand comment", "vifee-visual-feedback"),
							"aria-expanded": r,
							onClick: l,
							children: [/* @__PURE__ */ b(x, {
								name: "message-circle",
								size: 14
							}), j > 0 && /* @__PURE__ */ b("span", { children: a(o("%d reply", "%d replies", j, "vifee-visual-feedback"), j) })]
						})
					]
				}),
				(U || J) && /* @__PURE__ */ b("p", {
					class: "vifee-form-error",
					role: "alert",
					children: U ?? s("Failed to load comments.", "vifee-visual-feedback")
				})
			]
		}), r && /* @__PURE__ */ b("div", {
			class: "vifee-feedback-card__details",
			children: /* @__PURE__ */ b(E, {
				feedback: t,
				onReplyCountChange: M
			})
		})]
	});
}
//#endregion
//#region src/features/sidebar/filters.ts
function M(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.filter((e) => e.page.pageKey !== t).forEach((e) => n.set(e.page.canonicalUrl, [...n.get(e.page.canonicalUrl) ?? [], e])), n;
}
function N(e, t) {
	let n = e.filter((e) => !(t.statuses.length > 0 && !t.statuses.includes(e.status) || t.priorities.length > 0 && !t.priorities.includes(e.priority) || t.issueTypes.length > 0 && !t.issueTypes.includes(e.issueType))), r = l(), i = new Map(r.map((e, t) => [e.key, e.rank ?? r.length - 1 - t])), a = (e, t, n) => {
		let r = i.get(e.priority), a = i.get(t.priority);
		return r === void 0 || a === void 0 ? Number(r === void 0) - Number(a === void 0) : (r - a) * n;
	};
	return n.sort((e, n) => t.sort === "oldest" ? Date.parse(e.createdAt) - Date.parse(n.createdAt) : t.sort === "priority_high" ? a(e, n, 1) : t.sort === "priority_low" ? a(e, n, -1) : Date.parse(n.createdAt) - Date.parse(e.createdAt));
}
//#endregion
//#region src/features/sidebar/sidebar.tsx
var P = {
	statuses: [],
	priorities: [],
	issueTypes: [],
	sort: "newest"
};
function F({ open: o, currentPageKey: u, currentFeedback: d, allFeedback: f, loadingOther: p, canComment: m = !0, loading: h = !1, loadFailed: g = !1, actorName: y, account: x, initialExpandedUuid: S = null, onAdd: te, onLocate: ne, onNavigate: T, onClose: E, onUpdated: D, onRemoved: O }) {
	let [k, A] = e("current-page"), [F, L] = e(P), [z, B] = e(!1), [V, H] = e(S), U = i(!1);
	k === "other-pages" && (U.current = !0), n(() => {
		S && (H(S), A("current-page"), N(d, F).some((e) => e.uuid === S) || L(P));
	}, [S]), n(() => {
		o || B(!1);
	}, [o]);
	let W = t(() => M(f, u), [f, u]), G = [...W.values()].reduce((e, t) => e + t.length, 0), K = N(d, F), q = new Map([...W.entries()].map(([e, t]) => [e, N(t, F)]).filter(([, e]) => e.length > 0)), J = [...q.values()].reduce((e, t) => e + t.length, 0), Y = F.statuses.length + F.priorities.length + F.issueTypes.length, X = Y > 0 || F.sort !== "newest", Z = () => L(P), Q = w(E, !1), $ = i(null), re = r((e) => {
		$.current = e, Q(o ? e : null);
	}, [o, Q]);
	return n(() => {
		if (!o || !S || V !== S) return;
		let e = requestAnimationFrame(() => {
			[...$.current?.querySelectorAll("[data-feedback-uuid]") ?? []].find((e) => e.dataset.feedbackUuid === V)?.scrollIntoView({ block: "nearest" });
		});
		return () => cancelAnimationFrame(e);
	}, [
		V,
		S,
		o
	]), /* @__PURE__ */ b("aside", {
		ref: re,
		hidden: !o,
		class: "vifee-sidebar",
		role: "dialog",
		tabIndex: -1,
		"aria-label": a(s("%s comments", "vifee-visual-feedback"), c()),
		children: [
			/* @__PURE__ */ b("header", {
				class: "vifee-sidebar__header",
				children: [/* @__PURE__ */ b("div", {
					class: "vifee-sidebar__brand",
					children: /* @__PURE__ */ b("span", { children: s("Comments", "vifee-visual-feedback") })
				}), /* @__PURE__ */ b(ee, {
					label: s("Close comments", "vifee-visual-feedback"),
					icon: "x",
					onClick: E
				})]
			}),
			/* @__PURE__ */ b("div", {
				class: "vifee-sidebar__toolbar",
				children: [/* @__PURE__ */ b("div", {
					class: "vifee-sidebar__scope",
					role: "group",
					"aria-label": s("Comment scope", "vifee-visual-feedback"),
					children: [/* @__PURE__ */ b("button", {
						type: "button",
						"aria-pressed": k === "current-page",
						onClick: () => A("current-page"),
						children: a(s("This page (%d)", "vifee-visual-feedback"), d.length)
					}), /* @__PURE__ */ b("button", {
						type: "button",
						"aria-pressed": k === "other-pages",
						onClick: () => A("other-pages"),
						children: a(s("Other pages (%d)", "vifee-visual-feedback"), G)
					})]
				}), /* @__PURE__ */ b("div", {
					class: "vifee-sidebar__filter-bar",
					children: [/* @__PURE__ */ b("button", {
						type: "button",
						class: "vifee-sidebar__filter-toggle",
						"aria-expanded": z,
						"aria-controls": "vifee-sidebar-filters",
						onClick: () => B((e) => !e),
						children: [/* @__PURE__ */ b("span", { children: s("Filters", "vifee-visual-feedback") }), Y > 0 && /* @__PURE__ */ b("span", {
							class: "vifee-sidebar__filter-count",
							children: Y
						})]
					}), X && /* @__PURE__ */ b("button", {
						type: "button",
						class: "vifee-sidebar__clear-filters",
						onClick: Z,
						children: s("Clear filters", "vifee-visual-feedback")
					})]
				})]
			}),
			z && /* @__PURE__ */ b("div", {
				id: "vifee-sidebar-filters",
				class: "vifee-sidebar__filters",
				children: [
					/* @__PURE__ */ b(R, {
						label: s("Status", "vifee-visual-feedback"),
						value: F.statuses[0] ?? "",
						options: _().map((e) => e.key).filter((e) => e !== "archived"),
						onChange: (e) => L({
							...F,
							statuses: e ? [e] : []
						})
					}),
					/* @__PURE__ */ b(R, {
						label: s("Priority", "vifee-visual-feedback"),
						value: F.priorities[0] ?? "",
						options: [...l()].reverse().map((e) => e.key),
						onChange: (e) => L({
							...F,
							priorities: e ? [e] : []
						})
					}),
					/* @__PURE__ */ b(R, {
						label: s("Issue type", "vifee-visual-feedback"),
						value: F.issueTypes[0] ?? "",
						options: v().map((e) => e.key),
						onChange: (e) => L({
							...F,
							issueTypes: e ? [e] : []
						})
					}),
					/* @__PURE__ */ b("label", { children: [/* @__PURE__ */ b("span", { children: s("Sort by", "vifee-visual-feedback") }), /* @__PURE__ */ b("select", {
						"aria-label": s("Sort by", "vifee-visual-feedback"),
						value: F.sort,
						onChange: (e) => L({
							...F,
							sort: e.currentTarget.value
						}),
						children: [
							/* @__PURE__ */ b("option", {
								value: "newest",
								children: s("Newest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ b("option", {
								value: "oldest",
								children: s("Oldest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ b("option", {
								value: "priority_high",
								children: s("Priority: highest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ b("option", {
								value: "priority_low",
								children: s("Priority: lowest", "vifee-visual-feedback")
							})
						]
					})] })
				]
			}),
			/* @__PURE__ */ b("div", {
				class: "vifee-sidebar__content",
				children: [/* @__PURE__ */ b("div", {
					class: "vifee-sidebar__list",
					hidden: k !== "current-page",
					children: K.length > 0 ? K.map((e) => /* @__PURE__ */ b(j, {
						feedback: e,
						expanded: V === e.uuid,
						onToggle: () => H(V === e.uuid ? null : e.uuid),
						onShowPin: () => ne(e.uuid),
						onUpdated: D,
						onRemoved: () => {
							O(e.uuid), H((t) => t === e.uuid ? null : t);
						}
					}, e.uuid)) : Y > 0 ? /* @__PURE__ */ b(I, {}) : /* @__PURE__ */ b("p", {
						class: "vifee-sidebar__empty",
						children: s(h ? "Loading comments…" : g ? "Failed to load comments." : "No comments on this page.", "vifee-visual-feedback")
					})
				}), U.current && /* @__PURE__ */ b("div", {
					class: "vifee-sidebar__list",
					hidden: k !== "other-pages",
					children: p ? /* @__PURE__ */ b("p", {
						class: "vifee-sidebar__empty",
						children: s("Loading comments…", "vifee-visual-feedback")
					}) : J > 0 ? [...q.entries()].map(([e, t]) => /* @__PURE__ */ b("section", {
						class: "vifee-sidebar__page-group",
						children: [/* @__PURE__ */ b("h3", { children: e }), t.map((t) => /* @__PURE__ */ b(j, {
							feedback: t,
							otherPage: !0,
							expanded: V === t.uuid,
							onToggle: () => H(V === t.uuid ? null : t.uuid),
							onShowPin: () => T(e, t.uuid),
							onUpdated: D,
							onRemoved: () => {
								O(t.uuid), H((e) => e === t.uuid ? null : e);
							}
						}, t.uuid))]
					}, e)) : Y > 0 ? /* @__PURE__ */ b(I, {}) : /* @__PURE__ */ b("p", {
						class: "vifee-sidebar__empty",
						children: s("No comments on other pages.", "vifee-visual-feedback")
					})
				})]
			}),
			/* @__PURE__ */ b("footer", {
				class: x ? "vifee-sidebar__footer vifee-sidebar__footer--account" : "vifee-sidebar__footer",
				children: [
					/* @__PURE__ */ b("span", {
						class: "vifee-sidebar__user",
						children: [/* @__PURE__ */ b("span", {
							class: "vifee-avatar vifee-avatar--sm",
							"aria-hidden": "true",
							children: C(y)
						}), /* @__PURE__ */ b("span", {
							class: "vifee-sidebar__user-name",
							children: x && !x.member ? a(s("Guest: %s", "vifee-visual-feedback"), y) : y
						})]
					}),
					m && /* @__PURE__ */ b("button", {
						type: "button",
						class: "vifee-sidebar__add",
						onClick: te,
						children: [/* @__PURE__ */ b("span", {
							class: "vifee-sidebar__add-symbol",
							"aria-hidden": "true",
							children: "+"
						}), /* @__PURE__ */ b("span", { children: s("Add comment", "vifee-visual-feedback") })]
					}),
					x && /* @__PURE__ */ b("nav", {
						class: "vifee-sidebar__account",
						"aria-label": s("Account", "vifee-visual-feedback"),
						children: [
							x.dashboardUrl && /* @__PURE__ */ b("a", {
								href: x.dashboardUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								children: [s("Open dashboard", "vifee-visual-feedback"), /* @__PURE__ */ b("span", {
									class: "screen-reader-text",
									children: [" ", s("(opens in a new tab)", "vifee-visual-feedback")]
								})]
							}),
							x.loginUrl && /* @__PURE__ */ b("a", {
								href: x.loginUrl,
								children: s("Log in", "vifee-visual-feedback")
							}),
							x.canRegister && /* @__PURE__ */ b("button", {
								type: "button",
								onClick: x.onRegister,
								children: s("Create account", "vifee-visual-feedback")
							}),
							x.member && /* @__PURE__ */ b("button", {
								type: "button",
								onClick: x.onLogout,
								children: s("Log out", "vifee-visual-feedback")
							})
						]
					})
				]
			})
		]
	});
}
function I() {
	return /* @__PURE__ */ b("div", {
		class: "vifee-sidebar__empty",
		children: /* @__PURE__ */ b("p", { children: s("No comments match these filters.", "vifee-visual-feedback") })
	});
}
function L(e) {
	let t = _().find((t) => t.key === e);
	if (t) return t.label;
	let n = l().find((t) => t.key === e);
	return n ? n.label : v().find((t) => t.key === e)?.label ?? e;
}
function R({ label: e, value: t, options: n, onChange: r }) {
	return /* @__PURE__ */ b("label", { children: [/* @__PURE__ */ b("span", { children: e }), /* @__PURE__ */ b("select", {
		"aria-label": e,
		value: t,
		onChange: (e) => r(e.currentTarget.value),
		children: [/* @__PURE__ */ b("option", {
			value: "",
			children: s("All", "vifee-visual-feedback")
		}), n.map((e) => /* @__PURE__ */ b("option", {
			value: e,
			children: L(e)
		}, e))]
	})] });
}
//#endregion
export { F as Sidebar };
