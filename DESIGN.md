# Design

Extends the WeFaber house design (`~/.claude/standards/DESIGN.md`). Only deviations and product specifics below.
Theme: Forest (dark default + light), from `@wefaber/tokens`. Reference point: WePanel (the theme's source product).

## Principles specific to this product

- The exported story is content, not chrome: its `--st-*` variables (paper, Fraunces/Inter, safe areas) never
  follow the chrome theme. A dark editor still exports the same paper story.
- One screen, three areas in a row on desktop (editor · preview · settings), one at a time on phones (bottom tabs).
- The story canvas is the visualization: it takes the free space and the chrome (toolbars, strip) floats around it
  in the same viewport, never pushing the story off-center.

## Tokens (role → value, with contrast ratios, both themes)

House roles from `@wefaber/tokens/themes/forest.css` (OKLCH hue 146), exposed via `@wefaber/tokens/theme.css`.
Values are the kit's; ratios below were recomputed from those values (kit conformance tests cover AA).

| Role                   | Dark                                | Light                    | Contrast (text pair)                            |
| ---------------------- | ----------------------------------- | ------------------------ | ----------------------------------------------- |
| bg                     | `oklch(0.245 0.055 146)`            | `oklch(0.955 0.014 135)` | text/bg 14.47 dark · 13.88 light                |
| surface                | `oklch(0.285 0.05 146)`             | `oklch(0.995 0.004 135)` | text/surface 12.78 · 15.55                      |
| surface-2              | `oklch(0.33 0.048 146)`             | `oklch(0.965 0.012 135)` | — (fills, not text)                             |
| surface-3              | `oklch(0.37 0.046 146)`             | `oklch(0.93 0.016 135)`  | —                                               |
| border                 | `oklch(0.4 0.04 146)`               | `oklch(0.89 0.018 140)`  | hairline (non-text)                             |
| text                   | `oklch(0.965 0.012 130)`            | `oklch(0.25 0.05 146)`   | see bg/surface rows                             |
| muted                  | `oklch(0.8 0.035 135)`              | `oklch(0.45 0.04 146)`   | muted/bg 8.65 · 6.43; muted/surface 7.63 · 7.21 |
| accent                 | `oklch(0.78 0.165 128)`             | `oklch(0.5 0.13 138)`    | on-accent/accent 8.32 · 5.63                    |
| on-accent              | `var(--bg)`                         | `oklch(0.995 0.004 135)` | see accent row                                  |
| danger                 | `oklch(0.8 0.14 28)`                | `oklch(0.53 0.19 28)`    | danger/bg 8.09 · 5.12                           |
| warning/success/review | kit values (unused in chrome today) | kit values               | —                                               |

- Fonts: Geist Variable (UI) + Geist Mono Variable (code/editor), self-hosted via `@fontsource-variable/*`.
  Story fonts (Fraunces, Inter, Lora…) are product content settings, not chrome.
- Radii: kit ladder control 8 / card 12 / panel 16 / tile 24 (`rounded-control/card/panel/tile`), full for pills.
- Depth: tonal layers + `--shadow-float` on floating surfaces (dialogs, toast, story canvas). No pure-black shadows.
- Motion: kit durations (`--dur-fast` 120 ms hover/press, `--dur-panel` 180 ms, `--dur-layout` 240 ms), press
  `scale(0.98)`, reduced motion zeroes the durations via the kit base.
- Theme painted before first render by the inline script in `index.html` (`mds:theme` → `data-theme`),
  falling back to `prefers-color-scheme`. Toggle in the preview toolbar + `T` shortcut.

## Layout and shells

- Desktop: CSS grid `editor | preview | settings`, editor/settings resizable by drag (keyboard alternative:
  arrow keys on the separator, `Enter` resets). Preview mode hides both panels (they stay mounted).
- Phone (`<= 767px`): one area at a time behind the bottom tab bar; touch targets 44 px (`max-md:h-11`).
- Dialogs: native `<dialog>` (focus trap and Esc for free), solid `--surface`, floating over a scrim.
- Empty states say what to do (dashed drop hint in the editor); errors land in the toast with the cause
  and, where the action is reversible, an Undo.

## Components (product-specific only)

- `StoryPage` + `paginate.ts`: the 1080×1920 story, measured unscaled off-screen; export sources must keep
  layout (never `display:none` on the strip — see `docs/render-api.md`).
- `SafeZoneOverlay`: white Instagram-UI mock drawn over the story content. White here is content, not chrome —
  it must stay white over any story background, in both themes.
- Story style controls (fonts, colors, safe areas) write `--st-*` variables and a saved `StoryStyle`;
  they are deliberately outside the token contract.

## Views

- Editor (Markdown + title), Preview (story canvas + toolbar + strip + export actions), Settings
  (story style, templates, history), Video dialog, Fonts/Icon dialogs, shortcuts help (`?`).

## Keyboard map (tools)

Single registry in `src/shortcuts.ts` (help overlay renders from it): `←`/`→` story, `Ctrl+S` save,
`Ctrl+E` export this story, `Ctrl+Shift+E` export all, `P` preview, `Z` safe zones, `T` theme, `?` help.

## Done checklist additions

- [ ] Exported PNG/MP4 byte-identical in feel across chrome themes (story CSS untouched by theme switches).
- [ ] `?render=1` headless path still renders (localStorage draft → `__MDS_RENDER__`): check after token changes.
- [ ] Known deviation: UI icons are still `lucide-react`; the house stack is `runeicons-react` only.
      Kept for now because the icon migration is its own change; story brand icons (Simple Icons) are unaffected.
