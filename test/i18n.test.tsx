// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Accessibility in the interface's language (Safelight 3.2.11, #326). Its text
// is keyed by the English: the settings read it through api.i18n, and what it
// registers (Preferences ▸ Extensions ▸ Accessibility) Safelight translates
// under the same key. Every locale file translates every key the extension
// shows, and the settings Safelight also shows under Interface read as core
// words them.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AccessibilitySettings } from "../src/AccessibilitySettings";
import { ColorOverrides } from "../src/ColorOverrides";
import { activate } from "../src/index";
import { React, initRuntime } from "../src/rt";
import type { AppSettings, RegisteredTheme } from "../src/safelight";
import manifest from "../safelight.json";
import { GLASS, NEUTRAL, fakeApi, type Rig } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const LIGHT_GLASS: RegisteredTheme = { ...GLASS, id: "light-glass.theme", name: "Light Glass", colorScheme: "light" };
const SAVED = { "--color-surface-1": "#ff00004d", "--color-text-muted": "#ff00ff" };

afterEach(cleanup);

/** Renders `ui` with `vars` drawn on :root and `opaque` as Reduce
 *  transparency, then takes them away again. */
function renderOnScreen(
  rig: Rig,
  ui: React.ReactElement,
  { vars = {}, opaque = false }: { vars?: Record<string, string>; opaque?: boolean } = {},
) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.classList.toggle("sl-opaque", opaque);
  try {
    initRuntime(rig.api);
    render(ui);
    cleanup();
  } finally {
    for (const k of Object.keys(vars)) root.style.removeProperty(k);
    root.classList.remove("sl-opaque");
  }
}

/** Every key Accessibility shows: what it registers, and what its settings ask
 *  for in every state they have. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  const registered = fakeApi();
  activate(registered.api);
  for (const s of registered.settingsSections) if (s.title) keys.add(s.title);

  const glassSaved = { themes: [GLASS], activeTheme: GLASS.id, settings: { colorOverrides: { [GLASS.id]: SAVED } } };
  const notDrawn = { "--color-surface-1": GLASS.vars["--color-surface-1"], "--color-text-muted": GLASS.vars["--color-text-muted"] };
  const states: [Parameters<typeof fakeApi>[0], Parameters<typeof renderOnScreen>[2]][] = [
    [{}, {}],
    [{ settings: { colorOverrides: { [NEUTRAL.id]: { "--color-border": "#444444" } } } satisfies Partial<AppSettings> }, {}],
    [{ themes: [GLASS], activeTheme: GLASS.id }, {}],
    [{ themes: [LIGHT_GLASS], activeTheme: LIGHT_GLASS.id }, {}],
    [glassSaved, { vars: notDrawn }],
    [glassSaved, { vars: notDrawn, opaque: true }],
    [glassSaved, { vars: { "--color-text-muted": GLASS.vars["--color-text-muted"] } }],
  ];
  for (const [options, onScreen] of states) {
    const rig = fakeApi(options);
    renderOnScreen(rig, <AccessibilitySettings />, onScreen);
    for (const k of rig.asked) keys.add(k);
  }
  return keys;
}

describe("Accessibility in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("words the settings Safelight also shows as Safelight does", () => {
    const core: Record<string, Record<string, string>> = {
      fr: { "High contrast": "Contraste élevé", "Larger text": "Texte plus grand", "Larger controls": "Commandes plus grandes", "Strong focus indicator": "Indicateur de focus renforcé", "Lowercase headings": "Titres en minuscules", "Reduce transparency": "Réduire la transparence", "Reduce motion": "Réduire les animations", "Interface scale": "Échelle de l'interface", Accessibility: "Accessibilité", Off: "Désactivé" },
      de: { "High contrast": "Hoher Kontrast", "Larger text": "Größerer Text", "Larger controls": "Größere Bedienelemente", "Strong focus indicator": "Deutliche Fokusanzeige", "Lowercase headings": "Überschriften in Kleinbuchstaben", "Reduce transparency": "Transparenz reduzieren", "Reduce motion": "Bewegung reduzieren", "Interface scale": "Skalierung der Oberfläche", Accessibility: "Barrierefreiheit", Off: "Aus" },
      "zh-Hans": { "High contrast": "高对比度", "Larger text": "更大的文字", "Larger controls": "更大的控件", "Strong focus indicator": "醒目的焦点指示", "Lowercase headings": "标题不用全大写", "Reduce transparency": "减少透明效果", "Reduce motion": "减少动态效果", "Interface scale": "界面缩放", Accessibility: "辅助功能", Off: "关" },
      "zh-Hant": { "High contrast": "高對比", "Larger text": "較大的文字", "Larger controls": "較大的控制項", "Strong focus indicator": "醒目的焦點指示", "Lowercase headings": "標題不用全大寫", "Reduce transparency": "減少透明效果", "Reduce motion": "減少動態效果", "Interface scale": "介面縮放", Accessibility: "無障礙", Off: "關" },
    };
    for (const [code, words] of Object.entries(core)) {
      const table = locale(code);
      for (const [k, v] of Object.entries(words)) expect(table[k], `${code} ${k}`).toBe(v);
    }
  });

  it("labels its settings and their options in the language in use", () => {
    const fr = locale("fr");
    const rig = fakeApi({ language: "fr", messages: fr });
    initRuntime(rig.api);
    render(<AccessibilitySettings />);
    expect(screen.getByRole("switch", { name: fr["High contrast"] })).toBeTruthy();
    expect(screen.getByText(fr["Make translucent backgrounds opaque so edges and content read clearly."])).toBeTruthy();
    expect(screen.getByRole("button", { name: fr.Protanopia })).toBeTruthy();
    expect(screen.getByRole("group", { name: fr["Interface scale"] })).toBeTruthy();
    expect(screen.queryByText("High contrast")).toBeNull();
  });

  it("heads the custom colours with the theme's name and names each row in the language in use", () => {
    const de = locale("de");
    const rig = fakeApi({ language: "de", messages: de });
    initRuntime(rig.api);
    render(<ColorOverrides />);
    expect(screen.getByText(`Eigene Farben – ${NEUTRAL.name}`)).toBeTruthy();
    expect(screen.getByLabelText(`Hexwert: ${de.Border}`)).toBeTruthy();
    expect(screen.getByLabelText(`${de.Border} auf Standard des Designs zurücksetzen`).getAttribute("title")).toBe(
      de["Reset to theme default"],
    );
  });
});
