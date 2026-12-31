# Changelog

## 0.2.5

- Add `restore()` and `openLyrics()` to the mounted player, so a button on the host page can open a minimized or auto-hidden player and its lyrics in any layout. Neither starts playback.
- Repair the site's player and workbench, whose script addresses were damaged in 0.2.4. A test now checks that every file a page names exists.
- Open Cover Flow's Lyrics and Playlist windows inside the visible window.

## 0.2.4

- Add a configuration preview, copyable embed settings, and a separate methods and properties reference.

- Stop embeds requesting the site logo and preview pictures from the host page's folder.
- Show the playlist `name` (or `title`) supplied by the page instead of the song's embedded title. Embedded tags still apply when the name is missing or is just the file name, and still add the artist. Encoded file names appear as words.
- Never read the audio file, or a website's "not found" page, as lyrics. `lyrics: ""` means none, and no `.lrc` file is requested.
- Reset a player inside the visible window when its title bar is double-clicked or Home is pressed.
- Keep Page background visuals behind ordinary page content in embeds, so text stays visible and links work without any CSS on the host page. A console warning explains the few page layouts that still prevent this.
- Match the content panel to the page's own text: dark text gets a light panel and light text keeps the dark one, both at `contentBackdropOpacity`. Mixed or mid-grey text keeps the dark panel. Text is never recoloured. Read `contentPanelTone` on the mounted player.
- Mount and play embeds when Fireworks, Grand Backgrounds or the tag reader fails to load or takes over eight seconds. `unavailable` lists what is missing, and the next mount tries again.
- Restore a minimized player inside the visible window. Inline players scroll into view.
- Show two random morphing layers and lyric fireworks when an embed enables visualizations without choosing any. Explicit choices, including `off`, still win.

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
