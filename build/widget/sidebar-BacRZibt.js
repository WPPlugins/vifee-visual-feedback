import { n as e, o as t, t as n } from "./icons-DOUpQQtC.js";
import { a as r, i, n as a, o, t as s } from "./hooks.module-BG45p6Fk.js";
import { a as c, i as l, o as u, r as d, t as f } from "./uuid-DnBherHs.js";
import { i as p, t as m } from "./i18n-BqCdTz5j.js";
import { _ as h, a as g, d as _, f as v, g as y, h as b, m as x, p as S, t as C, u as w, v as T } from "./render-C_-40N9-.js";
import { a as E, i as D, n as O, o as k, r as A, s as j, t as M } from "./workflow-selects-ChWnELwY.js";
//#region src/ui/action-menu.tsx
function N({ label: t = m("More actions", "vifee-visual-feedback"), items: a }) {
	let [o, c] = i(!1), l = s(null);
	return r(() => {
		if (!o) return;
		let e = (e) => {
			l.current && !e.composedPath().includes(l.current) && c(!1);
		};
		return document.addEventListener("pointerdown", e), () => document.removeEventListener("pointerdown", e);
	}, [o]), r(() => {
		if (!o || !l.current) return;
		let e = l.current, t = (e) => {
			e.key === "Escape" && (e.stopPropagation(), c(!1));
		};
		return e.addEventListener("keydown", t), () => e.removeEventListener("keydown", t);
	}, [o]), a.length === 0 ? null : /* @__PURE__ */ e("div", {
		class: "vifee-action-menu",
		ref: l,
		children: [/* @__PURE__ */ e("button", {
			type: "button",
			class: "vifee-icon-button",
			"aria-label": t,
			title: t,
			"aria-expanded": o,
			"aria-haspopup": "menu",
			onClick: () => c((e) => !e),
			children: /* @__PURE__ */ e(n, { name: "ellipsis" })
		}), o && /* @__PURE__ */ e("div", {
			class: "vifee-action-menu__panel",
			role: "menu",
			children: a.map((t) => /* @__PURE__ */ e("button", {
				type: "button",
				role: "menuitem",
				class: t.tone === "danger" ? "is-danger" : "",
				onClick: () => {
					c(!1), t.onSelect();
				},
				children: /* @__PURE__ */ e("span", { children: t.label })
			}))
		})]
	});
}
//#endregion
//#region src/features/comments/reply-composer.tsx
function P({ feedbackUuid: t, gateway: n, onCreated: r }) {
	let [a, o] = i(""), [l, p] = i([]), [h, g] = i(!1), [_, v] = i(null), [y, b] = i(!1), x = s(f());
	async function S() {
		if (!(!a.trim() || h)) {
			g(!0), v(null);
			try {
				let e = await n.createReply(t, {
					content: a.trim(),
					attachmentUuids: l.map((e) => e.uuid)
				}, x.current);
				o(""), p([]), x.current = f(), r(e);
			} catch (e) {
				b(d(e)), v(e instanceof Error ? e.message : m("Failed to add the reply.", "vifee-visual-feedback"));
			} finally {
				g(!1);
			}
		}
	}
	return /* @__PURE__ */ e("form", {
		class: "vifee-reply-composer",
		"aria-label": m("Add reply", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), S();
		},
		children: /* @__PURE__ */ e(c, {
			value: a,
			label: m("Add a reply…", "vifee-visual-feedback"),
			submitLabel: m("Send reply", "vifee-visual-feedback"),
			pending: h,
			error: _,
			retryable: y,
			onChange: o,
			onSubmit: () => void S(),
			children: /* @__PURE__ */ e(u, {
				gateway: n,
				attachments: l,
				maximum: 3,
				uploadEnabled: !0,
				onChange: p
			})
		})
	});
}
//#endregion
//#region src/features/comments/thread.tsx
function F({ feedback: t, gateway: n, onReplyCountChange: a }) {
	let [o, s] = i([]), [c, u] = i(null), [d, f] = i(!1);
	r(() => {
		let e = !0;
		return n.listReplies(t.uuid).then((t) => {
			e && (s((e) => {
				let n = new Set(t.map((e) => e.uuid)), r = [...t, ...e.filter((e) => !n.has(e.uuid))];
				return a?.(r.length), r;
			}), f(!0));
		}).catch((t) => {
			e && (u(I(t)), f(!0));
		}), () => {
			e = !1;
		};
	}, [t.uuid, n]);
	function p(e) {
		s((t) => {
			let n = [...t, e];
			return a?.(n.length), n;
		});
	}
	return /* @__PURE__ */ e("div", {
		class: "vifee-thread",
		children: [
			/* @__PURE__ */ e("ol", {
				class: "vifee-thread__replies",
				"aria-label": m("Replies", "vifee-visual-feedback"),
				"aria-live": d ? "polite" : void 0,
				"aria-relevant": "additions",
				children: o.map((t) => /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("div", {
					class: "vifee-chat-row",
					children: [/* @__PURE__ */ e("div", {
						class: "vifee-avatar",
						"aria-hidden": "true",
						children: D(t.author.displayName)
					}), /* @__PURE__ */ e("div", {
						class: "vifee-chat-bubble",
						children: [/* @__PURE__ */ e("div", {
							class: "vifee-md",
							dangerouslySetInnerHTML: { __html: C(t.content) }
						}), /* @__PURE__ */ e(k, {
							attachments: t.attachments ?? [],
							gateway: n
						})]
					})]
				}), /* @__PURE__ */ e("div", {
					class: "vifee-chat-meta",
					children: [/* @__PURE__ */ e("span", { children: t.author.displayName }), /* @__PURE__ */ e("time", {
						dateTime: t.createdAt,
						children: E(t.createdAt)
					})]
				})] }, t.uuid))
			}),
			t.permissions?.canReply && /* @__PURE__ */ e(P, {
				feedbackUuid: t.uuid,
				gateway: n,
				onCreated: p
			}),
			w() && /* @__PURE__ */ e(l, {
				feedback: t,
				compact: !0
			}),
			c && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: c
			})
		]
	});
}
function I(e) {
	return e instanceof Error ? e.message : m("Failed to load replies.", "vifee-visual-feedback");
}
//#endregion
//#region src/features/sidebar/feedback-card.tsx
function L({ feedback: t, gateway: a, expanded: o, otherPage: s = !1, onToggle: c, onShowPin: l, onUpdated: u, onRemoved: d }) {
	let [f, h] = i(t.replyCount ?? 0), [y, b] = i(!1), [x, T] = i(t.content), [D, j] = i(t.priority), [P, I] = i(t.issueType), [L, R] = i(!1), [z, B] = i(null);
	r(() => {
		o || h(t.replyCount ?? 0);
	}, [t.replyCount, o]);
	async function V(e) {
		if (L) return !1;
		R(!0), B(null);
		try {
			return u(await a.update(t.uuid, t.recordVersion, e)), b(!1), !0;
		} catch (e) {
			return B(e instanceof Error ? e.message : m("Failed to save the change.", "vifee-visual-feedback")), !1;
		} finally {
			R(!1);
		}
	}
	async function H() {
		if (!(L || !window.confirm(m("Delete this comment?", "vifee-visual-feedback")))) {
			R(!0);
			try {
				await a.remove(t.uuid), d();
			} catch (e) {
				B(e instanceof Error ? e.message : m("Failed to delete the comment.", "vifee-visual-feedback")), R(!1);
			}
		}
	}
	let U = [...t.permissions?.canEdit ? [{
		label: m("Edit comment", "vifee-visual-feedback"),
		onSelect: () => {
			T(t.content), j(t.priority), I(t.issueType), b(!0);
		}
	}] : [], ...t.permissions?.canDelete ? [{
		label: m("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void H()
	}] : []], W = t.author.displayName ?? t.author.identity;
	return /* @__PURE__ */ e("article", {
		class: `vifee-feedback-card${o ? " is-expanded" : ""}`,
		"data-feedback-uuid": t.uuid,
		children: [/* @__PURE__ */ e("div", {
			class: "vifee-feedback-card__summary",
			onClick: (e) => {
				e.target?.closest("button, select, a, textarea, input, label, [role=\"menu\"]") || c();
			},
			children: [
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__heading",
					children: [
						t.ref && /* @__PURE__ */ e("span", {
							class: "vifee-feedback-card__number",
							children: t.ref
						}),
						/* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__identity",
							children: [
								/* @__PURE__ */ e("strong", { children: W }),
								/* @__PURE__ */ e("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ e("small", { children: E(t.createdAt) })
							]
						}),
						/* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__actions",
							children: [/* @__PURE__ */ e(g, {
								label: m(s ? "Open page" : "Show on page", "vifee-visual-feedback"),
								icon: "crosshair",
								onClick: l
							}), /* @__PURE__ */ e(N, { items: U })]
						})
					]
				}),
				y ? /* @__PURE__ */ e("form", {
					class: "vifee-feedback-card__edit",
					onSubmit: (e) => {
						e.preventDefault(), V(w() ? {
							content: x.trim(),
							priority: D,
							issueType: P
						} : { content: x.trim() });
					},
					children: [
						/* @__PURE__ */ e("textarea", {
							value: x,
							onInput: (e) => T(e.currentTarget.value)
						}),
						w() && /* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__edit-workflow",
							children: [/* @__PURE__ */ e(O, {
								value: D,
								onChange: j
							}), /* @__PURE__ */ e(M, {
								value: P,
								onChange: I
							})]
						}),
						/* @__PURE__ */ e("div", { children: [/* @__PURE__ */ e("button", {
							type: "button",
							class: "vifee-icon-button",
							"aria-label": m("Cancel editing", "vifee-visual-feedback"),
							title: m("Cancel editing", "vifee-visual-feedback"),
							onClick: () => b(!1),
							children: /* @__PURE__ */ e(n, { name: "x" })
						}), /* @__PURE__ */ e("button", {
							type: "submit",
							class: "vifee-icon-button",
							"aria-label": m("Save comment", "vifee-visual-feedback"),
							title: m("Save comment", "vifee-visual-feedback"),
							disabled: L || !x.trim(),
							children: /* @__PURE__ */ e(n, { name: "check" })
						})] })
					]
				}) : /* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__content",
					children: /* @__PURE__ */ e("div", {
						class: "vifee-md",
						dangerouslySetInnerHTML: { __html: C(t.content) }
					})
				}),
				/* @__PURE__ */ e(k, {
					attachments: t.attachments ?? [],
					gateway: a,
					pin: t.metadata.pin
				}),
				s && /* @__PURE__ */ e("small", {
					class: "vifee-feedback-card__url",
					children: t.page.canonicalUrl
				}),
				w() && /* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__tags",
					children: [/* @__PURE__ */ e("span", {
						class: `vifee-priority-badge is-${t.priority}`,
						children: S(t.priority)
					}), t.issueType && /* @__PURE__ */ e("span", {
						class: `vifee-issue-type-badge is-${t.issueType}`,
						style: v(t.issueType),
						children: _(t.issueType)
					})]
				}),
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__footer",
					children: [/* @__PURE__ */ e(A, {
						feedback: t,
						busy: L,
						onChange: (e) => V({ status: e })
					}), /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-feedback-card__toggle",
						"aria-label": m(o ? "Collapse comment" : "Expand comment", "vifee-visual-feedback"),
						"aria-expanded": o,
						onClick: c,
						children: [
							/* @__PURE__ */ e(n, {
								name: "message-circle",
								size: 12
							}),
							/* @__PURE__ */ e("span", { children: p(m(f === 1 ? "%d reply" : "%d replies", "vifee-visual-feedback"), f) }),
							/* @__PURE__ */ e(n, {
								name: o ? "chevron-up" : "chevron-down",
								size: 12,
								class: "vifee-arr"
							})
						]
					})]
				}),
				z && /* @__PURE__ */ e("p", {
					class: "vifee-form-error",
					role: "alert",
					children: z
				})
			]
		}), o && /* @__PURE__ */ e("div", {
			class: "vifee-feedback-card__details",
			children: /* @__PURE__ */ e(F, {
				feedback: t,
				gateway: a,
				onReplyCountChange: h
			})
		})]
	});
}
//#endregion
//#region src/features/sidebar/filters.ts
function R(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.filter((e) => e.page.pageKey !== t).forEach((e) => n.set(e.page.canonicalUrl, [...n.get(e.page.canonicalUrl) ?? [], e])), n;
}
function z(e, t) {
	let n = e.filter((e) => !(t.statuses.length > 0 && !t.statuses.includes(e.status) || t.priorities.length > 0 && !t.priorities.includes(e.priority) || t.issueTypes.length > 0 && !t.issueTypes.includes(e.issueType))), r = y(), i = new Map(r.map((e, t) => [e.key, e.rank ?? r.length - 1 - t])), a = (e, t, n) => {
		let r = i.get(e.priority), a = i.get(t.priority);
		return r === void 0 || a === void 0 ? Number(r === void 0) - Number(a === void 0) : (r - a) * n;
	};
	return n.sort((e, n) => t.sort === "oldest" ? Date.parse(e.createdAt) - Date.parse(n.createdAt) : t.sort === "priority_high" ? a(e, n, 1) : t.sort === "priority_low" ? a(e, n, -1) : Date.parse(n.createdAt) - Date.parse(e.createdAt));
}
//#endregion
//#region src/features/sidebar/sidebar.tsx
var B = {
	statuses: [],
	priorities: [],
	issueTypes: [],
	sort: "newest"
};
function V({ open: n, currentPageKey: c, currentFeedback: l, allFeedback: u, loadingOther: d, gateway: f, actorName: _, account: v, initialExpandedUuid: x = null, onAdd: S, onLocate: C, onNavigate: E, onClose: O, onUpdated: k, onRemoved: A }) {
	let [M, N] = i("current-page"), [P, F] = i(B), [I, V] = i(!1), [U, G] = i(x);
	r(() => {
		x && G(x);
	}, [x]), r(() => {
		n || V(!1);
	}, [n]);
	let K = a(() => R(u, c), [u, c]), q = [...K.values()].reduce((e, t) => e + t.length, 0), J = z(l, P), Y = new Map([...K.entries()].map(([e, t]) => [e, z(t, P)]).filter(([, e]) => e.length > 0)), X = [...Y.values()].reduce((e, t) => e + t.length, 0), Z = P.statuses.length + P.priorities.length + P.issueTypes.length, ee = Z > 0 || P.sort !== "newest", te = () => F(B), Q = j(O, !1), $ = s(null), ne = o((e) => {
		$.current = e, Q(n ? e : null);
	}, [n, Q]);
	return r(() => {
		if (!n || !x || U !== x) return;
		let e = requestAnimationFrame(() => {
			[...$.current?.querySelectorAll("[data-feedback-uuid]") ?? []].find((e) => e.dataset.feedbackUuid === U)?.scrollIntoView({ block: "nearest" });
		});
		return () => cancelAnimationFrame(e);
	}, [
		U,
		x,
		n
	]), /* @__PURE__ */ e("aside", {
		ref: ne,
		hidden: !n,
		class: "vifee-sidebar",
		role: "dialog",
		tabIndex: -1,
		"aria-label": p(m("%s comments", "vifee-visual-feedback"), T()),
		children: [
			/* @__PURE__ */ e("header", {
				class: "vifee-sidebar__header",
				children: [/* @__PURE__ */ e("div", {
					class: "vifee-sidebar__brand",
					children: [
						/* @__PURE__ */ e("span", {
							class: "vifee-sidebar__brand-dot",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ e("span", { children: m("Comments", "vifee-visual-feedback") }),
						/* @__PURE__ */ e("span", {
							class: "vifee-sidebar__count",
							children: l.length + q
						})
					]
				}), /* @__PURE__ */ e(g, {
					label: m("Close comments", "vifee-visual-feedback"),
					icon: "x",
					onClick: O
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__scope",
				role: "group",
				"aria-label": m("Comment scope", "vifee-visual-feedback"),
				children: [/* @__PURE__ */ e("button", {
					type: "button",
					"aria-pressed": M === "current-page",
					onClick: () => N("current-page"),
					children: p(m("This page (%d)", "vifee-visual-feedback"), l.length)
				}), /* @__PURE__ */ e("button", {
					type: "button",
					"aria-pressed": M === "other-pages",
					onClick: () => N("other-pages"),
					children: p(m("Other pages (%d)", "vifee-visual-feedback"), q)
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__filter-bar",
				children: [/* @__PURE__ */ e("button", {
					type: "button",
					class: "vifee-sidebar__filter-toggle",
					"aria-expanded": I,
					"aria-controls": "vifee-sidebar-filters",
					onClick: () => V((e) => !e),
					children: [/* @__PURE__ */ e("span", { children: m("Filters", "vifee-visual-feedback") }), Z > 0 && /* @__PURE__ */ e("span", {
						class: "vifee-sidebar__filter-count",
						children: Z
					})]
				}), ee && /* @__PURE__ */ e("button", {
					type: "button",
					class: "vifee-sidebar__clear-filters",
					onClick: te,
					children: m("Clear filters", "vifee-visual-feedback")
				})]
			}),
			I && /* @__PURE__ */ e("div", {
				id: "vifee-sidebar-filters",
				class: "vifee-sidebar__filters",
				children: [
					/* @__PURE__ */ e(W, {
						label: m("Status", "vifee-visual-feedback"),
						value: P.statuses[0] ?? "",
						options: h().map((e) => e.key).filter((e) => e !== "archived"),
						onChange: (e) => F({
							...P,
							statuses: e ? [e] : []
						})
					}),
					w() && /* @__PURE__ */ e(t, { children: [/* @__PURE__ */ e(W, {
						label: m("Priority", "vifee-visual-feedback"),
						value: P.priorities[0] ?? "",
						options: [...y()].reverse().map((e) => e.key),
						onChange: (e) => F({
							...P,
							priorities: e ? [e] : []
						})
					}), /* @__PURE__ */ e(W, {
						label: m("Issue type", "vifee-visual-feedback"),
						value: P.issueTypes[0] ?? "",
						options: b().map((e) => e.key),
						onChange: (e) => F({
							...P,
							issueTypes: e ? [e] : []
						})
					})] }),
					/* @__PURE__ */ e("label", { children: [/* @__PURE__ */ e("span", { children: m("Sort by", "vifee-visual-feedback") }), /* @__PURE__ */ e("select", {
						"aria-label": m("Sort by", "vifee-visual-feedback"),
						value: P.sort,
						onChange: (e) => F({
							...P,
							sort: e.currentTarget.value
						}),
						children: [
							/* @__PURE__ */ e("option", {
								value: "newest",
								children: m("Newest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ e("option", {
								value: "oldest",
								children: m("Oldest", "vifee-visual-feedback")
							}),
							w() && /* @__PURE__ */ e(t, { children: [/* @__PURE__ */ e("option", {
								value: "priority_high",
								children: m("Priority: highest", "vifee-visual-feedback")
							}), /* @__PURE__ */ e("option", {
								value: "priority_low",
								children: m("Priority: lowest", "vifee-visual-feedback")
							})] })
						]
					})] })
				]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__content",
				children: [M === "current-page" && (J.length > 0 ? J.map((t) => /* @__PURE__ */ e(L, {
					feedback: t,
					gateway: f,
					expanded: U === t.uuid,
					onToggle: () => G(U === t.uuid ? null : t.uuid),
					onShowPin: () => C(t.uuid),
					onUpdated: k,
					onRemoved: () => {
						A(t.uuid), G(null);
					}
				}, t.uuid)) : Z > 0 ? /* @__PURE__ */ e(H, {}) : /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: m("No comments on this page.", "vifee-visual-feedback")
				})), M === "other-pages" && (d ? /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: m("Loading comments…", "vifee-visual-feedback")
				}) : X > 0 ? [...Y.entries()].map(([t, n]) => /* @__PURE__ */ e("section", {
					class: "vifee-sidebar__page-group",
					children: [/* @__PURE__ */ e("h3", { children: t }), n.map((n) => /* @__PURE__ */ e(L, {
						feedback: n,
						gateway: f,
						otherPage: !0,
						expanded: U === n.uuid,
						onToggle: () => G(U === n.uuid ? null : n.uuid),
						onShowPin: () => E(t, n.uuid),
						onUpdated: k,
						onRemoved: () => {
							A(n.uuid), G(null);
						}
					}, n.uuid))]
				}, t)) : Z > 0 ? /* @__PURE__ */ e(H, {}) : /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: m("No comments on other pages.", "vifee-visual-feedback")
				}))]
			}),
			/* @__PURE__ */ e("footer", {
				class: v ? "vifee-sidebar__footer vifee-sidebar__footer--account" : "vifee-sidebar__footer",
				children: [
					/* @__PURE__ */ e("span", {
						class: "vifee-sidebar__user",
						children: [/* @__PURE__ */ e("span", {
							class: "vifee-avatar vifee-avatar--sm",
							"aria-hidden": "true",
							children: D(_)
						}), /* @__PURE__ */ e("span", {
							class: "vifee-sidebar__user-name",
							children: v && !v.member ? p(m("Guest: %s", "vifee-visual-feedback"), _) : _
						})]
					}),
					/* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-sidebar__add",
						onClick: S,
						children: [/* @__PURE__ */ e("span", {
							class: "vifee-sidebar__add-symbol",
							"aria-hidden": "true",
							children: "+"
						}), /* @__PURE__ */ e("span", { children: m("Add comment", "vifee-visual-feedback") })]
					}),
					v && /* @__PURE__ */ e("nav", {
						class: "vifee-sidebar__account",
						"aria-label": m("Account", "vifee-visual-feedback"),
						children: [
							v.dashboardUrl && /* @__PURE__ */ e("a", {
								href: v.dashboardUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								children: [m("Open dashboard", "vifee-visual-feedback"), /* @__PURE__ */ e("span", {
									class: "screen-reader-text",
									children: [" ", m("(opens in a new tab)", "vifee-visual-feedback")]
								})]
							}),
							v.loginUrl && /* @__PURE__ */ e("a", {
								href: v.loginUrl,
								children: m("Log in", "vifee-visual-feedback")
							}),
							v.canRegister && /* @__PURE__ */ e("button", {
								type: "button",
								onClick: v.onRegister,
								children: m("Create account", "vifee-visual-feedback")
							}),
							v.member && /* @__PURE__ */ e("button", {
								type: "button",
								onClick: v.onLogout,
								children: m("Log out", "vifee-visual-feedback")
							})
						]
					})
				]
			})
		]
	});
}
function H() {
	return /* @__PURE__ */ e("div", {
		class: "vifee-sidebar__empty",
		children: /* @__PURE__ */ e("p", { children: m("No comments match these filters.", "vifee-visual-feedback") })
	});
}
function U(e) {
	let t = h().find((t) => t.key === e);
	if (t) return x(t.key);
	let n = y().find((t) => t.key === e);
	return n ? n.label : b().find((t) => t.key === e)?.label ?? e;
}
function W({ label: t, value: n, options: r, onChange: i }) {
	return /* @__PURE__ */ e("label", { children: [/* @__PURE__ */ e("span", { children: t }), /* @__PURE__ */ e("select", {
		"aria-label": t,
		value: n,
		onChange: (e) => i(e.currentTarget.value),
		children: [/* @__PURE__ */ e("option", {
			value: "",
			children: m("All", "vifee-visual-feedback")
		}), r.map((t) => /* @__PURE__ */ e("option", {
			value: t,
			children: U(t)
		}, t))]
	})] });
}
//#endregion
export { V as Sidebar };
