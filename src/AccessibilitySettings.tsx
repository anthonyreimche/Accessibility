// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The Accessibility section of Preferences ▸ Extensions. It reads and writes
// the app settings and is built from the dialogue's search-aware field
// primitives; core's accessibility engine applies the overlays it drives.

import { ColorOverrides } from "./ColorOverrides";
import { React, api } from "./rt";
import type { ColorVisionFilter } from "./safelight";

export const COLOR_VISION_OPTIONS: { value: ColorVisionFilter; label: string }[] = [
  { value: "none", label: "Off" },
  { value: "protanopia", label: "Protanopia" },
  { value: "deuteranopia", label: "Deuteranopia" },
  { value: "tritanopia", label: "Tritanopia" },
];

export function AccessibilitySettings() {
  const { Field, OptionRow, ToggleField } = api.preferences.fields;
  const { ScaleStepper } = api.components;
  const { Stack } = api.ui;
  const useSettings = api.stores.useSettings;
  const updateSettings = api.appSettings.update;
  const t = api.i18n.useT();

  const syncOS = useSettings((s) => s.syncOSAccessibility);
  const highContrast = useSettings((s) => s.highContrast);
  const uiScale = useSettings((s) => s.uiScale);
  const largerText = useSettings((s) => s.largerText);
  const largerControls = useSettings((s) => s.largerControls);
  const lowercaseHeadings = useSettings((s) => s.lowercaseHeadings);
  const strongFocus = useSettings((s) => s.strongFocus);
  const reduceTransparency = useSettings((s) => s.reduceTransparency);
  const showLabelNames = useSettings((s) => s.showLabelNames);
  const colorVisionFilter = useSettings((s) => s.colorVisionFilter);
  const keyboardCanvasEditing = useSettings((s) => s.keyboardCanvasEditing);
  const editingHighlights = useSettings((s) => s.editingHighlights);
  const reduceMotion = useSettings((s) => s.reduceMotion);

  return (
    <Stack gap={16}>
      <ToggleField
        label={t("Match system accessibility settings")}
        hint={t("Also apply your operating system's reduced-motion, increased-contrast and reduced-transparency preferences. The options below add to these — they never switch a system preference back off. (Windows High Contrast mode is always respected.)")}
        checked={syncOS}
        onChange={(v) => updateSettings({ syncOSAccessibility: v })}
      />
      <ToggleField
        label={t("High contrast")}
        hint={t("Override the current theme with a maximal-contrast palette. The Dark and Neutral themes switch to a high-contrast dark palette; the Light theme to a high-contrast light one. Your default theme is left unchanged while this is off.")}
        checked={highContrast}
        onChange={(v) => updateSettings({ highContrast: v })}
      />
      <Field
        label={t("Interface scale")}
        hint={t("Enlarges the whole interface — text included — up to 200%. The same control lives under Interface ▸ Interface scale.")}
      >
        <ScaleStepper
          value={uiScale}
          onChange={(v) => updateSettings({ uiScale: v })}
          label={t("Interface scale")}
        />
      </Field>
      <ToggleField
        label={t("Larger text")}
        hint={t("Enlarge the smallest labels and drop their all-caps styling so they read as words — without scaling the rest of the interface. Best for cramped labels; it can reflow tight rows.")}
        checked={largerText}
        onChange={(v) => updateSettings({ largerText: v })}
      />
      <ToggleField
        label={t("Larger controls")}
        hint={t("Grow buttons and inputs to a comfortable minimum size (≥24px) for easier pointing. Can loosen dense toolbars.")}
        checked={largerControls}
        onChange={(v) => updateSettings({ largerControls: v })}
      />
      <ToggleField
        label={t("Lowercase headings")}
        hint={t("Show the all-caps section headings in Title Case (capitalize the first letter of each word) instead of UPPERCASE, which is harder to read at a glance.")}
        checked={lowercaseHeadings}
        onChange={(v) => updateSettings({ lowercaseHeadings: v })}
      />
      <ToggleField
        label={t("Strong focus indicator")}
        hint={t("Draw a thick outline around whichever control has keyboard focus, so it's easy to see where you are when navigating by keyboard.")}
        checked={strongFocus}
        onChange={(v) => updateSettings({ strongFocus: v })}
      />
      <ToggleField
        label={t("Reduce transparency")}
        hint={t("Make translucent backgrounds opaque so edges and content read clearly.")}
        checked={reduceTransparency}
        onChange={(v) => updateSettings({ reduceTransparency: v })}
      />
      <ToggleField
        label={t("Colour label names")}
        hint={t("Write the name of a photo's colour label on its thumbnail in the grid and the Filmstrip, and in its row in the list, so labels can be told apart without their colour.")}
        checked={showLabelNames}
        onChange={(v) => updateSettings({ showLabelNames: v })}
      />
      <Field
        label={t("Colour-vision simulation")}
        hint={t("Filters the whole window so you can check how the interface and your photo read to colour-blind viewers. This recolours the image too — turn it off for colour-critical editing.")}
      >
        <OptionRow
          value={colorVisionFilter}
          options={COLOR_VISION_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
          onChange={(v) => updateSettings({ colorVisionFilter: v })}
        />
      </Field>
      <ToggleField
        label={t("Keyboard canvas editing")}
        hint={t("Edit direct-manipulation tools with the keyboard: focus a tool (e.g. the tone curve) and use the arrow keys. Also shows the tone curve's numeric point editor (In/Out, prev/next, add/remove).")}
        checked={keyboardCanvasEditing}
        onChange={(v) => updateSettings({ keyboardCanvasEditing: v })}
      />
      <ToggleField
        label={t("Editing highlights")}
        hint={t("Draw the selection/focus ring on the active point in canvas editors (such as the tone curve). Turn off to hide these visible editing highlights.")}
        checked={editingHighlights}
        onChange={(v) => updateSettings({ editingHighlights: v })}
      />
      <ToggleField
        label={t("Reduce motion")}
        hint={t("Minimize animated UI affordances.")}
        checked={reduceMotion}
        onChange={(v) => updateSettings({ reduceMotion: v })}
      />
      <ColorOverrides />
    </Stack>
  );
}
