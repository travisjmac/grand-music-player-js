# Changelog

## 0.2.3

- Add on-demand MilkDrop presets, timed and beat-driven morphs, shared audio response, resolution controls and adaptive FPS protection.
- Add six visualization shortcuts to the context menu and help, including cinematic fireworks and timed MilkDrop mixes.
- Add Shuffle beside Repeat with listening history and include project credits in About.

- Stop searching the host page for content on every class or style change. Nothing is searched while background mode is off, and at most four times a second while it is on.
- Restore a host background written as a shorthand with a CSS variable, such as `background: var(--panel)`.
- Use the unmodified official Grand Backgrounds JS 1.2.1 build instead of a patched 1.2.0 copy.

## 0.2.2

- Add opt-in conservative content detection with ambiguity handling and safe background restoration.
- Keep host layout/text opacity unchanged and re-evaluate dynamic content/resizing.
- Restore centered logo alignment inside the site content panel.
- Fix native resize event dispatch when an embedded player starts pinned.

## 0.2.1

- Copy complete styled player embeds with CSS, markup, all three layouts and shared panels.
- Keep styles and IDs isolated from the host website using a shadow root.
- Copy live theme, playlist URLs, audio and visualization settings.
- Add the 80% dark centered-content panel in background visualization mode.

## 0.2.0

- Standard, original Cover Flow and Slimline share playback, playlists and visualization settings.
- Side docking, bottom-locked Slimline, manual reveal and paused idle hiding.
- Shared themes, touch context menus, shortcut help and explicit display windows.
- Random layered visualizations, actual render-resolution controls and cached lyric timing repair.
- Configurable startup music invitation, repeatable site defaults and complete copy snippets.
- Large actual layout screenshots, a tall visualization card, Guide + API and settings workbench.
- Centered, wrapping lyric strip and non-draggable cover images.
