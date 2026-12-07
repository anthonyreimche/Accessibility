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
} as const;

const C = CLASSES;

/** `:where()` drops the label rule to zero specificity, so any stylesheet
 *  that restyles text wins over it as it wins over core's layered utilities.
 *  The last rule repeats core's Accessibility ▸ Larger text rule for 11px
 *  text, which core matches by its Tailwind class and so never reaches the
 *  row labels. */
export function accessibilityCss(t: UiTokens): string {
  return `
:where(.${C.colorLabel}) { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: ${t.textSecondary}; }
html.sl-larger-text .${C.colorLabel} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
