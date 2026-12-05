import { d as e, i as t, n, o as r, t as i } from "./hooks.module-CwpmD7DF.js";
import { n as a } from "./page-notes-B8yfb1fB.js";
import { t as o } from "./i18n-Brv26ETy.js";
import { n as s } from "./privacy-DiyIdotG.js";
import { n as c, t as l } from "./icons-P4pw8tLs.js";
import { r as u } from "./canvas-Cq3YkMmT.js";
import { t as d } from "./pointer-KwNxvTuC.js";
import { a as f, i as ee, n as p, o as m, paintShapes as h, r as g, rasterizeAnnotations as _, s as v, t as y, textSize as b } from "./rasterize-WuqPL1WW.js";
//#region src/features/annotations/geometry.ts
var x = 2;
function S(e, t) {
	return {
		x: e.width > 0 ? t.width / e.width : 1,
		y: e.height > 0 ? t.height / e.height : 1
	};
}
function C(e, t) {
	return {
		x: e.x * t.x,
		y: e.y * t.y
	};
}
function w(e, t) {
	return {
		x: Math.min(Math.max(e.x, 8), Math.max(8, t.width - 8)),
		y: Math.min(Math.max(e.y, 8), Math.max(8, t.height - 8))
	};
}
function T(e, t, n) {
	if (e.width <= 0 || e.height <= 0 || t.width <= 0 || t.height <= 0) return {
		width: 0,
		height: 0
	};
	let r = Math.min(1, e.width / t.width, e.height / t.height, n && n.width > 0 ? n.width / t.width : 1, n && n.height > 0 ? n.height / t.height : 1);
	return {
		width: t.width * r,
		height: t.height * r
	};
}
function E(e, t) {
	return b(e) / (t.y > 0 ? t.y : 1);
}
function D(e, t, n, r, i) {
	let a = C(n, i), o = C(r, i);
	if (e === "arrow") return Math.hypot(o.x - a.x, o.y - a.y) < x ? null : {
		tool: "arrow",
		color: t,
		from: a,
		to: o
	};
	if (e === "text") return null;
	let s = f(a, o);
	if (s.width < x || s.height < x) return null;
	switch (e) {
		case "rect": return {
			tool: "rect",
			color: t,
			rect: s
		};
		case "ellipse": return {
			tool: "ellipse",
			color: t,
			rect: s
		};
		case "blur-rect": return {
			tool: "blur-rect",
			rect: s
		};
		case "blur-ellipse": return {
			tool: "blur-ellipse",
			rect: s
		};
		default: return null;
	}
}
//#endregion
//#region src/features/annotations/annotation-editor.tsx
var O = "vifee-visual-feedback";
function k(t, n, r) {
	return n?.aborted ? Promise.resolve(null) : new Promise((n) => {
		let i = document.createElement("div");
		t.append(i), e(r((t) => {
			e(null, i), i.remove(), n(t);
		}), i);
	});
}
function A(e, t, n) {
	return k(t, n, (t) => /* @__PURE__ */ c(z, {
		image: e,
		signal: n,
		finish: t
	}));
}
function j(e, t, n) {
	let r = e.host;
	return r.setAttribute("data-vifee-annotating", ""), k(e, n, (e) => /* @__PURE__ */ c(B, {
		shapes: t,
		signal: n,
		finish: e
	})).finally(() => r.removeAttribute("data-vifee-annotating"));
}
var M = [
	{
		id: "arrow",
		label: o("Arrow", O)
	},
	{
		id: "rect",
		label: o("Rectangle", O)
	},
	{
		id: "ellipse",
		label: o("Ellipse", O)
	},
	{
		id: "text",
		label: o("Text", O)
	},
	{
		id: "blur-rect",
		label: o("Hide area", O)
	},
	{
		id: "blur-ellipse",
		label: o("Hide oval area", O)
	}
], N = {
	arrow: "arrow-up-right",
	rect: "square",
	ellipse: "circle",
	text: "type",
	"blur-rect": "blur-rect",
	"blur-ellipse": "blur-ellipse"
}, P = [
	"red",
	"yellow",
	"blue",
	"black"
], F = {
	red: o("Red", O),
	yellow: o("Yellow", O),
	blue: o("Blue", O),
	black: o("Black", O)
}, I = (e) => e === "blur-rect" || e === "blur-ellipse";
function L(e, t, n, a) {
	let o = i({
		busy: t,
		stopDrag: n,
		cancel: a
	});
	o.current = {
		busy: t,
		stopDrag: n,
		cancel: a
	}, r(() => {
		let t = (e) => {
			e.key !== "Escape" || o.current.busy.typing || (o.current.busy.dragging ? o.current.stopDrag() : o.current.cancel());
		}, n = () => o.current.cancel();
		return window.addEventListener("keydown", t), e?.addEventListener("abort", n, { once: !0 }), () => {
			window.removeEventListener("keydown", t), e?.removeEventListener("abort", n);
		};
	}, [e]);
}
function R({ tool: e, color: t, state: n, onTool: r, onColor: i, onState: a }) {
	return /* @__PURE__ */ c("div", {
		class: "vifee-annotation-editor__toolbar",
		children: [
			/* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__group",
				role: "group",
				"aria-label": o("Drawing tools", O),
				children: M.map(({ id: t, label: n }) => /* @__PURE__ */ c("button", {
					type: "button",
					class: "vifee-annotation-editor__tool",
					title: n,
					"aria-label": n,
					"aria-pressed": e === t,
					onClick: () => r(t),
					children: /* @__PURE__ */ c(l, {
						name: N[t],
						size: 16
					})
				}, t))
			}),
			!I(e) && /* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__group",
				role: "group",
				"aria-label": o("Color", O),
				children: P.map((e) => /* @__PURE__ */ c("span", {
					class: "vifee-annotation-editor__cell",
					children: /* @__PURE__ */ c("button", {
						type: "button",
						class: "vifee-annotation-editor__swatch",
						style: { background: y[e] },
						title: F[e],
						"aria-label": F[e],
						"aria-pressed": t === e,
						onClick: () => i(e)
					})
				}, e))
			}),
			/* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__group",
				children: [
					/* @__PURE__ */ c("button", {
						type: "button",
						class: "vifee-annotation-editor__tool",
						title: o("Undo", O),
						"aria-label": o("Undo", O),
						disabled: n.undoStack.length === 0,
						onClick: () => a(v),
						children: /* @__PURE__ */ c(l, {
							name: "undo",
							size: 16
						})
					}),
					/* @__PURE__ */ c("button", {
						type: "button",
						class: "vifee-annotation-editor__tool",
						title: o("Redo", O),
						"aria-label": o("Redo", O),
						disabled: n.redoStack.length === 0,
						onClick: () => a(m),
						children: /* @__PURE__ */ c(l, {
							name: "redo",
							size: 16
						})
					}),
					/* @__PURE__ */ c("button", {
						type: "button",
						class: "vifee-annotation-editor__tool",
						title: o("Clear annotations", O),
						"aria-label": o("Clear annotations", O),
						disabled: n.shapes.length === 0,
						onClick: () => a(p),
						children: /* @__PURE__ */ c(l, {
							name: "trash",
							size: 16
						})
					})
				]
			})
		]
	});
}
function z({ image: e, signal: a, finish: s }) {
	let [l, f] = t(ee), [m, h] = t("arrow"), [v, b] = t("red"), [x, k] = t(null), [A, j] = t(null), [M, N] = t({
		width: 0,
		height: 0
	}), [P, F] = t(!1), [I, z] = t(null), [B, te] = t(null), [H, U] = t(!1), W = i(null), G = i(null), K = i(null), q = n(() => URL.createObjectURL(e), [e]);
	r(() => () => URL.revokeObjectURL(q), [q]), r(() => {
		let t = !1, n = null;
		return createImageBitmap(e).then((e) => {
			if (t) {
				e.close();
				return;
			}
			n = e, W.current = e, F(!0);
		}).catch(() => {
			t || z(o("Could not open the image for editing.", O));
		}), () => {
			t = !0, n?.close(), W.current = null;
		};
	}, [e]), r(() => {
		let e = () => N({
			width: window.innerWidth,
			height: window.innerHeight
		});
		return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
	}, []), L(a, {
		typing: A !== null,
		dragging: x !== null
	}, () => k(null), () => s(null)), r(() => {
		let e = G.current, t = W.current;
		if (!e || !t || M.width <= 0 || M.height <= 0) return;
		let n = requestAnimationFrame(() => {
			let n = S(T(M, t), t), r = x ? D(m, v, x.start, x.current, n) : null, i = r ? [...l.shapes, r] : l.shapes;
			try {
				_(t, i, e);
			} catch {}
		});
		return () => cancelAnimationFrame(n);
	}, [
		P,
		l,
		x,
		m,
		v,
		M
	]);
	function J(e) {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	function ne(e) {
		let t = W.current;
		if (!t || M.width <= 0 || M.height <= 0) return;
		let n = D(m, v, e.start, e.current, S(T(M, t), t));
		n && f((e) => g(e, n));
	}
	function Y() {
		let e = A?.value.trim() ?? "", t = W.current;
		if (!A || !e || !t || M.width <= 0 || M.height <= 0) return null;
		let n = T(M, t);
		return {
			tool: "text",
			color: v,
			at: C(w(A.at, n), S(n, t)),
			value: e
		};
	}
	function X() {
		let e = Y();
		e && f((t) => g(t, e)), j(null);
	}
	async function re() {
		let e = W.current;
		if (!(!e || H)) {
			U(!0);
			try {
				let t = Y(), n = _(e, t ? [...l.shapes, t] : l.shapes), r = await u(n);
				if (!r) throw Error(o("Failed to save the annotated image.", O));
				s(r);
			} catch (e) {
				U(!1), te(e instanceof Error && e.message ? e.message : o("Failed to save the annotated image.", O));
			}
		}
	}
	let Z = I ?? B, Q = W.current, $ = Q && M.width > 0 && M.height > 0 ? T(M, Q) : null, ie = Q && $ ? E(Q.width, S($, Q)) : 7;
	return /* @__PURE__ */ c("div", {
		class: "vifee-annotation-editor",
		children: [
			/* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__stage",
				children: /* @__PURE__ */ c("div", {
					class: "vifee-annotation-editor__surface",
					style: $ ? {
						width: `${$.width}px`,
						height: `${$.height}px`
					} : void 0,
					onPointerDown: (e) => {
						if (!P || H || I || e.target.closest("button, input")) return;
						let t = J(e);
						if (X(), m === "text") {
							j({
								at: w(t, $ ?? M),
								value: ""
							});
							return;
						}
						e.currentTarget.setPointerCapture(e.pointerId), k({
							start: t,
							current: t
						});
					},
					onPointerMove: (e) => {
						k((t) => t ? {
							...t,
							current: J(e)
						} : null);
					},
					onPointerUp: (e) => {
						if (!x) return;
						let t = {
							...x,
							current: J(e)
						};
						k(null), ne(t);
					},
					onPointerCancel: () => {
						k(null);
					},
					onClick: () => K.current?.focus(),
					children: [
						/* @__PURE__ */ c("img", {
							class: "vifee-annotation-editor__base vifee-annotation-editor__base--contain",
							src: q,
							alt: o("Screenshot to annotate", O),
							draggable: !1
						}),
						/* @__PURE__ */ c("canvas", {
							ref: G,
							class: "vifee-annotation-editor__canvas"
						}),
						A && /* @__PURE__ */ c("input", {
							class: "vifee-annotation-editor__text",
							style: {
								left: `${w(A.at, $ ?? M).x}px`,
								top: `${Math.max(4, w(A.at, $ ?? M).y - ie - 6)}px`,
								color: y[v],
								fontSize: `${ie}px`
							},
							ref: K,
							value: A.value,
							"aria-label": o("Annotation text", O),
							onInput: (e) => j({
								...A,
								value: e.currentTarget.value
							}),
							onKeyDown: (e) => {
								e.key === "Escape" ? (e.stopPropagation(), j(null)) : e.key === "Enter" && (e.preventDefault(), X());
							}
						})
					]
				})
			}),
			/* @__PURE__ */ c(R, {
				tool: m,
				color: v,
				state: l,
				onTool: (e) => {
					X(), h(e);
				},
				onColor: b,
				onState: (e) => {
					f(e), e === p && j(null);
				}
			}),
			/* @__PURE__ */ c("div", {
				class: `vifee-annotation-editor__hint${Z ? " vifee-annotation-editor__hint--error" : ""}`,
				children: Z ?? `${d() ? o("Draw on the image to explain the issue.", O) : o("Draw on the image to explain the issue. Esc cancels.", O)} ${V()}`.trim()
			}),
			/* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__actions",
				children: [/* @__PURE__ */ c("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => s(null),
					children: o("Cancel", O)
				}), /* @__PURE__ */ c("button", {
					type: "button",
					class: "vifee-button vifee-button--primary",
					disabled: !P || H,
					onClick: () => void re(),
					children: o(H ? "Saving…" : "Done", O)
				})]
			})
		]
	});
}
function B({ shapes: e, signal: n, finish: s }) {
	let [l, u] = t(() => ({
		...ee(),
		shapes: e
	})), [f, m] = t("arrow"), [_, v] = t("red"), [x, S] = t(null), [C, w] = t(null), [, T] = t(0), E = i(null), k = i(null), A = {
		x: 1,
		y: 1
	};
	r(() => {
		let e = () => T((e) => e + 1);
		return window.addEventListener("scroll", e, !0), window.addEventListener("resize", e), () => {
			window.removeEventListener("scroll", e, !0), window.removeEventListener("resize", e);
		};
	}, []), L(n, {
		typing: C !== null,
		dragging: x !== null
	}, () => S(null), () => s(null)), r(() => {
		let e = E.current;
		if (!e) return;
		let t = requestAnimationFrame(() => {
			let t = x ? D(f, _, x.start, x.current, A) : null;
			a(e, t ? [...l.shapes, t] : l.shapes, h);
		});
		return () => cancelAnimationFrame(t);
	});
	let j = (e) => ({
		x: e.clientX + window.scrollX,
		y: e.clientY + window.scrollY
	});
	function M() {
		let e = C?.value.trim() ?? "";
		return C && e ? {
			tool: "text",
			color: _,
			at: C.at,
			value: e
		} : null;
	}
	function N() {
		let e = M();
		e && u((t) => g(t, e)), w(null);
	}
	let P = b(document.documentElement.clientWidth);
	return /* @__PURE__ */ c("div", {
		class: "vifee-annotation-editor vifee-annotation-editor--page",
		children: [
			/* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__stage",
				onPointerDown: (e) => {
					let t = j(e);
					if (N(), f === "text") {
						w({
							at: t,
							value: ""
						});
						return;
					}
					e.currentTarget.setPointerCapture(e.pointerId), S({
						start: t,
						current: t
					});
				},
				onPointerMove: (e) => {
					S((t) => t ? {
						...t,
						current: j(e)
					} : null);
				},
				onPointerUp: (e) => {
					if (!x) return;
					let t = D(f, _, x.start, j(e), A);
					S(null), t && u((e) => g(e, t));
				},
				onPointerCancel: () => S(null),
				onClick: () => k.current?.focus(),
				children: /* @__PURE__ */ c("canvas", {
					ref: E,
					class: "vifee-annotation-editor__canvas"
				})
			}),
			C && /* @__PURE__ */ c("input", {
				class: "vifee-annotation-editor__text",
				style: {
					left: `${C.at.x - window.scrollX}px`,
					top: `${Math.max(4, C.at.y - window.scrollY - P - 6)}px`,
					color: y[_],
					fontSize: `${P}px`
				},
				ref: k,
				value: C.value,
				"aria-label": o("Annotation text", O),
				onInput: (e) => w({
					...C,
					value: e.currentTarget.value
				}),
				onKeyDown: (e) => {
					e.key === "Escape" ? (e.stopPropagation(), w(null)) : e.key === "Enter" && (e.preventDefault(), N());
				}
			}),
			/* @__PURE__ */ c(R, {
				tool: f,
				color: _,
				state: l,
				onTool: (e) => {
					N(), m(e);
				},
				onColor: v,
				onState: (e) => {
					u(e), e === p && w(null);
				}
			}),
			/* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__hint",
				children: `${d() ? o("Draw on the page to explain the issue.", O) : o("Draw on the page to explain the issue. Esc cancels.", O)} ${V()}`.trim()
			}),
			/* @__PURE__ */ c("div", {
				class: "vifee-annotation-editor__actions",
				children: [/* @__PURE__ */ c("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => s(null),
					children: o("Cancel", O)
				}), /* @__PURE__ */ c("button", {
					type: "button",
					class: "vifee-button vifee-button--primary",
					onClick: () => {
						let e = M();
						s(e ? [...l.shapes, e] : l.shapes);
					},
					children: o("Done", O)
				})]
			})
		]
	});
}
function V() {
	let { maskFields: e, maskText: t } = s();
	return t && e ? o("Page text and form fields are hidden automatically.", O) : t ? o("Page text is hidden automatically.", O) : e ? o("Form fields are hidden automatically.", O) : "";
}
//#endregion
export { j as annotatePage, A as openAnnotationEditor };
