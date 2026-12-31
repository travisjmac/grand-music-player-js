<h1 align="center"><img src="assets/grand-music-player-conductor.png" width="640" alt="Grand Music Player JS"></h1>

Open the [live player](https://travisjmac.github.io/grand-music-player-js/) or serve this directory over HTTP. The playlist opens with 10 songs. Press Play or select a title. **Open files** replaces the playlist with your local files. Press Space with the page focused to play or pause.

## Configuration and API guide

[Try the embed settings](detailed-config-guide.html#builder) to generate and preview a styled player. [Methods and properties](detailed-config-guide.html#methods) covers the mounted interface and the separate playback library. [MilkDrop settings](detailed-config-guide.html#milkdrop) explains the mix ratios, timing and audio engine.

## MilkDrop configuration

Open Configure → Visualizations → MilkDrop. With the player running, copy the current configuration on the home page to include your preset, mix, timer or beat interval, order, morph duration and resolution. For an embedded player, set `visualizations.enabled` and `visualizations.milkdrop.enabled` to true. Choose `mix` from `solo`, `blend` (10/10 seconds) or `cycle` (12/8 seconds). Preset changes use `mode` (manual, timer or beat), `seconds`, `beats`, `order` (next or random), and `morph` in seconds. The renderer needs WebGL 2, Web Audio and access to jsDelivr.

## Visualization credits

[Travis MacDonald](https://travisjmac.com/) created [Grand Music Player JS](https://github.com/travisjmac/grand-music-player-js), [Grand Backgrounds JS](https://github.com/travisjmac/grand-backgrounds-js) and [Grand Fireworks JS](https://github.com/travisjmac/grand-fireworks-js).

[Ryan Geiss](https://www.geisswerks.com/about_milkdrop.html) created MilkDrop for Winamp. This player loads Jordan Berg’s [Butterchurn 2.6.7](https://github.com/jberg/butterchurn) and [butterchurn-presets 2.4.7](https://github.com/jberg/butterchurn-presets) on demand. Preset names credit their original artists. [MIT licence for both packages](vendor/Butterchurn.LICENSE).

The player code is [MIT licensed](LICENSE). [Demo recordings](audio/README.md) are excluded. The bundled jsmediatags library retains its [BSD license](vendor/jsmediatags.LICENSE.md).

- **Playlist** shows the current track. Click a title to jump to it. Add files appends to the queue. Play next moves a waiting item to the next position without interrupting the current song. Opening a new set with Open files replaces the session queue.
- **Configure → Visualizations** controls the backdrop and silent fireworks. The player shares its analyser with scenes that request detailed audio through `scene.needsDetailedAudio`. Choose Spectrum Bars or Oscilloscope for the current track’s frequencies or waveform. The player bundles the unmodified official [Grand Backgrounds JS 1.2.1](https://github.com/travisjmac/grand-backgrounds-js/tree/v1.2.1) build in `vendor/GrandBackgrounds.js`, plus [Grand Fireworks JS 1.11.1](https://cdn.jsdelivr.net/gh/travisjmac/grand-fireworks-js@v1.11.1/dist/GrandFireworks.min.js) from jsDelivr with an integrity check. Fireworks requires a network connection on first load; the background build is local. The demo can be served directly from the player directory on 127.0.0.1.
- **Lyrics** shows the full song in a read-only text box, with a display menu and **Configure / repair lyrics** button. Timing checks, offsets and the timed word preview are in that dialog, which also has a synchronized display menu. Missing lyrics offer **Generate lyrics**. Select matching audio/lyric files together in **Open files**, or attach LRC, VTT, SRT or plain text through **Lyrics → Open lyrics**.
- **Configure → Saved tracks** saves a copy of the selected file, attached lyrics and artwork in this browser's IndexedDB. Reopen the same page and browser profile to play it again. Remove deletes the saved copy. Browser storage limits apply. Clearing site data removes the copies.
- **Configure** opens **Appearance** with skin and font size menus. Click the cover to play or pause; hovering or focusing it darkens the artwork and shows a centred playback icon. After a one-second hover delay, the overlay fades in over 500 ms; keyboard focus is immediate. Update/reset artwork through the song's dots menu or the cover's right-click menu. Embedded art and track labels are read locally by [jsmediatags 3.9.7](vendor/jsmediatags.LICENSE.md).

The demo queue loads each song's existing cover from `assets/covers/`. Uploaded artwork overrides the demo image for that track. The fallback record's spindle is centred beneath the playback icon.

The demo keeps files on this device. The small playback API below is independent of the demo controls and optional integrations.

## Use on a page

Copy the `dist` folder next to your page.

```html
<div id="player"></div>
<script src="dist/GrandMusicPlayer.js"></script>
<script>
  const player = GrandMusicPlayer({ target: document.querySelector('#player') });
</script>
```

## Floating controls and lyrics

Drag the title bar with a mouse or touch, or focus it and use the arrow keys. Double-click the bar or press Home to reset its location. Minimize docks a slim transport at the bottom left. It spans the bottom on phones. Maximize asks for Left or Right and recenters the host page around the dock. Dragging the floating player near a viewport edge previews the same dock before release. Playlist and Lyrics become sections of the same full-height tool while docked; restore floating mode to move them again. The existing expand icon and F/Enter maximize or restore this in-page dock; they never request browser fullscreen.

While playing in a maximized Standard dock, five idle seconds slide the player and its attached panels away, even with visualizations off. Use the Show player tab at the dock edge to reveal them; pausing keeps them visible. Open dialogs keep controls available. Reduced motion removes the slide transition.

The lyric bar sits above the seek slider and reserves the same height for empty, short and wrapped cues. Longer text scrolls inside it. **Lyrics → Display lyrics** also offers the tab alone or a draggable window. The half-circle button fades its frame. With full-screen effects enabled, lyrics can appear on the stage. Leaving stage mode restores the bar.

With lyrics enabled, **Configure / repair lyrics → Repair timing from audio** checks supplied text for missing timing, collapsed word clusters and gaps over the selected threshold (10 seconds by default). It decodes the local recording and uses audio activity, broad speech-band energy changes and reliable neighbouring timestamps to estimate a repair. It downloads no speech model. Plausible instrumental gaps and healthy supplied timestamps stay intact. **Repair timing** repeats that check manually. **Display lyrics → Off** disables timing analysis and automatic vocal transcription.

Completed timing estimates are stored in this browser's IndexedDB, keyed by the recording's content, original lyric text, gap threshold and repair version. Reloading the same recording reuses that record. This cache stores timing and supplied text, not a new audio copy, and is separate from **Save offline**. Browser storage can be cleared or unavailable. Other visitors build their own cache; these local estimates do not rewrite the distributed LRC files or publish anything.

The **Player layout** buttons switch between **Standard**, **Slimline** and the **original Cover Flow** on this page, sharing the same audio element, queue, uploaded artwork and visualizations. Inline, Floating Bar, Widget and Compact layouts are disabled for this review. Standard supports inline or floating placement. Cover Flow keeps its original centered bottom dock and Mini Shelf variant; it cannot expand full width or dock panels beneath itself. Set `window.grandMusicPlayerOptions.allowedLayouts` to a subset of `['standard','slimline','coverflow']` to limit switching. `controls.playlist`, `controls.settings` and `controls.visualizations` can hide those entry points.

Word timestamps in enhanced LRC, inline VTT and supported MP3 SYLT tags take priority. The demo reads millisecond SYLT lyrics in standard ID3v2.3/2.4 frames within the first 2 MiB. Explicit word times stay fixed. When the MP3 contains plain lyrics or a matching text file is attached, the player matches your original words in order against the decoded vocal timestamps. It preserves line breaks, spelling, capitalization and punctuation. Repeated phrases get separate timings. With line-only timestamps, matches stay inside their supplied line. A completed scan can also be reused when you attach text later.

**Aligned words** means every supplied word matched. **Partial alignment** means the player estimated some missing words around the matches. When too few words match, the player falls back to estimated timing from the audio level and track duration. During long instrumental gaps the active phrase clears.

### Scan vocals locally

In **Lyrics → Configure / repair lyrics → Lyric timing**, select a mode before opening an MP3.

- **While playing** is the default. An MP3 with missing or estimated word times gets scanned automatically as playback starts.
- **Before playback** opens MP3s paused at zero. Let the silent scan finish or press Play as soon as you want. This setting also applies when changing tracks in the playlist.
- **Manual only** waits for **Scan vocals** when no text is supplied. With existing text, **Repair timing** uses the lightweight local audio analysis above. **Open lyrics** takes precedence when you attach a new file.

The scanner decodes the file independently at 16 kHz and processes overlapping windows in a worker. Words become available every 20 seconds of analysed audio. Throughput depends on hardware and can be faster or slower than playback. Click a word or focus it and press Enter to seek. **Cancel scan** restores the previous lyrics. Switching tracks cancels unfinished scans. Completed results stay with the playlist entry. Use **Save** after completion to keep them with a local copy.

The first scan downloads [Transformers.js 3.7.6](https://www.npmjs.com/package/@huggingface/transformers/v/3.7.6) and [Whisper Tiny English timestamped](https://huggingface.co/onnx-community/whisper-tiny.en_timestamped). The worker uses WebGPU when available and falls back to WebAssembly. Browser cache availability varies. Audio is decoded and recognized on the device. English singing, layered voices, and instrumental breaks can produce wrong or extra words. Supplied word timestamps are preferable for precise karaoke. The local scan supports browser-decodable audio up to 64 MiB and 15 minutes.

## Visualizations

Visualizations start off. The transport visualization icon enables two random morphing layers with lyric fireworks and lights green. Layer colours default to Random. It remembers the last selection for this page session. **Configure → Visualizations** opens one shared draggable/resizable configuration window with **Backgrounds** and **Fireworks** tabs. Standard and Cover Flow share this same separate settings window. It stays independently draggable when Standard is maximized. Enabling visualizations offers Page background or Foreground. Background shaders render behind or above site content accordingly; firework particles and lyrics stay above the content. Player controls remain accessible. Placement can also be changed in the settings window. Maximize keeps the visualization area hidden when both engines are off; the host page stays visible.

The five presets use 2 (the first/default), 3, 4, 5 and 1 random layers. Each layer randomizes its shader, colours and settings with morph transitions and independent switching. Individual effects follow the presets. Random is the default colour choice per layer. Backgrounds use WebGL 2. Fireworks particles prefer WebGL 2, with the library's Canvas2D fallback; glyph planning/crisp text uses a 2D canvas. It is not a strictly WebGL-only text engine. Regular shells are off in the default Lyrics only show. Choose **Cinematic** to use Mixed shells and **Follow song**. The player automatically sizes each burst to the effects window. It alternates single and paired rockets, increases the pace in louder passages, fires three together on strong rises and finishes with a short finale. The preview works without a song. Firework audio is disabled.

The show and lyrics share one local scan per file on supported tracks up to 64 MiB and 15 minutes. During analysis or when decoding is unavailable, a steady schedule keeps the show moving. **Fireworks → Timing** also offers fixed beat intervals and an eight-second timer with manual size and count controls.

Title fireworks use the track title or filename. Lyric bursts use the current mapped line and skip empty sections. The beat detector estimates bass onsets.

Lyric fireworks use the engine's native text particles to build words directly in stable sentence positions, one word at its lyric timestamp. There is no incoming text rocket. Words stay solid through the cue, then dissolve for 1.6 seconds and fall for 2.4 seconds. At a real inter-cue gap, solid lyric text clears and existing particles can finish dissolving; a future line is not shown before its timestamp. Full-screen text scales up to 72 px, alternates padded upper/lower lanes and changes colour per cue. Fixed word gaps and matching DOM/canvas font metrics keep words apart. Reduced motion uses crisp text with a brief fade. The adapter uses private `_textPlans`, `_explode`, `_resize` and `_clearTextEffects` methods in the pinned Fireworks version; recheck it before upgrading the CDN.

While playing in a maximized Standard dock, the player slides away after five idle seconds, even with visualizations off. Use the Show player tab at its dock edge to reveal it again. Open dialogs keep controls available. Hidden controls are inert, and reduced motion disables the slide animation.

Backgrounds have an active layer shown by numbered buttons in the settings and on-screen instructions. **1–5** selects an existing layer; an inactive digit gives a hint. Shift+1 starts MilkDrop, Shift+2 switches between it and one random Grand Background every 10 seconds, and Shift+3 uses one-second fades between MilkDrop for 12 seconds and two random Grand Backgrounds for 8 seconds. Shift+4 and Shift+5 start two and four random backgrounds respectively. The selected shader menu and **[ / ]** change only that layer. **{** randomizes every active layer without changing the count (two layers if backgrounds are off). Each gets a random effect and palette, morph transitions, independent random time intervals and optional beat triggers. The selected layer's **Layer switching** menu offers hold, timed, beats, both, or musical moments, with seconds/beat inputs. **}** cycles the available layer counts. New layers start with random colours; explicit palette choices remain available.

Fireworks initially use Ultra quality with unlimited normal particle/rocket budgets. The visible-page FPS guard allows an eight-second warm-up, then measures six-second windows. Two consecutive windows below 28 FPS cap backgrounds at two, set background resolution to 65%, and limit fireworks to 3,000 particles/six rockets with adaptive quality. Continued slow rendering reduces resolution to 50% and fireworks to 1,500 particles/four rockets. Presets, layer shortcuts and new fireworks selections respect the cap. Hidden tabs, disabled visualizations and isolated long system pauses reset the measurement. Three consecutive multi-second frames also trigger protection. The status explains protection and **Retry full quality** removes the cap for another trial; it does not automatically re-add removed layers. The cap lasts for this page session.

**Grand Finale** uses the ordinary non-recursive finale with finite budgets (at most 8,000 particles/14 rockets at full quality) and a ten-second cooldown. Protected quality uses its lower budgets. World Ender is not offered.

## Shared configuration and context menu

The shared panel lives in `js/visualization-panel.js` and `visualization-panel.css`, independent of the player skin/layout. Its Backgrounds tab configures the selected layer's effect, colours, blend, transparency, morph, speed, density, switching and audio response. The Fireworks tab controls the optional show and offers dissolving, standard or disabled lyrics. Standard fullscreen lyrics continue working with fireworks off.

Right-click the visualizer and choose **Visualization presets** for Shift+1 through Shift+6. Open an active **Background** submenu and choose **Random effect + colours + morph** to change just that layer. **Randomize layers** in the Backgrounds tab updates the whole mix. Backgrounds 1–5 expose enable/disable, selection, native effects, curated looks, palettes, blending, morph, speed/density/transparency and timed/beat switching. Random + Morph offers explicit counts 1–5. Render/performance, lyric modes, in-page Maximize player and supported opt-in multi-display actions are also available. Menus support arrows, Enter, Escape and viewport clamping. Both active layouts open this shared settings window.

**Render resolution** offers Auto/native, 320×240, 640×480, 800×600, 1024×768, 1280×720, 1600×900 and 1920×1080. Fixed presets fit inside that pixel box while preserving the visualizer's current aspect ratio. The displayed dimensions report the actual WebGL backing canvas, not a stretched CSS size. A small same-origin render viewport is composited to the stage; lyrics and controls retain full resolution. The selection is remembered locally across layouts and sent to linked displays. Automatic performance protection can reduce its resolution further.

Four curated WebGL looks inspired by the supplied demo—Waves, Nebula, Bokeh Glow and Neon Particles—use existing native styles and settings. They are recipes, not new shader algorithms or copies of the reference's Canvas2D draw routines. The original reference is preserved in `docs/working/references/context-menu-demo.html`.

The released Grand Backgrounds build can encounter absent scope buffers during certain shader switches. The local review copy supplies its existing silent buffers for missing bands/peaks/wave data. It retains the original MIT banner and release notices. The upstream checkout contains other work and was not modified. A reviewed upstream release is needed before reverting this demo to CDN-only background delivery.

## Fullscreen and multiple displays

**F** or **Enter** opens Standard’s Maximize player placement picker, or restores an already docked player. The main page stays in its browser window and preserves site content. Cover Flow retains its original bottom dock. These keys never open extra windows or ask for display access on the main page.

On browsers that expose [Window Management](https://developer.chrome.com/docs/capabilities/web-apis/window-management), **Configure → Visualizations → Open visualizer displays** requests screen access only when clicked. Choose a separate visualizer display, or explicitly choose **All displays** for one linked visualizer window on each connected screen. Window placement and popup blocking remain under browser control. Each linked window attempts native fullscreen and offers an **Enter fullscreen** button if Chrome requires another click. Unsupported browsers keep the ordinary in-page player.

Linked windows use `visualizer.html`, `js/display-manager.js` and `js/visualizer-window.js`. They receive scene settings, lyric words and analyser levels over a session-specific, same-origin BroadcastChannel. They contain no media element and do not load song files or model weights. Only the main player outputs audio. Remote shortcuts control that player; F/Enter affects only the receiver's own fullscreen, and H/? toggles its local help. Native shell/title/finale events relay while the main page is visible; when it is hidden, receivers use the shared audio levels for beat/timer shells and continue following lyric timing. GPU simulations remain local to each display and are not pixel-identical. Receiver slow-FPS reports also activate the controller's quality guard.

**Close all display windows**, closing individual receiver windows, or leaving the main page ends the display session. A receiver pauses its scene if the player stops sending updates. No extra window opens on page load, with the visualization toggle, or with F. Multi-screen placement/permission must still be reviewed on the target physical displays; the browser integration fixture simulates display discovery and popup creation while exercising a real linked receiver and channel.

## Keyboard shortcuts

Shortcuts leave text fields, selects and sliders alone. Focused buttons keep native Space/Enter. **?** or **H** toggles the guide from anywhere outside those controls; Escape closes it; it is also under **Configure → Shortcuts**.

| Key | Action |
| --- | --- |
| Space | Play/pause |
| Left / Right | Seek −/+ 5 seconds |
| Up / Down | Volume +/− 5% |
| M / R | Mute with volume restore / repeat |
| F or Enter | Maximize player / restore |
| P, Page Up, Shift + Left | Previous track |
| N, Page Down, Shift + Right | Next track |
| V / L | Toggle visualizations / lyrics |
| 1–5 | Select active background layer |
| Shift + 6 | Fireworks only · Grand Finale, then continuous cinematic volleys of five maximum-size shells with title and lyrics |
| Shift + 1–5 | MilkDrop solo, 50/50 and 60/40 one-second fades, two or four random backgrounds |
| [ / ] | Previous/next shader on the selected layer |
| / | Next background preset |
| Backslash | Random background mix |
| { / } | Randomize all current layers / cycle layer count |
| Escape | Close a dialog or leave full screen |

## Connect your own visuals

The standalone player needs just `dist/GrandMusicPlayer.js`. The demo exposes its instance as `window.grandPlayer`. For either form, use the same analyser for all consumers. Call `getAnalyser()` during a user action to start or resume Web Audio. The player keeps a single route to the speakers and reuses the analyser across songs. It returns null if Web Audio is unavailable.

```js
// With your own Grand Backgrounds scene and Grand Fireworks instance:
const player = window.grandPlayer;
window.grandPlayerEffects.off(); // Demo only. Free the stage for the host page.
player.audio.addEventListener('playing', () => {
  const analyser = player.getAnalyser();
  if (analyser) scene.connectAudio(analyser);
}, { once: true });
const unsubscribe = player.onBeat(({ count, strength, time }) => {
  if (count % 2 === 0) fireworks.placeburst({ radius: 100 + strength * 150, sound: false });
});
player.audio.addEventListener('trackchange', event => console.log(event.detail.file.name));
// When finished, call unsubscribe() and scene.disconnectAudio().
```

For a standalone embed, keep the instance returned by `GrandMusicPlayer(...)` and omit the two demo-specific lines. `player.audio` supports native playback and event listeners. Use the shared analyser rather than creating a second MediaElementSource for the same element. The beat count resets when the track changes or the listener seeks. `strength` is in the range 0–1 and `time` is the playback position in seconds.

You can also replace just the demo background from the host page with any supported Grand Backgrounds scene configuration. For example, add this after the demo scripts.

```js
window.grandPlayerEffects.setBackground({
  defaultBass: 65, defaultMid: 25, defaultTreble: 40,
  groups: [
    { group: 'base', backgrounds: [{ effect: 'aurora', speed: 20 }] },
    { group: 'stars', backgrounds: [{ effect: 'starfield', blend: 'add', transparency: 50 }] }
  ]
});
```

Use the ordinary background preset menu to return to a built-in scene. If your page needs its own canvas or renderer, choose Off and use the shared audio feed directly.

To use your own controls, pass an existing audio element with `GrandMusicPlayer({ audio })`. Call `await player.play(file)` with a local File. It returns false when a newer selection takes over. Use `player.audio.pause()` to pause and `player.audio.play()` to resume. Call `player.clear()` to release the track when removing the player.

## Playlist and timing

Select **Shuffle** beside **Repeat** on the playlist toolbar. Next and automatic playback follow the shuffled queue. Previous retraces your listening history. A song’s **Play next** command takes priority. Repeat loops the current track.



Open ⋯ beside a track to view lyrics without changing playback. Drag rows to reorder them or use Play next and Move to end. Removing a queued track leaves saved copies intact.

Select Song.mp3 and Song.info.txt together for song notes. For a website, use Song.info.json with {"description":"About this song","url":"https://example.com/song"}. Both fields are optional. Only HTTP and HTTPS links are displayed. Song.txt remains a lyrics file.

The 10 demo MP3s are encoded at 96 kbps without embedded metadata. Each demo MP3 has a matching enhanced LRC file in audio/ with line and word timestamps in milliseconds. Times between vocal matches are estimates. The player loads the timing alongside the recording and falls back to scanning when timing is missing.

## Shared windows and startup prompt

Standard and Cover Flow use `js/playlist-panel.js` for the Playlist, Lyrics and windows. The playlist attaches flush below or to the right of the player, matching its width, with a slim Drag to detach grip. Drag near a valid edge to see the exact outline before releasing. There is no docking dropdown. Lyrics can attach below or to the left of the player/playlist group. In the maximized Standard dock, Configure options sit directly below the main buttons and above the integrated playlist. Cover Flow opens the playlist as a floating window. Attached panels are locked while the player is docked at a viewport edge. Floating panel placement is remembered locally.

The playlist toolbar contains Open, Add, Save and Repeat. Standard retains queue reordering, per-song menus and browser storage. Preview file imports append to the shared demo queue; Open also selects the new track, while Add leaves the current song playing. Saved tracks use the same browser database. Appearance is a two-selector popover; Shortcuts remains a modal popup. Use a track's dots menu or right-click its artwork to change the cover. The visualization toggle is a transport icon with a green on indicator.

Next background preset and Random background mix change backgrounds only. They preserve the current fireworks show, including Off. Layer colour selectors include Random and explicit palettes. Presets use random palette seeds per layer; explicitly choosing a palette holds that choice.

The standalone constructor accepts an opt-in Boolean flag:

```js
const player = GrandMusicPlayer({
  target: document.querySelector('#music'),
  askToPlayOnLoad: true
});
```

When the first song is available, the player asks Start music? It stays paused until Start music is clicked. Not now or Escape dismisses the prompt without playback. A blocked attempt offers retry; destroying the player removes the prompt. The default is false. For the local demo/previews, set `window.grandMusicPlayerOptions = { askToPlayOnLoad: true }` before their scripts. The preview adapter uses `GrandMusicPlayer.promptOnLoad` with the existing audio element, without another audio route.

The final maximize interaction replaces the earlier browser-fullscreen behaviour: there is only the existing expand icon, named Maximize player. The host page stays in its browser window. Side docks fill the viewport height; the drag preview triggers when the player bounds enter a 48 px edge zone. Attached Playlist/Lyrics sections lock within the Standard dock. Visualization settings always open in a separate floating window. While music is playing the dock slides out after five idle seconds, even with visualizations off; the Show player tab reveals it; ordinary page activity does not. The dock also auto-hides while paused. Separately requested visualizer display windows remain opt-in.


## Current local review: startup, Slimline and shared themes

Standard (the former Classic), Slimline and original Cover Flow are the active layouts. The `classic` layout key remains a compatibility alias for Standard. Other layouts are disabled. Playlist and Lyrics start closed on refresh; opening them in Standard attaches them below the player. Side snapping offers Left and Right only, with both sections integrated into one full-height tool and no outer scrollbars. Visualization settings always remain a separate window. Saved Tracks is hidden and disabled for now.

Slimline follows the supplied reduced deck: cover on the left; Previous, Play, Stop, Next and seek in the centre; Playlist, Lyrics, Visualizations and Configure icons above the volume on the right. Its popups never dock or resize the bar. Bottom locking keeps its width, removes the title bar and border, and places it over a shallow full-width background in the selected theme. Small Minimize and Restore buttons sit at the strip’s upper-right. Minimize uses the same compact transport as Standard.

All five themes share colours for the deck, playlist, lyrics, buttons, dialogs, menus and visualization settings. Open uses the same neutral button style as Add/Save. Daylight uses dark text on light surfaces. Original Cover Flow keeps its geometry, uses the same palette and readable navigation, and exposes player options through right-click only. Phone submenus use tap and Back; viewport-height changes do not dismiss them.

When visualizations are enabled, choose Page background or Foreground. Firework words remain above page content in both modes. The WebGL render viewport stays mounted across placement, layout and docking changes. The on-screen layer overlay is fully hidden during playback; it appears while editing background layers or briefly after layer shortcuts. Shift+1 starts MilkDrop, Shift+2 switches between it and one random Grand Background every 10 seconds, and Shift+3 uses one-second fades between MilkDrop for 12 seconds and two random Grand Backgrounds for 8 seconds. Shift+4 and Shift+5 start two and four random backgrounds respectively.

Set these **page/demo options before loading its scripts**:

```html
<script>
window.grandMusicPlayerOptions = {
  layout: 'standard',        // 'standard', 'slimline' or 'coverflow'
  placement: 'left',         // Standard: 'left', 'right', 'floating' or 'inline'
  minimized: false,
  autoHide: true,
  askToPlayOnLoad: true
};
</script>
```

For bottom-locked Slimline use `layout: 'slimline', placement: 'bottom'`. `minimized: true` starts Standard/Slimline in their compact transport; restoring returns to the configured pin. `askToPlayOnLoad` defaults to false. When true, Start music?/Not now waits for the visitor’s choice and never starts playback beforehand. `autoHide` defaults to true: pinned players slide away after five idle seconds even without playback, and reopen only through their Show player tab. `autoHide: false` keeps a pin visible. An explicit `visualizationPlacement: 'background'` or `'foreground'` lets a page author set placement without prompting; otherwise the visitor is offered the choice each time visualizations are enabled.

Close, Escape, H and ? close shortcut help. Display selection dialogs are independent of the dock and offer one linked visualizer window or all displays only on explicit request; browser permission/popup controls still apply. Cancelling Maximize clears its checkbox. No main-page action requests native browser fullscreen.

## Version 0.2.0

The [Guide + API](detailed-config-guide.html) lists playback methods, page startup/layout settings, visualization controls, all 55 background render styles and renderer backends. The [workbench](workbench.html) tests the full interface configuration. The main page starts minimized Standard with a configurable music invitation and `ignoreUserConfig:true`; copying page settings does not clear local music or lyric caches. The layout gallery uses actual screenshots; its tall visualization card opens the shared settings without enabling a show. Short lyrics center vertically in the fixed-height strip, and longer cues wrap.

## Complete styled embed (0.2.1)

Use `dist/GrandMusicPlayerUI.min.js` and `GrandMusicPlayerUI.mount({target: "#music", layout: "standard"})` for the full themed interface. It loads `GrandMusicPlayerUI.css`, the Backgrounds adapter, jsmediatags and pinned Fireworks automatically. The small `GrandMusicPlayer` core alone intentionally supplies native audio controls. Both website copy buttons and the workbench now produce a complete interface snippet. Styles and IDs live in a shadow root. The package includes supporting vendor assets and license notices. Hosted playlist URLs require CORS; local uploads are selected again. Optional `contentTarget` and `contentBackdropOpacity:0.8` apply a contrasting readability surface only to the host content container in background mode.

The full interface module is also available through the npm `./ui` export: `import {mount} from "grand-music-player-js/ui"`. Host the matching CSS and vendor assets together, or serve the module from the versioned CDN so relative assets resolve automatically. Existing display-window features still require browser permissions; cross-origin receiver hosting is a separate integration constraint.

## Automatic content backdrop (0.2.2)

Set `contentTarget: "auto"` to conservatively find a visible centered main, article or common content wrapper. Explicit selectors stay authoritative; no clear target means no change. The backdrop applies only in background visualization mode and restores original inline background values/priorities. It updates after DOM and viewport changes, keeps text opacity/colours and layout intact, and avoids body, navigation, sidebars, fixed controls and the player. Inspect `contentTarget` / `contentDetectionReason` on the mounted result, or call `refreshContentTarget()`. Dark text gets a light panel. Light or mixed text gets a dark panel. Read `contentPanelTone` to see the selected tone. The default remains opt-in. Use `restore()` or `openLyrics()` on the mounted result to open a minimized or auto-hidden player, or its lyrics, from your own button. Playlist `lyrics` takes text, not a file address. This patch also recenters the site logo inside the content panel and fixes native event dispatch for initially pinned embedded players.
