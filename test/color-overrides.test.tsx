// Custom colours in a DOM, over real zustand stores: one row per themable
// token starting at the active theme's value, contrast ratios on the text
// rows, edits saved per theme through the app settings (hex field on Enter or
// blur, the kit's colour picker), invalid hex reverted, and single and whole-theme
// resets.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ColorOverrides, OVERRIDE_FIELDS, contrastRatio, normalizeColour } from "../src/ColorOverrides";
import { React, initRuntime } from "../src/rt";
import { CLASSES } from "../src/styles";
import { GLASS, LIGHT, NEUTRAL, fakeApi, type Rig } from "./support/fake-api";

afterEach(cleanup);

function mount(options: Parameters<typeof fakeApi>[0] = {}): Rig {
  const rig = fakeApi(options);
  initRuntime(rig.api);
  render(<ColorOverrides />);
  return rig;
}

const hex = (label: string) => screen.getByLabelText<HTMLInputElement>(`${label} hex value`);
const picker = (label: string) => screen.getByLabelText<HTMLInputElement>(`${label} colour`);
const clear = (label: string) => screen.getByLabelText<HTMLButtonElement>(`Reset ${label} to the theme default`);
const badges = () => [...document.querySelectorAll<HTMLElement>("[data-kit='badge']")];
const row = (label: string) => hex(label).closest<HTMLElement>("[data-kit='row']");
const notApplied = (label: string) =>
  [...(row(label)?.querySelectorAll<HTMLElement>("[data-kit='badge']") ?? [])].find((b) => b.textContent === "Not applied") ??
  null;
const colouredMarks = (badge: Element) => [...badge.querySelectorAll<HTMLElement>("*")].filter((e) => e.style.color !== "");

describe("hex helpers", () => {
  it("normalizes #rgb and rrggbb spellings and rejects the rest", () => {
    expect(normalizeColour("#ABC")).toBe("#aabbcc");
    expect(normalizeColour(" 1a2B3c ")).toBe("#1a2b3c");
    expect(normalizeColour("#12345")).toBeNull();
    expect(normalizeColour("red")).toBeNull();
  });

  it("reads the CSS colour notations themes use, keeping alpha as 8-digit hex", () => {
    expect(normalizeColour("#abcd")).toBe("#aabbccdd");
    expect(normalizeColour("#0C0C0C99")).toBe("#0c0c0c99");
    expect(normalizeColour("#0c0c0cff")).toBe("#0c0c0c");
    expect(normalizeColour("rgb(12 12 12 / 0.6)")).toBe("#0c0c0c99");
    expect(normalizeColour("rgba(255, 255, 255, 0.1)")).toBe("#ffffff1a");
    expect(normalizeColour("rgb(100% 0% 50%)")).toBe("#ff0080");
    expect(normalizeColour("hsl(0 100% 50% / 50%)")).toBe("#ff000080");
    expect(normalizeColour("hsl(120deg, 100%, 25%)")).toBe("#008000");
    expect(normalizeColour("transparent")).toBe("#00000000");
    expect(normalizeColour("rgb(1 2)")).toBeNull();
  });

  it("reads the relative colour core writes for an opaque glass surface", () => {
    expect(normalizeColour("rgb(from rgb(12 12 12 / 0.6) r g b / 1)")).toBe("#0c0c0c");
    expect(normalizeColour("rgb(from #80808052 r g b)")).toBe("#80808052");
    expect(normalizeColour("rgb(from #808080 r g b / 50%)")).toBe("#80808080");
    expect(normalizeColour("rgb(from #0c0c0c99 r g b / alpha)")).toBe("#0c0c0c99");
    expect(normalizeColour("rgb(from nope r g b / 1)")).toBeNull();
    expect(normalizeColour("rgb(from #808080 g r b / 1)")).toBeNull();
  });

  it("gives WCAG contrast ratios", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777", "#777")).toBeCloseTo(1, 5);
    expect(contrastRatio("nope", "#fff")).toBeNull();
  });
});

