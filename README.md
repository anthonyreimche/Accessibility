# Accessibility for Safelight

Safelight's opt-in accessibility options, under **Preferences ▸ Extensions ▸
Accessibility**:

- **Match system accessibility settings:** follow the operating system's
  reduced-motion, increased-contrast and reduced-transparency preferences.
- **High contrast:** a maximal-contrast palette over the current theme.
- **Interface scale:** the whole interface from 80% to 200%, the same control
  as Interface ▸ Interface scale.
- **Larger text, Larger controls, Lowercase headings:** bigger small labels
  without all-caps, bigger hit targets, Title Case section headings.
- **Strong focus indicator, Reduce transparency, Reduce motion.**
- **Colour label names:** a photo's colour label written on its thumbnail and
  in its list row, to tell labels apart without their colour.
- **Colour-vision simulation:** protanopia, deuteranopia or tritanopia over
  the whole window, photo included.
- **Keyboard canvas editing, Editing highlights:** arrow-key editing of canvas
  tools such as the tone curve, and the ring on the active point.
- **Custom colours:** retune the interface's 13 main colours (backgrounds,
  borders, text, accent and selection), saved per theme. Each starts at the
  colour on screen, high contrast and Reduce transparency included, and
  follows them as they change. Text colours show their contrast against the
  panel background, and the controls and selection colour shows the contrast
  of the text drawn on it. Swatches show each colour's transparency, and the
  picker each opens sets the opacity too. On a translucent theme the contrast
  is measured over a plain backdrop, since the desktop behind the window
  can't be read.

![High contrast and Larger text are switched on in Preferences, and the whole window follows at once.](media/clip-contrast.webp)

![With Colour label names on, each thumbnail says the name of its colour label.](media/clip-labels.webp)

Disabling the extension removes every one of these. The app stays
screen-reader navigable either way: names, roles, focus handling and the
focus ring are part of Safelight itself.

It needs Safelight 3.3.1 or later. Until Safelight 3.2.0 this was the
built-in `core.accessibility`. The overlays are still applied by Safelight;
the extension switches them on and off and provides the settings.

## Languages

From 1.2.0, on Safelight 3.2.11 or newer, Preferences ▸ Extensions ▸ Accessibility follows Safelight's language: English, French, German, Simplified Chinese and Traditional Chinese. The translations are in `locales/`, keyed by the English text. The settings Safelight also shows under Interface use the same words there.

## Known issues in Safelight

These come from Safelight itself and need a fix there:

- On a theme with a window material, such as Glass, Safelight drops high
  contrast and custom colours whenever the material turns on or off: after a
  relaunch, on switching to the theme, and when Reduce transparency is turned
  on or off. Turning High contrast off and on again brings them back. Your
  saved colours are kept. Custom colours meanwhile lists the colours
  actually on screen, marks each saved colour that isn't as **Not applied**,
  and offers **Reapply** to draw them again. Any edit or reset there also
  draws every saved colour again. A dropped high-contrast palette with no
  saved colours isn't shown there; turn High contrast off and on again.
- On such a theme with Reduce transparency on, Safelight draws the theme's
  panels and every saved colour as they are, translucent, whenever it draws
  your custom colours: on saving or resetting any custom colour, on turning
  High contrast off, and at every launch while colours are saved. The panels
  and the Preferences dialog then show what lies behind them. Reapply is held
  while Reduce transparency is on for this reason; turn it off, then Reapply.
- High contrast keeps the theme's own text colour on selected controls, which
  can fall below 4.5:1 (on Glass and Darkroom Amber, for example). The
  Controls / selection row shows the ratio.

## Development

```bash
npm install
npm run typecheck
npm run build    # dist/index.js, the file Safelight loads
npm test         # vitest; the bundle checks read dist/, so build first
npm run check    # all three, in that order
```

Safelight hands the extension its own React through `api.react`, so the
bundle never includes React. `src/safelight.d.ts` mirrors the part of the
app's extension API the extension uses.

## Licence

GPL-3.0-only with an attribution term (GPL v3 §7b), the same licence as Safelight; see LICENSE. Copyright (C) 2026 Anthony Reimche.
