//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/styles.ts
var r = "safelight-a11y", i = {
	colorLabel: `${r}-color-label`,
	swatch: `${r}-swatch`
}, a = i, o = `--${r}-swatch-alpha`;
function s(e) {
	return `
:where(.${a.colorLabel}) { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: ${e.textSecondary}; }
:where(.${a.swatch}) { align-self: stretch; height: auto; width: 1.5rem; flex-shrink: 0; cursor: pointer; border-radius: 0.25rem; border: 1px solid ${e.border}; background: conic-gradient(${e.textMuted} 25%, ${e.surface2} 0 50%, ${e.textMuted} 0 75%, ${e.surface2} 0) 0 0 / 8px 8px; background-clip: padding-box; padding: 0; overflow: hidden; }
:where(.${a.swatch})::-webkit-color-swatch-wrapper { padding: 0; }
:where(.${a.swatch})::-webkit-color-swatch { border: none; border-radius: 0; opacity: var(${o}, 1); }
html.sl-larger-text .${a.colorLabel} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/ColorOverrides.tsx
var c = "Retune the interface colours below for the current theme. Each field starts at the colour on screen; edited colours override the theme (and high contrast) and are saved per theme. Text colours show their contrast against what they sit on: aim for 4.5:1 or higher.", l = "Draw your saved colours again: Safelight dropped some of them when the window's transparency changed", u = "Turn Reduce transparency off first: while it's on, Safelight would draw your saved colours and the theme's panels translucent", d = {
	minWidth: "3.75rem",
	display: "inline-flex",
	justifyContent: "flex-end",
	flexShrink: 0
}, f = [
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
], p = { "--color-on-accent": "#ffffff" }, m = ["--color-surface-0", "--color-surface-1"], h = new Set(f.map((e) => e.var)), g = [...h, ...f.flatMap((e) => e.textOn ? [e.textOn] : [])], _ = {
	r: 0,
	g: 0,
	b: 0,
	a: 1
}, v = {
	r: 255,
	g: 255,
	b: 255,
	a: 1
};
function y(e) {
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
function b(e, t) {
	let n = /^(-?\d*\.?\d+)(%?)$/.exec(e);
	if (!n) return null;
	let r = parseFloat(n[1]);
	return n[2] ? r / 100 * t : r;
}
function x(e) {
	let t;
	if (e.includes(",")) t = e.split(",").map((e) => e.trim());
	else {
		let [n, r, i] = e.split("/").map((e) => e.trim());
		if (i != null) return null;
		t = n.split(/\s+/), r != null && t.push(r);
	}
	return t.length === 3 || t.length === 4 ? t : null;
}
function S(e, t, n) {
	let r = (t) => (t + e / 30) % 12, i = (e) => n - t * Math.min(n, 1 - n) * Math.max(-1, Math.min(r(e) - 3, 9 - r(e), 1));
	return [
		i(0) * 255,
		i(8) * 255,
		i(4) * 255
	];
}
var C = /^rgba?\(\s*from\s+(.+?)\s+r\s+g\s+b\s*(?:\/\s*(\S+)\s*)?\)$/;
function w(e) {
	let t = C.exec(e);
	if (!t) return null;
	let n = T(t[1]);
	if (!n) return null;
	if (t[2] == null || t[2] === "alpha") return n;
	let r = b(t[2], 1);
	return r == null ? null : {
		...n,
		a: r
	};
}
function T(e) {
	let t = e.trim().toLowerCase();
	if (t === "transparent") return {
		..._,
		a: 0
	};
	if (/^rgba?\(\s*from\s/.test(t)) return w(t);
	let n = /^(rgba?|hsla?)\((.*)\)$/.exec(t);
	if (!n) return y(t.replace(/^#/, ""));
	let r = x(n[2]);
	if (!r) return null;
	let i = r[3] == null ? 1 : b(r[3], 1);
	if (i == null) return null;
	if (n[1].startsWith("rgb")) {
		let [e, t, n] = r.slice(0, 3).map((e) => b(e, 255));
		return e == null || t == null || n == null ? null : {
			r: e,
			g: t,
			b: n,
			a: i
		};
	}
	let a = b(r[0].replace(/deg$/, ""), 360), o = r[1].endsWith("%") ? b(r[1], 1) : null, s = r[2].endsWith("%") ? b(r[2], 1) : null;
	if (a == null || o == null || s == null) return null;
	let [c, l, u] = S((a % 360 + 360) % 360, o, s);
	return {
		r: c,
		g: l,
		b: u,
		a: i
	};
}
var E = (e) => Math.min(255, Math.max(0, Math.round(e))), D = (e) => E(e).toString(16).padStart(2, "0");
function O(e, t = !0) {
	let n = `#${D(e.r)}${D(e.g)}${D(e.b)}`, r = E(Math.min(1, Math.max(0, e.a)) * 255);
	return t && r < 255 ? `${n}${D(r)}` : n;
}
function k(e) {
	let t = T(e);
	return t ? O(t) : null;
}
function A(e, t) {
	let n = k(t);
	return e == null || n == null || T(e) == null || [e, C.exec(e.trim().toLowerCase())?.[1]].some((e) => e != null && k(e) === n);
}
function j(e, t) {
	let n = (t, n) => t * e.a + n * (1 - e.a);
	return {
		r: n(e.r, t.r),
		g: n(e.g, t.g),
		b: n(e.b, t.b),
		a: 1
	};
}
function M(e) {
	let t = (e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	};
	return .2126 * t(e.r) + .7152 * t(e.g) + .0722 * t(e.b);
}
function N(e, t) {
	let n = M(e), r = M(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}
function P() {
	let e = getComputedStyle(document.documentElement), t = {};
	for (let n of g) {
		let r = e.getPropertyValue(n).trim();
		r !== "" && (t[n] = r);
	}
	return JSON.stringify(t);
}
function F(e) {
	let t = new MutationObserver(e);
	return t.observe(document.documentElement, {
		attributes: !0,
		attributeFilter: ["style", "class"]
	}), () => t.disconnect();
}
function I() {
	return document.documentElement.classList.contains("sl-opaque");
}
function L() {
	let t = e.useSyncExternalStore(F, P);
	return e.useMemo(() => JSON.parse(t), [t]);
}
function R() {
	let { Button: n, Row: r, Section: i, Stack: a } = t.ui, o = t.registry.use((e) => e.themes), s = t.stores.useThemeStore((e) => e.activeId), d = t.stores.useSettings((e) => e.colorOverrides), g = L(), y = e.useSyncExternalStore(F, I), b = o[s], x = b?.vars ?? {}, S = d[s] ?? {}, C = Object.keys(S).length > 0, w = new Set(f.filter((e) => S[e.var] != null && !A(g[e.var], S[e.var])).map((e) => e.var)), E = (e) => {
		let t = [
			g[e],
			h.has(e) ? S[e] : void 0,
			x[e],
			p[e]
		].filter((e) => e != null);
		return t.find((e) => T(e) != null) ?? t[0] ?? "";
	}, D = (e) => T(E(e)), O = b?.colorScheme === "light" ? v : _, M = (e) => e.reduce((e, t) => {
		let n = D(t);
		return e && n ? j(n, e) : null;
	}, O), P = (e) => {
		let t = e.text ? {
			text: e.var,
			fills: m
		} : e.textOn ? {
			text: e.textOn,
			fills: [...m, e.var]
		} : null;
		if (!t) return null;
		let n = D(t.text), r = M(t.fills);
		if (!n || !r) return null;
		let i = [t.text, ...t.fills];
		return {
			ratio: N(j(n, r), r),
			translucent: i.some((e) => (D(e)?.a ?? 1) < 1)
		};
	}, R = f.map((e) => k(E(e.var)) ?? E(e.var)), B = Math.max(7, ...R.map((e) => e.length)), V = (e, n) => {
		t.appSettings.update({ colorOverrides: {
			...d,
			[s]: {
				...S,
				[e]: n
			}
		} });
	}, H = (e) => {
		let n = { ...S };
		delete n[e];
		let r = { ...d };
		Object.keys(n).length > 0 ? r[s] = n : delete r[s], t.appSettings.update({ colorOverrides: r });
	};
	return b ? /* @__PURE__ */ e.createElement(i, {
		title: /* @__PURE__ */ e.createElement("span", { title: c }, "Custom colours — ", b.name),
		right: C ? /* @__PURE__ */ e.createElement(r, { gap: 4 }, w.size > 0 && /* @__PURE__ */ e.createElement(n, {
			size: "sm",
			onClick: () => {
				y || t.appSettings.update({ colorOverrides: {
					...d,
					[s]: { ...S }
				} });
			},
			disabled: y,
			title: y ? u : l
		}, "Reapply"), /* @__PURE__ */ e.createElement(n, {
			size: "sm",
			onClick: () => {
				let e = { ...d };
				delete e[s], t.appSettings.update({ colorOverrides: e });
			}
		}, "Reset all")) : null
	}, /* @__PURE__ */ e.createElement(a, { gap: 4 }, f.map((t, n) => /* @__PURE__ */ e.createElement(z, {
		key: t.var,
		label: t.label,
		value: R[n],
		hexChars: B,
		saved: S[t.var],
		drawn: !w.has(t.var),
		othersNotDrawn: [...w].some((e) => e !== t.var),
		reapplyHeld: y,
		contrast: P(t),
		measures: t.textOn ? "Contrast of the text drawn on this fill" : "Contrast against the panel background",
		backdrop: O === v ? "white" : "black",
		onSet: (e) => V(t.var, e),
		onClear: () => H(t.var)
	})))) : null;
}
function z({ label: n, value: r, hexChars: a, saved: s, drawn: c, othersNotDrawn: l, reapplyHeld: u, contrast: f, measures: p, backdrop: m, onSet: h, onClear: g }) {
	let { Badge: _, Button: v, Row: y, TextInput: b } = t.ui, [x, S] = e.useState(r);
	e.useEffect(() => S(r), [r]);
	let C = T(r), w = C ? O(C, !1) : "#000000", E = { [o]: String(Math.round(Math.min(1, Math.max(0, C?.a ?? 1)) * 1e3) / 1e3) }, D = (e) => {
		let t = T(e);
		t && h(O({
			...t,
			a: C && C.a > 0 ? C.a : 1
		}));
	}, A = (e) => {
		let t = k(e);
		t ? h(t) : S(r);
	}, j = s == null ? null : k(s) ?? s, M = (c || j == null ? "Reset to theme default" : `Remove your saved colour ${j}, which isn't on screen`) + (l ? ". Your other saved colours are drawn again too." : ""), N = f != null && f.ratio >= 4.5, P = `${p} (WCAG AA needs 4.5:1)` + (f?.translucent ? `. These colours are translucent, so it is measured over a ${m} backdrop; what shows through the window changes it.` : "");
	return /* @__PURE__ */ e.createElement(y, { gap: 8 }, /* @__PURE__ */ e.createElement("span", {
		className: i.colorLabel,
		title: n
	}, n), !c && j != null && /* @__PURE__ */ e.createElement("span", { title: `Your saved colour ${j} isn't on screen: Safelight drew the theme's colour over it when the window's transparency changed. ${u ? "Turn Reduce transparency off, then Reapply draws it again." : "Reapply draws it again."}` }, /* @__PURE__ */ e.createElement(_, null, "Not applied")), /* @__PURE__ */ e.createElement("span", { style: d }, f != null && /* @__PURE__ */ e.createElement("span", { title: P }, /* @__PURE__ */ e.createElement(_, null, N ? "✓" : "✗", " ", f.ratio.toFixed(1), ":1"))), /* @__PURE__ */ e.createElement("input", {
		type: "color",
		value: w,
		onChange: (e) => D(e.target.value),
		"aria-label": `${n} colour picker`,
		className: i.swatch,
		style: E
	}), /* @__PURE__ */ e.createElement(b, {
		value: x,
		spellCheck: !1,
		onChange: S,
		onBlur: (e) => A(e.target.value),
		onKeyDown: (e) => {
			e.key === "Enter" && A(e.currentTarget.value);
		},
		"aria-label": `${n} hex value`,
		style: {
			width: `calc(${a + 2}ch + 16px)`,
			textAlign: "right"
		}
	}), /* @__PURE__ */ e.createElement(v, {
		variant: "ghost",
		size: "sm",
		onClick: g,
		disabled: s == null,
		"aria-label": `Reset ${n} to the theme default`,
		title: M
	}, "↺"));
}
//#endregion
//#region src/AccessibilitySettings.tsx
var B = [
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
function V() {
	let { Field: n, OptionRow: r, ToggleField: i } = t.preferences.fields, { ScaleStepper: a } = t.components, { Stack: o } = t.ui, s = t.stores.useSettings, c = t.appSettings.update, l = s((e) => e.syncOSAccessibility), u = s((e) => e.highContrast), d = s((e) => e.uiScale), f = s((e) => e.largerText), p = s((e) => e.largerControls), m = s((e) => e.lowercaseHeadings), h = s((e) => e.strongFocus), g = s((e) => e.reduceTransparency), _ = s((e) => e.colorVisionFilter), v = s((e) => e.keyboardCanvasEditing), y = s((e) => e.editingHighlights), b = s((e) => e.reduceMotion);
	return /* @__PURE__ */ e.createElement(o, { gap: 16 }, /* @__PURE__ */ e.createElement(i, {
		label: "Match system accessibility settings",
		hint: "Also apply your operating system's reduced-motion, increased-contrast and reduced-transparency preferences. The options below add to these — they never switch a system preference back off. (Windows High Contrast mode is always respected.)",
		checked: l,
		onChange: (e) => c({ syncOSAccessibility: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: "High contrast",
		hint: "Override the current theme with a maximal-contrast palette. The Dark and Neutral themes switch to a high-contrast dark palette; the Light theme to a high-contrast light one. Your default theme is left unchanged while this is off.",
		checked: u,
		onChange: (e) => c({ highContrast: e })
	}), /* @__PURE__ */ e.createElement(n, {
		label: "Interface scale",
		hint: "Enlarges the whole interface — text included — up to 200%. The same control lives under Interface ▸ Interface scale."
	}, /* @__PURE__ */ e.createElement(a, {
		value: d,
		onChange: (e) => c({ uiScale: e }),
		label: "Interface scale"
	})), /* @__PURE__ */ e.createElement(i, {
		label: "Larger text",
		hint: "Enlarge the smallest labels and drop their all-caps styling so they read as words — without scaling the rest of the interface. Best for cramped labels; it can reflow tight rows.",
		checked: f,
		onChange: (e) => c({ largerText: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: "Larger controls",
		hint: "Grow buttons and inputs to a comfortable minimum size (≥24px) for easier pointing. Can loosen dense toolbars.",
		checked: p,
		onChange: (e) => c({ largerControls: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: "Lowercase headings",
		hint: "Show the all-caps section headings in Title Case (capitalize the first letter of each word) instead of UPPERCASE, which is harder to read at a glance.",
		checked: m,
		onChange: (e) => c({ lowercaseHeadings: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: "Strong focus indicator",
		hint: "Draw a thick outline around whichever control has keyboard focus, so it's easy to see where you are when navigating by keyboard.",
		checked: h,
		onChange: (e) => c({ strongFocus: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: "Reduce transparency",
		hint: "Make translucent backgrounds opaque so edges and content read clearly.",
		checked: g,
		onChange: (e) => c({ reduceTransparency: e })
	}), /* @__PURE__ */ e.createElement(n, {
		label: "Colour-vision simulation",
		hint: "Filters the whole window so you can check how the interface and your photo read to colour-blind viewers. This recolours the image too — turn it off for colour-critical editing."
	}, /* @__PURE__ */ e.createElement(r, {
		value: _,
		options: B,
		onChange: (e) => c({ colorVisionFilter: e })
	})), /* @__PURE__ */ e.createElement(i, {
		label: "Keyboard canvas editing",
		hint: "Edit direct-manipulation tools with the keyboard: focus a tool (e.g. the tone curve) and use the arrow keys. Also shows the tone curve's numeric point editor (In/Out, prev/next, add/remove).",
		checked: v,
		onChange: (e) => c({ keyboardCanvasEditing: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: "Editing highlights",
		hint: "Draw the selection/focus ring on the active point in canvas editors (such as the tone curve). Turn off to hide these visible editing highlights.",
		checked: y,
		onChange: (e) => c({ editingHighlights: e })
	}), /* @__PURE__ */ e.createElement(i, {
		label: "Reduce motion",
		hint: "Minimize animated UI affordances.",
		checked: b,
		onChange: (e) => c({ reduceMotion: e })
	}), /* @__PURE__ */ e.createElement(R, null));
}
//#endregion
//#region src/index.tsx
var H = "safelight.accessibility.styles", U = /* @__PURE__ */ "a11y.wcag.contrast.vision.colour blind.color blind.colorblind.protanopia.deuteranopia.tritanopia.focus.zoom.magnify.scale.legible.readable.text size.font size.uppercase.caps.hit target.transparency.opacity.motion.system.os.prefers.forced colours.high contrast mode.keyboard.match system accessibility settings.high contrast.interface scale.larger text.larger controls.lowercase headings.strong focus indicator.reduce transparency.colour-vision simulation.color-vision simulation.colour vision simulation.color vision simulation.keyboard canvas editing.editing highlights.reduce motion.custom colours.custom colors".split(".");
function W(e) {
	n(e), e.accessibility.activate(), e.registerStylesheet({
		id: H,
		css: s(e.ui.tokens)
	}), e.registerSettings({
		title: "Accessibility",
		order: 0,
		fields: [],
		component: V,
		keywords: U
	});
}
function G() {
	t.accessibility.deactivate();
}
//#endregion
export { U as SETTINGS_KEYWORDS, H as STYLESHEET_ID, W as activate, G as deactivate };

//# sourceMappingURL=index.js.map