import { f as e, i as t, o as n, s as r, t as i } from "./hooks.module-CwpmD7DF.js";
import { i as a, t as o } from "./i18n-Brv26ETy.js";
import { T as s, _ as c, a as l, b as u, c as d, i as f, n as p, o as m, p as h, r as g, s as _, t as v, v as y, y as b } from "./uuid-Dgo-Zb8R.js";
import { r as x } from "./session-CM7Phec2.js";
import { n as S, t as C } from "./icons-P4pw8tLs.js";
//#region src/ui/use-focus-trap.ts
var w = "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex=\"-1\"])";
function T(e) {
	return Array.from(e.querySelectorAll(w)).filter((t) => t.offsetParent !== null || t === e.ownerDocument.activeElement);
}
function E(e, a = !0) {
	let o = i(null), s = i(e);
	s.current = e;
	let [c, l] = t(null), u = r((e) => l(e), []);
	return n(() => {
		if (!c) return;
		let e = c.getRootNode();
		o.current = e.activeElement instanceof HTMLElement ? e.activeElement : null, (T(c)[0] ?? c).focus();
		let t = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation(), s.current();
				return;
			}
			if (e.key !== "Tab" || !a) return;
			let t = T(c);
			if (t.length === 0) {
				e.preventDefault();
				return;
			}
			let n = c.getRootNode(), r = t[0], i = t[t.length - 1];
			e.shiftKey && n.activeElement === r ? (e.preventDefault(), i.focus()) : !e.shiftKey && n.activeElement === i && (e.preventDefault(), r.focus());
		};
		return c.addEventListener("keydown", t), () => {
			c.removeEventListener("keydown", t);
			let n = o.current;
			n?.isConnected ? n.focus() : e.querySelector(".vifee-launcher--sidebar:not([hidden])")?.focus();
		};
	}, [c, a]), u;
}
//#endregion
//#region src/features/attachments/attachment-gallery.tsx
function D({ attachments: n, pin: r }) {
	let [i, a] = t(null), s = n.filter((e) => e.mimeType.startsWith("image/")), c = n.filter((e) => e.mimeType === "application/pdf");
	return s.length === 0 && c.length === 0 ? null : /* @__PURE__ */ S(e, { children: [
		c.length > 0 && /* @__PURE__ */ S("ul", {
			class: "vifee-attachment-files",
			"aria-label": o("Files", "vifee-visual-feedback"),
			children: c.map((e) => /* @__PURE__ */ S(k, { attachment: e }, e.uuid))
		}),
		s.length > 0 && /* @__PURE__ */ S("ul", {
			class: "vifee-attachment-gallery",
			"aria-label": o("Screenshots", "vifee-visual-feedback"),
			children: s.map((e, t) => /* @__PURE__ */ S(O, {
				attachment: e,
				onOpen: a,
				focus: t === 0 ? r : void 0
			}, e.uuid))
		}),
		i && /* @__PURE__ */ S("div", {
			class: "vifee-lightbox",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": o("Screenshot preview", "vifee-visual-feedback"),
			children: [/* @__PURE__ */ S("div", {
				class: "vifee-lightbox__backdrop",
				onClick: () => a(null)
			}), /* @__PURE__ */ S("div", {
				class: "vifee-lightbox__frame",
				children: [/* @__PURE__ */ S("div", {
					class: "vifee-lightbox__actions",
					children: [/* @__PURE__ */ S(d, {
						label: o("Open in a new tab", "vifee-visual-feedback"),
						icon: "arrow-up-right",
						onClick: () => window.open(i, "_blank", "noopener,noreferrer")
					}), /* @__PURE__ */ S(d, {
						label: o("Close preview", "vifee-visual-feedback"),
						icon: "x",
						onClick: () => a(null)
					})]
				}), /* @__PURE__ */ S("img", {
					src: i,
					alt: o("Comment screenshot", "vifee-visual-feedback")
				})]
			})]
		})
	] });
}
function O({ attachment: e, onOpen: r, focus: a }) {
	let { gateway: s } = x(), c = e.downloadUrl.startsWith("blob:") ? e.downloadUrl : null, [l, u] = t(c), [d, f] = t(!1), p = i(null);
	return n(() => {
		if (c) return;
		let t = !0, n = null, r = new IntersectionObserver((i) => {
			i.some((e) => e.isIntersecting) && (r.disconnect(), s.downloadAttachment(e.uuid).then((e) => {
				t && (n = URL.createObjectURL(e), u(n));
			}).catch(() => {
				t && f(!0);
			}));
		}, {
			rootMargin: "200px",
			scrollMargin: "200px"
		});
		return r.observe(p.current), () => {
			t = !1, r.disconnect(), n && URL.revokeObjectURL(n);
		};
	}, [e.uuid, s]), /* @__PURE__ */ S("li", {
		ref: p,
		children: l ? /* @__PURE__ */ S("button", {
			type: "button",
			class: "vifee-attachment-row",
			onClick: () => r(l),
			children: [/* @__PURE__ */ S("img", {
				src: l,
				alt: "",
				style: a ? { objectPosition: `${a.x}% ${a.y}%` } : void 0
			}), /* @__PURE__ */ S("span", { children: e.source === "file" ? o("View attachment", "vifee-visual-feedback") : o("View screenshot", "vifee-visual-feedback") })]
		}) : /* @__PURE__ */ S("span", {
			class: "vifee-attachment-row",
			children: o(d ? "Failed to load the image." : "Loading image…", "vifee-visual-feedback")
		})
	});
}
function k({ attachment: e }) {
	let { gateway: n } = x(), [r, i] = t(!1), a = e.filename ?? "document.pdf";
	async function s() {
		i(!1);
		try {
			let t = URL.createObjectURL(await n.downloadAttachment(e.uuid)), r = document.createElement("a");
			r.href = t, r.download = a, r.click(), window.setTimeout(() => URL.revokeObjectURL(t), 1e3);
		} catch {
			i(!0);
		}
	}
	return /* @__PURE__ */ S("li", { children: [/* @__PURE__ */ S("button", {
		type: "button",
		class: "vifee-attachment-row vifee-attachment-files__file",
		onClick: () => void s(),
		children: [/* @__PURE__ */ S(C, {
			name: "file-text",
			size: 16
		}), /* @__PURE__ */ S("span", { children: a })]
	}), r && /* @__PURE__ */ S("span", {
		class: "vifee-form-error",
		role: "alert",
		children: o("Failed to download the file.", "vifee-visual-feedback")
	})] });
}
//#endregion
//#region src/features/comments/discussion-meta.ts
function A(e) {
	let t = Math.max(1, Math.floor((Date.now() - Date.parse(e)) / 1e3));
	return t < 60 ? o("now", "vifee-visual-feedback") : t < 3600 ? a(o("%d min", "vifee-visual-feedback"), Math.floor(t / 60)) : t < 86400 ? a(o("%d hr", "vifee-visual-feedback"), Math.floor(t / 3600)) : a(o("%d d", "vifee-visual-feedback"), Math.floor(t / 86400));
}
function j(e) {
	let t = (e ?? "").trim();
	if (t === "") return "?";
	let n = t.split(/\s+/).filter(Boolean);
	return (n.length > 1 ? n.slice(0, 2).map((e) => e[0]).join("") : t.slice(0, 2)).toUpperCase();
}
//#endregion
//#region src/features/comments/reply-composer.tsx
function M(e) {
	let t = s("mentionProvider");
	return t ? (n) => t(n, { feedbackUuid: e }) : void 0;
}
var N = /* @__PURE__ */ new Map();
function P({ feedbackUuid: e, onCreated: r }) {
	let { gateway: a, bootstrap: s, host: c } = x(), [l, u] = t(() => N.get(e) ?? ""), [d, h] = t([]), [g, y] = t(!1), [b, C] = t(!1), [w, T] = t(null), [E, D] = t(!1), O = (t) => {
		N.set(e, t), u(t);
	}, k = i(d);
	k.current = d, n(() => () => k.current.forEach((e) => {
		a.deleteTemporaryAttachment(e.uuid).catch(() => void 0), URL.revokeObjectURL(e.downloadUrl);
	}), [a]);
	let A = i(v()), [j, P] = t({
		shapes: [],
		origin: null
	}), F = i(null);
	n(() => () => {
		F.current && a.deleteTemporaryAttachment(F.current).catch(() => void 0);
	}, [a]);
	async function I() {
		if (!(!l.trim() || g)) {
			y(!0), T(null);
			try {
				let t = d.map((e) => e.uuid);
				j.shapes.length > 0 && (F.current ??= await (await import("./page-screenshot-XXszpvY1.js")).uploadPageScreenshot({
					notes: j.shapes,
					origin: j.origin
				}, c, a), F.current && t.unshift(F.current));
				let n = j.shapes.length > 0 && !F.current, i = await a.createReply(e, {
					content: l.trim(),
					attachmentUuids: t
				}, A.current);
				N.delete(e), u(""), d.forEach((e) => URL.revokeObjectURL(e.downloadUrl)), k.current = [], h([]), P({
					shapes: [],
					origin: null
				}), F.current = null, A.current = v(), r(i), n && T(o("Sent without the screenshot.", "vifee-visual-feedback"));
			} catch (e) {
				D(_(e)), T(m(e, o("Failed to add the reply.", "vifee-visual-feedback")));
			} finally {
				y(!1);
			}
		}
	}
	return /* @__PURE__ */ S("form", {
		class: `vifee-reply-composer${l || d.length > 0 || j.shapes.length > 0 || g || b || w ? " is-open" : ""}`,
		"aria-label": o("Add reply", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), I();
		},
		children: /* @__PURE__ */ S(p, {
			value: l,
			label: o("Add a reply…", "vifee-visual-feedback"),
			submitLabel: o("Send reply", "vifee-visual-feedback"),
			pending: g,
			busy: b,
			error: w,
			retryable: E,
			onChange: O,
			onSubmit: () => void I(),
			mentions: M(e),
			children: /* @__PURE__ */ S(f, {
				attachments: d,
				maximum: j.shapes.length > 0 ? 2 : 3,
				uploadEnabled: !0,
				notes: j.shapes,
				onNotesChange: s.capabilities.viewport_screenshot ? (e, t) => P({
					shapes: e,
					origin: t
				}) : void 0,
				onChange: h,
				onBusyChange: C
			})
		})
	});
}
function F({ reply: e, onSaved: n, onCancel: r }) {
	let { gateway: i } = x(), [a, s] = t(e.content), [c, l] = t(!1), [u, d] = t(null), [f, h] = t(!1);
	async function g() {
		let t = a.trim();
		if (!(!t || c || !i.updateReply)) {
			if (t === e.content) {
				r();
				return;
			}
			l(!0), d(null);
			try {
				n(await i.updateReply(e.feedbackUuid, e.uuid, t));
			} catch (e) {
				h(_(e)), d(m(e, o("Failed to save the reply.", "vifee-visual-feedback")));
			} finally {
				l(!1);
			}
		}
	}
	return /* @__PURE__ */ S("form", {
		class: "vifee-reply-edit",
		"aria-label": o("Edit reply", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), g();
		},
		children: /* @__PURE__ */ S(p, {
			value: a,
			label: o("Edit reply", "vifee-visual-feedback"),
			submitLabel: o("Save", "vifee-visual-feedback"),
			pending: c,
			error: u,
			retryable: f,
			autoFocus: !0,
			onChange: s,
			onSubmit: () => void g(),
			onCancel: r,
			mentions: M(e.feedbackUuid)
		})
	});
}
//#endregion
//#region src/ui/action-menu.tsx
function I({ items: e }) {
	let r = o("More actions", "vifee-visual-feedback"), [a, s] = t(!1), c = i(null), l = i(null), u = i(!1), d = () => {
		u.current = !0, s(!1);
	};
	return n(() => {
		if (!a) return;
		let e = (e) => {
			c.current && !e.composedPath().includes(c.current) && s(!1);
		};
		return document.addEventListener("pointerdown", e), () => document.removeEventListener("pointerdown", e);
	}, [a]), n(() => {
		if (!a || !c.current) return;
		let e = c.current, t = (e) => {
			e.key === "Escape" && (e.stopPropagation(), d());
		};
		return e.addEventListener("keydown", t), () => e.removeEventListener("keydown", t);
	}, [a]), n(() => {
		if (a || !u.current) return;
		u.current = !1;
		let e = c.current?.getRootNode()?.activeElement;
		(!e || e === e.ownerDocument.body) && l.current?.focus();
	}, [a]), e.length === 0 ? null : /* @__PURE__ */ S("div", {
		class: "vifee-action-menu",
		ref: c,
		children: [/* @__PURE__ */ S("button", {
			ref: l,
			type: "button",
			class: "vifee-icon-button",
			"aria-label": r,
			title: r,
			"aria-expanded": a,
			"aria-haspopup": "menu",
			onClick: () => s((e) => !e),
			children: /* @__PURE__ */ S(C, { name: "ellipsis" })
		}), a && /* @__PURE__ */ S("div", {
			class: "vifee-action-menu__panel",
			role: "menu",
			children: e.map((e) => /* @__PURE__ */ S("button", {
				type: "button",
				role: "menuitem",
				class: e.tone === "danger" ? "is-danger" : "",
				onClick: () => {
					d(), e.onSelect();
				},
				children: /* @__PURE__ */ S("span", { children: e.label })
			}))
		})]
	});
}
//#endregion
//#region src/features/comments/technical-info.tsx
function L({ feedback: e }) {
	let t = [
		[o("Browser", "vifee-visual-feedback"), e.metadata.browser],
		[o("OS", "vifee-visual-feedback"), e.metadata.os],
		[o("Viewport", "vifee-visual-feedback"), e.metadata.viewport],
		[o("Screen", "vifee-visual-feedback"), e.metadata.screen],
		[o("Scale", "vifee-visual-feedback"), e.metadata.scale],
		[o("URL", "vifee-visual-feedback"), e.page.canonicalUrl]
	].filter((e) => !!e[1]), n = Array.isArray(e.metadata.errors) ? e.metadata.errors.filter((e) => typeof e?.message == "string") : [];
	return /* @__PURE__ */ S("details", {
		class: "vifee-technical-info",
		children: [
			/* @__PURE__ */ S("summary", { children: o("Technical information", "vifee-visual-feedback") }),
			/* @__PURE__ */ S("dl", { children: t.map(([e, t]) => /* @__PURE__ */ S("div", { children: [/* @__PURE__ */ S("dt", { children: e }), /* @__PURE__ */ S("dd", { children: t })] }, e)) }),
			n.length > 0 && /* @__PURE__ */ S("div", {
				class: "vifee-technical-info__errors",
				children: [/* @__PURE__ */ S("h4", { children: a(o("JavaScript errors (%d)", "vifee-visual-feedback"), n.length) }), /* @__PURE__ */ S("ul", { children: n.map((e, t) => /* @__PURE__ */ S("li", { children: [/* @__PURE__ */ S("code", { children: e.message }), e.source && /* @__PURE__ */ S("span", {
					class: "vifee-technical-info__origin",
					children: e.line ? `${e.source}:${e.line}` : e.source
				})] }, `${e.message}-${t}`)) })]
			})
		]
	});
}
//#endregion
//#region src/features/comments/thread.tsx
function R({ feedback: e, open: r = !0, technical: i = !0, onReplyCountChange: a, onReplied: s }) {
	let { gateway: c } = x(), [l, u] = t([]), [d, f] = t(null), [p, _] = t(!1), [v, y] = t(null);
	n(() => {
		if (!r) return;
		let t = !0;
		return c.listReplies(e.uuid).then((e) => {
			t && (u((t) => {
				let n = new Set(e.map((e) => e.uuid)), r = [...e, ...t.filter((e) => !n.has(e.uuid))];
				return a?.(r.length), r;
			}), _(!0));
		}).catch((e) => {
			t && (f(z(e)), _(!0));
		}), () => {
			t = !1;
		};
	}, [
		e.uuid,
		c,
		r
	]);
	function b(e) {
		u((t) => {
			let n = [...t, e];
			return r && a?.(n.length), n;
		}), s?.();
	}
	function C(e) {
		u((t) => t.map((t) => t.uuid === e.uuid ? e : t)), y(null);
	}
	async function w(t) {
		if (!(!c.deleteReply || !window.confirm(o("Delete this reply?", "vifee-visual-feedback")))) try {
			await c.deleteReply(e.uuid, t.uuid), u((e) => {
				let n = e.filter((e) => e.uuid !== t.uuid);
				return a?.(n.length), n;
			});
		} catch (e) {
			f(m(e, o("Failed to delete the reply.", "vifee-visual-feedback")));
		}
	}
	let T = (e) => [...e.permissions.canEdit && c.updateReply ? [{
		label: o("Edit reply", "vifee-visual-feedback"),
		onSelect: () => y(e.uuid)
	}] : [], ...e.permissions.canDelete && c.deleteReply ? [{
		label: o("Delete", "vifee-visual-feedback"),
		tone: "danger",
		onSelect: () => void w(e)
	}] : []];
	return /* @__PURE__ */ S("div", {
		class: "vifee-thread",
		children: [
			r && /* @__PURE__ */ S("ol", {
				class: "vifee-thread__replies",
				"aria-label": o("Replies", "vifee-visual-feedback"),
				"aria-live": p ? "polite" : void 0,
				"aria-relevant": "additions",
				children: l.map((e) => /* @__PURE__ */ S("li", { children: [
					v === e.uuid ? /* @__PURE__ */ S(F, {
						reply: e,
						onSaved: C,
						onCancel: () => y(null)
					}) : /* @__PURE__ */ S("div", {
						class: "vifee-md",
						dangerouslySetInnerHTML: { __html: g(e.content) }
					}),
					/* @__PURE__ */ S(D, { attachments: e.attachments ?? [] }),
					/* @__PURE__ */ S("div", {
						class: "vifee-chat-meta",
						children: [
							/* @__PURE__ */ S("time", {
								dateTime: e.createdAt,
								children: A(e.createdAt)
							}),
							e.editedAt && /* @__PURE__ */ S("span", {
								class: "vifee-chat-meta__edited",
								title: new Date(e.editedAt).toLocaleString(),
								children: o("edited", "vifee-visual-feedback")
							}),
							/* @__PURE__ */ S("strong", { children: e.author.displayName }),
							v !== e.uuid && /* @__PURE__ */ S(I, { items: T(e) })
						]
					})
				] }, e.uuid))
			}),
			e.permissions?.canReply && /* @__PURE__ */ S(P, {
				feedbackUuid: e.uuid,
				onCreated: b
			}),
			i && h() && /* @__PURE__ */ S(L, { feedback: e }),
			d && /* @__PURE__ */ S("p", {
				class: "vifee-form-error",
				role: "alert",
				children: d
			})
		]
	});
}
function z(e) {
	return m(e, o("Failed to load replies.", "vifee-visual-feedback"));
}
//#endregion
//#region src/features/comments/workflow-selects.tsx
function B({ label: e, value: t, disabled: n, named: r = !1, options: i, onChange: a }) {
	return /* @__PURE__ */ S("label", {
		class: "vifee-workflow-select",
		children: [/* @__PURE__ */ S("span", {
			class: r ? "vifee-workflow-select__name" : "screen-reader-text",
			children: e
		}), /* @__PURE__ */ S("select", {
			"aria-label": e,
			value: t,
			disabled: n,
			onChange: (e) => a(e.currentTarget.value),
			children: i.map((e) => /* @__PURE__ */ S("option", {
				value: e.key,
				disabled: e.disabled,
				children: e.label
			}, e.key))
		})]
	});
}
function V({ feedback: e, busy: r, onChange: i }) {
	let [a, s] = t(!1);
	n(() => {
		if (!a) return;
		let e = window.setTimeout(() => s(!1), 2e3);
		return () => window.clearTimeout(e);
	}, [a]);
	let l = c(e.status);
	return e.permissions?.canChangeStatus && l ? /* @__PURE__ */ S("span", {
		class: "vifee-status-control",
		children: [
			/* @__PURE__ */ S("span", {
				class: `vifee-status-dot is-${e.status}`,
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ S(B, {
				label: o("Status", "vifee-visual-feedback"),
				value: e.status,
				options: l,
				disabled: r,
				onChange: async (e) => {
					s(!1), await i(e) && s(!0);
				}
			}),
			/* @__PURE__ */ S("span", {
				class: "vifee-saved",
				role: "status",
				children: a ? o("Saved", "vifee-visual-feedback") : ""
			})
		]
	}) : /* @__PURE__ */ S("span", {
		class: `vifee-state is-${e.status}`,
		children: [e.status === "resolved" && /* @__PURE__ */ S(C, {
			name: "check",
			size: 12
		}), y(e.status)]
	});
}
function H({ value: e, disabled: t, onChange: n }) {
	return /* @__PURE__ */ S(B, {
		named: !0,
		label: o("Priority", "vifee-visual-feedback"),
		value: e,
		disabled: t,
		options: u(),
		onChange: n
	});
}
function U({ value: e, disabled: t, onChange: n }) {
	return /* @__PURE__ */ S(B, {
		named: !0,
		label: o("Issue type", "vifee-visual-feedback"),
		value: e,
		disabled: t,
		options: b(),
		onChange: n
	});
}
//#endregion
//#region src/features/comments/use-feedback-update.ts
async function W(e, t) {
	if (!t.getFeedback) {
		let { items: n } = await t.list({ pageKey: e.page.pageKey });
		return n.find((t) => t.uuid === e.uuid) ?? null;
	}
	try {
		return await t.getFeedback(e.uuid);
	} catch (e) {
		if (e instanceof l && e.status === 404) return null;
		throw e;
	}
}
function G(e, n, r) {
	let { gateway: i } = x(), [a, s] = t(!1), [c, u] = t(null);
	async function d(t) {
		if (a) return !1;
		s(!0), u(null);
		try {
			return n(await i.update(e.uuid, e.recordVersion, t)), !0;
		} catch (t) {
			if (u(m(t, o("Failed to save the change.", "vifee-visual-feedback"))), t instanceof l && t.kind === "conflict") {
				let t = await W(e, i).catch(() => void 0);
				t ? n(t) : t === null && r?.();
			}
			return !1;
		} finally {
			s(!1);
		}
	}
	return {
		busy: a,
		setBusy: s,
		error: c,
		setError: u,
		update: d
	};
}
//#endregion
//#region src/features/comments/use-full-feedback.ts
function K(e, r, i) {
	let { gateway: a } = x(), [o, s] = t(!1), [c, l] = t(0);
	return n(() => {
		if (!r || !e.partial || !a.getFeedback) return;
		let t = !0;
		return s(!1), a.getFeedback(e.uuid).then((e) => {
			t && i(e);
		}, () => {
			t && s(!0);
		}), () => {
			t = !1;
		};
	}, [
		e.uuid,
		e.partial,
		r,
		a,
		c
	]), [o, () => l((e) => e + 1)];
}
//#endregion
export { V as a, j as c, E as d, H as i, A as l, G as n, R as o, U as r, I as s, K as t, D as u };
