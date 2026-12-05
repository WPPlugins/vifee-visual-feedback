import { n as e, t } from "./icons-DOUpQQtC.js";
import { i as n, n as r, o as i, s as a, t as o } from "./hooks.module-D3JSSoiJ.js";
import { i as s, t as c } from "./i18n-BqCdTz5j.js";
import { i as l, n as u, o as d, r as f, s as p, t as m } from "./uuid-R5GNcQPK.js";
import { _ as h, a as g, d as _, f as v, g as y, p as b, t as x, u as S, v as C, y as w } from "./render-C3q9eDxl.js";
import { a as T, i as E, n as D, o as O, r as k, s as A, t as j } from "./workflow-selects-BSAigQA1.js";
//#region src/ui/action-menu.tsx
function M({ label: r = c("More actions", "vifee-visual-feedback"), items: a }) {
	let [s, l] = n(!1), u = o(null);
	return i(() => {
		if (!s) return;
		let e = (e) => {
			u.current && !e.composedPath().includes(u.current) && l(!1);
		};
		return document.addEventListener("pointerdown", e), () => document.removeEventListener("pointerdown", e);
	}, [s]), i(() => {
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
			"aria-label": r,
			title: r,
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
function N(e) {
	let t = p("mentionProvider");
	return t ? (n) => t(n, { feedbackUuid: e }) : void 0;
}
function P({ feedbackUuid: t, gateway: r, onCreated: i }) {
	let [a, s] = n(""), [u, p] = n([]), [h, g] = n(!1), [_, v] = n(null), [y, b] = n(!1), x = o(m());
	async function S() {
		if (!(!a.trim() || h)) {
			g(!0), v(null);
			try {
				let e = await r.createReply(t, {
					content: a.trim(),
					attachmentUuids: u.map((e) => e.uuid)
				}, x.current);
				s(""), p([]), x.current = m(), i(e);
			} catch (e) {
				b(d(e)), v(e instanceof Error ? e.message : c("Failed to add the reply.", "vifee-visual-feedback"));
			} finally {
				g(!1);
			}
		}
	}
	return /* @__PURE__ */ e("form", {
		class: "vifee-reply-composer",
		"aria-label": c("Add reply", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), S();
		},
		children: /* @__PURE__ */ e(f, {
			value: a,
			label: c("Add a reply…", "vifee-visual-feedback"),
			submitLabel: c("Send reply", "vifee-visual-feedback"),
			pending: h,
			error: _,
			retryable: y,
			onChange: s,
			onSubmit: () => void S(),
			mentions: N(t),
			children: /* @__PURE__ */ e(l, {
				gateway: r,
				attachments: u,
				maximum: 3,
				uploadEnabled: !0,
				onChange: p
			})
		})
	});
}
function F({ reply: t, gateway: r, onSaved: i, onCancel: a }) {
	let [o, s] = n(t.content), [l, u] = n(!1), [p, m] = n(null), [h, g] = n(!1);
	async function _() {
		let e = o.trim();
		if (!(!e || l || !r.updateReply)) {
			if (e === t.content) {
				a();
				return;
			}
			u(!0), m(null);
			try {
				i(await r.updateReply(t.feedbackUuid, t.uuid, e));
			} catch (e) {
				g(d(e)), m(e instanceof Error ? e.message : c("Failed to save the reply.", "vifee-visual-feedback"));
			} finally {
				u(!1);
			}
		}
	}
	return /* @__PURE__ */ e("form", {
		class: "vifee-reply-edit",
		"aria-label": c("Edit reply", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), _();
		},
		children: /* @__PURE__ */ e(f, {
			value: o,
			label: c("Edit reply", "vifee-visual-feedback"),
			submitLabel: c("Save", "vifee-visual-feedback"),
			pending: l,
			error: p,
			retryable: h,
			autoFocus: !0,
			onChange: s,
			onSubmit: () => void _(),
			onCancel: a,
			mentions: N(t.feedbackUuid)
		})
	});
}
//#endregion
//#region src/features/comments/thread.tsx
function I({ feedback: t, gateway: r, onReplyCountChange: a }) {
	let [o, s] = n([]), [l, d] = n(null), [f, p] = n(!1), [m, h] = n(null);
	i(() => {
		let e = !0;
		return r.listReplies(t.uuid).then((t) => {
			e && (s((e) => {
				let n = new Set(t.map((e) => e.uuid)), r = [...t, ...e.filter((e) => !n.has(e.uuid))];
				return a?.(r.length), r;
			}), p(!0));
		}).catch((t) => {
			e && (d(L(t)), p(!0));
		}), () => {
			e = !1;
		};
	}, [t.uuid, r]);
	function g(e) {
		s((t) => {
			let n = [...t, e];
			return a?.(n.length), n;
		});
	}
	function _(e) {
		s((t) => t.map((t) => t.uuid === e.uuid ? e : t)), h(null);
	}
	async function v(e) {
		if (!(!r.deleteReply || !window.confirm(c("Delete this reply?", "vifee-visual-feedback")))) try {
			await r.deleteReply(t.uuid, e.uuid), s((t) => {
				let n = t.filter((t) => t.uuid !== e.uuid);
				return a?.(n.length), n;
			});
		} catch (e) {
			d(e instanceof Error ? e.message : c("Failed to delete the reply.", "vifee-visual-feedback"));
		}
	}
	let y = (e) => [...e.permissions.canEdit && r.updateReply ? [{
		label: c("Edit reply", "vifee-visual-feedback"),
		onSelect: () => h(e.uuid)
	}] : [], ...e.permissions.canDelete && r.deleteReply ? [{
		label: c("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void v(e)
	}] : []];
	return /* @__PURE__ */ e("div", {
		class: "vifee-thread",
		children: [
			/* @__PURE__ */ e("ol", {
				class: "vifee-thread__replies",
				"aria-label": c("Replies", "vifee-visual-feedback"),
				"aria-live": f ? "polite" : void 0,
				"aria-relevant": "additions",
				children: o.map((t) => /* @__PURE__ */ e("li", { children: [/* @__PURE__ */ e("div", {
					class: "vifee-chat-row",
					children: [/* @__PURE__ */ e("div", {
						class: "vifee-avatar",
						"aria-hidden": "true",
						children: E(t.author.displayName)
					}), /* @__PURE__ */ e("div", {
						class: "vifee-chat-bubble",
						children: [m === t.uuid ? /* @__PURE__ */ e(F, {
							reply: t,
							gateway: r,
							onSaved: _,
							onCancel: () => h(null)
						}) : /* @__PURE__ */ e("div", {
							class: "vifee-md",
							dangerouslySetInnerHTML: { __html: x(t.content) }
						}), /* @__PURE__ */ e(O, {
							attachments: t.attachments ?? [],
							gateway: r
						})]
					})]
				}), /* @__PURE__ */ e("div", {
					class: "vifee-chat-meta",
					children: [
						/* @__PURE__ */ e("span", { children: t.author.displayName }),
						/* @__PURE__ */ e("time", {
							dateTime: t.createdAt,
							children: T(t.createdAt)
						}),
						t.editedAt && /* @__PURE__ */ e("span", {
							class: "vifee-chat-meta__edited",
							title: new Date(t.editedAt).toLocaleString(),
							children: c("edited", "vifee-visual-feedback")
						}),
						m !== t.uuid && /* @__PURE__ */ e(M, { items: y(t) })
					]
				})] }, t.uuid))
			}),
			t.permissions?.canReply && /* @__PURE__ */ e(P, {
				feedbackUuid: t.uuid,
				gateway: r,
				onCreated: g
			}),
			S() && /* @__PURE__ */ e(u, {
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
function L(e) {
	return e instanceof Error ? e.message : c("Failed to load replies.", "vifee-visual-feedback");
}
//#endregion
//#region src/features/sidebar/feedback-card.tsx
function R({ feedback: r, gateway: a, expanded: o, otherPage: l = !1, onToggle: u, onShowPin: d, onUpdated: f, onRemoved: p }) {
	let [m, h] = n(r.replyCount ?? 0), [y, C] = n(!1), [w, E] = n(r.content), [A, N] = n(r.priority), [P, F] = n(r.issueType), [L, R] = n(!1), [z, B] = n(null);
	i(() => {
		o || h(r.replyCount ?? 0);
	}, [r.replyCount, o]);
	async function V(e) {
		if (L) return !1;
		R(!0), B(null);
		try {
			return f(await a.update(r.uuid, r.recordVersion, e)), C(!1), !0;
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
				await a.remove(r.uuid), p();
			} catch (e) {
				B(e instanceof Error ? e.message : c("Failed to delete the comment.", "vifee-visual-feedback")), R(!1);
			}
		}
	}
	let U = [...r.permissions?.canEdit ? [{
		label: c("Edit comment", "vifee-visual-feedback"),
		onSelect: () => {
			E(r.content), N(r.priority), F(r.issueType), C(!0);
		}
	}] : [], ...r.permissions?.canDelete ? [{
		label: c("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void H()
	}] : []], W = r.author.displayName ?? r.author.identity;
	return /* @__PURE__ */ e("article", {
		class: `vifee-feedback-card${o ? " is-expanded" : ""}`,
		"data-feedback-uuid": r.uuid,
		children: [/* @__PURE__ */ e("div", {
			class: "vifee-feedback-card__summary",
			onClick: (e) => {
				e.target?.closest("button, select, a, textarea, input, label, [role=\"menu\"]") || u();
			},
			children: [
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__heading",
					children: [
						r.ref && /* @__PURE__ */ e("span", {
							class: "vifee-feedback-card__number",
							children: r.ref
						}),
						/* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__identity",
							children: [
								/* @__PURE__ */ e("strong", { children: W }),
								/* @__PURE__ */ e("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ e("small", { children: T(r.createdAt) })
							]
						}),
						/* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__actions",
							children: [/* @__PURE__ */ e(g, {
								label: c(l ? "Open page" : "Show on page", "vifee-visual-feedback"),
								icon: "crosshair",
								onClick: d
							}), /* @__PURE__ */ e(M, { items: U })]
						})
					]
				}),
				y ? /* @__PURE__ */ e("form", {
					class: "vifee-feedback-card__edit",
					onSubmit: (e) => {
						e.preventDefault(), V(S() ? {
							content: w.trim(),
							priority: A,
							issueType: P
						} : { content: w.trim() });
					},
					children: [
						/* @__PURE__ */ e("textarea", {
							value: w,
							onInput: (e) => E(e.currentTarget.value)
						}),
						S() && /* @__PURE__ */ e("div", {
							class: "vifee-feedback-card__edit-workflow",
							children: [/* @__PURE__ */ e(D, {
								value: A,
								onChange: N
							}), /* @__PURE__ */ e(j, {
								value: P,
								onChange: F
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
							disabled: L || !w.trim(),
							children: /* @__PURE__ */ e(t, { name: "check" })
						})] })
					]
				}) : /* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__content",
					children: /* @__PURE__ */ e("div", {
						class: "vifee-md",
						dangerouslySetInnerHTML: { __html: x(r.content) }
					})
				}),
				/* @__PURE__ */ e(O, {
					attachments: r.attachments ?? [],
					gateway: a,
					pin: r.metadata.pin
				}),
				l && /* @__PURE__ */ e("small", {
					class: "vifee-feedback-card__url",
					children: r.page.canonicalUrl
				}),
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__tags",
					children: [/* @__PURE__ */ e("span", {
						class: `vifee-priority-badge is-${r.priority}`,
						children: b(r.priority)
					}), r.issueType && /* @__PURE__ */ e("span", {
						class: `vifee-issue-type-badge is-${r.issueType}`,
						style: v(r.issueType),
						children: _(r.issueType)
					})]
				}),
				/* @__PURE__ */ e("div", {
					class: "vifee-feedback-card__footer",
					children: [/* @__PURE__ */ e(k, {
						feedback: r,
						busy: L,
						onChange: (e) => V({ status: e })
					}), /* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-feedback-card__toggle",
						"aria-label": c(o ? "Collapse comment" : "Expand comment", "vifee-visual-feedback"),
						"aria-expanded": o,
						onClick: u,
						children: [
							/* @__PURE__ */ e(t, {
								name: "message-circle",
								size: 12
							}),
							/* @__PURE__ */ e("span", { children: s(c(m === 1 ? "%d reply" : "%d replies", "vifee-visual-feedback"), m) }),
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
			children: /* @__PURE__ */ e(I, {
				feedback: r,
				gateway: a,
				onReplyCountChange: h
			})
		})]
	});
}
//#endregion
//#region src/features/sidebar/filters.ts
function z(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.filter((e) => e.page.pageKey !== t).forEach((e) => n.set(e.page.canonicalUrl, [...n.get(e.page.canonicalUrl) ?? [], e])), n;
}
function B(e, t) {
	let n = e.filter((e) => !(t.statuses.length > 0 && !t.statuses.includes(e.status) || t.priorities.length > 0 && !t.priorities.includes(e.priority) || t.issueTypes.length > 0 && !t.issueTypes.includes(e.issueType))), r = h(), i = new Map(r.map((e, t) => [e.key, e.rank ?? r.length - 1 - t])), a = (e, t, n) => {
		let r = i.get(e.priority), a = i.get(t.priority);
		return r === void 0 || a === void 0 ? Number(r === void 0) - Number(a === void 0) : (r - a) * n;
	};
	return n.sort((e, n) => t.sort === "oldest" ? Date.parse(e.createdAt) - Date.parse(n.createdAt) : t.sort === "priority_high" ? a(e, n, 1) : t.sort === "priority_low" ? a(e, n, -1) : Date.parse(n.createdAt) - Date.parse(e.createdAt));
}
//#endregion
//#region src/features/sidebar/sidebar.tsx
var V = {
	statuses: [],
	priorities: [],
	issueTypes: [],
	sort: "newest"
};
function H({ open: t, currentPageKey: l, currentFeedback: u, allFeedback: d, loadingOther: f, gateway: p, actorName: m, account: _, initialExpandedUuid: v = null, onAdd: b, onLocate: x, onNavigate: S, onClose: T, onUpdated: D, onRemoved: O }) {
	let [k, j] = n("current-page"), [M, N] = n(V), [P, F] = n(!1), [I, L] = n(v);
	i(() => {
		v && L(v);
	}, [v]), i(() => {
		t || F(!1);
	}, [t]);
	let H = r(() => z(d, l), [d, l]), W = [...H.values()].reduce((e, t) => e + t.length, 0), K = B(u, M), q = new Map([...H.entries()].map(([e, t]) => [e, B(t, M)]).filter(([, e]) => e.length > 0)), J = [...q.values()].reduce((e, t) => e + t.length, 0), Y = M.statuses.length + M.priorities.length + M.issueTypes.length, X = Y > 0 || M.sort !== "newest", Z = () => N(V), Q = A(T, !1), $ = o(null), ee = a((e) => {
		$.current = e, Q(t ? e : null);
	}, [t, Q]);
	return i(() => {
		if (!t || !v || I !== v) return;
		let e = requestAnimationFrame(() => {
			[...$.current?.querySelectorAll("[data-feedback-uuid]") ?? []].find((e) => e.dataset.feedbackUuid === I)?.scrollIntoView({ block: "nearest" });
		});
		return () => cancelAnimationFrame(e);
	}, [
		I,
		v,
		t
	]), /* @__PURE__ */ e("aside", {
		ref: ee,
		hidden: !t,
		class: "vifee-sidebar",
		role: "dialog",
		tabIndex: -1,
		"aria-label": s(c("%s comments", "vifee-visual-feedback"), w()),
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
							children: u.length + W
						})
					]
				}), /* @__PURE__ */ e(g, {
					label: c("Close comments", "vifee-visual-feedback"),
					icon: "x",
					onClick: T
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__scope",
				role: "group",
				"aria-label": c("Comment scope", "vifee-visual-feedback"),
				children: [/* @__PURE__ */ e("button", {
					type: "button",
					"aria-pressed": k === "current-page",
					onClick: () => j("current-page"),
					children: s(c("This page (%d)", "vifee-visual-feedback"), u.length)
				}), /* @__PURE__ */ e("button", {
					type: "button",
					"aria-pressed": k === "other-pages",
					onClick: () => j("other-pages"),
					children: s(c("Other pages (%d)", "vifee-visual-feedback"), W)
				})]
			}),
			/* @__PURE__ */ e("div", {
				class: "vifee-sidebar__filter-bar",
				children: [/* @__PURE__ */ e("button", {
					type: "button",
					class: "vifee-sidebar__filter-toggle",
					"aria-expanded": P,
					"aria-controls": "vifee-sidebar-filters",
					onClick: () => F((e) => !e),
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
					/* @__PURE__ */ e(G, {
						label: c("Status", "vifee-visual-feedback"),
						value: M.statuses[0] ?? "",
						options: C().map((e) => e.key).filter((e) => e !== "archived"),
						onChange: (e) => N({
							...M,
							statuses: e ? [e] : []
						})
					}),
					/* @__PURE__ */ e(G, {
						label: c("Priority", "vifee-visual-feedback"),
						value: M.priorities[0] ?? "",
						options: [...h()].reverse().map((e) => e.key),
						onChange: (e) => N({
							...M,
							priorities: e ? [e] : []
						})
					}),
					/* @__PURE__ */ e(G, {
						label: c("Issue type", "vifee-visual-feedback"),
						value: M.issueTypes[0] ?? "",
						options: y().map((e) => e.key),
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
				children: [k === "current-page" && (K.length > 0 ? K.map((t) => /* @__PURE__ */ e(R, {
					feedback: t,
					gateway: p,
					expanded: I === t.uuid,
					onToggle: () => L(I === t.uuid ? null : t.uuid),
					onShowPin: () => x(t.uuid),
					onUpdated: D,
					onRemoved: () => {
						O(t.uuid), L(null);
					}
				}, t.uuid)) : Y > 0 ? /* @__PURE__ */ e(U, {}) : /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: c("No comments on this page.", "vifee-visual-feedback")
				})), k === "other-pages" && (f ? /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: c("Loading comments…", "vifee-visual-feedback")
				}) : J > 0 ? [...q.entries()].map(([t, n]) => /* @__PURE__ */ e("section", {
					class: "vifee-sidebar__page-group",
					children: [/* @__PURE__ */ e("h3", { children: t }), n.map((n) => /* @__PURE__ */ e(R, {
						feedback: n,
						gateway: p,
						otherPage: !0,
						expanded: I === n.uuid,
						onToggle: () => L(I === n.uuid ? null : n.uuid),
						onShowPin: () => S(t, n.uuid),
						onUpdated: D,
						onRemoved: () => {
							O(n.uuid), L(null);
						}
					}, n.uuid))]
				}, t)) : Y > 0 ? /* @__PURE__ */ e(U, {}) : /* @__PURE__ */ e("p", {
					class: "vifee-sidebar__empty",
					children: c("No comments on other pages.", "vifee-visual-feedback")
				}))]
			}),
			/* @__PURE__ */ e("footer", {
				class: _ ? "vifee-sidebar__footer vifee-sidebar__footer--account" : "vifee-sidebar__footer",
				children: [
					/* @__PURE__ */ e("span", {
						class: "vifee-sidebar__user",
						children: [/* @__PURE__ */ e("span", {
							class: "vifee-avatar vifee-avatar--sm",
							"aria-hidden": "true",
							children: E(m)
						}), /* @__PURE__ */ e("span", {
							class: "vifee-sidebar__user-name",
							children: _ && !_.member ? s(c("Guest: %s", "vifee-visual-feedback"), m) : m
						})]
					}),
					/* @__PURE__ */ e("button", {
						type: "button",
						class: "vifee-sidebar__add",
						onClick: b,
						children: [/* @__PURE__ */ e("span", {
							class: "vifee-sidebar__add-symbol",
							"aria-hidden": "true",
							children: "+"
						}), /* @__PURE__ */ e("span", { children: c("Add comment", "vifee-visual-feedback") })]
					}),
					_ && /* @__PURE__ */ e("nav", {
						class: "vifee-sidebar__account",
						"aria-label": c("Account", "vifee-visual-feedback"),
						children: [
							_.dashboardUrl && /* @__PURE__ */ e("a", {
								href: _.dashboardUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								children: [c("Open dashboard", "vifee-visual-feedback"), /* @__PURE__ */ e("span", {
									class: "screen-reader-text",
									children: [" ", c("(opens in a new tab)", "vifee-visual-feedback")]
								})]
							}),
							_.loginUrl && /* @__PURE__ */ e("a", {
								href: _.loginUrl,
								children: c("Log in", "vifee-visual-feedback")
							}),
							_.canRegister && /* @__PURE__ */ e("button", {
								type: "button",
								onClick: _.onRegister,
								children: c("Create account", "vifee-visual-feedback")
							}),
							_.member && /* @__PURE__ */ e("button", {
								type: "button",
								onClick: _.onLogout,
								children: c("Log out", "vifee-visual-feedback")
							})
						]
					})
				]
			})
		]
	});
}
function U() {
	return /* @__PURE__ */ e("div", {
		class: "vifee-sidebar__empty",
		children: /* @__PURE__ */ e("p", { children: c("No comments match these filters.", "vifee-visual-feedback") })
	});
}
function W(e) {
	let t = C().find((t) => t.key === e);
	if (t) return t.label;
	let n = h().find((t) => t.key === e);
	return n ? n.label : y().find((t) => t.key === e)?.label ?? e;
}
function G({ label: t, value: n, options: r, onChange: i }) {
	return /* @__PURE__ */ e("label", { children: [/* @__PURE__ */ e("span", { children: t }), /* @__PURE__ */ e("select", {
		"aria-label": t,
		value: n,
		onChange: (e) => i(e.currentTarget.value),
		children: [/* @__PURE__ */ e("option", {
			value: "",
			children: c("All", "vifee-visual-feedback")
		}), r.map((t) => /* @__PURE__ */ e("option", {
			value: t,
			children: W(t)
		}, t))]
	})] });
}
//#endregion
export { H as Sidebar };
