import { d as e, i as t, n, o as r, r as i, s as a, t as o } from "./icons-DaDMbNWK.js";
import { t as s } from "./i18n-BqCdTz5j.js";
import { t as c } from "./canvas-B0xeTW9-.js";
//#region src/features/annotations/state.ts
var l = {
	red: "#dc2626",
	yellow: "#facc15",
	blue: "#2563eb",
	black: "#111827"
};
function u() {
	return {
		shapes: [],
		undoStack: [],
		redoStack: []
	};
}
function d(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	};
}
function f(e, t) {
	return {
		shapes: [...e.shapes, t],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: []
	};
}
function p(e) {
	return e.undoStack.length === 0 ? e : {
		shapes: e.undoStack[e.undoStack.length - 1],
		undoStack: e.undoStack.slice(0, -1),
		redoStack: [...e.redoStack, e.shapes]
	};
}
function m(e) {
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
function h(e, t) {
	let n = document.createElement("canvas");
	n.width = e.width, n.height = e.height;
	let r = g(n);
	r.drawImage(e, 0, 0);
	for (let e of t) (e.tool === "blur-rect" || e.tool === "blur-ellipse") && y(n, r, e.rect, e.tool);
	for (let n of t) n.tool !== "blur-rect" && n.tool !== "blur-ellipse" && b(r, e.width, n);
	return n;
}
function g(e) {
	let t = e.getContext("2d");
	if (!t) throw Error("Canvas 2D context is unavailable");
	return t;
}
function _(e) {
	return Math.max(2, Math.round(e / 300));
}
function v(e) {
	return `${Math.max(7, Math.round(e / 80))}px system-ui, sans-serif`;
}
function y(e, t, n, r) {
	if (n.width <= 0 || n.height <= 0) return;
	let i = Math.max(4, Math.round(Math.min(n.width, n.height) / 10)), a = document.createElement("canvas");
	a.width = Math.ceil(n.width / i), a.height = Math.ceil(n.height / i), g(a).drawImage(e, n.x, n.y, n.width, n.height, 0, 0, a.width, a.height), t.save(), t.beginPath(), r === "blur-ellipse" ? t.ellipse(n.x + n.width / 2, n.y + n.height / 2, n.width / 2, n.height / 2, 0, 0, Math.PI * 2) : t.rect(n.x, n.y, n.width, n.height), t.clip(), t.imageSmoothingEnabled = !1, t.drawImage(a, n.x, n.y, n.width, n.height), t.restore();
}
function b(e, t, n) {
	switch (n.tool) {
		case "arrow": {
			let r = _(t);
			e.save(), e.strokeStyle = l[n.color], e.fillStyle = l[n.color], e.lineWidth = r, e.lineCap = "round";
			let i = Math.atan2(n.to.y - n.from.y, n.to.x - n.from.x), a = Math.cos(i), o = Math.sin(i), s = Math.hypot(n.to.x - n.from.x, n.to.y - n.from.y), c = Math.min(r * 4, s * .8), u = n.to.x - c * a, d = n.to.y - c * o, f = c * Math.tan(Math.PI / 6);
			e.beginPath(), e.moveTo(n.from.x, n.from.y), e.lineTo(u, d), e.stroke(), e.beginPath(), e.moveTo(n.to.x, n.to.y), e.lineTo(u + f * -o, d + f * a), e.lineTo(u - f * -o, d - f * a), e.closePath(), e.fill(), e.restore();
			break;
		}
		case "rect":
			e.strokeStyle = l[n.color], e.lineWidth = _(t), e.strokeRect(n.rect.x, n.rect.y, n.rect.width, n.rect.height);
			break;
		case "ellipse":
			e.strokeStyle = l[n.color], e.lineWidth = _(t), e.beginPath(), e.ellipse(n.rect.x + n.rect.width / 2, n.rect.y + n.rect.height / 2, n.rect.width / 2, n.rect.height / 2, 0, 0, Math.PI * 2), e.stroke();
			break;
		case "text": e.font = v(t), e.fillStyle = l[n.color], e.fillText(n.value, n.at.x, n.at.y);
	}
}
//#endregion
//#region src/features/annotations/annotation-editor.tsx
var x = 2, S = "vifee-visual-feedback";
function C(t, r, i, a) {
	return new Promise((o) => {
		let s = document.createElement("div");
		r.append(s), e(/* @__PURE__ */ n(M, {
			image: t,
			signal: i,
			native: a,
			finish: (t) => {
				e(null, s), s.remove(), o(t);
			}
		}), s);
	});
}
function w(e, t) {
	return {
		x: e.width > 0 ? t.width / e.width : 1,
		y: e.height > 0 ? t.height / e.height : 1
	};
}
function T(e, t) {
	return {
		x: e.x * t.x,
		y: e.y * t.y
	};
}
function E(e, t) {
	return {
		x: Math.min(Math.max(e.x, 8), Math.max(8, t.width - 8)),
		y: Math.min(Math.max(e.y, 8), Math.max(8, t.height - 8))
	};
}
function D(e, t, n) {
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
function O(e, t) {
	return Math.max(7, Math.round(e / 80)) / (t.y > 0 ? t.y : 1);
}
function k(e, t, n, r, i) {
	let a = T(n, i), o = T(r, i);
	if (e === "arrow") return Math.hypot(o.x - a.x, o.y - a.y) < x ? null : {
		tool: "arrow",
		color: t,
		from: a,
		to: o
	};
	if (e === "text") return null;
	let s = d(a, o);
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
var A = [
	{
		id: "arrow",
		label: s("Arrow", S)
	},
	{
		id: "rect",
		label: s("Rectangle", S)
	},
	{
		id: "ellipse",
		label: s("Ellipse", S)
	},
	{
		id: "text",
		label: s("Text", S)
	},
	{
		id: "blur-rect",
		label: s("Blur rectangle", S)
	},
	{
		id: "blur-ellipse",
		label: s("Blur ellipse", S)
	}
], te = {
	arrow: "arrow-up-right",
	rect: "square",
	ellipse: "circle",
	text: "type",
	"blur-rect": "blur-rect",
	"blur-ellipse": "blur-ellipse"
}, ne = [
	"red",
	"yellow",
	"blue",
	"black"
], j = {
	red: s("Red", S),
	yellow: s("Yellow", S),
	blue: s("Blue", S),
	black: s("Black", S)
};
function M({ image: e, signal: d, native: g, finish: _ }) {
	let [v, y] = r(u), [b, x] = r("arrow"), [C, M] = r("red"), [N, P] = r(null), [F, I] = r(null), [L, R] = r({
		width: 0,
		height: 0
	}), [z, re] = r(!1), [B, ie] = r(null), [ae, oe] = r(null), [V, H] = r(!1), U = i(null), W = i(null), G = i({
		typing: null,
		draft: null
	});
	G.current = {
		typing: F,
		draft: N
	};
	let K = i(_);
	K.current = _;
	let q = t(() => URL.createObjectURL(e), [e]);
	a(() => () => URL.revokeObjectURL(q), [q]), a(() => {
		let t = !1, n = null;
		return createImageBitmap(e).then((e) => {
			if (t) {
				e.close();
				return;
			}
			n = e, U.current = e, re(!0);
		}).catch(() => {
			t || ie(s("Could not open the image for editing.", S));
		}), () => {
			t = !0, n?.close(), U.current = null;
		};
	}, [e]), a(() => {
		let e = () => R({
			width: window.innerWidth,
			height: window.innerHeight
		});
		return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
	}, []), a(() => {
		let e = (e) => {
			if (e.key === "Escape" && !G.current.typing) {
				if (G.current.draft) {
					P(null);
					return;
				}
				K.current(null);
			}
		}, t = () => K.current(null);
		return window.addEventListener("keydown", e), d?.addEventListener("abort", t, { once: !0 }), () => {
			window.removeEventListener("keydown", e), d?.removeEventListener("abort", t);
		};
	}, [d]), a(() => {
		let e = W.current, t = U.current;
		if (!e || !t || L.width <= 0 || L.height <= 0) return;
		let n = requestAnimationFrame(() => {
			e.width = t.width, e.height = t.height;
			let n = e.getContext("2d");
			if (!n) return;
			let r = w(D(L, t, g), t), i = N ? k(b, C, N.start, N.current, r) : null, a = i ? [...v.shapes, i] : v.shapes;
			n.drawImage(h(t, a), 0, 0);
		});
		return () => cancelAnimationFrame(n);
	}, [
		z,
		v,
		N,
		b,
		C,
		L
	]);
	function J(e) {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	function se(e) {
		let t = U.current;
		if (!t || L.width <= 0 || L.height <= 0) return;
		let n = k(b, C, e.start, e.current, w(D(L, t, g), t));
		n && y((e) => f(e, n));
	}
	function ce() {
		let e = F?.value.trim() ?? "", t = U.current;
		if (!F || !e || !t || L.width <= 0 || L.height <= 0) {
			I(null);
			return;
		}
		let n = D(L, t, g), r = T(E(F.at, n), w(n, t));
		y((t) => f(t, {
			tool: "text",
			color: C,
			at: r,
			value: e
		})), I(null);
	}
	async function Y() {
		let e = U.current;
		if (!(!e || V)) {
			H(!0);
			try {
				let t = h(e, v.shapes), n = await c(t, "image/webp", .86) ?? await c(t, "image/png");
				if (!n) throw Error(s("Failed to save the annotated image.", S));
				_(n);
			} catch (e) {
				H(!1), oe(e instanceof Error && e.message ? e.message : s("Failed to save the annotated image.", S));
			}
		}
	}
	let le = b === "blur-rect" || b === "blur-ellipse", X = B ?? ae, Z = U.current, Q = Z && L.width > 0 && L.height > 0 ? D(L, Z, g) : null, $ = Z && Q ? O(Z.width, w(Q, Z)) : 7;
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
						if (!z || V || B || e.target.closest("button, input")) return;
						let t = J(e);
						if (I(null), b === "text") {
							I({
								at: E(t, Q ?? L),
								value: ""
							});
							return;
						}
						e.currentTarget.setPointerCapture(e.pointerId), P({
							start: t,
							current: t
						});
					},
					onPointerMove: (e) => {
						P((t) => t ? {
							...t,
							current: J(e)
						} : null);
					},
					onPointerUp: (e) => {
						if (!N) return;
						let t = {
							...N,
							current: J(e)
						};
						P(null), se(t);
					},
					onPointerCancel: () => {
						P(null);
					},
					children: [
						/* @__PURE__ */ n("img", {
							class: "vifee-annotation-editor__base vifee-annotation-editor__base--contain",
							src: q,
							alt: s("Screenshot to annotate", S),
							draggable: !1
						}),
						/* @__PURE__ */ n("canvas", {
							ref: W,
							class: "vifee-annotation-editor__canvas"
						}),
						F && /* @__PURE__ */ n("input", {
							class: "vifee-annotation-editor__text",
							style: {
								left: `${E(F.at, Q ?? L).x}px`,
								top: `${Math.max(4, E(F.at, Q ?? L).y - $ - 6)}px`,
								color: l[C],
								fontSize: `${$}px`
							},
							value: F.value,
							autoFocus: !0,
							"aria-label": s("Annotation text", S),
							onInput: (e) => I({
								...F,
								value: e.currentTarget.value
							}),
							onKeyDown: (e) => {
								e.key === "Escape" ? (e.stopPropagation(), I(null)) : e.key === "Enter" && (e.preventDefault(), ce());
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
						"aria-label": s("Drawing tools", S),
						children: A.map(({ id: e, label: t }) => /* @__PURE__ */ n("button", {
							type: "button",
							class: "vifee-annotation-editor__tool",
							title: t,
							"aria-label": t,
							"aria-pressed": b === e,
							onClick: () => {
								x(e), I(null);
							},
							children: /* @__PURE__ */ n(o, {
								name: te[e],
								size: 16
							})
						}, e))
					}),
					!le && /* @__PURE__ */ n("div", {
						class: "vifee-annotation-editor__group",
						role: "group",
						"aria-label": s("Color", S),
						children: ne.map((e) => /* @__PURE__ */ n("span", {
							class: "vifee-annotation-editor__cell",
							children: /* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__swatch",
								style: { background: l[e] },
								title: j[e],
								"aria-label": j[e],
								"aria-pressed": C === e,
								onClick: () => M(e)
							})
						}, e))
					}),
					/* @__PURE__ */ n("div", {
						class: "vifee-annotation-editor__group",
						children: [
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Undo", S),
								"aria-label": s("Undo", S),
								disabled: v.undoStack.length === 0,
								onClick: () => y(p),
								children: /* @__PURE__ */ n(o, {
									name: "undo",
									size: 16
								})
							}),
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Redo", S),
								"aria-label": s("Redo", S),
								disabled: v.redoStack.length === 0,
								onClick: () => y(m),
								children: /* @__PURE__ */ n(o, {
									name: "redo",
									size: 16
								})
							}),
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Clear annotations", S),
								"aria-label": s("Clear annotations", S),
								disabled: v.shapes.length === 0,
								onClick: () => {
									y(ee), I(null);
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
				children: X ?? s("Draw on the image to explain the issue. Esc cancels.", S)
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-annotation-editor__actions",
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => _(null),
					children: s("Cancel", S)
				}), /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button vifee-button--primary",
					disabled: !z || V,
					onClick: () => void Y(),
					children: s(V ? "Saving…" : "Done", S)
				})]
			})
		]
	});
}
//#endregion
export { w as bitmapScale, C as openAnnotationEditor };
