import { a as e, n as t } from "./icons-DOUpQQtC.js";
import { i as n, n as r, o as i } from "./hooks.module-D3JSSoiJ.js";
import { t as a } from "./i18n-BqCdTz5j.js";
import { t as o } from "./canvas-B0xeTW9-.js";
import { t as s } from "./pointer-KwNxvTuC.js";
import { bitmapScale as c } from "./annotation-editor-CReWYIuK.js";
//#region src/features/screenshot/region-selector.tsx
function l(n, r, i) {
	return new Promise((a) => {
		let o = document.createElement("div");
		r.append(o);
		let s = !1;
		e(/* @__PURE__ */ t(u, {
			image: n,
			signal: i,
			finish: (t) => {
				s || (s = !0, e(null, o), o.remove(), a(t));
			}
		}), o);
	});
}
function u({ image: e, signal: l, finish: u }) {
	let [f, p] = n(null), [m, h] = n(null), [g, _] = n(!1), v = r(() => URL.createObjectURL(e), [e]), y = d(f, m);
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
	async function b(t) {
		if (t.width < 5 || t.height < 5) return;
		let n = await createImageBitmap(e), r = c({
			width: document.documentElement.clientWidth,
			height: document.documentElement.clientHeight
		}, n), i = document.createElement("canvas");
		i.width = Math.max(1, Math.round(t.width * r.x)), i.height = Math.max(1, Math.round(t.height * r.y));
		let s = i.getContext("2d");
		if (!s) throw n.close(), Error(a("Failed to prepare the selection.", "vifee-visual-feedback"));
		s.drawImage(n, t.left * r.x, t.top * r.y, t.width * r.x, t.height * r.y, 0, 0, i.width, i.height), n.close();
		let l = await o(i, "image/webp", .86);
		if (!l) {
			u(null);
			return;
		}
		u({
			blob: l,
			cssWidth: Math.round(t.width),
			cssHeight: Math.round(t.height),
			left: t.left,
			top: t.top
		});
	}
	return /* @__PURE__ */ t("div", {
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
			if (!g) return;
			let t = {
				x: e.clientX,
				y: e.clientY
			};
			h(t), _(!1);
			let n = d(f, t);
			n && n.width >= 5 && n.height >= 5 && b(n).catch(() => u(null));
		},
		children: [
			/* @__PURE__ */ t("img", {
				src: v,
				alt: a("Page screenshot to select", "vifee-visual-feedback")
			}),
			y && /* @__PURE__ */ t("div", {
				class: "vifee-region-selector__selection",
				style: y
			}),
			/* @__PURE__ */ t("div", {
				class: "vifee-region-selector__bar",
				children: [/* @__PURE__ */ t("span", { children: s() ? a("Drag to select an area.", "vifee-visual-feedback") : a("Drag to select an area. Esc cancels.", "vifee-visual-feedback") }), /* @__PURE__ */ t("button", {
					type: "button",
					class: "vifee-button",
					onClick: () => u(null),
					children: a("Cancel", "vifee-visual-feedback")
				})]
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
