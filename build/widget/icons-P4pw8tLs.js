import { f as e, h as t } from "./hooks.module-CwpmD7DF.js";
//#region node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
var n = 0;
Array.isArray;
function r(e, r, i, a, o, s) {
	r ||= {};
	var c, l, u = r;
	if ("ref" in u) for (l in u = {}, r) l == "ref" ? c = r[l] : u[l] = r[l];
	var d = {
		type: e,
		props: u,
		key: i,
		ref: c,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: void 0,
		__v: --n,
		__i: -1,
		__u: 0,
		__source: o,
		__self: s
	};
	if (typeof e == "function" && (c = e.defaultProps)) for (l in c) u[l] === void 0 && (u[l] = c[l]);
	return t.vnode && t.vnode(d), d;
}
//#endregion
//#region src/ui/icons.tsx
var i = {
	pencil: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }), /* @__PURE__ */ r("path", { d: "m15 5 4 4" })] }),
	"file-text": /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" }),
		/* @__PURE__ */ r("path", { d: "M14 2v4a2 2 0 0 0 2 2h4" }),
		/* @__PURE__ */ r("path", { d: "M16 13H8" }),
		/* @__PURE__ */ r("path", { d: "M16 17H8" }),
		/* @__PURE__ */ r("path", { d: "M10 9H8" })
	] }),
	paperclip: /* @__PURE__ */ r("path", { d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" }),
	trash: /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
		/* @__PURE__ */ r("path", { d: "M3 6h18" }),
		/* @__PURE__ */ r("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })
	] }),
	undo: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M3 7v6h6" }), /* @__PURE__ */ r("path", { d: "M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" })] }),
	redo: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M21 7v6h-6" }), /* @__PURE__ */ r("path", { d: "M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" })] }),
	"arrow-up-right": /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M7 7h10v10" }), /* @__PURE__ */ r("path", { d: "M7 17 17 7" })] }),
	square: /* @__PURE__ */ r("rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}),
	circle: /* @__PURE__ */ r("circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}),
	type: /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M12 4v16" }),
		/* @__PURE__ */ r("path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" }),
		/* @__PURE__ */ r("path", { d: "M9 20h6" })
	] }),
	"blur-rect": /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("rect", {
			x: "4",
			y: "6",
			width: "7",
			height: "6"
		}),
		/* @__PURE__ */ r("rect", {
			x: "13",
			y: "12",
			width: "7",
			height: "6"
		}),
		/* @__PURE__ */ r("rect", {
			x: "8",
			y: "9",
			width: "8",
			height: "6",
			opacity: ".45"
		})
	] }),
	"blur-ellipse": /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("circle", {
		cx: "12",
		cy: "12",
		r: "8"
	}), /* @__PURE__ */ r("circle", {
		cx: "12",
		cy: "12",
		r: "3",
		opacity: ".45"
	})] }),
	bold: /* @__PURE__ */ r("path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }),
	italic: /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("line", {
			x1: "19",
			x2: "10",
			y1: "4",
			y2: "4"
		}),
		/* @__PURE__ */ r("line", {
			x1: "14",
			x2: "5",
			y1: "20",
			y2: "20"
		}),
		/* @__PURE__ */ r("line", {
			x1: "15",
			x2: "9",
			y1: "4",
			y2: "20"
		})
	] }),
	code: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "m16 18 6-6-6-6" }), /* @__PURE__ */ r("path", { d: "m8 6-6 6 6 6" })] }),
	link: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }), /* @__PURE__ */ r("path", { d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" })] }),
	list: /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M3 5h.01" }),
		/* @__PURE__ */ r("path", { d: "M3 12h.01" }),
		/* @__PURE__ */ r("path", { d: "M3 19h.01" }),
		/* @__PURE__ */ r("path", { d: "M8 5h13" }),
		/* @__PURE__ */ r("path", { d: "M8 12h13" }),
		/* @__PURE__ */ r("path", { d: "M8 19h13" })
	] }),
	"list-ordered": /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M11 5h10" }),
		/* @__PURE__ */ r("path", { d: "M11 12h10" }),
		/* @__PURE__ */ r("path", { d: "M11 19h10" }),
		/* @__PURE__ */ r("path", { d: "M4 4h1v5" }),
		/* @__PURE__ */ r("path", { d: "M4 9h2" }),
		/* @__PURE__ */ r("path", { d: "M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" })
	] }),
	calendar: /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M8 2v3" }),
		/* @__PURE__ */ r("path", { d: "M16 2v3" }),
		/* @__PURE__ */ r("rect", {
			x: "3",
			y: "3",
			width: "18",
			height: "18",
			rx: "2"
		}),
		/* @__PURE__ */ r("path", { d: "M3 9h18" })
	] }),
	"message-circle": /* @__PURE__ */ r("path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }),
	eye: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" }), /* @__PURE__ */ r("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})] }),
	"eye-off": /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "m2 2 20 20" }),
		/* @__PURE__ */ r("path", { d: "M6.71 6.71C4.69 8.1 3.16 10 2.06 11.65a1 1 0 0 0 0 .7C4.22 15.59 7.54 19 12 19c1.3 0 2.49-.29 3.57-.78" }),
		/* @__PURE__ */ r("path", { d: "M10.73 5.08A8.9 8.9 0 0 1 12 5c4.46 0 7.78 3.41 9.94 6.65a1 1 0 0 1 0 .7 15.4 15.4 0 0 1-2.23 2.73" }),
		/* @__PURE__ */ r("path", { d: "M14.12 14.12A3 3 0 0 1 9.88 9.88" })
	] }),
	"panel-right": /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}), /* @__PURE__ */ r("path", { d: "M15 3v18" })] }),
	send: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "m22 2-7 20-4-9-9-4Z" }), /* @__PURE__ */ r("path", { d: "M22 2 11 13" })] }),
	"chevron-down": /* @__PURE__ */ r("path", { d: "m6 9 6 6 6-6" }),
	"chevron-up": /* @__PURE__ */ r("path", { d: "m18 15-6-6-6 6" }),
	check: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }),
	plus: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M5 12h14" }), /* @__PURE__ */ r("path", { d: "M12 5v14" })] }),
	x: /* @__PURE__ */ r(e, { children: [/* @__PURE__ */ r("path", { d: "M18 6 6 18" }), /* @__PURE__ */ r("path", { d: "m6 6 12 12" })] }),
	menu: /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M4 5h16" }),
		/* @__PURE__ */ r("path", { d: "M4 12h16" }),
		/* @__PURE__ */ r("path", { d: "M4 19h16" })
	] }),
	ellipsis: /* @__PURE__ */ r(e, { children: [
		/* @__PURE__ */ r("path", { d: "M12 12h.01" }),
		/* @__PURE__ */ r("path", { d: "M19 12h.01" }),
		/* @__PURE__ */ r("path", { d: "M5 12h.01" })
	] })
};
function a({ name: e, size: t = 16, class: n }) {
	return /* @__PURE__ */ r("svg", {
		viewBox: "0 0 24 24",
		width: t,
		height: t,
		fill: "none",
		stroke: "currentColor",
		"stroke-width": 2,
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"aria-hidden": "true",
		class: n,
		children: i[e]
	});
}
//#endregion
export { r as n, a as t };