describe("ColorOverrides", () => {
  it("builds its text fields, colour pickers and reset buttons from the app's controls", () => {
    mount();
    expect(hex("Border").dataset.kit).toBe("text-input");
    expect(clear("Border").dataset.kit).toBe("button");
    expect(picker("Border").dataset.kit).toBe("colour-swatch-picker");
    expect(picker("Border").hasAttribute("data-alpha")).toBe(true);
    expect(document.querySelector("input[type='color']")).toBeNull();
    expect(clear("Border").closest("[data-kit='row']")).not.toBeNull();
    expect(badges()).toHaveLength(4);
  });

  it("titles its section with the kit's header, the note as its tooltip and Reset all at its right", () => {
    mount({ settings: { colorOverrides: { [NEUTRAL.id]: { "--color-border": "#111111" } } } });
    const title = screen.getByText("Custom colours — Safelight Neutral");
    expect(title.closest("[data-kit='section-title']")).not.toBeNull();
    expect(title.getAttribute("title")).toMatch(/^Retune the interface colours below for the current theme\./);
    expect(title.getAttribute("title")).toContain("Text colours show their contrast against what they sit on");
    const section = title.closest("[data-kit='section']");
    expect(section?.firstElementChild?.contains(screen.getByRole("button", { name: "Reset all" }))).toBe(true);
    expect(section?.querySelector("[data-kit='stack']")?.getAttribute("style")).toContain("gap: 4px");
  });

  it("lists every token for the active theme, starting at the theme's values", () => {
    mount();
    expect(screen.getByText("Custom colours — Safelight Neutral")).toBeTruthy();
    expect([...document.querySelectorAll(`.${CLASSES.colorLabel}`)].map((e) => e.textContent)).toEqual(
      OVERRIDE_FIELDS.map((f) => f.label),
    );
    expect(hex("Border").value).toBe("#3a3a3a");
    expect(picker("Border").value).toBe("#3a3a3a");
    expect(clear("Border").disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Reset all" })).toBeNull();
  });

  it("shows contrast on the text rows, and for the text drawn on the controls fill on that row", () => {
    mount();
    const ratios = badges();
    expect(ratios).toHaveLength(4);
    const primary = contrastRatio("#e8e8e8", "#222222") ?? 0;
    const muted = contrastRatio("#6a6a6a", "#222222") ?? 0;
    expect(ratios[0].textContent).toBe(`✓ ${primary.toFixed(1)}:1`);
    expect(ratios[2].textContent).toBe(`✗ ${muted.toFixed(1)}:1`);
    const onControls = contrastRatio("#ffffff", "#2e2e2e") ?? 0;
    expect(ratios[3].textContent).toBe(`✓ ${onControls.toFixed(1)}:1`);
    expect(ratios[3].closest("[data-kit='row']")?.textContent).toContain("Controls / selection");
  });

  it("keeps the contrast chip neutral, so its own text never fails the contrast it reports", () => {
    mount();
    expect(badges().every((b) => b.dataset.color === undefined)).toBe(true);
    expect(badges().flatMap(colouredMarks)).toEqual([]);
    expect(badges()[0].parentElement?.getAttribute("title")).toBe(
      "Contrast against the panel background (WCAG AA needs 4.5:1)",
    );
    expect(badges()[3].parentElement?.getAttribute("title")).toBe(
      "Contrast of the text drawn on this fill (WCAG AA needs 4.5:1)",
    );
  });

  it("offers no row for the text on the controls fill, which core doesn't let a custom colour change", () => {
    mount();
    expect(OVERRIDE_FIELDS.map((f) => f.var)).not.toContain("--color-on-accent");
    expect(screen.queryByLabelText("Text — on accent hex value")).toBeNull();
  });

  it("measures the text on the controls fill with the page's own text colour", () => {
    document.documentElement.style.setProperty("--color-on-accent", "#102030");
    try {
      mount();
      const ratio = contrastRatio("#102030", "#2e2e2e") ?? 0;
      expect(badges()[3].textContent).toBe(`✗ ${ratio.toFixed(1)}:1`);
    } finally {
      document.documentElement.style.removeProperty("--color-on-accent");
    }
  });

  it("measures the text on the controls fill against that fill only, not the accent tints", () => {
    const rig = mount();
    const before = badges()[3].textContent;
    fireEvent.change(hex("Accent"), { target: { value: "#f0c060" } });
    fireEvent.blur(hex("Accent"));
    expect(badges()[3].textContent).toBe(before);
    fireEvent.change(hex("Controls / selection"), { target: { value: "#f0c060" } });
    fireEvent.keyDown(hex("Controls / selection"), { key: "Enter" });
    expect(rig.settings.getState().colorOverrides[NEUTRAL.id]).toEqual({
      "--color-accent": "#f0c060",
      "--color-slider-fill": "#f0c060",
    });
    const ratio = contrastRatio("#ffffff", "#f0c060") ?? 0;
    expect(badges()[3].textContent).toBe(`✗ ${ratio.toFixed(1)}:1`);
  });

  it("saves a typed hex on Enter, normalized, for the active theme only", () => {
    const rig = mount({ settings: { colorOverrides: { [LIGHT.id]: { "--color-border": "#000000" } } } });
    fireEvent.change(hex("Border"), { target: { value: "F0A" } });
    expect(rig.updates).toEqual([]);
    fireEvent.keyDown(hex("Border"), { key: "Enter" });
    expect(rig.settings.getState().colorOverrides).toEqual({
      [LIGHT.id]: { "--color-border": "#000000" },
      [NEUTRAL.id]: { "--color-border": "#ff00aa" },
    });
    expect(hex("Border").value).toBe("#ff00aa");
    expect(clear("Border").disabled).toBe(false);
    expect(screen.getByRole("button", { name: "Reset all" }).dataset.kit).toBe("button");
  });

  it("saves a typed hex on blur and reverts an invalid one", () => {
    const rig = mount();
    fireEvent.change(hex("Accent"), { target: { value: "#123456" } });
    fireEvent.blur(hex("Accent"));
    expect(rig.settings.getState().colorOverrides[NEUTRAL.id]).toEqual({ "--color-accent": "#123456" });
    fireEvent.change(hex("Accent"), { target: { value: "#12" } });
    fireEvent.blur(hex("Accent"));
    expect(hex("Accent").value).toBe("#123456");
    expect(rig.updates).toHaveLength(1);
  });

  it("saves a colour from the picker and recomputes contrast", () => {
    const rig = mount();
    fireEvent.change(picker("Background — panels"), { target: { value: "#ffffff" } });
    expect(rig.settings.getState().colorOverrides[NEUTRAL.id]).toEqual({ "--color-surface-1": "#ffffff" });
    const primary = contrastRatio("#e8e8e8", "#ffffff") ?? 0;
    expect(badges()[0].textContent).toBe(`✗ ${primary.toFixed(1)}:1`);
  });

  it("resets one token, dropping the theme's entry when it was the last", () => {
    const rig = mount({
      settings: {
        colorOverrides: {
          [NEUTRAL.id]: { "--color-border": "#111111", "--color-accent": "#222222" },
          [LIGHT.id]: { "--color-border": "#000000" },
        },
      },
    });
    expect(hex("Border").value).toBe("#111111");
    fireEvent.click(clear("Border"));
    expect(rig.settings.getState().colorOverrides).toEqual({
      [NEUTRAL.id]: { "--color-accent": "#222222" },
      [LIGHT.id]: { "--color-border": "#000000" },
    });
    expect(hex("Border").value).toBe("#3a3a3a");
    fireEvent.click(clear("Accent"));
    expect(rig.settings.getState().colorOverrides).toEqual({ [LIGHT.id]: { "--color-border": "#000000" } });
    expect(screen.queryByRole("button", { name: "Reset all" })).toBeNull();
  });

  it("resets the whole theme and leaves other themes alone", () => {
    const rig = mount({
      settings: {
        colorOverrides: {
          [NEUTRAL.id]: { "--color-border": "#111111", "--color-accent": "#222222" },
          [LIGHT.id]: { "--color-border": "#000000" },
        },
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset all" }));
    expect(rig.updates).toEqual([{ colorOverrides: { [LIGHT.id]: { "--color-border": "#000000" } } }]);
    expect(hex("Accent").value).toBe("#333333");
  });

  it("follows a theme switch", () => {
    const rig = mount({ settings: { colorOverrides: { [LIGHT.id]: { "--color-border": "#000000" } } } });
    act(() => rig.theme.setState({ activeId: LIGHT.id }));
    expect(screen.getByText("Custom colours — Light")).toBeTruthy();
    expect(hex("Background — panels").value).toBe("#f4f4f4");
    expect(hex("Border").value).toBe("#000000");
  });

  it("sizes the hex field from its own text, so Larger text never clips the value", () => {
    mount();
    const width = hex("Border").style.width;
    expect(width).not.toMatch(/^\d+(\.\d+)?px$/);
    expect(width).toMatch(/\dch\b/);
  });

  it("widens every hex field alike when a value carries alpha", () => {
    mount();
    const opaque = hex("Border").style.width;
    cleanup();
    mount({ themes: [GLASS], activeTheme: GLASS.id });
    expect(hex("Border").style.width).not.toBe(opaque);
    expect(hex("Text — primary").style.width).toBe(hex("Border").style.width);
  });

  it("renders nothing while the active theme isn't registered", () => {
    mount({ activeTheme: "missing.theme" });
    expect(document.body.textContent).toBe("");
  });
});

describe("ColorOverrides on a translucent theme", () => {
  const glass = () => mount({ themes: [GLASS], activeTheme: GLASS.id });
  const overBlack = (v: number, a: number) => v * a;
  const glassPanel = () => {
    const base = overBlack(12, 0.6);
    const panel = 56 * 0.3 + base * 0.7;
    return `rgb(${panel} ${panel} ${panel})`;
  };

  it("shows rgb() colours as hex, with their alpha", () => {
    glass();
    expect(hex("Background — base").value).toBe("#0c0c0c99");
    expect(hex("Border").value).toBe("#80808052");
    expect(hex("Border — subtle").value).toBe("#00000000");
    expect(hex("Text — primary").value).toBe("#f5f5f5");
  });

  it("gives the pickers the colour with its own opacity, never black", () => {
    glass();
    expect(picker("Background — base").value).toBe("#0c0c0c99");
    expect(picker("Background — raised ++").value).toBe("#80808066");
    expect(picker("Border").value).toBe("#80808052");
    expect(picker("Border — subtle").value).toBe("#00000000");
    expect(picker("Text — primary").value).toBe("#f5f5f5");
  });

  it("measures text against the panel laid over the base, over the dark backdrop", () => {
    glass();
    const ratios = badges();
    expect(ratios).toHaveLength(4);
    const primary = contrastRatio("#f5f5f5", glassPanel()) ?? 0;
    expect(ratios[0].textContent).toBe(`✓ ${primary.toFixed(1)}:1`);
    expect(ratios[0].parentElement?.getAttribute("title")).toMatch(/translucent/);
  });

  it("saves a picked colour with the opacity the picker gives it, as 8-digit hex", () => {
    const rig = glass();
    fireEvent.change(picker("Background — panels"), { target: { value: "#ff00004d" } });
    expect(rig.settings.getState().colorOverrides[GLASS.id]).toEqual({ "--color-surface-1": "#ff00004d" });
    fireEvent.change(picker("Background — panels"), { target: { value: "#ff0000" } });
    expect(rig.settings.getState().colorOverrides[GLASS.id]).toEqual({ "--color-surface-1": "#ff0000" });
  });

  it("makes a fully transparent colour opaque when one is picked, so the pick shows", () => {
    const rig = glass();
    fireEvent.change(picker("Border — subtle"), { target: { value: "#ff000000" } });
    expect(rig.settings.getState().colorOverrides[GLASS.id]).toEqual({ "--color-border-subtle": "#ff0000" });
  });

  it("keeps a transparent colour's own colour when only its opacity is picked", () => {
    const rig = glass();
    fireEvent.change(picker("Border — subtle"), { target: { value: "#00000080" } });
    expect(rig.settings.getState().colorOverrides[GLASS.id]).toEqual({ "--color-border-subtle": "#00000080" });
  });

  it("saves a typed colour as written: 8-digit hex keeps its alpha, rgb() is accepted", () => {
    const rig = glass();
    fireEvent.change(hex("Accent"), { target: { value: "#11223380" } });
    fireEvent.keyDown(hex("Accent"), { key: "Enter" });
    fireEvent.change(hex("Border"), { target: { value: "rgb(255 0 0 / 50%)" } });
    fireEvent.blur(hex("Border"));
    expect(rig.settings.getState().colorOverrides[GLASS.id]).toEqual({
      "--color-accent": "#11223380",
      "--color-border": "#ff000080",
    });
  });
});

describe("ColorOverrides with Reduce transparency on a glass theme", () => {
  const OPAQUE: Record<string, string> = Object.fromEntries(
    Object.entries(GLASS.vars)
      .filter(([k]) => k.startsWith("--color-surface"))
      .map(([k, v]) => [k, `rgb(from ${v} r g b / 1)`]),
  );
  const paint = (vars: Record<string, string>) => {
    for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, v);
  };
  afterEach(() => {
    for (const k of Object.keys(OPAQUE)) document.documentElement.style.removeProperty(k);
  });
  const glass = () => mount({ themes: [GLASS], activeTheme: GLASS.id });

  it("reads core's opaque surfaces as hex, keeping the pickers, field widths and contrast", () => {
    paint(OPAQUE);
    glass();
    expect(hex("Background — base").value).toBe("#0c0c0c");
    expect(picker("Background — base").value).toBe("#0c0c0c");
    expect(hex("Background — raised ++").value).toBe("#808080");
    expect(hex("Background — base").style.width).toBe(hex("Border").style.width);
    expect(hex("Border").style.width).toBe("calc(11ch + 16px)");
    expect(badges()).toHaveLength(4);
    const primary = contrastRatio("#f5f5f5", "#383838") ?? 0;
    expect(badges()[0].textContent).toBe(`✓ ${primary.toFixed(1)}:1`);
  });

  it("re-reads the screen when core repaints :root with no settings change in between", async () => {
    glass();
    expect(hex("Background — base").value).toBe("#0c0c0c99");
    await act(async () => paint(OPAQUE));
    expect(hex("Background — base").value).toBe("#0c0c0c");
    await act(async () => {
      for (const k of Object.keys(OPAQUE)) document.documentElement.style.removeProperty(k);
    });
    expect(hex("Background — base").value).toBe("#0c0c0c99");
  });

  it("falls back to the theme's value for a colour on screen it can't read", () => {
    paint({ "--color-surface-0": "color-mix(in srgb, red 50%, blue)" });
    glass();
    expect(hex("Background — base").value).toBe("#0c0c0c99");
    expect(picker("Background — base").value).toBe("#0c0c0c99");
  });
});

describe("ColorOverrides under high contrast", () => {
  const HC_ON_SCREEN: Record<string, string> = {
    "--color-surface-0": "#000000",
    "--color-surface-1": "#0e0e0e",
    "--color-text-primary": "#ffffff",
    "--color-text-muted": "#d0d0d0",
  };
  const paint = (vars: Record<string, string>) => {
    for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, v);
  };
  afterEach(() => {
    for (const k of Object.keys(HC_ON_SCREEN)) document.documentElement.style.removeProperty(k);
  });

  it("lists the colours on screen, not the theme's, while high contrast draws over them", () => {
    paint(HC_ON_SCREEN);
    mount({ settings: { highContrast: true } });
    expect(hex("Background — base").value).toBe("#000000");
    expect(hex("Text — muted").value).toBe("#d0d0d0");
    const muted = contrastRatio("#d0d0d0", "#0e0e0e") ?? 0;
    expect(badges()[2].textContent).toBe(`✓ ${muted.toFixed(1)}:1`);
  });

  it("re-reads the screen when core paints high contrast", async () => {
    const rig = mount();
    expect(hex("Text — muted").value).toBe("#6a6a6a");
    await act(async () => {
      rig.settings.setState({ highContrast: true });
      paint(HC_ON_SCREEN);
    });
    expect(hex("Text — muted").value).toBe("#d0d0d0");
  });

  it("measures the text on the controls against the fill high contrast draws, not the accent tint", () => {
    const fills = { "--color-slider-fill": "#5a5a5a", "--color-accent": "#b0b0b0" };
    paint(fills);
    try {
      mount({ settings: { highContrast: true } });
      const ratio = contrastRatio("#ffffff", "#5a5a5a") ?? 0;
      expect(badges()[3].textContent).toBe(`✓ ${ratio.toFixed(1)}:1`);
      expect(ratio).toBeGreaterThan(6.8);
    } finally {
      for (const k of Object.keys(fills)) document.documentElement.style.removeProperty(k);
    }
  });

  it("still shows a custom colour over high contrast, as core draws it", () => {
    paint({ ...HC_ON_SCREEN, "--color-text-muted": "#123456" });
    mount({ settings: { highContrast: true, colorOverrides: { [NEUTRAL.id]: { "--color-text-muted": "#123456" } } } });
    expect(hex("Text — muted").value).toBe("#123456");
  });
});

describe("ColorOverrides when core draws something other than the saved colours", () => {
  const painted: string[] = [];
  const paint = (vars: Record<string, string>) => {
    for (const [k, v] of Object.entries(vars)) {
      document.documentElement.style.setProperty(k, v);
      painted.push(k);
    }
  };
  afterEach(() => {
    for (const k of painted.splice(0)) document.documentElement.style.removeProperty(k);
  });
  const SAVED = { "--color-surface-1": "#ff00004d", "--color-text-muted": "#ff00ff" };
  const glassWithSaved = () =>
    mount({ themes: [GLASS], activeTheme: GLASS.id, settings: { colorOverrides: { [GLASS.id]: SAVED } } });

  it("lists the colours on screen, not saved ones core isn't drawing", () => {
    paint({
      "--color-surface-0": GLASS.vars["--color-surface-0"],
      "--color-surface-1": GLASS.vars["--color-surface-1"],
      "--color-text-muted": GLASS.vars["--color-text-muted"],
    });
    glassWithSaved();
    expect(hex("Background — panels").value).toBe("#3838384d");
    expect(picker("Background — panels").value).toBe("#3838384d");
    expect(hex("Text — muted").value).toBe("#aaaaaa");
    expect(clear("Text — muted").disabled).toBe(false);
  });

  it("measures the contrast of the colours on screen", () => {
    const opaque = (v: string) => `rgb(from ${v} r g b / 1)`;
    paint({
      "--color-surface-0": opaque(GLASS.vars["--color-surface-0"]),
      "--color-surface-1": opaque(GLASS.vars["--color-surface-1"]),
      "--color-text-primary": "#f5f5f5",
    });
    glassWithSaved();
    const primary = contrastRatio("#f5f5f5", "#383838") ?? 0;
    const ratios = badges().filter((b) => b.textContent?.endsWith(":1"));
    expect(ratios[0].textContent).toBe(`✓ ${primary.toFixed(1)}:1`);
    expect(ratios[0].parentElement?.getAttribute("title")).not.toMatch(/translucent/);
  });

  it("marks each saved colour core isn't drawing, naming the saved colour in its tooltip", () => {
    paint({
      "--color-surface-1": GLASS.vars["--color-surface-1"],
      "--color-text-muted": GLASS.vars["--color-text-muted"],
    });
    glassWithSaved();
    expect(notApplied("Text — muted")?.parentElement?.getAttribute("title")).toMatch(/^Your saved colour #ff00ff isn't on screen/);
    expect(notApplied("Background — panels")?.parentElement?.getAttribute("title")).toContain("#ff00004d");
    expect(notApplied("Border")).toBeNull();
    expect(notApplied("Text — primary")).toBeNull();
  });

  it("doesn't mark a saved colour core is drawing, plain or made opaque for Reduce transparency", () => {
    paint({ "--color-surface-1": "rgb(from #ff00004d r g b / 1)", "--color-text-muted": "#FF00FF" });
    glassWithSaved();
    expect(notApplied("Background — panels")).toBeNull();
    expect(notApplied("Text — muted")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reapply" })).toBeNull();
  });

  it("marks a saved colour when core draws the theme's colour made opaque in its place", () => {
    paint({ "--color-surface-1": `rgb(from ${GLASS.vars["--color-surface-1"]} r g b / 1)` });
    glassWithSaved();
    expect(notApplied("Background — panels")).not.toBeNull();
  });

  it("offers Reapply beside Reset all while a saved colour isn't drawn, and it saves the same colours again", async () => {
    paint({ "--color-text-muted": GLASS.vars["--color-text-muted"] });
    const rig = glassWithSaved();
    const reapply = screen.getByRole("button", { name: "Reapply" });
    expect(reapply.dataset.kit).toBe("button");
    expect(reapply.getAttribute("title")).toMatch(/saved colours/);
    const header = screen.getByText("Custom colours — Glass").closest("[data-kit='section']")?.firstElementChild;
    expect(header?.contains(reapply)).toBe(true);
    fireEvent.click(reapply);
    expect(rig.updates).toEqual([{ colorOverrides: { [GLASS.id]: SAVED } }]);
    expect(rig.settings.getState().colorOverrides[GLASS.id]).not.toBe(SAVED);
    await act(async () => paint({ "--color-text-muted": "#ff00ff" }));
    expect(notApplied("Text — muted")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reapply" })).toBeNull();
  });

  it("holds Reapply while Reduce transparency is on, where core would draw every saved colour and surface translucent", () => {
    document.documentElement.classList.add("sl-opaque");
    try {
      paint({ "--color-text-muted": GLASS.vars["--color-text-muted"] });
      const rig = glassWithSaved();
      const reapply = screen.getByRole<HTMLButtonElement>("button", { name: "Reapply" });
      expect(reapply.disabled).toBe(true);
      expect(reapply.getAttribute("title")).toMatch(/^Turn Reduce transparency off first/);
      fireEvent.click(reapply);
      expect(rig.updates).toEqual([]);
      expect(notApplied("Text — muted")?.parentElement?.getAttribute("title")).toMatch(
        /Turn Reduce transparency off, then Reapply draws it again\.$/,
      );
    } finally {
      document.documentElement.classList.remove("sl-opaque");
    }
  });

  it("offers Reapply again once Reduce transparency turns off", async () => {
    document.documentElement.classList.add("sl-opaque");
    try {
      paint({ "--color-text-muted": GLASS.vars["--color-text-muted"] });
      glassWithSaved();
      expect(screen.getByRole<HTMLButtonElement>("button", { name: "Reapply" }).disabled).toBe(true);
      await act(async () => document.documentElement.classList.remove("sl-opaque"));
      const reapply = screen.getByRole<HTMLButtonElement>("button", { name: "Reapply" });
      expect(reapply.disabled).toBe(false);
      expect(reapply.getAttribute("title")).toMatch(/^Draw your saved colours again/);
      expect(notApplied("Text — muted")?.parentElement?.getAttribute("title")).toMatch(/ Reapply draws it again\.$/);
    } finally {
      document.documentElement.classList.remove("sl-opaque");
    }
  });

  it("keeps the contrast chips in one column beside the swatch, with Not applied to their left", () => {
    paint({
      "--color-surface-1": GLASS.vars["--color-surface-1"],
      "--color-text-muted": GLASS.vars["--color-text-muted"],
    });
    glassWithSaved();
    const slot = (label: string) => picker(label).previousElementSibling as HTMLElement | null;
    const widths = OVERRIDE_FIELDS.map((f) => slot(f.label)?.style.minWidth);
    expect(widths[0]).toMatch(/\S/);
    expect(new Set(widths).size).toBe(1);
    expect(slot("Text — muted")?.textContent).toMatch(/:1$/);
    expect(slot("Text — primary")?.textContent).toMatch(/:1$/);
    expect(slot("Border")?.textContent).toBe("");
    expect(notApplied("Text — muted")?.parentElement?.nextElementSibling).toBe(slot("Text — muted"));
    expect(notApplied("Background — panels")?.parentElement?.nextElementSibling).toBe(slot("Background — panels"));
  });

  it("says on a reset that it removes a saved colour not on screen, and brings back the other ones", () => {
    paint({
      "--color-surface-1": GLASS.vars["--color-surface-1"],
      "--color-text-muted": GLASS.vars["--color-text-muted"],
    });
    glassWithSaved();
    const muted = clear("Text — muted").getAttribute("title") ?? "";
    expect(muted).toMatch(/^Remove your saved colour #ff00ff, which isn't on screen\./);
    expect(muted).toContain("Your other saved colours are drawn again too.");
    expect(clear("Border").getAttribute("title")).toMatch(/^Reset to theme default\. Your other saved colours/);
  });

  it("keeps the plain reset tooltip when every saved colour is drawn", () => {
    paint({ "--color-text-muted": "#ff00ff" });
    glassWithSaved();
    expect(clear("Text — muted").getAttribute("title")).toBe("Reset to theme default");
  });

  it("falls back to the saved colour for a token on screen it can't read", () => {
    paint({ "--color-text-muted": "color-mix(in srgb, red 50%, blue)" });
    glassWithSaved();
    expect(hex("Text — muted").value).toBe("#ff00ff");
  });
});
