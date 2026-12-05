//#region src/features/annotations/state.ts
var e = {
	red: "#dc2626",
	yellow: "#facc15",
	blue: "#2563eb",
	black: "#111827"
};
function t() {
	return {
		shapes: [],
		undoStack: [],
		redoStack: []
	};
}
function n(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	};
}
function r(e, t) {
	return {
		shapes: [...e.shapes, t],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: []
	};
}
function i(e) {
	return e.undoStack.length === 0 ? e : {
		shapes: e.undoStack[e.undoStack.length - 1],
		undoStack: e.undoStack.slice(0, -1),
		redoStack: [...e.redoStack, e.shapes]
	};
}
function a(e) {
	return e.redoStack.length === 0 ? e : {
		shapes: e.redoStack[e.redoStack.length - 1],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: e.redoStack.slice(0, -1)
	};
}
function o(e) {
	return {
		shapes: [],
		undoStack: [...e.undoStack, e.shapes],
		redoStack: []
	};
}
//#endregion
//#region src/features/annotations/rasterize.ts
function s(e, t, n) {
	let r = n ?? document.createElement("canvas");
	r.width !== e.width && (r.width = e.width), r.height !== e.height && (r.height = e.height);
	let i = l(r);
	return i.clearRect(0, 0, e.width, e.height), i.drawImage(e, 0, 0), c(i, e.width, t), r;
}
function c(e, t, n) {
	for (let t of n) (t.tool === "blur-rect" || t.tool === "blur-ellipse") && p(e, t.rect, t.tool);
	for (let r of n) r.tool !== "blur-rect" && r.tool !== "blur-ellipse" && h(e, t, r);
}
function l(e) {
	let t = e.getContext("2d");
	if (!t) throw Error("Canvas 2D context is unavailable");
	return t;
}
function u(e) {
	return Math.max(2, Math.round(e / 300));
}
function d(e) {
	return Math.max(7, Math.round(e / 80));
}
function f(e) {
	return `${d(e)}px system-ui, sans-serif`;
}
function p(e, t, n) {
	t.width <= 0 || t.height <= 0 || (e.save(), e.fillStyle = m, e.beginPath(), n === "blur-ellipse" ? e.ellipse(t.x + t.width / 2, t.y + t.height / 2, t.width / 2, t.height / 2, 0, 0, Math.PI * 2) : e.rect(t.x, t.y, t.width, t.height), e.fill(), e.restore());
}
var m = "#1f2937";
function h(t, n, r) {
	switch (r.tool) {
		case "arrow": {
			let i = u(n);
			t.save(), t.strokeStyle = e[r.color], t.fillStyle = e[r.color], t.lineWidth = i, t.lineCap = "round";
			let a = Math.atan2(r.to.y - r.from.y, r.to.x - r.from.x), o = Math.cos(a), s = Math.sin(a), c = Math.hypot(r.to.x - r.from.x, r.to.y - r.from.y), l = Math.min(i * 4, c * .8), d = r.to.x - l * o, f = r.to.y - l * s, p = l * Math.tan(Math.PI / 6);
			t.beginPath(), t.moveTo(r.from.x, r.from.y), t.lineTo(d, f), t.stroke(), t.beginPath(), t.moveTo(r.to.x, r.to.y), t.lineTo(d + p * -s, f + p * o), t.lineTo(d - p * -s, f - p * o), t.closePath(), t.fill(), t.restore();
			break;
		}
		case "rect":
			t.strokeStyle = e[r.color], t.lineWidth = u(n), t.strokeRect(r.rect.x, r.rect.y, r.rect.width, r.rect.height);
			break;
		case "ellipse":
			t.strokeStyle = e[r.color], t.lineWidth = u(n), t.beginPath(), t.ellipse(r.rect.x + r.rect.width / 2, r.rect.y + r.rect.height / 2, r.rect.width / 2, r.rect.height / 2, 0, 0, Math.PI * 2), t.stroke();
			break;
		case "text": t.font = f(n), t.fillStyle = e[r.color], t.fillText(r.value, r.at.x, r.at.y);
	}
}
//#endregion
export { n as a, t as i, o as n, a as o, c as paintShapes, r, s as rasterizeAnnotations, i as s, e as t, d as textSize };
