// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The slice of Safelight's extension API this extension touches, mirrored from
// the app's src/extensions/types.ts, src/extensions/ui-kit.tsx,
// src/extensions/api/components.ts, src/extensions/registry.ts,
// src/extensions/themes.ts,
// src/state/settings-store.ts, src/ui/components/ScaleStepper.tsx and
// src/ui/components/PreferencesDialog.tsx. Extensions are standalone bundles,
// so the host's source is not on the type path; React types come from
// @types/react (dev only).

import type { ButtonHTMLAttributes, CSSProperties, ComponentType, InputHTMLAttributes, ReactNode } from "react";

export interface StoreApi<T> {
  (): T;
  <U>(selector: (state: T) => U): U;
  getState(): T;
  setState(partial: Partial<T> | ((s: T) => Partial<T>)): void;
  subscribe(listener: (state: T, prev: T) => void): () => void;
}

/** Colour-vision simulation filter over the whole window; "none" is off. */
export type ColorVisionFilter = "none" | "protanopia" | "deuteranopia" | "tritanopia";

/** Theme id → CSS variable → "#rrggbb". */
export type ColorOverrides = Record<string, Record<string, string>>;

/** The accessibility fields of the app's Preferences. Core's settings carry
 *  many more, which this extension never reads. */
export interface AppSettings {
  uiScale: number;
  reduceMotion: boolean;
  highContrast: boolean;
  strongFocus: boolean;
  colorVisionFilter: ColorVisionFilter;
  largerText: boolean;
  largerControls: boolean;
  lowercaseHeadings: boolean;
  reduceTransparency: boolean;
  /** Needs Safelight 3.3.1. */
  showLabelNames: boolean;
  syncOSAccessibility: boolean;
  keyboardCanvasEditing: boolean;
  colorOverrides: ColorOverrides;
  editingHighlights: boolean;
}

export interface ThemeContribution {
  id: string;
  name: string;
  colorScheme?: "light" | "dark";
  /** CSS custom properties applied to :root, e.g. { "--color-surface-0": "#fff" }. */
  vars: Record<string, string>;
}

export interface RegisteredTheme extends ThemeContribution {
  extensionId: string;
}

/** The contribution registry, as far as this extension reads it. */
export interface RegistryState {
  themes: Record<string, RegisteredTheme>;
}

export interface ThemeState {
  activeId: string;
}

/** A section under Preferences ▸ Extensions. */
export interface SettingsContribution {
  title?: string;
  /** Declarative fields; this extension has none, its component is the whole
   *  section. */
  fields: [];
  /** Sort position within the Extensions group (lower = higher up). */
  order?: number;
  /** Rendered instead of the declarative fields. */
  component?: ComponentType;
  /** Extra words that find this section in the Preferences search. */
  keywords?: string[];
}

/** A stylesheet applied to every app window after the core styles. Extension
 *  rules are unlayered, so they win over Tailwind utility classes at equal or
 *  lower specificity; disabling the extension removes the sheet. */
export interface StylesheetContribution {
  id: string;
  css: string;
}

/** The theme's CSS variables as `var(--color-…)` strings. */
export interface UiTokens {
  readonly surface2: string;
  readonly surface3: string;
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly labelRed: string;
  readonly labelGreen: string;
}

export interface ScaleStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Accessible name of the control, e.g. "Interface scale". */
  label: string;
}

export interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
}

export interface ToggleFieldProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

export interface OptionRowProps<T extends string | number> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}

/** The field primitives Preferences sections are built from. Each hides itself
 *  while the Preferences search matches neither its label nor its hint. */
export interface PreferenceFields {
  Field(props: FieldProps): ReactNode;
  ToggleField(props: ToggleFieldProps): ReactNode;
  OptionRow<T extends string | number>(props: OptionRowProps<T>): ReactNode;
  /** Whether a control with this label and hint matches the Preferences search. */
  useFieldVisible(label: string, hint?: string): boolean;
}

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  /** Render as the selected/active state (accent fill), overriding the variant. */
  active?: boolean;
  /** Stretch to the container width. */
  full?: boolean;
}

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
}

