import { d as e, i as t, n, o as r, r as i, s as a, t as o } from "./icons-DaDMbNWK.js";
import { t as s } from "./i18n-BqCdTz5j.js";
import { t as c } from "./canvas-B0xeTW9-.js";
import { t as l } from "./pointer-KwNxvTuC.js";
//#region src/features/annotations/state.ts
var u = {
	red: "#dc2626",
	yellow: "#facc15",
	blue: "#2563eb",
	black: "#111827"
};
function d() {
	return {
		shapes: [],
		undoStack: [],
		redoStack: []
	};
}
function f(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	};
}
function p(e, t) {
	return {
		shapes: [...e.shapes, t],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: []
	};
}
function m(e) {
	return e.undoStack.length === 0 ? e : {
		shapes: e.undoStack[e.undoStack.length - 1],
		undoStack: e.undoStack.slice(0, -1),
		redoStack: [...e.redoStack, e.shapes]
	};
}
function h(e) {
	return e.redoStack.length === 0 ? e : {
		shapes: e.redoStack[e.redoStack.length - 1],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: e.redoStack.slice(0, -1)
	};
}
function ee(e) {
	return {
		shapes: [],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: []
	};
}
//#endregion
//#region src/features/annotations/rasterize.ts
function g(e, t, n) {
	let r = n ?? document.createElement("canvas");
	r.width !== e.width && (r.width = e.width), r.height !== e.height && (r.height = e.height);
	let i = _(r);
	i.clearRect(0, 0, e.width, e.height), i.drawImage(e, 0, 0);
	for (let e of t) (e.tool === "blur-rect" || e.tool === "blur-ellipse") && x(r, i, e.rect, e.tool);
	for (let n of t) n.tool !== "blur-rect" && n.tool !== "blur-ellipse" && S(i, e.width, n);
	return r;
}
function _(e) {
	let t = e.getContext("2d");
	if (!t) throw Error("Canvas 2D context is unavailable");
	return t;
}
function v(e) {
	return Math.max(2, Math.round(e / 300));
}
function y(e) {
	return `${Math.max(7, Math.round(e / 80))}px system-ui, sans-serif`;
}
var b = null;
function x(e, t, n, r) {
	if (n.width <= 0 || n.height <= 0) return;
	let i = Math.max(4, Math.round(Math.min(n.width, n.height) / 10)), a = b ??= document.createElement("canvas");
	a.width = Math.ceil(n.width / i), a.height = Math.ceil(n.height / i), _(a).drawImage(e, n.x, n.y, n.width, n.height, 0, 0, a.width, a.height), t.save(), t.beginPath(), r === "blur-ellipse" ? t.ellipse(n.x + n.width / 2, n.y + n.height / 2, n.width / 2, n.height / 2, 0, 0, Math.PI * 2) : t.rect(n.x, n.y, n.width, n.height), t.clip(), t.imageSmoothingEnabled = !1, t.drawImage(a, n.x, n.y, n.width, n.height), t.restore();
}
function S(e, t, n) {
	switch (n.tool) {
		case "arrow": {
			let r = v(t);
			e.save(), e.strokeStyle = u[n.color], e.fillStyle = u[n.color], e.lineWidth = r, e.lineCap = "round";
			let i = Math.atan2(n.to.y - n.from.y, n.to.x - n.from.x), a = Math.cos(i), o = Math.sin(i), s = Math.hypot(n.to.x - n.from.x, n.to.y - n.from.y), c = Math.min(r * 4, s * .8), l = n.to.x - c * a, d = n.to.y - c * o, f = c * Math.tan(Math.PI / 6);
			e.beginPath(), e.moveTo(n.from.x, n.from.y), e.lineTo(l, d), e.stroke(), e.beginPath(), e.moveTo(n.to.x, n.to.y), e.lineTo(l + f * -o, d + f * a), e.lineTo(l - f * -o, d - f * a), e.closePath(), e.fill(), e.restore();
			break;
		}
		case "rect":
			e.strokeStyle = u[n.color], e.lineWidth = v(t), e.strokeRect(n.rect.x, n.rect.y, n.rect.width, n.rect.height);
			break;
		case "ellipse":
			e.strokeStyle = u[n.color], e.lineWidth = v(t), e.beginPath(), e.ellipse(n.rect.x + n.rect.width / 2, n.rect.y + n.rect.height / 2, n.rect.width / 2, n.rect.height / 2, 0, 0, Math.PI * 2), e.stroke();
			break;
		case "text": e.font = y(t), e.fillStyle = u[n.color], e.fillText(n.value, n.at.x, n.at.y);
	}
}
//#endregion
//#region src/features/annotations/annotation-editor.tsx
var C = 2, w = "vifee-visual-feedback";
function T(t, r, i, a) {
	return new Promise((o) => {
		let s = document.createElement("div");
		r.append(s), e(/* @__PURE__ */ n(F, {
			image: t,
			signal: i,
			native: a,
			finish: (t) => {
				e(null, s), s.remove(), o(t);
			}
		}), s);
	});
}
function E(e, t) {
	return {
		x: e.width > 0 ? t.width / e.width : 1,
		y: e.height > 0 ? t.height / e.height : 1
	};
}
function D(e, t) {
	return {
		x: e.x * t.x,
		y: e.y * t.y
	};
}
function O(e, t) {
	return {
		x: Math.min(Math.max(e.x, 8), Math.max(8, t.width - 8)),
		y: Math.min(Math.max(e.y, 8), Math.max(8, t.height - 8))
	};
}
function k(e, t, n) {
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
function te(e, t) {
	return Math.max(7, Math.round(e / 80)) / (t.y > 0 ? t.y : 1);
}
function A(e, t, n, r, i) {
	let a = D(n, i), o = D(r, i);
	if (e === "arrow") return Math.hypot(o.x - a.x, o.y - a.y) < C ? null : {
		tool: "arrow",
		color: t,
		from: a,
		to: o
	};
	if (e === "text") return null;
	let s = f(a, o);
	if (s.width < C || s.height < C) return null;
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
var j = [
	{
		id: "arrow",
		label: s("Arrow", w)
	},
	{
		id: "rect",
		label: s("Rectangle", w)
	},
	{
		id: "ellipse",
		label: s("Ellipse", w)
	},
	{
		id: "text",
		label: s("Text", w)
	},
	{
		id: "blur-rect",
		label: s("Blur rectangle", w)
	},
	{
		id: "blur-ellipse",
		label: s("Blur ellipse", w)
	}
], M = {
	arrow: "arrow-up-right",
	rect: "square",
	ellipse: "circle",
	text: "type",
	"blur-rect": "blur-rect",
	"blur-ellipse": "blur-ellipse"
}, N = [
	"red",
	"yellow",
	"blue",
	"black"
], P = {
	red: s("Red", w),
	yellow: s("Yellow", w),
	blue: s("Blue", w),
	black: s("Black", w)
};
function F({ image: e, signal: f, native: _, finish: v }) {
	let [y, b] = r(d), [x, S] = r("arrow"), [C, T] = r("red"), [F, I] = r(null), [L, R] = r(null), [z, ne] = r({
		width: 0,
		height: 0
	}), [B, re] = r(!1), [V, ie] = r(null), [ae, oe] = r(null), [H, U] = r(!1), W = i(null), G = i(null), K = i({
		typing: null,
		draft: null
	});
	K.current = {
		typing: L,
		draft: F
	};
	let q = i(v);
	q.current = v;
	let J = t(() => URL.createObjectURL(e), [e]);
	a(() => () => URL.revokeObjectURL(J), [J]), a(() => {
		let t = !1, n = null;
		return createImageBitmap(e).then((e) => {
			if (t) {
				e.close();
				return;
			}
			n = e, W.current = e, re(!0);
		}).catch(() => {
			t || ie(s("Could not open the image for editing.", w));
		}), () => {
			t = !0, n?.close(), W.current = null;
		};
	}, [e]), a(() => {
		let e = () => ne({
			width: window.innerWidth,
			height: window.innerHeight
		});
		return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
	}, []), a(() => {
		let e = (e) => {
			if (e.key === "Escape" && !K.current.typing) {
				if (K.current.draft) {
					I(null);
					return;
				}
				q.current(null);
			}
		}, t = () => q.current(null);
		return window.addEventListener("keydown", e), f?.addEventListener("abort", t, { once: !0 }), () => {
			window.removeEventListener("keydown", e), f?.removeEventListener("abort", t);
		};
	}, [f]), a(() => {
		let e = G.current, t = W.current;
		if (!e || !t || z.width <= 0 || z.height <= 0) return;
		let n = requestAnimationFrame(() => {
			let n = E(k(z, t, _), t), r = F ? A(x, C, F.start, F.current, n) : null, i = r ? [...y.shapes, r] : y.shapes;
			try {
				g(t, i, e);
			} catch {}
		});
		return () => cancelAnimationFrame(n);
	}, [
		B,
		y,
		F,
		x,
		C,
		z
	]);
	function Y(e) {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	function se(e) {
		let t = W.current;
		if (!t || z.width <= 0 || z.height <= 0) return;
		let n = A(x, C, e.start, e.current, E(k(z, t, _), t));
		n && b((e) => p(e, n));
	}
	function ce() {
		let e = L?.value.trim() ?? "", t = W.current;
		if (!L || !e || !t || z.width <= 0 || z.height <= 0) {
			R(null);
			return;
		}
		let n = k(z, t, _), r = D(O(L.at, n), E(n, t));
		b((t) => p(t, {
			tool: "text",
			color: C,
			at: r,
			value: e
		})), R(null);
	}
	async function le() {
		let e = W.current;
		if (!(!e || H)) {
			U(!0);
			try {
				let t = g(e, y.shapes), n = await c(t, "image/webp", .86) ?? await c(t, "image/png");
				if (!n) throw Error(s("Failed to save the annotated image.", w));
				v(n);
			} catch (e) {
				U(!1), oe(e instanceof Error && e.message ? e.message : s("Failed to save the annotated image.", w));
			}
		}
	}
	let ue = x === "blur-rect" || x === "blur-ellipse", X = V ?? ae, Z = W.current, Q = Z && z.width > 0 && z.height > 0 ? k(z, Z, _) : null, $ = Z && Q ? te(Z.width, E(Q, Z)) : 7;
	return /* @__PURE__ */ n("div", {
		class: "vifee-annotation-editor",
		children: [
			/* @__PURE__ */ n("div", {
				class: "vifee-annotation-editor__stage",
				children: /* @__PURE__ */ n("div", {
					class: "vifee-annotation-editor__surface",
					style: Q ? {
						width: `${Q.width}px`,
						height: `${Q.height}px`
					} : void 0,
					onPointerDown: (e) => {
						if (!B || H || V || e.target.closest("button, input")) return;
						let t = Y(e);
						if (R(null), x === "text") {
							R({
								at: O(t, Q ?? z),
								value: ""
							});
							return;
						}
						e.currentTarget.setPointerCapture(e.pointerId), I({
							start: t,
							current: t
						});
					},
					onPointerMove: (e) => {
						I((t) => t ? {
							...t,
							current: Y(e)
						} : null);
					},
					onPointerUp: (e) => {
						if (!F) return;
						let t = {
							...F,
							current: Y(e)
						};
						I(null), se(t);
					},
					onPointerCancel: () => {
						I(null);
					},
					children: [
						/* @__PURE__ */ n("img", {
							class: "vifee-annotation-editor__base vifee-annotation-editor__base--contain",
							src: J,
							alt: s("Screenshot to annotate", w),
							draggable: !1
						}),
						/* @__PURE__ */ n("canvas", {
							ref: G,
							class: "vifee-annotation-editor__canvas"
						}),
						L && /* @__PURE__ */ n("input", {
							class: "vifee-annotation-editor__text",
							style: {
								left: `${O(L.at, Q ?? z).x}px`,
								top: `${Math.max(4, O(L.at, Q ?? z).y - $ - 6)}px`,
								color: u[C],
								fontSize: `${$}px`
							},
							value: L.value,
							autoFocus: !0,
							"aria-label": s("Annotation text", w),
							onInput: (e) => R({
								...L,
								value: e.currentTarget.value
							}),
							onKeyDown: (e) => {
								e.key === "Escape" ? (e.stopPropagation(), R(null)) : e.key === "Enter" && (e.preventDefault(), ce());
							}
						})
					]
				})
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-annotation-editor__toolbar",
				children: [
					/* @__PURE__ */ n("div", {
						class: "vifee-annotation-editor__group",
						role: "group",
						"aria-label": s("Drawing tools", w),
						children: j.map(({ id: e, label: t }) => /* @__PURE__ */ n("button", {
							type: "button",
							class: "vifee-annotation-editor__tool",
							title: t,
							"aria-label": t,
							"aria-pressed": x === e,
							onClick: () => {
								S(e), R(null);
							},
							children: /* @__PURE__ */ n(o, {
								name: M[e],
								size: 16
							})
						}, e))
					}),
					!ue && /* @__PURE__ */ n("div", {
						class: "vifee-annotation-editor__group",
						role: "group",
						"aria-label": s("Color", w),
						children: N.map((e) => /* @__PURE__ */ n("span", {
							class: "vifee-annotation-editor__cell",
							children: /* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__swatch",
								style: { background: u[e] },
								title: P[e],
								"aria-label": P[e],
								"aria-pressed": C === e,
								onClick: () => T(e)
							})
						}, e))
					}),
					/* @__PURE__ */ n("div", {
						class: "vifee-annotation-editor__group",
						children: [
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Undo", w),
								"aria-label": s("Undo", w),
								disabled: y.undoStack.length === 0,
								onClick: () => b(m),
								children: /* @__PURE__ */ n(o, {
									name: "undo",
									size: 16
								})
							}),
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Redo", w),
								"aria-label": s("Redo", w),
								disabled: y.redoStack.length === 0,
								onClick: () => b(h),
								children: /* @__PURE__ */ n(o, {
									name: "redo",
									size: 16
								})
							}),
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Clear annotations", w),
								"aria-label": s("Clear annotations", w),
								disabled: y.shapes.length === 0,
								onClick: () => {
									b(ee), R(null);
								},
								children: /* @__PURE__ */ n(o, {
									name: "trash",
									size: 16
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ n("div", {
				class: `vifee-annotation-editor__hint${X ? " vifee-annotation-editor__hint--error" : ""}`,
				children: X ?? (l() ? s("Draw on the image to explain the issue.", w) : s("Draw on the image to explain the issue. Esc cancels.", w))
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-annotation-editor__actions",
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => v(null),
					children: s("Cancel", w)
				}), /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button vifee-button--primary",
					disabled: !B || H,
					onClick: () => void le(),
					children: s(H ? "Saving…" : "Done", w)
				})]
			})
		]
	});
}
//#endregion
export { E as bitmapScale, T as openAnnotationEditor };
