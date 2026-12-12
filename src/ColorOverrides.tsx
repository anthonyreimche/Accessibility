// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Custom UI colour overrides for the active theme: retune the interface's
// colour tokens with a hex field + core's colour picker when the theme's own
// choices don't suit (low vision, bright ambient light, personal preference).
// Overrides are stored per theme in the app settings and applied over the
// theme — and over high contrast — by core's accessibility engine. Each row
// starts at the colour on screen, and text colours show a live WCAG contrast
// ratio against what they sit on so users can self-correct. The controls fill
// shows the contrast of the text core draws on it, whose colour core doesn't
// let a custom colour change. A saved colour core isn't drawing (it repaints
// a glass theme's own colours when the window material changes) is marked
// Not applied, and Reapply saves the colours again so core draws them. Reapply
// is held while Reduce transparency is on: core then writes every saved colour
// and theme surface as written, translucent, instead of opaque.

import type { CSSProperties } from "react";
import { React, api } from "./rt";
import { CLASSES } from "./styles";

const NOTE =
  "Retune the interface colours below for the current theme. Each field starts at the colour on screen; edited colours override the theme (and high contrast) and are saved per theme. Text colours show their contrast against what they sit on: aim for 4.5:1 or higher.";

const REAPPLY_TITLE =
  "Draw your saved colours again: Safelight dropped some of them when the window's transparency changed";

const REAPPLY_HELD_TITLE =
  "Turn Reduce transparency off first: while it's on, Safelight would draw your saved colours and the theme's panels translucent";

/** The contrast chip's tooltip, by the pair it measures and, for translucent
 *  colours, the backdrop they're measured over. */
const CONTRAST_TITLES = {
  panel: {
    opaque: "Contrast against the panel background (WCAG AA needs 4.5:1)",
    black:
      "Contrast against the panel background (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a black backdrop; what shows through the window changes it.",
    white:
      "Contrast against the panel background (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a white backdrop; what shows through the window changes it.",
  },
  fill: {
    opaque: "Contrast of the text drawn on this fill (WCAG AA needs 4.5:1)",
    black:
      "Contrast of the text drawn on this fill (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a black backdrop; what shows through the window changes it.",
    white:
      "Contrast of the text drawn on this fill (WCAG AA needs 4.5:1). These colours are translucent, so it is measured over a white backdrop; what shows through the window changes it.",
  },
} as const;

/** Wide enough for the widest contrast chip, so the chips form one column. */
const CONTRAST_SLOT: CSSProperties = {
  minWidth: "3.75rem",
  display: "inline-flex",
  justifyContent: "flex-end",
  flexShrink: 0,
};

export const OVERRIDE_FIELDS: {
  var: string;
  label: string;
  /** Text, measured against the panel background. */
  text?: boolean;
  /** A fill, measured against the text core draws on it in this colour. */
  textOn?: string;
}[] = [
  { var: "--color-surface-0", label: "Background — base" },
  { var: "--color-surface-1", label: "Background — panels" },
  { var: "--color-surface-2", label: "Background — raised" },
  { var: "--color-surface-3", label: "Background — raised +" },
  { var: "--color-surface-4", label: "Background — raised ++" },
  { var: "--color-border", label: "Border" },
  { var: "--color-border-subtle", label: "Border — subtle" },
  { var: "--color-text-primary", label: "Text — primary", text: true },
  { var: "--color-text-secondary", label: "Text — secondary", text: true },
  { var: "--color-text-muted", label: "Text — muted", text: true },
  { var: "--color-accent", label: "Accent" },
  { var: "--color-accent-hover", label: "Accent — hover" },
  { var: "--color-slider-fill", label: "Controls / selection", textOn: "--color-on-accent" },
];

type OverrideField = (typeof OVERRIDE_FIELDS)[number];

/** What the core draws for a token a theme leaves unset, mirroring its index.css defaults. */
const CORE_DEFAULTS: Record<string, string> = { "--color-on-accent": "#ffffff" };

const PANEL_LAYERS = ["--color-surface-0", "--color-surface-1"];

