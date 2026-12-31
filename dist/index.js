//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
var r = { colorLabel: "safelight-a11y-color-label" }, i = r;
function a(e) {
	return `
:where(.${i.colorLabel}) { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: ${e.textSecondary}; }
html.sl-larger-text .${i.colorLabel} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/ColorOverrides.tsx
var o = "Retune the interface colours below for the current theme. Each field starts at the colour on screen; edited colours override the theme (and high contrast) and are saved per theme. Text colours show their contrast against what they sit on: aim for 4.5:1 or higher.", s = "Draw your saved colours again: Safelight dropped some of them when the window's transparency changed", c = "Turn Reduce transparency off first: while it's on, Safelight would draw your saved colours and the theme's panels translucent", l = {
	panel: {
		opaque: "Contrast against the panel background (WCAG AA needs 4.5:1)",
		black: "Contrast against the panel background (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a black backdrop; what shows through the window changes it.",
		white: "Contrast against the panel background (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a white backdrop; what shows through the window changes it."
	},
	fill: {
		opaque: "Contrast of the text drawn on this fill (WCAG AA needs 4.5:1)",
		black: "Contrast of the text drawn on this fill (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a black backdrop; what shows through the window changes it.",
		white: "Contrast of the text drawn on this fill (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a white backdrop; what shows through the window changes it."
	}
}, u = {
	minWidth: "3.75rem",
	display: "inline-flex",
	justifyContent: "flex-end",
	flexShrink: 0
}, d = [
	{
		var: "--color-surface-0",
		label: "Background — base"
	},
	{
		var: "--color-surface-1",
		label: "Background — panels"
	},
	{
		var: "--color-surface-2",
		label: "Background — raised"
	},
	{
		var: "--color-surface-3",
		label: "Background — raised +"
	},
	{
		var: "--color-surface-4",
		label: "Background — raised ++"
	},
	{
		var: "--color-border",
		label: "Border"
	},
	{
		var: "--color-border-subtle",
		label: "Border — subtle"
	},
	{
		var: "--color-text-primary",
		label: "Text — primary",
		text: !0
	},
	{
		var: "--color-text-secondary",
		label: "Text — secondary",
		text: !0
	},
	{
		var: "--color-text-muted",
		label: "Text — muted",
		text: !0
	},
	{
		var: "--color-accent",
		label: "Accent"
	},
	{
		var: "--color-accent-hover",
		label: "Accent — hover"
	},
	{
		var: "--color-slider-fill",
		label: "Controls / selection",
		textOn: "--color-on-accent"
	}
], f = { "--color-on-accent": "#ffffff" }, p = ["--color-surface-0", "--color-surface-1"], m = new Set(d.map((e) => e.var)), h = [...m, ...d.flatMap((e) => e.textOn ? [e.textOn] : [])], g = {
	r: 0,
	g: 0,
	b: 0,
	a: 1
}, _ = {
	r: 255,
	g: 255,
	b: 255,
	a: 1
};
function v(e) {
	if (!/^[0-9a-f]+$/.test(e)) return null;
	let t = e.length === 3 || e.length === 4 ? [...e].map((e) => e + e) : e.length === 6 || e.length === 8 ? e.match(/../g) ?? [] : null;
	if (!t) return null;
	let [n, r, i, a = 255] = t.map((e) => parseInt(e, 16));
	return {
		r: n,
		g: r,
		b: i,
		a: a / 255
	};
}
function y(e, t) {
	let n = /^(-?\d*\.?\d+)(%?)$/.exec(e);
	if (!n) return null;
	let r = parseFloat(n[1]);
	return n[2] ? r / 100 * t : r;
}
function b(e) {
	let t;
	if (e.includes(",")) t = e.split(",").map((e) => e.trim());
	else {
		let [n, r, i] = e.split("/").map((e) => e.trim());
		if (i != null) return null;
		t = n.split(/\s+/), r != null && t.push(r);
	}
	return t.length === 3 || t.length === 4 ? t : null;
}
function x(e, t, n) {
	let r = (t) => (t + e / 30) % 12, i = (e) => n - t * Math.min(n, 1 - n) * Math.max(-1, Math.min(r(e) - 3, 9 - r(e), 1));
	return [
		i(0) * 255,
		i(8) * 255,
		i(4) * 255
	];
}
var S = /^rgba?\(\s*from\s+(.+?)\s+r\s+g\s+b\s*(?:\/\s*(\S+)\s*)?\)$/;
function C(e) {
	let t = S.exec(e);
	if (!t) return null;
	let n = w(t[1]);
	if (!n) return null;
	if (t[2] == null || t[2] === "alpha") return n;
	let r = y(t[2], 1);
	return r == null ? null : {
		...n,
		a: r
	};
}
function w(e) {
	let t = e.trim().toLowerCase();
	if (t === "transparent") return {
		...g,
		a: 0
	};
	if (/^rgba?\(\s*from\s/.test(t)) return C(t);
	let n = /^(rgba?|hsla?)\((.*)\)$/.exec(t);
	if (!n) return v(t.replace(/^#/, ""));
	let r = b(n[2]);
	if (!r) return null;
	let i = r[3] == null ? 1 : y(r[3], 1);
	if (i == null) return null;
	if (n[1].startsWith("rgb")) {
		let [e, t, n] = r.slice(0, 3).map((e) => y(e, 255));
		return e == null || t == null || n == null ? null : {
			r: e,
			g: t,
			b: n,
			a: i
		};
	}
	let a = y(r[0].replace(/deg$/, ""), 360), o = r[1].endsWith("%") ? y(r[1], 1) : null, s = r[2].endsWith("%") ? y(r[2], 1) : null;
	if (a == null || o == null || s == null) return null;
	let [c, l, u] = x((a % 360 + 360) % 360, o, s);
	return {
		r: c,
		g: l,
		b: u,
		a: i
	};
}
var T = (e) => Math.min(255, Math.max(0, Math.round(e))), E = (e) => T(e).toString(16).padStart(2, "0");
function D(e, t = !0) {
	let n = `#${E(e.r)}${E(e.g)}${E(e.b)}`, r = T(Math.min(1, Math.max(0, e.a)) * 255);
	return t && r < 255 ? `${n}${E(r)}` : n;
}
function O(e) {
	let t = w(e);
	return t ? D(t) : null;
}
function k(e, t) {
	let n = O(t);
	return e == null || n == null || w(e) == null || [e, S.exec(e.trim().toLowerCase())?.[1]].some((e) => e != null && O(e) === n);
}
function A(e, t) {
	let n = (t, n) => t * e.a + n * (1 - e.a);
	return {
		r: n(e.r, t.r),
		g: n(e.g, t.g),
		b: n(e.b, t.b),
		a: 1
	};
}
function j(e) {
	let t = (e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	};
	return .2126 * t(e.r) + .7152 * t(e.g) + .0722 * t(e.b);
}
function M(e, t) {
	let n = j(e), r = j(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}
function N() {
	let e = getComputedStyle(document.documentElement), t = {};
	for (let n of h) {
		let r = e.getPropertyValue(n).trim();
		r !== "" && (t[n] = r);
	}
	return JSON.stringify(t);
}
function P(e) {
	let t = new MutationObserver(e);
	return t.observe(document.documentElement, {
		attributes: !0,
		attributeFilter: ["style", "class"]
	}), () => t.disconnect();
}
function F() {
	return document.documentElement.classList.contains("sl-opaque");
}
function I() {
	let t = e.useSyncExternalStore(P, N);
	return e.useMemo(() => JSON.parse(t), [t]);
}
function L() {
	let { Button: n, Row: r, Section: i, Stack: a } = t.ui, l = t.registry.use((e) => e.themes), u = t.stores.useThemeStore((e) => e.activeId), h = t.stores.useSettings((e) => e.colorOverrides), v = I(), y = e.useSyncExternalStore(P, F), b = t.i18n.useT(), x = l[u], S = x?.vars ?? {}, C = h[u] ?? {}, T = Object.keys(C).length > 0, E = new Set(d.filter((e) => C[e.var] != null && !k(v[e.var], C[e.var])).map((e) => e.var)), D = (e) => {
		let t = [
			v[e],
			m.has(e) ? C[e] : void 0,
			S[e],
			f[e]
		].filter((e) => e != null);
		return t.find((e) => w(e) != null) ?? t[0] ?? "";
	}, j = (e) => w(D(e)), N = x?.colorScheme === "light" ? _ : g, L = (e) => e.reduce((e, t) => {
		let n = j(t);
		return e && n ? A(n, e) : null;
	}, N), z = (e) => {
		let t = e.text ? {
			text: e.var,
			fills: p
		} : e.textOn ? {
			text: e.textOn,
			fills: [...p, e.var]
		} : null;
		if (!t) return null;
		let n = j(t.text), r = L(t.fills);
		if (!n || !r) return null;
		let i = [t.text, ...t.fills];
		return {
			ratio: M(A(n, r), r),
			translucent: i.some((e) => (j(e)?.a ?? 1) < 1)
		};
	}, B = d.map((e) => O(D(e.var)) ?? D(e.var)), V = Math.max(7, ...B.map((e) => e.length)), H = (e, n) => {
		t.appSettings.update({ colorOverrides: {
			...h,
			[u]: {
				...C,
				[e]: n
			}
		} });
	}, U = (e) => {
		let n = { ...C };
		delete n[e];
		let r = { ...h };
		Object.keys(n).length > 0 ? r[u] = n : delete r[u], t.appSettings.update({ colorOverrides: r });
	};
	return x ? /* @__PURE__ */ e.createElement(i, {
		title: /* @__PURE__ */ e.createElement("span", { title: b(o) }, b("Custom colours — {theme}", { theme: x.name })),
		right: T ? /* @__PURE__ */ e.createElement(r, { gap: 4 }, E.size > 0 && /* @__PURE__ */ e.createElement(n, {
			size: "sm",
			onClick: () => {
				y || t.appSettings.update({ colorOverrides: {
					...h,
					[u]: { ...C }
				} });
			},
			disabled: y,
			title: b(y ? c : s)
		}, b("Reapply")), /* @__PURE__ */ e.createElement(n, {
			size: "sm",
			onClick: () => {
				let e = { ...h };
				delete e[u], t.appSettings.update({ colorOverrides: e });
			}
		}, b("Reset all"))) : null
	}, /* @__PURE__ */ e.createElement(a, { gap: 4 }, d.map((t, n) => /* @__PURE__ */ e.createElement(R, {
		key: t.var,
		label: b(t.label),
		value: B[n],
		hexChars: V,
		saved: C[t.var],
		drawn: !E.has(t.var),
		othersNotDrawn: [...E].some((e) => e !== t.var),
		reapplyHeld: y,
		contrast: z(t),
		measures: t.textOn ? "fill" : "panel",
		backdrop: N === _ ? "white" : "black",
		onSet: (e) => H(t.var, e),
		onClear: () => U(t.var)
	})))) : null;
}
function R({ label: n, value: i, hexChars: a, saved: o, drawn: s, othersNotDrawn: c, reapplyHeld: d, contrast: f, measures: p, backdrop: m, onSet: h, onClear: g }) {
	let { Badge: _, Button: v, ColourSwatchPicker: y, Row: b, TextInput: x } = t.ui, S = t.i18n.useT(), [C, T] = e.useState(i);
	e.useEffect(() => T(i), [i]);
	let E = w(i), k = E ? D(E) : "#000000", A = (e) => {
		let t = w(e);
		if (!t) return;
		let n = E != null && D(t, !1) !== D(E, !1);
		h(D(t.a === 0 && E?.a === 0 && n ? {
			...t,
			a: 1
		} : t));
	}, j = (e) => {
		let t = O(e);
		t ? h(t) : T(i);
	}, M = o == null ? null : O(o) ?? o, N = s || M == null ? S(c ? "Reset to theme default. Your other saved colours are drawn again too." : "Reset to theme default") : S(c ? "Remove your saved colour {colour}, which isn't on screen. Your other saved colours are drawn again too." : "Remove your saved colour {colour}, which isn't on screen", { colour: M }), P = f != null && f.ratio >= 4.5, F = S(l[p][f?.translucent ? m : "opaque"]);
	return /* @__PURE__ */ e.createElement(b, { gap: 8 }, /* @__PURE__ */ e.createElement("span", {
		className: r.colorLabel,
		title: n
	}, n), !s && M != null && /* @__PURE__ */ e.createElement("span", { title: S(d ? "Your saved colour {colour} isn't on screen: Safelight drew the theme's colour over it when the window's transparency changed. Turn Reduce transparency off, then Reapply draws it again." : "Your saved colour {colour} isn't on screen: Safelight drew the theme's colour over it when the window's transparency changed. Reapply draws it again.", { colour: M }) }, /* @__PURE__ */ e.createElement(_, null, S("Not applied"))), /* @__PURE__ */ e.createElement("span", { style: u }, f != null && /* @__PURE__ */ e.createElement("span", { title: F }, /* @__PURE__ */ e.createElement(_, null, P ? "✓" : "✗", " ", f.ratio.toFixed(1), ":1"))), /* @__PURE__ */ e.createElement(y, {
		label: S("{label} colour", { label: n }),
		value: k,
		alpha: !0,
		onChange: A
	}), /* @__PURE__ */ e.createElement(x, {
		value: C,
		spellCheck: !1,
		onChange: T,
		onBlur: (e) => j(e.target.value),
		onKeyDown: (e) => {
			e.key === "Enter" && j(e.currentTarget.value);
		},
		"aria-label": S("{label} hex value", { label: n }),
		style: {
			width: `calc(${a + 2}ch + 16px)`,
			textAlign: "right"
		}
	}), /* @__PURE__ */ e.createElement(v, {
		variant: "ghost",
		size: "sm",
		onClick: g,
		disabled: o == null,
		"aria-label": S("Reset {label} to the theme default", { label: n }),
		title: N
	}, "↺"));
}
//#endregion
//#region src/AccessibilitySettings.tsx
var z = [
	{
		value: "none",
		label: "Off"
	},
	{
		value: "protanopia",
		label: "Protanopia"
	},
	{
		value: "deuteranopia",
		label: "Deuteranopia"
	},
	{
		value: "tritanopia",
		label: "Tritanopia"
	}
];
function B() {
	let { Field: n, OptionRow: r, ToggleField: i } = t.preferences.fields, { ScaleStepper: a } = t.components, { Stack: o } = t.ui, s = t.stores.useSettings, c = t.appSettings.update, l = t.i18n.useT(), u = s((e) => e.syncOSAccessibility), d = s((e) => e.highContrast), f = s((e) => e.uiScale), p = s((e) => e.largerText), m = s((e) => e.largerControls), h = s((e) => e.lowercaseHeadings), g = s((e) => e.strongFocus), _ = s((e) => e.reduceTransparency), v = s((e) => e.showLabelNames), y = s((e) => e.colorVisionFilter), b = s((e) => e.keyboardCanvasEditing), x = s((e) => e.editingHighlights), S = s((e) => e.reduceMotion);
	return /* @__PURE__ */ e.createElement(o, { gap: 16 }, /* @__PURE__ */ e.createElement(i, {
		label: l("Match system accessibility settings"),
		hint: l("Also apply your operating system's reduced-motion, increased-contrast and reduced-transparency preferences. The options below add to these — they never switch a system preference back off. (Windows High Contrast mode is always respected.)"),
		checked: u,
		onChange: (e) => c({ syncOSAccessibility: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("High contrast"),
		hint: l("Override the current theme with a maximal-contrast palette. The Dark and Neutral themes switch to a high-contrast dark palette; the Light theme to a high-contrast light one. Your default theme is left unchanged while this is off."),
		checked: d,
		onChange: (e) => c({ highContrast: e })
	}), /* @__PURE__ */ e.createElement(n, {
		label: l("Interface scale"),
		hint: l("Enlarges the whole interface — text included — up to 200%. The same control lives under Interface ▸ Interface scale.")
	}, /* @__PURE__ */ e.createElement(a, {
		value: f,
		onChange: (e) => c({ uiScale: e }),
		label: l("Interface scale")
	})), /* @__PURE__ */ e.createElement(i, {
		label: l("Larger text"),
		hint: l("Enlarge the smallest labels and drop their all-caps styling so they read as words — without scaling the rest of the interface. Best for cramped labels; it can reflow tight rows."),
		checked: p,
		onChange: (e) => c({ largerText: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("Larger controls"),
		hint: l("Grow buttons and inputs to a comfortable minimum size (≥24px) for easier pointing. Can loosen dense toolbars."),
		checked: m,
		onChange: (e) => c({ largerControls: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("Lowercase headings"),
		hint: l("Show the all-caps section headings in Title Case (capitalize the first letter of each word) instead of UPPERCASE, which is harder to read at a glance."),
		checked: h,
		onChange: (e) => c({ lowercaseHeadings: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("Strong focus indicator"),
		hint: l("Draw a thick outline around whichever control has keyboard focus, so it's easy to see where you are when navigating by keyboard."),
		checked: g,
		onChange: (e) => c({ strongFocus: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("Reduce transparency"),
		hint: l("Make translucent backgrounds opaque so edges and content read clearly."),
		checked: _,
		onChange: (e) => c({ reduceTransparency: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("Colour label names"),
		hint: l("Write the name of a photo's colour label on its thumbnail in the grid and the Filmstrip, and in its row in the list, so labels can be told apart without their colour."),
		checked: v,
		onChange: (e) => c({ showLabelNames: e })
	}), /* @__PURE__ */ e.createElement(n, {
		label: l("Colour-vision simulation"),
		hint: l("Filters the whole window so you can check how the interface and your photo read to colour-blind viewers. This recolours the image too — turn it off for colour-critical editing.")
	}, /* @__PURE__ */ e.createElement(r, {
		value: y,
		options: z.map((e) => ({
			...e,
			label: l(e.label)
		})),
		onChange: (e) => c({ colorVisionFilter: e })
	})), /* @__PURE__ */ e.createElement(i, {
		label: l("Keyboard canvas editing"),
		hint: l("Edit direct-manipulation tools with the keyboard: focus a tool (e.g. the tone curve) and use the arrow keys. Also shows the tone curve's numeric point editor (In/Out, prev/next, add/remove)."),
		checked: b,
		onChange: (e) => c({ keyboardCanvasEditing: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("Editing highlights"),
		hint: l("Draw the selection/focus ring on the active point in canvas editors (such as the tone curve). Turn off to hide these visible editing highlights."),
		checked: x,
		onChange: (e) => c({ editingHighlights: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: l("Reduce motion"),
		hint: l("Minimize animated UI affordances."),
		checked: S,
		onChange: (e) => c({ reduceMotion: e })
	}), /* @__PURE__ */ e.createElement(L, null));
}
//#endregion
//#region src/index.tsx
var V = "safelight.accessibility.styles", H = /* @__PURE__ */ "a11y.wcag.contrast.vision.colour blind.color blind.colorblind.protanopia.deuteranopia.tritanopia.focus.zoom.magnify.scale.legible.readable.text size.font size.uppercase.caps.hit target.transparency.opacity.motion.system.os.prefers.forced colours.high contrast mode.keyboard.match system accessibility settings.high contrast.interface scale.larger text.larger controls.lowercase headings.strong focus indicator.reduce transparency.colour label names.color label names.colour-vision simulation.color-vision simulation.colour vision simulation.color vision simulation.keyboard canvas editing.editing highlights.reduce motion.custom colours.custom colors".split(".");
function U(e) {
	n(e), e.accessibility.activate(), e.registerStylesheet({
		id: V,
		css: a(e.ui.tokens)
	}), e.registerSettings({
		title: "Accessibility",
		order: 0,
		fields: [],
		component: B,
		keywords: H
	});
}
function W() {
	t.accessibility.deactivate();
}
//#endregion
export { H as SETTINGS_KEYWORDS, V as STYLESHEET_ID, U as activate, W as deactivate };

//# sourceMappingURL=index.js.map