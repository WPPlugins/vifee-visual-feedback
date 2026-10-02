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
function ee(e) {
	return e.undoStack.length === 0 ? e : {
		shapes: e.undoStack[e.undoStack.length - 1],
		undoStack: e.undoStack.slice(0, -1),
		redoStack: [...e.redoStack, e.shapes]
	};
}
function p(e) {
	return e.redoStack.length === 0 ? e : {
		shapes: e.redoStack[e.redoStack.length - 1],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: e.redoStack.slice(0, -1)
	};
}
function m(e) {
	return {
		shapes: [],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: []
	};
}
//#endregion
//#region src/features/annotations/rasterize.ts
function h(e, t, n) {
	let r = n ?? document.createElement("canvas");
	r.width !== e.width && (r.width = e.width), r.height !== e.height && (r.height = e.height);
	let i = g(r);
	i.clearRect(0, 0, e.width, e.height), i.drawImage(e, 0, 0);
	for (let e of t) (e.tool === "blur-rect" || e.tool === "blur-ellipse") && b(r, i, e.rect, e.tool);
	for (let n of t) n.tool !== "blur-rect" && n.tool !== "blur-ellipse" && x(i, e.width, n);
	return r;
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
var y = null;
function b(e, t, n, r) {
	if (n.width <= 0 || n.height <= 0) return;
	let i = Math.max(4, Math.round(Math.min(n.width, n.height) / 10)), a = y ??= document.createElement("canvas");
	a.width = Math.ceil(n.width / i), a.height = Math.ceil(n.height / i), g(a).drawImage(e, n.x, n.y, n.width, n.height, 0, 0, a.width, a.height), t.save(), t.beginPath(), r === "blur-ellipse" ? t.ellipse(n.x + n.width / 2, n.y + n.height / 2, n.width / 2, n.height / 2, 0, 0, Math.PI * 2) : t.rect(n.x, n.y, n.width, n.height), t.clip(), t.imageSmoothingEnabled = !1, t.drawImage(a, n.x, n.y, n.width, n.height), t.restore();
}
function x(e, t, n) {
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
var S = 2, C = "vifee-visual-feedback";
function w(t, r, i, a) {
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
function T(e, t) {
	return {
		x: e.width > 0 ? t.width / e.width : 1,
		y: e.height > 0 ? t.height / e.height : 1
	};
}
function E(e, t) {
	return {
		x: e.x * t.x,
		y: e.y * t.y
	};
}
function D(e, t) {
	return {
		x: Math.min(Math.max(e.x, 8), Math.max(8, t.width - 8)),
		y: Math.min(Math.max(e.y, 8), Math.max(8, t.height - 8))
	};
}
function O(e, t, n) {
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
function k(e, t, n, r, i) {
	let a = E(n, i), o = E(r, i);
	if (e === "arrow") return Math.hypot(o.x - a.x, o.y - a.y) < S ? null : {
		tool: "arrow",
		color: t,
		from: a,
		to: o
	};
	if (e === "text") return null;
	let s = d(a, o);
	if (s.width < S || s.height < S) return null;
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
var ne = [
	{
		id: "arrow",
		label: s("Arrow", C)
	},
	{
		id: "rect",
		label: s("Rectangle", C)
	},
	{
		id: "ellipse",
		label: s("Ellipse", C)
	},
	{
		id: "text",
		label: s("Text", C)
	},
	{
		id: "blur-rect",
		label: s("Blur rectangle", C)
	},
	{
		id: "blur-ellipse",
		label: s("Blur ellipse", C)
	}
], re = {
	arrow: "arrow-up-right",
	rect: "square",
	ellipse: "circle",
	text: "type",
	"blur-rect": "blur-rect",
	"blur-ellipse": "blur-ellipse"
}, A = [
	"red",
	"yellow",
	"blue",
	"black"
], j = {
	red: s("Red", C),
	yellow: s("Yellow", C),
	blue: s("Blue", C),
	black: s("Black", C)
};
function M({ image: e, signal: d, native: g, finish: _ }) {
	let [v, y] = r(u), [b, x] = r("arrow"), [S, w] = r("red"), [M, N] = r(null), [P, F] = r(null), [I, L] = r({
		width: 0,
		height: 0
	}), [R, z] = r(!1), [B, V] = r(null), [ie, ae] = r(null), [H, U] = r(!1), W = i(null), G = i(null), K = i({
		typing: null,
		draft: null
	});
	K.current = {
		typing: P,
		draft: M
	};
	let q = i(_);
	q.current = _;
	let J = t(() => URL.createObjectURL(e), [e]);
	a(() => () => URL.revokeObjectURL(J), [J]), a(() => {
		let t = !1, n = null;
		return createImageBitmap(e).then((e) => {
			if (t) {
				e.close();
				return;
			}
			n = e, W.current = e, z(!0);
		}).catch(() => {
			t || V(s("Could not open the image for editing.", C));
		}), () => {
			t = !0, n?.close(), W.current = null;
		};
	}, [e]), a(() => {
		let e = () => L({
			width: window.innerWidth,
			height: window.innerHeight
		});
		return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
	}, []), a(() => {
		let e = (e) => {
			if (e.key === "Escape" && !K.current.typing) {
				if (K.current.draft) {
					N(null);
					return;
				}
				q.current(null);
			}
		}, t = () => q.current(null);
		return window.addEventListener("keydown", e), d?.addEventListener("abort", t, { once: !0 }), () => {
			window.removeEventListener("keydown", e), d?.removeEventListener("abort", t);
		};
	}, [d]), a(() => {
		let e = G.current, t = W.current;
		if (!e || !t || I.width <= 0 || I.height <= 0) return;
		let n = requestAnimationFrame(() => {
			let n = T(O(I, t, g), t), r = M ? k(b, S, M.start, M.current, n) : null, i = r ? [...v.shapes, r] : v.shapes;
			try {
				h(t, i, e);
			} catch {}
		});
		return () => cancelAnimationFrame(n);
	}, [
		R,
		v,
		M,
		b,
		S,
		I
	]);
	function Y(e) {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	function oe(e) {
		let t = W.current;
		if (!t || I.width <= 0 || I.height <= 0) return;
		let n = k(b, S, e.start, e.current, T(O(I, t, g), t));
		n && y((e) => f(e, n));
	}
	function se() {
		let e = P?.value.trim() ?? "", t = W.current;
		if (!P || !e || !t || I.width <= 0 || I.height <= 0) {
			F(null);
			return;
		}
		let n = O(I, t, g), r = E(D(P.at, n), T(n, t));
		y((t) => f(t, {
			tool: "text",
			color: S,
			at: r,
			value: e
		})), F(null);
	}
	async function ce() {
		let e = W.current;
		if (!(!e || H)) {
			U(!0);
			try {
				let t = h(e, v.shapes), n = await c(t, "image/webp", .86) ?? await c(t, "image/png");
				if (!n) throw Error(s("Failed to save the annotated image.", C));
				_(n);
			} catch (e) {
				U(!1), ae(e instanceof Error && e.message ? e.message : s("Failed to save the annotated image.", C));
			}
		}
	}
	let le = b === "blur-rect" || b === "blur-ellipse", X = B ?? ie, Z = W.current, Q = Z && I.width > 0 && I.height > 0 ? O(I, Z, g) : null, $ = Z && Q ? te(Z.width, T(Q, Z)) : 7;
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
						if (!R || H || B || e.target.closest("button, input")) return;
						let t = Y(e);
						if (F(null), b === "text") {
							F({
								at: D(t, Q ?? I),
								value: ""
							});
							return;
						}
						e.currentTarget.setPointerCapture(e.pointerId), N({
							start: t,
							current: t
						});
					},
					onPointerMove: (e) => {
						N((t) => t ? {
							...t,
							current: Y(e)
						} : null);
					},
					onPointerUp: (e) => {
						if (!M) return;
						let t = {
							...M,
							current: Y(e)
						};
						N(null), oe(t);
					},
					onPointerCancel: () => {
						N(null);
					},
					children: [
						/* @__PURE__ */ n("img", {
							class: "vifee-annotation-editor__base vifee-annotation-editor__base--contain",
							src: J,
							alt: s("Screenshot to annotate", C),
							draggable: !1
						}),
						/* @__PURE__ */ n("canvas", {
							ref: G,
							class: "vifee-annotation-editor__canvas"
						}),
						P && /* @__PURE__ */ n("input", {
							class: "vifee-annotation-editor__text",
							style: {
								left: `${D(P.at, Q ?? I).x}px`,
								top: `${Math.max(4, D(P.at, Q ?? I).y - $ - 6)}px`,
								color: l[S],
								fontSize: `${$}px`
							},
							value: P.value,
							autoFocus: !0,
							"aria-label": s("Annotation text", C),
							onInput: (e) => F({
								...P,
								value: e.currentTarget.value
							}),
							onKeyDown: (e) => {
								e.key === "Escape" ? (e.stopPropagation(), F(null)) : e.key === "Enter" && (e.preventDefault(), se());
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
						"aria-label": s("Drawing tools", C),
						children: ne.map(({ id: e, label: t }) => /* @__PURE__ */ n("button", {
							type: "button",
							class: "vifee-annotation-editor__tool",
							title: t,
							"aria-label": t,
							"aria-pressed": b === e,
							onClick: () => {
								x(e), F(null);
							},
							children: /* @__PURE__ */ n(o, {
								name: re[e],
								size: 16
							})
						}, e))
					}),
					!le && /* @__PURE__ */ n("div", {
						class: "vifee-annotation-editor__group",
						role: "group",
						"aria-label": s("Color", C),
						children: A.map((e) => /* @__PURE__ */ n("span", {
							class: "vifee-annotation-editor__cell",
							children: /* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__swatch",
								style: { background: l[e] },
								title: j[e],
								"aria-label": j[e],
								"aria-pressed": S === e,
								onClick: () => w(e)
							})
						}, e))
					}),
					/* @__PURE__ */ n("div", {
						class: "vifee-annotation-editor__group",
						children: [
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Undo", C),
								"aria-label": s("Undo", C),
								disabled: v.undoStack.length === 0,
								onClick: () => y(ee),
								children: /* @__PURE__ */ n(o, {
									name: "undo",
									size: 16
								})
							}),
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Redo", C),
								"aria-label": s("Redo", C),
								disabled: v.redoStack.length === 0,
								onClick: () => y(p),
								children: /* @__PURE__ */ n(o, {
									name: "redo",
									size: 16
								})
							}),
							/* @__PURE__ */ n("button", {
								type: "button",
								class: "vifee-annotation-editor__tool",
								title: s("Clear annotations", C),
								"aria-label": s("Clear annotations", C),
								disabled: v.shapes.length === 0,
								onClick: () => {
									y(m), F(null);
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
				children: X ?? s("Draw on the image to explain the issue. Esc cancels.", C)
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-annotation-editor__actions",
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => _(null),
					children: s("Cancel", C)
				}), /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button vifee-button--primary",
					disabled: !R || H,
					onClick: () => void ce(),
					children: s(H ? "Saving…" : "Done", C)
				})]
			})
		]
	});
}
//#endregion
export { T as bitmapScale, w as openAnnotationEditor };