/** Channels 0..255, alpha 0..1. */
interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

const OVERRIDABLE = new Set(OVERRIDE_FIELDS.map((f) => f.var));
const READ_VARS = [...OVERRIDABLE, ...OVERRIDE_FIELDS.flatMap((f) => (f.textOn ? [f.textOn] : []))];

const BLACK: Rgba = { r: 0, g: 0, b: 0, a: 1 };
const WHITE: Rgba = { r: 255, g: 255, b: 255, a: 1 };

function parseHex(digits: string): Rgba | null {
  if (!/^[0-9a-f]+$/.test(digits)) return null;
  const pairs =
    digits.length === 3 || digits.length === 4
      ? [...digits].map((d) => d + d)
      : digits.length === 6 || digits.length === 8
        ? (digits.match(/../g) ?? [])
        : null;
  if (!pairs) return null;
  const [r, g, b, a = 255] = pairs.map((p) => parseInt(p, 16));
  return { r, g, b, a: a / 255 };
}

/** A number, or a percentage of `full`. */
function parseAmount(raw: string, full: number): number | null {
  const m = /^(-?\d*\.?\d+)(%?)$/.exec(raw);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] ? (n / 100) * full : n;
}

/** The arguments of an rgb()/hsl() call, in the comma or the space-and-slash syntax. */
function functionArgs(body: string): string[] | null {
  let parts: string[];
  if (body.includes(",")) {
    parts = body.split(",").map((p) => p.trim());
  } else {
    const [channels, alpha, extra] = body.split("/").map((p) => p.trim());
    if (extra != null) return null;
    parts = channels.split(/\s+/);
    if (alpha != null) parts.push(alpha);
  }
  return parts.length === 3 || parts.length === 4 ? parts : null;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const f = (n: number) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

const RELATIVE = /^rgba?\(\s*from\s+(.+?)\s+r\s+g\s+b\s*(?:\/\s*(\S+)\s*)?\)$/;

/** `rgb(from <colour> r g b [/ alpha])`, the relative colour core writes to
 *  make a glass surface opaque, with the channels passed through unchanged. */
function parseRelative(v: string): Rgba | null {
  const m = RELATIVE.exec(v);
  if (!m) return null;
  const origin = parseColour(m[1]);
  if (!origin) return null;
  if (m[2] == null || m[2] === "alpha") return origin;
  const a = parseAmount(m[2], 1);
  return a == null ? null : { ...origin, a };
}

/** The CSS colour notations themes and core use: hex (3, 4, 6 or 8 digits,
 *  `#` optional), rgb()/rgba(), hsl()/hsla(), `transparent` and the relative
 *  `rgb(from …)`. */
function parseColour(raw: string): Rgba | null {
  const v = raw.trim().toLowerCase();
  if (v === "transparent") return { ...BLACK, a: 0 };
  if (/^rgba?\(\s*from\s/.test(v)) return parseRelative(v);
  const fn = /^(rgba?|hsla?)\((.*)\)$/.exec(v);
  if (!fn) return parseHex(v.replace(/^#/, ""));
  const args = functionArgs(fn[2]);
  if (!args) return null;
  const a = args[3] != null ? parseAmount(args[3], 1) : 1;
  if (a == null) return null;
  if (fn[1].startsWith("rgb")) {
    const [r, g, b] = args.slice(0, 3).map((c) => parseAmount(c, 255));
    return r == null || g == null || b == null ? null : { r, g, b, a };
  }
  const h = parseAmount(args[0].replace(/deg$/, ""), 360);
  const s = args[1].endsWith("%") ? parseAmount(args[1], 1) : null;
  const l = args[2].endsWith("%") ? parseAmount(args[2], 1) : null;
  if (h == null || s == null || l == null) return null;
  const [r, g, b] = hslToRgb(((h % 360) + 360) % 360, s, l);
  return { r, g, b, a };
}

const clampByte = (n: number) => Math.min(255, Math.max(0, Math.round(n)));
const byteHex = (n: number) => clampByte(n).toString(16).padStart(2, "0");

/** #rrggbb, or #rrggbbaa for a colour that isn't opaque unless `withAlpha` is off. */
function formatHex(c: Rgba, withAlpha = true): string {
  const rgb = `#${byteHex(c.r)}${byteHex(c.g)}${byteHex(c.b)}`;
  const alpha = clampByte(Math.min(1, Math.max(0, c.a)) * 255);
  return withAlpha && alpha < 255 ? `${rgb}${byteHex(alpha)}` : rgb;
}

/** Any accepted colour spelling as #rrggbb (#rrggbbaa with alpha), or null if invalid. */
export function normalizeColour(raw: string): string | null {
  const c = parseColour(raw);
  return c ? formatHex(c) : null;
}

/** Whether core draws `saved` for a token it shows as `onScreen`, as written
 *  or made opaque for Reduce transparency. A screen value that can't be read
 *  is taken as drawn, since there is nothing to tell the user. */
function drawsSaved(onScreen: string | undefined, saved: string): boolean {
  const want = normalizeColour(saved);
  if (onScreen == null || want == null || parseColour(onScreen) == null) return true;
  const origin = RELATIVE.exec(onScreen.trim().toLowerCase())?.[1];
  return [onScreen, origin].some((v) => v != null && normalizeColour(v) === want);
}

/** `top` laid over an opaque `bottom`. */
function over(top: Rgba, bottom: Rgba): Rgba {
  const mix = (t: number, b: number) => t * top.a + b * (1 - top.a);
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a: 1 };
}

function relLuminance(c: Rgba): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

function ratio(a: Rgba, b: Rgba): number {
  const la = relLuminance(a);
  const lb = relLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** WCAG contrast ratio between two opaque colours, or null if either is invalid. */
export function contrastRatio(a: string, b: string): number | null {
  const ca = parseColour(a);
  const cb = parseColour(b);
  return ca && cb ? ratio(ca, cb) : null;
}

/** Each token as the page draws it (the theme, high contrast, Reduce
 *  transparency and the custom colours composed by core), leaving out the
 *  unset ones; JSON, so an unchanged screen reads as the same snapshot. */
function readScreen(): string {
  const styles = getComputedStyle(document.documentElement);
  const out: Record<string, string> = {};
  for (const k of READ_VARS) {
    const v = styles.getPropertyValue(k).trim();
    if (v !== "") out[k] = v;
  }
  return JSON.stringify(out);
}

/** Core repaints :root for settings, OS preferences and the window material,
 *  some of them after a round trip to the window, so the root itself is
 *  watched rather than the settings behind it. */
function subscribeScreen(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  return () => observer.disconnect();
}

/** Whether Reduce transparency is on, by the class core sets for it or for
 *  the OS preference it follows. */
function readOpaque(): boolean {
  return document.documentElement.classList.contains("sl-opaque");
}

function useScreen(): Record<string, string> {
  const snapshot = React.useSyncExternalStore(subscribeScreen, readScreen);
  return React.useMemo(() => JSON.parse(snapshot) as Record<string, string>, [snapshot]);
}

interface Measured {
  ratio: number;
  translucent: boolean;
}

export function ColorOverrides() {
  const { Button, Row, Section, Stack } = api.ui;
  const themes = api.registry.use((s) => s.themes);
  const activeId = api.stores.useThemeStore((s) => s.activeId);
  const overridesAll = api.stores.useSettings((s) => s.colorOverrides);
  const screen = useScreen();
  const opaque = React.useSyncExternalStore(subscribeScreen, readOpaque);
  const t = api.i18n.useT();

  const theme = themes[activeId];
  const themeVars = theme?.vars ?? {};
  const ov = overridesAll[activeId] ?? {};
  const anyOverridden = Object.keys(ov).length > 0;
  const notDrawn = new Set(
    OVERRIDE_FIELDS.filter((f) => ov[f.var] != null && !drawsSaved(screen[f.var], ov[f.var])).map((f) => f.var),
  );

  /** The first readable of: what the page draws, the saved custom colour,
   *  the theme's value, core's default. The page comes first because core
   *  doesn't always draw a saved colour: on a theme with a window material it
   *  repaints the theme's own colours over it when the material changes. */
  const effective = (k: string): string => {
    const sources = [screen[k], OVERRIDABLE.has(k) ? ov[k] : undefined, themeVars[k], CORE_DEFAULTS[k]];
    const present = sources.filter((v): v is string => v != null);
    return present.find((v) => parseColour(v) != null) ?? present[0] ?? "";
  };
  const colour = (k: string): Rgba | null => parseColour(effective(k));

  // What shows through a translucent window can't be read, so translucent
  // colours are laid over a backdrop of the theme's own polarity.
  const backdrop = theme?.colorScheme === "light" ? WHITE : BLACK;
  const layered = (keys: string[]): Rgba | null =>
    keys.reduce<Rgba | null>((under, k) => {
      const c = colour(k);
      return under && c ? over(c, under) : null;
    }, backdrop);
  const measure = (f: OverrideField): Measured | null => {
    const pair = f.text
      ? { text: f.var, fills: PANEL_LAYERS }
      : f.textOn
        ? { text: f.textOn, fills: [...PANEL_LAYERS, f.var] }
        : null;
    if (!pair) return null;
    const text = colour(pair.text);
    const fill = layered(pair.fills);
    if (!text || !fill) return null;
    const involved = [pair.text, ...pair.fills];
    return { ratio: ratio(over(text, fill), fill), translucent: involved.some((k) => (colour(k)?.a ?? 1) < 1) };
  };

  const values = OVERRIDE_FIELDS.map((f) => normalizeColour(effective(f.var)) ?? effective(f.var));
  const hexChars = Math.max(7, ...values.map((v) => v.length));

  const setOverride = (k: string, hex: string) => {
    api.appSettings.update({
      colorOverrides: { ...overridesAll, [activeId]: { ...ov, [k]: hex } },
    });
  };
  const clearOverride = (k: string) => {
    const themeOv = { ...ov };
    delete themeOv[k];
    const next = { ...overridesAll };
    if (Object.keys(themeOv).length > 0) next[activeId] = themeOv;
    else delete next[activeId];
    api.appSettings.update({ colorOverrides: next });
  };
  // Core composes every saved colour whenever the settings change, so saving
  // the same ones again draws them all, as any edit or reset here also does.
  const reapply = () => {
    if (opaque) return;
    api.appSettings.update({ colorOverrides: { ...overridesAll, [activeId]: { ...ov } } });
  };
  const resetAll = () => {
    const next = { ...overridesAll };
    delete next[activeId];
    api.appSettings.update({ colorOverrides: next });
  };

  if (!theme) return null;

  return (
    <Section
      title={<span title={t(NOTE)}>{t("Custom colours — {theme}", { theme: theme.name })}</span>}
      right={
        anyOverridden ? (
          <Row gap={4}>
            {notDrawn.size > 0 && (
              <Button size="sm" onClick={reapply} disabled={opaque} title={t(opaque ? REAPPLY_HELD_TITLE : REAPPLY_TITLE)}>
                {t("Reapply")}
              </Button>
            )}
            <Button size="sm" onClick={resetAll}>
              {t("Reset all")}
            </Button>
          </Row>
        ) : null
      }
    >
      <Stack gap={4}>
        {OVERRIDE_FIELDS.map((f, i) => (
          <ColorRow
            key={f.var}
            label={t(f.label)}
            value={values[i]}
            hexChars={hexChars}
            saved={ov[f.var]}
            drawn={!notDrawn.has(f.var)}
            othersNotDrawn={[...notDrawn].some((k) => k !== f.var)}
            reapplyHeld={opaque}
            contrast={measure(f)}
            measures={f.textOn ? "fill" : "panel"}
            backdrop={backdrop === WHITE ? "white" : "black"}
            onSet={(hex) => setOverride(f.var, hex)}
            onClear={() => clearOverride(f.var)}
          />
        ))}
      </Stack>
    </Section>
  );
}

function ColorRow({
  label,
  value,
  hexChars,
  saved,
  drawn,
  othersNotDrawn,
  reapplyHeld,
  contrast,
  measures,
  backdrop,
  onSet,
  onClear,
}: {
  label: string;
  value: string;
  /** The longest value in the section, so every field is one width. */
  hexChars: number;
  /** The saved custom colour, if any. */
  saved: string | undefined;
  /** False when a colour is saved but core draws something else. */
  drawn: boolean;
  /** Another row's saved colour isn't drawn, so any save here brings it back. */
  othersNotDrawn: boolean;
  /** Reapply is held while Reduce transparency is on. */
  reapplyHeld: boolean;
  contrast: Measured | null;
  /** The pair the badge measures: text on the panel, or text on this fill. */
  measures: keyof typeof CONTRAST_TITLES;
  backdrop: "white" | "black";
  onSet: (hex: string) => void;
  onClear: () => void;
}) {
  const { Badge, Button, ColourSwatchPicker, Row, TextInput } = api.ui;
  const t = api.i18n.useT();
  // Local text so intermediate/invalid typing doesn't fight the controlled value;
  // commit only a valid colour, revert to the effective value on blur if invalid.
  const [text, setText] = React.useState(value);
  React.useEffect(() => setText(value), [value]);

  const current = parseColour(value);
  const pickerValue = current ? formatHex(current) : "#000000";
  const pick = (hex: string) => {
    const picked = parseColour(hex);
    if (!picked) return;
    // A new colour picked for a fully transparent one would never show.
    const recoloured = current != null && formatHex(picked, false) !== formatHex(current, false);
    onSet(formatHex(picked.a === 0 && current?.a === 0 && recoloured ? { ...picked, a: 1 } : picked));
  };
  const commit = (raw: string) => {
    const hex = normalizeColour(raw);
    if (hex) onSet(hex);
    else setText(value);
  };
  const savedHex = saved == null ? null : (normalizeColour(saved) ?? saved);
  const resetTitle =
    drawn || savedHex == null
      ? t(othersNotDrawn ? "Reset to theme default. Your other saved colours are drawn again too." : "Reset to theme default")
      : t(
          othersNotDrawn
            ? "Remove your saved colour {colour}, which isn't on screen. Your other saved colours are drawn again too."
            : "Remove your saved colour {colour}, which isn't on screen",
          { colour: savedHex },
        );
  const aaPass = contrast != null && contrast.ratio >= 4.5;
  const contrastTitle = t(CONTRAST_TITLES[measures][contrast?.translucent ? backdrop : "opaque"]);

  return (
    <Row gap={8}>
      <span className={CLASSES.colorLabel} title={label}>
        {label}
      </span>
      {!drawn && savedHex != null && (
        <span
          title={t(
            reapplyHeld
              ? "Your saved colour {colour} isn't on screen: Safelight drew the theme's colour over it when the window's transparency changed. Turn Reduce transparency off, then Reapply draws it again."
              : "Your saved colour {colour} isn't on screen: Safelight drew the theme's colour over it when the window's transparency changed. Reapply draws it again.",
            { colour: savedHex },
          )}
        >
          <Badge>{t("Not applied")}</Badge>
        </span>
      )}
      <span style={CONTRAST_SLOT}>
        {contrast != null && (
          <span title={contrastTitle}>
            <Badge>
              {aaPass ? "✓" : "✗"} {contrast.ratio.toFixed(1)}:1
            </Badge>
          </span>
        )}
      </span>
      <ColourSwatchPicker label={t("{label} colour", { label })} value={pickerValue} alpha onChange={pick} />
      <TextInput
        value={text}
        spellCheck={false}
        onChange={setText}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit(e.currentTarget.value);
        }}
        aria-label={t("{label} hex value", { label })}
        style={{ width: `calc(${hexChars + 2}ch + 16px)`, textAlign: "right" }}
      />
      <Button
        variant="ghost"
        size="sm"
        onClick={onClear}
        disabled={saved == null}
        aria-label={t("Reset {label} to the theme default", { label })}
        title={resetTitle}
      >
        ↺
      </Button>
    </Row>
  );
}
