import { n as e, t } from "./icons-DOUpQQtC.js";
import { a as n, i as r, n as i, o as a, t as o } from "./hooks.module-BG45p6Fk.js";
import { i as s, t as c } from "./i18n-BqCdTz5j.js";
import { _ as l, a as u, d, f, g as p, h as m, p as h, t as g, u as _, v } from "./render-DPWocDg7.js";
import { a as y, i as b, o as x, r as S, t as C } from "./uuid-D5i6tzMc.js";
import { a as w, i as T, n as E, o as D, r as O, s as k, t as A } from "./workflow-selects-BrYeRcEe.js";
//#region src/ui/action-menu.tsx
function j({ label: i = c("More actions", "vifee-visual-feedback"), items: a }) {
	let [s, l] = r(!1), u = o(null);
	return n(() => {
		if (!s) return;
		let e = (e) => {
			u.current && !e.composedPath().includes(u.current) && l(!1);
		};
		return document.addEventListener("pointerdown", e), () => document.removeEventListener("pointerdown", e);
	}, [s]), n(() => {
		if (!s || !u.current) return;
		let e = u.current, t = (e) => {
			e.key === "Escape" && (e.stopPropagation(), l(!1));
		};
		return e.addEventListener("keydown", t), () => e.removeEventListener("keydown", t);
	}, [s]), a.length === 0 ? null : /* @__PURE__ */ e("div", {
		class: "vifee-action-menu",
		ref: u,
		children: [/* @__PURE__ */ e("button", {
			type: "button",
			class: "vifee-icon-button",
			"aria-label": i,
			title: i,
			"aria-expanded": s,
			"aria-haspopup": "menu",
			onClick: () => l((e) => !e),
			children: /* @__PURE__ */ e(t, { name: "ellipsis" })
		}), s && /* @__PURE__ */ e("div", {
			class: "vifee-action-menu__panel",
			role: "menu",
			children: a.map((t) => /* @__PURE__ */ e("button", {
				type: "button",
				role: "menuitem",
				class: t.tone === "danger" ? "is-danger" : "",
				onClick: () => {
					l(!1), t.onSelect();
				},
				children: /* @__PURE__ */ e("span", { children: t.label })
			}))
		})]
	});
}
//#endregion
//#region src/features/comments/reply-composer.tsx
function M({ feedbackUuid: t, gateway: n, onCreated: i }) {
	let [a, s] = r(""), [l, u] = r([]), [d, f] = r(!1), [p, m] = r(null), [h, g] = r(!1), _ = o(C());
	async function v() {
		if (!(!a.trim() || d)) {
			f(!0), m(null);
			try {
				let e = await n.createReply(t, {
					content: a.trim(),
					attachmentUuids: l.map((e) => e.uuid)
				}, _.current);
				s(""), u([]), _.current = C(), i(e);
			} catch (e) {
				g(S(e)), m(e instanceof Error ? e.message : c("Failed to add the reply.", "vifee-visual-feedback"));
			} finally {
				f(!1);
			}
		}
	}
	return /* @__PURE__ */ e("form", {
		class: "vifee-reply-composer",
		"aria-label": c("Add reply", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), v();
		},
		children: /* @__PURE__ */ e(y, {
			value: a,
			label: c("Add a reply…", "vifee-visual-feedback"),
			submitLabel: c("Send reply", "vifee-visual-feedback"),
			pending: d,
			error: p,
			retryable: h,
			onChange: s,
			onSubmit: () => void v(),
			children: /* @__PURE__ */ e(x, {
				gateway: n,
				attachments: l,
				maximum: 3,
				uploadEnabled: !0,
				onChange: u
			})
		})
	});
}
//#endregion
//#region src/features/comments/thread.tsx
function N({ feedback: t, gateway: i, onReplyCountChange: a }) {
	let [o, s] = r([]), [l, u] = r(null), [d, f] = r(!1);
	n(() => {
		let e = !0;
		return i.listReplies(t.uuid).then((t) => {
			e && (s((e) => {
				let n = new Set(t.map((e) => e.uuid)), r = [...t, ...e.filter((e) => !n.has(e.uuid))];
				return a?.(r.length), r;
			}), f(!0));
		}).catch((t) => {
			e && (u(P(t)), f(!0));
		}), () => {
			e = !1;
		};
	}, [t.uuid, i]);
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
				"aria-label": c("Replies", "vifee-visual-feedback"),
				"aria-live": d ? "polite" : void 0,
				"aria-relevant": "additions",
				children: o.map((t) => /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("div", {
					class: "vifee-chat-row",
					children: [/* @__PURE__ */ e("div", {
						class: "vifee-avatar",
						"aria-hidden": "true",
						children: T(t.author.displayName)
					}), /* @__PURE__ */ e("div", {
						class: "vifee-chat-bubble",
						children: [/* @__PURE__ */ e("div", {
							class: "vifee-md",
							dangerouslySetInnerHTML: { __html: g(t.content) }
						}), /* @__PURE__ */ e(D, {
							attachments: t.attachments ?? [],
							gateway: i
						})]
					})]
				}), /* @__PURE__ */ e("div", {
					class: "vifee-chat-meta",
					children: [/* @__PURE__ */ e("span", { children: t.author.displayName }), /* @__PURE__ */ e("time", {
						dateTime: t.createdAt,
						children: w(t.createdAt)
					})]
				})] }, t.uuid))
			}),
			t.permissions?.canReply && /* @__PURE__ */ e(M, {
				feedbackUuid: t.uuid,
				gateway: i,
				onCreated: p
			}),
			_() && /* @__PURE__ */ e(b, {
				feedback: t,
				compact: !0
			}),
			l && /* @__PURE__ */ e("p", {
				class: "vifee-form-error",
				role: "alert",
				children: l
			})
		]
	});
}
function P(e) {
	return e instanceof Error ? e.message : c("Failed to load replies.", "vifee-visual-feedback");
}
//#endregion
//#region src/features/sidebar/feedback-card.tsx
function F({ feedback: i, gateway: a, expanded: o, otherPage: l = !1, onToggle: p, onShowPin: m, onUpdated: v, onRemoved: y }) {
	let [b, x] = r(i.replyCount ?? 0), [S, C] = r(!1), [T, k] = r(i.content), [M, P] = r(i.priority), [F, I] = r(i.issueType), [L, R] = r(!1), [z, B] = r(null);
	n(() => {
		o || x(i.replyCount ?? 0);
	}, [i.replyCount, o]);
	async function V(e) {
		if (L) return !1;
		R(!0), B(null);
		try {
			return v(await a.update(i.uuid, i.recordVersion, e)), C(!1), !0;
		} catch (e) {
			return B(e instanceof Error ? e.message : c("Failed to save the change.", "vifee-visual-feedback")), !1;
		} finally {
			R(!1);
		}
	}
	async function H() {
		if (!(L || !window.confirm(c("Delete this comment?", "vifee-visual-feedback")))) {
			R(!0);
			try {
				await a.remove(i.uuid), y();
			} catch (e) {
				B(e instanceof Error ? e.message : c("Failed to delete the comment.", "vifee-visual-feedback")), R(!1);
			}
		}
	}
	let U = [...i.permissions?.canEdit ? [{
		label: c("Edit comment", "vifee-visual-feedback"),
		onSelect: () => {
			k(i.content), P(i.priority), I(i.issueType), C(!0);
		}
	}] : [], ...i.permissions?.canDelete ? [{
		label: c("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void H()
	}] : []], W = i.author.displayName ?? i.author.identity;
	return /* @__PURE__ */ e("article", {
		class: `vifee-feedback-card${o ? " is-expanded" : ""}`,
		"data-feedback-uuid": i.uuid,
		children: [/* @__PURE__ */ e("div", {
			class: "vifee-feedback-card__summary",
			onClick: (e) => {
				e.target?.closest("button, select, a, textarea, input, label, [role=\"menu\"]") || p();
			},
			children: [
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__heading",
					children: [
						i.ref && /* @__PURE__ */ e("span", {
							class: "vifee-feedback-card__number",
							children: i.ref
						}),
						/* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__identity",
							children: [
								/* @__PURE__ */ e("strong", { children: W }),
								/* @__PURE__ */ e("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ e("small", { children: w(i.createdAt) })
							]
						}),
						/* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__actions",
							children: [/* @__PURE__ */ e(u, {
								label: c(l ? "Open page" : "Show on page", "vifee-visual-feedback"),
								icon: "crosshair",
								onClick: m
							}), /* @__PURE__ */ e(j, { items: U })]
						})
					]
				}),
				S ? /* @__PURE__ */ e("form", {
					class: "vifee-feedback-card__edit",
					onSubmit: (e) => {
						e.preventDefault(), V(_() ? {
							content: T.trim(),
							priority: M,
							issueType: F
						} : { content: T.trim() });
					},
					children: [
						/* @__PURE__ */ e("textarea", {
							value: T,
							onInput: (e) => k(e.currentTarget.value)
						}),
						_() && /* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__edit-workflow",
							children: [/* @__PURE__ */ e(E, {
								value: M,
								onChange: P
							}), /* @__PURE__ */ e(A, {
								value: F,
								onChange: I
							})]
						}),
						/* @__PURE__ */ e("div", { children: [/* @__PURE__ */ e("button", {
							type: "button",
							class: "vifee-icon-button",
							"aria-label": c("Cancel editing", "vifee-visual-feedback"),
							title: c("Cancel editing", "vifee-visual-feedback"),
							onClick: () => C(!1),
							children: /* @__PURE__ */ e(t, { name: "x" })
						}), /* @__PURE__ */ e("button", {
							type: "submit",
							class: "vifee-icon-button",
							"aria-label": c("Save comment", "vifee-visual-feedback"),
							title: c("Save comment", "vifee-visual-feedback"),
							disabled: L || !T.trim(),
							children: /* @__PURE__ */ e(t, { name: "check" })
						})] })
					]
				}) : /* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__content",
					children: /* @__PURE__ */ e("div", {
						class: "vifee-md",
						dangerouslySetInnerHTML: { __html: g(i.content) }
					})
				}),
				/* @__PURE__ */ e(D, {
					attachments: i.attachments ?? [],
					gateway: a,
					pin: i.metadata.pin
				}),
				l && /* @__PURE__ */ e("small", {
					class: "vifee-feedback-card__url",
					children: i.page.canonicalUrl
				}),
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__tags",
					children: [/* @__PURE__ */ e("span", {
						class: `vifee-priority-badge is-${i.priority}`,
						children: h(i.priority)
					}), i.issueType && /* @__PURE__ */ e("span", {
						class: `vifee-issue-type-badge is-${i.issueType}`,
						style: f(i.issueType),
						children: d(i.issueType)
					})]
				}),
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__footer",
					children: [/* @__PURE__ */ e(O, {
						feedback: i,
						busy: L,
						onChange: (e) => V({ status: e })
					}), /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-feedback-card__toggle",
						"aria-label": c(o ? "Collapse comment" : "Expand comment", "vifee-visual-feedback"),
						"aria-expanded": o,
						onClick: p,
						children: [
							/* @__PURE__ */ e(t, {
								name: "message-circle",
								size: 12
							}),
							/* @__PURE__ */ e("span", { children: s(c(b === 1 ? "%d reply" : "%d replies", "vifee-visual-feedback"), b) }),
							/* @__PURE__ */ e(t, {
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
			children: /* @__PURE__ */ e(N, {
				feedback: i,
				gateway: a,
				onReplyCountChange: x
			})
		})]
	});
}
//#endregion
//#region src/features/sidebar/filters.ts
function I(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.filter((e) => e.page.pageKey !== t).forEach((e) => n.set(e.page.canonicalUrl, [...n.get(e.page.canonicalUrl) ?? [], e])), n;
}
function L(e, t) {
	let n = e.filter((e) => !(t.statuses.length > 0 && !t.statuses.includes(e.status) || t.priorities.length > 0 && !t.priorities.includes(e.priority) || t.issueTypes.length > 0 && !t.issueTypes.includes(e.issueType))), r = p(), i = new Map(r.map((e, t) => [e.key, e.rank ?? r.length - 1 - t])), a = (e, t, n) => {
		let r = i.get(e.priority), a = i.get(t.priority);
		return r === void 0 || a === void 0 ? Number(r === void 0) - Number(a === void 0) : (r - a) * n;
	};
	return n.sort((e, n) => t.sort === "oldest" ? Date.parse(e.createdAt) - Date.parse(n.createdAt) : t.sort === "priority_high" ? a(e, n, 1) : t.sort === "priority_low" ? a(e, n, -1) : Date.parse(n.createdAt) - Date.parse(e.createdAt));
}
//#endregion
//#region src/features/sidebar/sidebar.tsx
var R = {
	statuses: [],
	priorities: [],
	issueTypes: [],
	sort: "newest"
};
function z({ open: t, currentPageKey: d, currentFeedback: f, allFeedback: h, loadingOther: g, gateway: _, actorName: y, account: b, initialExpandedUuid: x = null, onAdd: S, onLocate: C, onNavigate: w, onClose: E, onUpdated: D, onRemoved: O }) {
	let [A, j] = r("current-page"), [M, N] = r(R), [P, z] = r(!1), [V, U] = r(x);
	n(() => {
		x && U(x);
	}, [x]), n(() => {
		t || z(!1);
	}, [t]);
	let W = i(() => I(h, d), [h, d]), G = [...W.values()].reduce((e, t) => e + t.length, 0), K = L(f, M), q = new Map([...W.entries()].map(([e, t]) => [e, L(t, M)]).filter(([, e]) => e.length > 0)), J = [...q.values()].reduce((e, t) => e + t.length, 0), Y = M.statuses.length + M.priorities.length + M.issueTypes.length, X = Y > 0 || M.sort !== "newest", Z = () => N(R), Q = k(E, !1), $ = o(null), ee = a((e) => {
		$.current = e, Q(t ? e : null);
	}, [t, Q]);
	return n(() => {
		if (!t || !x || V !== x) return;
		let e = requestAnimationFrame(() => {
			[...$.current?.querySelectorAll("[data-feedback-uuid]") ?? []].find((e) => e.dataset.feedbackUuid === V)?.scrollIntoView({ block: "nearest" });
		});
		return () => cancelAnimationFrame(e);
	}, [
		V,
		x,
		t
	]), /* @__PURE__ */ e("aside", {
		ref: ee,
		hidden: !t,
		class: "vifee-sidebar",
		role: "dialog",
		tabIndex: -1,
		"aria-label": s(c("%s comments", "vifee-visual-feedback"), v()),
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
						/* @__PURE__ */ e("span", { children: c("Comments", "vifee-visual-feedback") }),
						/* @__PURE__ */ e("span", {
							class: "vifee-sidebar__count",
							children: f.length + G
						})
					]
				}), /* @__PURE__ */ e(u, {
					label: c("Close comments", "vifee-visual-feedback"),
					icon: "x",
					onClick: E
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__scope",
				role: "group",
				"aria-label": c("Comment scope", "vifee-visual-feedback"),
				children: [/* @__PURE__ */ e("button", {
					type: "button",
					"aria-pressed": A === "current-page",
					onClick: () => j("current-page"),
					children: s(c("This page (%d)", "vifee-visual-feedback"), f.length)
				}), /* @__PURE__ */ e("button", {
					type: "button",
					"aria-pressed": A === "other-pages",
					onClick: () => j("other-pages"),
					children: s(c("Other pages (%d)", "vifee-visual-feedback"), G)
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__filter-bar",
				children: [/* @__PURE__ */ e("button", {
					type: "button",
					class: "vifee-sidebar__filter-toggle",
					"aria-expanded": P,
					"aria-controls": "vifee-sidebar-filters",
					onClick: () => z((e) => !e),
					children: [/* @__PURE__ */ e("span", { children: c("Filters", "vifee-visual-feedback") }), Y > 0 && /* @__PURE__ */ e("span", {
						class: "vifee-sidebar__filter-count",
						children: Y
					})]
				}), X && /* @__PURE__ */ e("button", {
					type: "button",
					class: "vifee-sidebar__clear-filters",
					onClick: Z,
					children: c("Clear filters", "vifee-visual-feedback")
				})]
			}),
			P && /* @__PURE__ */ e("div", {
				id: "vifee-sidebar-filters",
				class: "vifee-sidebar__filters",
				children: [
					/* @__PURE__ */ e(H, {
						label: c("Status", "vifee-visual-feedback"),
						value: M.statuses[0] ?? "",
						options: l().map((e) => e.key).filter((e) => e !== "archived"),
						onChange: (e) => N({
							...M,
							statuses: e ? [e] : []
						})
					}),
					/* @__PURE__ */ e(H, {
						label: c("Priority", "vifee-visual-feedback"),
						value: M.priorities[0] ?? "",
						options: [...p()].reverse().map((e) => e.key),
						onChange: (e) => N({
							...M,
							priorities: e ? [e] : []
						})
					}),
					/* @__PURE__ */ e(H, {
						label: c("Issue type", "vifee-visual-feedback"),
						value: M.issueTypes[0] ?? "",
						options: m().map((e) => e.key),
						onChange: (e) => N({
							...M,
							issueTypes: e ? [e] : []
						})
					}),
					/* @__PURE__ */ e("label", { children: [/* @__PURE__ */ e("span", { children: c("Sort by", "vifee-visual-feedback") }), /* @__PURE__ */ e("select", {
						"aria-label": c("Sort by", "vifee-visual-feedback"),
						value: M.sort,
						onChange: (e) => N({
							...M,
							sort: e.currentTarget.value
						}),
						children: [
							/* @__PURE__ */ e("option", {
								value: "newest",
								children: c("Newest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ e("option", {
								value: "oldest",
								children: c("Oldest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ e("option", {
								value: "priority_high",
								children: c("Priority: highest", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ e("option", {
								value: "priority_low",
								children: c("Priority: lowest", "vifee-visual-feedback")
							})
						]
					})] })
				]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__content",
				children: [A === "current-page" && (K.length > 0 ? K.map((t) => /* @__PURE__ */ e(F, {
					feedback: t,
					gateway: _,
					expanded: V === t.uuid,
					onToggle: () => U(V === t.uuid ? null : t.uuid),
					onShowPin: () => C(t.uuid),
					onUpdated: D,
					onRemoved: () => {
						O(t.uuid), U(null);
					}
				}, t.uuid)) : Y > 0 ? /* @__PURE__ */ e(B, {}) : /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: c("No comments on this page.", "vifee-visual-feedback")
				})), A === "other-pages" && (g ? /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: c("Loading comments…", "vifee-visual-feedback")
				}) : J > 0 ? [...q.entries()].map(([t, n]) => /* @__PURE__ */ e("section", {
					class: "vifee-sidebar__page-group",
					children: [/* @__PURE__ */ e("h3", { children: t }), n.map((n) => /* @__PURE__ */ e(F, {
						feedback: n,
						gateway: _,
						otherPage: !0,
						expanded: V === n.uuid,
						onToggle: () => U(V === n.uuid ? null : n.uuid),
						onShowPin: () => w(t, n.uuid),
						onUpdated: D,
						onRemoved: () => {
							O(n.uuid), U(null);
						}
					}, n.uuid))]
				}, t)) : Y > 0 ? /* @__PURE__ */ e(B, {}) : /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: c("No comments on other pages.", "vifee-visual-feedback")
				}))]
			}),
			/* @__PURE__ */ e("footer", {
				class: b ? "vifee-sidebar__footer vifee-sidebar__footer--account" : "vifee-sidebar__footer",
				children: [
					/* @__PURE__ */ e("span", {
						class: "vifee-sidebar__user",
						children: [/* @__PURE__ */ e("span", {
							class: "vifee-avatar vifee-avatar--sm",
							"aria-hidden": "true",
							children: T(y)
						}), /* @__PURE__ */ e("span", {
							class: "vifee-sidebar__user-name",
							children: b && !b.member ? s(c("Guest: %s", "vifee-visual-feedback"), y) : y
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
						}), /* @__PURE__ */ e("span", { children: c("Add comment", "vifee-visual-feedback") })]
					}),
					b && /* @__PURE__ */ e("nav", {
						class: "vifee-sidebar__account",
						"aria-label": c("Account", "vifee-visual-feedback"),
						children: [
							b.dashboardUrl && /* @__PURE__ */ e("a", {
								href: b.dashboardUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								children: [c("Open dashboard", "vifee-visual-feedback"), /* @__PURE__ */ e("span", {
									class: "screen-reader-text",
									children: [" ", c("(opens in a new tab)", "vifee-visual-feedback")]
								})]
							}),
							b.loginUrl && /* @__PURE__ */ e("a", {
								href: b.loginUrl,
								children: c("Log in", "vifee-visual-feedback")
							}),
							b.canRegister && /* @__PURE__ */ e("button", {
								type: "button",
								onClick: b.onRegister,
								children: c("Create account", "vifee-visual-feedback")
							}),
							b.member && /* @__PURE__ */ e("button", {
								type: "button",
								onClick: b.onLogout,
								children: c("Log out", "vifee-visual-feedback")
							})
						]
					})
				]
			})
		]
	});
}
function B() {
	return /* @__PURE__ */ e("div", {
		class: "vifee-sidebar__empty",
		children: /* @__PURE__ */ e("p", { children: c("No comments match these filters.", "vifee-visual-feedback") })
	});
}
function V(e) {
	let t = l().find((t) => t.key === e);
	if (t) return t.label;
	let n = p().find((t) => t.key === e);
	return n ? n.label : m().find((t) => t.key === e)?.label ?? e;
}
function H({ label: t, value: n, options: r, onChange: i }) {
	return /* @__PURE__ */ e("label", { children: [/* @__PURE__ */ e("span", { children: t }), /* @__PURE__ */ e("select", {
		"aria-label": t,
		value: n,
		onChange: (e) => i(e.currentTarget.value),
		children: [/* @__PURE__ */ e("option", {
			value: "",
			children: c("All", "vifee-visual-feedback")
		}), r.map((t) => /* @__PURE__ */ e("option", {
			value: t,
			children: V(t)
		}, t))]
	})] });
}
//#endregion
export { z as Sidebar };
