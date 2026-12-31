<h1 align="center"><img src="assets/grand-music-player-conductor.png" width="640" alt="Grand Music Player JS"></h1>

Open the [live player](https://travisjmac.github.io/grand-music-player-js/) or serve this directory over HTTP. The playlist opens with 10 songs. Press Play or select a title. **Open files** replaces the playlist with your local files. Press Space with the page focused to play or pause.

The player code is [MIT licensed](LICENSE). [Demo recordings](audio/README.md) are excluded. The bundled jsmediatags library retains its [BSD license](vendor/jsmediatags.LICENSE.md).

- **Playlist** shows the current track. Click a title to jump to it. Add files appends to the queue. Play next moves a waiting item to the next position without interrupting the current song. Opening a new set with Open files replaces the session queue.
- **Effects** controls the backdrop and silent fireworks. The player shares its analyser with scenes that request detailed audio through `scene.needsDetailedAudio`. Choose Spectrum Bars or Oscilloscope under Effects to see the current track’s frequencies or waveform. The demo loads [Grand Backgrounds JS 1.2.0](https://cdn.jsdelivr.net/gh/travisjmac/grand-backgrounds-js@v1.2.0/dist/GrandBackgrounds.min.js) and [Grand Fireworks JS 1.11.1](https://cdn.jsdelivr.net/gh/travisjmac/grand-fireworks-js@v1.11.1/dist/GrandFireworks.min.js) from jsDelivr with integrity checks. Both require a network connection on first load. The demo can be served directly from the player directory on 127.0.0.1.
- **Lyrics** automatically follows the current track, one line and one highlighted word at a time. Select matching files together in **Open files** (for example, demo.mp3 and demo.lrc). You can also use embedded lyrics or attach LRC, VTT, SRT or plain text through **Lyrics → Open lyrics**.
- **More → Saved tracks** saves a copy of the selected file, attached lyrics and artwork in this browser's IndexedDB. Reopen the same page and browser profile to play it again. Remove deletes the saved copy. Browser storage limits apply. Clearing site data removes the copies.
- **More** opens **Appearance** with skin and font size menus. Select the cover to choose artwork or use **Reset cover** to restore the record. Embedded art and track labels are read locally by [jsmediatags 3.9.7](vendor/jsmediatags.LICENSE.md).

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

Drag the title bar with a mouse or touch, or focus it and use the arrow keys. Double-click the bar or press Home to reset its location. Minimize docks a slim transport at the bottom left. It spans the bottom on phones. Maximize opens a split view with the player and playlist on the left and the visualizer on the right.

The lyric bar sits above the seek slider. **Lyrics → Display lyrics** also offers the tab alone or a draggable window. The half-circle button fades its frame. With full-screen effects enabled, lyrics can appear on the stage. Leaving stage mode restores the bar.

Word timestamps in enhanced LRC, inline VTT and supported MP3 SYLT tags take priority. The demo reads millisecond SYLT lyrics in standard ID3v2.3/2.4 frames within the first 2 MiB. Explicit word times stay fixed. When the MP3 contains plain lyrics or a matching text file is attached, the player matches your original words in order against the decoded vocal timestamps. It preserves line breaks, spelling, capitalization and punctuation. Repeated phrases get separate timings. With line-only timestamps, matches stay inside their supplied line. A completed scan can also be reused when you attach text later.

**Aligned words** means every supplied word matched. **Partial alignment** means the player estimated some missing words around the matches. When too few words match, the player falls back to estimated timing from the audio level and track duration. During long instrumental gaps the active phrase clears.

### Scan vocals locally

In **Lyrics → Lyric timing**, select a mode before opening an MP3.

- **While playing** is the default. An MP3 with missing or estimated word times gets scanned automatically as playback starts.
- **Before playback** opens MP3s paused at zero. Let the silent scan finish or press Play as soon as you want. This setting also applies when changing tracks in the playlist.
- **Manual only** waits for **Scan vocals**. Use this button to align the attached text or detect words if no text is available. **Open lyrics** takes precedence when you attach a new file.

The scanner decodes the file independently at 16 kHz and processes overlapping windows in a worker. Words become available every 20 seconds of analysed audio. Throughput depends on hardware and can be faster or slower than playback. Click a word or focus it and press Enter to seek. **Cancel scan** restores the previous lyrics. Switching tracks cancels unfinished scans. Completed results stay with the playlist entry. Use **Save** after completion to keep them with a local copy.

The first scan downloads [Transformers.js 3.7.6](https://www.npmjs.com/package/@huggingface/transformers/v/3.7.6) and [Whisper Tiny English timestamped](https://huggingface.co/onnx-community/whisper-tiny.en_timestamped). The worker uses WebGPU when available and falls back to WebAssembly. Browser cache availability varies. Audio is decoded and recognized on the device. English singing, layered voices, and instrumental breaks can produce wrong or extra words. Supplied word timestamps are preferable for precise karaoke. The local scan supports browser-decodable audio up to 64 MiB and 15 minutes.

## Effects

Both effects start off. Enabling either opens a resizable window docked to the right of the player. Drag its header to move it or double-click to dock it again. Maximize with both effects off to see the spectrum. **Customize** reveals detailed controls.

The background scale runs from Cool and Mild through Medium, Hot and Insane. Insane runs four groups with different blends and timed or beat-triggered changes. Fireworks prefers WebGL 2. Choose **Cinematic** to use Mixed shells and **Follow song**. The player automatically sizes each burst to the effects window. It alternates single and paired rockets, increases the pace in louder passages, fires three together on strong rises and finishes with a short finale. The preview works without a song. Firework audio is disabled.

The show and lyrics share one local scan per file on supported tracks up to 64 MiB and 15 minutes. During analysis or when decoding is unavailable, a steady schedule keeps the show moving. **Customize → Timing** also offers fixed beat intervals and an eight-second timer with manual size and count controls.

Title fireworks use the track title or filename. Lyric bursts use the current mapped line and skip empty sections. The beat detector estimates bass onsets.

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

Open ⋯ beside a track to view lyrics without changing playback. Drag rows to reorder them or use Play next and Move to end. Removing a queued track leaves saved copies intact.

Select Song.mp3 and Song.info.txt together for song notes. For a website, use Song.info.json with {"description":"About this song","url":"https://example.com/song"}. Both fields are optional. Only HTTP and HTTPS links are displayed. Song.txt remains a lyrics file.

The 10 demo MP3s are encoded at 96 kbps without embedded metadata. Each demo MP3 has a matching enhanced LRC file in audio/ with line and word timestamps in milliseconds. Times between vocal matches are estimates. The player loads the timing alongside the recording and falls back to scanning when timing is missing.
