// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The look core gave the Accessibility settings with Tailwind utilities, as
// plain CSS: the app's Tailwind build never scans an extension.

import type { UiTokens } from "./safelight";

const P = "safelight-a11y";

export const CLASSES = {
  colorLabel: `${P}-color-label`,
  swatch: `${P}-swatch`,
} as const;

const C = CLASSES;

/** The swatch's alpha, 0 to 1: the native colour input has none of its own. */
export const SWATCH_ALPHA = `--${P}-swatch-alpha` as const;

/** `:where()` drops every rule to zero specificity, so any stylesheet that
 *  restyles inputs wins over them as it wins over core's layered utilities.
 *  The swatch's chip fills the input and fades to the colour's alpha over a
 *  checkerboard, so translucent colours look as faint as they draw; the
 *  checkerboard stops inside the border, which a theme may make translucent.
 *  The last rule repeats core's Accessibility ▸ Larger text rule for 11px
 *  text, which core matches by its Tailwind class and so never reaches the
 *  row labels. */
export function accessibilityCss(t: UiTokens): string {
  return `
:where(.${C.colorLabel}) { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: ${t.textSecondary}; }
:where(.${C.swatch}) { align-self: stretch; height: auto; width: 1.5rem; flex-shrink: 0; cursor: pointer; border-radius: 0.25rem; border: 1px solid ${t.border}; background: conic-gradient(${t.textMuted} 25%, ${t.surface2} 0 50%, ${t.textMuted} 0 75%, ${t.surface2} 0) 0 0 / 8px 8px; background-clip: padding-box; padding: 0; overflow: hidden; }
:where(.${C.swatch})::-webkit-color-swatch-wrapper { padding: 0; }
:where(.${C.swatch})::-webkit-color-swatch { border: none; border-radius: 0; opacity: var(${SWATCH_ALPHA}, 1); }
html.sl-larger-text .${C.colorLabel} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
