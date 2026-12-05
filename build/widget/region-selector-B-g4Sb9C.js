import { d as e, i as t, n, o as r, s as i } from "./icons-DaDMbNWK.js";
import { t as a } from "./i18n-BqCdTz5j.js";
import { t as o } from "./canvas-B0xeTW9-.js";
import { t as s } from "./pointer-KwNxvTuC.js";
import { bitmapScale as c } from "./annotation-editor-DUiVGqw4.js";
//#region src/features/screenshot/region-selector.tsx
function l(t, r, i) {
	return new Promise((a) => {
		let o = document.createElement("div");
		r.append(o), e(/* @__PURE__ */ n(u, {
			image: t,
			signal: i,
			finish: (t) => {
				e(null, o), o.remove(), a(t);
			}
		}), o);
	});
}
function u({ image: e, signal: l, finish: u }) {
	let [f, p] = r(null), [m, h] = r(null), [g, _] = r(!1), v = t(() => URL.createObjectURL(e), [e]), y = d(f, m);
	i(() => {
		let e = () => u(null), t = (t) => {
			t.key === "Escape" && e();
		};
		return l?.addEventListener("abort", e, { once: !0 }), window.addEventListener("keydown", t), () => {
			URL.revokeObjectURL(v), l?.removeEventListener("abort", e), window.removeEventListener("keydown", t);
		};
	}, [
		u,
		l,
		v
	]);
	async function b() {
		if (!y || y.width < 5 || y.height < 5) return;
		let t = await createImageBitmap(e), n = c({
			width: document.documentElement.clientWidth,
			height: document.documentElement.clientHeight
		}, t), r = document.createElement("canvas");
		r.width = Math.max(1, Math.round(y.width * n.x)), r.height = Math.max(1, Math.round(y.height * n.y));
		let i = r.getContext("2d");
		if (!i) throw t.close(), Error(a("Failed to prepare the selection.", "vifee-visual-feedback"));
		i.drawImage(t, y.left * n.x, y.top * n.y, y.width * n.x, y.height * n.y, 0, 0, r.width, r.height), t.close();
		let s = await o(r, "image/webp", .86);
		if (!s) {
			u(null);
			return;
		}
		u({
			blob: s,
			cssWidth: Math.round(y.width),
			cssHeight: Math.round(y.height)
		});
	}
	return /* @__PURE__ */ n("div", {
		class: "vifee-region-selector",
		onPointerDown: (e) => {
			if (e.target.closest(".vifee-region-selector__bar")) return;
			let t = {
				x: e.clientX,
				y: e.clientY
			};
			p(t), h(t), _(!0);
		},
		onPointerMove: (e) => {
			g && h({
				x: e.clientX,
				y: e.clientY
			});
		},
		onPointerUp: (e) => {
			g && (h({
				x: e.clientX,
				y: e.clientY
			}), _(!1));
		},
		children: [
			/* @__PURE__ */ n("img", {
				src: v,
				alt: a("Page screenshot to select", "vifee-visual-feedback")
			}),
			y && /* @__PURE__ */ n("div", {
				class: "vifee-region-selector__selection",
				style: y
			}),
			/* @__PURE__ */ n("div", {
				class: "vifee-region-selector__bar",
				children: [
					/* @__PURE__ */ n("span", { children: s() ? a("Drag to select an area.", "vifee-visual-feedback") : a("Drag to select an area. Esc cancels.", "vifee-visual-feedback") }),
					/* @__PURE__ */ n("button", {
						type: "button",
						class: "vifee-button",
						onClick: () => u(null),
						children: a("Cancel", "vifee-visual-feedback")
					}),
					!g && y && y.width >= 5 && y.height >= 5 && /* @__PURE__ */ n("button", {
						type: "button",
						class: "vifee-button vifee-button--primary",
						onClick: () => void b(),
						children: a("Use selection", "vifee-visual-feedback")
					})
				]
			})
		]
	});
}
function d(e, t) {
	return !e || !t ? null : {
		left: Math.min(e.x, t.x),
		top: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	};
}
//#endregion
export { l as selectImageRegion };
