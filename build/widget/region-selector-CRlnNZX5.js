import { d as e, i as t, n, o as r, s as i } from "./icons-DaDMbNWK.js";
import { t as a } from "./i18n-BqCdTz5j.js";
import { t as o } from "./canvas-B0xeTW9-.js";
import { bitmapScale as s } from "./annotation-editor-CpsYomrD.js";
//#region src/features/screenshot/region-selector.tsx
function c(t, r, i) {
	return new Promise((a) => {
		let o = document.createElement("div");
		r.append(o), e(/* @__PURE__ */ n(l, {
			image: t,
			signal: i,
			finish: (t) => {
				e(null, o), o.remove(), a(t);
			}
		}), o);
	});
}
function l({ image: e, signal: c, finish: l }) {
	let [d, f] = r(null), [p, m] = r(null), [h, g] = r(!1), _ = t(() => URL.createObjectURL(e), [e]), v = u(d, p);
	i(() => {
		let e = () => l(null), t = (t) => {
			t.key === "Escape" && e();
		};
		return c?.addEventListener("abort", e, { once: !0 }), window.addEventListener("keydown", t), () => {
			URL.revokeObjectURL(_), c?.removeEventListener("abort", e), window.removeEventListener("keydown", t);
		};
	}, [
		l,
		c,
		_
	]);
	async function y() {
		if (!v || v.width < 5 || v.height < 5) return;
		let t = await createImageBitmap(e), n = s({
			width: document.documentElement.clientWidth,
			height: document.documentElement.clientHeight
		}, t), r = document.createElement("canvas");
		r.width = Math.max(1, Math.round(v.width * n.x)), r.height = Math.max(1, Math.round(v.height * n.y));
		let i = r.getContext("2d");
		if (!i) throw t.close(), Error(a("Failed to prepare the selection.", "vifee-visual-feedback"));
		i.drawImage(t, v.left * n.x, v.top * n.y, v.width * n.x, v.height * n.y, 0, 0, r.width, r.height), t.close();
		let c = await o(r, "image/webp", .86);
		if (!c) {
			l(null);
			return;
		}
		l({
			blob: c,
			cssWidth: Math.round(v.width),
			cssHeight: Math.round(v.height)
		});
	}
	return /* @__PURE__ */ n("div", {
		class: "vifee-region-selector",
		onPointerDown: (e) => {
			if (e.target.closest("button")) return;
			let t = {
				x: e.clientX,
				y: e.clientY
			};
			f(t), m(t), g(!0);
		},
		onPointerMove: (e) => {
			h && m({
				x: e.clientX,
				y: e.clientY
			});
		},
		onPointerUp: (e) => {
			h && (m({
				x: e.clientX,
				y: e.clientY
			}), g(!1));
		},
		children: [
			/* @__PURE__ */ n("img", {
				src: _,
				alt: a("Page screenshot to select", "vifee-visual-feedback")
			}),
			v && /* @__PURE__ */ n("div", {
				class: "vifee-region-selector__selection",
				style: v
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-region-selector__hint",
				children: a("Drag to select an area. Esc cancels.", "vifee-visual-feedback")
			}),
			!h && v && v.width >= 5 && v.height >= 5 && /* @__PURE__ */ n("div", {
				class: "vifee-region-selector__actions",
				children: [/* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button vifee-button--primary",
					onClick: () => void y(),
					children: a("Use selection", "vifee-visual-feedback")
				}), /* @__PURE__ */ n("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => l(null),
					children: a("Cancel", "vifee-visual-feedback")
				})]
			})
		]
	});
}
function u(e, t) {
	return !e || !t ? null : {
		left: Math.min(e.x, t.x),
		top: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	};
}
//#endregion
export { c as selectImageRegion };
