import { a as e, n as t, t as n } from "./icons-DOUpQQtC.js";
import { i as r, n as i, o as a, t as o } from "./hooks.module-D3JSSoiJ.js";
import { t as s } from "./i18n-BqCdTz5j.js";
import { n as c } from "./privacy-DiyIdotG.js";
import { t as l } from "./canvas-B0xeTW9-.js";
import { t as u } from "./pointer-KwNxvTuC.js";
//#region src/features/annotations/state.ts
var d = {
	red: "#dc2626",
	yellow: "#facc15",
	blue: "#2563eb",
	black: "#111827"
};
function f() {
	return {
		shapes: [],
		undoStack: [],
		redoStack: []
	};
}
function p(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	};
}
function m(e, t) {
	return {
		shapes: [...e.shapes, t],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: []
	};
}
function h(e) {
	return e.undoStack.length === 0 ? e : {
		shapes: e.undoStack[e.undoStack.length - 1],
		undoStack: e.undoStack.slice(0, -1),
		redoStack: [...e.redoStack, e.shapes]
	};
}
function ee(e) {
	return e.redoStack.length === 0 ? e : {
		shapes: e.redoStack[e.redoStack.length - 1],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: e.redoStack.slice(0, -1)
	};
}
function te(e) {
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
	for (let e of t) (e.tool === "blur-rect" || e.tool === "blur-ellipse") && b(i, e.rect, e.tool);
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
function b(e, t, n) {
	t.width <= 0 || t.height <= 0 || (e.save(), e.fillStyle = x, e.beginPath(), n === "blur-ellipse" ? e.ellipse(t.x + t.width / 2, t.y + t.height / 2, t.width / 2, t.height / 2, 0, 0, Math.PI * 2) : e.rect(t.x, t.y, t.width, t.height), e.fill(), e.restore());
}
var x = "#1f2937";
function S(e, t, n) {
	switch (n.tool) {
		case "arrow": {
			let r = v(t);
			e.save(), e.strokeStyle = d[n.color], e.fillStyle = d[n.color], e.lineWidth = r, e.lineCap = "round";
			let i = Math.atan2(n.to.y - n.from.y, n.to.x - n.from.x), a = Math.cos(i), o = Math.sin(i), s = Math.hypot(n.to.x - n.from.x, n.to.y - n.from.y), c = Math.min(r * 4, s * .8), l = n.to.x - c * a, u = n.to.y - c * o, f = c * Math.tan(Math.PI / 6);
			e.beginPath(), e.moveTo(n.from.x, n.from.y), e.lineTo(l, u), e.stroke(), e.beginPath(), e.moveTo(n.to.x, n.to.y), e.lineTo(l + f * -o, u + f * a), e.lineTo(l - f * -o, u - f * a), e.closePath(), e.fill(), e.restore();
			break;
		}
		case "rect":
			e.strokeStyle = d[n.color], e.lineWidth = v(t), e.strokeRect(n.rect.x, n.rect.y, n.rect.width, n.rect.height);
			break;
		case "ellipse":
			e.strokeStyle = d[n.color], e.lineWidth = v(t), e.beginPath(), e.ellipse(n.rect.x + n.rect.width / 2, n.rect.y + n.rect.height / 2, n.rect.width / 2, n.rect.height / 2, 0, 0, Math.PI * 2), e.stroke();
			break;
		case "text": e.font = y(t), e.fillStyle = d[n.color], e.fillText(n.value, n.at.x, n.at.y);
	}
}
//#endregion
//#region src/features/annotations/annotation-editor.tsx
var C = 2, w = "vifee-visual-feedback";
function T(n, r, i, a) {
	return new Promise((o) => {
		let s = document.createElement("div");
		r.append(s), e(/* @__PURE__ */ t(F, {
			image: n,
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
function ne(e, t) {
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
	let s = p(a, o);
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
		label: s("Hide area", w)
	},
	{
		id: "blur-ellipse",
		label: s("Hide oval area", w)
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
function F({ image: e, signal: c, native: p, finish: _ }) {
	let [v, y] = r(f), [b, x] = r("arrow"), [S, C] = r("red"), [T, F] = r(null), [L, R] = r(null), [z, re] = r({
		width: 0,
		height: 0
	}), [B, ie] = r(!1), [V, ae] = r(null), [oe, se] = r(null), [H, U] = r(!1), W = o(null), G = o(null), K = o({
		typing: null,
		draft: null
	});
	K.current = {
		typing: L,
		draft: T
	};
	let q = o(_);
	q.current = _;
	let J = i(() => URL.createObjectURL(e), [e]);
	a(() => () => URL.revokeObjectURL(J), [J]), a(() => {
		let t = !1, n = null;
		return createImageBitmap(e).then((e) => {
			if (t) {
				e.close();
				return;
			}
			n = e, W.current = e, ie(!0);
		}).catch(() => {
			t || ae(s("Could not open the image for editing.", w));
		}), () => {
			t = !0, n?.close(), W.current = null;
		};
	}, [e]), a(() => {
		let e = () => re({
			width: window.innerWidth,
			height: window.innerHeight
		});
		return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
	}, []), a(() => {
		let e = (e) => {
			if (e.key === "Escape" && !K.current.typing) {
				if (K.current.draft) {
					F(null);
					return;
				}
				q.current(null);
			}
		}, t = () => q.current(null);
		return window.addEventListener("keydown", e), c?.addEventListener("abort", t, { once: !0 }), () => {
			window.removeEventListener("keydown", e), c?.removeEventListener("abort", t);
		};
	}, [c]), a(() => {
		let e = G.current, t = W.current;
		if (!e || !t || z.width <= 0 || z.height <= 0) return;
		let n = requestAnimationFrame(() => {
			let n = E(k(z, t, p), t), r = T ? A(b, S, T.start, T.current, n) : null, i = r ? [...v.shapes, r] : v.shapes;
			try {
				g(t, i, e);
			} catch {}
		});
		return () => cancelAnimationFrame(n);
	}, [
		B,
		v,
		T,
		b,
		S,
		z
	]);
	function Y(e) {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	function ce(e) {
		let t = W.current;
		if (!t || z.width <= 0 || z.height <= 0) return;
		let n = A(b, S, e.start, e.current, E(k(z, t, p), t));
		n && y((e) => m(e, n));
	}
	function le() {
		let e = L?.value.trim() ?? "", t = W.current;
		if (!L || !e || !t || z.width <= 0 || z.height <= 0) {
			R(null);
			return;
		}
		let n = k(z, t, p), r = D(O(L.at, n), E(n, t));
		y((t) => m(t, {
			tool: "text",
			color: S,
			at: r,
			value: e
		})), R(null);
	}
	async function ue() {
		let e = W.current;
		if (!(!e || H)) {
			U(!0);
			try {
				let t = g(e, v.shapes), n = await l(t, "image/webp", .86) ?? await l(t, "image/png");
				if (!n) throw Error(s("Failed to save the annotated image.", w));
				_(n);
			} catch (e) {
				U(!1), se(e instanceof Error && e.message ? e.message : s("Failed to save the annotated image.", w));
			}
		}
	}
	let de = b === "blur-rect" || b === "blur-ellipse", X = V ?? oe, Z = W.current, Q = Z && z.width > 0 && z.height > 0 ? k(z, Z, p) : null, $ = Z && Q ? ne(Z.width, E(Q, Z)) : 7;
	return /* @__PURE__ */ t("div", {
		class: "vifee-annotation-editor",
		children: [
			/* @__PURE__ */ t("div", {
				class: "vifee-annotation-editor__stage",
				children: /* @__PURE__ */ t("div", {
					class: "vifee-annotation-editor__surface",
					style: Q ? {
						width: `${Q.width}px`,
						height: `${Q.height}px`
					} : void 0,
					onPointerDown: (e) => {
						if (!B || H || V || e.target.closest("button, input")) return;
						let t = Y(e);
						if (R(null), b === "text") {
							R({
								at: O(t, Q ?? z),
								value: ""
							});
							return;
						}
						e.currentTarget.setPointerCapture(e.pointerId), F({
							start: t,
							current: t
						});
					},
					onPointerMove: (e) => {
						F((t) => t ? {
							...t,
							current: Y(e)
						} : null);
					},
					onPointerUp: (e) => {
						if (!T) return;
						let t = {
							...T,
							current: Y(e)
						};
						F(null), ce(t);
					},
					onPointerCancel: () => {
						F(null);
					},
					children: [
						/* @__PURE__ */ t("img", {
							class: "vifee-annotation-editor__base vifee-annotation-editor__base--contain",
							src: J,
							alt: s("Screenshot to annotate", w),
							draggable: !1
						}),
						/* @__PURE__ */ t("canvas", {
							ref: G,
							class: "vifee-annotation-editor__canvas"
						}),
						L && /* @__PURE__ */ t("input", {
							class: "vifee-annotation-editor__text",
							style: {
								left: `${O(L.at, Q ?? z).x}px`,
								top: `${Math.max(4, O(L.at, Q ?? z).y - $ - 6)}px`,
								color: d[S],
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
								e.key === "Escape" ? (e.stopPropagation(), R(null)) : e.key === "Enter" && (e.preventDefault(), le());
							}
						})
					]
				})
			}),
			/* @__PURE__ */ t("div", {
				class: "vifee-annotation-editor__toolbar",
				children: [
					/* @__PURE__ */ t("div", {
						class: "vifee-annotation-editor__group",
						role: "group",
						"aria-label": s("Drawing tools", w),
						children: j.map(({ id: e, label: r }) => /* @__PURE__ */ t("button", {
							type: "button",
							class: "vifee-annotation-editor__tool",
							title: r,
							"aria-label": r,
							"aria-pressed": b === e,
							onClick: () => {
								x(e), R(null);
							},
							children: /* @__PURE__ */ t(n, {
								name: M[e],
								size: 16
							})
						}, e))
					}),
					!de && /* @__PURE__ */ t("div", {
						class: "vifee-annotation-editor__group",
						role: "group",
						"aria-label": s("Color", w),
						children: N.map((e) => /* @__PURE__ */ t("span", {
							class: "vifee-annotation-editor__cell",
							children: /* @__PURE__ */ t("button", {
								type: "button",
								class: "vifee-annotation-editor__swatch",
								style: { background: d[e] },
								title: P[e],
								"aria-label": P[e],
								"aria-pressed": S === e,
								onClick: () => C(e)
							})
						}, e))
					}),
					/* @__PURE__ */ t("div", {
						class: "vifee-annotation-editor__group",
						children: [
							/* @__PURE__ */ t("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Undo", w),
								"aria-label": s("Undo", w),
								disabled: v.undoStack.length === 0,
								onClick: () => y(h),
								children: /* @__PURE__ */ t(n, {
									name: "undo",
									size: 16
								})
							}),
							/* @__PURE__ */ t("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Redo", w),
								"aria-label": s("Redo", w),
								disabled: v.redoStack.length === 0,
								onClick: () => y(ee),
								children: /* @__PURE__ */ t(n, {
									name: "redo",
									size: 16
								})
							}),
							/* @__PURE__ */ t("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Clear annotations", w),
								"aria-label": s("Clear annotations", w),
								disabled: v.shapes.length === 0,
								onClick: () => {
									y(te), R(null);
								},
								children: /* @__PURE__ */ t(n, {
									name: "trash",
									size: 16
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ t("div", {
				class: `vifee-annotation-editor__hint${X ? " vifee-annotation-editor__hint--error" : ""}`,
				children: X ?? `${u() ? s("Draw on the image to explain the issue.", w) : s("Draw on the image to explain the issue. Esc cancels.", w)} ${I()}`.trim()
			}),
			/* @__PURE__ */ t("div", {
				class: "vifee-annotation-editor__actions",
				children: [/* @__PURE__ */ t("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => _(null),
					children: s("Cancel", w)
				}), /* @__PURE__ */ t("button", {
					type: "button",
					class: "vifee-button vifee-button--primary",
					disabled: !B || H,
					onClick: () => void ue(),
					children: s(H ? "Saving…" : "Done", w)
				})]
			})
		]
	});
}
function I() {
	let { maskFields: e, maskText: t } = c();
	return t && e ? s("Page text and form fields are hidden automatically.", w) : t ? s("Page text is hidden automatically.", w) : e ? s("Form fields are hidden automatically.", w) : "";
}
//#endregion
export { E as bitmapScale, T as openAnnotationEditor };
