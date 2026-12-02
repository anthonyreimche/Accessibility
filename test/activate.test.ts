// What activate() and deactivate() do: switch core's accessibility engine on
// and off, register the Accessibility section as core's core.accessibility
// did (title, order, no declarative fields, the custom component, the search
// keywords), and register the stylesheet that gives it core's look.

import { describe, expect, it } from "vitest";
import { AccessibilitySettings } from "../src/AccessibilitySettings";
import { SETTINGS_KEYWORDS, STYLESHEET_ID, activate, deactivate } from "../src/index";
import { CLASSES } from "../src/styles";
import { fakeApi } from "./support/fake-api";

describe("activate", () => {
  it("turns the accessibility engine on", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.engine).toEqual(["activate"]);
  });

  it("registers exactly the Accessibility settings section, as core.accessibility did", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.settingsSections).toEqual([
      {
        title: "Accessibility",
        order: 0,
        fields: [],
        component: AccessibilitySettings,
        keywords: SETTINGS_KEYWORDS,
      },
    ]);
  });

  it("keeps core's settings-search keywords first", () => {
    expect(SETTINGS_KEYWORDS.slice(0, 30)).toEqual([
      "a11y", "wcag", "contrast", "vision", "colour blind", "color blind",
      "colorblind", "protanopia", "deuteranopia", "tritanopia", "focus",
      "zoom", "magnify", "scale", "legible", "readable", "text size",
      "font size", "uppercase", "caps", "hit target", "transparency",
      "opacity", "motion", "system", "os", "prefers", "forced colours",
      "high contrast mode", "keyboard",
    ]);
  });

  it("registers one stylesheet, coloured from the theme tokens", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.stylesheets.map((s) => s.id)).toEqual([STYLESHEET_ID]);
    const css = rig.stylesheets[0].css;
    expect(css).toContain(`:where(.${CLASSES.colorLabel})`);
    expect(css).toContain("color: var(--color-text-secondary)");
    expect(css).toContain("border: 1px solid var(--color-border)");
  });

  it("stretches the swatch to the row's height, level with the hex field beside it", () => {
    const rig = fakeApi();
    activate(rig.api);
    const swatch = rig.stylesheets[0].css.split("\n").find((l) => l.startsWith(`:where(.${CLASSES.swatch})`)) ?? "";
    expect(swatch).toContain("align-self: stretch");
    expect(swatch).toMatch(/[ ;{]height: auto;/);
    expect(swatch).not.toMatch(/[ ;{]height: (?!auto)/);
  });

  it("draws each swatch's colour at its own opacity over a checkerboard of theme colours", () => {
    const rig = fakeApi();
    activate(rig.api);
    const css = rig.stylesheets[0].css;
    const chip = css.split("\n").find((l) => l.startsWith(`:where(.${CLASSES.swatch})::-webkit-color-swatch {`)) ?? "";
    expect(chip).toContain("opacity: var(--safelight-a11y-swatch-alpha, 1)");
    const swatch = css.split("\n").find((l) => l.startsWith(`:where(.${CLASSES.swatch}) {`)) ?? "";
    expect(swatch).toContain("conic-gradient(var(--color-text-muted) 25%, var(--color-surface-2) 0 50%");
    expect(swatch).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });

  it("paints the checkerboard inside the swatch's border, so a translucent border keeps a plain edge", () => {
    const rig = fakeApi();
    activate(rig.api);
    const swatch = rig.stylesheets[0].css.split("\n").find((l) => l.startsWith(`:where(.${CLASSES.swatch}) {`)) ?? "";
    expect(swatch).toMatch(/background-clip: padding-box;/);
    expect(swatch.indexOf("background-clip")).toBeGreaterThan(swatch.indexOf("background:"));
  });

  it("styles only what the kit doesn't draw: no hand-made headings, notes or contrast chips", () => {
    const rig = fakeApi();
    activate(rig.api);
    const css = rig.stylesheets[0].css;
    expect(Object.keys(CLASSES).sort()).toEqual(["colorLabel", "swatch"]);
    expect(css).not.toContain("font-size: 10px");
    expect(css).not.toContain("sl-title-headings");
  });

  it("follows core's Larger text rule for the row labels", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.stylesheets[0].css).toContain(
      `html.sl-larger-text .${CLASSES.colorLabel} { font-size: 13px !important; line-height: 1.45 !important; }`,
    );
  });

  it("keeps every other rule at zero specificity", () => {
    const rig = fakeApi();
    activate(rig.api);
    const rules = rig.stylesheets[0].css
      .split("\n")
      .filter((line) => line.includes("safelight-a11y-") && !line.startsWith("html.sl-"));
    expect(rules.length).toBeGreaterThan(0);
    expect(rules.every((line) => line.trim().startsWith(":where(") || line.startsWith("@media"))).toBe(true);
  });
});

describe("deactivate", () => {
  it("turns the accessibility engine off", () => {
    const rig = fakeApi();
    activate(rig.api);
    deactivate();
    expect(rig.engine).toEqual(["activate", "deactivate"]);
  });
});
