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
  });

  it("styles only what the kit doesn't draw: no hand-made headings, notes, contrast chips or swatches", () => {
    const rig = fakeApi();
    activate(rig.api);
    const css = rig.stylesheets[0].css;
    expect(Object.keys(CLASSES).sort()).toEqual(["colorLabel"]);
    expect(css).not.toContain("swatch");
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