/** A hex colour as a small swatch that opens a picker in a popover. Needs
 *  Safelight 3.2.10. */
export interface ColourSwatchPickerProps {
  /** The colour as hex: `#rrggbb`, or `#rrggbbaa` with alpha; `#rgb` and
   *  `#rgba` read too. */
  value: string;
  /** Live while a drag lasts, and once for a key or a typed hex: lower-case
   *  `#rrggbb`, or `#rrggbbaa` for a colour that isn't opaque with `alpha`. */
  onChange(hex: string): void;
  /** A drag ended, or a key or a typed hex changed the colour. */
  onCommit?(): void;
  /** The swatch's accessible name, such as "Accent colour". */
  label: string;
  /** Adds an opacity bar, and the hex field takes 8 digits. */
  alpha?: boolean;
  /** The swatch's tooltip; "Choose the <label>" by default. */
  title?: string;
  disabled?: boolean;
}

export interface SectionProps {
  title: ReactNode;
  /** Optional control rendered at the right of the section header. */
  right?: ReactNode;
  children: ReactNode;
}

export interface BadgeProps {
  children: ReactNode;
  /** Explicit background colour; defaults to a neutral surface chip. */
  color?: string;
}

export interface StackProps {
  children: ReactNode;
  /** Gap in pixels. */
  gap?: number;
  style?: CSSProperties;
}

export interface RowProps {
  children: ReactNode;
  gap?: number;
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  wrap?: boolean;
  style?: CSSProperties;
}

export interface SafelightAPI {
  version: 1;
  extensionId: string;
  react: typeof import("react");
  registerSettings(c: SettingsContribution): void;
  registerStylesheet(c: StylesheetContribution): void;
  /** This extension's translations: locales/<code>.json, keyed by the English
   *  text, read before activate. A key no file has shows as English, its
   *  placeholders filled. Registered text (titles, settings) is translated by
   *  Safelight under the same English keys. Needs Safelight 3.2.11. */
  i18n: {
    t(key: string, values?: Readonly<Record<string, string | number>>): string;
    useT(): (key: string, values?: Readonly<Record<string, string | number>>) => string;
    language(): string;
    useLanguage(): string;
    onChange(listener: (language: string) => void): () => void;
  };
  components: {
    /** The interface-scale control: − and + around the value, in 10% steps
     *  between 80% and 200%. */
    ScaleStepper: ComponentType<ScaleStepperProps>;
  };
  ui: {
    tokens: UiTokens;
    Button: (props: ButtonProps) => JSX.Element;
    TextInput: (props: TextInputProps) => JSX.Element;
    /** A hex colour as a small swatch that shows it at its own opacity and
     *  opens a picker in a popover, with an opacity bar for `alpha`. Needs
     *  Safelight 3.2.10. */
    ColourSwatchPicker: (props: ColourSwatchPickerProps) => JSX.Element;
    Section: (props: SectionProps) => JSX.Element;
    Badge: (props: BadgeProps) => JSX.Element;
    Stack: (props: StackProps) => JSX.Element;
    Row: (props: RowProps) => JSX.Element;
  };
  stores: {
    useSettings: StoreApi<AppSettings>;
    useThemeStore: StoreApi<ThemeState>;
  };
  /** The contribution registry, read-only. React hook. */
  registry: {
    use<T>(selector: (s: RegistryState) => T): T;
  };
  /** Write the app's Preferences; saved, with their side effects. */
  appSettings: {
    update(patch: Partial<AppSettings>): void;
  };
  preferences: {
    fields: PreferenceFields;
  };
  /** Apply the accessibility overlays and follow the settings, theme and OS
   *  (`activate`), or remove every trace of them (`deactivate`). Idempotent. */
  accessibility: {
    activate(): void;
    deactivate(): void;
  };
}

export interface ExtensionModule {
  activate(api: SafelightAPI): void;
  deactivate?(): void;
}
