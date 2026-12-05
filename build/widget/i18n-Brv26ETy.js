//#region src/core/i18n.ts
function e(e, ...t) {
	let n = 0;
	return e.replace(/%[sd]/g, () => String(t[n++] ?? ""));
}
var t = {
	__: (e) => e,
	_n: (e, t, n) => n === 1 ? e : t,
	sprintf: e
}, n = t;
function r(e) {
	n = e ?? t;
}
function i(e, t) {
	return n.__(e, t);
}
function a(e, t, r, i) {
	return n._n(e, t, r, i);
}
function o(e, ...t) {
	return n.sprintf(e, ...t);
}
var s = { pl: [
	"one",
	"few",
	"many"
] };
function c(e) {
	return s[e] ?? ["one", "other"];
}
function l(t, n) {
	let r = new Intl.PluralRules(n), i = c(n);
	return {
		__: (e) => t.strings[e] || e,
		_n: (e, n, a) => {
			let o = i.indexOf(r.select(a));
			return t.plurals[e]?.[o < 0 ? i.length - 1 : o] || (a === 1 ? e : n);
		},
		sprintf: e
	};
}
var u = /* #__PURE__ */ Object.assign({
	"../../i18n/de.po": () => import("./de-CnF9B3O7.js").then((e) => e.default),
	"../../i18n/es.po": () => import("./es-Dip6Qy4x.js").then((e) => e.default),
	"../../i18n/fr.po": () => import("./fr-BK945F0q.js").then((e) => e.default),
	"../../i18n/it.po": () => import("./it-DJxuI4Lw.js").then((e) => e.default),
	"../../i18n/nl.po": () => import("./nl-BzMhwemN.js").then((e) => e.default),
	"../../i18n/pl.po": () => import("./pl-Dg5tTOl5.js").then((e) => e.default)
}), d = (e) => `../../i18n/${e}.po`;
function f(e = "en", t = navigator.languages) {
	let n = (e) => {
		let t = e.slice(0, 2).toLowerCase();
		return t === "en" || u[d(t)] ? t : void 0;
	};
	return (e === "auto" ? t.map(n).find(Boolean) : n(e)) ?? "en";
}
async function p(e) {
	let t = f(e), n = u[d(t)];
	try {
		r(n ? l(await n(), t) : null);
	} catch {
		r(null);
	}
}
//#endregion
export { o as i, a as n, p as r, i as t };
