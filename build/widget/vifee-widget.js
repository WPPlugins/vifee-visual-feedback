import { d as e, f as t, i as n, n as r, o as i, r as a, t as o } from "./hooks.module-CwpmD7DF.js";
import { i as s, r as c } from "./page-notes-B8yfb1fB.js";
import { i as l, r as u, t as d } from "./i18n-Brv26ETy.js";
import { C as f, D as p, E as m, O as h, S as g, T as _, a as v, b as y, c as b, d as x, f as S, i as C, l as w, n as T, o as E, p as D, s as O, t as k, u as A, v as ee, w as j, y as M } from "./uuid-Dgo-Zb8R.js";
import { n as N, t as te } from "./session-CM7Phec2.js";
import { n as P, t as F } from "./privacy-DiyIdotG.js";
import { n as I, t as L } from "./icons-P4pw8tLs.js";
import { a as ne, n as re, o as ie, r as ae } from "./anchor-BkyAVteG.js";
import { n as oe, t as se } from "./use-anchored-position-gwwacZC7.js";
import { t as ce } from "./pointer-KwNxvTuC.js";
//#region src/core/page-identity.ts
var le = /* @__PURE__ */ new Set([
	"gclid",
	"fbclid",
	"msclkid",
	"vifee_token",
	"vifee_feedback",
	"_wpnonce"
]);
function ue(e, t) {
	let n;
	try {
		n = new URL(e, window.location.href);
	} catch {
		return null;
	}
	return n.protocol !== "http:" && n.protocol !== "https:" || t && n.origin !== window.location.origin ? null : n.href;
}
function de(e) {
	let t = new URL(e, window.location.href);
	if (t.protocol !== "http:" && t.protocol !== "https:") throw TypeError("Page URL must be HTTP or HTTPS.");
	let n = (t.pathname || "/").replace(/\/{2,}/g, "/"), r = t.search.slice(1).split("&").filter(Boolean).map((e, t) => {
		let n = e.split("=", 1)[0], r;
		try {
			r = decodeURIComponent(n);
		} catch {
			r = n;
		}
		return {
			pair: e,
			position: t,
			key: r
		};
	}).filter(({ key: e }) => {
		let t = e.toLowerCase();
		return !t.startsWith("utm_") && !le.has(t);
	}).sort((e, t) => e.key < t.key ? -1 : e.key > t.key ? 1 : e.position - t.position), i = t.port ? `:${t.port}` : "", a = r.length > 0 ? `?${r.map(({ pair: e }) => e).join("&")}` : "", o = /^#[/!]/.test(t.hash) ? t.hash : "", s = `${t.hostname.toLowerCase()}${i}${n}${a}${o}`;
	return {
		canonicalUrl: `${t.protocol}//${s}`,
		pageKey: s
	};
}
//#endregion
//#region src/core/navigation-observer.ts
var R = /* @__PURE__ */ new Set(), z = null, B = null, V = null;
function fe() {
	try {
		return de(window.location.href);
	} catch {
		return null;
	}
}
function H() {
	let e = fe();
	!e || e.pageKey === V || (V = e.pageKey, R.forEach((t) => t(e)));
}
function pe() {
	z || (V = fe()?.pageKey ?? null, z = history.pushState, B = history.replaceState, history.pushState = function(...e) {
		z?.apply(this, e), H();
	}, history.replaceState = function(...e) {
		B?.apply(this, e), H();
	}, window.addEventListener("popstate", H), window.addEventListener("hashchange", H));
}
function me() {
	!z || !B || (history.pushState = z, history.replaceState = B, z = null, B = null, V = null, window.removeEventListener("popstate", H), window.removeEventListener("hashchange", H));
}
function he(e) {
	R.add(e), pe();
	let t = !0;
	return () => {
		t && (t = !1, R.delete(e), R.size === 0 && me());
	};
}
//#endregion
//#region src/core/safe-storage.ts
function ge(e, t) {
	try {
		return e().getItem(t);
	} catch {
		return null;
	}
}
function _e(e, t, n) {
	try {
		e().setItem(t, n);
	} catch {}
}
function ve(e, t) {
	try {
		e().removeItem(t);
	} catch {}
}
var U = () => window.sessionStorage, ye = (e) => ge(U, e), be = (e, t) => _e(U, e, t), xe = (e) => ve(U, e), Se = "vifee:replay-notice";
function Ce({ draft: e, anchor: t, pending: r, error: a, retryable: s = !1, onChange: c, onSubmit: u, onCancel: f, screenshotEnabled: p, imageUploadEnabled: m, attachmentLimit: h, autoScreenshot: g = !1, replaySeconds: _ }) {
	let v = o(null), [x, S] = n(!1), w = se(t, v), [E] = n(() => _ !== void 0 && ge(() => localStorage, Se) === null);
	return i(() => {
		E && _e(() => localStorage, Se, "1");
	}, [E]), /* @__PURE__ */ I("form", {
		ref: v,
		class: w ? "vifee-comment-form is-anchored" : "vifee-comment-form",
		style: w ? {
			"--vifee-anchor-left": `${w.left}px`,
			"--vifee-anchor-top": `${w.top}px`
		} : void 0,
		"aria-label": d("New comment", "vifee-visual-feedback"),
		onSubmit: (e) => {
			e.preventDefault(), u();
		},
		onKeyDown: (e) => {
			e.key === "Escape" && !r && f();
		},
		children: [/* @__PURE__ */ I("div", {
			class: "vifee-comment-form__header",
			children: [/* @__PURE__ */ I("div", {
				class: "vifee-comment-form__title",
				children: [/* @__PURE__ */ I(L, {
					name: "message-circle",
					size: 16
				}), /* @__PURE__ */ I("span", { children: d("Add comment", "vifee-visual-feedback") })]
			}), /* @__PURE__ */ I(b, {
				label: d("Close", "vifee-visual-feedback"),
				icon: "x",
				onClick: f
			})]
		}), /* @__PURE__ */ I(T, {
			value: e.content,
			label: d("Describe the issue or what needs fixing on this element…", "vifee-visual-feedback"),
			submitLabel: d(r ? "Adding…" : "Add comment", "vifee-visual-feedback"),
			pending: r,
			busy: x,
			error: a,
			retryable: s,
			autoFocus: !0,
			onChange: (e) => c({ content: e }),
			onSubmit: u,
			children: [
				(p || m) && /* @__PURE__ */ I(C, {
					attachments: e.attachments,
					maximum: h - (p && (g || e.notes.length > 0) ? 1 : 0),
					uploadEnabled: m,
					notes: e.notes,
					onNotesChange: p ? (e, t) => c({
						notes: e,
						shotOrigin: t
					}) : void 0,
					onChange: (e) => c({ attachments: e }),
					onBusyChange: S
				}),
				_ !== void 0 && /* @__PURE__ */ I("label", {
					class: "vifee-replay-option",
					children: [/* @__PURE__ */ I("input", {
						type: "checkbox",
						checked: e.attachReplay,
						onChange: (e) => c({ attachReplay: e.currentTarget.checked })
					}), /* @__PURE__ */ I("span", { children: l(d("Attach a replay of the last %d seconds", "vifee-visual-feedback"), _) })]
				}),
				E && /* @__PURE__ */ I("p", {
					class: "vifee-replay-notice",
					children: d("This review records what happens on the page so the team can see the problem. Form fields and hidden elements stay hidden. Untick the box to send your comment without it.", "vifee-visual-feedback")
				}),
				D() && /* @__PURE__ */ I("div", {
					class: "vifee-comment-form__footer",
					children: [/* @__PURE__ */ I("label", { children: [/* @__PURE__ */ I("span", { children: d("Priority:", "vifee-visual-feedback") }), /* @__PURE__ */ I("select", {
						value: e.priority,
						onChange: (e) => c({ priority: e.currentTarget.value }),
						children: y().map((e) => /* @__PURE__ */ I("option", {
							value: e.key,
							children: e.label
						}, e.key))
					})] }), /* @__PURE__ */ I("label", { children: [/* @__PURE__ */ I("span", { children: d("Issue type:", "vifee-visual-feedback") }), /* @__PURE__ */ I("select", {
						value: e.issueType,
						onChange: (e) => c({ issueType: e.currentTarget.value }),
						children: M().map((e) => /* @__PURE__ */ I("option", {
							value: e.key,
							children: e.label
						}, e.key))
					})] })]
				})
			]
		})]
	});
}
//#endregion
//#region src/core/error-collector.ts
var we = 10, Te = 300, Ee = 300, W = [], De = !1;
function Oe(e, t) {
	let n = String(e ?? "").trim();
	return n.length > t ? `${n.slice(0, t)}…` : n;
}
var G = "[redacted]";
function ke(e) {
	return e.replace(/(https?:\/\/[^\s?#"'<>]+)[?#][^\s"'<>]*/gi, "$1").replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, G).replace(/\b(Bearer)\s+[\w.~+/-]+=*/gi, `$1 ${G}`).replace(/\b([A-Za-z_-]*(?:key|token|secret|password))=[^\s&#"',;]+/gi, `$1=${G}`).replace(/(^|[^\w+-])(?=[\w+-]*\d)(?=[\w+-]*[A-Za-z])[\w+-]{32,}={0,2}/g, `$1${G}`);
}
function Ae(e) {
	if (e = {
		...e,
		message: Oe(ke(e.message), Te),
		source: e.source === void 0 ? void 0 : Oe(ke(e.source), Ee)
	}, e.message === "") return;
	let t = W[W.length - 1];
	t && t.message === e.message && t.line === e.line || (W.push(e), W.length > we && W.shift());
}
function je(e) {
	Ae({
		message: e.message,
		source: e.filename || void 0,
		line: typeof e.lineno == "number" && e.lineno > 0 ? e.lineno : void 0
	});
}
function Me(e) {
	let t = e.reason;
	Ae({ message: `Unhandled promise rejection: ${t instanceof Error ? t.message : String(t)}` });
}
function Ne(e = window) {
	De || (De = !0, e.addEventListener("error", je), e.addEventListener("unhandledrejection", Me));
}
function Pe() {
	return W.slice();
}
//#endregion
//#region src/core/technical-metadata.ts
function Fe(e = Ie()) {
	let t = Number.isFinite(e.devicePixelRatio) && e.devicePixelRatio > 0 ? e.devicePixelRatio : 1;
	return {
		browser: Le(e.userAgent),
		os: Re(e.userAgentDataPlatform, e.platform, e.userAgent),
		viewport: `${Math.round(e.viewportWidth)}x${Math.round(e.viewportHeight)}`,
		screen: `${Math.round(e.screenWidth * t)}x${Math.round(e.screenHeight * t)}`,
		scale: `${Number((t * 100).toFixed(1))}%`,
		errors: Pe()
	};
}
function Ie() {
	let e = navigator;
	return {
		userAgent: navigator.userAgent,
		platform: navigator.platform ?? "",
		userAgentDataPlatform: e.userAgentData?.platform,
		viewportWidth: window.innerWidth,
		viewportHeight: window.innerHeight,
		screenWidth: window.screen.width,
		screenHeight: window.screen.height,
		devicePixelRatio: window.devicePixelRatio
	};
}
function Le(e) {
	for (let [t, n] of [
		[/Edg\/(\d+(?:\.\d+)?)/, "Edge"],
		[/OPR\/(\d+(?:\.\d+)?)/, "Opera"],
		[/Firefox\/(\d+(?:\.\d+)?)/, "Firefox"],
		[/Chrome\/(\d+(?:\.\d+)?)/, "Chrome"],
		[/Version\/(\d+(?:\.\d+)?).*Safari\//, "Safari"]
	]) {
		let r = e.match(t);
		if (r) return `${n} ${r[1]}`;
	}
	return d("Unknown", "vifee-visual-feedback");
}
function Re(e, t, n) {
	let r = ze(e ?? "");
	if (r) return r;
	let i = ze(t);
	return i && i !== "Linux" ? i : /Windows NT/i.test(n) ? "Windows" : /Android/i.test(n) ? "Android" : /iPhone|iPad|iPod/i.test(n) ? "iOS" : /Mac OS X/i.test(n) ? "macOS" : /Linux/i.test(n) ? "Linux" : i ?? d("Unknown", "vifee-visual-feedback");
}
function ze(e) {
	return /Windows|Win32|Win64/i.test(e) ? "Windows" : /macOS|MacIntel|MacPPC/i.test(e) ? "macOS" : /Android/i.test(e) ? "Android" : /iPhone|iPad|iPod/i.test(e) ? "iOS" : /Linux/i.test(e) ? "Linux" : null;
}
//#endregion
//#region src/features/picker/picker-overlay.tsx
function Be(e, t, n, r, i) {
	return e !== "auto" && e !== "scroll" ? !1 : t > 0 ? n + r < i : t < 0 && n > 0;
}
function Ve(e) {
	for (let t = ae(e.clientX, e.clientY); t && t !== document.body && t !== document.documentElement; t = t.parentElement) {
		let { overflowX: n, overflowY: r } = getComputedStyle(t);
		if (Be(r, e.deltaY, t.scrollTop, t.clientHeight, t.scrollHeight) || Be(n, e.deltaX, t.scrollLeft, t.clientWidth, t.scrollWidth)) return t;
	}
	return null;
}
function He({ onSelect: e, onCancel: t }) {
	let [r, i] = n(null);
	return a(() => {
		let n = (n) => {
			if (n.key === "Escape") {
				n.stopPropagation(), t();
				return;
			}
			if (n.key !== "Enter") return;
			let r = document.activeElement;
			if (!(r instanceof HTMLElement) || r === document.body || ne(r)) return;
			n.preventDefault(), n.stopPropagation();
			let i = r.getBoundingClientRect();
			e(re(i.left + i.width / 2, i.top + i.height / 2, r));
		}, r = (e) => {
			let t = e.target;
			i(t instanceof HTMLElement && t !== document.body && !ne(t) ? t.getBoundingClientRect() : null);
		};
		return window.addEventListener("keydown", n, !0), document.addEventListener("focusin", r), () => {
			window.removeEventListener("keydown", n, !0), document.removeEventListener("focusin", r);
		};
	}, [t, e]), /* @__PURE__ */ I("div", {
		class: "vifee-picker",
		role: "group",
		"aria-label": d("Select comment location", "vifee-visual-feedback"),
		onPointerMove: (e) => i(ae(e.clientX, e.clientY)?.getBoundingClientRect() ?? null),
		onWheel: (e) => {
			let t = e.ctrlKey ? null : Ve(e);
			t && (e.preventDefault(), t.scrollBy(e.deltaX, e.deltaY));
		},
		onPointerDown: (e) => {
			e.target.closest(".vifee-picker__hint") || e.preventDefault();
		},
		onClick: (t) => {
			t.target.closest(".vifee-picker__hint") || e(re(t.clientX, t.clientY));
		},
		children: [r && /* @__PURE__ */ I("div", {
			class: "vifee-picker__highlight",
			style: {
				left: r.left,
				top: r.top,
				width: r.width,
				height: r.height
			}
		}), /* @__PURE__ */ I("div", {
			class: "vifee-picker__hint",
			children: [/* @__PURE__ */ I("span", { children: ce() ? d("Tap the spot to place a pin", "vifee-visual-feedback") : d("Click the spot, or press Tab then Enter to select the focused element", "vifee-visual-feedback") }), /* @__PURE__ */ I("button", {
				type: "button",
				onClick: t,
				children: [
					d("Cancel", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ I("kbd", { children: "Esc" })
				]
			})]
		})]
	});
}
function Ue(e, t = 44) {
	let n = [];
	for (let r of e) {
		let e = n.find((e) => Math.abs(e.x - r.x) < t && Math.abs(e.y - r.y) < t);
		e ? e.uuids.push(r.uuid) : n.push({
			x: r.x,
			y: r.y,
			uuids: [r.uuid]
		});
	}
	return n;
}
//#endregion
//#region src/features/pins/pin.tsx
var We = 80, K = 10;
function Ge({ feedback: e, position: t, active: n, onOpen: i }) {
	let a = e.status === "resolved", o = [
		"vifee-pin",
		`is-priority-${e.priority}`,
		a && "is-done",
		n && "is-active",
		e.uuid.startsWith("pending:") && "is-pending"
	].filter(Boolean).join(" "), s = r(() => Ke(e), [e]);
	return /* @__PURE__ */ I("button", {
		type: "button",
		class: o,
		style: {
			left: t.x,
			top: t.y
		},
		"aria-label": s,
		onClick: i,
		children: a && /* @__PURE__ */ I("span", {
			class: "vifee-pin__done",
			"aria-hidden": "true",
			children: /* @__PURE__ */ I(L, {
				name: "check",
				size: 10
			})
		})
	});
}
function Ke(e) {
	let t = ee(e.status);
	return e.ref ? l(d("%s, %s: %s", "vifee-visual-feedback"), e.ref, t, q(e.content)) : l(d("Comment, %s: %s", "vifee-visual-feedback"), t, q(e.content));
}
function q(e) {
	let t = e.replace(/^```[^\n]*$/gm, "").replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1").replace(/\*\*([^*\n]+)\*\*/g, "$1").replace(/\*([^*\n]+)\*/g, "$1").replace(/`([^`\n]+)`/g, "$1").replace(/^(- |\d+\. )/gm, "").replace(/\s+/g, " ").trim();
	return t.length > We ? `${t.slice(0, We).trimEnd()}…` : t;
}
function qe({ items: e, position: n, open: r, active: a, onToggle: s, onOpen: c, onShowAll: u }) {
	let f = o(null), p = o(null), m = l(d("Comments here: %d", "vifee-visual-feedback"), e.length);
	i(() => {
		if (!r) return;
		let e = (e) => {
			let t = e.composedPath();
			!t.includes(f.current) && !t.includes(p.current) && s();
		};
		return window.addEventListener("pointerdown", e, !0), () => window.removeEventListener("pointerdown", e, !0);
	}, [r, s]);
	let h = (e) => {
		e.key !== "Escape" || !r || (e.stopPropagation(), s(), f.current?.focus());
	};
	return /* @__PURE__ */ I(t, { children: [/* @__PURE__ */ I("button", {
		ref: f,
		type: "button",
		class: `vifee-pin vifee-pin--cluster${a ? " is-active" : ""}`,
		style: {
			left: n.x,
			top: n.y
		},
		"aria-expanded": r,
		"aria-label": m,
		onClick: s,
		onKeyDown: h,
		children: /* @__PURE__ */ I("span", {
			class: "vifee-pin__count",
			"aria-hidden": "true",
			children: e.length > 99 ? "99+" : e.length
		})
	}), r && /* @__PURE__ */ I("ul", {
		ref: p,
		class: "vifee-pin-cluster__list",
		"aria-label": d("Choose a comment", "vifee-visual-feedback"),
		style: {
			left: Math.max(16, Math.min(n.x + 20, window.innerWidth - 296)),
			top: Math.max(16, Math.min(n.y + 20, window.innerHeight - 260))
		},
		onKeyDown: h,
		children: [e.slice(0, K).map((e) => /* @__PURE__ */ I("li", { children: /* @__PURE__ */ I("button", {
			type: "button",
			onClick: () => c(e.uuid),
			children: [
				e.ref && /* @__PURE__ */ I("strong", { children: e.ref }),
				/* @__PURE__ */ I("span", {
					class: "vifee-pin-cluster__excerpt",
					children: q(e.content)
				}),
				e.status === "resolved" && /* @__PURE__ */ I("span", {
					class: "vifee-pin-cluster__state",
					children: ee(e.status)
				})
			]
		}) }, e.uuid)), e.length > K && /* @__PURE__ */ I("li", {
			class: "vifee-pin-cluster__more-row",
			children: /* @__PURE__ */ I("button", {
				type: "button",
				class: "vifee-pin-cluster__more",
				onClick: u,
				children: l(d("+%d more — show all in the list", "vifee-visual-feedback"), e.length - K)
			})
		})]
	})] });
}
//#endregion
//#region src/features/pins/pin-layer.tsx
var Je = "vifee:draft";
function Ye({ feedback: e, openUuid: t, draft: r = null, draftPriority: a, inert: s = !1, onOpen: c, onShowAll: l }) {
	let [u, f] = n(/* @__PURE__ */ new Map()), [p, m] = n(null), h = o(null);
	i(() => (h.current = oe(f), () => {
		h.current?.destroy(), h.current = null;
	}), []), i(() => {
		let t = new Map(e.map((e) => [e.uuid, e.anchor]));
		r && t.set(Je, r), h.current?.set(t);
	}, [e, r]);
	let g = (e, t) => {
		let n = u.get(e) ?? ie(t);
		return {
			x: n.x - window.scrollX,
			y: n.y - window.scrollY,
			hidden: n.hidden
		};
	}, _ = new Map(e.map((e) => [e.uuid, e])), v = Ue(e.map((e) => ({
		uuid: e.uuid,
		...g(e.uuid, e.anchor)
	})).filter((e) => !e.hidden)), y = r ? g(Je, r) : null;
	return /* @__PURE__ */ I("div", {
		class: "vifee-pin-layer",
		inert: s,
		"aria-label": d("Comments on the page", "vifee-visual-feedback"),
		children: [v.map((e) => {
			let n = e.uuids.map((e) => _.get(e));
			if (n.length === 1) {
				let [r] = n;
				return /* @__PURE__ */ I(Ge, {
					feedback: r,
					position: e,
					active: t === r.uuid,
					onOpen: () => c(r.uuid)
				}, r.uuid);
			}
			let r = n[0].uuid;
			return /* @__PURE__ */ I(qe, {
				items: n,
				position: e,
				open: p === r,
				active: t !== null && e.uuids.includes(t),
				onToggle: () => m(p === r ? null : r),
				onOpen: (e) => {
					m(null), c(e);
				},
				onShowAll: () => {
					m(null), l();
				}
			}, r);
		}), y && /* @__PURE__ */ I("span", {
			class: `vifee-pin is-draft is-priority-${a}`,
			style: {
				left: y.x,
				top: y.y
			},
			"aria-hidden": "true"
		})]
	});
}
//#endregion
//#region src/state/feedback-store.ts
var Xe = 3, Ze = () => ({
	content: "",
	priority: A(),
	issueType: w(),
	metadata: {},
	attachments: [],
	attachReplay: !0,
	notes: [],
	shotOrigin: null
}), Qe = class {
	gateway;
	state = {
		page: null,
		feedback: [],
		allFeedback: [],
		mode: "idle",
		selectedAnchor: null,
		openFeedbackUuid: null,
		loading: !1,
		loadingOther: !1,
		pendingUuid: null,
		draft: Ze(),
		error: null,
		retryable: !1,
		replayFailed: !1,
		screenshotFailed: !1,
		sent: !1,
		loadError: null
	};
	listeners = /* @__PURE__ */ new Set();
	loadController = null;
	feedbackVersion = 0;
	createKey = null;
	replayUuid = null;
	screenshotUuid = null;
	constructor(e) {
		this.gateway = e;
	}
	snapshot = () => this.state;
	subscribe = (e) => (this.listeners.add(e), () => this.listeners.delete(e));
	async loadPage(e) {
		this.loadController?.abort();
		let t = new AbortController();
		this.loadController = t;
		let n = this.state.page !== null && this.state.page.pageKey !== e.pageKey;
		n && this.state.mode !== "idle" && !this.state.pendingUuid && this.cancelPick(), this.setState({
			page: e,
			loading: !0,
			loadError: null,
			error: null,
			openFeedbackUuid: null,
			...n ? { feedback: [] } : {}
		});
		try {
			for (let n = 0; n < Xe; n += 1) {
				let n = this.feedbackVersion, r = await this.gateway.list({ pageKey: e.pageKey }, { signal: t.signal });
				if (t.signal.aborted) return;
				if (this.feedbackVersion === n) {
					let e = this.state.feedback.filter((e) => e.uuid === this.state.pendingUuid);
					this.setState({
						feedback: [...r.items, ...e],
						loading: !1
					});
					return;
				}
			}
			this.setState({ loading: !1 });
		} catch (e) {
			if (t.signal.aborted) return;
			this.setState({
				loading: !1,
				loadError: E(e, d("Failed to load comments.", "vifee-visual-feedback"))
			});
		}
	}
	async loadOtherPages() {
		if (!this.state.loadingOther) {
			this.setState({ loadingOther: !0 });
			try {
				let e = await this.gateway.list({});
				this.setState({
					allFeedback: e.items,
					loadingOther: !1
				});
			} catch (e) {
				this.setState({
					loadingOther: !1,
					loadError: E(e, d("Failed to load other comments.", "vifee-visual-feedback"))
				});
			}
		}
	}
	beginPick() {
		this.setState({
			mode: "picking",
			selectedAnchor: null,
			openFeedbackUuid: null,
			error: null,
			replayFailed: !1,
			screenshotFailed: !1,
			sent: !1
		});
	}
	cancelPick() {
		if (this.state.pendingUuid) return;
		for (let e of [this.replayUuid, this.screenshotUuid]) e && this.gateway.deleteTemporaryAttachment(e).catch(() => void 0);
		this.replayUuid = null, this.screenshotUuid = null;
		let { attachments: e, metadata: t } = this.state.draft;
		e.forEach((e) => {
			this.gateway.deleteTemporaryAttachment(e.uuid).catch(() => void 0), URL.revokeObjectURL(e.downloadUrl);
		});
		let { pin: n, ...r } = t;
		this.setState({
			mode: "idle",
			selectedAnchor: null,
			draft: {
				...this.state.draft,
				attachments: [],
				notes: [],
				shotOrigin: null,
				metadata: r
			}
		});
	}
	clearLoadError() {
		this.setState({ loadError: null });
	}
	selectAnchor(e) {
		this.createKey = null, this.setState({
			mode: "composing",
			selectedAnchor: e,
			openFeedbackUuid: null,
			error: null
		});
	}
	async uploadReplay(e) {
		try {
			let t = await e();
			if (!t) return null;
			let n = await this.gateway.uploadTemporaryAttachment(t, "replay");
			return URL.revokeObjectURL(n.downloadUrl), n.uuid;
		} catch {
			return null;
		}
	}
	clearReplayFailed() {
		this.setState({ replayFailed: !1 });
	}
	clearScreenshotFailed() {
		this.setState({ screenshotFailed: !1 });
	}
	clearSent() {
		this.setState({ sent: !1 });
	}
	setDraft(e) {
		this.setState({
			draft: {
				...this.state.draft,
				...e
			},
			error: null
		});
	}
	async createFeedback(e, t) {
		let { page: n, selectedAnchor: r, draft: i } = this.state;
		if (!n || !r || !i.content.trim() || this.state.pendingUuid) return null;
		let a = `pending:${k()}`, o = (/* @__PURE__ */ new Date()).toISOString(), s = {
			uuid: a,
			page: n,
			anchor: r,
			content: i.content.trim(),
			status: x(),
			priority: i.priority,
			issueType: i.issueType,
			author: { identity: "pending" },
			metadata: i.metadata,
			recordVersion: 0,
			createdAt: o,
			updatedAt: o
		};
		this.feedbackVersion += 1, this.setState({
			feedback: [...this.state.feedback, s],
			pendingUuid: a,
			error: null,
			retryable: !1
		}), this.createKey ??= k();
		try {
			let o = i.attachments.map((e) => e.uuid);
			t && (this.screenshotUuid ??= await t());
			let s = t ? this.screenshotUuid : null;
			s && o.unshift(s);
			let c = !!(i.attachReplay && e);
			c && (this.replayUuid ??= await this.uploadReplay(e));
			let l = c ? this.replayUuid : null;
			l && o.push(l);
			let u = await this.gateway.create({
				page: n,
				anchor: r,
				content: i.content.trim(),
				priority: i.priority,
				issueType: i.issueType,
				attachmentUuids: o,
				metadata: i.metadata
			}, this.createKey);
			return this.createKey = null, this.replayUuid = null, this.screenshotUuid = null, this.feedbackVersion += 1, this.setState({
				feedback: this.state.feedback.map((e) => e.uuid === a ? u : e),
				pendingUuid: null,
				selectedAnchor: null,
				mode: "idle",
				draft: Ze(),
				openFeedbackUuid: u.uuid,
				replayFailed: c && !l,
				screenshotFailed: !!t && !s && i.notes.length > 0,
				sent: !0
			}), i.attachments.forEach((e) => URL.revokeObjectURL(e.downloadUrl)), u;
		} catch (e) {
			return this.feedbackVersion += 1, this.setState({
				feedback: this.state.feedback.filter((e) => e.uuid !== a),
				pendingUuid: null,
				retryable: O(e),
				error: E(e, d("Failed to add the comment.", "vifee-visual-feedback"))
			}), null;
		}
	}
	openFeedback(e) {
		this.setState({ openFeedbackUuid: e });
	}
	closeFeedback() {
		this.setState({ openFeedbackUuid: null });
	}
	replaceFeedback(e) {
		if (e.status === "archived") {
			this.removeFeedback(e.uuid);
			return;
		}
		let t = this.state.feedback.find((t) => t.uuid === e.uuid);
		t && t.recordVersion !== e.recordVersion && (this.feedbackVersion += 1), this.setState({
			feedback: this.state.feedback.map((t) => t.uuid === e.uuid ? e : t),
			allFeedback: this.state.allFeedback.map((t) => t.uuid === e.uuid ? e : t)
		});
	}
	removeFeedback(e) {
		this.feedbackVersion += 1, this.setState({
			feedback: this.state.feedback.filter((t) => t.uuid !== e),
			allFeedback: this.state.allFeedback.filter((t) => t.uuid !== e),
			openFeedbackUuid: this.state.openFeedbackUuid === e ? null : this.state.openFeedbackUuid
		});
	}
	destroy() {
		this.loadController?.abort(), this.listeners.clear();
	}
	setState(e) {
		this.state = {
			...this.state,
			...e
		}, this.listeners.forEach((e) => e());
	}
}, $e = 80, et = 160;
function tt(e) {
	let t = ie(e);
	if (t.hidden) return;
	let { element: n } = t;
	if (n && n.getBoundingClientRect().height <= window.innerHeight) {
		n.scrollIntoView({
			block: "center",
			behavior: "smooth"
		});
		return;
	}
	let r = t.y - window.scrollY;
	(r < $e || r > window.innerHeight - et) && window.scrollTo({
		top: Math.max(0, t.y - window.innerHeight / 3),
		behavior: "smooth"
	});
}
//#endregion
//#region src/features/sidebar/account-footer.ts
function nt(e, t, n) {
	let r = e.links;
	if (!r) return;
	let i = !!e.account, a = new URL(r.login);
	return a.searchParams.set("return", n.href), {
		member: i,
		dashboardUrl: r.dashboard,
		loginUrl: i ? null : a.toString(),
		canRegister: !i && !!e.capabilities.reviewer_registration && typeof t.requestAccountUrl == "function",
		onLogout() {
			(t.endSession?.() ?? Promise.resolve()).catch(() => void 0).finally(() => n.reload());
		},
		onRegister() {
			t.requestAccountUrl?.(n.href).then((e) => n.assign(e)).catch((e) => console.warn("[vifee] Could not start account creation.", e));
		}
	};
}
//#endregion
//#region src/ui/launcher.tsx
function J({ label: e, caption: t, count: n = 0, onClick: r, icon: i, iconSize: a = 20, class: o = "", hidden: s = !1, recording: c = !1, buttonRef: l }) {
	return /* @__PURE__ */ I("button", {
		ref: l,
		hidden: s,
		class: `vifee-launcher ${o}${c ? " is-recording" : ""}`.trim(),
		type: "button",
		"aria-label": e,
		title: t ? void 0 : e,
		onClick: r,
		children: [
			i && /* @__PURE__ */ I(L, {
				name: i,
				size: a,
				class: "vifee-launcher__icon"
			}),
			n > 0 && /* @__PURE__ */ I("span", {
				class: "vifee-launcher__count",
				children: n > 99 ? "99+" : n
			}),
			t && /* @__PURE__ */ I("span", {
				class: "vifee-launcher__caption",
				"aria-hidden": "true",
				children: t
			})
		]
	});
}
//#endregion
//#region src/ui/notice.tsx
function Y({ class: e = "", role: t = "status", onClose: n, children: r }) {
	return /* @__PURE__ */ I("div", {
		class: `vifee-scope-notice ${e}`.trim(),
		role: t,
		children: [/* @__PURE__ */ I("p", { children: r }), /* @__PURE__ */ I(b, {
			label: d("Close", "vifee-visual-feedback"),
			icon: "x",
			onClick: n
		})]
	});
}
//#endregion
//#region src/app.tsx
var rt = "vifee:pins-hidden", it = "vifee:pending-feedback", at = s(() => import("./comment-popover-CqWpCDgK.js").then((e) => ({ default: e.CommentPopover }))), ot = s(() => import("./sidebar-B_34o6BT.js").then((e) => ({ default: e.Sidebar })));
function st({ bootstrap: e, gateway: t, host: a }) {
	let o = r(() => ({
		bootstrap: e,
		gateway: t,
		host: a
	}), [
		e,
		t,
		a
	]), s = r(() => new Qe(t), [t]), [u, f] = n(s.snapshot()), [p, m] = n(!1), [h, g] = n(!1), [_, v] = n(null), [y, x] = n(() => ye(rt) !== "1"), [S, C] = n(!1), w = ct(e, a), T = e.rights?.pageKey ?? null, E = T !== null && u.page !== null && u.page.pageKey !== T, O = e.rights?.comment !== !1, k = () => {
		m(!1), O && (E ? C(!0) : s.beginPick());
	};
	i(() => s.subscribe(() => f(s.snapshot())), [s]), i(() => {
		s.loadPage(de(window.location.href));
		let e = he((e) => void s.loadPage(e));
		return () => {
			e(), s.destroy();
		};
	}, [s]), i(() => {
		p && s.loadOtherPages();
	}, [s, p]);
	let A = (e) => {
		let t = u.feedback.find((t) => t.uuid === e)?.anchor;
		t && tt(t), s.openFeedback(e);
	};
	i(() => {
		let e = (e) => u.feedback.some((t) => t.uuid === e), t = ye(it);
		e(t) && (xe(it), A(t));
		let n = new URLSearchParams(window.location.search).get("vifee_feedback");
		e(n) && (ut(), A(n));
	}, [u.feedback, s]), lt(s, k);
	let ee = () => {
		x((e) => {
			let t = !e;
			return be(rt, t ? "0" : "1"), t || s.closeFeedback(), t;
		});
	}, j = e.capabilities.viewport_screenshot && (e.privacy?.autoScreenshot === !0 || u.draft.notes.length > 0) ? async () => {
		let { uploadPageScreenshot: e } = await import("./page-screenshot-XXszpvY1.js"), { notes: n, shotOrigin: r, priority: i } = u.draft;
		return e({
			notes: n,
			origin: r,
			anchor: u.selectedAnchor,
			priority: i
		}, a, t);
	} : void 0, M = u.feedback.find((e) => e.uuid === u.openFeedbackUuid) ?? null, N = u.mode !== "idle" || M !== null, P = u.mode === "picking", F = () => {
		g(!0), m(!0);
	};
	return /* @__PURE__ */ I(te.Provider, {
		value: o,
		children: [
			y && u.feedback.length > 0 && !P && /* @__PURE__ */ I("button", {
				type: "button",
				class: "vifee-skip-pins",
				onClick: (e) => {
					let t = e.currentTarget.getRootNode();
					[
						".vifee-launcher--sidebar:not([hidden])",
						".vifee-popover",
						".vifee-comment-form .vifee-composer"
					].map((e) => t.querySelector(e)).find(Boolean)?.focus();
				},
				children: l(d("Skip comment pins (%d)", "vifee-visual-feedback"), u.feedback.length)
			}),
			/* @__PURE__ */ I(Ye, {
				feedback: y ? u.feedback : [],
				openUuid: u.openFeedbackUuid,
				draft: u.mode === "composing" ? u.selectedAnchor : null,
				draftPriority: u.draft.priority,
				inert: P,
				onOpen: (e) => s.openFeedback(e),
				onShowAll: F
			}),
			u.mode === "picking" && /* @__PURE__ */ I(He, {
				onSelect: (e) => {
					s.setDraft({
						metadata: Fe(),
						shotOrigin: {
							x: window.scrollX,
							y: window.scrollY
						}
					}), s.selectAnchor(e);
				},
				onCancel: () => s.cancelPick()
			}),
			u.mode === "composing" && /* @__PURE__ */ I(Ce, {
				draft: u.draft,
				anchor: u.selectedAnchor ?? void 0,
				pending: !!u.pendingUuid,
				error: u.error,
				retryable: u.retryable,
				onChange: (e) => s.setDraft(e),
				onSubmit: () => void s.createFeedback(w ? () => w.snapshot() : void 0, j),
				onCancel: () => s.cancelPick(),
				screenshotEnabled: !!e.capabilities.viewport_screenshot,
				imageUploadEnabled: !!e.capabilities.image_upload,
				attachmentLimit: e.limits.attachmentsPerMessage,
				autoScreenshot: e.privacy?.autoScreenshot === !0,
				replaySeconds: w?.seconds
			}),
			M && /* @__PURE__ */ I(c, {
				fallback: null,
				children: /* @__PURE__ */ I(at, {
					feedback: M,
					onUpdated: (e) => s.replaceFeedback(e),
					onGone: () => s.removeFeedback(M.uuid),
					onClose: () => s.closeFeedback(),
					onOpenDetails: () => {
						v(M.uuid), F(), s.closeFeedback();
					}
				}, M.uuid)
			}),
			h && /* @__PURE__ */ I(c, {
				fallback: /* @__PURE__ */ I("div", {
					class: "vifee-sidebar-loading",
					children: d("Loading comments…", "vifee-visual-feedback")
				}),
				children: /* @__PURE__ */ I(ot, {
					open: p,
					currentPageKey: u.page?.pageKey ?? "",
					currentFeedback: u.feedback,
					allFeedback: u.allFeedback.length > 0 ? u.allFeedback : u.feedback,
					loadingOther: u.loadingOther,
					loading: u.loading,
					loadFailed: u.loadError !== null,
					actorName: e.actor.displayName,
					account: nt(e, t, window.location),
					initialExpandedUuid: _,
					onAdd: k,
					canComment: O,
					onLocate: (e) => {
						v(null), A(e), m(!1);
					},
					onNavigate: (t, n) => {
						let r = ue(t, !e.links);
						r && (be(it, n), window.location.assign(r));
					},
					onClose: () => {
						m(!1), v(null);
					},
					onUpdated: (e) => s.replaceFeedback(e),
					onRemoved: (e) => s.removeFeedback(e)
				})
			}),
			/* @__PURE__ */ I("div", {
				class: "vifee-dock",
				children: [
					/* @__PURE__ */ I(b, {
						hidden: N,
						class: "vifee-pin-toggle",
						label: d(y ? "Hide comment pins" : "Show comment pins", "vifee-visual-feedback"),
						icon: y ? "eye-off" : "eye",
						"aria-pressed": !y,
						onClick: ee
					}),
					/* @__PURE__ */ I(J, {
						hidden: N,
						class: "vifee-launcher--sidebar",
						label: l(d("Open feedback list (%d) — %s", "vifee-visual-feedback"), u.feedback.length, e.actor.displayName),
						caption: l(d("Comments on this page: %d", "vifee-visual-feedback"), u.feedback.length),
						icon: "message-circle",
						count: u.feedback.length,
						onClick: () => {
							p ? m(!1) : F();
						}
					}),
					/* @__PURE__ */ I(J, {
						hidden: N || !O,
						class: "vifee-launcher--add",
						label: w ? l(d("Add a new pin (Alt+Shift+V). The last %d seconds of the page are being recorded for your feedback.", "vifee-visual-feedback"), w.seconds) : d("Add a new pin (Alt+Shift+V)", "vifee-visual-feedback"),
						recording: w !== null,
						icon: "plus",
						iconSize: 28,
						onClick: k
					})
				]
			}),
			u.loadError && /* @__PURE__ */ I(Y, {
				role: "alert",
				onClose: () => s.clearLoadError(),
				children: u.loadError
			}),
			u.replayFailed && /* @__PURE__ */ I(Y, {
				class: "vifee-replay-failed",
				onClose: () => s.clearReplayFailed(),
				children: d("Your comment was sent without the replay.", "vifee-visual-feedback")
			}),
			u.screenshotFailed && /* @__PURE__ */ I(Y, {
				onClose: () => s.clearScreenshotFailed(),
				children: d("Sent without the screenshot.", "vifee-visual-feedback")
			}),
			u.sent && !u.replayFailed && !u.screenshotFailed && !D() && /* @__PURE__ */ I(Y, {
				class: "vifee-sent-notice",
				onClose: () => s.clearSent(),
				children: d("Sent — the team has your comment.", "vifee-visual-feedback")
			}),
			S && E && /* @__PURE__ */ I(Y, {
				onClose: () => C(!1),
				children: [
					d("Your review link covers a single page. Comments can be added only there.", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ I("a", {
						href: `${window.location.protocol}//${T}`,
						children: d("Go to that page", "vifee-visual-feedback")
					})
				]
			})
		]
	});
}
function ct(e, t) {
	let [r] = n(() => {
		let n = _("sessionRecorder");
		try {
			return n ? n({
				bootstrap: e,
				privacy: P(),
				widgetRoot: t
			}) : null;
		} catch {
			return null;
		}
	});
	return i(() => () => r?.stop(), [r]), r;
}
function lt(e, t) {
	let n = o(t);
	n.current = t, i(() => {
		let t = (t) => {
			if (!t.altKey || !t.shiftKey || t.ctrlKey || t.metaKey || t.key.toLowerCase() !== "v") return;
			let r = t.target;
			r && (r.isContentEditable || [
				"INPUT",
				"TEXTAREA",
				"SELECT"
			].includes(r.tagName)) || e.snapshot().mode === "idle" && (t.preventDefault(), n.current());
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}, [e]);
}
function ut() {
	let e = new URL(window.location.href);
	e.searchParams.delete("vifee_feedback"), e.searchParams.delete("_wpnonce"), window.history.replaceState(window.history.state, "", e.toString());
}
//#endregion
//#region src/core/bootstrap.ts
async function dt(e) {
	try {
		return await e.bootstrap();
	} catch (e) {
		if (e instanceof Error && e.name === "GatewayError" && "kind" in e && e.kind === "auth") return null;
		throw e;
	}
}
//#endregion
//#region src/styles/index.scss?inline
var ft = ":host{--vifee-brand:#1b1c20;--vifee-brand-hover:#2a2c31;--vifee-brand-active:#3f4248;--vifee-brand-ink:#1b1c20;--vifee-on-brand:#fff;--vifee-ink-900:#1b1c20;--vifee-ink-800:#2a2c31;--vifee-ink-700:#3f4248;--vifee-ink-600:#696d75;--vifee-ink-400:#9a9ea6;--vifee-surface-0:#fff;--vifee-surface-50:#fafafb;--vifee-surface-100:#f5f6f7;--vifee-surface-200:#eef0f2;--vifee-line-subtle:#eef0f2;--vifee-line-medium:#e4e6ea;--vifee-line-strong:#cdd0d6;--vifee-line-field:#80848c;--vifee-color-ink:var(--vifee-ink-800);--vifee-color-surface:var(--vifee-surface-0);--vifee-color-focus:#1b1c20;--vifee-danger:#a42d24;--vifee-danger-soft:#fbeeed;--vifee-danger-line:#f1cfcc;--vifee-success:#286345;--vifee-status-open-bg:#ecf3fc;--vifee-status-open-text:#1f5fa8;--vifee-status-open-dot:#3b82f6;--vifee-status-progress-bg:#fdf4e3;--vifee-status-progress-text:#8a5a00;--vifee-status-progress-dot:#ff9d00;--vifee-status-verification-bg:#f3effc;--vifee-status-verification-text:#5b3ea6;--vifee-status-verification-dot:#8b5cf6;--vifee-status-resolved-bg:#edf5ef;--vifee-status-resolved-text:#286345;--vifee-status-resolved-dot:#00a63e;--vifee-status-archived-dot:#9a9ea6;--vifee-priority-urgent-bg:#fbeeed;--vifee-priority-urgent-text:#a42d24;--vifee-priority-urgent-dot:#ef4444;--vifee-priority-high-bg:#fdf4e3;--vifee-priority-high-text:#8a5a00;--vifee-priority-high-dot:#f97316;--vifee-priority-normal-bg:#ecf3fc;--vifee-priority-normal-text:#1f5fa8;--vifee-priority-normal-dot:#0ea5e9;--vifee-priority-low-bg:#f0f1f3;--vifee-priority-low-text:#3f4248;--vifee-priority-low-dot:#a3a3a3;--vifee-shadow-sm:0 1px 2px #1b1c200f;--vifee-shadow-floating:0 4px 12px -2px #1b1c201f, 0 1px 3px #1b1c200f;--vifee-shadow-popover:0 12px 32px -8px #1b1c2033, 0 2px 8px -2px #1b1c201a;--vifee-shadow-launcher:0 2px 8px #1b1c2033, 0 0 0 1px #1b1c200f;--vifee-radius-xs:4px;--vifee-radius-sm:6px;--vifee-radius-md:8px;--vifee-radius-lg:12px;--vifee-radius-round:9999px;all:initial;display:contents}:host>div{all:initial;color:var(--vifee-color-ink);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-tap-highlight-color:transparent;font-family:Vifee Sans,Arial,Helvetica,Liberation Sans,Arimo,sans-serif;font-size:12px;line-height:16px;display:block}*,:before,:after{box-sizing:border-box}:is(button,a,select,input,summary,[tabindex]):focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.screen-reader-text{clip:rect(0, 0, 0, 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;position:absolute!important}@media (prefers-reduced-motion:reduce){*,:before,:after{transition:none!important;animation:none!important}}.vifee-capture-button,.vifee-composer-toolbar__button,.vifee-popover__replies,.vifee-feedback-card__toggle,.vifee-sidebar__scope button,.vifee-sidebar__filter-toggle,.vifee-sidebar__clear-filters,.vifee-sidebar__add,.vifee-action-menu__panel button,.vifee-icon-button,.vifee-button{border-radius:var(--vifee-radius-md);min-height:36px;color:var(--vifee-ink-700);font:inherit;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none;background:0 0;border:1px solid #0000;justify-content:center;align-items:center;gap:8px;padding:0 12px;font-size:12px;line-height:16px;transition:background .12s,color .12s,border-color .12s,transform .12s;display:inline-flex}.vifee-capture-button:active:not(:disabled),.vifee-composer-toolbar__button:active:not(:disabled),.vifee-popover__replies:active:not(:disabled),.vifee-feedback-card__toggle:active:not(:disabled),.vifee-sidebar__scope button:active:not(:disabled),.vifee-sidebar__filter-toggle:active:not(:disabled),.vifee-sidebar__clear-filters:active:not(:disabled),.vifee-sidebar__add:active:not(:disabled),.vifee-action-menu__panel button:active:not(:disabled),.vifee-icon-button:active:not(:disabled),.vifee-button:active:not(:disabled){transform:scale(.97)}.vifee-capture-button:disabled,.vifee-composer-toolbar__button:disabled,.vifee-popover__replies:disabled,.vifee-feedback-card__toggle:disabled,.vifee-sidebar__scope button:disabled,.vifee-sidebar__filter-toggle:disabled,.vifee-sidebar__clear-filters:disabled,.vifee-sidebar__add:disabled,.vifee-action-menu__panel button:disabled,.vifee-icon-button:disabled,.vifee-button:disabled{cursor:not-allowed;opacity:.5}.vifee-capture-button,.vifee-popover__replies,.vifee-feedback-card__toggle,.vifee-sidebar__scope button,.vifee-sidebar__filter-toggle,.vifee-sidebar__clear-filters,.vifee-action-menu__panel button{min-height:32px;padding:0 12px}.vifee-capture-button,.vifee-sidebar__filter-toggle,.vifee-button{border-color:var(--vifee-line-strong);background:var(--vifee-surface-0);color:var(--vifee-ink-800)}.vifee-capture-button:hover:not(:disabled),.vifee-sidebar__filter-toggle:hover:not(:disabled),.vifee-button:hover:not(:disabled){border-color:var(--vifee-ink-400);background:var(--vifee-surface-50)}.vifee-composer-toolbar__button:hover:not(:disabled),.vifee-popover__replies:hover:not(:disabled),.vifee-feedback-card__toggle:hover:not(:disabled),.vifee-sidebar__clear-filters:hover:not(:disabled),.vifee-action-menu__panel button:hover:not(:disabled),.vifee-icon-button:hover:not(:disabled){background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-sidebar__add,.vifee-button--primary{background:var(--vifee-ink-900);color:#fff;font-weight:600}.vifee-sidebar__add:hover:not(:disabled),.vifee-button--primary:hover:not(:disabled){background:var(--vifee-ink-800)}.vifee-activation input,.vifee-composer,.vifee-comment-form select,.vifee-workflow-select select,.vifee-sidebar__filters select{border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);min-height:36px;color:var(--vifee-ink-800);font:inherit;font-size:12px;line-height:16px}.vifee-activation input:focus,.vifee-composer:focus,.vifee-comment-form select:focus,.vifee-workflow-select select:focus,.vifee-sidebar__filters select:focus{border-color:var(--vifee-ink-900);outline-offset:0;outline:2px solid #0000;box-shadow:0 0 0 3px #1b1c201f}.vifee-activation input:disabled,.vifee-composer:disabled,.vifee-comment-form select:disabled,.vifee-workflow-select select:disabled,.vifee-sidebar__filters select:disabled{cursor:default;opacity:.6}.vifee-comment-form select,.vifee-workflow-select select,.vifee-sidebar__filters select{cursor:pointer;min-height:32px;padding:0 24px 0 8px;font-size:12px}.vifee-priority-badge,.vifee-sidebar__filter-count,.vifee-issue-type-badge,.vifee-state{border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-100);height:20px;color:var(--vifee-ink-700);white-space:nowrap;align-items:center;padding:0 8px;font-size:11px;line-height:16px;display:inline-flex}.vifee-issue-type-badge,.vifee-state{border-radius:var(--vifee-radius-round);padding:0 8px}.vifee-button--primary{border-color:#0000}.vifee-icon-button{width:32px;min-height:32px;color:var(--vifee-ink-600);padding:0}.vifee-avatar{background:var(--vifee-surface-100);width:28px;height:28px;color:var(--vifee-ink-700);border-radius:50%;flex:none;place-items:center;font-size:11px;font-weight:600;display:grid}.vifee-avatar--sm{width:24px;height:24px}.vifee-action-menu{position:relative}.vifee-action-menu__panel{z-index:20;border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);min-width:160px;box-shadow:var(--vifee-shadow-floating);padding:4px;display:grid;position:absolute;top:calc(100% + 4px);right:0}.vifee-action-menu__panel button{border-radius:var(--vifee-radius-sm);color:var(--vifee-ink-800);justify-content:flex-start}.vifee-action-menu__panel button.is-danger{color:var(--vifee-danger)}.vifee-action-menu__panel button.is-danger:hover{background:var(--vifee-danger-soft);color:var(--vifee-danger)}.vifee-scope-notice{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-0);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-800);z-index:2147483599;align-items:flex-start;gap:4px;width:max-content;max-width:min(320px,100vw - 108px);padding:8px 8px 8px 16px;font-size:12px;line-height:16px;display:flex;position:fixed;bottom:24px;right:84px}.vifee-scope-notice p{margin:8px 0}.vifee-scope-notice a{color:var(--vifee-ink-900);text-underline-offset:2px}@media (width<=640px){.vifee-scope-notice{right:72px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 88px)}}.vifee-form-hint{justify-content:flex-end;align-items:center;gap:8px;margin:8px 0 0;display:flex}.vifee-form-error{border:1px solid var(--vifee-danger-line);border-radius:var(--vifee-radius-md);background:var(--vifee-danger-soft);color:var(--vifee-danger);margin:8px 0 0;padding:8px 12px;font-size:12px;line-height:16px}.vifee-form-error p{margin:0}.vifee-form-error .vifee-button{margin-top:8px}.vifee-md{color:var(--vifee-ink-800);overflow-wrap:anywhere;font-size:12px;line-height:16px}.vifee-md p{margin:0 0 8px}.vifee-md p:last-child{margin-bottom:0}.vifee-md ul,.vifee-md ol{margin:4px 0;padding-left:20px}.vifee-md li{margin:4px 0}.vifee-md code{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);padding:0 4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-md pre{border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-50);margin:8px 0;padding:8px 12px;overflow-x:auto}.vifee-md pre code{background:0 0;padding:0}.vifee-md a{color:var(--vifee-ink-900);text-underline-offset:2px;text-decoration:underline}.vifee-sidebar{z-index:2147483600;border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-0);width:min(420px,100vw - 16px);height:calc(100dvh - 16px);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-800);flex-direction:column;animation:.2s cubic-bezier(.16,1,.3,1) vifee-slide-left;display:flex;position:fixed;top:8px;right:8px;overflow:hidden}.vifee-sidebar[hidden]{display:none}@keyframes vifee-slide-left{0%{transform:translate(calc(100% + 8px))}to{transform:translate(0)}}.vifee-sidebar__header{justify-content:space-between;align-items:center;min-height:56px;padding:12px 12px 12px 20px;display:flex}.vifee-sidebar__brand{color:var(--vifee-ink-900);align-items:center;gap:8px;font-size:16px;font-weight:600;display:flex}.vifee-sidebar__filter-count{font-weight:400}.vifee-sidebar__toolbar{border-bottom:1px solid var(--vifee-line-medium);flex-wrap:wrap;align-items:center;gap:8px;padding:0 16px 12px;display:flex}.vifee-sidebar__scope{border-radius:var(--vifee-radius-md);background:var(--vifee-surface-100);flex:auto;grid-template-columns:1fr 1fr;gap:4px;padding:4px;display:grid;position:relative}.vifee-sidebar__scope:before{content:\"\";border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-0);width:calc(50% - 6px);box-shadow:var(--vifee-shadow-sm);transition:transform .2s cubic-bezier(.16,1,.3,1);position:absolute;top:4px;bottom:4px;left:4px}.vifee-sidebar__scope:has(:last-child[aria-pressed=true]):before{transform:translate(calc(100% + 4px))}.vifee-sidebar__scope button{border-radius:var(--vifee-radius-sm);color:var(--vifee-ink-600);position:relative}.vifee-sidebar__scope button:hover{color:var(--vifee-ink-900)}.vifee-sidebar__scope button[aria-pressed=true]{color:var(--vifee-ink-900);font-weight:600}.vifee-sidebar__filter-bar{gap:4px;display:flex}.vifee-sidebar__filter-toggle[aria-expanded=true]{background:var(--vifee-surface-100)}.vifee-sidebar__filters{border-bottom:1px solid var(--vifee-line-medium);grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 8px;padding:12px 16px;display:grid}.vifee-sidebar__filters label{color:var(--vifee-ink-700);gap:4px;font-size:11px;display:grid}.vifee-sidebar__filters select{border:1px solid var(--vifee-line-field);width:100%}.vifee-sidebar__list{flex-direction:column;gap:8px;display:flex}.vifee-sidebar__list[hidden]{display:none}.vifee-sidebar__content{background:var(--vifee-surface-50);flex-direction:column;flex:auto;gap:8px;min-height:0;padding:12px;display:flex;overflow-y:auto}.vifee-sidebar__page-group{flex-direction:column;gap:8px;display:flex}.vifee-sidebar__page-group h3{color:var(--vifee-ink-600);text-overflow:ellipsis;white-space:nowrap;margin:8px 4px 0;font-size:11px;font-weight:400;overflow:hidden}.vifee-sidebar__empty{color:var(--vifee-ink-600);text-align:center;padding:32px 16px;font-size:12px}.vifee-sidebar__empty p{margin:0}.vifee-sidebar__footer{border-top:1px solid var(--vifee-line-medium);justify-content:space-between;align-items:center;gap:8px;padding:12px 16px;display:flex}.vifee-sidebar__footer--account{flex-wrap:wrap}.vifee-sidebar__user{align-items:center;gap:8px;min-width:0;display:flex}.vifee-sidebar__user-name{color:var(--vifee-ink-800);text-overflow:ellipsis;white-space:nowrap;font-size:12px;overflow:hidden}.vifee-sidebar__account{flex-wrap:wrap;flex-basis:100%;gap:4px 12px;font-size:11px;display:flex}.vifee-sidebar__account a,.vifee-sidebar__account button{min-height:24px;color:var(--vifee-ink-700);font:inherit;text-underline-offset:2px;cursor:pointer;background:0 0;border:0;align-items:center;padding:0;text-decoration:underline;display:inline-flex}.vifee-sidebar__add-symbol{font-size:14px;font-weight:400;line-height:1}@media (width<=640px){.vifee-sidebar{width:100vw;height:min(88dvh,740px);padding-bottom:env(safe-area-inset-bottom,0px);border-radius:var(--vifee-radius-lg) var(--vifee-radius-lg) 0 0;border-width:1px 0 0;top:auto;bottom:0;right:0}}.vifee-feedback-card{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-0);transition:border-color .14s,box-shadow .14s;position:relative}.vifee-feedback-card:hover{border-color:var(--vifee-line-strong)}.vifee-feedback-card.is-expanded{border-color:var(--vifee-line-strong);box-shadow:var(--vifee-shadow-floating)}.vifee-feedback-card__summary{cursor:pointer;grid-template-columns:minmax(0,1fr);gap:8px;padding:12px 12px 12px 16px;display:grid}.vifee-feedback-card__heading{align-items:center;gap:8px;min-height:28px;display:flex}.vifee-feedback-card__identity{white-space:nowrap;align-items:baseline;gap:8px;min-width:0;display:flex}.vifee-feedback-card__identity strong{color:var(--vifee-ink-800);font-variant-numeric:tabular-nums;font-size:11px;font-weight:600;overflow:hidden}.vifee-feedback-card__identity small,.vifee-feedback-card__url{color:var(--vifee-ink-600);font-size:11px}.vifee-feedback-card__actions{align-items:center;margin-left:auto;display:flex}.vifee-feedback-card__actions .vifee-icon-button{width:28px;min-height:28px}.vifee-feedback-card__content{padding:4px 0}.vifee-feedback-card__content .vifee-md{color:var(--vifee-ink-900);font-size:14px;line-height:20px}.vifee-feedback-card__author,.vifee-feedback-card__url{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.vifee-feedback-card__footer{flex-wrap:wrap;align-items:center;gap:8px;margin-top:4px;display:flex}.vifee-feedback-card__tags{align-items:center;gap:4px;margin-left:auto;display:flex}.vifee-feedback-card__toggle{color:var(--vifee-ink-600);padding:0 8px;font-size:11px}.vifee-feedback-card__toggle[aria-expanded=true]{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}.vifee-feedback-card__details{border-top:1px solid var(--vifee-line-medium);border-radius:0 0 var(--vifee-radius-lg) var(--vifee-radius-lg);background:var(--vifee-surface-0);padding:4px 16px 16px}.vifee-feedback-card.is-editing{border-color:var(--vifee-ink-900);box-shadow:var(--vifee-shadow-popover)}.vifee-feedback-card.is-editing .vifee-feedback-card__summary{cursor:default}.vifee-feedback-card.is-editing .vifee-feedback-card__actions,.vifee-feedback-card.is-editing .vifee-feedback-card__footer,.vifee-feedback-card.is-editing .vifee-feedback-card__details{display:none}.vifee-feedback-card__edit .vifee-composer-toolbar{margin-top:0}.vifee-feedback-card__edit-workflow{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;display:grid}.vifee-workflow-select{gap:4px;display:grid}.vifee-workflow-select__name{color:var(--vifee-ink-700);font-size:11px}.vifee-workflow-select select{border:1px solid var(--vifee-line-field);width:100%}.vifee-priority-badge.is-urgent{background:var(--vifee-priority-urgent-bg);color:var(--vifee-priority-urgent-text)}.vifee-priority-badge.is-high{background:var(--vifee-priority-high-bg);color:var(--vifee-priority-high-text)}.vifee-priority-badge.is-low{background:var(--vifee-priority-low-bg);color:var(--vifee-priority-low-text)}.vifee-issue-type-badge{background:color-mix(in srgb, var(--vifee-issue-type-color,var(--vifee-ink-600)) 10%, #fff);color:var(--vifee-issue-type-ink,var(--vifee-ink-700))}.vifee-state{background:var(--vifee-status-open-bg);color:var(--vifee-status-open-text);gap:4px}.vifee-state.is-in_progress{background:var(--vifee-status-progress-bg);color:var(--vifee-status-progress-text)}.vifee-state.is-verification{background:var(--vifee-status-verification-bg);color:var(--vifee-status-verification-text)}.vifee-state.is-resolved{background:var(--vifee-status-resolved-bg);color:var(--vifee-status-resolved-text)}.vifee-status-control{align-items:center;gap:8px;display:inline-flex}.vifee-status-dot{background:var(--vifee-ink-600);border-radius:50%;flex:none;width:8px;height:8px}.vifee-status-dot.is-open{background:var(--vifee-status-open-dot)}.vifee-status-dot.is-in_progress{background:var(--vifee-status-progress-dot)}.vifee-status-dot.is-verification{background:var(--vifee-status-verification-dot)}.vifee-status-dot.is-resolved{background:var(--vifee-status-resolved-dot)}.vifee-status-dot.is-archived{background:var(--vifee-status-archived-dot)}.vifee-saved{color:var(--vifee-success);font-size:11px}.vifee-reply-composer{display:grid}.vifee-reply-composer .vifee-composer{border-radius:var(--vifee-radius-md) var(--vifee-radius-md) 0 0;min-height:60px;margin:0}.vifee-reply-composer .vifee-composer-toolbar{border-top:0;border-bottom:1px solid var(--vifee-line-field);border-radius:0 0 var(--vifee-radius-md) var(--vifee-radius-md);order:1;margin:0}.vifee-reply-composer .vifee-screenshot-control,.vifee-reply-composer .vifee-form-hint,.vifee-reply-composer .vifee-form-error{order:2}.vifee-reply-composer:not(.is-open):not(:focus-within) .vifee-composer{border-radius:var(--vifee-radius-md);min-height:36px}.vifee-reply-composer:not(.is-open):not(:focus-within) :is(.vifee-composer-toolbar,.vifee-screenshot-control,.vifee-form-hint){display:none}.vifee-thread{gap:12px;max-height:none;margin:12px 0 0;padding:0;display:grid;overflow:visible}.vifee-thread__replies{gap:8px;margin:0;padding:0;list-style:none;display:grid}.vifee-thread__replies>li{border-radius:var(--vifee-radius-md);background:var(--vifee-surface-100);gap:8px;padding:8px 8px 4px 12px;display:grid}.vifee-chat-meta{min-height:24px;color:var(--vifee-ink-600);align-items:center;gap:8px;font-size:11px;display:flex}.vifee-chat-meta strong{text-overflow:ellipsis;white-space:nowrap;margin-inline-start:auto;font-weight:400;overflow:hidden}.vifee-chat-meta .vifee-icon-button{width:24px;min-height:24px}.vifee-technical-info summary{color:var(--vifee-ink-600);cursor:pointer;-webkit-user-select:none;user-select:none;font-size:11px}.vifee-technical-info summary:hover{color:var(--vifee-ink-900)}.vifee-technical-info dl{border-radius:var(--vifee-radius-md);background:var(--vifee-surface-50);gap:4px;margin:8px 0 0;padding:8px 12px;font-size:11px;display:grid}.vifee-technical-info dl div{grid-template-columns:72px minmax(0,1fr);gap:8px;display:grid}.vifee-technical-info dt{color:var(--vifee-ink-600)}.vifee-technical-info dd{min-width:0;color:var(--vifee-ink-800);overflow-wrap:anywhere;margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-technical-info__errors{margin-top:8px;font-size:11px}.vifee-technical-info__errors h4{color:var(--vifee-ink-700);margin:0 0 4px;font-size:11px;font-weight:600}.vifee-technical-info__errors ul{gap:4px;margin:0;padding:0;list-style:none;display:grid}.vifee-technical-info__errors code{overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-technical-info__origin{color:var(--vifee-ink-600);overflow-wrap:anywhere;font-size:11px;display:block}.vifee-popover{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-0);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-800);z-index:2147483599;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 16px - env(safe-area-inset-bottom,0px));padding:12px 16px 16px;animation:.16s cubic-bezier(.16,1,.3,1) vifee-pop-in;position:fixed;left:8px;overflow-y:auto}@media (width>=641px){.vifee-popover{top:var(--vifee-anchor-top);bottom:auto;right:auto;left:var(--vifee-anchor-left);width:352px;max-height:calc(100vh - 32px)}}.vifee-popover__header{justify-content:space-between;align-items:center;gap:8px;margin-right:-8px;display:flex}.vifee-popover__badge{white-space:nowrap;min-width:0;color:var(--vifee-ink-600);align-items:baseline;gap:8px;font-size:11px;display:flex}.vifee-popover__badge strong{color:var(--vifee-ink-800);font-variant-numeric:tabular-nums;font-weight:600}.vifee-popover__header-actions{align-items:center;display:flex}.vifee-popover__content{color:var(--vifee-ink-900);padding:12px 0;font-size:14px;line-height:20px}.vifee-popover__author{text-overflow:ellipsis;overflow:hidden}.vifee-popover__footer{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;display:flex}.vifee-popover__tags{align-items:center;gap:4px;display:flex}.vifee-popover__replies{background:var(--vifee-surface-100);color:var(--vifee-ink-600);justify-self:start;margin:12px 0 -4px;padding:0 8px;font-size:11px}.vifee-popover__replies[aria-expanded=true]{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}.vifee-popover .vifee-thread__replies{max-height:min(40vh,320px);overflow-y:auto}.vifee-popover .vifee-thread__replies:empty{display:none}.vifee-comment-form{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-0);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-800);z-index:2147483599;width:min(392px,100vw - 32px);padding:12px 16px 16px;animation:.18s cubic-bezier(.16,1,.3,1) vifee-pop-in;position:fixed;bottom:24px;right:84px}@media (width<=640px){.vifee-comment-form{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 32px - env(safe-area-inset-bottom,0px));overflow-y:auto}}@media (width>=641px){.vifee-comment-form.is-anchored{top:var(--vifee-anchor-top);bottom:auto;right:auto;left:var(--vifee-anchor-left);max-height:calc(100vh - 16px);overflow-y:auto}}@keyframes vifee-pop-in{0%{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.vifee-comment-form__header{justify-content:space-between;align-items:center;gap:12px;margin-right:-8px;display:flex}.vifee-comment-form__title{color:var(--vifee-ink-900);align-items:center;gap:8px;font-size:14px;font-weight:600;display:flex}.vifee-comment-form__title svg{width:16px;height:16px;color:var(--vifee-ink-600)}.vifee-replay-option{color:var(--vifee-ink-700);align-items:center;gap:8px;margin-top:8px;font-size:12px;display:flex}.vifee-replay-notice{color:var(--vifee-ink-600);margin:8px 0 0;font-size:11px;line-height:16px}.vifee-comment-form__footer{border-top:1px solid var(--vifee-line-subtle);flex-wrap:wrap;gap:8px 12px;margin-top:12px;padding-top:12px;display:flex}.vifee-comment-form__footer label{color:var(--vifee-ink-700);white-space:nowrap;flex:1 1 0;align-items:center;gap:8px;font-size:11px;display:flex}.vifee-comment-form select{border:1px solid var(--vifee-line-field);flex:auto;min-width:0}.vifee-composer-toolbar{border:1px solid var(--vifee-line-field);border-radius:var(--vifee-radius-md) var(--vifee-radius-md) 0 0;background:var(--vifee-surface-50);border-bottom:0;gap:4px;margin-top:8px;padding:4px;display:flex}.vifee-composer-toolbar:empty{height:34px}.vifee-composer-toolbar__button{border-radius:var(--vifee-radius-sm);width:26px;min-height:26px;color:var(--vifee-ink-600);padding:0}.vifee-composer-toolbar__button:hover{background:var(--vifee-surface-200)}.vifee-composer-toolbar__button[aria-pressed=true],.vifee-composer-toolbar__button[aria-pressed=true]:hover{background:var(--vifee-ink-900);color:#fff}.vifee-composer-toolbar__button svg{width:14px;height:14px;display:block}.vifee-composer-toolbar__glyph{font-size:12px;line-height:1}.vifee-composer-toolbar__glyph--bold{font-weight:600}.vifee-composer-toolbar__glyph--italic{font-family:Georgia,Times New Roman,serif;font-style:italic}.vifee-composer{border:1px solid var(--vifee-line-field);border-radius:0 0 var(--vifee-radius-md) var(--vifee-radius-md);overflow-wrap:anywhere;cursor:text;width:100%;min-height:84px;margin:0 0 8px;padding:8px 12px;transition:border-color .12s,box-shadow .12s;overflow-y:auto}.vifee-composer:empty:before{color:var(--vifee-ink-600);content:attr(data-placeholder);pointer-events:none}.vifee-composer :is(p,div){margin:0 0 4px}.vifee-composer :is(p,div):last-child{margin-bottom:0}.vifee-composer ul,.vifee-composer ol{margin:4px 0;padding-left:20px}.vifee-composer li{margin:4px 0}.vifee-composer code{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);padding:0 4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}.vifee-composer a{color:var(--vifee-ink-900);text-underline-offset:2px}.vifee-mention{border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-100);color:var(--vifee-ink-900);padding:0 4px;font-weight:600}.vifee-mention-list{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);max-height:220px;box-shadow:var(--vifee-shadow-floating);margin:-4px 0 8px;padding:4px;list-style:none;overflow-y:auto}.vifee-mention-list li{border-radius:var(--vifee-radius-sm);cursor:pointer;align-items:center;min-height:32px;padding:0 8px;font-size:12px;display:flex}.vifee-mention-list li.is-active{background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-screenshot-control{gap:8px;margin:8px 0;display:grid}.vifee-screenshot-control__sources{flex-wrap:wrap;gap:4px;display:flex}.vifee-screenshot-control__sources .vifee-button{min-height:32px;padding:0 12px}.vifee-capture-button[aria-pressed=true]{border-color:var(--vifee-ink-900)}.vifee-capture-button__count{border-radius:var(--vifee-radius-round);background:var(--vifee-ink-900);color:#fff;text-align:center;min-width:18px;padding:0 4px;font-size:11px;font-weight:600;line-height:16px}.vifee-capture-button svg{color:var(--vifee-ink-600);display:block}.vifee-screenshot-control__sources label{position:relative}.vifee-screenshot-control__sources label:focus-within{outline:2px solid var(--vifee-color-focus);outline-offset:2px}.vifee-screenshot-control__sources input[type=file]{clip:rect(0 0 0 0);width:1px;height:1px;position:absolute;overflow:hidden}.vifee-screenshot-control ul{flex-wrap:wrap;gap:8px;margin:4px 0 0;padding:0;list-style:none;display:flex}.vifee-screenshot-control li{width:44px;height:44px;position:relative}.vifee-screenshot-control li.is-file{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-sm);background:var(--vifee-surface-50);color:var(--vifee-ink-600);text-align:center;align-content:center;place-items:center;gap:4px;padding:4px;font-size:11px;line-height:1.2;display:grid}.vifee-screenshot-control img{object-fit:cover;border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-sm);width:100%;height:100%}.vifee-screenshot-control li button{border:1px solid var(--vifee-line-strong);background:var(--vifee-surface-0);width:20px;min-height:20px;color:var(--vifee-ink-700);border-radius:50%;position:absolute;top:-4px;right:-4px}.vifee-screenshot-control li button:hover{border-color:var(--vifee-danger-line);background:var(--vifee-danger-soft);color:var(--vifee-danger)}.vifee-attachment-files,.vifee-attachment-gallery{gap:4px;margin:8px 0 0;padding:0;list-style:none;display:grid}.vifee-attachment-row{box-sizing:border-box;border-radius:var(--vifee-radius-md);background:var(--vifee-surface-100);width:100%;min-height:32px;color:var(--vifee-ink-800);font:inherit;text-align:left;border:0;align-items:center;gap:8px;padding:0 8px;font-size:12px;display:flex}button.vifee-attachment-row{cursor:pointer}button.vifee-attachment-row:hover{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}button.vifee-attachment-row:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px}span.vifee-attachment-row{color:var(--vifee-ink-600)}.vifee-attachment-row img,.vifee-attachment-row svg{flex:none;width:16px;height:16px}.vifee-attachment-row img{object-fit:cover;border-radius:var(--vifee-radius-xs);width:32px;height:32px;margin:8px 0}.vifee-thread__replies .vifee-attachment-row img{width:16px;height:16px;margin:0}.vifee-attachment-row span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.vifee-thread__replies .vifee-attachment-row{background:var(--vifee-surface-0);box-shadow:inset 0 0 0 1px var(--vifee-line-subtle)}.vifee-thread__replies button.vifee-attachment-row:hover{background:var(--vifee-surface-0);box-shadow:inset 0 0 0 1px var(--vifee-line-strong)}.vifee-lightbox{z-index:2147483647;place-items:center;padding:24px;display:grid;position:fixed;inset:0}.vifee-lightbox__backdrop{background:#1b1c20b8;position:absolute;inset:0}.vifee-lightbox__frame{z-index:1;max-width:min(90vw,960px);max-height:90vh;display:grid;position:relative}.vifee-lightbox__frame img{border-radius:var(--vifee-radius-md);object-fit:contain;max-width:100%;max-height:90vh;display:block}.vifee-lightbox__actions{z-index:2;gap:8px;display:flex;position:absolute;top:-16px;right:-16px}.vifee-lightbox__actions .vifee-icon-button{background:var(--vifee-surface-0);box-shadow:var(--vifee-shadow-floating);color:var(--vifee-ink-800)}.vifee-lightbox__actions .vifee-icon-button:focus-visible{outline-color:#fff}.vifee-annotation-editor{z-index:2147483646;-webkit-user-select:none;user-select:none;background:#1b1c20b3;position:fixed;inset:0;overflow:hidden}.vifee-annotation-editor--page{background:0 0}.vifee-annotation-editor--page .vifee-annotation-editor__stage{cursor:crosshair}.vifee-page-notes{z-index:2147483595;pointer-events:none;width:100vw;height:100vh;position:fixed;inset:0}:host([data-vifee-annotating]) :is(.vifee-comment-form,.vifee-sidebar,.vifee-popover,.vifee-dock,.vifee-pin-layer,.vifee-page-notes){visibility:hidden}.vifee-annotation-editor__stage{touch-action:none;position:absolute;inset:0}.vifee-annotation-editor__surface{cursor:crosshair;touch-action:none;margin:auto;position:absolute;inset:0}.vifee-annotation-editor__stage img,.vifee-annotation-editor__canvas{object-fit:contain;pointer-events:none;width:100%;height:100%;margin:auto;position:absolute;inset:0}.vifee-annotation-editor__text{border:1px solid var(--vifee-ink-900);border-radius:var(--vifee-radius-xs);background:var(--vifee-surface-0);min-width:140px;font:inherit;box-shadow:var(--vifee-shadow-floating);padding:4px 8px;font-weight:600;position:absolute}.vifee-annotation-editor__toolbar{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-0);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-800);flex-wrap:wrap;align-items:center;gap:4px;max-width:calc(100vw - 16px);padding:4px;display:flex;position:absolute;top:16px;left:50%;transform:translate(-50%)}.vifee-annotation-editor__group{align-items:center;gap:4px;display:flex}.vifee-annotation-editor__group+.vifee-annotation-editor__group{border-left:1px solid var(--vifee-line-medium);margin-left:4px;padding-left:8px}.vifee-annotation-editor__tool,.vifee-annotation-editor__cell{justify-content:center;align-items:center;width:32px;height:32px;padding:0;display:flex}.vifee-annotation-editor__tool{border-radius:var(--vifee-radius-md);color:var(--vifee-ink-700);cursor:pointer;font:inherit;background:0 0;border:0;transition:background .12s,color .12s}.vifee-annotation-editor__tool svg{display:block}@media (hover:hover){.vifee-annotation-editor__tool:not([aria-pressed=true]):hover:not(:disabled){background:var(--vifee-surface-100);color:var(--vifee-ink-900)}}.vifee-annotation-editor__tool[aria-pressed=true]{background:var(--vifee-ink-900);color:#fff}.vifee-annotation-editor__tool:disabled{cursor:not-allowed;opacity:.4}.vifee-annotation-editor__swatch{cursor:pointer;border:0;border-radius:50%;width:16px;height:16px;padding:0;box-shadow:inset 0 0 0 1px #1b1c2029}.vifee-annotation-editor__swatch[aria-pressed=true]{box-shadow:0 0 0 2px var(--vifee-surface-0), 0 0 0 4px var(--vifee-ink-900)}.vifee-annotation-editor__swatch:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:5px}.vifee-annotation-editor__hint{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-md);background:var(--vifee-surface-0);max-width:calc(100vw - 32px);color:var(--vifee-ink-700);text-align:center;box-shadow:var(--vifee-shadow-floating);pointer-events:none;padding:8px 12px;font-size:12px;line-height:16px;position:absolute;bottom:20px;left:50%;transform:translate(-50%)}.vifee-annotation-editor__hint--error{border-color:var(--vifee-danger-line);background:var(--vifee-danger-soft);color:var(--vifee-danger)}.vifee-annotation-editor__actions{gap:8px;display:flex;position:absolute;bottom:64px;right:16px}.vifee-annotation-editor__actions .vifee-button:focus-visible{outline-color:#fff}@media (width<=640px){.vifee-annotation-editor__toolbar{justify-content:center;gap:4px 16px;max-width:none;padding:8px;top:8px;left:8px;right:8px;transform:none}.vifee-annotation-editor__group+.vifee-annotation-editor__group{border-left:0;margin-left:0;padding-left:0}.vifee-annotation-editor__tool,.vifee-annotation-editor__cell{width:40px;height:40px}.vifee-annotation-editor__swatch{width:22px;height:22px}.vifee-annotation-editor__hint{right:12px;bottom:calc(72px + env(safe-area-inset-bottom,0px));max-width:none;left:12px;transform:none}.vifee-annotation-editor__actions{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:12px}.vifee-annotation-editor__actions .vifee-button{flex:1;min-height:44px}}.vifee-pin-layer{z-index:2147483590;pointer-events:none;position:fixed;inset:0}.vifee-pin{all:unset;box-sizing:border-box;pointer-events:auto;cursor:pointer;border:2px solid var(--vifee-pin-border,#fff);border-radius:var(--vifee-radius-round);background:var(--vifee-pin-color,var(--vifee-brand));color:#fff;min-width:28px;height:28px;box-shadow:var(--vifee-shadow-floating);-webkit-user-select:none;user-select:none;place-items:center;padding:0 8px;font:600 11px/1 Vifee Sans,Arial,Helvetica,Liberation Sans,Arimo,sans-serif;transition:transform .15s cubic-bezier(.16,1,.3,1);display:grid;position:fixed;transform:translate(-50%,-50%)}.vifee-pin.is-priority-urgent{--vifee-pin-color:var(--vifee-priority-urgent-dot)}.vifee-pin.is-priority-high{--vifee-pin-color:var(--vifee-priority-high-dot)}.vifee-pin.is-priority-normal{--vifee-pin-color:var(--vifee-priority-normal-dot)}.vifee-pin.is-priority-low{--vifee-pin-color:var(--vifee-priority-low-dot);color:var(--vifee-ink-900)}.vifee-pin.is-done{border-color:var(--vifee-line-strong);background:var(--vifee-surface-0);color:var(--vifee-ink-600)}.vifee-pin__done{background:var(--vifee-status-resolved-text);color:#fff;border:1.5px solid #fff;border-radius:50%;place-items:center;width:14px;height:14px;display:grid;position:absolute;top:-4px;right:-4px}.vifee-pin:hover,.vifee-pin.is-active{z-index:10;transform:translate(-50%,-50%)scale(1.15)}.vifee-pin:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px;box-shadow:0 0 0 2px #fff}.vifee-pin.is-pending,.vifee-pin.is-draft{opacity:.9;animation:.9s cubic-bezier(.4,0,.6,1) infinite alternate vifee-pulse}.vifee-pin.is-draft{pointer-events:none;box-shadow:0 0 0 2px var(--vifee-ink-900), var(--vifee-shadow-floating)}.vifee-pin.is-draft:after{content:none}@keyframes vifee-pulse{to{opacity:.6;transform:translate(-50%,-50%)scale(.92)}}.vifee-pin--cluster{background:var(--vifee-ink-900);color:#fff;border-color:#fff}.vifee-pin-cluster__list{z-index:2147483596;pointer-events:auto;border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);width:min(320px,100vw - 32px);max-height:240px;box-shadow:var(--vifee-shadow-popover);background:linear-gradient(#fff 30%,#0000) top/100% 24px no-repeat local,linear-gradient(#0000,#fff 70%) bottom/100% 24px no-repeat local,radial-gradient(farthest-side at 50% 0,#0000002e,#0000) top/100% 8px no-repeat,radial-gradient(farthest-side at 50% 100%,#0000002e,#0000) bottom/100% 8px no-repeat,#fff;grid-template-columns:minmax(0,1fr);gap:4px;margin:0;padding:8px;list-style:none;display:grid;position:fixed;overflow-y:auto}.vifee-pin-cluster__list button{all:unset;box-sizing:border-box;cursor:pointer;border-radius:var(--vifee-radius-sm);width:100%;min-height:36px;color:var(--vifee-ink-900);align-items:center;gap:8px;padding:8px 12px;font-size:12px;display:flex}.vifee-pin-cluster__list button:hover{background:var(--vifee-surface-100)}.vifee-pin-cluster__list button:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:-2px}.vifee-pin-cluster__excerpt{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.vifee-pin-cluster__state{color:var(--vifee-ink-600);white-space:nowrap;flex:none;font-size:11px}.vifee-pin-cluster__more-row{background:var(--vifee-surface-0);padding-bottom:8px;position:sticky;bottom:-4px}.vifee-pin-cluster__list .vifee-pin-cluster__more{color:var(--vifee-ink-900);justify-content:center;font-weight:600}.vifee-skip-pins{all:unset;z-index:2147483600;border-radius:var(--vifee-radius-md);background:var(--vifee-ink-900);color:#fff;padding:12px 16px;font:600 12px/1.4 Vifee Sans,Arial,Helvetica,Liberation Sans,Arimo,sans-serif;position:fixed;top:8px;left:8px;transform:translateY(-200%)}.vifee-skip-pins:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px;transform:none;box-shadow:0 0 0 2px #fff}.vifee-picker{z-index:2147483595;cursor:crosshair;pointer-events:auto;background:#1b1c200f;position:fixed;inset:0}.vifee-picker__highlight{border:2px solid var(--vifee-ink-900);border-radius:var(--vifee-radius-xs);pointer-events:none;transition:left 60ms ease-out,top 60ms ease-out,width 60ms ease-out,height 60ms ease-out;position:fixed;box-shadow:0 0 0 1px #fff,inset 0 0 0 1px #fff}.vifee-picker__hint{pointer-events:auto;border-radius:var(--vifee-radius-lg);background:var(--vifee-ink-900);color:#fff;box-shadow:var(--vifee-shadow-popover);cursor:default;align-items:center;gap:12px;padding:8px 8px 8px 16px;font-size:12px;display:flex;position:fixed;top:20px;left:50%;transform:translate(-50%)}.vifee-picker__hint button{all:unset;border-radius:var(--vifee-radius-md);color:#fff;cursor:pointer;background:#ffffff24;align-items:center;gap:8px;min-height:32px;padding:0 12px;font-size:12px;transition:background .12s;display:flex}.vifee-picker__hint button:hover{background:#ffffff3d}.vifee-picker__hint button:focus-visible{outline-offset:2px;outline:2px solid #fff}.vifee-picker__hint kbd{border-radius:var(--vifee-radius-xs);background:#ffffff29;padding:0 4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px}@media (width<=640px){.vifee-picker__hint{flex-wrap:wrap;justify-content:space-between;gap:8px 12px;padding:12px;top:8px;left:8px;right:8px;transform:none}}.vifee-activation{border:1px solid var(--vifee-line-medium);border-radius:var(--vifee-radius-lg);background:var(--vifee-surface-0);box-shadow:var(--vifee-shadow-popover);color:var(--vifee-ink-800);z-index:2147483640;gap:12px;width:min(360px,100vw - 32px);padding:20px;animation:.18s cubic-bezier(.16,1,.3,1) vifee-pop-in;display:grid;position:fixed;bottom:24px;right:24px}.vifee-activation:focus{outline:none}.vifee-activation__header{align-items:center;gap:12px;display:flex}.vifee-activation__icon{border-radius:var(--vifee-radius-md);background:var(--vifee-surface-100);width:36px;height:36px;color:var(--vifee-ink-700);flex-shrink:0;place-items:center;display:grid}.vifee-activation h2{color:var(--vifee-ink-900);margin:0;font-size:16px;font-weight:600;line-height:24px}.vifee-activation p{color:var(--vifee-ink-600);margin:0;font-size:12px;line-height:16px}.vifee-activation .vifee-activation__brand{font-size:11px}.vifee-activation form{gap:12px;display:grid}.vifee-activation label{color:var(--vifee-ink-700);gap:8px;font-size:12px;font-weight:600;display:grid}.vifee-activation label span{color:var(--vifee-ink-600);font-weight:400}.vifee-activation input{border:1px solid var(--vifee-line-field);padding:0 12px}.vifee-activation__actions{flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:4px;display:flex}@media (width<=640px){.vifee-activation{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px))}}.vifee-dock{z-index:2147483599;border-radius:var(--vifee-radius-round);background:var(--vifee-surface-0);box-shadow:var(--vifee-shadow-launcher);flex-direction:column;align-items:center;gap:4px;padding:4px;display:flex;position:fixed;bottom:24px;right:24px}.vifee-dock:not(:has(>:not([hidden]))){display:none}.vifee-launcher{all:unset;border-radius:var(--vifee-radius-round);width:40px;height:40px;color:var(--vifee-ink-700);cursor:pointer;-webkit-user-select:none;user-select:none;place-items:center;transition:background .12s,color .12s;display:grid;position:relative}.vifee-launcher[hidden],.vifee-pin-toggle[hidden]{display:none}.vifee-launcher:hover{background:var(--vifee-surface-100);color:var(--vifee-ink-900)}.vifee-launcher:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px;box-shadow:0 0 0 2px #fff}.vifee-launcher__icon{display:block}.vifee-launcher__count{border-radius:var(--vifee-radius-round);background:var(--vifee-ink-900);color:#fff;min-width:18px;height:18px;box-shadow:0 0 0 2px var(--vifee-surface-0);place-items:center;padding:0 4px;font-size:11px;font-weight:600;line-height:1;display:grid;position:absolute;top:-4px;right:-4px}.vifee-launcher__caption{border-radius:var(--vifee-radius-sm);background:var(--vifee-ink-900);color:#fff;white-space:nowrap;opacity:0;pointer-events:none;padding:4px 8px;font-size:11px;transition:opacity .12s;position:absolute;right:calc(100% + 12px)}.vifee-launcher:hover .vifee-launcher__caption,.vifee-launcher:focus-visible .vifee-launcher__caption{opacity:1}.vifee-launcher--add{background:var(--vifee-brand);color:var(--vifee-on-brand)}.vifee-launcher--add:hover{background:var(--vifee-brand-hover);color:var(--vifee-on-brand)}.vifee-launcher--add:active{background:var(--vifee-brand-active);color:var(--vifee-on-brand)}.vifee-launcher--add.is-recording:after{content:\"\";background:var(--vifee-danger);width:10px;height:10px;box-shadow:0 0 0 2px var(--vifee-surface-0);border-radius:50%;position:absolute;top:0;right:0}.vifee-pin-toggle{border-radius:var(--vifee-radius-round);width:40px;height:40px;color:var(--vifee-ink-700);background:0 0}.vifee-pin-toggle:hover:not(:disabled){background:var(--vifee-surface-100)}.vifee-pin-toggle[aria-pressed=true]{background:var(--vifee-surface-200);color:var(--vifee-ink-900)}.vifee-pin-toggle:focus-visible{outline:2px solid var(--vifee-color-focus);outline-offset:2px;box-shadow:0 0 0 2px #fff}.vifee-pin-toggle svg{width:20px;height:20px}@media (width<=640px){.vifee-dock{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px))}}@media (pointer:coarse){.vifee-picker__hint kbd{display:none}}@media (width<=640px),(pointer:coarse){.vifee-icon-button,.vifee-feedback-card__actions .vifee-icon-button,.vifee-composer-toolbar__button{min-width:44px;min-height:44px}.vifee-composer-toolbar:empty{height:52px}.vifee-launcher,.vifee-pin-toggle{width:44px;height:44px}.vifee-button,.vifee-capture-button,.vifee-attachment-row,.vifee-action-menu__panel button,.vifee-picker__hint button,.vifee-comment-form select,.vifee-workflow-select select,.vifee-sidebar__filters select,.vifee-sidebar__scope button,.vifee-sidebar__filter-toggle,.vifee-sidebar__clear-filters,.vifee-sidebar__add,.vifee-feedback-card__toggle,.vifee-activation input,.vifee-pin-cluster__list button,.vifee-mention-list li{min-height:44px}.vifee-composer,.vifee-activation input,.vifee-comment-form select,.vifee-workflow-select select,.vifee-sidebar__filters select{font-size:16px}.vifee-sidebar__account a,.vifee-sidebar__account button{justify-content:center;min-width:44px;min-height:44px}.vifee-pin:after{content:\"\";position:absolute;inset:-8px}}";
//#endregion
//#region src/features/review/activation-header.tsx
function pt({ id: e, title: t }) {
	return /* @__PURE__ */ I("div", {
		class: "vifee-activation__header",
		children: [/* @__PURE__ */ I("span", {
			class: "vifee-activation__icon",
			"aria-hidden": "true",
			children: /* @__PURE__ */ I(L, {
				name: "message-circle",
				size: 24
			})
		}), /* @__PURE__ */ I("div", { children: [/* @__PURE__ */ I("h2", {
			id: e,
			children: t
		}), /* @__PURE__ */ I("p", {
			class: "vifee-activation__brand",
			children: g() === "Vifee" ? "Vifee Visual Feedback" : g()
		})] })]
	});
}
//#endregion
//#region src/features/review/review-activation.tsx
function mt({ gateway: e, token: r, valid: i = !0, originBlocked: s = !1, onActivated: c, onClose: l }) {
	let [u, f] = n(""), [p, m] = n(""), [h, g] = n(!1), [_, y] = n(null), [b, x] = n(i ? null : s ? "origin" : "dead"), [S, C] = n(!1), w = o(null), T = o(null), D = o(null);
	a(() => {
		S ? D.current?.focus() : (b ? w.current : T.current)?.focus();
	}, [S, b]);
	async function O(t) {
		if (t.preventDefault(), !(!e.activateReview || !u.trim() || h)) {
			g(!0), y(null);
			try {
				c(await e.activateReview(r, {
					name: u.trim(),
					email: p.trim() || void 0
				}));
			} catch (e) {
				let t = e instanceof v ? e.code : void 0;
				t === "invalid_review_link" ? x("dead") : t === "origin_not_allowed" ? x("origin") : y(E(e, d("Failed to activate the link.", "vifee-visual-feedback"))), g(!1);
			}
		}
	}
	return S ? /* @__PURE__ */ I("div", {
		class: "vifee-dock",
		children: /* @__PURE__ */ I(J, {
			class: "vifee-launcher--add",
			label: d("Start commenting", "vifee-visual-feedback"),
			icon: "plus",
			iconSize: 28,
			buttonRef: D,
			onClick: () => C(!1)
		})
	}) : /* @__PURE__ */ I("section", {
		ref: w,
		class: "vifee-activation",
		role: "dialog",
		"aria-labelledby": "vifee-activation-title",
		tabIndex: -1,
		onKeyDown: (e) => {
			e.key === "Escape" && !b && C(!0);
		},
		children: [/* @__PURE__ */ I(pt, {
			id: "vifee-activation-title",
			title: d(b === "dead" ? "This review link no longer works" : b === "origin" ? "Comments are not switched on for this address" : "Leave comments on this page", "vifee-visual-feedback")
		}), b ? /* @__PURE__ */ I(t, { children: [/* @__PURE__ */ I("p", { children: d(b === "dead" ? "It may have expired or been switched off. Ask the person who sent it for a new link." : "The link works, but this site address has not been added to the review yet. Let the person who sent it know so they can add it.", "vifee-visual-feedback") }), /* @__PURE__ */ I("div", {
			class: "vifee-activation__actions",
			children: /* @__PURE__ */ I("button", {
				class: "vifee-button",
				type: "button",
				onClick: l,
				children: d("Close", "vifee-visual-feedback")
			})
		})] }) : /* @__PURE__ */ I("form", {
			onSubmit: (e) => void O(e),
			children: [
				/* @__PURE__ */ I("p", { children: d("Look around first if you like. Your name is needed only when you add a comment.", "vifee-visual-feedback") }),
				/* @__PURE__ */ I("label", { children: [
					d("Your name", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ I("span", { children: d("(others on this review will see it)", "vifee-visual-feedback") }),
					/* @__PURE__ */ I("input", {
						ref: T,
						required: !0,
						maxLength: 80,
						autoComplete: "name",
						value: u,
						onInput: (e) => f(e.currentTarget.value)
					})
				] }),
				/* @__PURE__ */ I("label", { children: [
					d("Email address", "vifee-visual-feedback"),
					" ",
					/* @__PURE__ */ I("span", { children: d("(optional, for notifications)", "vifee-visual-feedback") }),
					/* @__PURE__ */ I("input", {
						type: "email",
						maxLength: 254,
						autoComplete: "email",
						value: p,
						onInput: (e) => m(e.currentTarget.value)
					})
				] }),
				/* @__PURE__ */ I("div", {
					class: "vifee-activation__actions",
					children: [/* @__PURE__ */ I("button", {
						class: "vifee-button",
						type: "button",
						onClick: () => C(!0),
						children: d("Look around first", "vifee-visual-feedback")
					}), /* @__PURE__ */ I("button", {
						class: "vifee-button vifee-button--primary",
						type: "submit",
						disabled: h || !u.trim(),
						children: d(h ? "Starting…" : "Start commenting", "vifee-visual-feedback")
					})]
				}),
				_ && /* @__PURE__ */ I("p", {
					class: "vifee-form-error",
					role: "alert",
					children: _
				})
			]
		})]
	});
}
//#endregion
//#region src/features/review/handoff-prompt.tsx
function ht({ member: e, onContinue: t, onCancel: r }) {
	let [i, s] = n(!1), [c, u] = n(null), f = o(null);
	a(() => f.current?.focus(), []);
	async function p() {
		s(!0), u(null);
		try {
			await t();
		} catch (e) {
			u(E(e, d("Failed to activate the link.", "vifee-visual-feedback"))), s(!1);
		}
	}
	return /* @__PURE__ */ I("section", {
		class: "vifee-activation",
		role: "dialog",
		"aria-labelledby": "vifee-handoff-title",
		children: [
			/* @__PURE__ */ I(pt, {
				id: "vifee-handoff-title",
				title: e ? l(d("Continue as %s?", "vifee-visual-feedback"), e.displayName) : d("Sign in to leave comments?", "vifee-visual-feedback")
			}),
			e?.email && /* @__PURE__ */ I("p", { children: /* @__PURE__ */ I("strong", { children: e.email }) }),
			/* @__PURE__ */ I("p", { children: d("This link signs you in to comment on this site. If it is not your account, cancel.", "vifee-visual-feedback") }),
			/* @__PURE__ */ I("div", {
				class: "vifee-activation__actions",
				children: [/* @__PURE__ */ I("button", {
					class: "vifee-button",
					type: "button",
					disabled: i,
					onClick: r,
					children: d("Cancel", "vifee-visual-feedback")
				}), /* @__PURE__ */ I("button", {
					ref: f,
					class: "vifee-button vifee-button--primary",
					type: "button",
					disabled: i,
					onClick: () => void p(),
					children: d(i ? "Starting…" : "Continue", "vifee-visual-feedback")
				})]
			}),
			c && /* @__PURE__ */ I("p", {
				class: "vifee-form-error",
				role: "alert",
				children: c
			})
		]
	});
}
//#endregion
//#region src/core/fonts.ts
var gt = "Vifee Sans", _t = {
	latin: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
	"latin-ext": "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF"
};
function vt(e) {
	let t = document.fonts;
	if (!(typeof FontFace > "u" || !t?.add || [...t].some((e) => e.family.replace(/"/g, "") === "Vifee Sans"))) for (let n of ["400", "600"]) for (let [r, i] of Object.entries(_t)) {
		let a = new FontFace(gt, `url("${e}fonts/instrument-sans-${r}-${n}.woff2") format("woff2")`, {
			weight: n,
			unicodeRange: i,
			display: "swap"
		});
		t.add(a), r === "latin" && a.load().catch(() => void 0);
	}
}
p(), typeof window < "u" && Ne();
var X = null, Z = null;
function yt(e) {
	return X ? Promise.resolve(X) : Z || (j(e.branding), Z = St(e).finally(() => {
		Z = null;
	}), Z);
}
function bt() {
	document.getElementById(N)?.remove();
	let t = document.createElement("div");
	t.id = N, t.dataset.vifeeOwned = "true";
	let n = t.attachShadow({ mode: "open" }), r = document.createElement("style");
	r.dataset.vifeeStyles = "true", r.textContent = ft;
	let i = document.createElement("div");
	i.id = "vifee-app", n.append(r);
	let a = f();
	if (a) {
		let e = document.createElement("style");
		e.textContent = a, n.append(e);
	}
	n.append(i), document.documentElement.append(t), vt(import.meta.url.replace(/[^/]*$/, ""));
	let o = { destroy() {
		e(null, i), t.remove(), X === o && (X = null);
	} };
	return X = o, {
		host: t,
		root: i,
		handle: o
	};
}
var xt = new Promise((e) => {
	if (document.readyState === "complete") return e();
	document.addEventListener("DOMContentLoaded", () => e(), { once: !0 }), window.addEventListener("load", () => e(), { once: !0 });
});
async function St(t) {
	let n = await dt(t.gateway);
	if (!n) {
		let e = t.activationToken;
		if (!e || !t.gateway.activateReview) return { destroy: () => void 0 };
		let n = await t.gateway.checkReview?.(e) ?? { valid: !0 };
		return n.branding && j(n.branding), await u(n.locale), e.startsWith("hc_") && n.valid ? wt(t, e, n) : Ct(t, n);
	}
	if (n.mode === "clean") return { destroy: () => void 0 };
	t.activationToken && Q(), j(n.branding ?? t.branding), await u(n.locale), S(n), F(n.privacy), m(n), await xt;
	let { host: r, root: i, handle: a } = bt();
	return h(), e(/* @__PURE__ */ I(st, {
		bootstrap: n,
		gateway: t.gateway,
		host: r
	}), i), a;
}
function Ct(t, n) {
	let { root: r, handle: i } = bt();
	return e(/* @__PURE__ */ I(mt, {
		gateway: t.gateway,
		token: t.activationToken ?? "",
		valid: n.valid,
		originBlocked: n.originBlocked,
		onClose: () => i.destroy(),
		onActivated: (e) => {
			let n = t.onActivated?.(e) ?? t.gateway;
			i.destroy(), Q(), yt({
				gateway: n,
				branding: t.branding
			});
		}
	}), r), i;
}
function wt(t, n, r) {
	let { root: i, handle: a } = bt();
	return e(/* @__PURE__ */ I(ht, {
		member: r.member,
		onContinue: async () => {
			await Tt(t, n, () => a.destroy());
		},
		onCancel: () => {
			a.destroy(), Q(), window.location.reload();
		}
	}), i), a;
}
async function Tt(e, t, n) {
	let r = await e.gateway.activateReview?.(t, {});
	if (!r) return { destroy: () => void 0 };
	n(), Q();
	let i = e.onActivated?.(r) ?? e.gateway;
	return St({
		...e,
		gateway: i,
		activationToken: void 0
	});
}
function Q() {
	let e = new URL(window.location.href);
	e.searchParams.delete("vifee_token");
	let t = new URLSearchParams(e.hash.slice(1));
	t.has("vifee_token") && (t.delete("vifee_token"), e.hash = t.toString()), window.history.replaceState(window.history.state, "", e.toString());
}
//#endregion
//#region src/adapters/base-gateway.ts
function Et(e) {
	return typeof e.code == "string" && typeof e.message == "string" && e.message !== "" ? e.message : void 0;
}
function Dt(e) {
	return e.type === "application/pdf" ? e instanceof File ? e.name : "document.pdf" : e.type === "image/webp" ? "screenshot.webp" : e.type === "image/jpeg" ? "screenshot.jpg" : "screenshot.png";
}
var Ot = class {
	fetcher;
	constructor(e) {
		this.fetcher = e ?? globalThis.fetch.bind(globalThis);
	}
	bootstrap() {
		return this.request("/bootstrap");
	}
	async list(e, t = {}) {
		let n = e.pageKey ? `?${new URLSearchParams({ pageKey: e.pageKey })}` : "";
		return { items: await this.request(`/feedback${n}`, { signal: t.signal }) };
	}
	create(e, t) {
		let n = e.anchor.elementXPath, r = n ? {
			...e,
			anchor: {
				...e.anchor,
				elementXPath: n.replace(/\[(\d+)\]/g, "($1)")
			}
		} : e;
		return this.request("/feedback", {
			method: "POST",
			body: JSON.stringify(r),
			headers: { "Idempotency-Key": t }
		});
	}
	update(e, t, n) {
		return this.request(`/feedback/${encodeURIComponent(e)}`, {
			method: "PATCH",
			body: JSON.stringify(n),
			headers: {
				"If-Match": String(t),
				"X-Vifee-Version": String(t)
			}
		});
	}
	async remove(e) {
		await this.request(`/feedback/${encodeURIComponent(e)}`, { method: "DELETE" });
	}
	listReplies(e) {
		return this.request(`/feedback/${encodeURIComponent(e)}/replies`);
	}
	createReply(e, t, n) {
		return this.request(`/feedback/${encodeURIComponent(e)}/replies`, {
			method: "POST",
			body: JSON.stringify(t),
			headers: { "Idempotency-Key": n }
		});
	}
	updateReply(e, t, n) {
		return this.request(this.replyPath(e, t), {
			method: "PATCH",
			body: JSON.stringify({ content: n })
		});
	}
	async deleteReply(e, t) {
		await this.request(this.replyPath(e, t), { method: "DELETE" });
	}
	replyPath(e, t) {
		return `/feedback/${encodeURIComponent(e)}/replies/${encodeURIComponent(t)}`;
	}
	uploadTemporaryAttachment(e, t = "viewport") {
		return this.request("/attachments", {
			method: "POST",
			body: e,
			headers: {
				"Content-Type": e.type,
				"X-Vifee-Filename": Dt(e).replace(/[^\x20-\x7e]/g, ""),
				"X-Vifee-Source": t
			}
		}).then((t) => ({
			...t,
			downloadUrl: URL.createObjectURL(e)
		}));
	}
	async deleteTemporaryAttachment(e) {
		await this.request("/attachments/" + encodeURIComponent(e), { method: "DELETE" });
	}
	async downloadAttachment(e) {
		let t = await this.send(`/attachments/${encodeURIComponent(e)}/content`);
		if (!t.ok) throw new v(this.errorKind(t.status), d("Failed to load the image.", "vifee-visual-feedback"), t.status);
		return t.blob();
	}
	async request(e, t = {}) {
		return (await this.requestEnvelope(e, t)).data;
	}
	async refreshAuth(e, t) {
		return !1;
	}
	async send(e, t = {}, n = !0) {
		let r = (t.method ?? "GET").toUpperCase(), i = new Headers(t.headers);
		this.applyAuthHeaders(i, r);
		let a;
		try {
			a = await this.fetcher(this.buildUrl(e), {
				...t,
				method: r,
				headers: i,
				credentials: this.credentialsMode
			});
		} catch {
			throw new v("network", d("Couldn't reach the server. Check your connection and try again.", "vifee-visual-feedback"));
		}
		if (a.ok || !n) return a;
		let o = await a.clone().json().catch(() => null);
		return o && await this.refreshAuth(o, i) ? this.send(e, t, !1) : a;
	}
	async requestEnvelope(e, t = {}) {
		let n = new Headers(t.headers);
		n.set("Accept", "application/json"), typeof t.body == "string" && n.set("Content-Type", "application/json");
		let r = await this.send(e, {
			...t,
			headers: n
		});
		if (r.status === 204) return { data: null };
		let i;
		try {
			i = await r.json();
		} catch {
			throw r.status === 403 ? new v("forbidden", d("The server firewall blocked this request. The site owner can ask the hosting provider to allow it.", "vifee-visual-feedback"), 403) : new v("network", d("The server returned an invalid response.", "vifee-visual-feedback"), r.status);
		}
		if (!r.ok || i.error) throw new v(this.errorKind(r.status), i.error?.message ?? Et(i) ?? d("The request could not be completed.", "vifee-visual-feedback"), r.status, i.error?.fields, i.error?.code ?? i.code);
		return i;
	}
	errorKind(e) {
		return e === 400 || e === 422 ? "validation" : e === 401 ? "auth" : e === 403 ? "forbidden" : e === 409 ? "conflict" : e === 429 ? "rate-limit" : "network";
	}
}, $ = class extends Ot {
	options;
	credentialsMode = "same-origin";
	nonce;
	refreshing;
	constructor(e) {
		super(e.fetch), this.options = e, this.nonce = e.restNonce;
	}
	create(e, t) {
		let { pin: n, ...r } = e.metadata;
		return super.create({
			...e,
			metadata: r
		}, t);
	}
	uploadTemporaryAttachment(e, t = "viewport") {
		let n = new FormData();
		return n.append("file", e, t === "replay" ? "replay.json.gz" : Dt(e)), this.request("/attachments", {
			method: "POST",
			body: n,
			headers: { "X-Vifee-Source": t }
		}).then((t) => ({
			...t,
			downloadUrl: URL.createObjectURL(e)
		}));
	}
	activateReview(e, t) {
		return this.request("/review/activate", {
			method: "POST",
			body: JSON.stringify({
				token: e,
				...t
			})
		});
	}
	checkReview() {
		return Promise.resolve({
			valid: this.options.reviewLinkValid !== !1,
			locale: this.options.locale
		});
	}
	applyAuthHeaders(e, t) {
		this.nonce && e.set("X-WP-Nonce", this.nonce), !this.nonce && this.options.csrfToken && e.set("X-Vifee-CSRF", this.options.csrfToken);
	}
	refreshAuth(e) {
		return e.code !== "rest_cookie_invalid_nonce" || !this.options.nonceEndpoint || !this.nonce ? Promise.resolve(!1) : (this.refreshing ??= this.fetchNonce(this.options.nonceEndpoint).finally(() => {
			this.refreshing = void 0;
		}), this.refreshing);
	}
	async fetchNonce(e) {
		try {
			let t = await this.fetcher(e, { credentials: "same-origin" });
			if (!t.ok) return !1;
			let n = (await t.text()).trim();
			return /^[\w-]{1,64}$/.test(n) ? (this.nonce = n, !0) : !1;
		} catch {
			return !1;
		}
	}
	buildUrl(e) {
		let t = e.indexOf("?"), n = t === -1 ? e : e.slice(0, t), r = t === -1 ? "" : e.slice(t + 1), i = this.options.apiBase.match(/^(.*[?&]rest_route=)([^&]*)(.*)$/), a;
		return a = i ? `${i[1]}${i[2]}${n}${i[3]}` : `${this.options.apiBase.replace(/\/$/, "")}${n}`, r && (a += (a.includes("?") ? "&" : "?") + r), a;
	}
};
//#endregion
//#region src/adapters/wordpress/entry.ts
function kt() {
	let e = document.getElementById("vifee-runtime-config");
	if (!e?.textContent) return null;
	try {
		return JSON.parse(e.textContent);
	} catch {
		return null;
	}
}
var At = typeof document < "u" ? kt() : null;
if (At) {
	let { activationToken: e, branding: t, ...n } = At;
	yt({
		gateway: new $(n),
		activationToken: e,
		branding: t,
		onActivated: (e) => new $({
			...n,
			csrfToken: e.csrfToken
		})
	}).catch((e) => {
		console.warn("[vifee] The feedback widget could not start.", e);
	});
}
//#endregion
export { $ as WordPressGateway, yt as mountVifee };
