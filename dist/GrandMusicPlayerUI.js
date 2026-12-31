(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // GrandMusicPlayerUI.source.js
  var bundleURL = document.currentScript.src;
  var playerTemplate = `\r
  <div class="grand-brand"><img src="assets/GrandMusicPlayerJsLogo.png" width="1920" height="819" alt="Grand Music Player JS"><nav class="grand-projects" aria-label="Grand projects">\r
  <a href="https://travisjmac.github.io/grand-fireworks-js/">Grand Fireworks JS</a>\r
  <a href="https://travisjmac.github.io/grand-backgrounds-js/">Grand Backgrounds JS</a>\r
  <span aria-current="page">Grand Music Player JS</span>\r
  <button type="button" popovertarget="grand-about">About</button>\r
</nav></div>\r
  <section id="grand-about" popover aria-labelledby="about-title">\r
    <h2 id="about-title">Grand Music Player JS \xB7 v0.2.5</h2>\r
    <h3>Three projects by <a href="https://travisjmac.com/">Travis MacDonald</a></h3>\r
    <a href="https://github.com/travisjmac/grand-music-player-js">Grand Music Player JS</a>\r
    <a href="https://github.com/travisjmac/grand-backgrounds-js">Grand Backgrounds JS</a>\r
    <a href="https://github.com/travisjmac/grand-fireworks-js">Grand Fireworks JS</a>\r
    <h3>MilkDrop</h3>\r
    <p>Ryan Geiss created <a href="https://www.geisswerks.com/about_milkdrop.html">MilkDrop</a> for Winamp. Jordan Berg brought it to the browser with <a href="https://github.com/jberg/butterchurn">Butterchurn</a> and the <a href="https://github.com/jberg/butterchurn-presets">preset pack</a>. Each preset lists its artist.</p>\r
    <button type="button" popovertarget="grand-about" popovertargetaction="hide">Close</button>\r
  </section>\r
  <div id="trackMenu" popover aria-label="Track actions"></div>\r
  <dialog id="trackDetails" aria-labelledby="detailHeading">\r
    <form method="dialog"><button aria-label="Close song details">Close</button></form>\r
    <h2 id="detailHeading"></h2>\r
    <h3 id="detailSong"></h3>\r
    <div id="detailBody"></div>\r
    <a id="detailSite" target="_blank" rel="noopener noreferrer" hidden>Visit song website \u2197</a>\r
  </dialog>\r
  <div class="music-intro"><p class="eyebrow">Grand Music Player JS</p><h1>Choose your player.</h1><p>Try Standard, Cover Flow or Slimline. Your music, playlist and visualizations stay with you when you switch.</p></div>\r
  <section class="layout-previews" id="layout-banner" aria-label="Player layouts and visualizations">\r
    <div class="layout-options"></div>\r
    <aside class="visualizer-banner" aria-labelledby="visualizer-banner-title">\r
      <div class="visualizer-banner-image"><img src="assets/screenshots/visualizer-layers.jpg" alt="Green and blue layered backgrounds rendered by the player" width="2560" height="1375" draggable="false"><span>Moves with your music</span></div>\r
      <div class="visualizer-banner-copy"><p class="eyebrow">One visualizer \xB7 Every layout</p><h2 id="visualizer-banner-title">Make it your atmosphere.</h2><p>55 background styles. Up to five layers. Random colours, morphs and beat-driven changes.</p>\r
      <ul class="visualizer-featured-styles"><li>Spectrum Bars &amp; Oscilloscope</li><li>Galaxy &amp; Galaxies</li><li>Aurora &amp; Liquid Silk</li><li>Rainstorm &amp; Lightning</li><li>3D Pipes &amp; Falling Code</li><li>Firework lyrics &amp; shows</li></ul>\r
      <p class="visualizer-render-note">WebGL 2 backgrounds and fireworks, with a Canvas 2D fallback for fireworks. Page background or foreground.</p>\r
      <button id="banner-visualizer-settings" type="button">Configure visualizations</button><a href="detailed-config-guide.html#render-styles">Explore all render styles \u2197</a></div>\r
    </aside>\r
  </section>\r
  <div id="workspace">\r
  <main>\r
    <section id="player" aria-label="Grand Music Player JS">\r
      <header title="Drag to move \xB7 Double-click to centre" tabindex="0" aria-label="Move player with arrow keys. Home centres it.">\r
        <span class="logo" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>\r
        <h1>Grand Music Player <b>JS</b></h1>\r
        <span class="ridges"></span>\r
        <button id="mini" aria-label="Minimize player" title="Minimize player"><svg viewBox="0 0 24 24"><path d="M5 17h14"/></svg></button>\r
        <button id="expand" aria-label="Maximize player" title="Maximize player" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M5 10V5h5m4 0h5v5m0 4v5h-5m-4 0H5v-5"/></svg></button>\r
      </header>\r
      <div class="deck">\r
        <div id="screen" hidden></div>\r
        <div class="display">\r
          <button id="cover" aria-label="Play" title="Play">\r
            <span class="record"></span>\r
            <img hidden draggable="false" alt="Selected cover art">\r
            <span class="cover-playback" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></span>\r
          </button>\r
          <button id="uploadArt" aria-label="Upload cover art" title="Upload cover art"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/></svg></button>\r
          <button id="effectsToggle" type="button" aria-pressed="false" title="Turn visualizations on"><span class="effects-light" aria-hidden="true"></span>Visualizations</button>\r
          <input id="art" type="file" accept="image/png,image/jpeg,image/webp" hidden>\r
          <div class="lcd">\r
            <div class="info"><span id="state" role="status">Ready</span><span id="length">0:00 / 0:00</span></div>\r
            <output id="title">No track loaded</output>\r
            <canvas id="spectrum" height="60" width="700" aria-hidden="true"></canvas>\r
          </div>\r
        </div>\r
        <div id="lyricBar" class="synced"></div>\r
        <input id="seek" type="range" min="0" max="1" step="0.1" value="0" aria-label="Seek" disabled>\r
        <div class="transport">\r
          <input type="file" accept="audio/*,video/mp4,.mp3,.m4a,.mp4,.lrc,.vtt,.srt,.txt,.info,.json" id="file" multiple hidden>\r
          <button id="open" hidden class="gold"><svg viewBox="0 0 24 24"><path d="M3 18V5h7l2 3h9v3M3 19l3-8h16l-3 8z"/></svg>Open files</button>\r
          <button id="previousTrack" aria-label="Previous track" title="Previous track"><svg viewBox="0 0 24 24"><path d="M6 5v14m13-14L8 12l11 7z"/></svg></button>\r
          <button id="play" aria-label="Play" title="Play"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></button>\r
          <button id="stop" aria-label="Stop" title="Stop"><svg viewBox="0 0 24 24"><path d="M5 5h14v14H5z"/></svg></button>\r
          <button id="nextTrack" aria-label="Next track" title="Next track"><svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l11 7-11 7z"/></svg></button>\r
          <button id="shuffle" aria-pressed="false" aria-label="Shuffle playlist" title="Shuffle playlist"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c5 0 7-12 12-12h3m-4-4 4 4-4 4"/></svg></button>\r
          <button id="repeat" aria-pressed="false" aria-label="Repeat track" title="Repeat track"><svg viewBox="0 0 24 24"><path d="m15 2 4 4-4 4M19 6H8a5 5 0 0 0-5 5m6 11-4-4 4-4m-4 4h11a5 5 0 0 0 5-5"/></svg></button>\r
          <div class="volume">\r
            <button id="mute" aria-label="Mute" title="Mute"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path id="sound" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg></button>\r
            <input id="volume" type="range" min="0" max="100" value="80" aria-label="Volume">\r
          </div>\r
        </div>\r
      </div>\r
      <div class="tabs" role="group" aria-label="Player panels">\r
        <button aria-controls="queue" aria-expanded="false">Playlist <span id="total">0</span></button>\r
        <button aria-controls="lyrics" aria-expanded="false">Lyrics</button>\r
        <button id="more" aria-expanded="false" aria-controls="extras" title="Appearance, visualizations and shortcuts">Configure \u203A</button>\r
      </div>\r
      <div id="extras" class="tabs" hidden>\r
        <button aria-controls="appearance" aria-expanded="false">Appearance</button>\r
        <button data-visualization-configure aria-controls="visualizationSettings" aria-haspopup="dialog">Visualizations</button>\r
        <button aria-controls="library" aria-expanded="false" hidden disabled>Saved tracks</button>\r
        <button type="button" id="shortcuts">Shortcuts</button>\r
        <button type="button" id="playerAbout" popovertarget="grand-about">About</button>\r
      </div>\r
      <details name="dock" id="queue" aria-label="Playlist">\r
        <summary>Playlist <span class="ridges"></span><span id="position"></span></summary>\r
        <div class="effects">\r
          <ol id="playlist" aria-label="Playback queue"></ol>\r
          <footer><button id="add" hidden>Add files</button><button id="trim">Clear upcoming</button></footer>\r
        </div>\r
      </details>\r
      <details name="dock" id="lyrics">\r
        <summary>Lyrics <span class="ridges"></span><span id="timing">No lyrics</span></summary>\r
        <div class="effects">\r
          <label class="lyricChoice">Display lyrics\r
            <select id="placement">\r
              <option value="off">Off</option>\r
              <option value="bar" selected>Bar above seek slider</option>\r
              <option value="tab">Lyrics tab only</option>\r
              <option value="window">Floating window</option>\r
              <option value="stage" disabled>On page visualizations</option>\r
            </select>\r
          </label>\r
          <textarea id="lyricText" aria-label="Full song lyrics" rows="10" readonly placeholder="No lyrics available for this song."></textarea>\r
          <button id="generateLyrics" type="button" hidden disabled>Generate lyrics</button>\r
          <p id="generateStatus" role="status" hidden></p>\r
          <footer>\r
            <button id="configureLyrics" type="button" aria-haspopup="dialog">Configure / repair lyrics</button>\r
            <button id="addText">Open lyrics</button>\r
            <input type="file" id="textFile" accept=".lrc,.vtt,.srt,.txt" hidden>\r
          </footer>\r
        </div>\r
      </details>\r
      <details name="dock" id="library">\r
        <summary>Saved tracks <span class="ridges"></span><span id="savedCount">0</span></summary>\r
        <div class="effects">\r
          <footer><button id="save" disabled>Save offline</button><span id="message" role="status">Open a track to save it here.</span></footer>\r
          <ul id="tracks"></ul>\r
        </div>\r
      </details>\r
      <details name="dock" id="appearance">\r
        <summary>Appearance <span class="ridges"></span><span id="skinName">Grand Standard</span></summary>\r
        <div class="effects">\r
          <div class="choices">\r
            <label>Skin<select id="skin"><option value="classic">Grand Standard</option><option value="ocean">Aurora</option><option value="ember">Ember</option><option value="violet">Violet Room</option><option value="day">Daylight</option></select></label>\r
            <label>Font size\r
              <select id="textSize">\r
                <option value="90">90%</option>\r
                <option value="95" selected>95%</option>\r
                <option value="100">100%</option>\r
                <option value="105">105%</option>\r
                <option value="110">110%</option>\r
                <option value="115">115%</option>\r
                <option value="120">120%</option>\r
                <option value="125">125%</option>\r
                <option value="130">130%</option>\r
                <option value="135">135%</option>\r
              </select>\r
            </label>\r
          </div>\r
          <footer><button id="chooseArt">Choose cover</button><button id="clearArt">Reset cover</button></footer>\r
        </div>\r
      </details>\r
    </section>\r
  </main>\r
  <aside id="effectsWindow" aria-label="Visualization window" hidden>\r
    <header tabindex="0" title="Drag to detach \xB7 Double-click to dock" aria-label="Move effects with arrow keys. Home docks the window.">\r
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h3l3-8 4 16 4-12 3 4h3"/></svg>\r
      <strong>Visualizations</strong><span class="ridges"></span>\r
      <button id="dockEffects" title="Dock to player" aria-label="Dock effects to player">\r
        <svg viewBox="0 0 24 24"><path d="M4 5h16v14H4zM11 5v14m4-10-3 3 3 3"/></svg>\r
      </button>\r
      <button id="expandEffects" aria-label="Maximize player" title="Maximize player"><svg viewBox="0 0 24 24"><path d="M5 10V5h5m4 0h5v5m0 4v5h-5m-4 0H5v-5"/></svg></button>\r
      <button id="closeEffects" title="Turn off effects" aria-label="Turn off effects">\xD7</button>\r
    </header>\r
    <div id="stage" aria-hidden="true" hidden>\r
      <div id="sky" hidden aria-hidden="true"></div>\r
      <div id="sparks" hidden aria-hidden="true"></div>\r
    </div>\r
    <canvas id="largeSpectrum" width="700" height="60" hidden></canvas>\r
    <div id="showLine" class="synced" hidden></div>\r
    <p id="fullscreenNotice" role="status" hidden></p>\r
    <div id="visualizationHud">\r
      <output id="layerStatus" aria-live="polite">Backgrounds off</output>\r
      <div class="layer-picker" role="group" aria-label="Select visualizer background layer"></div>\r
      <p>1\u20135 select \xB7 Shift + 1\u20136 presets<br>[ / ] shader \xB7 ? help</p>\r
      <output id="layerFeedback" aria-live="polite"></output>\r
      <span id="fpsStatus"></span>\r
    </div>\r
    <button id="resizeEffects" aria-label="Resize effects with arrow keys" title="Drag or use arrow keys to resize">\r
      <svg viewBox="0 0 24 24"><path d="M5 19 19 5M12 19l7-7M19 19h.1"/></svg>\r
    </button>\r
  </aside>\r
  <dialog id="displayPicker" aria-labelledby="displayPickerHeading">\r
    <form method="dialog"><button aria-label="Close display picker">Close</button></form>\r
    <h2 id="displayPickerHeading">Full-screen display</h2>\r
    <p>Choose the display for this player.</p>\r
    <div id="displayChoices"></div>\r
  </dialog>\r
  <dialog id="lyricSettings" aria-labelledby="lyricSettingsHeading">\r
    <form method="dialog"><button aria-label="Close lyric settings">Close</button></form>\r
    <h2 id="lyricSettingsHeading">Configure / repair lyrics</h2>\r
    <label class="lyricChoice">Display lyrics<select id="placementSettings" aria-label="Display lyrics in lyric settings"></select></label>\r
    <div class="timing-repair choices">\r
      <label><input type="checkbox" id="repairTiming" checked> Repair timing from audio</label>\r
      <label>Check gaps over <input id="repairGap" type="number" min="3" max="60" step="1" value="10" aria-label="Check lyric gaps over seconds"> seconds</label>\r
    </div>\r
    <p id="repairStatus" role="status"></p>\r
    <div class="vocalScan">\r
      <button id="scanVocals" disabled>Scan vocals</button>\r
      <label>Lyric timing<select id="autoScan">\r
        <option value="during">While playing</option><option value="before">Before playback</option><option value="manual">Manual only</option>\r
      </select></label>\r
    </div>\r
    <div class="lyric-offset" role="group" aria-label="Adjust lyrics for this song">\r
      <button type="button" id="earlier">Earlier</button><output id="lyricOffset" aria-live="polite">0 ms</output>\r
      <button type="button" id="later">Later</button><button type="button" id="resetOffset">Reset</button>\r
    </div>\r
    <div id="scanStatus" role="status">English \xB7 Local processing \xB7 First use downloads Whisper</div>\r
    <div id="words" tabindex="0" aria-label="Current timed lyric preview"></div>\r
    <label>Highlight <input type="color" id="highlight" value="#ffd65a"></label>\r
  </dialog>\r
  <dialog id="keyboardShortcuts" aria-labelledby="shortcutHeading">\r
    <form method="dialog"><button id="closeShortcuts" type="button" aria-label="Close keyboard shortcuts">Close</button></form>\r
    <h2 id="shortcutHeading">Keyboard shortcuts</h2>\r
    <table><tbody>\r
      <tr><th><kbd>Space</kbd></th><td>Play or pause</td></tr>\r
      <tr><th><kbd>\u2190</kbd> / <kbd>\u2192</kbd></th><td>Seek backward or forward 5 seconds</td></tr>\r
      <tr><th><kbd>\u2191</kbd> / <kbd>\u2193</kbd></th><td>Volume up or down</td></tr>\r
      <tr><th><kbd>M</kbd></th><td>Mute or unmute</td></tr>\r
      <tr><th><kbd>Enter</kbd> / <kbd>F</kbd></th><td>Maximize / restore player</td></tr>\r
      <tr><th><kbd>Page Up</kbd> / <kbd>P</kbd> / <kbd>Shift + \u2190</kbd></th><td>Previous song</td></tr>\r
      <tr><th><kbd>Page Down</kbd> / <kbd>N</kbd> / <kbd>Shift + \u2192</kbd></th><td>Next song</td></tr>\r
      <tr><th><kbd>V</kbd></th><td>Visualizations on or off</td></tr>\r
      <tr><th><kbd>L</kbd></th><td>Lyrics on or off</td></tr>\r
      <tr><th><kbd>R</kbd></th><td>Repeat track on or off</td></tr>\r
      <tr><th><kbd>1</kbd>\u2013<kbd>5</kbd></th><td>Select an existing background layer</td></tr>\r
      <tr><th><kbd>Shift + 1</kbd></th><td>MilkDrop only</td></tr>\r
      <tr><th><kbd>Shift + 2</kbd></th><td>MilkDrop and one random background \xB7 10 seconds each</td></tr>\r
      <tr><th><kbd>Shift + 3</kbd></th><td>MilkDrop for 12 seconds, then two random backgrounds for 8 seconds</td></tr>\r
      <tr><th><kbd>Shift + 4</kbd></th><td>Two random Grand Backgrounds</td></tr>\r
      <tr><th><kbd>Shift + 5</kbd></th><td>Four random Grand Backgrounds</td></tr>\r
      <tr><th><kbd>Shift + 6</kbd></th><td>Insane \xB7 fireworks only, opening finale and continuous cinematic volleys</td></tr>\r
      <tr><th><kbd>[</kbd> / <kbd>]</kbd></th><td>Previous or next shader on the selected layer</td></tr>\r
      <tr><th><kbd>/</kbd></th><td>Next combined visualization look</td></tr>\r
      <tr><th><kbd>\\</kbd></th><td>Random background mix; keeps fireworks unchanged</td></tr>\r
      <tr><th><kbd>{</kbd></th><td>Randomize all active layers: effects, colours, morphs and switching</td></tr>\r
      <tr><th><kbd>}</kbd></th><td>Cycle one to five background layers</td></tr>\r
      <tr><th><kbd>?</kbd> / <kbd>H</kbd></th><td>Show or hide these shortcuts</td></tr>\r
      <tr><th><kbd>Escape</kbd></th><td>Close a dialog or restore the player</td></tr>\r
    </tbody></table>\r
    <p>Inputs, menus, sliders and focused buttons keep their normal keyboard controls.</p>\r
  </dialog>\r
  </div>\r
  <aside id="floatingLyrics" aria-label="Floating lyrics" hidden>\r
    <header tabindex="0" title="Drag to move lyrics" aria-label="Move lyrics with arrow keys">\r
      <strong>Lyrics</strong><span class="ridges"></span>\r
      <button id="ghost" aria-label="Fade lyrics frame" aria-pressed="false" title="Fade lyrics frame">\u25D0</button>\r
      <button id="closeLyrics" aria-label="Return to lyric bar" title="Return to lyric bar">\xD7</button>\r
    </header>\r
    <div class="synced" id="floatingLine"></div>\r
  </aside>\r
  <section class="visualization-explainer" id="visualization-guide" aria-labelledby="visualization-guide-title">\r
    <h2 id="visualization-guide-title">Make the music visible.</h2>\r
    <p>Open Configure \u2192 Visualizations for the Backgrounds, MilkDrop and Fireworks tabs, or use the waveform icon to turn your current mix on and off.</p>\r
    <div class="explanation-columns"><div><h3>Backgrounds that move with your music</h3><p>Combine up to five Grand Backgrounds layers. Give each its own shader, colours, blend, morph and switching rhythm. The default mix has two independently randomized layers. Shift+4 starts two random layers and Shift+5 starts four.</p><p>Choose Page background to keep the site visible, or Foreground for an immersive view. Firework lyric particles remain above page content in either mode.</p></div><div><h3>Lyrics with a little magic</h3><p>Regular fireworks start off. The default visualization adds timed firework words that hold in sentence order and then dissolve. The Fireworks tab adds shows or a finite Grand Finale when you want them.</p><p>Lyrics opens the song text. Display options and timing repair stay available through Configure / repair lyrics.</p></div></div>\r
    <h3>Playlist controls</h3>\r
    <p>Open Playlist to find Shuffle beside Repeat. Previous retraces the shuffled order. Use a track\u2019s menu to choose Play next.</p>\r
    <h3>MilkDrop</h3>\r
    <p>Press <kbd>Shift + 1</kbd> for MilkDrop alone, or <button type="button" id="openMilkSettings">Open MilkDrop settings</button> to choose a preset. Press Play to see it react to your song. The first selection loads Butterchurn and its presets from jsDelivr.</p>\r
    <details><summary>Mixing, preset timing and performance</summary><div>\r
    <p><strong>Mix</strong> \xB7 Shift+2 alternates MilkDrop and one random background every 10 seconds. Shift+3 gives MilkDrop 12 seconds and two Grand Backgrounds 8 seconds. Each swap takes one second. Lyrics stay above both scenes.</p>\r
    <p><strong>Presets</strong> \xB7 Pick one, roll a random preset or advance in sequence. Switch manually, every 1\u2013600 seconds or every 1\u2013128 beats. Morph duration controls transitions between presets from 0 to 30 seconds.</p>\r
    <p><strong>Audio and resolution</strong> \xB7 In Backgrounds, Auto shares MilkDrop\u2019s audio levels during mixes. Player keeps the original response. MilkDrop uses shared levels when available. Set a maximum render resolution in either tab. The player lowers it during slow frames and raises it as performance recovers.</p>\r
    <p><strong>Fireworks</strong> \xB7 Shift+6 turns MilkDrop and Grand Backgrounds off and starts continuous Cinematic fireworks. Use Shift+1\u20135 to bring a background back.</p>\r
    </div></details>\r
    <p>Right-click the visualization and choose a background layer \u2192 Random effect + colours + morph to change just that layer. Randomize layers changes the whole mix.</p>\r
    <details><summary>Layer colours, morphs and audio response</summary><div><p>Select a layer with 1\u20135, then choose its shader, colours, speed and density. Each layer can hold its look or switch on a timer or beats. Random colours and morphs vary independently. Bass, mid and treble weights control how strongly the music drives the result. Right-click the background for the nested settings menu.</p></div></details>\r
    <details><summary>Render resolution and slower devices</summary><div><p>The render resolution dropdown fits the screen's aspect ratio within your selected size, from 320 \xD7 240 upward. The page and player retain their full size. Lower resolutions soften the image and reduce GPU work. The performance guard can reduce layer count and firework intensity when the frame rate stays low.</p></div></details>\r
    <p><a href="detailed-config-guide.html#visualizations">Read the full visualization and configuration guide</a> \xB7 <a href="workbench.html">Test player settings in the workbench</a></p>\r
  </section>\r
  <section class="home-main" id="configuration" aria-label="Player configuration">\r
    <p class="source-links"><a href="https://github.com/travisjmac/grand-music-player-js">View source on GitHub</a> \xB7 <a href="#current-config-title">Your current configuration</a></p>\r
    <h2>Use it on your website</h2>\r
    <p>Paste this before the closing <code>&lt;/body&gt;</code> tag for the complete styled player, playlist, lyrics and visualization settings. CSS and supporting scripts load automatically.</p>\r
    <div class="code"><button class="copy" data-copy="quick-start-code">Copy</button><pre><code id="quick-start-code">&lt;div id="music"&gt;&lt;/div&gt;\r
&lt;script src="https://cdn.jsdelivr.net/gh/travisjmac/grand-music-player-js@main/dist/GrandMusicPlayer.js"&gt;&lt;/script&gt;\r
&lt;script&gt;\r
  const player = GrandMusicPlayer({\r
    target: document.querySelector("#music")\r
  });\r
&lt;/script&gt;</code></pre></div>\r
    <h2 id="current-config-title">Your current configuration</h2>\r
    <p>Copy the complete player with your current layout, theme, audio and visualization settings. Hosted playlist URLs are included; local uploaded files must be selected again.</p>\r
    <div class="code"><button class="copy" data-copy="current-config-code">Copy</button><pre><code id="current-config-code"></code></pre></div>\r
    <p id="config-status" role="status"></p>\r
  </section>\r
  `;
  function runPlayer(env) {
    const { document: document2, window: window2, location, fetch, assetURL, ResizeObserver, MutationObserver, requestAnimationFrame, cancelAnimationFrame, setTimeout: setTimeout2, clearTimeout: clearTimeout2, setInterval, clearInterval } = env;
    function loadCoverFlow() {
      (() => {
        const root = document2.querySelector("#flow");
        const tracks2 = songs;
        const shelf = root.querySelector(".shelf");
        const back = root.querySelector(".backward"), forward = root.querySelector(".forward");
        const toggle = root.querySelector(".toggle");
        const meter = document2.createElement("span");
        meter.className = "meter";
        meter.innerHTML = "<i></i>";
        const phone = matchMedia("(max-width:720px)");
        const perPage = () => phone.matches ? 3 : 5;
        const behavior = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
        let selected = Math.min(2, tracks2.length - 1), playing = false;
        const cards = tracks2.map(([title2, file2, ext], i) => {
          const btn = document2.createElement("button");
          btn.dataset.songIndex = i;
          btn.innerHTML = '<span class="sleeve"><img alt="" draggable="false"><span class="overlay">' + icon("play") + '</span><span class="playing" aria-hidden="true"><i></i><i></i><i></i></span></span><span class="caption"></span>';
          const img = btn.querySelector("img");
          img.onerror = () => {
            img.hidden = true;
            btn.querySelector(".sleeve").classList.add("fallback");
          };
          if (ext) img.src = window2.inlineTracks[i].cover;
          else img.onerror();
          btn.querySelector(".caption").textContent = title2;
          btn.setAttribute("aria-label", "Play " + title2);
          btn.onclick = () => choose(i);
          shelf.append(btn);
          return btn;
        });
        const wings = [];
        for (let n = 1; n <= 2; n++) {
          for (const slot of [-n, tracks2.length + n - 1]) {
            const index = (slot + tracks2.length) % tracks2.length;
            const copy = cards[index].cloneNode(true);
            copy.tabIndex = -1;
            copy.setAttribute("aria-hidden", "true");
            copy.classList.add("wing", "wing-" + n);
            copy.onclick = () => choose(index);
            if (slot < 0) shelf.prepend(copy);
            else shelf.append(copy);
            wings.push({ card: copy, slot });
          }
        }
        const tip = document2.createElement("div");
        tip.className = "cover-tooltip";
        tip.hidden = true;
        tip.setAttribute("aria-hidden", "true");
        document2.body.append(tip);
        let pointed, focused, owner;
        function hideTitle() {
          owner = null;
          tip.hidden = true;
        }
        function placeTitle() {
          if (!owner) return;
          const rect = owner.getBoundingClientRect();
          if (!rect.width || !rect.height) {
            hideTitle();
            return;
          }
          const center = rect.left + rect.width / 2;
          const left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, center - tip.offsetWidth / 2));
          tip.style.left = left + "px";
          tip.style.top = Math.max(4, rect.top - tip.offsetHeight - 12) + "px";
          tip.style.setProperty("--pointer", Math.min(tip.offsetWidth - 12, Math.max(12, center - left)) + "px");
        }
        function showTitle(card) {
          if (!card || card.classList.contains("offstage") || shelf.matches(".dragging,.moving")) return hideTitle();
          if (owner === card) return;
          owner = card;
          tip.textContent = card.querySelector(".caption").textContent;
          tip.hidden = false;
          placeTitle();
        }
        for (const card of shelf.children) {
          card.addEventListener("pointerenter", (e) => {
            if (e.pointerType === "touch") return;
            pointed = card;
            showTitle(card);
          });
          card.addEventListener("pointerleave", () => {
            if (pointed === card) pointed = null;
            if (owner === card) showTitle(focused);
          });
          card.addEventListener("focus", () => {
            if (card.matches(":focus-visible")) {
              focused = card;
              showTitle(card);
            }
          });
          card.addEventListener("blur", () => {
            focused = null;
            if (owner === card) showTitle(pointed);
          });
        }
        shelf.addEventListener("pointermove", (e) => {
          if (!e.buttons && pointed && owner !== pointed) showTitle(pointed);
        });
        shelf.addEventListener("pointerdown", hideTitle);
        shelf.addEventListener("scroll", hideTitle, { passive: true });
        shelf.addEventListener("scrollend", () => {
          if (focused) showTitle(focused);
        });
        document2.addEventListener("keydown", (e) => {
          if (e.key === "Escape") hideTitle();
        });
        window2.addEventListener("resize", hideTitle);
        window2.addEventListener("blur", hideTitle);
        root.addEventListener("transitionstart", (e) => {
          if (e.target !== root.querySelector(".rack") || e.propertyName !== "scale") return;
          function followRack() {
            if (!owner) return;
            placeTitle();
            if (e.target.getAnimations().length) requestAnimationFrame(followRack);
          }
          followRack();
        });
        function stride() {
          return shelf.clientWidth / perPage();
        }
        const styleButton = document2.getElementById("coverStyle");
        function fitDock() {
          if (!shelf.clientWidth) return;
          const slot = Math.min(112, (innerWidth - 96) / perPage());
          root.style.setProperty("--compact", (slot / stride()).toFixed(5));
          root.style.setProperty("--capsule", slot * perPage() + 72 + "px");
          root.style.setProperty("--cover-size", Math.min(108, slot - 6) + "px");
        }
        styleButton.onclick = () => {
          const flat = root.classList.toggle("mini-shelf");
          styleButton.setAttribute("aria-pressed", String(flat));
          styleButton.textContent = flat ? "Mini Shelf" : "3D Cover Flow";
          styleButton.title = flat ? "Switch to 3D Cover Flow" : "Switch to Mini Shelf";
          fitDock();
          paint2();
        };
        function paint2() {
          if (!shelf.clientWidth) return;
          const position = shelf.scrollLeft / stride();
          const middle = Math.abs(position - Math.round(position)) * stride() < 1 ? Math.round(position) : position;
          [...cards.map((card, slot) => ({ card, slot })), ...wings].forEach(({ card, slot: i }) => {
            const distance = Math.max(-3, Math.min(3, i - middle));
            card.style.setProperty("--d", distance);
            card.style.setProperty("--lift", Math.max(0, 1 - Math.abs(distance)) * 24 + "px");
            card.toggleAttribute("data-edge", Math.abs(distance) > 1.5);
            card.style.setProperty("--edge-shift", -Math.sign(distance) * 13);
            const abs = Math.abs(distance), near = Math.min(1, abs);
            card.style.setProperty("--rest-opacity", Math.max(0, Math.min(1 - 0.1 * abs, Math.floor(perPage() / 2) + 1 - abs)));
            card.style.setProperty("--rest-size", 1 - 0.12 * near - 0.075 * Math.max(0, abs - 1));
            card.classList.toggle("rest-hidden", abs >= Math.floor(perPage() / 2) + 1);
            card.style.setProperty("--rest-angle", -Math.sign(distance) * Math.min(39, abs * 27) + "deg");
            card.style.setProperty("--angle", -Math.sign(distance) * Math.min(45, abs * 38) + "deg");
            card.style.setProperty("--push", Math.sign(distance) * (near * 13 - Math.max(0, abs - 1) * 11) + "%");
            card.classList.toggle("offstage", Math.abs(distance) >= Math.floor(perPage() / 2) + 1);
            card.style.opacity = String(Math.max(0, Math.min(1, Math.floor(perPage() / 2) + 1 - Math.abs(distance))));
            card.style.zIndex = String(50 - Math.round(Math.abs(distance) * 10));
            card.classList.toggle("current-cover", i === selected);
            card.style.setProperty("--factor", 1 - near * 0.16 - Math.max(0, abs - 1) * 0.1);
          });
          back.hidden = forward.hidden = tracks2.length <= perPage();
          back.disabled = shelf.scrollLeft < 1;
          forward.disabled = shelf.scrollWidth - shelf.clientWidth - shelf.scrollLeft < 2;
          const count = selected + 1 + " / " + tracks2.length;
          const counter = root.querySelector(".count");
          if (counter.textContent !== count) counter.textContent = count;
        }
        function go(i) {
          wheelTarget = Math.max(0, Math.min(i, tracks2.length - 1));
          shelf.classList.add("moving");
          shelf.scrollTo({ left: Math.max(0, Math.min(i, tracks2.length - 1)) * stride(), behavior: behavior() });
        }
        function reveal(i) {
          if (shelf.clientWidth) go(i);
        }
        const seek2 = root.querySelector(".flow-seek"), volume = root.querySelector(".flow-volume");
        const mute = root.querySelector(".flow-mute");
        let pendingTime = 0;
        function duration() {
          return active === controller && Number.isFinite(audio.duration) ? audio.duration : tracks2[selected][3];
        }
        function updateVolume() {
          const silent = audio.muted || audio.volume === 0;
          volume.value = silent ? 0 : audio.volume;
          volume.style.setProperty("--fill", 100 * volume.value + "%");
          mute.ariaLabel = mute.title = silent ? "Unmute" : "Mute";
          mute.innerHTML = silent ? '<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3ZM16 9l6 6m0-6-6 6"/></svg>' : icon("volume");
          volume.setAttribute("aria-valuetext", Math.round(volume.value * 100) + "%");
        }
        volume.oninput = () => {
          audio.volume = Number(volume.value);
          audio.muted = false;
          updateVolume();
        };
        mute.onclick = () => {
          if (!audio.volume) {
            audio.volume = 0.8;
            audio.muted = false;
          } else audio.muted = !audio.muted;
          updateVolume();
        };
        audio.addEventListener("volumechange", updateVolume);
        seek2.oninput = () => {
          const t = Number(seek2.value);
          if (active === controller) audio.currentTime = t;
          else pendingTime = t;
          tick(t);
        };
        audio.addEventListener("loadedmetadata", () => {
          if (active === controller) tick(audio.currentTime);
        });
        root.querySelector(".now").onclick = () => reveal(selected);
        updateVolume();
        function state2(on) {
          playing = on;
          cards.forEach((btn, i) => {
            const isOn = playing && i === selected;
            btn.classList.toggle("on", isOn);
            btn.setAttribute("aria-label", (isOn ? "Pause " : "Play ") + tracks2[i][0]);
            btn.querySelector(".overlay").innerHTML = icon(isOn ? "pause" : "play");
          });
          cards[selected].querySelector(".sleeve").append(meter);
          const title2 = root.querySelector(".now");
          title2.textContent = tracks2[selected][0];
          const storyTitle = document2.querySelector(".story-copy h1"), storyCopy = document2.querySelector(".story-copy p"), storyArt = document2.querySelector(".story-art img");
          if (storyTitle) storyTitle.textContent = title2.textContent;
          if (storyCopy) storyCopy.textContent = document2.querySelector(".floating .meta span")?.textContent || "";
          if (storyArt) storyArt.src = window2.inlineTracks[selected].cover;
          const label = root.querySelector(".dock-handle span");
          label.textContent = tracks2[selected][0];
          label.title = tracks2[selected][0];
          title2.title = tracks2[selected][0];
          paint2();
          root.querySelector(".length").textContent = fmt(tracks2[selected][3]);
          toggle.innerHTML = icon(on ? "pause" : "play");
          toggle.ariaLabel = on ? "Pause" : "Play";
        }
        function tick(t) {
          const total = duration();
          const progress = Math.min(100, 100 * t / total) + "%";
          seek2.max = total;
          seek2.value = t;
          seek2.setAttribute("aria-valuetext", fmt(t) + " of " + fmt(total));
          seek2.style.setProperty("--fill", progress);
          root.querySelector(".at").textContent = fmt(t);
          root.querySelector(".length").textContent = fmt(total);
          root.style.setProperty("--progress", progress);
        }
        const controller = { state: state2, tick, next: () => choose((selected + 1) % tracks2.length), adopt(i, t) {
          selected = i;
          state2(!audio.paused);
          tick(t);
          paint2();
          reveal(i);
        } };
        layouts.set("flow", controller);
        controller.select = choose;
        controller.addTrack = (i) => {
          const track = window2.inlineTracks[i], card = document2.createElement("button");
          card.dataset.songIndex = i;
          card.innerHTML = '<span class="sleeve"><img alt="" draggable="false"><span class="overlay">' + icon("play") + '</span><span class="playing" aria-hidden="true"><i></i><i></i><i></i></span></span><span class="caption"></span>';
          card.querySelector("img").src = track.cover;
          card.querySelector(".caption").textContent = track.title;
          card.setAttribute("aria-label", "Play " + track.title);
          card.onclick = () => choose(i);
          shelf.append(card);
          cards.push(card);
          paint2();
        };
        controller.refreshCatalog = () => {
          while (cards.length > tracks2.length) cards.pop().remove();
          while (cards.length < tracks2.length) controller.addTrack(cards.length);
          cards.forEach((card, index) => {
            card.dataset.songIndex = index;
            card.querySelector("img").src = window2.inlineTracks[index].cover;
            card.querySelector(".caption").textContent = tracks2[index][0];
            card.onclick = () => choose(index);
          });
          selected = Math.min(selected, tracks2.length - 1);
          state2(!audio.paused);
          paint2();
        };
        async function choose(i) {
          if (window2.grandCoverflowHost) {
            window2.grandCoverflowHost.choose(i);
            reveal(i);
            return;
          }
          if (active === controller && i === selected && !audio.paused) {
            reveal(i);
            audio.pause();
            return;
          }
          if (i !== selected) pendingTime = 0;
          if (active !== controller || selected !== i) {
            active?.state(false);
            active = controller;
            selected = i;
            audio.src = window2.inlineTracks[i].url;
            if (pendingTime) audio.currentTime = pendingTime;
            state2(false);
            tick(pendingTime);
            pendingTime = 0;
          }
          reveal(i);
          try {
            await audio.play();
          } catch (e) {
            if (e.name !== "AbortError") root.querySelector(".now").textContent = "Audio unavailable";
          }
        }
        toggle.onclick = () => choose(selected);
        back.onclick = () => go(Math.round(shelf.scrollLeft / stride()) - perPage());
        forward.onclick = () => go(Math.round(shelf.scrollLeft / stride()) + perPage());
        shelf.onkeydown = (e) => {
          if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
          e.preventDefault();
          const i = cards.indexOf(e.target);
          const target = Math.max(0, Math.min(cards.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)));
          cards[target].focus({ preventScroll: true });
          reveal(target);
        };
        let wheelTarget, wheelTime = 0, wheelPixels = 0;
        shelf.addEventListener("wheel", (event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || drag?.moved || !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !event.cancelable) return;
          const direction = Math.sign(event.deltaY);
          const now = performance.now();
          if (wheelTarget === void 0 || now - wheelTime > 260) {
            wheelTarget = Math.round(shelf.scrollLeft / stride());
            wheelPixels = 0;
          }
          wheelTime = now;
          const last = Math.max(0, tracks2.length - 1);
          if (direction < 0 && wheelTarget <= 0 || direction > 0 && wheelTarget >= last) {
            if (direction < 0 ? !back.disabled : !forward.disabled) event.preventDefault();
            return;
          }
          event.preventDefault();
          if (Math.sign(wheelPixels) !== direction) wheelPixels = 0;
          wheelPixels += event.deltaMode === 0 ? event.deltaY : direction * 80;
          if (Math.abs(wheelPixels) < 55) return;
          wheelPixels = 0;
          wheelTarget += direction;
          go(wheelTarget);
        }, { passive: false });
        shelf.addEventListener("scroll", paint2, { passive: true });
        let previousWidth = 0;
        new ResizeObserver(() => {
          if (!shelf.clientWidth || previousWidth === shelf.clientWidth) return;
          previousWidth = shelf.clientWidth;
          fitDock();
          wheelTarget = void 0;
          shelf.scrollLeft = selected * stride();
          paint2();
        }).observe(shelf);
        let drag;
        shelf.onpointerdown = (e) => {
          if (e.pointerType === "mouse" && e.button === 0) drag = { x: e.clientX, left: shelf.scrollLeft };
        };
        shelf.onpointermove = (e) => {
          shelf.classList.remove("moving");
          if (!drag || !(e.buttons & 1)) return;
          if (!drag.moved && Math.abs(e.clientX - drag.x) < 5) return;
          if (!drag.moved) {
            shelf.setPointerCapture(e.pointerId);
            shelf.classList.add("dragging");
            drag.moved = true;
          }
          shelf.scrollLeft = drag.left + drag.x - e.clientX;
        };
        function release() {
          if (drag?.moved) {
            shelf.classList.remove("dragging");
            go(Math.round(shelf.scrollLeft / stride()));
          }
          drag = null;
        }
        shelf.onpointerup = shelf.onpointercancel = shelf.onlostpointercapture = release;
        fitDock();
        state2(false);
        tick(0);
        if (shelf.clientWidth) shelf.scrollLeft = selected * stride();
        paint2();
      })();
    }
    function loadCoverDock() {
      (() => {
        const dock = document2.getElementById("flow");
        const handle = dock.querySelector(".dock-handle");
        const footer = dock.querySelector(".flow-footer");
        const region = document2.getElementById("coverflow");
        let idle, held = false, keyboard = false;
        function expand(open) {
          clearTimeout2(idle);
          dock.classList.toggle("expanded", open);
          handle.setAttribute("aria-expanded", String(open));
          handle.setAttribute("aria-label", open ? "Hide playback controls" : "Show playback controls");
          footer.inert = !open;
          footer.setAttribute("aria-hidden", String(!open));
          if (open) defer();
        }
        dock.addEventListener("resumeBlocked", () => {
          expand(true);
          footer.querySelector(".toggle").focus({ preventScroll: true });
          keyboard = footer.contains(document2.activeElement);
        });
        function defer() {
          clearTimeout2(idle);
          if (held || keyboard || !dock.classList.contains("expanded")) return;
          idle = setTimeout2(() => expand(false), 3500);
        }
        handle.addEventListener("pointerenter", (event) => {
          if (event.pointerType === "mouse" && !dock.classList.contains("expanded")) expand(true);
        });
        handle.onclick = (e) => {
          if (e.pointerType === "mouse" && dock.classList.contains("expanded")) {
            defer();
            return;
          }
          if (!dock.classList.contains("expanded")) expand(true);
          else expand(false);
        };
        dock.addEventListener("pointerdown", () => {
          keyboard = false;
          held = true;
          clearTimeout2(idle);
        });
        function end() {
          if (held) {
            held = false;
            defer();
          }
        }
        window2.addEventListener("pointerup", end);
        window2.addEventListener("pointercancel", end);
        dock.addEventListener("pointermove", defer);
        dock.addEventListener("input", defer);
        dock.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            handle.focus({ preventScroll: true });
            expand(false);
            return;
          }
          if (e.key === "Tab" || footer.contains(e.target)) {
            keyboard = true;
            clearTimeout2(idle);
          }
        });
        dock.addEventListener("focusin", (e) => {
          keyboard = footer.contains(e.target) && e.target.matches(":focus-visible");
          defer();
        });
        dock.addEventListener("focusout", () => {
          keyboard = false;
          defer();
        });
        document2.addEventListener("pointerdown", (e) => {
          if (!dock.contains(e.target)) expand(false);
        });
        new MutationObserver(() => {
          if (region.hidden) expand(false);
        }).observe(region, { attributes: true, attributeFilter: ["hidden"] });
        expand(false);
      })();
    }
    window2.GrandMusicPlayer = function({ audio: audio2 = new Audio(), target, askToPlayOnLoad = false, startMusicMessage } = {}) {
      audio2.controls = true;
      let url = null;
      let analyser2, source, bins2, frame2;
      const listeners = /* @__PURE__ */ new Set();
      let hits = 0, average = 0, lastHit = 0;
      const reset = () => {
        hits = average = 0;
        lastHit = performance.now();
      };
      function getAnalyser() {
        if (lifecycle.signal.aborted) return null;
        if (!analyser2) {
          const Context = window2.AudioContext || window2.webkitAudioContext;
          if (!Context) return null;
          const context2 = new Context();
          const meter = context2.createAnalyser();
          meter.fftSize = 2048;
          meter.smoothingTimeConstant = 0.55;
          try {
            source = context2.createMediaElementSource(audio2);
          } catch (error) {
            context2.close();
            throw error;
          }
          source.connect(context2.destination);
          source.connect(meter);
          analyser2 = meter;
          bins2 = new Uint8Array(meter.frequencyBinCount);
        }
        const context = analyser2.context;
        if (context.state === "suspended") context.resume().catch(() => {
        });
        return analyser2;
      }
      function sample2(now) {
        if (audio2.paused || !listeners.size) return;
        frame2 = requestAnimationFrame(sample2);
        analyser2.getByteFrequencyData(bins2);
        const end = Math.max(1, Math.floor(160 * analyser2.fftSize / analyser2.context.sampleRate));
        let bass = 0;
        for (let i = 1; i <= end; i++) bass += bins2[i];
        bass /= end * 255;
        const hit = bass > Math.max(0.15, average * 1.24) && now - lastHit > 260;
        average += 0.12 * (bass - average);
        if (!hit || audio2.seeking || audio2.readyState < 3) return;
        lastHit = now;
        const beat = { count: ++hits, strength: bass, time: audio2.currentTime };
        for (const callback of listeners) {
          try {
            callback(beat);
          } catch (error) {
            console.error("Beat listener failed", error);
          }
        }
      }
      function startListening() {
        cancelAnimationFrame(frame2);
        if (listeners.size && getAnalyser()) frame2 = requestAnimationFrame(sample2);
      }
      function onBeat(callback) {
        if (lifecycle.signal.aborted) throw new Error("Player destroyed.");
        if (typeof callback !== "function") throw new TypeError("Expected a beat callback.");
        listeners.add(callback);
        if (listeners.size === 1 && !audio2.paused) startListening();
        return () => {
          listeners.delete(callback);
          if (!listeners.size) cancelAnimationFrame(frame2);
        };
      }
      const lifecycle = new AbortController();
      const events = { signal: lifecycle.signal };
      const startPrompt = window2.GrandMusicPlayer.promptOnLoad(audio2, { enabled: askToPlayOnLoad === true, message: startMusicMessage });
      audio2.addEventListener("play", () => {
        if (analyser2 || listeners.size) getAnalyser();
      }, events);
      audio2.addEventListener("playing", startListening, events);
      audio2.addEventListener("pause", () => cancelAnimationFrame(frame2), events);
      audio2.addEventListener("seeking", reset, events);
      audio2.addEventListener("loadstart", reset, events);
      function clear() {
        if (!url) return;
        audio2.pause();
        audio2.removeAttribute("src");
        audio2.load();
        URL.revokeObjectURL(url);
        url = null;
      }
      async function play(file2, { autoplay = true } = {}) {
        if (lifecycle.signal.aborted) throw new Error("Player destroyed.");
        const next = URL.createObjectURL(file2);
        clear();
        url = next;
        audio2.src = next;
        audio2.dispatchEvent(new CustomEvent("trackchange", { detail: { file: file2 } }));
        if (url !== next) return false;
        if (!autoplay || startPrompt.pending) {
          audio2.load();
          return true;
        }
        try {
          await audio2.play();
        } catch (error) {
          if (url !== next) return false;
          if (error.name !== "NotAllowedError") clear();
          throw error;
        }
        return url === next;
      }
      if (target) {
        const picker = document2.createElement("input");
        picker.type = "file";
        picker.accept = "audio/mpeg,.mp3,audio/*";
        picker.hidden = true;
        const open = document2.createElement("button");
        open.type = "button";
        open.textContent = "Open MP3";
        open.addEventListener("click", () => picker.click(), events);
        const status = document2.createElement("output");
        status.textContent = "Choose a song from your device.";
        target.append(open, picker, status, audio2);
        picker.addEventListener("change", async () => {
          const [file2] = picker.files;
          picker.value = "";
          if (!file2) return;
          status.textContent = file2.name;
          try {
            await play(file2);
          } catch (error) {
            status.textContent = error.name === "NotAllowedError" ? "Press Play to start the song." : "This file could not be played. Choose another song.";
          }
        }, events);
      }
      function destroy() {
        if (lifecycle.signal.aborted) return;
        lifecycle.abort();
        startPrompt.destroy();
        clear();
        cancelAnimationFrame(frame2);
        listeners.clear();
        source?.disconnect();
        analyser2?.disconnect();
        analyser2?.context.close();
      }
      return { audio: audio2, play, clear, getAnalyser, onBeat, destroy };
    };
    window2.GrandMusicPlayer.promptOnLoad = function(audio2, { enabled = false, message = "This page is best viewed with the music designed for it. Would you like to hear the song?", onStart = () => audio2.play() } = {}) {
      let pending = enabled === true, dialog, finished = false;
      const lifecycle = new AbortController(), events = { signal: lifecycle.signal };
      function finish() {
        pending = false;
        finished = true;
        dialog?.close();
        dialog?.remove();
        lifecycle.abort();
      }
      function show() {
        if (!pending || finished || dialog || !audio2.src) return;
        if (!document2.getElementById("grand-music-prompt-style")) {
          const style = document2.createElement("style");
          style.id = "grand-music-prompt-style";
          style.textContent = ".music-start-prompt::backdrop{background:rgba(2,6,18,.72);backdrop-filter:blur(3px)}";
          document2.head.append(style);
        }
        dialog = document2.createElement("dialog");
        dialog.className = "music-start-prompt";
        dialog.setAttribute("aria-label", "Start music?");
        Object.assign(dialog.style, { maxWidth: "min(400px,90vw)", padding: "24px", border: "1px solid #8298bb", borderRadius: "14px", background: "#11182b", color: "#edf3ff", font: "15px/1.5 system-ui", boxShadow: "0 20px 80px #0009" });
        dialog.innerHTML = '<h2 style="margin:0 0 8px;font-size:21px">Start music?</h2><p class="music-start-message"></p><p class="music-prompt-hint">Choose Start music or Not now to continue.</p><p class="start-music-status" role="status"></p><div style="display:flex;gap:10px"><button type="button" class="start-music">Start music</button><button type="button" class="skip-music">Not now</button></div>';
        dialog.querySelector(".music-start-message").textContent = typeof message === "string" && message.trim() ? message : "This page is best viewed with the music designed for it. Would you like to hear the song?";
        document2.body.append(dialog);
        for (const button of dialog.querySelectorAll("button")) Object.assign(button.style, { padding: "10px 16px", border: "1px solid #8298bb", borderRadius: "7px", background: "#28334b", color: "#edf3ff", font: "600 14px system-ui", cursor: "pointer" });
        dialog.querySelector(".start-music").onclick = async () => {
          pending = false;
          const start = dialog.querySelector(".start-music");
          start.disabled = true;
          try {
            await onStart();
            finish();
          } catch {
            if (!dialog?.isConnected) return;
            dialog.querySelector(".start-music-status").textContent = "Music could not start. Try again, or choose Not now.";
            start.disabled = false;
          }
        };
        dialog.querySelector(".skip-music").onclick = finish;
        dialog.addEventListener("cancel", (event) => {
          event.preventDefault();
          finish();
        });
        dialog.showModal();
        dialog.querySelector(".skip-music").focus();
      }
      if (pending) {
        audio2.pause();
        audio2.addEventListener("loadedmetadata", show, events);
        audio2.addEventListener("canplay", show, events);
        audio2.addEventListener("loadstart", show, events);
        queueMicrotask(show);
      }
      return { get pending() {
        return pending;
      }, destroy() {
        pending = false;
        finished = true;
        dialog?.remove();
        lifecycle.abort();
      } };
    };
    window2.GrandMusicPlayer.version = "0.2.2";
    ;
    window2.grandPlayerPreferences = {
      getItem(key) {
        if (window2.grandMusicPlayerOptions?.ignoreUserConfig === true) return null;
        try {
          return localStorage.getItem(key);
        } catch {
          return null;
        }
      },
      setItem(key, value) {
        if (window2.grandMusicPlayerOptions?.ignoreUserConfig === true) return;
        try {
          localStorage.setItem(key, value);
        } catch {
        }
      },
      removeItem(key) {
        if (window2.grandMusicPlayerOptions?.ignoreUserConfig === true) return;
        try {
          localStorage.removeItem(key);
        } catch {
        }
      }
    };
    ;
    function createDockablePanel({ id, title: title2, content, anchor, anchors = () => [anchor()], buttons = [], onOpen = () => {
    }, edges = ["bottom", "right"], priority = 1, defaultDock = "bottom", disabled = false }) {
      const registry = window2.grandPlayerPanels ||= {};
      const storage = window2.grandPlayerPreferences || localStorage;
      if (registry[id]) return registry[id];
      if (!document2.getElementById("dock-panel-styles")) {
        const sheet = document2.createElement("link");
        sheet.id = "dock-panel-styles";
        sheet.rel = "stylesheet";
        sheet.href = new URL("../playlist-panel.css?v=player-review-20261231-1", document2.currentScript.src).href;
        document2.head.append(sheet);
      }
      const panel2 = document2.createElement("section");
      panel2.id = id;
      panel2.className = "player-dock-panel";
      panel2.hidden = true;
      panel2.setAttribute("role", "region");
      panel2.setAttribute("aria-labelledby", id + "Heading");
      panel2.innerHTML = '<header class="playlist-titlebar" tabindex="0"><h2></h2><span class="playlist-grip" aria-hidden="true"></span><span class="playlist-drag-hint">Drag to detach</span><button type="button" class="playlist-close">\xD7</button></header><div class="playlist-toolbar" hidden></div><div class="playlist-content"></div><span class="dock-status" role="status"></span>';
      panel2.querySelector("h2").id = id + "Heading";
      panel2.querySelector("h2").textContent = title2;
      const header = panel2.querySelector("header");
      header.setAttribute("aria-label", "Move " + title2.toLowerCase() + ". Drag to detach; arrow keys move; Home attaches below.");
      header.title = "Drag to detach \xB7 release near an outlined edge to snap";
      panel2.querySelector(".playlist-close").setAttribute("aria-label", "Close " + title2.toLowerCase());
      document2.body.append(panel2);
      const home = document2.createComment(title2 + " window home");
      panel2.before(home);
      content.removeAttribute("name");
      panel2.querySelector(".playlist-content").append(content);
      const ghost = document2.createElement("div");
      ghost.className = "dock-snap-preview";
      ghost.id = id === "playlistPanel" ? "playlistSnapPreview" : id + "SnapPreview";
      ghost.hidden = true;
      ghost.setAttribute("aria-hidden", "true");
      document2.body.append(ghost);
      const status = panel2.querySelector("[role=status]"), key = "grand-player-window-" + id;
      let dock = defaultDock, point = { x: 24 + priority * 24, y: 80 + priority * 24 }, drag, pending = 0, opener, joined, full = false, previousDock, targetId;
      try {
        const saved = JSON.parse(storage.getItem(key));
        if ([...edges, "free"].includes(saved?.dock)) dock = saved.dock;
        if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) point = { x: saved.x, y: saved.y };
        targetId = saved?.targetId;
      } catch {
      }
      if (id === "playlistPanel" || id === "lyricsPanel") {
        dock = "bottom";
        targetId = void 0;
      }
      const notify = () => document2.dispatchEvent(new Event("dockpanelschange"));
      function remember() {
        try {
          storage.setItem(key, JSON.stringify({ dock, ...point, targetId }));
        } catch {
        }
      }
      function target() {
        const preferred = targetId && document2.getElementById(targetId);
        return preferred && !preferred.hidden && preferred.getBoundingClientRect().width ? preferred : anchor();
      }
      function attached(box, side) {
        return side === "left" ? { x: box.left - box.width, y: box.top } : side === "right" ? { x: box.right, y: box.top } : { x: box.left, y: box.bottom };
      }
      function clearPreview() {
        ghost.hidden = true;
      }
      function unjoin() {
        joined?.classList.remove("playlist-attached");
        joined = null;
      }
      const floatingOnly = () => document2.body.dataset.playerLayout === "slimline" || priority > 2 && document2.body.classList.contains("player-maximized");
      function position() {
        if (document2.body.classList.contains("minimized")) {
          pending = 0;
          return;
        }
        pending = 0;
        const nextFull = document2.body.classList.contains("showtime");
        if (full !== nextFull) {
          full = nextFull;
          if (full) {
            previousDock = dock;
            dock = "bottom";
          } else if (previousDock) {
            dock = previousDock;
            previousDock = null;
          }
        }
        if (floatingOnly()) dock = "free";
        const locked = document2.body.classList.contains("player-maximized") && !floatingOnly();
        panel2.classList.toggle("dock-locked", locked);
        if (locked && drag) {
          drag = null;
          clearPreview();
        }
        const inline = locked || full && dock === "bottom" && !floatingOnly(), prior = Object.values(registry).filter((other) => other.priority < priority && other.visible && other.panel.classList.contains("playlist-inline")).sort((a, b) => b.priority - a.priority)[0];
        const primary = window2.playerMaximize?.anchor?.(), settings = document2.getElementById("extras");
        let slot = prior?.panel || (settings && !settings.hidden ? settings : document2.querySelector("#player>.tabs")) || primary?.querySelector(".n-options") || primary?.querySelector(":scope > .player-panels-slot");
        if (inline && !slot && primary) {
          slot = document2.createElement("span");
          slot.className = "player-panels-slot";
          slot.hidden = true;
          primary.append(slot);
        }
        if (inline && slot && panel2.previousElementSibling !== slot) slot.after(panel2);
        else if (!inline && panel2.parentElement !== home.parentElement) home.after(panel2);
        panel2.classList.toggle("playlist-inline", inline);
        panel2.inert = full && document2.body.classList.contains("controls-idle");
        if (panel2.hidden || drag) return;
        const owner = target(), box = owner?.getBoundingClientRect();
        if (!box?.width && dock !== "free") return;
        if (dock !== "free") panel2.style.width = box.width + "px";
        let effective = dock;
        if (effective === "right" && box.right + box.width > innerWidth) effective = "bottom";
        if (effective === "left" && box.left - box.width < 0) effective = "bottom";
        panel2.dataset.dock = effective;
        unjoin();
        if (effective !== "free") {
          joined = owner;
          joined.classList.add("playlist-attached");
        }
        if (inline) return;
        const next = effective === "free" ? point : attached(box, effective);
        const x = effective === "free" ? Math.max(8, Math.min(innerWidth - panel2.offsetWidth - 8, next.x)) : next.x;
        const y = effective === "free" ? Math.max(8, Math.min(innerHeight - panel2.offsetHeight - 8, next.y)) : next.y;
        panel2.style.left = Math.round(x) + "px";
        panel2.style.top = Math.round(y) + "px";
        status.textContent = effective === "free" ? "Floating. Drag near an outlined edge to snap." : "Attached to " + (owner.id === "player" ? "player" : owner.querySelector("h2")?.textContent || "player");
      }
      function schedule() {
        if (!pending) pending = requestAnimationFrame(position);
      }
      function syncButtons() {
        for (const button of buttons) {
          button.setAttribute("aria-expanded", String(!panel2.hidden));
          button.setAttribute("aria-controls", id);
        }
      }
      function open() {
        if (disabled) return false;
        opener = document2.activeElement;
        panel2.hidden = false;
        content.hidden = false;
        if (content.tagName === "DETAILS") content.open = true;
        if (floatingOnly()) dock = "free";
        else if (document2.body.classList.contains("player-maximized")) dock = document2.body.dataset.playerEdge === "bottom" && edges.includes("right") ? "right" : "bottom";
        onOpen();
        syncButtons();
        position();
        notify();
      }
      function close() {
        panel2.hidden = true;
        unjoin();
        clearPreview();
        syncButtons();
        if (panel2.contains(document2.activeElement) && opener?.isConnected) opener.focus({ preventScroll: true });
        notify();
      }
      function setDock(value, owner) {
        if (floatingOnly()) value = "free";
        if (![...edges, "free"].includes(value)) return;
        if (value === "free") {
          const rect = panel2.getBoundingClientRect();
          point = { x: rect.left, y: rect.top };
        }
        dock = value;
        targetId = owner?.id;
        position();
        remember();
        notify();
      }
      function snapAt(x, y) {
        if (floatingOnly()) return;
        const width = panel2.offsetWidth, height = panel2.offsetHeight, choices2 = [];
        for (const owner of [...new Set(anchors().filter(Boolean))]) {
          const box = owner.getBoundingClientRect();
          if (!box.width || !box.height || owner === panel2 || owner.hidden) continue;
          const overlapX = x < box.right && x + width > box.left, overlapY = y < box.bottom && y + height > box.top;
          for (const side of edges) {
            const distance = side === "bottom" ? Math.abs(y - box.bottom) : side === "right" ? Math.abs(x - box.right) : Math.abs(x + width - box.left);
            const overlap = side === "bottom" ? overlapX : overlapY;
            const fits = side === "right" ? box.right + box.width <= innerWidth : side === "left" ? box.left - box.width >= 0 : box.bottom + Math.min(height, 110) <= innerHeight;
            if (overlap && fits && distance <= 28) choices2.push({ side, distance, owner, box });
          }
        }
        return choices2.sort((a, b) => a.distance - b.distance)[0];
      }
      header.onpointerdown = (event) => {
        if (document2.body.classList.contains("player-maximized") && !floatingOnly() || event.button !== 0 || event.target.closest("button")) return;
        const rect = panel2.getBoundingClientRect();
        drag = { id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top, startX: event.clientX, startY: event.clientY, from: dock };
        header.setPointerCapture(event.pointerId);
        event.preventDefault();
      };
      header.onpointermove = (event) => {
        if (document2.body.classList.contains("player-maximized") && !floatingOnly()) {
          drag = null;
          clearPreview();
          return;
        }
        if (!drag || drag.id !== event.pointerId) return;
        if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return;
        drag.moved = true;
        dock = "free";
        unjoin();
        panel2.classList.remove("playlist-inline");
        if (panel2.parentElement !== home.parentElement) {
          home.after(panel2);
          header.setPointerCapture(event.pointerId);
        }
        point = { x: Math.max(8, Math.min(innerWidth - panel2.offsetWidth - 8, event.clientX - drag.x)), y: Math.max(8, Math.min(innerHeight - panel2.offsetHeight - 8, event.clientY - drag.y)) };
        panel2.style.left = point.x + "px";
        panel2.style.top = point.y + "px";
        drag.snap = snapAt(point.x, point.y);
        clearPreview();
        if (drag.snap) {
          const { side, box } = drag.snap, where = attached(box, side);
          Object.assign(ghost.style, { left: where.x + "px", top: where.y + "px", width: box.width + "px", height: panel2.offsetHeight + "px" });
          ghost.textContent = "Release to snap " + (side === "bottom" ? "below" : side);
          ghost.hidden = false;
        }
        notify();
      };
      function end(event) {
        if (!drag || event.pointerId !== drag.id) return;
        const old = drag;
        drag = null;
        if (!old.moved) dock = old.from;
        else {
          dock = event.type === "pointercancel" ? "free" : old.snap?.side || "free";
          targetId = old.snap?.owner.id;
        }
        clearPreview();
        position();
        remember();
        notify();
      }
      header.onpointerup = header.onpointercancel = header.onlostpointercapture = end;
      header.onkeydown = (event) => {
        if (event.target !== header || document2.body.classList.contains("player-maximized") && !floatingOnly()) return;
        const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (event.key === "Home") {
          event.preventDefault();
          event.stopPropagation();
          setDock("bottom");
          return;
        }
        const direction = directions[event.key];
        if (!direction) return;
        event.preventDefault();
        event.stopPropagation();
        const rect = panel2.getBoundingClientRect(), step = event.shiftKey ? 40 : 12;
        point = { x: rect.left + direction[0] * step, y: rect.top + direction[1] * step };
        dock = "free";
        unjoin();
        position();
        remember();
      };
      panel2.onkeydown = (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      };
      panel2.querySelector(".playlist-close").onclick = close;
      for (const button of buttons) {
        if (disabled) {
          button.hidden = true;
          button.disabled = true;
        }
        button.onclick = () => panel2.hidden ? open() : close();
      }
      syncButtons();
      const observer = new ResizeObserver(() => {
        schedule();
        notify();
      });
      observer.observe(panel2);
      if (anchor()) observer.observe(anchor());
      new MutationObserver(schedule).observe(document2.body, { attributes: true, attributeFilter: ["class", "data-player-edge"] });
      document2.addEventListener("playerposition", schedule, true);
      document2.addEventListener("playerlayoutchange", schedule);
      document2.addEventListener("dockpanelschange", schedule);
      document2.addEventListener("pointermove", () => {
        if (!panel2.hidden) schedule();
      });
      window2.addEventListener("resize", schedule);
      window2.addEventListener("scroll", schedule, true);
      const api = { panel: panel2, priority, open, close, setDock, floatAt(x, y) {
        dock = "free";
        targetId = void 0;
        point = { x, y };
        position();
        remember();
        notify();
      }, refresh: schedule, toggle() {
        panel2.hidden ? open() : close();
      }, get dock() {
        return dock;
      }, get visible() {
        return !panel2.hidden;
      } };
      registry[id] = api;
      return api;
    }
    function createPlaylistPanel(options) {
      return window2.grandPlaylistPanel = createDockablePanel({ id: "playlistPanel", title: "Playlist", priority: 1, ...options });
    }
    function playerPanelAnchor(primary, priority) {
      return Object.values(window2.grandPlayerPanels || {}).filter((other) => other.priority < priority && other.visible && other.dock !== "free").sort((a, b) => b.priority - a.priority)[0]?.panel || primary();
    }
    ;
    function setupPlayerMaximize({ button, anchor, media, autoHide = true, beforeChange = () => {
    } }) {
      const sheet = document2.createElement("link");
      sheet.rel = "stylesheet";
      sheet.href = new URL("../player-maximize.css?v=player-review-20261231-1", document2.currentScript.src).href;
      document2.head.append(sheet);
      const view = document2.getElementById("effectsWindow"), home = document2.createComment("visualizer home");
      view.before(home);
      const picker = document2.createElement("dialog");
      picker.id = "playerDockPicker";
      picker.innerHTML = '<h2>Where should the player go?</h2><p>Playlist and Lyrics can be shown or hidden inside the sidebar. Visualization settings open separately.</p><div><button type="button" data-player-edge="top-left">Left</button><button type="button" data-player-edge="right">Right</button></div><form method="dialog"><button>Cancel</button></form>';
      document2.body.append(picker);
      const preview = document2.createElement("div");
      preview.id = "playerEdgeSnapPreview";
      preview.className = "dock-snap-preview";
      preview.hidden = true;
      document2.body.append(preview);
      let pendingEdge;
      const reveal = document2.createElement("button");
      reveal.id = "revealPlayer";
      reveal.type = "button";
      reveal.textContent = "Show player";
      reveal.hidden = true;
      reveal.setAttribute("aria-controls", "player");
      reveal.onclick = () => idle?.reveal();
      document2.body.append(reveal);
      let active2 = false, previousDocks = {}, edge = "top-left";
      let idle, idleAnchor;
      function refreshIdle() {
        const target = anchor();
        if (!target) return;
        if (idleAnchor !== target) {
          idle?.destroy();
          idleAnchor = target;
          idle = setupFullscreenIdle({ querySelector: () => target }, () => active2 && autoHide, { revealOnActivity: false });
        }
        reveal.hidden = !active2;
        idle.refresh();
      }
      function set(on, nextEdge = edge) {
        on = !!on;
        const slim = document2.body.dataset.playerLayout === "slimline";
        if (on && window2.grandPlayerUI?.bottomOnly) return;
        if (slim) nextEdge = "bottom";
        else if (on && nextEdge === "bottom") nextEdge = "top-left";
        if (active2 === on && (!on || nextEdge === edge)) return;
        if (on && !active2) previousDocks = Object.fromEntries(Object.entries(window2.grandPlayerPanels || {}).map(([id, item]) => [id, item.dock]));
        beforeChange(on);
        active2 = on;
        edge = ["top-left", "bottom", "right"].includes(nextEdge) ? nextEdge : "top-left";
        document2.body.dataset.playerEdge = edge;
        document2.body.classList.toggle("player-maximized", on);
        button.setAttribute("aria-pressed", String(on));
        button.title = button.ariaLabel = on ? "Restore player" : "Maximize player";
        if (on) {
          if (!window2.grandVisualizationPlacement) document2.body.append(view);
          view.classList.add("page-visualizations");
          if (!slim) window2.grandPlaylistPanel?.open();
          for (const item of Object.values(window2.grandPlayerPanels || {}).sort((a, b) => a.priority - b.priority)) if (item.visible && item.priority <= 2 && !slim) item.setDock(edge === "bottom" ? "right" : "bottom");
        } else {
          if (!window2.grandVisualizationPlacement) home.after(view);
          view.classList.remove("page-visualizations");
          for (const [id, dock] of Object.entries(previousDocks)) window2.grandPlayerPanels?.[id]?.setDock(dock);
        }
        document2.dispatchEvent(new Event("playerlayoutchange"));
        window2.dispatchEvent(new Event("resize"));
      }
      function choose() {
        if (active2) set(false);
        else if (document2.body.dataset.playerLayout === "slimline") set(true, "bottom");
        else if (!window2.grandPlayerUI?.bottomOnly) picker.showModal();
      }
      button.onclick = choose;
      const syncPicker = () => {
        const full = document2.getElementById("fullShow");
        if (full) full.checked = active2;
      };
      picker.addEventListener("close", syncPicker);
      picker.querySelector("form").onsubmit = (event) => {
        event.preventDefault();
        picker.close();
        syncPicker();
      };
      picker.addEventListener("cancel", (event) => {
        event.preventDefault();
        picker.close();
        syncPicker();
      });
      for (const option of picker.querySelectorAll("[data-player-edge]")) option.onclick = () => {
        picker.close();
        set(true, option.dataset.playerEdge);
      };
      document2.addEventListener("playerlayoutchange", () => {
        const target = anchor();
        for (const old of document2.querySelectorAll(".maximized-player-anchor")) if (old !== target || !active2) old.classList.remove("maximized-player-anchor");
        if (active2 && !target?.closest("#workspace")) target?.classList.add("maximized-player-anchor");
      });
      document2.addEventListener("playerlayoutchange", refreshIdle);
      refreshIdle();
      document2.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !event.defaultPrevented && active2 && !document2.querySelector("dialog[open],.visualization-menu")) {
          set(false);
        }
      });
      function previewEdge(x, y) {
        if (window2.grandPlayerUI?.bottomOnly) {
          pendingEdge = null;
          preview.hidden = true;
          return;
        }
        const box = anchor()?.getBoundingClientRect(), zone = 48, candidates = box ? [
          { edge: "top-left", distance: box.left },
          { edge: "right", distance: innerWidth - box.right },
          { edge: "bottom", distance: innerHeight - box.bottom }
        ].filter((item) => item.distance <= zone && (document2.body.dataset.playerLayout === "slimline" ? item.edge === "bottom" : item.edge !== "bottom")).sort((a, b) => a.distance - b.distance) : [];
        pendingEdge = candidates[0]?.edge || null;
        preview.hidden = !pendingEdge;
        if (!pendingEdge) return;
        const width = innerWidth <= 700 ? Math.min(330, innerWidth - 16) : Math.min(390, innerWidth * 0.4);
        Object.assign(preview.style, { left: pendingEdge === "right" ? innerWidth - width + "px" : "0px", top: pendingEdge === "bottom" ? innerHeight - (document2.body.dataset.playerLayout === "slimline" ? anchor().offsetHeight + 16 : Math.min(270, innerHeight * 0.4)) + "px" : "0px", width: pendingEdge === "bottom" ? innerWidth + "px" : width + "px", height: pendingEdge === "bottom" ? (document2.body.dataset.playerLayout === "slimline" ? anchor().offsetHeight + 16 : Math.min(270, innerHeight * 0.4)) + "px" : innerHeight + "px" });
        preview.textContent = "Release to dock " + (pendingEdge === "top-left" ? "left" : pendingEdge);
      }
      function commitEdge(cancel = false) {
        const edge2 = pendingEdge;
        pendingEdge = null;
        preview.hidden = true;
        if (edge2 && !cancel) set(true, edge2);
      }
      return { set, choose, anchor, previewEdge, commitEdge, reveal() {
        idle?.reveal();
      }, get active() {
        return active2;
      }, get edge() {
        return edge;
      } };
    }
    ;
    async function demoText(item) {
      if (!item.url) return "";
      if (typeof item.lyrics === "string") return item.lyrics;
      if (item.timedText === void 0) {
        const address = item.url.replace(/[.]mp3(?=$|[?#])/i, ".lrc");
        if (address === item.url) return "";
        item.timedText = fetch(address).then((response) => response.ok && !/html/i.test(response.headers.get("content-type") || "") ? response.text() : "").catch(() => "");
      }
      const text = await item.timedText;
      if (!text) delete item.timedText;
      return text;
    }
    async function demoCover(item) {
      if (!item.coverUrl) return null;
      item.coverDownload ??= fetch(item.coverUrl).then((response) => response.ok ? response.blob() : null).catch(() => null);
      return item.coverDownload;
    }
    function setupQueue(picker, openTrack2, setArtwork) {
      const get = (id) => document2.getElementById(id);
      const list = get("playlist");
      const playlistButton = document2.querySelector('.tabs button[aria-controls="queue"]');
      const sharedPlaylist = createPlaylistPanel({ content: get("queue"), anchor: () => get("player"), buttons: [playlistButton] });
      const tabs = document2.querySelectorAll('.tabs button[aria-controls]:not(#more):not([data-visualization-configure]):not([aria-controls="playlistPanel"]):not([aria-controls="lyrics"]):not([aria-controls="library"]):not([aria-controls="appearance"])');
      const items = window2.grandMusicPlayerOptions.playlist.map((track) => ({ ...track, ...trackNames(track) }));
      let current = 0;
      let shuffled = false, history = [], remaining = [];
      const shuffleButton = get("shuffle");
      function syncShuffle() {
        const available = new Set(items);
        history = history.filter((item) => available.has(item));
        remaining = remaining.filter((item) => available.has(item));
        available.delete(items[current]);
        for (const item of history) available.delete(item);
        for (const item of remaining) available.delete(item);
        for (const item of available) {
          const index = Math.floor(Math.random() * (remaining.length + 1));
          remaining.splice(index, 0, item);
        }
      }
      shuffleButton.onclick = () => {
        shuffled = !shuffled;
        history = [];
        remaining = [];
        shuffleButton.setAttribute("aria-pressed", String(shuffled));
        if (shuffled) syncShuffle();
        document2.dispatchEvent(new Event("playerqueuechange"));
      };
      let adding = false;
      const coverPicker = document2.createElement("input");
      coverPicker.type = "file";
      coverPicker.accept = "image/png,image/jpeg,image/webp";
      coverPicker.hidden = true;
      coverPicker.className = "queue-art-picker";
      document2.body.append(coverPicker);
      let coverItem;
      function updateCover(item = items[current]) {
        if (!item) return;
        coverItem = item;
        coverPicker.click();
      }
      function resetCover(item = items[current]) {
        if (!item) return;
        setArtwork?.(item, Object.hasOwn(item, "originalCover") ? item.originalCover : item.track?.cover ?? item.cover ?? null);
      }
      coverPicker.onchange = () => {
        const image = coverPicker.files[0], item = coverItem;
        coverPicker.value = "";
        if (image && item) setArtwork?.(item, image);
      };
      const extras = get("extras");
      const more = get("more");
      function toggleMore(open) {
        extras.hidden = !open;
        more.setAttribute("aria-expanded", String(open));
        document2.dispatchEvent(new Event("dockpanelschange"));
      }
      more.onclick = () => {
        if (extras.hidden) switchPanel("appearance");
        else {
          switchPanel("");
          toggleMore(false);
        }
      };
      function switchPanel(id) {
        if (id === "queue") {
          sharedPlaylist.open();
          toggleMore(false);
          id = "";
        }
        if (id) toggleMore(id === "library" || id === "appearance" || id === "visuals");
        for (const button of tabs) {
          const target = button.getAttribute("aria-controls");
          const active2 = target === id;
          get(target).open = active2;
          button.setAttribute("aria-expanded", String(active2));
        }
      }
      for (const button of tabs) {
        const id = button.getAttribute("aria-controls");
        button.onclick = () => switchPanel(get(id).open ? "" : id);
        get(id).ontoggle = () => button.setAttribute("aria-expanded", String(get(id).open));
      }
      let dragging, trigger;
      const menu = get("trackMenu");
      const details = get("trackDetails");
      menu.addEventListener("toggle", () => {
        if (!menu.matches(":popover-open")) trigger?.setAttribute("aria-expanded", "false");
      });
      function move(item, destination) {
        const from = items.indexOf(item);
        if (from < 0) return;
        const playing = items[current];
        items.splice(from, 1);
        const to = destination > from ? destination - 1 : destination;
        items.splice(to, 0, item);
        current = items.indexOf(playing);
        render();
        reveal(to);
        list.children[to].querySelector(".track-options").focus({ preventScroll: true });
      }
      async function showDetails(item, lyrics) {
        const body = get("detailBody");
        const site = get("detailSite");
        get("detailHeading").textContent = lyrics ? "Lyrics" : "Song info";
        get("detailSong").textContent = item.title || item.track?.songTitle || item.file.name.replace(/[.][^.]+$/, "");
        site.hidden = true;
        site.removeAttribute("href");
        body.textContent = "Loading\u2026";
        details.showModal();
        try {
          if (lyrics) {
            let text = item.track?.lyrics ?? item.saved?.lyrics ?? await item.sidecar?.text();
            if (!text && item.track?.transcript) text = item.track.transcript.map((p) => p.word).join(" ");
            if (!text && item.url) text = await demoText(item);
            if (!text && !item.url && window2.jsmediatags) {
              const file2 = item.file instanceof Blob ? item.file : await fetch(item.url).then((r) => {
                if (!r.ok) throw new Error();
                return r.blob();
              });
              const tags = await new Promise((resolve, reject) => new jsmediatags.Reader(file2).setTagsToRead(["lyrics", "TXXX"]).read({ onSuccess: (data) => resolve(data.tags), onError: reject }));
              text = tags.lyrics?.lyrics || tags.lyrics;
            }
            if (details.open && item === detailItem) body.textContent = text ? String(text).replace(/(?:\[|<)(?:\d+:)?\d+:\d+(?:[.,]\d+)?(?:\]|>)/g, "").trim() : "No lyrics available for this song.";
          } else {
            const info = item.info;
            body.textContent = info.description || "";
            if (info.url) {
              site.href = info.url;
              site.hidden = false;
            }
          }
        } catch {
          if (item === detailItem) body.textContent = "Could not read the lyrics for this song.";
        }
      }
      let detailItem;
      function showOptions(item, button) {
        const index = items.indexOf(item);
        if (index < 0) return;
        trigger = button;
        menu.replaceChildren();
        function action(label, run, disabled = false) {
          const control = document2.createElement("button");
          control.textContent = label;
          control.disabled = disabled;
          control.onclick = () => {
            menu.hidePopover();
            button.focus({ preventScroll: true });
            run();
          };
          menu.append(control);
        }
        action("Play next", () => {
          if (shuffled) {
            remaining = [item, ...remaining.filter((entry) => entry !== item)];
            document2.dispatchEvent(new Event("playerqueuechange"));
          } else move(item, current + 1);
        }, index === current || (shuffled ? remaining[0] === item : index === current + 1));
        action("Update cover art", () => updateCover(item));
        action("Reset cover art", () => resetCover(item));
        action("View lyrics", () => {
          detailItem = item;
          showDetails(item, true);
        });
        if (item.info?.description) action("Song info", () => {
          detailItem = item;
          showDetails(item, false);
        });
        if (item.info?.url) {
          const link = document2.createElement("a");
          link.textContent = "Song website \u2197";
          link.href = item.info.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.onclick = () => menu.hidePopover();
          menu.append(link);
        }
        action("Move to end", () => move(item, items.length), index === items.length - 1);
        action("Remove from playlist", () => {
          items.splice(index, 1);
          if (index < current) current--;
          render();
          list.children[Math.min(index, items.length - 1)]?.lastElementChild.focus();
        }, index === current);
        button.setAttribute("aria-expanded", "true");
        menu.showPopover();
        const rect = button.getBoundingClientRect();
        menu.style.left = Math.max(4, rect.right - menu.offsetWidth) + "px";
        menu.style.top = (rect.bottom + menu.offsetHeight < innerHeight ? rect.bottom : Math.max(4, rect.top - menu.offsetHeight)) + "px";
        menu.querySelector("button:enabled").focus({ preventScroll: true });
      }
      function render() {
        if (shuffled) syncShuffle();
        menu.hidePopover();
        dragging = null;
        get("total").textContent = items.length;
        get("position").textContent = items.length ? current + 1 + " / " + items.length : "";
        get("trim").disabled = current + 1 >= items.length;
        list.replaceChildren();
        if (!items.length) list.textContent = "Choose one or more tracks to start a playlist.";
        items.forEach((item, index) => {
          const row = document2.createElement("li");
          const track = document2.createElement("button");
          const label = document2.createElement("span");
          label.textContent = item.file.name;
          track.title = item.file.name;
          track.append(label);
          track.onclick = () => start(index);
          if (index === current) track.setAttribute("aria-current", "true");
          row.append(track);
          const options = document2.createElement("button");
          options.className = "track-options";
          options.textContent = "\u22EF";
          options.setAttribute("aria-label", "Options for " + item.file.name);
          options.setAttribute("aria-controls", "trackMenu");
          options.setAttribute("aria-expanded", "false");
          options.onclick = () => showOptions(item, options);
          row.append(options);
          row.draggable = true;
          row.ondragstart = (event) => {
            dragging = item;
            event.dataTransfer.setData("text/plain", item.file.name);
            event.dataTransfer.effectAllowed = "move";
          };
          row.ondragover = (event) => {
            if (!dragging || dragging === item) return;
            event.preventDefault();
            const rect = row.getBoundingClientRect();
            row.dataset.drop = event.clientY < rect.top + rect.height / 2 ? "before" : "after";
          };
          row.ondragleave = () => delete row.dataset.drop;
          row.ondrop = (event) => {
            event.preventDefault();
            if (dragging) move(dragging, index + Number(row.dataset.drop === "after"));
            dragging = null;
          };
          row.ondragend = () => {
            dragging = null;
            for (const target of list.children) delete target.dataset.drop;
          };
          list.append(row);
        });
        document2.dispatchEvent(new Event("playerqueuechange"));
      }
      function reveal(index) {
        const row = list.children[index];
        if (row) list.scrollTop = row.offsetTop - list.clientHeight / 3;
      }
      function start(index, autoplay = true, backwards = false) {
        if (shuffled && index !== current) {
          if (!backwards && items[current]) history.push(items[current]);
          remaining = remaining.filter((item2) => item2 !== items[index]);
        }
        current = index;
        const item = items[current];
        render();
        reveal(current);
        openTrack2(item, autoplay);
      }
      function pick(append) {
        adding = append;
        picker.click();
      }
      async function readInfo(file2) {
        if (!file2 || file2.size > 512 * 1024) return;
        try {
          const text = (await file2.text()).trim();
          const info = /[.]json$/i.test(file2.name) ? JSON.parse(text) : { description: text };
          const description = typeof info?.description === "string" ? info.description.trim() : "";
          let url = "";
          if (typeof info?.url === "string" && /^https?:\/\//i.test(info.url.trim())) {
            try {
              url = new URL(info.url).href;
            } catch {
            }
          }
          if (description || url) return { description, url };
        } catch {
        }
      }
      let importId = 0;
      picker.onchange = async () => {
        const request = ++importId;
        const infoFiles = /* @__PURE__ */ new Map();
        const chosen = [];
        const lyrics = /* @__PURE__ */ new Map();
        const stem = (file2) => file2.name.replace(/\.[^.]+$/, "").toLowerCase();
        for (const file2 of picker.files) {
          if (/\.info(?:\.txt|\.json)?$/i.test(file2.name)) {
            infoFiles.set(file2.name.replace(/\.info(?:\.txt|\.json)?$/i, "").toLowerCase(), file2);
          } else if (/\.json$/i.test(file2.name)) {
            infoFiles.set(stem(file2), file2);
          } else if (/\.(lrc|vtt|srt|txt)$/i.test(file2.name)) {
            if (file2.size <= 512 * 1024) lyrics.set(stem(file2), file2);
          } else {
            chosen.push({ file: file2 });
          }
        }
        for (const item of chosen) item.sidecar = lyrics.get(stem(item.file));
        picker.value = "";
        if (!chosen.length) return;
        await Promise.all(chosen.map(async (item) => {
          item.info = await readInfo(infoFiles.get(stem(item.file)));
        }));
        if (request !== importId) return;
        if (!adding) items.length = 0;
        items.push(...chosen);
        if (items.length === chosen.length) start(0);
        else render();
        if (items.length > 1) switchPanel("queue");
      };
      get("add").onclick = () => pick(true);
      get("trim").onclick = () => {
        items.length = current + 1;
        render();
      };
      render();
      let previousPanel;
      function split(active2) {
        if (active2) {
          previousPanel = document2.querySelector("#player details[open]")?.id || "";
          switchPanel("queue");
        } else {
          switchPanel(previousPanel || "");
          if (!previousPanel) toggleMore(false);
        }
      }
      return {
        split,
        pick,
        updateCover,
        resetCover,
        select: start,
        get entries() {
          return items.slice();
        },
        get currentIndex() {
          return current;
        },
        loadDemo() {
          sharedPlaylist.close();
          if (items.length) start(0, false);
          else render();
        },
        saved(file2, saved) {
          items.push({ file: file2, saved, info: saved?.info });
          start(items.length - 1);
          switchPanel("queue");
        },
        get hasNext() {
          return shuffled ? remaining.length > 0 : current + 1 < items.length;
        },
        get hasPrevious() {
          return shuffled ? history.length > 0 : current > 0;
        },
        next(autoplay = true) {
          if (!this.hasNext) return;
          start(shuffled ? items.indexOf(remaining[0]) : current + 1, autoplay);
        },
        previous(autoplay = true) {
          if (!this.hasPrevious) return;
          if (!shuffled) return start(current - 1, autoplay);
          remaining.unshift(items[current]);
          start(items.indexOf(history.pop()), autoplay, true);
        }
      };
    }
    ;
    const songScans = /* @__PURE__ */ new WeakMap();
    function scanSong(file2) {
      if (!file2 || file2.size > 64 * 1024 * 1024) return Promise.resolve(null);
      if (!songScans.has(file2)) {
        songScans.set(file2, decodeLevels(file2).catch(() => null));
      }
      return songScans.get(file2);
    }
    async function decodeLevels(file2) {
      const context = new OfflineAudioContext(1, 1, 8e3);
      const buffer = await context.decodeAudioData(await file2.arrayBuffer());
      return analyzeSongSamples(buffer.getChannelData(0), buffer.sampleRate);
    }
    function analyzeSongSamples(samples, sampleRate) {
      const duration = samples.length / sampleRate;
      const step = 400;
      const levels = [];
      const voiceLevels = [];
      const highPass = Math.exp(-2 * Math.PI * 350 / sampleRate), lowPass = 1 - Math.exp(-2 * Math.PI * 2300 / sampleRate);
      let high = 0, low = 0, previous = 0;
      for (let i = 0; i < samples.length; i += step) {
        let sum = 0, voiceSum = 0;
        const end = Math.min(samples.length, i + step);
        for (let j = i; j < end; j++) {
          const sample2 = samples[j];
          sum += sample2 ** 2;
          high = highPass * (high + sample2 - previous);
          previous = sample2;
          low += lowPass * (high - low);
          voiceSum += low * low;
        }
        levels.push(Math.sqrt(sum / (end - i)));
        voiceLevels.push(Math.sqrt(voiceSum / (end - i)));
      }
      const sorted = levels.slice().sort((a, b) => a - b);
      const loud = sorted[Math.floor(sorted.length * 0.94)];
      if (!loud) return null;
      const quiet = sorted[Math.floor(sorted.length * 0.15)];
      const active2 = [];
      const onsets = [];
      const tick = step / sampleRate;
      for (const [index, level] of levels.entries()) {
        if (level > loud * 0.05) active2.push(index);
        if (level > loud * 0.1 && level > levels[index - 1] * 1.3 && level >= levels[index + 1]) {
          onsets.push(index * tick);
        }
      }
      function activity(t) {
        const position = Math.min(1, Math.max(0, t / duration)) * active2.length;
        const index = Math.floor(position);
        const frame2 = index === active2.length ? active2.at(-1) + 1 : active2[index] + position - index;
        return Math.min(duration, frame2 * tick);
      }
      function energy(start, end) {
        const from = Math.max(0, Math.floor(start / tick));
        const to = Math.min(levels.length, Math.ceil(end / tick));
        let sum = 0;
        for (let i = from; i < to; i++) sum += levels[i];
        const mean = sum / Math.max(1, to - from);
        return Math.min(1, Math.max(0, (mean - quiet * 0.8) / (loud - quiet * 0.8)));
      }
      function phraseOnset(target, tolerance, minimum = 0, maximum = duration) {
        let best = target, bestScore = 0;
        const first = Math.max(4, Math.ceil(Math.max(minimum, target - tolerance) / tick));
        const last = Math.min(voiceLevels.length - 5, Math.floor(Math.min(maximum, target + tolerance) / tick));
        for (let i = first; i <= last; i++) {
          let before = 0, after = 0;
          for (let j = 1; j <= 4; j++) {
            before += voiceLevels[i - j];
            after += voiceLevels[i + j - 1];
          }
          const lift = (after - before) / 4;
          const distance = Math.abs(i * tick - target) / Math.max(0.1, tolerance);
          const score = lift / (1 + distance * distance * 0.45);
          if (lift > loud * 0.025 && score > bestScore) {
            bestScore = score;
            best = i * tick;
          }
        }
        return best;
      }
      function phraseEnd(target, tolerance, minimum = 0, maximum = duration) {
        let best = target, bestScore = Infinity;
        const first = Math.max(3, Math.ceil(Math.max(minimum, target - tolerance) / tick));
        const last = Math.min(voiceLevels.length - 4, Math.floor(Math.min(maximum, target + tolerance) / tick));
        for (let i = first; i <= last; i++) {
          let mean = 0;
          for (let j = -3; j <= 3; j++) mean += voiceLevels[i + j] / 7;
          const score = mean * (1 + Math.abs(i * tick - target) / Math.max(0.1, tolerance) * 0.3);
          if (score < bestScore) {
            bestScore = score;
            best = i * tick;
          }
        }
        return best;
      }
      return { activity, energy, onsets, phraseOnset, phraseEnd, end: activity(duration) };
    }
    function planShow(profile, duration) {
      const events = [];
      const end = profile?.end ?? duration;
      let previousAccent = -12;
      for (let t = Math.min(0.85, end / 2); t < end; t += 0.25) {
        const level = profile?.energy(t, t + 0.8) ?? 0.45;
        const rise = profile ? level - profile.energy(t - 2, t) : 0;
        const last = events.at(-1);
        const elapsed = last ? t - last.time : Infinity;
        const lift = t > 3 && rise > 0.34 && level > 0.55 && t - previousAccent >= 10;
        const finale = end > 12 && t >= end - 3;
        if (elapsed < (lift ? 0.75 : finale ? 0.9 : 3.6 - level * 2.45)) continue;
        const accent = lift || finale;
        if (accent) previousAccent = t;
        const count = accent ? 3 : level > 0.65 || events.length % 4 === 2 ? 2 : 1;
        const time = lift ? profile.onsets?.find((at) => at >= t && at < t + 0.4) ?? t : t;
        events.push({ time, count, accent });
      }
      return events;
    }
    ;
    function mapLyrics(text, duration, profile) {
      const time = (value) => value.replace(",", ".").split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
      const offset = -Number(text.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1] || 0) / 1e3;
      const lines = text.replace(/\r/g, "").trim().split("\n");
      const cues = [];
      const plain = [];
      const add = (start, end, content) => cues.push({ start: start + offset, end: end + offset, content });
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const range = line.match(/^([\d:.,]+)\s+-->\s+([\d:.,]+)/);
        if (range) {
          const block = [];
          while (lines[i + 1]?.trim()) block.push(lines[++i]);
          add(time(range[1]), time(range[2]), block.join(" ").replace(/<(?!\d+:)[^>]*>/g, ""));
          continue;
        }
        const prefix = line.match(/^(?:\[\d+:\d+(?:[.,]\d+)?\]\s*)+/)?.[0];
        if (prefix) {
          const content = line.slice(prefix.length).replace(/\[(\d+:\d+(?:[.,]\d+)?)\]/g, "<$1>");
          for (const stamp of prefix.matchAll(/\[([^\]]+)\]/g)) add(time(stamp[1]), Infinity, content);
        } else if (/^<(?:\d+:)?\d+:\d+(?:[.,]\d+)?>/.test(line)) {
          add(time(line.slice(1, line.indexOf(">"))), Infinity, line);
        } else if (line && !/^\[[^\]]+\]$/.test(line)) {
          plain.push(line);
        }
      }
      const untimed = !cues.length && plain.length > 0;
      const hasDuration = Number.isFinite(duration) && duration > 0;
      if (untimed && hasDuration) {
        const weights = plain.map((line) => line.split(/\s+/).length);
        const total = weights.reduce((sum, n) => sum + n, 0);
        let count = 0;
        for (const [index, content] of plain.entries()) {
          cues.push({ start: duration * count / total, end: Infinity, content });
          count += weights[index];
        }
      }
      cues.sort((a, b) => a.start - b.start);
      let estimated = false;
      for (const [index, cue] of cues.entries()) {
        cue.end = Math.min(cue.end, cues[index + 1]?.start ?? (hasDuration ? duration : Infinity));
        const end = Number.isFinite(cue.end) ? cue.end : cue.start + 5;
        const chunks = cue.content.split(/<((?:\d+:)?\d+:\d+(?:[.,]\d+)?)>/);
        cue.parts = [];
        for (let i = 0; i < chunks.length; i += 2) {
          const start = i ? time(chunks[i - 1]) + offset : cue.start;
          const stop = i + 1 < chunks.length ? time(chunks[i + 1]) + offset : end;
          const tokens = chunks[i].match(/\s*\S+\s*/g) || [];
          if (tokens.length > 1) estimated = true;
          const spacing = Math.max(0, stop - start) / tokens.length;
          for (const [j, word] of tokens.entries()) {
            const target = start + spacing * j;
            const at = j && !untimed ? nearestAttack(profile?.onsets, target, Math.min(0.24, spacing * 0.4)) : target;
            cue.parts.push({ word, start: at, fixed: !untimed && j === 0 && (i > 0 || tokens.length === 1) });
          }
        }
        if (chunks.length > 1 && !chunks.at(-1).trim()) {
          cue.end = Math.min(cue.end, time(chunks.at(-2)) + offset);
        }
        if (untimed && profile) {
          const { activity } = profile;
          cue.start = activity(cue.start);
          cue.end = activity(cue.end);
          for (const [i, part] of cue.parts.entries()) {
            const target = activity(part.start);
            const slack = Math.min(0.2, (target - (cue.parts[i - 1]?.start ?? target)) * 0.4);
            part.start = nearestAttack(profile.onsets, target, slack);
          }
        }
      }
      const timing = untimed ? "Estimated sync" : estimated ? "Line sync \xB7 estimated words" : cues.length ? "Word sync" : "No lyrics";
      return { cues, timing, untimed, estimated };
    }
    function nearestAttack(onsets, target, tolerance) {
      if (!onsets?.length) return target;
      let low = 0, high = onsets.length;
      while (low < high) {
        const mid = low + high >> 1;
        if (onsets[mid] < target) low = mid + 1;
        else high = mid;
      }
      const before = onsets[low - 1] ?? -Infinity;
      const after = onsets[low] ?? Infinity;
      const closest = target - before < after - target ? before : after;
      return Math.abs(closest - target) <= tolerance ? closest : target;
    }
    async function syncedLyrics(file2) {
      const bytes = new Uint8Array(await file2.slice(0, 2 * 1024 * 1024).arrayBuffer());
      const view = new DataView(bytes.buffer);
      if (bytes.length < 10 || ![3, 4].includes(bytes[3]) || bytes[5] & 192) return "";
      const size = (i) => bytes[i] * 2097152 + bytes[i + 1] * 16384 + bytes[i + 2] * 128 + bytes[i + 3];
      const limit = Math.min(bytes.length, size(6) + 10);
      for (let pos = 10; pos + 10 <= limit; ) {
        let field2 = function() {
          const from = cursor;
          while (cursor + unit <= pos && (bytes[cursor] || unit === 2 && bytes[cursor + 1])) cursor += unit;
          if (encoding === 1 && bytes[from] === 254 && bytes[from + 1] === 255) decoder = new TextDecoder("utf-16be");
          const value = decoder.decode(bytes.subarray(from, cursor));
          cursor += unit;
          return value;
        };
        var field = field2;
        const id = String.fromCharCode(...bytes.subarray(pos, pos + 4));
        const length = bytes[3] === 4 ? size(pos + 4) : view.getUint32(pos + 4);
        const start = pos + 10;
        pos = start + length;
        if (!length || pos > limit) break;
        if (id !== "SYLT" || bytes[start - 1] || bytes[start + 4] !== 2 || bytes[start + 5] !== 1) continue;
        const encoding = bytes[start];
        const charset = ["iso-8859-1", "utf-16le", "utf-16be", "utf-8"][encoding];
        if (!charset) continue;
        const unit = encoding === 1 || encoding === 2 ? 2 : 1;
        let cursor = start + 6;
        let decoder = new TextDecoder(charset);
        field2();
        const lines = [];
        let count = 0;
        while (cursor < pos) {
          const token = field2();
          if (cursor + 4 > pos) break;
          const ms = view.getUint32(cursor);
          cursor += 4;
          const stamp = Math.floor(ms / 6e4) + ":" + (ms % 6e4 / 1e3).toFixed(3);
          if (!lines.length || /[\r\n]/.test(token) || count >= 8) {
            lines.push("[" + stamp + "]");
            count = 0;
          }
          const word = token.trim();
          if (word) {
            lines[lines.length - 1] += (count ? " " : "") + "<" + stamp + ">" + word;
            count++;
          }
        }
        return lines.join("\n");
      }
      return "";
    }
    function alignLyrics(result, transcript, duration, complete = true) {
      if (!result.untimed && !result.estimated) return 0;
      const numbers = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
      function normalize(text) {
        const key = text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");
        return /^(?:[0-9]|10)$/.test(key) ? numbers[Number(key)] : key;
      }
      const tokens = [];
      for (const cue of result.cues) {
        for (const part of cue.parts) tokens.push({ key: normalize(part.word), cue, part });
      }
      const heard = transcript.map((part) => normalize(part.word));
      const width = heard.length + 1;
      if (!tokens.length || !heard.length || tokens.length * width > 12e6) return 0;
      const trace = new Uint8Array(tokens.length * width);
      let previous = new Int32Array(width), row = new Int32Array(width);
      for (const [i, token] of tokens.entries()) {
        const { key, cue } = token;
        row[0] = -i - 1;
        for (let j2 = 1; j2 < width; j2++) {
          const time = transcript[j2 - 1].start;
          const fits = result.untimed || time >= cue.start && time < cue.end;
          const score = fits && key && key === heard[j2 - 1] ? previous[j2 - 1] + 4 : -Infinity;
          const skipText = previous[j2] - 1, skipAudio = row[j2 - 1] - 1;
          const best = Math.max(score, skipText, skipAudio);
          row[j2] = best;
          trace[i * width + j2] = best === skipText ? 0 : best === score ? 1 : 2;
        }
        [row, previous] = [previous, row];
      }
      let j = 0;
      for (let k = 1; k < width; k++) if (previous[k] > previous[j]) j = k;
      const matches = /* @__PURE__ */ new Map();
      for (let i = tokens.length - 1; i >= 0 && j > 0; ) {
        const step = trace[i * width + j];
        if (step === 1) matches.set(tokens[i].part, transcript[j - 1]);
        if (step !== 2) i--;
        if (step !== 0) j--;
      }
      const overlap = Math.min(tokens.length, heard.length);
      if (matches.size < Math.min(2, overlap) || matches.size < overlap * 0.25) return 0;
      if (result.untimed) {
        if (!complete) {
          const through = result.cues.findLastIndex((cue) => cue.parts.some((part) => matches.has(part)));
          result.cues.length = through + 1;
        }
        fillVocalTimes(result.cues.flatMap((cue) => cue.parts), matches, 0, duration);
        for (const cue of result.cues) {
          cue.start = cue.parts[0].start;
          cue.end = cue.parts.at(-1).end;
        }
      } else {
        for (const cue of result.cues) {
          if (cue.parts.some((part) => matches.has(part))) {
            fillVocalTimes(cue.parts, matches, cue.start, cue.end);
          }
        }
      }
      result.timing = matches.size === tokens.length ? "Aligned words" : "Partial alignment";
      return matches.size;
    }
    function fillVocalTimes(parts, matches, start, end) {
      let prior = -1, left = start;
      for (let i = 0; i <= parts.length; i++) {
        const part = parts[i];
        const match = matches.get(part);
        if (part && !match && !part.fixed) continue;
        const right = part ? part.fixed ? part.start : match.start : end;
        const missing = i - prior - 1;
        if (missing) {
          const space = Math.min(0.45, Math.max(0, right - left) / missing);
          const first = prior < 0 ? Math.max(start, right - space * missing) : left;
          for (let k = 0; k < missing; k++) {
            const gap = parts[prior + 1 + k];
            gap.start = first + k * space;
            gap.end = gap.start + space;
          }
        }
        if (!part) break;
        if (!part.fixed) part.start = match.start;
        const next = parts[i + 1];
        const bound = next?.fixed ? next.start : end;
        part.end = Math.min(bound, match?.end ?? part.start + 0.45);
        prior = i;
        left = part.end;
      }
      for (let i = 1; i < parts.length; i++) {
        parts[i - 1].end = Math.min(parts[i - 1].end, parts[i].start);
      }
    }
    ;
    const LYRIC_REPAIR_VERSION = 1;
    function inspectLyricTiming(result, duration, gapSeconds = 10) {
      const words = result.cues.flatMap((cue, cueIndex) => cue.parts.map((part) => ({ part, cue, cueIndex })));
      const suspect = /* @__PURE__ */ new Set(), gaps = [];
      for (let i = 0; i < words.length; i++) {
        const at = words[i].part.start, next = words[i + 1]?.part.start;
        if (!Number.isFinite(at) || at < 0 || at >= duration) suspect.add(i);
        if (next - at > gapSeconds) gaps.push({ from: at, to: next, withinLine: words[i].cue === words[i + 1].cue });
        let end = i;
        while (end + 1 < words.length && words[end + 1].part.start - words[end].part.start < 0.07) end++;
        if (end - i >= 3) {
          for (let j = i; j < end; j++) suspect.add(j);
          i = end - 1;
        } else if (next < at) suspect.add(i + 1);
      }
      return {
        words,
        suspect,
        gaps,
        missing: result.untimed || result.estimated,
        needed: result.untimed || result.estimated || suspect.size > 0 || gaps.length > 0
      };
    }
    function lyricWordWeight(word) {
      const letters = word.toLowerCase().replace(/[^a-z]/g, "");
      const syllables = Math.max(1, (letters.replace(/e$/, "").match(/[aeiouy]+/g) || []).length);
      return Math.sqrt(syllables);
    }
    function repairLyricTiming(result, profile, duration, gapSeconds = 10) {
      const diagnosis = inspectLyricTiming(result, duration, gapSeconds);
      if (!profile || !Number.isFinite(duration) || duration <= 0) return { changed: false, diagnosis };
      const { words, suspect } = diagnosis;
      if (result.untimed) {
        for (const cue of result.cues) {
          const length = cue.end - cue.start;
          if (!(length > 0.1)) continue;
          const start = profile.phraseOnset?.(cue.start, Math.min(1.6, length * 0.3), 0, cue.end) ?? cue.start;
          cue.start = Math.min(cue.end - 0.1, Math.max(0, start));
          const weight = cue.parts.reduce((sum, part) => sum + lyricWordWeight(part.word), 0);
          let position = cue.start;
          for (const part of cue.parts) {
            part.start = position;
            position += (cue.end - cue.start) * lyricWordWeight(part.word) / weight;
          }
          for (let i = 0; i < cue.parts.length; i++) {
            cue.parts[i].end = Math.min(cue.end, cue.parts[i + 1]?.start ?? cue.end);
          }
        }
        result.timing = "Audio estimate \xB7 untimed lyrics";
        return { changed: true, diagnosis, estimated: true };
      }
      let changed = false;
      for (let i = 0; i < words.length; i++) {
        if (!suspect.has(i)) continue;
        const first = i;
        while (suspect.has(i + 1)) i++;
        const last = i, previous = words[first - 1]?.part, next = words[last + 1]?.part;
        if (!previous || !next) continue;
        const priorStep = first > 1 ? previous.start - words[first - 2].part.start : 0.5;
        const left = previous ? previous.start + Math.min(0.55, Math.max(0.15, priorStep * 0.65)) : 0;
        const right = Math.min(duration, next?.start ?? duration);
        if (!Number.isFinite(left) || right - left < (last - first + 1) * 0.09) continue;
        const groups = [];
        for (let j = first; j <= last; j++) {
          const item = words[j];
          if (groups.at(-1)?.cue !== item.cue) groups.push({ cue: item.cue, parts: [], weight: 0 });
          const group = groups.at(-1);
          group.parts.push(item.part);
          group.weight += lyricWordWeight(item.part.word);
        }
        const total = groups.reduce((sum, group) => sum + group.weight, 0) + (groups.length - 1) * 1.7;
        const unit = (right - left) / total;
        let weight = 0;
        for (const [index, group] of groups.entries()) {
          const target = left + weight * unit;
          const minimum = index ? groups[index - 1].start + 0.12 : left;
          const maximum = right - (groups.length - index) * 0.15;
          const onset = index ? profile.phraseOnset?.(target, Math.min(1.6, (right - left) * 0.15), minimum, maximum) : target;
          group.start = Math.max(minimum, Math.min(maximum, onset ?? target));
          weight += group.weight + 1.7;
        }
        for (const [index, group] of groups.entries()) {
          const stop = groups[index + 1]?.start ?? right;
          const limit = stop - (index + 1 < groups.length ? Math.min(0.45, (stop - group.start) * 0.15) : 0);
          const expected = Math.min(limit, group.start + group.weight * unit);
          const end = Math.max(group.start + group.parts.length * 0.09, Math.min(
            limit,
            profile.phraseEnd?.(expected, 0.45, group.start + group.parts.length * 0.09, limit) ?? expected
          ));
          const rate = (end - group.start) / group.weight;
          let offset = 0;
          for (const [j, part] of group.parts.entries()) {
            const target = group.start + offset * rate;
            const previousStart = group.parts[j - 1]?.start ?? group.start - 0.1;
            const at = j ? nearestAttack(profile.onsets, target, Math.min(0.16, rate * 0.25)) : target;
            part.start = Math.max(previousStart + 0.03, Math.min(end - 0.03, at));
            part.fixed = false;
            offset += lyricWordWeight(part.word);
          }
          for (const [j, part] of group.parts.entries()) part.end = group.parts[j + 1]?.start ?? end;
          group.cue.start = group.cue.parts[0].start;
          group.cue.end = group.cue.parts.at(-1).end ?? group.cue.end;
          changed = true;
        }
      }
      if (changed) result.timing = "Audio repair \xB7 estimated";
      else if (result.estimated) {
        changed = true;
        result.timing = "Audio estimate \xB7 line anchors kept";
      } else if (diagnosis.gaps.length) result.timing = "Timing gaps checked \xB7 supplied anchors kept";
      return { changed, diagnosis, estimated: changed };
    }
    async function lyricRepairKey(file2, text, gapSeconds) {
      if (!globalThis.crypto?.subtle) return null;
      const hex = (bytes) => Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, "0")).join("");
      const [audioHash, textHash] = await Promise.all([
        file2.arrayBuffer().then((bytes) => crypto.subtle.digest("SHA-256", bytes)),
        crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
      ]);
      return `${LYRIC_REPAIR_VERSION}:${gapSeconds}:${hex(audioHash)}:${hex(textHash)}`;
    }
    ;
    let playerDatabase;
    function openPlayerDatabase() {
      playerDatabase ??= new Promise((resolve, reject) => {
        const request = indexedDB.open("grand-music-player", 2);
        request.onupgradeneeded = () => {
          for (const name of ["songs", "lyric-timing"]) {
            if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name, { keyPath: "key" });
          }
        };
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => db.close();
          resolve(db);
        };
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error("Close other player tabs to enable the timing cache."));
      });
      return playerDatabase;
    }
    async function timingCache(mode, key, record) {
      if (!key) return null;
      const db = await openPlayerDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction("lyric-timing", mode), store = transaction.objectStore("lyric-timing");
        const request = record ? store.put(record) : store.get(key);
        transaction.oncomplete = () => resolve(record ?? request.result ?? null);
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
    }
    function validTimingCache(record, duration) {
      if (record?.version !== LYRIC_REPAIR_VERSION || !Array.isArray(record.cues) || !record.cues.length) return false;
      let previous = -Infinity;
      for (const cue of record.cues) {
        if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < previous || cue.start < 0 || cue.end < cue.start || cue.end > duration + 0.01 || !cue.parts?.length) return false;
        let wordStart = cue.start;
        for (const part of cue.parts) {
          if (typeof part.word !== "string" || !Number.isFinite(part.start) || part.start < wordStart || part.start < cue.start || part.start > cue.end) return false;
          if (part.end !== void 0 && (!Number.isFinite(part.end) || part.end < part.start || part.end > cue.end)) return false;
          wordStart = part.start;
        }
        previous = cue.start;
      }
      return true;
    }
    ;
    function whisperWorker() {
      let recognizer, backend;
      async function loadModel(device) {
        self.postMessage({ status: "Loading English Whisper \xB7 " + device.toUpperCase() });
        const { pipeline, env: env2 } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js");
        env2.allowLocalModels = false;
        env2.backends.onnx.wasm.numThreads = 1;
        backend = device;
        recognizer = await pipeline("automatic-speech-recognition", "onnx-community/whisper-tiny.en_timestamped", {
          device,
          dtype: device === "webgpu" ? { encoder_model: "fp32", decoder_model_merged: "q4" } : "q8"
        });
      }
      async function recognize(input) {
        const options = { return_timestamps: "word", chunk_length_s: 30, stride_length_s: 5 };
        try {
          if (!recognizer) await loadModel(navigator.gpu && await navigator.gpu.requestAdapter() ? "webgpu" : "wasm");
          return await recognizer(input, options);
        } catch (error) {
          if (backend === "wasm") throw error;
          await recognizer?.dispose().catch(() => {
          });
          await loadModel("wasm");
          return recognizer(input, options);
        }
      }
      self.onmessage = async ({ data: samples }) => {
        try {
          const rate = 16e3;
          const duration = samples.length / rate;
          for (let from = 0; from < duration; from += 20) {
            const to = Math.min(duration, from + 20);
            const base = Math.max(0, from - 5);
            const input = samples.subarray(base * rate, Math.min(samples.length, (from + 25) * rate));
            const words = [];
            if (input.some((value) => Math.abs(value) > 1e-3)) {
              const result = await recognize(input);
              for (const chunk of result.chunks || []) {
                const [begin, finish] = chunk.timestamp || [];
                if (!Number.isFinite(begin) || !chunk.text.trim()) continue;
                const start = base + begin;
                const end = Math.min(duration, Number.isFinite(finish) && finish > begin ? base + finish : start + 0.3);
                if (start >= from && start < to) words.push({ word: chunk.text.trim(), start, end });
              }
            }
            self.postMessage({ words, seconds: to, duration, backend, done: to === duration });
          }
        } catch (error) {
          self.postMessage({ error: String(error) });
        }
      };
    }
    function setupTranscription(apply) {
      const button = byId("scanVocals");
      const status = byId("scanStatus");
      let worker, job;
      window2.addEventListener("pagehide", () => {
        if (!job) {
          worker?.terminate();
          worker = null;
        }
      });
      function stop(message = "") {
        if (job) {
          worker?.terminate();
          worker = job = null;
        }
        status.textContent = message;
        button.textContent = "Scan vocals";
      }
      function failed(error) {
        console.warn("Local transcription unavailable", error);
        if (job) apply(job.track, null, false);
        stop("Scan failed. Check the model download or open a timed lyrics file.");
      }
      function createWorker() {
        const url = URL.createObjectURL(new Blob(["(" + whisperWorker.toString() + ")()"], { type: "text/javascript" }));
        try {
          const background = new Worker(url);
          background.onerror = (event) => {
            if (background === worker) failed(event.message);
          };
          background.onmessage = ({ data }) => {
            if (background !== worker || !job) return;
            if (data.error) return failed(data.error);
            if (data.status) {
              status.textContent = data.status;
              return;
            }
            for (const part of data.words) {
              const last = job.parts.at(-1);
              if (last && part.start <= last.start) continue;
              if (last) last.end = Math.min(last.end, part.start);
              job.parts.push(part);
            }
            const { parts, track } = job;
            if (parts.length) apply(track, parts, data.done);
            if (data.done) {
              job = null;
              button.textContent = "Scan vocals";
              status.textContent = parts.length ? parts.length + " words detected \xB7 " + data.backend.toUpperCase() : "No words detected.";
            } else {
              status.textContent = "Scanned " + clock(data.seconds) + " of " + clock(data.duration);
            }
          };
          return background;
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      async function start(track) {
        if (!track || job) return;
        if (track.file.size > 64 * 1024 * 1024) {
          status.textContent = "Local scanning supports up to 15 minutes and 64 MiB.";
          return;
        }
        const pending = job = { track, parts: [] };
        button.textContent = "Cancel scan";
        status.textContent = "Reading audio locally\u2026";
        try {
          const decoder = new OfflineAudioContext(1, 1, 16e3);
          const buffer = await decoder.decodeAudioData(await track.file.arrayBuffer());
          if (job !== pending) return;
          if (buffer.duration > 900) return stop("Local scanning supports up to 15 minutes.");
          const mono = buffer.getChannelData(0);
          if (buffer.numberOfChannels > 1) {
            const right = buffer.getChannelData(1);
            for (let i = 0; i < mono.length; i++) mono[i] = (mono[i] + right[i]) * 0.5;
          }
          worker ??= createWorker();
          status.textContent = "Detecting English words\u2026";
          worker.postMessage(mono, [mono.buffer]);
        } catch (error) {
          if (job === pending) failed(error);
        }
      }
      return { start, stop, get busy() {
        return !!job;
      } };
    }
    function vocalCues(parts) {
      const cues = [];
      for (const part of parts) {
        let cue = cues.at(-1);
        if (!cue || cue.parts.length >= 7 || part.start - cue.end > 0.65 || /[.!?]$/.test(cue.parts.at(-1).word)) {
          cue = { start: part.start, parts: [] };
          cues.push(cue);
        }
        cue.parts.push({ ...part, word: (cue.parts.length ? " " : "") + part.word });
        cue.end = part.end;
      }
      return cues;
    }
    ;
    function setupTracks({ audio: audio2, openTrack: openTrack2, setCover: setCover2, title: title2 }) {
      const get = (id) => document2.getElementById(id);
      const storage = window2.grandPlayerPreferences || localStorage;
      const words = get("words");
      const message = get("message");
      let current, cues = [], last = -1, lastWord = -1;
      let source = "", mapping, mappedDuration;
      let detected, needsTiming = false;
      let started = false, attempted = false;
      const isMP3 = (track) => /[.]mp3$/i.test(track?.file.name || "");
      const repairToggle = get("repairTiming"), gapInput = get("repairGap"), repairStatus = get("repairStatus");
      const lyricsEnabled = () => get("placement").value !== "off";
      const gapLimit = () => Math.max(3, Math.min(60, Number(gapInput.value) || 10));
      try {
        repairToggle.checked = storage.getItem("grand-player-repair-timing") !== "false";
        gapInput.value = storage.getItem("grand-player-repair-gap") || "10";
        const placement2 = get("placement"), saved = storage.getItem("grand-player-lyric-placement");
        if ([...placement2.options].some((option) => option.value === saved && !option.disabled)) placement2.value = saved;
      } catch {
      }
      async function prepareRepair(pending, text, duration) {
        try {
          pending.key = await lyricRepairKey(current.file, text, gapLimit()).catch(() => null);
          if (pending !== mapping || !lyricsEnabled()) return;
          const stored = await timingCache("readonly", pending.key).catch(() => null);
          if (pending !== mapping || !lyricsEnabled()) return;
          if (validTimingCache(stored, duration)) {
            pending.cache = stored;
          } else {
            repairStatus.textContent = "Analysing local audio structure\u2026";
            pending.profile = await scanSong(current.file);
          }
          if (pending !== mapping || !lyricsEnabled()) return;
          if (!pending.cache && !pending.profile) repairStatus.textContent = "Audio timing unavailable; original timing kept.";
          readLyrics(source, detected);
        } catch {
          if (pending === mapping) repairStatus.textContent = "Could not analyse timing; original timing kept.";
        }
      }
      function readLyrics(text = "", transcript = current?.transcript) {
        source = text;
        detected = transcript;
        const duration = audio2.duration;
        mappedDuration = duration;
        const signature = text + "\0" + duration + "\0" + gapLimit();
        if (mapping && mapping.signature !== signature) mapping = null;
        const result = mapLyrics(text, duration, mapping?.profile);
        const diagnosis = inspectLyricTiming(result, duration, gapLimit());
        const canRepair = lyricsEnabled() && repairToggle.checked && text.trim() && Number.isFinite(duration) && duration > 0 && duration <= 900;
        if (canRepair && mapping?.cache) {
          result.cues = structuredClone(mapping.cache.cues);
          result.timing = mapping.cache.timing;
          repairStatus.textContent = "Saved audio timing loaded from this browser.";
        } else if (canRepair && mapping?.profile) {
          const repair = repairLyricTiming(result, mapping.profile, duration, gapLimit());
          repairStatus.textContent = repair.changed ? "Timing repaired from audio \xB7 estimated" : diagnosis.gaps.length ? "Long gaps analysed; plausible supplied timing kept." : "Timing checked.";
          if ((repair.changed || diagnosis.gaps.length) && !mapping.saved) {
            const pending = mapping;
            pending.saved = true;
            const record = { key: pending.key, version: LYRIC_REPAIR_VERSION, timing: result.timing, cues: structuredClone(result.cues), updatedAt: Date.now() };
            if (validTimingCache(record, duration) && pending.key) timingCache("readwrite", pending.key, record).then(() => {
              if (pending === mapping && lyricsEnabled()) repairStatus.textContent = repair.changed ? "Audio timing repaired and saved in this browser \xB7 estimated" : "Timing check saved in this browser; supplied anchors kept.";
            }).catch(() => {
              if (pending === mapping) repairStatus.textContent = "Timing repaired for this session; browser storage unavailable.";
            });
          }
        }
        needsTiming = !text.trim() || result.untimed || result.estimated;
        if (transcript?.length && !mapping?.cache && !mapping?.profile) {
          if (!text.trim()) {
            result.cues = vocalCues(transcript);
            result.timing = "Whisper \xB7 English";
          } else if (needsTiming && Number.isFinite(duration) && duration > 0) {
            const matched = alignLyrics(result, transcript, duration, transcript === current?.transcript);
            if (!matched) result.timing = "Estimated \xB7 no match";
          }
        }
        cues = result.cues;
        const fullText = cues.length ? cues.map((cue) => cue.parts.map((part) => part.word).join("").trim()).filter(Boolean).join("\n") : text.trim();
        if (get("lyricText").value !== fullText) get("lyricText").value = fullText;
        last = -1;
        words.replaceChildren();
        get("timing").textContent = result.timing;
        plain = cues.length ? "" : text;
        if (!cues.length) words.textContent = plain || "Add an LRC, VTT, SRT or text file to this track.";
        words.scrollTop = 0;
        displayLyrics();
        if (!recognizer.busy) scan.textContent = text.trim() ? "Repair timing" : "Scan vocals";
        updateLyricActions();
        if (canRepair && diagnosis.needed && current && !mapping) {
          repairStatus.textContent = "Checking saved timing\u2026";
          const pending = mapping = { signature };
          prepareRepair(pending, text, duration);
        } else if (!canRepair) {
          repairStatus.textContent = lyricsEnabled() ? "" : "Lyrics off; audio analysis disabled.";
        }
      }
      audio2.addEventListener("durationchange", () => {
        if (source && Number.isFinite(audio2.duration) && audio2.duration !== mappedDuration) readLyrics(source, detected);
      });
      function cueAt(t) {
        let low = 0, high = cues.length;
        while (low < high) {
          const mid = low + high >> 1;
          if (cues[mid].start <= t) low = mid + 1;
          else high = mid;
        }
        const cue = cues[low - 1];
        if (!cue || t >= cue.end) return -1;
        if (cue.parts[0]?.end !== void 0) {
          const i = cue.parts.findLastIndex((part) => part.start <= t);
          if (i < 0) return -1;
          const end = cue.parts[i].end;
          const next = cue.parts[i + 1]?.start ?? cue.end;
          if (t >= end && next - end > 0.65) return -1;
        }
        return low - 1;
      }
      let delayMs = 0;
      function offsetKey() {
        return "grand-player-lyrics:" + current.key;
      }
      function adjust(value, save = true) {
        delayMs = Number.isFinite(value) ? Math.max(-6e4, Math.min(6e4, Math.round(value))) : 0;
        get("lyricOffset").textContent = (delayMs > 0 ? "+" : "") + delayMs + " ms";
        if (current && save) {
          try {
            if (delayMs) storage.setItem(offsetKey(), String(delayMs));
            else storage.removeItem(offsetKey());
          } catch {
          }
        }
        sync();
      }
      get("earlier").onclick = () => adjust(delayMs - 100);
      get("later").onclick = () => adjust(delayMs + 100);
      get("resetOffset").onclick = () => adjust(0);
      function lyricTime(seconds) {
        return seconds - delayMs / 1e3;
      }
      function lyricStart(t) {
        const time = lyricTime(t);
        const cue = cues[cueAt(time)];
        return cue && time >= cue.start && time < cue.end ? cue.start : null;
      }
      function lyricAt(t) {
        if (!cues.length) return "";
        const cue = cues[cueAt(lyricTime(t))];
        return cue ? cue.parts.map((part) => part.word).join("") : "";
      }
      const placement = get("placement");
      const placementSettings = get("placementSettings");
      get("configureLyrics").onclick = () => get("lyricSettings").showModal();
      placementSettings.onchange = () => {
        placement.value = placementSettings.value;
        placement.dispatchEvent(new Event("change"));
      };
      const bar = get("lyricBar"), popup = get("floatingLyrics"), line = get("floatingLine"), stageText = get("showLine");
      const frameButton = get("ghost");
      let mirror, plain = "", spans = [], stageSpans = [], painted = -1, displayState = "", previewingLyrics = false;
      document2.addEventListener("lyricpreviewchange", (event) => {
        previewingLyrics = event.detail === true;
        stageSpans = [];
        if (previewingLyrics && mirror === stageText) mirror = null;
      });
      const displayMode = () => [placement.value, get("fullShow").checked && !get("fullShow").disabled, document2.body.classList.contains("showtime"), document2.body.classList.contains("word-fireworks"), document2.body.classList.contains("visualizations-on")].join(":");
      function displayLyrics() {
        const fullscreen = document2.body.classList.contains("visualizations-on") || document2.body.classList.contains("showtime") || get("fullShow").checked && !get("fullShow").disabled;
        const stageOption = placement.querySelector("[value=stage]");
        stageOption.disabled = !fullscreen;
        if (!fullscreen && placement.value === "stage") placement.value = "bar";
        placementSettings.replaceChildren(...[...placement.options].map((option) => option.cloneNode(true)));
        placementSettings.value = placement.value;
        displayState = displayMode();
        bar.hidden = placement.value !== "bar";
        popup.hidden = placement.value !== "window";
        const wordEffects = document2.body.classList.contains("word-fireworks") && lyricsEnabled();
        stageText.hidden = !previewingLyrics && !wordEffects && !(fullscreen && lyricsEnabled());
        mirror = !bar.hidden ? bar : !popup.hidden ? line : !stageText.hidden ? stageText : null;
        if (previewingLyrics && mirror === stageText) mirror = null;
        for (const output of [bar, line, stageText]) if (output !== stageText || !previewingLyrics) output.replaceChildren();
        if (mirror && !cues.length) {
          mirror.textContent = plain || "";
          mirror.scrollTop = 0;
        }
        painted = lastWord = -1;
        spans = [];
        stageSpans = [];
        sync();
      }
      document2.addEventListener("effectschange", () => {
        if (displayState !== displayMode()) displayLyrics();
      });
      document2.addEventListener("lyricdisplayrefresh", displayLyrics);
      placement.onchange = () => {
        try {
          storage.setItem("grand-player-lyric-placement", placement.value);
        } catch {
        }
        if (!lyricsEnabled()) {
          mapping = null;
          cancelScan();
        }
        readLyrics(source, detected);
        document2.dispatchEvent(new Event("lyricvisibilitychange"));
      };
      repairToggle.onchange = gapInput.onchange = () => {
        gapInput.value = String(gapLimit());
        try {
          storage.setItem("grand-player-repair-timing", String(repairToggle.checked));
          storage.setItem("grand-player-repair-gap", gapInput.value);
        } catch {
        }
        mapping = null;
        readLyrics(source, detected);
      };
      get("closeLyrics").onclick = () => {
        placement.value = "bar";
        displayLyrics();
      };
      frameButton.onclick = () => {
        const faded = popup.classList.toggle("ghost");
        frameButton.setAttribute("aria-pressed", String(faded));
        frameButton.title = faded ? "Restore frame" : "Fade lyrics frame";
        frameButton.setAttribute("aria-label", frameButton.title);
      };
      function contextLine(cue) {
        const row = document2.createElement("div");
        row.className = "lyric-context";
        row.textContent = cue.parts.map((part) => part.word).join("").trim();
        return row;
      }
      function sync() {
        if (!cues.length) return;
        const time = lyricTime(audio2.currentTime);
        const index = cueAt(time);
        if (index !== last) {
          lastWord = -1;
          last = index;
          words.replaceChildren();
          if (index >= 0) {
            const row = document2.createElement("div");
            row.className = "current";
            row.dataset.end = cues[index].end + delayMs / 1e3;
            row.dataset.cueStart = cues[index].start + delayMs / 1e3;
            for (const part of cues[index].parts) {
              const span = document2.createElement("span");
              span.textContent = part.word;
              span.dataset.time = part.start;
              span.tabIndex = 0;
              span.setAttribute("role", "button");
              span.title = "Seek to " + clock(part.start);
              row.append(span);
            }
            words.append(row);
            words.scrollTop = 0;
          }
        }
        if ((mirror || !stageText.hidden) && painted !== index) {
          painted = index;
          mirror?.replaceChildren();
          if (mirror !== stageText && !previewingLyrics) stageText.replaceChildren();
          spans = [];
          stageSpans = [];
          if (index >= 0) {
            const row = words.querySelector(".current").cloneNode(true);
            if (mirror) {
              mirror.append(row);
              spans = [...row.children];
              mirror.scrollTop = 0;
            }
            if (!stageText.hidden && mirror !== stageText && !previewingLyrics) {
              const stageRow = row.cloneNode(true);
              stageText.append(stageRow);
              stageSpans = [...stageRow.children];
            }
          }
        }
        if (index < 0) return;
        const parts = cues[index].parts;
        const singing = parts.findLastIndex((part) => part.start <= time && (part.end === void 0 || time < part.end));
        if (singing === lastWord) return;
        lastWord = singing;
        for (const targets of [words.querySelector(".current").children, spans, stageSpans]) {
          for (const span2 of targets) span2.classList.remove("lit", "sing");
          const span = targets[singing];
          if (!span) continue;
          span.classList.add("lit", "sing");
          const owner = span.closest(".synced,#words");
          if (!owner?.clientHeight) continue;
          owner.scrollTop = span.offsetTop - (owner.clientHeight - span.offsetHeight) / 2;
        }
      }
      function seekWord(event) {
        const word = event.target.closest("[data-time]");
        if (!word || !Number.isFinite(audio2.duration)) return;
        event.preventDefault();
        audio2.currentTime = Math.max(0, Math.min(audio2.duration, Number(word.dataset.time) + delayMs / 1e3));
      }
      for (const output of [words, bar, line, stageText]) {
        output.addEventListener("click", seekWord);
        output.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") seekWord(event);
        });
      }
      const auto = get("autoScan");
      const scan = get("scanVocals");
      const recognizer = setupTranscription((track, parts, done) => {
        if (current !== track) return;
        if (done) track.transcript = parts;
        readLyrics(track.lyrics, parts || track.transcript);
      });
      function updateLyricActions() {
        const button = get("generateLyrics"), hasLyrics = !!get("lyricText").value.trim();
        button.hidden = hasLyrics && !recognizer.busy;
        button.disabled = scan.disabled;
        button.textContent = recognizer.busy ? "Cancel generation" : "Generate lyrics";
        const status = get("generateStatus");
        status.hidden = button.hidden;
        status.textContent = get("scanStatus").textContent;
      }
      get("generateLyrics").onclick = () => {
        if (!lyricsEnabled()) {
          placement.value = "bar";
          placement.dispatchEvent(new Event("change"));
        }
        scan.click();
        updateLyricActions();
      };
      const scanObserver = new MutationObserver(updateLyricActions);
      scanObserver.observe(scan, { attributes: true, attributeFilter: ["disabled"], childList: true, subtree: true, characterData: true });
      scanObserver.observe(get("scanStatus"), { childList: true, subtree: true, characterData: true });
      updateLyricActions();
      function cancelScan() {
        if (recognizer.busy) {
          recognizer.stop("Scan cancelled.");
          readLyrics(current?.lyrics);
        }
      }
      audio2.addEventListener("playing", () => {
        started = true;
        if (current && !attempted) scanIfNeeded(current);
      });
      function scanIfNeeded(track) {
        if (track.lyrics === void 0 || auto.value === "during" && !started) return;
        if (track === current && lyricsEnabled() && !source.trim() && auto.value !== "manual" && needsTiming && !track.transcript && /[.]mp3$/i.test(track.file.name)) {
          attempted = true;
          get("timing").textContent = "Scanning vocals";
          recognizer.start(track);
        }
      }
      scan.onclick = () => {
        if (recognizer.busy) cancelScan();
        else if (current && source.trim()) {
          repairToggle.checked = true;
          mapping = null;
          readLyrics(source, detected);
        } else if (current && lyricsEnabled()) {
          attempted = true;
          recognizer.start(current);
        }
      };
      auto.onchange = () => {
        if (auto.value === "manual") {
          cancelScan();
          readLyrics(current?.lyrics);
        } else if (current && !scan.disabled) scanIfNeeded(current);
      };
      get("lyrics").ontoggle = () => {
        if (get("lyrics").open) sync();
      };
      displayLyrics();
      audio2.addEventListener("timeupdate", sync);
      get("addText").onclick = () => get("textFile").click();
      get("textFile").onchange = async (event) => {
        const [file2] = event.target.files;
        event.target.value = "";
        if (!file2) return;
        if (file2.size > 512 * 1024) {
          get("timing").textContent = "512 KB maximum";
          return;
        }
        const track = current;
        const text = await file2.text();
        if (current !== track) return;
        recognizer.stop();
        if (track) track.lyrics = text;
        readLyrics(text);
        if (track) scanIfNeeded(track);
      };
      function art(blob) {
        if (current) current.cover = blob;
        setCover2(blob);
      }
      get("uploadArt").onclick = get("chooseArt").onclick = () => get("art").click();
      get("art").onchange = (event) => {
        const [image] = event.target.files;
        event.target.value = "";
        if (image) art(image);
      };
      get("clearArt").onclick = () => art(null);
      function select(item) {
        const { file: file2, saved, sidecar } = item;
        recognizer.stop("English \xB7 Local processing \xB7 First use downloads Whisper");
        scan.disabled = true;
        mapping = null;
        item.track ??= saved || { file: file2, key: file2.name + ":" + file2.size + ":" + file2.lastModified };
        started = attempted = false;
        const track = current = item.track;
        if (item.cover !== void 0 && track.cover === void 0) track.cover = item.cover;
        if (item.url && sidecar) get("scanStatus").textContent = "Word timing from the song\u2019s LRC file";
        if (item.info) track.info = item.info;
        if (item.title) track.songTitle = item.title;
        let savedDelay = 0;
        try {
          savedDelay = Number(storage.getItem(offsetKey()));
        } catch {
        }
        adjust(savedDelay, false);
        if (track.transcript) get("scanStatus").textContent = track.transcript.length + " words detected";
        get("save").disabled = true;
        message.textContent = saved ? "Playing a saved copy." : "Save this file in this browser.";
        readLyrics(track.lyrics);
        if (track.lyrics !== void 0) scanIfNeeded(track);
        if (track.cover !== void 0) setCover2(track.cover);
        if (sidecar && !track.transcript && track.lyrics === void 0) {
          sidecar.text().then((text) => {
            if (track !== current || track.lyrics !== void 0 || track.transcript || !text.trim()) return;
            recognizer.stop();
            track.lyrics = text;
            readLyrics(text);
            scanIfNeeded(track);
          }).catch(() => {
            if (track === current) message.textContent = "Unable to read the lyrics file.";
          });
        }
        function noTags() {
          if (current !== track || sidecar || track.lyrics !== void 0) return;
          track.lyrics = "";
          scanIfNeeded(track);
        }
        if (!window2.jsmediatags) {
          noTags();
          return;
        }
        const fields = ["title", "artist", "picture", "lyrics", "SYLT"];
        new jsmediatags.Reader(file2).setTagsToRead(fields).read({
          onSuccess({ tags }) {
            if (track !== current) return;
            if (tags.title && !item.title) track.songTitle = String(tags.title);
            if (item.title || tags.title) title2.textContent = [track.songTitle, tags.artist].filter(Boolean).join(" \u2014 ");
            if (track.cover === void 0 && tags.picture?.data) {
              art(new Blob([new Uint8Array(tags.picture.data)], { type: tags.picture.format }));
            }
            if (sidecar || track.transcript || track.lyrics !== void 0) return;
            const embedded = tags.lyrics?.lyrics || tags.lyrics;
            const text = typeof embedded === "string" ? embedded : "";
            track.lyrics = text;
            readLyrics(text);
            if (tags.SYLT && file2.size && !/<(?:\d+:)?\d+:\d+/.test(track.lyrics)) {
              syncedLyrics(file2).then((timed) => {
                if (current !== track || track.lyrics !== text || track.transcript) return;
                if (!timed) return scanIfNeeded(track);
                recognizer.stop();
                track.lyrics = timed;
                readLyrics(timed);
              }).catch(() => scanIfNeeded(track));
            } else scanIfNeeded(track);
          },
          onError: noTags
        });
      }
      function store(mode, operation) {
        return openPlayerDatabase().then((db) => new Promise((resolve, reject) => {
          const tx = db.transaction("songs", mode);
          const request = operation(tx.objectStore("songs"));
          tx.oncomplete = () => resolve(request.result);
          tx.onabort = () => reject(tx.error);
        }));
      }
      async function list() {
        try {
          const keys = await store("readonly", (songs2) => songs2.getAllKeys());
          get("savedCount").textContent = keys.length;
          get("tracks").replaceChildren();
          for (const key of keys) {
            const row = document2.createElement("li");
            const load = document2.createElement("button");
            load.textContent = key.replace(/:\d+:\d+$/, "");
            load.onclick = async () => {
              const song = await store("readonly", (songs2) => songs2.get(key)).catch(() => null);
              if (song) openTrack2(song.file, song);
              else message.textContent = "Saved file unavailable.";
            };
            const remove = document2.createElement("button");
            remove.textContent = "Remove";
            remove.setAttribute("aria-label", "Remove saved copy of " + load.textContent);
            remove.onclick = async () => {
              try {
                await store("readwrite", (songs2) => songs2.delete(key));
                message.textContent = "Saved copy removed.";
                await list();
              } catch {
                message.textContent = "Unable to remove this copy.";
              }
            };
            row.append(load, remove);
            get("tracks").append(row);
          }
        } catch {
          message.textContent = "Storage unavailable. Try localhost.";
        }
      }
      get("save").onclick = async () => {
        const item = current;
        if (!item) return;
        get("save").disabled = true;
        try {
          await store("readwrite", (songs2) => songs2.put(item));
          if (item === current) message.textContent = "Saved in this browser.";
          await list();
        } catch {
          message.textContent = "Could not save. Check browser storage space.";
        } finally {
          if (current === item) get("save").disabled = false;
        }
      };
      list();
      const root = document2.documentElement;
      const prefs = {
        skin(input) {
          root.dataset.skin = input.value;
          get("skinName").textContent = input.selectedOptions[0].text;
        },
        textSize(input) {
          root.style.setProperty("--scale", input.value / 100);
        },
        highlight(input) {
          root.style.setProperty("--highlight", input.value);
        }
      };
      for (const [name, apply] of Object.entries(prefs)) {
        const input = get(name);
        const key = "grand-player-" + name;
        try {
          const value = storage.getItem(key);
          if (value && (input.type !== "select-one" || [...input.options].some((o) => o.value === value))) input.value = value;
        } catch {
        }
        input.oninput = () => {
          apply(input);
          try {
            storage.setItem(key, input.value);
          } catch {
          }
        };
        apply(input);
      }
      return {
        select,
        sync,
        lyricAt,
        lyricStart,
        setArtwork(item, blob) {
          if (!item) return;
          if (!Object.hasOwn(item, "originalCover")) item.originalCover = item.track?.cover ?? item.cover ?? null;
          item.cover = blob;
          item.track ??= item.saved || { file: item.file, key: item.file.name + ":" + item.file.size + ":" + item.file.lastModified };
          item.track.cover = blob;
          if (current === item.track) setCover2(blob);
          document2.dispatchEvent(new Event("playerartworkchange"));
        },
        songTitle: () => current?.songTitle || title2.textContent,
        ready(file2) {
          if (current?.file === file2) scan.disabled = get("save").disabled = false;
        },
        failed() {
          recognizer.stop();
          scan.disabled = true;
          mapping = null;
          current = null;
          get("save").disabled = true;
          readLyrics();
          setCover2(null);
        }
      };
    }
    ;
    function movePlayer(element, key = "grand-player-position", afterReset) {
      const handle = element.querySelector("header");
      const storage = window2.grandPlayerPreferences || localStorage;
      let drag, position, suppressClickUntil = 0;
      try {
        const stored = key && JSON.parse(storage.getItem(key));
        if (Number.isFinite(stored?.x) && Number.isFinite(stored?.y)) position = stored;
      } catch {
      }
      function place(point) {
        const x = Math.max(0, Math.min(innerWidth - element.offsetWidth, point.x));
        const y = Math.max(0, Math.min(innerHeight - element.offsetHeight, point.y));
        element.style.left = Math.round(x) + "px";
        element.style.top = Math.round(y) + "px";
        element.classList.add("floating");
        position = { x, y };
        element.dispatchEvent(new Event("playerposition"));
      }
      function remember() {
        if (!key) return;
        try {
          storage.setItem(key, JSON.stringify(position));
        } catch {
        }
      }
      function centre() {
        position = null;
        element.classList.remove("floating");
        element.style.removeProperty("left");
        element.style.removeProperty("top");
        element.dispatchEvent(new Event("playerposition"));
        remember();
        afterReset?.();
      }
      function clamp() {
        if (!position || document2.body.classList.contains("showtime")) return;
        if (document2.body.dataset.playerPlacement === "inline" || document2.body.classList.contains("player-maximized")) return;
        if (element.id === "workspace" && document2.body.classList.contains("minimized")) return;
        place(position);
      }
      function locked() {
        if (element.id === "effectsWindow" && window2.grandVisualizationPlacement?.enabled) return true;
        return element.id !== "floatingLyrics" && (document2.body.dataset.playerPlacement === "inline" || document2.body.classList.contains("showtime") || document2.body.classList.contains("player-maximized") || element.id === "workspace" && document2.body.classList.contains("minimized"));
      }
      element.onpointerdown = (event) => {
        if (locked() || event.isPrimary === false || event.button !== 0) return;
        if (event.target.closest("input,textarea,select,a,[contenteditable=true],.player-dock-panel,#resizeEffects")) return;
        if (event.target.closest("button") && !event.target.closest("#cover")) return;
        const box = element.getBoundingClientRect();
        drag = { id: event.pointerId, x: event.clientX - box.left, y: event.clientY - box.top, startX: event.clientX, startY: event.clientY };
      };
      element.onpointermove = (event) => {
        if (drag?.id !== event.pointerId) return;
        if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
        if (!drag.moved) {
          drag.moved = true;
          handle.setPointerCapture(event.pointerId);
          element.classList.add("player-dragging");
        }
        event.preventDefault();
        place({ x: event.clientX - drag.x, y: event.clientY - drag.y });
        if (element.id === "workspace") window2.playerMaximize?.previewEdge(event.clientX, event.clientY);
      };
      function endDrag(event) {
        if (!drag || event?.pointerId !== void 0 && event.pointerId !== drag.id) return;
        const moved = drag.moved;
        drag = null;
        element.classList.remove("player-dragging");
        if (moved) {
          suppressClickUntil = Date.now() + 350;
          if (position) remember();
        }
        if (element.id === "workspace") window2.playerMaximize?.commitEdge(!moved || event?.type === "pointercancel");
      }
      element.onpointerup = element.onpointercancel = element.onlostpointercapture = handle.onlostpointercapture = endDrag;
      element.addEventListener("click", (event) => {
        if (event.detail && Date.now() < suppressClickUntil) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }, true);
      handle.ondblclick = (event) => {
        if (!event.target.closest("button") && !locked()) centre();
      };
      handle.onkeydown = (event) => {
        if (locked()) return;
        if (event.target !== handle) return;
        if (event.key === "Home") {
          event.preventDefault();
          return centre();
        }
        const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (!direction) return;
        event.preventDefault();
        const box = element.getBoundingClientRect();
        const step = event.shiftKey ? 40 : 10;
        place({ x: box.left + direction[0] * step, y: box.top + direction[1] * step });
        remember();
      };
      window2.addEventListener("resize", clamp);
      new ResizeObserver(clamp).observe(element);
      clamp();
      centre.place = place;
      return centre;
    }
    function setupEffectsWindow(view) {
      const dock = movePlayer(view, null);
      byId("dockEffects").onclick = dock;
      const grip = byId("resizeEffects");
      let drag;
      function resize(width, height) {
        const box = view.getBoundingClientRect();
        const space = innerWidth - box.left - 4;
        view.style.width = Math.max(0, Math.min(width, space)) + "px";
        view.style.height = Math.max(0, Math.min(height, innerHeight - box.top - 4)) + "px";
      }
      grip.onpointerdown = (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, width: view.offsetWidth, height: view.offsetHeight };
        grip.setPointerCapture(event.pointerId);
      };
      grip.onpointermove = (event) => {
        if (event.pointerId !== drag?.id) return;
        resize(drag.width + event.clientX - drag.x, drag.height + event.clientY - drag.y);
      };
      grip.onlostpointercapture = () => {
        drag = null;
      };
      grip.onkeydown = (event) => {
        const step = event.shiftKey ? 48 : 12;
        const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
        if (!delta) return;
        event.preventDefault();
        resize(view.offsetWidth + delta[0], view.offsetHeight + delta[1]);
      };
    }
    function setupFullscreenIdle(workspace, isActive, { revealOnActivity = true } = {}) {
      const main = workspace.querySelector("main");
      let timer, lastPointer, hidden = false;
      function hide() {
        if (!isActive() || document2.hidden) return;
        if (document2.querySelector("dialog[open],:popover-open")) {
          timer = setTimeout2(hide, 5e3);
          return;
        }
        if (main.contains(document2.activeElement)) document2.activeElement.blur();
        hidden = true;
        document2.body.classList.add("controls-idle");
        main.inert = true;
      }
      function refresh() {
        clearTimeout2(timer);
        hidden = false;
        document2.body.classList.remove("controls-idle");
        main.inert = false;
        if (isActive() && !document2.hidden) timer = setTimeout2(hide, 5e3);
      }
      function activity(event) {
        if (!revealOnActivity && (hidden || !main.contains(event.target))) return;
        refresh();
      }
      function pointermove(event) {
        if (Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
          if (lastPointer && lastPointer.x === event.clientX && lastPointer.y === event.clientY) return;
          lastPointer = { x: event.clientX, y: event.clientY };
        }
        activity(event);
      }
      function focusin(event) {
        if (event.target !== document2.body && event.target !== document2.documentElement) activity(event);
      }
      function visibility() {
        clearTimeout2(timer);
        if (document2.hidden) return;
        if (revealOnActivity || !hidden || !isActive()) refresh();
      }
      const events = ["pointerdown", "keydown"];
      document2.addEventListener("pointermove", pointermove, { passive: true });
      document2.addEventListener("focusin", focusin);
      for (const name of events) document2.addEventListener(name, activity, { passive: true });
      document2.addEventListener("visibilitychange", visibility);
      function destroy() {
        clearTimeout2(timer);
        main.inert = false;
        document2.body.classList.remove("controls-idle");
        for (const name of events) document2.removeEventListener(name, activity);
        document2.removeEventListener("pointermove", pointermove);
        document2.removeEventListener("focusin", focusin);
        document2.removeEventListener("visibilitychange", visibility);
        window2.removeEventListener("pagehide", pagehide);
        window2.removeEventListener("pageshow", visibility);
      }
      function pagehide(event) {
        if (event.persisted) clearTimeout2(timer);
        else destroy();
      }
      window2.addEventListener("pagehide", pagehide);
      window2.addEventListener("pageshow", visibility);
      return { refresh, reveal: refresh, destroy };
    }
    function setupSplitView(queue2) {
      const manager = window2.playerMaximize, full = byId("fullShow"), view = byId("effectsWindow");
      for (const button of [byId("expand"), byId("expandEffects")]) {
        button.title = button.ariaLabel = "Maximize player";
        button.onclick = () => manager.choose();
      }
      full.onchange = () => full.checked ? manager.choose() : manager.set(false);
      document2.addEventListener("playerlayoutchange", () => {
        full.checked = manager.active && !full.disabled;
        visuals.scope();
        view.hidden = byId("stage").hidden;
        document2.dispatchEvent(new Event("lyricdisplayrefresh"));
      });
      document2.addEventListener("effectschange", () => {
        view.hidden = byId("stage").hidden;
        full.checked = manager.active && !full.disabled;
        visuals.scope();
      });
      if (typeof setupDisplaySelection === "function") setupDisplaySelection({ player, visuals, status: (message) => {
        byId("displayAccessStatus").textContent = message;
      } });
    }
    ;
    function mountVisualizationPanel() {
      const link = document2.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("../visualization-panel.css?v=player-review-20261231-1", document2.currentScript.src).href;
      document2.head.append(link);
      const template = document2.createElement("template");
      template.innerHTML = `<dialog id="visualizationSettings" class="visualization-panel" aria-labelledby="visualizationHeading">
<header class="visualization-titlebar"><h2 id="visualizationHeading">Visualizations</h2><form method="dialog"><button type="submit" aria-label="Close visualization settings">Close</button></form></header>
<div class="visualization-tabs" role="tablist" aria-label="Visualization settings">
<button id="backgroundTab" type="button" role="tab" aria-selected="true" aria-controls="backgroundSettings">Backgrounds</button>
<button id="fireworksTab" type="button" role="tab" aria-selected="false" aria-controls="fireworkSettings" tabindex="-1">Fireworks</button>
<button id="milkdropTab" type="button" role="tab" aria-selected="false" aria-controls="milkdropSettings" tabindex="-1">MilkDrop</button>
</div>
<section id="visuals" aria-label="Visualization controls"><div class="effects">
<section id="backgroundSettings" role="tabpanel" aria-labelledby="backgroundTab">
<label>Audio engine<select id="backgroundAudioEngine"><option value="auto">Auto \xB7 share MilkDrop when mixed</option><option value="player">Player \xB7 smooth response</option><option value="milkdrop">MilkDrop \xB7 shared accents</option></select></label>
<output id="audioEngineStatus" aria-live="polite"></output>
<label>Render resolution<select id="backgroundResolution"><option value="auto">Auto / native resolution</option><option value="320x240">320 \xD7 240 \xB7 fit screen ratio</option><option value="640x480">640 \xD7 480 \xB7 fit screen ratio</option><option value="800x600">800 \xD7 600 \xB7 fit screen ratio</option><option value="1024x768">1024 \xD7 768 \xB7 fit screen ratio</option><option value="1280x720">1280 \xD7 720 \xB7 fit screen ratio</option><option value="1600x900">1600 \xD7 900 \xB7 fit screen ratio</option><option value="1920x1080">1920 \xD7 1080 \xB7 fit screen ratio</option></select></label>
<output id="renderResolutionInfo" aria-live="polite"></output>
<label><a href="https://travisjmac.github.io/grand-backgrounds-js/" target="_blank" rel="noopener noreferrer">Grand Backgrounds JS \u2197</a>
              <select id="heat">
                <option value="off" selected>Off</option>
                <optgroup label="Presets">
                  <option value="cool">Random \xB7 2 layers (default)</option>
                <option value="mild">Random \xB7 3 layers</option>
                <option value="medium">Random \xB7 4 layers</option>
                <option value="hot">Random \xB7 5 layers</option>
                <option value="insane">Random \xB7 1 layer</option>
                </optgroup>
                <option value="custom" hidden disabled>Custom scene</option>
              </select>
            </label>
<div class="visualization-actions" role="group" aria-label="Background actions"><button id="previousBackground" type="button">Previous shader \xB7 [</button><button id="nextBackground" type="button">Next shader \xB7 ]</button><button id="randomLayers" type="button">Randomize layers \xB7 {</button><button id="cycleLayers" type="button">1 layer \xB7 }</button></div>
          <div class="layer-controls">
            <span>Active background layer</span>
            <div class="layer-picker" role="group" aria-label="Select background layer"></div>
            <label>Selected layer shader<select id="layerShader" disabled></select></label>
            <div class="choices layer-appearance">
              <label>Colours<select id="layerPalette" disabled><option value="random" selected>Random</option><option value="ocean">Ocean</option><option value="sunset">Sunset</option><option value="forest">Forest</option><option value="candy">Candy</option><option value="ember">Ember</option><option value="original">Original</option><option value="custom" disabled>Custom colours</option></select></label>
              <label>Blend<select id="layerBlend" disabled><option value="normal">Normal</option><option value="screen">Screen</option><option value="add">Add</option><option value="overlay">Overlay</option><option value="lighten">Lighten</option><option value="multiply">Multiply</option><option value="difference">Difference</option></select></label>
              <label>Transparency <output>0</output><input id="layerTransparency" type="range" min="0" max="100" value="0" disabled></label>
              <label>Morph <output>0</output><input id="layerMorph" type="range" min="0" max="100" value="0" disabled></label>
              <label>Speed <output>18</output><input id="layerSpeed" type="range" min="0" max="100" value="18" disabled></label>
              <label>Density <output>50</output><input id="layerDensity" type="range" min="0" max="100" value="50" disabled></label>
            </div>
            <label>Layer switching<select id="layerSwitch" disabled><option value="hold">Hold this effect</option><option value="timer">Timed</option><option value="beats">On beats</option><option value="both">Timed or on beats</option><option value="moments">Big moments with a time limit</option></select></label>
            <div class="choices layer-intervals">
              <label id="layerEveryLabel">Seconds<input id="layerEvery" type="number" min="3" max="120" value="14" disabled></label>
              <label id="layerBeatsLabel">Beats<input id="layerBeats" type="number" min="1" max="64" value="8" disabled></label>
            </div>
            <output id="layerSchedule"></output>
            <p class="layer-instructions">1\u20135 selects a layer \xB7 Shift + 1\u20136 presets<br>[ / ] changes the selected shader \xB7 ? opens all shortcuts.</p>
          </div>
          <div class="mix">
            <label>Bass <output>60</output><input type="range" id="bass" value="60" aria-label="Bass response"></label>
            <label>Mid <output>30</output><input type="range" id="mid" value="30" aria-label="Mid response"></label>
            <label>Treble <output>20</output><input type="range" id="treble" value="20" aria-label="Treble response"></label>
          </div>
</section>
<section id="milkdropSettings" role="tabpanel" aria-labelledby="milkdropTab" hidden>
<label>Render resolution<select id="milkResolution"></select></label>
<output id="milkPixels"></output>
<p>The selected resolution is the maximum. MilkDrop reduces it automatically when FPS drops and restores it gradually.</p>
<label>Mix<select id="milkMix"><option value="solo">MilkDrop only \xB7 Shift+1</option><option value="blend">MilkDrop 10s / one background 10s \xB7 Shift+2</option><option value="cycle">MilkDrop 12s / two backgrounds 8s \xB7 Shift+3</option></select></label>
<label>MilkDrop preset<select id="milkPreset" disabled></select></label>
<div class="visualization-actions"><button type="button" id="milkRandom" disabled>Random preset</button><button type="button" id="milkStop" disabled>Stop MilkDrop</button></div>
<label>Change presets<select id="milkMode"><option value="manual">Manually</option><option value="timer">On a timer</option><option value="beat">On the beat</option></select></label>
<div class="choices">
<label hidden id="milkSecondsLabel">Seconds between changes<input type="number" id="milkSeconds" min="1" max="600" value="20"></label>
<label hidden id="milkBeatsLabel">Beats between changes<input type="number" id="milkBeats" min="1" max="128" value="8"></label>
<label>Morph duration (seconds)<input type="number" id="milkMorph" min="0" max="30" step=".1" value="2"></label>
<label>Preset order<select id="milkOrder"><option value="random">Random</option><option value="next">In sequence</option></select></label>
</div>
<p id="milkStatus" role="status"></p>
<button id="milkRetry" type="button" hidden>Retry MilkDrop</button>
<p>Shift+2 switches every 10 seconds. Shift+3 shows MilkDrop for 12 seconds and two backgrounds for 8 seconds. Each swap fades for one second, then holds at full brightness. Firework lyrics stay on top. Select a background to switch back.</p>
<p><a href="https://github.com/jberg/butterchurn" target="_blank" rel="noopener">Butterchurn by Jordan Berg</a> \xB7 WebGL 2 \xB7 <a href="https://github.com/jberg/butterchurn-presets" target="_blank" rel="noopener">Preset pack</a></p>
</section>
<section id="fireworkSettings" role="tabpanel" aria-labelledby="fireworksTab" hidden>
<label>Lyric rendering<select id="lyricRendering"><option value="dissolve">Dissolving firework lyrics</option><option value="standard">Standard lyrics</option><option value="off">Lyrics off</option></select></label>
<label><a href="https://travisjmac.github.io/grand-fireworks-js/" target="_blank" rel="noopener noreferrer">Grand Fireworks JS \u2197</a>
              <select id="showPreset">
                <option value="off" selected>Off</option>
                <option value="classy">Cinematic</option>
                <option value="lyrics">Lyrics only</option>
                <option value="slow">Slow Burn</option>
                <option value="beat">Beat Drop</option>
                <option value="show">The Real Show</option>
                <option value="crazy">Crazy</option>
                <option value="insane">Insane \xB7 Shift+6</option>
              </select>
            </label>          <div id="tweaks">
            <div class="choices">
              <label>Fireworks style<select id="fireStyle"></select></label>
              <label>Firework shape<select id="shell"><option value="mixed">Mixed</option></select></label>
              <label>Timing<select id="bursts">
                <option value="none">Off</option><option value="auto" selected>Follow song</option>
                <option value="barrage">Continuous barrage</option><option value="1">Every beat</option><option value="2">Every 2 beats</option>
                <option value="4">Every 4 beats</option><option value="8">Every 8 beats</option>
                <option value="timer">Every 8 seconds</option>
              </select></label>
              <label>Text fireworks<select id="captions">
                <option value="both">Title &amp; lyrics</option><option value="title">Title only</option>
                <option value="lyrics">Lyrics only</option><option value="off">Off</option>
              </select></label>
              <label>Burst size <output></output><input type="range" id="radius" min="60" max="360" step="10" value="180"></label>
              <label>Bursts per launch <output></output><input type="range" id="cluster" min="1" max="5" value="1"></label>
              <label>Lyric fireworks timing<select id="wordGap"><option value="every">Every line</option><option value="8">Every 8 seconds</option><option value="16" selected>Every 16 seconds</option><option value="24">Every 24 seconds</option><option value="32">Every 32 seconds</option></select></label>
            </div>
</div>
<button id="grandFinale" type="button" title="Grand Finale with a ten-second cooldown" disabled>Grand Finale</button>
</section>
<p id="performanceNote" role="status"></p><button id="retryQuality" type="button" hidden>Retry full quality</button>
<div class="visualization-actions" role="group" aria-label="Background presets and mixes"><button id="nextVisualization" type="button">Next background preset \xB7 /</button><button id="randomVisualization" type="button">Random background mix \xB7 Backslash</button></div>
<label class="stageChoice"><input id="fullShow" type="checkbox" disabled> Maximize player</label>
<button id="chooseDisplay" type="button" hidden>Choose full-screen display</button><button id="stopDisplays" type="button" hidden>Close all display windows</button><p id="displayAccessStatus" role="status"></p><p id="effectNote" role="status"></p>
<footer><button hidden id="customize" type="button" aria-expanded="true" aria-controls="tweaks">Customize</button><button id="reset" type="button">Visualizations off</button><button id="preview" type="button">Preview visualizations</button></footer>
</div></section></dialog>`;
      document2.body.append(template.content);
      if (!document2.getElementById("visualizationHud")) {
        const hud = document2.createElement("div");
        hud.id = "visualizationHud";
        hud.innerHTML = '<output id="layerStatus" aria-live="polite">Backgrounds off</output><div class="layer-picker" role="group" aria-label="Select visualizer background layer"></div><p>1\u20135 select \xB7 Shift + 1\u20136 presets<br>[ / ] shader \xB7 ? help</p><output id="layerFeedback" aria-live="polite"></output><span id="fpsStatus"></span>';
        document2.getElementById("effectsWindow").append(hud);
      }
      const dialog = document2.getElementById("visualizationSettings"), sections = ["backgrounds", "fireworks", "milkdrop"], tabs = sections.map((key) => document2.getElementById(key === "backgrounds" ? "backgroundTab" : key + "Tab"));
      let selected = "backgrounds", opener, drag;
      function select(section) {
        selected = sections.includes(section) ? section : "backgrounds";
        document2.getElementById("nextVisualization").parentElement.hidden = selected === "milkdrop";
        document2.getElementById("preview").hidden = selected === "milkdrop";
        if (selected === "milkdrop") window2.grandPlayerEffects?.milkdrop?.start();
        else window2.grandPlayerEffects?.milkdrop?.cancelLoad();
        tabs.forEach((tab, index) => {
          const on = sections[index] === selected;
          tab.setAttribute("aria-selected", String(on));
          tab.tabIndex = on ? 0 : -1;
          document2.getElementById(tab.getAttribute("aria-controls")).hidden = !on;
        });
      }
      function open(section) {
        if (section) select(section);
        if (!dialog.open) {
          opener = document2.activeElement;
          dialog.show();
        }
        clamp();
        tabs[sections.indexOf(selected)].focus({ preventScroll: true });
      }
      function close() {
        if (!dialog.open) return false;
        dialog.close();
        return true;
      }
      tabs.forEach((tab, index) => {
        tab.onclick = () => select(sections[index]);
        tab.onkeydown = (event) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
            select(sections[next]);
            tabs[next].focus();
          }
        };
      });
      dialog.addEventListener("close", () => {
        if (opener?.isConnected) opener.focus({ preventScroll: true });
      });
      dialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      });
      function clamp() {
        if (!dialog.open) return;
        const rect = dialog.getBoundingClientRect();
        if (dialog.style.left) {
          dialog.style.left = Math.max(6, Math.min(innerWidth - rect.width - 6, rect.left)) + "px";
          dialog.style.top = Math.max(6, Math.min(innerHeight - rect.height - 6, rect.top)) + "px";
        }
      }
      const header = dialog.querySelector("header");
      header.onpointerdown = (event) => {
        if (event.target.closest("button") || event.button !== 0) return;
        const rect = dialog.getBoundingClientRect();
        drag = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        dialog.style.margin = "0";
        dialog.style.transform = "none";
        dialog.style.left = rect.left + "px";
        dialog.style.top = rect.top + "px";
        header.setPointerCapture(event.pointerId);
        event.preventDefault();
      };
      header.onpointermove = (event) => {
        if (!drag) return;
        dialog.style.left = Math.max(6, Math.min(innerWidth - dialog.offsetWidth - 6, event.clientX - drag.x)) + "px";
        dialog.style.top = Math.max(6, Math.min(innerHeight - dialog.offsetHeight - 6, event.clientY - drag.y)) + "px";
      };
      header.onpointerup = header.onpointercancel = () => {
        drag = null;
      };
      window2.addEventListener("resize", clamp);
      for (const button of document2.querySelectorAll("[data-visualization-configure]")) button.onclick = () => open(button.dataset.visualizationConfigure || void 0);
      return { open, close, select, dialog };
    }
    window2.visualizationPanel = mountVisualizationPanel();
    ;
    function setupVisualizationMenu({ target, actions, ignore = () => false }) {
      let root, origin, levels = [];
      const compact = () => innerWidth < 600 || window2.matchMedia?.("(pointer:coarse)").matches;
      function entries() {
        return typeof actions === "function" ? actions() : actions;
      }
      function hideFrom(depth) {
        for (let index = levels.length - 1; index >= depth; index--) {
          const item = levels.pop();
          if (item.menu.hidePopover) item.menu.hidePopover();
          item.menu.remove();
          if (item.trigger) item.trigger.setAttribute("aria-expanded", "false");
        }
        if (!levels.length) root = null;
        else levels[levels.length - 1].menu.hidden = false;
      }
      function announce() {
        document2.dispatchEvent(new CustomEvent("visualizationmenuchange", { detail: { layers: levels.some((item) => !!item.menu.querySelector('[data-action^="layer-"],[data-action^="mix-"]')) } }));
      }
      function close(restore = false) {
        hideFrom(0);
        announce();
        if (restore && origin?.isConnected) origin.focus({ preventScroll: true });
      }
      function place(menu, x, y) {
        const rect = menu.getBoundingClientRect();
        menu.style.left = Math.max(8, Math.min(innerWidth - rect.width - 8, x)) + "px";
        menu.style.top = Math.max(8, Math.min(innerHeight - rect.height - 8, y)) + "px";
      }
      function build(list, depth, trigger, stacked = false) {
        hideFrom(depth);
        const menu = document2.createElement("div");
        menu.className = "visualization-menu";
        menu.setAttribute("role", "menu");
        menu.setAttribute("aria-label", depth ? "Visualization submenu" : "Visualization actions");
        menu.setAttribute("popover", "manual");
        (depth && !stacked ? levels[depth - 1].menu : document2.body).append(menu);
        levels.push({ menu, trigger });
        if (!depth) root = menu;
        if (stacked) {
          const back = document2.createElement("button");
          back.type = "button";
          back.className = "menu-back";
          back.setAttribute("role", "menuitem");
          back.textContent = "\u2039 Back";
          back.onclick = (event) => {
            event.stopPropagation();
            hideFrom(depth);
            announce();
            trigger?.focus({ preventScroll: true });
          };
          menu.append(back);
        }
        for (const item of list) {
          let openChild2 = function(focus = false) {
            if (button.disabled) return;
            const existing = levels[depth + 1];
            if (existing?.trigger === button) {
              if (focus) existing.menu.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
              return;
            }
            const children = typeof item.items === "function" ? item.items() : item.items || item.children || [];
            const stacked2 = compact(), child = build(children, depth + 1, button, stacked2), rect = button.getBoundingClientRect(), parentRect = menu.getBoundingClientRect();
            button.setAttribute("aria-expanded", "true");
            if (child.showPopover) child.showPopover();
            const width = child.getBoundingClientRect().width;
            if (stacked2) {
              menu.hidden = true;
              place(child, parentRect.left, parentRect.top);
            } else place(child, rect.right + width + 8 < innerWidth ? rect.right + 3 : rect.left - width - 3, rect.top);
            if (focus) child.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
          };
          var openChild = openChild2;
          if (item.separator) {
            const divider = document2.createElement("div");
            divider.setAttribute("role", "separator");
            menu.append(divider);
            continue;
          }
          const button = document2.createElement("button");
          button.type = "button";
          button.setAttribute("role", item.checked !== void 0 ? "menuitemcheckbox" : "menuitem");
          if (item.id) button.dataset.action = item.id;
          const checked = typeof item.checked === "function" ? item.checked() : item.checked;
          if (checked !== void 0) button.setAttribute("aria-checked", String(!!checked));
          if (item.icon) {
            const icon2 = document2.createElement("span");
            icon2.className = "menu-icon";
            icon2.textContent = item.icon;
            button.append(icon2);
          }
          const label = document2.createElement("span");
          label.className = "menu-label";
          label.textContent = (checked ? "\u2713 " : "") + (typeof item.label === "function" ? item.label() : item.label);
          button.append(label);
          button.disabled = typeof item.disabled === "function" ? item.disabled() : !!item.disabled;
          const nested = !!(item.items || item.children);
          if (nested) {
            button.setAttribute("aria-haspopup", "menu");
            button.setAttribute("aria-expanded", "false");
          }
          if (item.key || nested) {
            const hint = document2.createElement("kbd");
            hint.textContent = nested ? "\u203A" : item.key;
            button.append(hint);
          }
          button.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (nested) openChild2(true);
            else {
              close();
              item.run?.();
            }
          };
          button.onpointerenter = (event) => {
            if (event.pointerType !== "mouse" || compact()) return;
            if (nested) openChild2();
            else {
              hideFrom(depth + 1);
              announce();
            }
          };
          button.onkeydown = (event) => {
            if (event.key === "ArrowRight" && nested) {
              event.preventDefault();
              event.stopPropagation();
              openChild2(true);
            }
          };
          menu.append(button);
        }
        menu.onkeydown = (event) => {
          if (event.key === "Escape" || event.key === "ArrowLeft") {
            event.preventDefault();
            event.stopPropagation();
            if (depth) {
              const parent = levels[depth]?.trigger;
              hideFrom(depth);
              announce();
              parent?.focus({ preventScroll: true });
            } else close(true);
            return;
          }
          if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            event.stopPropagation();
            const buttons = [...menu.children].filter((button) => button.tagName === "BUTTON" && !button.disabled), index = buttons.indexOf(document2.activeElement);
            const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
            buttons[next]?.focus({ preventScroll: true });
          }
        };
        announce();
        return menu;
      }
      function open(event) {
        if (event.shiftKey || event.defaultPrevented || ignore(event.target)) return;
        event.preventDefault();
        close();
        origin = document2.activeElement;
        const menu = build(entries(), 0, null);
        if (menu.showPopover) menu.showPopover();
        const bounds = target === document2 ? { left: innerWidth / 2, top: innerHeight / 2 } : target.getBoundingClientRect();
        place(menu, event.clientX || bounds.left + 20, event.clientY || bounds.top + 20);
        menu.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
      }
      const outside = (event) => {
        if (root && !levels.some((item) => item.menu.contains(event.target))) close();
      }, resize = () => {
        for (const item of levels) {
          if (item.menu.hidden) continue;
          const rect = item.menu.getBoundingClientRect();
          place(item.menu, rect.left, rect.top);
        }
      };
      target.addEventListener("contextmenu", open);
      document2.addEventListener("pointerdown", outside);
      window2.addEventListener("resize", resize);
      return { get menu() {
        return root;
      }, close, destroy() {
        close();
        target.removeEventListener("contextmenu", open);
        document2.removeEventListener("pointerdown", outside);
        window2.removeEventListener("resize", resize);
      } };
    }
    ;
    function backgroundRenderSize(value, width, height) {
      const box = /^(\d+)x(\d+)$/.exec(value), scale = box ? Math.min(1, Number(box[1]) / Math.max(1, width), Number(box[2]) / Math.max(1, height)) : 1;
      return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)), manual: !!box };
    }
    function createBackgroundSurface(host, onResize = () => {
    }) {
      const frame2 = document2.createElement("iframe");
      frame2.title = "Background render surface";
      frame2.tabIndex = -1;
      frame2.setAttribute("aria-hidden", "true");
      Object.assign(frame2.style, { position: "absolute", left: "0", top: "0", border: "0", margin: "0", display: "block", transformOrigin: "0 0", pointerEvents: "none" });
      host.append(frame2);
      const doc = frame2.contentDocument;
      doc.open();
      doc.write("<!doctype html><html><head><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}</style></head><body></body></html>");
      doc.close();
      const target = document2.createElement("div");
      Object.assign(target.style, { width: "100%", height: "100%", position: "relative" });
      doc.body.append(target);
      let value = "auto", level = 0, last = "", currentQuality = 100;
      function layout() {
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return currentQuality;
        const size = backgroundRenderSize(value, rect.width, rect.height), signature = [size.width, size.height, rect.width, rect.height, value, level, devicePixelRatio].join(":");
        if (signature === last) return currentQuality;
        last = signature;
        frame2.style.width = size.width + "px";
        frame2.style.height = size.height + "px";
        frame2.style.transform = "scale(" + rect.width / size.width + "," + rect.height / size.height + ")";
        const ratio = Math.min(devicePixelRatio || 1, 1.5, 1920 / size.width);
        currentQuality = (size.manual ? 100 / ratio : 100) * (level === 1 ? 0.65 : level >= 2 ? 0.5 : 1);
        onResize(currentQuality);
        return currentQuality;
      }
      const observer = new ResizeObserver(layout);
      observer.observe(host);
      return { target, frame: frame2, set(next, qualityLevel = 0) {
        value = next;
        level = qualityLevel;
        return layout();
      }, resize: layout, destroy() {
        observer.disconnect();
        frame2.remove();
      } };
    }
    ;
    const milkLibraries = /* @__PURE__ */ new Map();
    function loadMilkLibrary(file2, globalName, hash) {
      const page = window2.document.defaultView.document;
      if (page.defaultView[globalName]) return Promise.resolve();
      if (!milkLibraries.has(file2)) milkLibraries.set(file2, new Promise((resolve, reject) => {
        const script = page.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/" + file2;
        script.crossOrigin = "anonymous";
        script.integrity = "sha384-" + hash;
        script.onload = () => page.defaultView[globalName] ? resolve() : script.onerror();
        script.onerror = () => {
          milkLibraries.delete(file2);
          script.remove();
          reject(new Error("Could not load " + globalName + " from jsDelivr. Check your connection and retry."));
        };
        page.head.append(script);
      }));
      return milkLibraries.get(file2);
    }
    function setupMilkDrop(player2, sky, activate, controls, shareAudio) {
      const media = player2.audio, stage = sky.parentElement;
      const preset = byId("milkPreset"), mode = byId("milkMode"), status = byId("milkStatus");
      const resolution = byId("milkResolution"), original = byId("backgroundResolution");
      resolution.replaceChildren(...Array.from(original.options, (option) => option.cloneNode(true)));
      resolution.value = original.value;
      const number = (id) => {
        const field = byId(id);
        const value = Number(field.value || field.defaultValue);
        return Math.min(Number(field.max), Math.max(Number(field.min), value));
      };
      let running = false, loading = false, disposed = false, token = 0, engine, canvas2, node, bank, names = [];
      let frame2 = 0, unsubscribe, beats = 0, blendUntil = 0, elapsed = 0, lastTime = 0;
      let scale = 1, signature = "", sampleStart = 0, frames = 0, slow = 0, recovery = 0, holdUntil = 0;
      const output = byId("milkPixels");
      const observer = new ResizeObserver(() => {
        resize();
        if (stage.clientWidth) resume();
      });
      function resize() {
        resolution.value = original.value;
        if (!canvas2) return;
        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const size = backgroundRenderSize(resolution.value, rect.width, rect.height);
        const width = Math.max(1, Math.round(size.width * scale)), height = Math.max(1, Math.round(size.height * scale));
        const key = width + "x" + height;
        if (signature === key) return;
        signature = key;
        canvas2.width = width;
        canvas2.height = height;
        engine?.setRendererSize(width, height, { pixelRatio: 1 });
        output.textContent = width + " \xD7 " + height + (scale < 1 ? " \xB7 FPS protection " + Math.round(scale * 100) + "%" : " \xB7 Full selected resolution");
      }
      function resetQuality() {
        scale = 1;
        sampleStart = frames = slow = recovery = holdUntil = 0;
        resize();
      }
      resolution.onchange = () => {
        original.value = resolution.value;
        original.dispatchEvent(new Event("change"));
      };
      original.addEventListener("change", resetQuality);
      function measure(now) {
        if (!sampleStart) {
          sampleStart = now;
          return;
        }
        frames++;
        const blending = now < blendUntil;
        const span = now - sampleStart;
        if (span < (blending ? 350 : 1e3)) return;
        const fps = frames * 1e3 / span;
        frames = 0;
        sampleStart = now;
        output.textContent = canvas2.width + " \xD7 " + canvas2.height + " \xB7 " + Math.round(fps) + " FPS" + (scale < 1 ? " \xB7 FPS protection " + Math.round(scale * 100) + "%" : "");
        slow = fps < (blending ? 34 : 27) ? slow + 1 : 0;
        recovery = !blending && fps >= 48 ? recovery + 1 : 0;
        if (now >= holdUntil && slow >= (blending ? 1 : 2) && scale > 0.25) {
          scale = Math.max(0.25, scale * (blending ? 0.65 : 0.8));
          holdUntil = now + 1800;
          slow = recovery = 0;
          resize();
        } else if (now >= holdUntil && recovery >= 8 && scale < 1) {
          scale = Math.min(1, scale + 0.1);
          recovery = 0;
          resize();
        }
      }
      function switchPreset(index, instant = false) {
        if (!engine || !names.length) return;
        const now = performance.now(), duration = instant ? 0 : number("milkMorph");
        try {
          engine.loadPreset(bank[names[index]], duration);
        } catch (error) {
          if (!running) throw error;
          fail(error);
          return;
        }
        preset.selectedIndex = index;
        blendUntil = now + duration * 1e3;
        beats = elapsed = 0;
        status.textContent = names[index] + (media.paused ? " \xB7 Press Play for audio response." : "");
        document2.dispatchEvent(new Event("milkdropchange"));
      }
      function next(random = byId("milkOrder").value === "random") {
        if (!running || names.length < 2) return;
        const step = random ? 1 + Math.floor(Math.random() * (names.length - 1)) : 1;
        switchPreset((preset.selectedIndex + step) % names.length);
      }
      function schedule() {
        beats = elapsed = 0;
        byId("milkSecondsLabel").hidden = mode.value !== "timer";
        byId("milkBeatsLabel").hidden = mode.value !== "beat";
        unsubscribe?.();
        unsubscribe = null;
        if (running && mode.value === "beat") unsubscribe = player2.onBeat(() => {
          if (media.paused || media.seeking || document2.hidden) return;
          if (++beats >= number("milkBeats") && performance.now() >= blendUntil) next();
        });
      }
      const mixSelect = byId("milkMix");
      let mixTime = 0;
      function applyMix(background) {
        mixTime = 0;
        if (!activate(mixSelect.value, background)) mixSelect.value = "solo";
        canvas2.style.transition = mixSelect.value === "solo" ? "none" : "opacity 1s ease-in-out";
        canvas2.style.opacity = "1";
      }
      function render(now) {
        frame2 = 0;
        if (!running || document2.hidden || !stage.clientWidth) {
          lastTime = sampleStart = frames = 0;
          return;
        }
        try {
          if (lastTime && !media.paused && !media.seeking) {
            const delta = (now - lastTime) / 1e3;
            elapsed += delta;
            if (mixSelect.value !== "solo") {
              mixTime = (mixTime + delta) % 20;
              const milkSeconds = mixSelect.value === "cycle" ? 12 : 10;
              const opacity = mixTime < milkSeconds ? "1" : "0";
              if (canvas2.style.opacity !== opacity) {
                canvas2.style.opacity = opacity;
                blendUntil = Math.max(blendUntil, now + 1e3);
              }
            }
          }
          lastTime = now;
          if (mode.value === "timer" && elapsed >= number("milkSeconds") && now >= blendUntil) next();
          engine.render();
          if (mixSelect.value !== "solo" && !media.paused && !media.seeking) {
            shareAudio(engine.renderer?.audioLevels, engine.audio);
          }
          measure(now);
          frame2 = requestAnimationFrame(render);
        } catch (error) {
          fail(error);
        }
      }
      function resume() {
        lastTime = sampleStart = frames = 0;
        if (running && !frame2 && !document2.hidden) frame2 = requestAnimationFrame(render);
      }
      function stop() {
        token++;
        loading = false;
        running = false;
        cancelAnimationFrame(frame2);
        frame2 = 0;
        unsubscribe?.();
        unsubscribe = null;
        observer.disconnect();
        if (engine && node) engine.disconnectAudio(node);
        engine = node = null;
        canvas2?.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
        canvas2?.remove();
        canvas2 = null;
        signature = "";
        preset.disabled = byId("milkRandom").disabled = byId("milkStop").disabled = true;
        byId("milkRetry").hidden = false;
        byId("milkRetry").textContent = "Start MilkDrop";
        status.textContent = "MilkDrop off";
        if (!disposed) document2.dispatchEvent(new Event("milkdropchange"));
        output.textContent = "";
      }
      function fail(error) {
        stop();
        controls();
        status.textContent = error.message;
        byId("milkRetry").textContent = "Retry MilkDrop";
      }
      async function start(selection2, initialPreset, background) {
        if (disposed) return;
        if (typeof selection2 === "string") mixSelect.value = selection2;
        if (running) {
          if (typeof selection2 === "string") applyMix();
          return;
        }
        if (loading) return;
        const request = ++token;
        loading = true;
        byId("milkRetry").hidden = true;
        byId("milkStop").disabled = false;
        status.textContent = "Loading Butterchurn and presets\u2026";
        try {
          await Promise.all([
            loadMilkLibrary("butterchurn@2.6.7/lib/butterchurn.min.js", "butterchurn", "UFJaCfaF0GgY3A7CbM6QI84I2k70zdNFGZbjyG5u/0O45ZQ5anDTzZNNWlCMSJq5"),
            loadMilkLibrary("butterchurn-presets@2.4.7/lib/butterchurnPresets.min.js", "butterchurnPresets", "uq6Hlgqutu/LNpq0SfYtLrftx2ck92d4pFaTwYfCNqQiPZHaqi9aZRQU+u+80/k9")
          ]);
          if (request !== token) return;
          const globals = document2.defaultView;
          const library = globals.butterchurn.default || globals.butterchurn;
          bank = globals.butterchurnPresets.getPresets();
          names = Object.keys(bank).sort();
          if (!names.length) throw new Error("No MilkDrop presets available.");
          const previous = initialPreset || preset.value;
          preset.replaceChildren(...names.map((name) => new Option(name, name)));
          if (names.includes(previous)) preset.value = previous;
          canvas2 = document2.createElement("canvas");
          canvas2.id = "milkCanvas";
          canvas2.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
          if (!canvas2.getContext("webgl2")) throw new Error("MilkDrop requires WebGL 2. Choose a different background.");
          node = player2.getAnalyser();
          if (!node) throw new Error("MilkDrop needs Web Audio.");
          stage.append(canvas2);
          engine = library.createVisualizer(node.context, canvas2, { width: 640, height: 360, pixelRatio: 1 });
          engine.connectAudio(node);
          switchPreset(preset.selectedIndex, true);
          running = true;
          loading = false;
          preset.disabled = byId("milkRandom").disabled = false;
          applyMix(background);
          if (!running) return;
          resetQuality();
          observer.observe(stage);
          schedule();
          resume();
        } catch (error) {
          if (request === token) fail(error);
        }
      }
      preset.onchange = () => switchPreset(preset.selectedIndex);
      byId("milkRandom").onclick = () => next(true);
      mixSelect.onchange = () => start(mixSelect.value);
      mode.onchange = schedule;
      byId("milkRetry").onclick = () => start();
      byId("milkStop").onclick = () => {
        stop();
        controls();
      };
      document2.addEventListener("visibilitychange", resume);
      media.addEventListener("playing", updateStatus);
      media.addEventListener("pause", updateStatus);
      function updateStatus() {
        if (running) status.textContent = preset.value + (media.paused ? " \xB7 Press Play for audio response." : "");
      }
      document2.addEventListener("effectschange", resume);
      return {
        start,
        resize: resetQuality,
        get active() {
          return running;
        },
        get levels() {
          return running && mixSelect.value !== "solo" ? engine.renderer?.audioLevels : null;
        },
        cancelLoad() {
          if (loading) stop();
        },
        stop() {
          if (running || loading) stop();
        },
        destroy() {
          disposed = true;
          stop();
          media.removeEventListener("playing", updateStatus);
          media.removeEventListener("pause", updateStatus);
          document2.removeEventListener("visibilitychange", resume);
          document2.removeEventListener("effectschange", resume);
          original.removeEventListener("change", resetQuality);
        }
      };
    }
    ;
    const PLAYER_BACKGROUND_LOOKS = {
      waves: { name: "Waves", effect: "liquid-silk", palette: "ocean", speed: 20, scale: 32, density: 55, distortion: 28, brightness: 55 },
      nebula: { name: "Nebula", effect: "ink-drop", palette: "custom", colors: ["#00ffa3", "#00c2ff", "#7a5cff"], speed: 12, scale: 62, density: 64, distortion: 68, brightness: 63 },
      bokeh: { name: "Bokeh Glow", effect: "fireflies", palette: "ember", speed: 12, scale: 80, density: 38, distortion: 12, brightness: 72 },
      neon: { name: "Neon Particles", effect: "embers-rising", palette: "custom", colors: ["#ff00e5", "#00fff0", "#faff00"], speed: 32, scale: 38, density: 72, distortion: 30, brightness: 75 }
    };
    function lyricFireworkLayout(message, width, height, lineY = 0.72) {
      const padding = Math.min(height * 0.15, Math.max(24, Math.min(96, height * 0.1)));
      const requested = lineY < 0.5 ? 0.28 : 0.72;
      const available = Math.max(1, Math.min(requested * height - padding, (1 - requested) * height - padding));
      let fontSize = Math.round(Math.max(20, Math.min(72, width * 0.045, height * 0.065)));
      let lineLength, lines, reach;
      do {
        lineLength = Math.max(12, Math.min(46, Math.floor(width * 0.78 / (fontSize * 0.65))));
        lines = 1;
        let length = 0;
        for (const word of String(message).trim().split(/\s+/)) {
          if (length && length + 1 + word.length > lineLength) {
            lines++;
            length = word.length;
          } else length += (length ? 1 : 0) + word.length;
        }
        reach = fontSize * (1.18 * (lines - 1) + 1.45 - 1.18 * lines / 2) + 14;
        if (reach <= available || fontSize <= 8) break;
        fontSize--;
      } while (fontSize > 0);
      const inset = Math.min(0.5, (padding + reach) / Math.max(1, height));
      return {
        fontSize,
        maxCharactersPerLine: lineLength,
        lineHeight: 1.18,
        maxWidth: 0.78,
        verticalPosition: Math.max(inset, Math.min(1 - inset, requested))
      };
    }
    const LYRIC_FIREWORK_PALETTES = [
      ["#7cecff", "#3ba6ff"],
      ["#ff9bdc", "#d653ff"],
      ["#8dffd0", "#30cba0"],
      ["#c8afff", "#8765ff"],
      ["#ffe18a", "#ff9955"],
      ["#a3ccff", "#5d8eff"]
    ];
    function lyricFireworkPalette(previous, random = Math.random) {
      const count = LYRIC_FIREWORK_PALETTES.length;
      const index = previous < 0 ? Math.floor(random() * count) : (previous + 1 + Math.floor(random() * (count - 1))) % count;
      return { index, colors: LYRIC_FIREWORK_PALETTES[index].slice() };
    }
    function visualFrameSampler(onSample, { warmup = 8e3, windowMs = 6e3 } = {}) {
      let previous = null, readyAt = null, elapsed = 0, frames = 0, slowWindows = 0, longStalls = 0;
      function reset() {
        previous = readyAt = null;
        elapsed = frames = slowWindows = longStalls = 0;
      }
      function frame2(now, active2 = true, hidden = false) {
        if (!active2 || hidden) {
          reset();
          return;
        }
        if (previous === null) {
          previous = now;
          readyAt = now + warmup;
          return;
        }
        const delta = now - previous;
        previous = now;
        if (delta <= 0) {
          reset();
          return;
        }
        if (delta > 1500) {
          const consecutive = longStalls + 1;
          reset();
          longStalls = consecutive;
          previous = now;
          readyAt = now + warmup;
          if (longStalls >= 3) {
            longStalls = 0;
            onSample({ fps: 1e3 / delta, slow: true });
          }
          return;
        }
        longStalls = 0;
        if (now < readyAt) return;
        elapsed += delta;
        frames++;
        if (elapsed < windowMs) return;
        const fps = frames * 1e3 / elapsed;
        slowWindows = fps < 28 ? slowWindows + 1 : 0;
        elapsed = frames = 0;
        onSample({ fps, slow: slowWindows >= 2 });
      }
      return { frame: frame2, reset };
    }
    function emitLyricFirework(show, element, { host, colors, holdDuration = 2400, lane = "72%", qualityLevel = 0 }) {
      if (!show || !element || document2.hidden || host.hidden) return;
      const rect = element.getBoundingClientRect(), stageRect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (Math.abs(show.width - stageRect.width) > 1 || Math.abs(show.height - stageRect.height) > 1) show._resize();
      const style = getComputedStyle(element), zoom = show.zoom || 1;
      const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
      const cfg = {
        ...show.options.textFirework,
        enabled: true,
        exclusive: false,
        renderMode: reduced ? "crisp" : "hybrid",
        fontFamily: style.fontFamily,
        fontWeight: Number(style.fontWeight) || 650,
        fontSize: parseFloat(style.fontSize) / zoom,
        textAlign: "center",
        lineHeight: 1.15,
        tilt: 0,
        maxWidth: Math.min(1, rect.width / Math.max(1, stageRect.width)),
        horizontalPosition: 0.5,
        verticalPosition: 0.5,
        colors,
        revealDuration: 0,
        holdDuration,
        dissolveDuration: reduced ? 150 : 1600,
        fallDuration: reduced ? 0 : 2400,
        particleSpacing: qualityLevel ? 5 : 3,
        shimmer: !reduced && !qualityLevel
      };
      cfg.lyricLane = lane;
      const plans = show._textPlans([element.textContent.trim()], cfg);
      show._activateManual("manual");
      for (const plan of plans) {
        const x = rect.left - stageRect.left + rect.width / 2, y = rect.top - stageRect.top + rect.height / 2;
        const dx = x - plan.x, dy = y - plan.y;
        for (const point of plan.points) {
          point.x += dx;
          point.y += dy;
        }
        plan.x = x;
        plan.y = y;
        plan.pivotX += dx;
        plan.pivotY += dy;
        plan.burstX = x;
        plan.burstY = y;
        const before = show.particles.length;
        show._explode({ type: "text", textPlan: plan, cfg, colors, silent: true, x: x / zoom, y: y / zoom, z: 0, dof: 1, apparentScale: 1, styleScale: 1 }, show.effectTime);
        for (let i = before; i < show.particles.length; i++) show.particles[i].lyricLane = cfg.lyricLane;
      }
    }
    function setupVisuals(player2, tracks2) {
      const heat = byId("heat");
      const storage = window2.grandPlayerPreferences || localStorage;
      const bursts = byId("bursts");
      const bands = ["bass", "mid", "treble"].map(byId);
      let scene, show, unsubscribe, backgroundSurface;
      const maximumQuality = { performance: { preset: "ultra", adaptive: false, fps: 60, dprCap: 2, particleScale: 1.2, secondary: 2 }, show: { maxParticles: Infinity, maxRockets: Infinity }, sound: { enabled: false } };
      let qualityLevel = 0, performanceFrame = 0, performanceSampler, lastFps;
      const layerLimit = () => qualityLevel ? 2 : 5;
      const qualitySettings = () => qualityLevel ? {
        performance: { preset: qualityLevel === 1 ? "medium" : "low", adaptive: true, fps: 60, dprCap: qualityLevel === 1 ? 1.25 : 1, particleScale: qualityLevel === 1 ? 0.72 : 0.5, secondary: qualityLevel === 1 ? 0.45 : 0.2 },
        show: { maxParticles: qualityLevel === 1 ? 3e3 : 1500, maxRockets: qualityLevel === 1 ? 6 : 4 },
        sound: { enabled: false }
      } : maximumQuality;
      const sky = byId("sky");
      const sparks = byId("sparks");
      const renderResolution = byId("backgroundResolution");
      try {
        const saved = storage.getItem("grand-player-background-resolution");
        if (renderResolution && [...renderResolution.options].some((option) => option.value === saved)) renderResolution.value = saved;
      } catch {
      }
      function renderQuality() {
        return backgroundSurface?.set(renderResolution?.value || "auto", qualityLevel) ?? (qualityLevel === 1 ? 65 : qualityLevel >= 2 ? 50 : 100);
      }
      function renderInfo() {
        const output = byId("renderResolutionInfo");
        if (output) output.textContent = scene && !sky.hidden ? scene.canvas.width + " \xD7 " + scene.canvas.height + " rendered pixels \xB7 screen aspect ratio preserved" : "Choose a size for the background. Lyrics and controls keep their normal resolution.";
      }
      if (renderResolution) renderResolution.onchange = () => {
        try {
          storage.setItem("grand-player-background-resolution", renderResolution.value);
        } catch {
        }
        milkdrop?.resize();
        scene?.set({ quality: renderQuality() });
        scene?.resize();
        renderInfo();
      };
      function launchShell({ x, y, ...options }, duration = 820) {
        const width = sparks.clientWidth;
        document2.dispatchEvent(new CustomEvent("visualizationshell", { detail: { x: x / width, y: y / sparks.clientHeight, radius: options.radius / Math.min(width, sparks.clientHeight), options, duration } }));
        show.launchTo({
          ...options,
          x: width * 0.5 + (x - width * 0.5) * 0.55,
          y: sparks.clientHeight,
          targetX: x,
          targetY: y,
          duration
        });
      }
      const preset = byId("showPreset");
      const fireStyle = byId("fireStyle");
      const shape = byId("shell");
      const captions = byId("captions");
      const radius = byId("radius");
      const cluster = byId("cluster");
      const gap = byId("wordGap");
      const preview = byId("preview");
      const full = byId("fullShow");
      const stage = byId("stage");
      const view = byId("effectsWindow");
      const note = byId("effectNote");
      const media = player2.audio;
      const skyOptions = {
        cool: { speed: 12, response: [18, 8, 6], layers: [["galaxy"], ["starfield", "screen", 72, 10]] },
        mild: { speed: 16, response: [30, 16, 10], layers: [["aurora"], ["fireflies", "screen", 76, 15]] },
        medium: { speed: 22, response: [44, 26, 18], layers: [["liquid-silk"], ["starfield", "screen", 70, 16]] },
        hot: { speed: 32, response: [66, 38, 24], layers: [["neon-city"], ["magnetic-fields", "add", 76, 24]] },
        insane: { speed: 20, response: [38, 22, 14], layers: [["kaleidoscope"], ["oil-slick", "screen", 78, 22]] }
      };
      const randomPresetCounts = { cool: 2, mild: 3, medium: 4, hot: 5, insane: 1 };
      const shows = {
        classy: { style: "cinematic", type: "mixed", interval: "auto", text: "both", gap: 16, description: "Large mixed shells accelerate as the music builds." },
        lyrics: { style: "cinematic", type: "mixed", interval: "none", text: "lyrics", gap: "every", description: "Timed firework words build the sentence, then dissolve into sparks. Pause and preview to try it." },
        slow: { style: "classic", type: "weeping_willow", interval: "timer", size: 210, amount: 1, text: "off", gap: 24, description: "A long willow every eight seconds." },
        beat: { style: "bold", type: "diamond_ring", interval: 1, size: 170, amount: 1, text: "lyrics", gap: 8, description: "Rings on bass hits and lyric accents." },
        show: { style: "spectacle", type: "mixed", interval: 2, size: 240, amount: 2, text: "both", gap: 16, description: "Paired shells with a title and lyric accents." },
        insane: { style: "cinematic", type: "mixed", interval: "barrage", size: 360, amount: 5, text: "both", gap: "every", description: "Fireworks only \xB7 Grand Finale, continuous five-shell cinematic volleys, title and lyrics on every line." },
        crazy: { style: "mixed", type: "mixed", interval: 1, size: 320, amount: 4, text: "both", gap: 8, description: "Four big bursts per hit and frequent words." }
      };
      const visualizationLooks = ["cool", "mild", "medium", "hot", "insane"];
      function randomPalette() {
        const pool = (GrandBackgrounds.palettes || ["ocean", "sunset", "forest", "candy", "ember"]).filter((name) => name !== "original");
        return pool[Math.floor(Math.random() * pool.length)];
      }
      function paletteSettings(value) {
        return { palette: value === "random" ? randomPalette() : value, colorCycle: value === "random", vary: false };
      }
      const types = window2.GrandFireworks?.TYPES || [];
      const humanize = (key) => key.replace(/([A-Z])/g, " $1").replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
      for (const key of [...Object.keys(window2.GrandFireworks?.STYLES || {}), "mixed"]) {
        fireStyle.add(new Option(humanize(key), key));
      }
      for (const key of types) shape.add(new Option(humanize(key), key));
      fireStyle.value = "cinematic";
      heat.disabled = !window2.GrandBackgrounds;
      heat.add(new Option("Random layered mix \xB7 Morph", "random-duo"));
      let layeredCount = 2, currentLayerCount = 1, layeredMix = [], selectedLayer = 0, layerSerial = 0;
      const layerShader = byId("layerShader");
      const layerLooks = /* @__PURE__ */ new WeakMap();
      const layerPickers = [...document2.querySelectorAll(".layer-picker")];
      for (const picker of layerPickers) for (let index = 0; index < 5; index++) {
        const button = document2.createElement("button");
        button.type = "button";
        button.textContent = index + 1;
        button.dataset.layer = String(index);
        button.onclick = () => selectLayer(index + 1);
        picker.append(button);
      }
      const backgrounds = /* @__PURE__ */ new Map();
      if (window2.GrandBackgrounds?.effects?.length) {
        const group = document2.createElement("optgroup");
        group.label = "Individual backgrounds";
        for (const { slug, name, description } of GrandBackgrounds.effects) {
          const option = new Option(name, "effect:" + slug);
          option.title = description;
          group.append(option);
          backgrounds.set(option.value, slug);
          layerShader?.add(new Option(name, slug));
        }
        heat.append(group);
      }
      if (layerShader) {
        const group = document2.createElement("optgroup");
        group.label = "Looks from the context-menu example";
        for (const [id, look] of Object.entries(PLAYER_BACKGROUND_LOOKS)) group.append(new Option(look.name, "look:" + id));
        layerShader.append(group);
      }
      preset.disabled = !window2.GrandFireworks;
      const audioEngine = byId("backgroundAudioEngine");
      const meterStatus = byId("audioEngineStatus");
      function sharedLevels() {
        return audioEngine?.value !== "player" && milkdrop?.levels;
      }
      if (audioEngine) audioEngine.onchange = () => {
        resetResponse();
        syncMeter();
      };
      let liveMeter = false;
      function syncMeter() {
        if (meterStatus) {
          meterStatus.textContent = sharedLevels() ? "Following MilkDrop bass, mids and treble." : audioEngine.value === "milkdrop" ? "Using player audio until you select a MilkDrop mix." : "Using player audio.";
        }
        const needed = !!(scene && typeof analyser2?.getByteFrequencyData === "function" && !sky.hidden && !previewTimer && !media.paused && !media.seeking && scene.needsDetailedAudio && !sharedLevels());
        if (needed === liveMeter) return;
        if (needed) scene.connectAudio(analyser2);
        else scene.setAudio(response);
        liveMeter = needed;
      }
      let analyser2, previewTimer, hits = 0, started = false;
      let lastCue = null, lastWordElement = null;
      let nextLineAtTop = true;
      let nextBurst = 8, nextLyric = 16, lastBurst = -Infinity;
      let song, plan = [], nextEvent = 0;
      const flight = 0.6;
      function prepareShow() {
        if (!song || !Number.isFinite(media.duration) || media.duration <= 0 || media.duration > 900) return;
        const pending = song;
        if (!pending.scan) {
          pending.scan = scanSong(pending.file).then((profile) => {
            if (pending !== song || !profile) return;
            pending.profile = profile;
            prepareShow();
          });
        }
        plan = planShow(song.profile, media.duration);
        seekShow();
      }
      function seekShow() {
        nextEvent = plan.findIndex((event) => event.time >= media.currentTime - 0.05);
        if (nextEvent < 0) nextEvent = plan.length;
      }
      function mix() {
        const values = {};
        for (const input of bands) {
          fill(input);
          input.previousElementSibling.value = input.value;
          input.disabled = heat.value === "off";
          values["default" + input.id[0].toUpperCase() + input.id.slice(1)] = Number(input.value);
        }
        return values;
      }
      function configureBackground(config, mixingMilk = false) {
        if (!mixingMilk) milkdrop?.stop();
        if (qualityLevel) {
          let available = layerLimit();
          config = { ...config, quality: qualityLevel === 1 ? 65 : 50, groups: (config.groups || []).map((group) => {
            const backgrounds2 = group.backgrounds.slice(0, available);
            available -= backgrounds2.length;
            return { ...group, backgrounds: backgrounds2 };
          }).filter((group) => group.backgrounds.length) };
        }
        sky.hidden = false;
        stage.hidden = view.hidden = false;
        backgroundSurface ??= createBackgroundSurface(sky, (quality) => {
          scene?.set({ quality });
          scene?.resize();
          renderInfo();
        });
        config = { ...config, quality: renderQuality() };
        if (!scene) {
          scene = GrandBackgrounds.start({ ...config, target: backgroundSurface.target, onEffectChange: () => syncLayerControls() });
          if (analyser2) scene.setAudio(response);
        } else {
          scene.set(config);
          scene.resume();
        }
        syncMeter();
        syncLayerControls();
        renderInfo();
      }
      function activeLayers() {
        return heat.value === "off" ? [] : (scene?.backgrounds || []).filter((layer) => !layer.removed);
      }
      function layerMessage(message) {
        const output = byId("layerFeedback");
        if (output) output.textContent = message;
      }
      function syncLayerControls() {
        const layers = activeLayers(), count = layers.length;
        currentLayerCount = count || currentLayerCount;
        selectedLayer = Math.max(0, Math.min(selectedLayer, count - 1));
        for (const picker of layerPickers) for (const button2 of picker.children) {
          const index = Number(button2.dataset.layer);
          button2.disabled = index >= count;
          button2.setAttribute("aria-pressed", String(index < count && index === selectedLayer));
          button2.setAttribute("aria-label", "Layer " + (index + 1) + (index < count ? " \xB7 " + layers[index].effect : " \xB7 inactive"));
          button2.title = index < count ? "Select layer " + (index + 1) : "Enable this layer via Random + Morph";
        }
        const layer = layers[selectedLayer];
        if (layerShader) {
          layerShader.disabled = !layer;
          layerShader.value = layer?.effect || "";
        }
        const settings = layer?.get();
        const lookId = layer && layerLooks.get(layer), look = PLAYER_BACKGROUND_LOOKS[lookId];
        if (look && layer.effect === look.effect && layerShader) layerShader.value = "look:" + lookId;
        for (const [id, key] of Object.entries({ layerPalette: "palette", layerBlend: "blend", layerTransparency: "transparency", layerMorph: "morph", layerSpeed: "speed", layerDensity: "density" })) {
          const input = byId(id);
          if (!input) continue;
          input.disabled = !layer;
          if (settings) {
            input.value = key === "palette" && settings.colorCycle ? "random" : settings[key];
            if (input.type === "range") {
              input.previousElementSibling.value = input.value;
              fill(input);
            }
          }
        }
        const label = layerShader?.selectedOptions[0]?.textContent || layer?.effect;
        const group = scene?.groups.find((group2) => group2.group === layer?.group);
        const timed = !!group?.every, beaten = !!group?.beats;
        const switching = byId("layerSwitch"), every = byId("layerEvery"), beats = byId("layerBeats");
        const middle = (value) => Array.isArray(value) ? Math.round((value[0] + value[1]) / 2) : value;
        if (switching) {
          switching.disabled = !layer;
          switching.value = group?.moments ? "moments" : timed && beaten ? "both" : timed ? "timer" : beaten ? "beats" : "hold";
          every.disabled = !layer || !timed;
          beats.disabled = !layer || !beaten;
          every.value = middle(group?.every) || 14;
          beats.value = middle(group?.beats) || 8;
          byId("layerEveryLabel").hidden = !timed;
          byId("layerBeatsLabel").hidden = !beaten;
          const range = (value) => Array.isArray(value) ? value.join("\u2013") : value;
          byId("layerSchedule").textContent = layer ? [timed && "Every " + range(group.every) + " seconds", beaten && "every " + range(group.beats) + " beats", group.moments && "big musical moments"].filter(Boolean).join(" \xB7 ") || "No automatic effect changes." : "";
        }
        if (byId("layerStatus")) byId("layerStatus").textContent = layer ? "Layer " + (selectedLayer + 1) + " of " + count + " \xB7 " + label : "Backgrounds off";
        const button = byId("cycleLayers");
        if (button) button.textContent = count + " " + (count === 1 ? "layer" : "layers") + " \xB7 }";
        if (byId("visualizationHud")) byId("visualizationHud").hidden = heat.value === "off" && preset.value === "off";
      }
      function selectLayer(number) {
        const layers = activeLayers();
        if (number > layers.length) {
          layerMessage("Layer " + number + " is inactive. Use Random + Morph to enable more layers" + (number > layerLimit() ? " (currently capped at 2 for performance)." : "."));
          return;
        }
        selectedLayer = number - 1;
        layerMessage("");
        syncLayerControls();
      }
      function setLayerShader(effect) {
        if (effect?.startsWith("look:")) {
          const id = effect.slice(5), look = PLAYER_BACKGROUND_LOOKS[id];
          if (!look) return;
          setLayerShader(look.effect);
          const layer2 = activeLayers()[selectedLayer];
          if (!layer2) return;
          const { name, ...settings } = look;
          layer2.set({ ...settings, effects: [look.effect], vary: false, colorCycle: false, transition: "morph" });
          layerLooks.set(layer2, id);
          syncLayerControls();
          controls();
          return;
        }
        if (heat.disabled || ![...backgrounds.values()].includes(effect)) return;
        if (!activeLayers().length) setLayerCount(1);
        const layer = activeLayers()[selectedLayer];
        if (!layer) return;
        layerLooks.delete(layer);
        if (scene.groups.find((group) => group.group === layer.group).backgrounds.length > 1) layer.move(0, { group: null });
        stopPreview();
        layer.set({ effect, effects: [effect], vary: false });
        scene.change(layer.group, { every: 0, beats: 0, moments: false });
        heat.value = "custom";
        layerMessage("");
        syncLayerControls();
        controls();
      }
      if (layerShader) layerShader.onchange = () => setLayerShader(layerShader.value);
      for (const [id, key] of Object.entries({ layerPalette: "palette", layerBlend: "blend", layerTransparency: "transparency", layerMorph: "morph", layerSpeed: "speed", layerDensity: "density" })) {
        const input = byId(id);
        if (!input) continue;
        const apply = () => {
          const layer = activeLayers()[selectedLayer];
          if (!layer) return;
          layer.set(key === "palette" ? paletteSettings(input.value) : { [key]: input.type === "range" ? Number(input.value) : input.value });
          heat.value = "custom";
          syncLayerControls();
          controls();
        };
        if (input.type === "range") input.oninput = apply;
        else input.onchange = apply;
      }
      function setLayerSwitching() {
        const layer = activeLayers()[selectedLayer];
        if (!layer) return;
        if (scene.groups.find((group) => group.group === layer.group).backgrounds.length > 1) layer.move(0, { group: null });
        const mode = byId("layerSwitch").value;
        const every = ["timer", "both", "moments"].includes(mode) ? Math.max(3, Math.min(120, Number(byId("layerEvery").value) || 14)) : 0;
        const beats = ["beats", "both"].includes(mode) ? Math.max(1, Math.min(64, Number(byId("layerBeats").value) || 8)) : 0;
        layer.set({ effects: [...backgrounds.values()], order: "shuffle", vary: mode !== "hold", colorCycle: mode !== "hold", transition: "morph" });
        scene.change(layer.group, { every, beats, moments: mode === "moments" });
        heat.value = "custom";
        syncLayerControls();
        controls();
      }
      for (const id of ["layerSwitch", "layerEvery", "layerBeats"]) if (byId(id)) byId(id).onchange = setLayerSwitching;
      function updatePerformanceStatus() {
        const message = qualityLevel ? "Performance protection: at most 2 backgrounds, " + (qualityLevel === 1 ? "reduced" : "low") + " fireworks and render resolution." : "";
        if (byId("performanceNote")) byId("performanceNote").textContent = message;
        if (byId("retryQuality")) byId("retryQuality").hidden = !qualityLevel;
        if (byId("fpsStatus")) byId("fpsStatus").textContent = (lastFps === void 0 ? "Checking performance\u2026" : Math.round(lastFps) + " FPS") + (qualityLevel ? " \xB7 performance protection on" : "");
      }
      function reduceQuality() {
        if (qualityLevel >= 2) return;
        qualityLevel++;
        show?.clear();
        lastWordElement = null;
        show?.setOptions(qualitySettings());
        if (activeLayers().length) setLayerCount(Math.min(2, activeLayers().length));
        scene?.set({ quality: renderQuality() });
        renderInfo();
        updatePerformanceStatus();
        controls();
        performanceSampler?.reset();
      }
      function performanceTick(now) {
        performanceFrame = 0;
        performanceSampler.frame(now, !view.hidden, document2.hidden);
        refreshPerformance();
      }
      function refreshPerformance() {
        if (!performanceSampler) return;
        if (view.hidden || document2.hidden || heat.value === "off" && preset.value === "off") {
          if (performanceFrame) cancelAnimationFrame(performanceFrame);
          performanceFrame = 0;
          performanceSampler.reset();
          return;
        }
        if (!performanceFrame) performanceFrame = requestAnimationFrame(performanceTick);
      }
      function performanceVisibility() {
        performanceSampler.reset();
        refreshPerformance();
      }
      function changeHeat(mixingMilk = false) {
        if (!mixingMilk) milkdrop?.stop();
        if (Object.hasOwn(randomPresetCounts, heat.value)) {
          const selected = heat.value;
          randomLayers(randomPresetCounts[selected]);
          heat.value = selected;
          controls();
          return;
        }
        stopPreview();
        if (heat.value === "custom" && scene) {
          sky.hidden = false;
          scene.resume();
          mix();
          controls();
          return;
        }
        const effect = backgrounds.get(heat.value);
        const duo = heat.value === "random-duo";
        const pool = [...backgrounds.values()];
        const pick = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        if (duo) while (layeredMix.length < layeredCount) {
          const used = new Set(layeredMix.map((layer) => layer[0]));
          const available = [...backgrounds.values()].filter((effect3) => !used.has(effect3));
          const effect2 = available[Math.floor(Math.random() * available.length)];
          layeredMix.push([effect2, layeredMix.length ? ["overlay", "screen", "add"][Math.floor(Math.random() * 3)] : "normal", layeredMix.length ? 35 + Math.round(Math.random() * 30) : 0, 25 + Math.round(Math.random() * 40)]);
        }
        const config = duo ? {
          speed: 28,
          response: [48, 32, 20],
          layers: layeredMix.slice(0, layeredCount)
        } : effect ? { speed: 41, response: bands.map((input) => Number(input.value)), layers: [[effect]] } : skyOptions[heat.value];
        sky.hidden = !config;
        if (!config) {
          scene?.pause();
          syncMeter();
          mix();
        } else {
          currentLayerCount = config.layers.length;
          bands.forEach((input, index) => {
            input.value = config.response[index];
          });
          const groups = config.layers.map(([effect2, blend = "normal", transparency = 0, morph = 0, next], index) => {
            const layer = { effect: effect2, blend, transparency, morph, speed: config.speed, palette: randomPalette(), colorCycle: true, transition: "morph", transitionDuration: 1500 };
            if (duo) {
              const palettes = (GrandBackgrounds.palettes || ["sunset", "ocean", "forest", "candy", "ember"]).filter((name) => name !== "original");
              layer.palette = palettes[Math.floor(Math.random() * palettes.length)];
              layer.effects = [...backgrounds.values()];
              layer.order = "shuffle";
              layer.vary = true;
              layer.colorCycle = true;
              layer.speed = 18 + Math.round(Math.random() * 35);
              layer.scale = 30 + Math.round(Math.random() * 40);
              layer.density = 25 + Math.round(Math.random() * 45);
              layer.distortion = 20 + Math.round(Math.random() * 45);
              layer.transitionDuration = 2200;
            }
            if (next) layer.effects = [effect2, next];
            const group = { group: "layer" + index, backgrounds: [layer] };
            if (duo) {
              const seconds = 7 + Math.floor(Math.random() * 8);
              group.every = [seconds, seconds + 5 + Math.floor(Math.random() * 8)];
              if (Math.random() < 0.5) {
                const beats = 3 + Math.floor(Math.random() * 6);
                group.beats = [beats, beats + 4];
              }
            }
            if (next) {
              group.every = 9 + index * 2;
              group.beats = 8 + index * 4;
            }
            return group;
          });
          try {
            configureBackground({ ...mix(), groups }, mixingMilk);
          } catch (error) {
            console.warn("Background unavailable", error);
            heat.value = "off";
            sky.hidden = heat.disabled = true;
            mix();
          }
        }
        controls();
      }
      for (const input of bands) input.oninput = () => scene?.set(mix());
      function controls() {
        const active2 = preset.value !== "off";
        document2.body.classList.toggle("word-fireworks", active2 && ["both", "lyrics"].includes(captions.value));
        if (byId("lyricRendering")) byId("lyricRendering").value = byId("placement")?.value === "off" ? "off" : active2 && ["both", "lyrics"].includes(captions.value) ? "dissolve" : "standard";
        const lyricsOnly = preset.value === "lyrics";
        const onBeats = active2 && Number(bursts.value) > 0;
        if (onBeats && !unsubscribe) unsubscribe = player2.onBeat(onBeat);
        if (!onBeats && unsubscribe) {
          unsubscribe();
          unsubscribe = null;
        }
        for (const field of [fireStyle, shape, bursts, cluster, radius, captions, gap]) field.disabled = !active2;
        for (const field of [shape, bursts, captions]) {
          field.closest("label").hidden = lyricsOnly;
          field.disabled = !active2 || lyricsOnly;
        }
        for (const input of [radius, cluster]) {
          input.closest("label").hidden = lyricsOnly || bursts.value === "auto";
          fill(input);
          input.previousElementSibling.value = input.value + (input === radius ? " px" : "");
        }
        gap.disabled = !active2 || !["both", "lyrics"].includes(captions.value);
        gap.closest("label").hidden = active2 && ["both", "lyrics"].includes(captions.value);
        const off2 = !active2 && heat.value === "off" && !milkdrop?.active;
        const toggle = byId("effectsToggle");
        if (toggle) {
          toggle.setAttribute("aria-pressed", String(!off2));
          toggle.title = !off2 ? "Turn visualizations off" : "Turn visualizations on";
        }
        const finale = byId("grandFinale");
        if (finale) finale.disabled = !active2 || typeof show?.launchFinale !== "function" || performance.now() < finaleReadyAt;
        syncLayerControls();
        preview.disabled = milkdrop?.active || off2 || lyricsOnly && !media.paused;
        full.disabled = false;
        stage.hidden = off2;
        view.hidden = off2;
        byId("largeSpectrum").hidden = true;
        note.textContent = [
          milkdrop?.active && "MilkDrop",
          heat.disabled ? "Backgrounds unavailable." : heat.value !== "off" && heat.selectedOptions[0].text,
          preset.disabled ? "Fireworks unavailable." : active2 && (lyricsOnly && gap.value !== "every" ? "Lyrics only \xB7 " + gap.selectedOptions[0].text : shows[preset.value].description),
          off2 && "Choose a background or fireworks show to open the effects window."
        ].filter(Boolean).join(" \xB7 ");
        scope();
        refreshPerformance();
        document2.dispatchEvent(new Event("effectschange"));
      }
      function scope() {
        const on = full.checked && !full.disabled || document2.body.classList.contains("visualizations-on");
        if (stage.classList.contains("takeover") === on) return;
        stage.classList.toggle("takeover", on);
        const placement = byId("placement");
        if (on && placement.value === "bar") placement.value = "stage";
        placement.dispatchEvent(new Event("change"));
      }
      byId("closeEffects").onclick = () => {
        off();
        byId("heat").focus();
      };
      function resetClock() {
        lastWordElement = null;
        hits = 0;
        seekShow();
        lastBurst = -Infinity;
        nextBurst = media.currentTime + (bursts.value === "barrage" ? 0 : bursts.value === "auto" ? 0.25 : 8);
        lastCue = null;
        nextLineAtTop = true;
        nextLyric = player2.audio.currentTime + Number(gap.value);
      }
      function changeShow() {
        stopPreview();
        const settings = shows[preset.value];
        const insane = preset.value === "insane";
        if (insane) {
          heat.value = "off";
          changeHeat();
        }
        show?.clear();
        sparks.hidden = !settings;
        if (settings) {
          fireStyle.value = settings.style;
          shape.value = settings.type;
          bursts.value = String(settings.interval);
          radius.value = settings.size ?? 320;
          cluster.value = settings.amount ?? 2;
          captions.value = settings.text;
          gap.value = settings.gap;
          try {
            view.hidden = stage.hidden = false;
            if (show) show.setOptions({ ...qualitySettings(), baseStyle: settings.style, visuals: { explosionFlashes: preset.value !== "lyrics" } });
            else show = new GrandFireworks({
              mode: "contained",
              container: sparks,
              autoStart: false,
              zIndex: 1,
              ...qualitySettings(),
              renderer: { preferred: "webgl2" },
              baseStyle: settings.style,
              visuals: { explosionFlashes: preset.value !== "lyrics" }
            });
          } catch (error) {
            console.warn("Fireworks unavailable", error);
            sparks.hidden = preset.disabled = true;
            preset.value = "off";
          }
        }
        if (bursts.value === "auto" && preset.value !== "off") prepareShow();
        resetClock();
        controls();
        if (insane && !sparks.hidden) {
          if (grandFinale && !grandFinale.disabled) grandFinale.click();
          else burst(1);
        }
      }
      heat.onchange = () => backgrounds.has(heat.value) ? setLayerShader(backgrounds.get(heat.value)) : changeHeat();
      preset.onchange = changeShow;
      fireStyle.onchange = () => show?.setOptions({ baseStyle: fireStyle.value });
      for (const item of [cluster, radius, captions, gap, bursts, shape]) item.oninput = () => {
        if (item === captions && captions.value === "lyrics") gap.value = "every";
        if (item === bursts && bursts.value === "auto") prepareShow();
        resetClock();
        controls();
        if (preset.value === "lyrics") return;
        note.textContent = "Custom settings \xB7 " + (bursts.value === "timer" ? "Every 8 seconds" : bursts.selectedOptions[0].text);
      };
      byId("customize").onclick = (event) => {
        const tweaks = byId("tweaks");
        tweaks.hidden = !tweaks.hidden;
        event.currentTarget.setAttribute("aria-expanded", String(!tweaks.hidden));
        event.currentTarget.textContent = tweaks.hidden ? "Customize" : "Less";
      };
      function off() {
        heat.value = preset.value = "off";
        changeHeat();
        changeShow();
      }
      byId("reset").onclick = off;
      const effectsToggle = byId("effectsToggle");
      let rememberedEffects = { background: "cool", fireworks: "lyrics" };
      if (effectsToggle) effectsToggle.onclick = () => {
        if (milkdrop?.active || heat.value !== "off" || preset.value !== "off") {
          rememberedEffects = { background: heat.value, fireworks: preset.value, milk: milkdrop?.active };
          off();
        } else {
          heat.value = rememberedEffects.background;
          preset.value = rememberedEffects.fireworks;
          if (rememberedEffects.milk) milkdrop.start();
          else changeHeat();
          changeShow();
        }
      };
      let finaleReadyAt = 0, finaleTimer;
      const grandFinale = byId("grandFinale");
      if (grandFinale) grandFinale.onclick = () => {
        if (!show || performance.now() < finaleReadyAt) return;
        const intense = preset.value === "insane" && qualityLevel === 0;
        const budget = qualityLevel || intense ? qualitySettings().show : { maxParticles: 8e3, maxRockets: 14 };
        const finale = {
          type: "super-grand-finale",
          trails: intense ? 20 : qualityLevel === 2 ? 3 : qualityLevel ? 5 : 8,
          burstScale: intense ? 2 : 1,
          particleScale: intense ? 2 : qualityLevel ? 0.65 : 0.9
        };
        show.setOptions({ show: budget, finale });
        show.launchFinale({ stopAfter: false, forceSuper: true });
        document2.dispatchEvent(new CustomEvent("visualizationfinale", { detail: { show: budget, finale } }));
        finaleReadyAt = performance.now() + 1e4;
        grandFinale.disabled = true;
        clearTimeout2(finaleTimer);
        finaleTimer = setTimeout2(() => {
          show?.setOptions(qualitySettings());
          controls();
        }, 1e4);
      };
      function cycleBackground(direction = 1) {
        if (heat.disabled) return;
        const pool = [...backgrounds.values()];
        if (!pool.length) return;
        const current = activeLayers()[selectedLayer]?.effect;
        const found = pool.indexOf(current), index = found < 0 && direction < 0 ? 0 : found, next = (index + (direction < 0 ? -1 : 1) + pool.length) % pool.length;
        setLayerShader(pool[next]);
      }
      function cycleLook() {
        if (heat.disabled) return;
        const current = visualizationLooks.indexOf(heat.value);
        heat.value = visualizationLooks[(current + 1) % visualizationLooks.length];
        changeHeat();
      }
      function randomize() {
        randomLayers();
      }
      function randomLayers(requested, withMilk = false) {
        if (heat.disabled) return;
        layeredCount = Math.min(layerLimit(), Number.isFinite(requested) ? requested : activeLayers().length || 2);
        layeredMix = [];
        heat.value = "random-duo";
        changeHeat(withMilk);
        layerMessage("");
      }
      function setLayerCount(requested) {
        if (heat.disabled) return;
        const count = Math.max(1, Math.min(layerLimit(), requested));
        if (!activeLayers().length) {
          heat.value = "mild";
          changeHeat();
        }
        const layers = activeLayers();
        for (const layer of layers.slice(count)) layer.remove({ duration: 0 });
        const used = new Set(activeLayers().map((layer) => layer.effect));
        while (activeLayers().length < count) {
          const pool = [...backgrounds.values()].filter((effect2) => !used.has(effect2));
          const effect = pool[Math.floor(Math.random() * pool.length)];
          used.add(effect);
          let name;
          do {
            name = "player-layer-" + layerSerial++;
          } while (scene.groups.some((group) => group.group === name));
          scene.add({ group: name, every: [12, 22], backgrounds: [{ effect, palette: randomPalette(), effects: [...backgrounds.values()], order: "shuffle", vary: true, colorCycle: true, blend: "screen", transparency: 55, morph: 40, speed: 28, transition: "morph", transitionDuration: 2200 }] });
        }
        heat.value = "custom";
        layeredCount = count;
        currentLayerCount = count;
        if (qualityLevel) scene.set({ quality: renderQuality() });
        layerMessage(requested > count ? "Performance protection limits backgrounds to " + count + " layers." : "");
        syncLayerControls();
        controls();
      }
      function cycleLayers() {
        if (heat.disabled) return;
        setLayerCount(activeLayers().length % layerLimit() + 1);
      }
      if (byId("previousBackground")) byId("previousBackground").onclick = () => cycleBackground(-1);
      if (byId("nextBackground")) byId("nextBackground").onclick = () => cycleBackground(1);
      if (byId("nextVisualization")) byId("nextVisualization").onclick = cycleLook;
      if (byId("randomVisualization")) byId("randomVisualization").onclick = randomize;
      if (byId("randomLayers")) byId("randomLayers").onclick = randomLayers;
      if (byId("cycleLayers")) byId("cycleLayers").onclick = cycleLayers;
      function shortcutLook(key) {
        if (key === 6) {
          if (preset.disabled) return;
          preset.value = "insane";
          changeShow();
          return;
        }
        if (key >= 4) randomLayers(key === 4 ? 2 : 4);
        else milkdrop?.start(["solo", "blend", "cycle"][key - 1]);
      }
      const milkdrop = byId("milkdropTab") ? setupMilkDrop(player2, sky, (mode, background) => {
        stopPreview();
        if (mode !== "solo" && !heat.disabled) {
          if (background) {
            configureBackground(background, true);
            heat.value = "custom";
            controls();
          } else randomLayers(mode === "cycle" ? 2 : 1, true);
          if (!sky.hidden) {
            syncMeter();
            return true;
          }
        }
        heat.value = "off";
        sky.hidden = true;
        scene?.pause();
        syncMeter();
        controls();
      }, () => {
        syncMeter();
        controls();
      }, shareMilkAudio) : null;
      heat.value = preset.value = "off";
      full.checked = false;
      changeShow();
      changeHeat();
      performanceSampler = visualFrameSampler(({ fps, slow }) => {
        lastFps = fps;
        if (slow) reduceQuality();
        updatePerformanceStatus();
      });
      document2.addEventListener("visibilitychange", performanceVisibility);
      if (byId("retryQuality")) byId("retryQuality").onclick = () => {
        qualityLevel = 0;
        show?.clear();
        lastWordElement = null;
        show?.setOptions(qualitySettings());
        scene?.set({ quality: renderQuality() });
        renderInfo();
        performanceSampler.reset();
        lastFps = void 0;
        layerMessage("Full quality restored. Use Random + Morph to add layers.");
        updatePerformanceStatus();
        controls();
      };
      updatePerformanceStatus();
      refreshPerformance();
      function burst(strength, event) {
        if (!show || sparks.hidden || document2.hidden) return;
        const width = sparks.clientWidth, height = sparks.clientHeight;
        if (!width || !height) return;
        const amount = event?.count ?? Number(cluster.value);
        const offset = Math.floor(Math.random() * types.length);
        const left = Math.random() < 0.5;
        const extent = Math.min(width, height);
        for (let i = 0; i < amount; i++) {
          const x = amount === 1 ? left ? 0.3 : 0.7 : (i + 0.5) / amount;
          const type = shape.value === "mixed" ? types[(offset + i) % types.length] : shape.value;
          const middle = i === 1 && amount === 3;
          const size = event ? extent * (amount === 1 ? 0.44 : middle ? 0.42 : 0.35) : Math.min(width * 0.32, height * 0.58, Number(radius.value) * (0.72 + 0.28 * strength) * (1 - i * 0.05));
          const intense = bursts.value === "barrage" && !event;
          const options = {
            radius: intense ? Math.min(width * 0.32, height * 0.58, Number(radius.value)) : size,
            type,
            density: intense && !qualityLevel ? 8 : intense || event?.accent ? 1.45 : amount > 2 ? 0.75 : 1.3,
            sound: false
          };
          if (event) {
            const targetX = width * (amount === 3 ? 0.16 + i * 0.34 : x);
            const targetY = height * (middle ? 0.34 : 0.42 + Math.random() * 0.15);
            const duration = event.delay > 0.08 ? event.delay * 1e3 / media.playbackRate : 820;
            launchShell({ ...options, x: targetX, y: targetY }, duration);
          } else {
            launchShell({
              ...options,
              x: width * (0.5 + (x - 0.5) * (full.checked ? 1 : 0.6) + (Math.random() - 0.5) * 0.09),
              y: height * (0.18 + Math.random() * 0.54)
            });
          }
        }
      }
      const salvos = [
        [[0.16, 0], [0.84, 200]],
        [[0.14, 0], [0.5, 180], [0.86, 360]],
        [[0.5, 0], [0.29, 180], [0.71, 180], [0.11, 360], [0.89, 360]]
      ];
      let salvoIndex = 0, lastLyricPalette = -1;
      const isFullScreen = () => full.checked || document2.body.classList.contains("showtime") || document2.body.classList.contains("max-player");
      const lyricLane = (top) => isFullScreen() ? top ? 0.28 : 0.72 : top ? 0.22 : 0.78;
      function frameText(isTitle, lineY) {
        const width = sparks.clientWidth, height = sparks.clientHeight;
        const salvo = salvos[salvoIndex++ % salvos.length];
        for (const [x, delay] of salvo) {
          const center = x === 0.5;
          let targetY = center ? isTitle ? 0.46 : 0.16 : 0.29;
          if (lineY !== void 0) targetY = lineY + (lineY < 0.5 ? -1 : 1) * (center ? 0.12 : -0.11);
          const shellRadius = Math.min(width * 0.11, height * 0.14);
          if (!isTitle && isFullScreen()) {
            const inset = Math.min(0.45, (Math.max(24, height * 0.08) + shellRadius) / height);
            targetY = Math.max(inset, Math.min(1 - inset, targetY));
          }
          launchShell({
            x: width * x,
            y: height * targetY,
            radius: shellRadius,
            density: 0.7,
            type: shape.value === "mixed" ? types[Math.floor(Math.random() * types.length)] : shape.value,
            sound: false
          }, 760 + delay);
        }
      }
      function write(text, isTitle, lineY) {
        if (!show || sparks.hidden || !text || document2.hidden) return;
        const large = isFullScreen();
        const message = isTitle ? String(text).slice(0, 72) : text;
        const width = sparks.clientWidth, height = sparks.clientHeight;
        const fontSize = Math.round(Math.max(24, Math.min(180, width * 0.085, height * 0.14)));
        const lineLength = Math.max(12, Math.min(26, Math.round(width * 1.5 / fontSize)));
        const options = {
          enabled: true,
          exclusive: false,
          synchronizeExplosions: false,
          maxWidth: isTitle ? 0.8 : 0.9,
          maxLines: isTitle ? 2 : message.split(/\s+/).length,
          maxCharacters: isTitle ? 72 : message.length,
          maxCharactersPerLine: isTitle ? Math.max(24, lineLength) : lineLength,
          horizontalPosition: 0.5,
          verticalPosition: lineY ?? (large ? isTitle ? 0.13 : 0.76 : 0.46),
          tilt: 0,
          fontSize,
          holdDuration: isTitle ? 1800 : 2300,
          colors: ["#ffe281", "#ffffff"]
        };
        if (!isTitle) {
          const palette = lyricFireworkPalette(lastLyricPalette);
          lastLyricPalette = palette.index;
          options.colors = palette.colors;
          if (large) Object.assign(options, lyricFireworkLayout(message, width, height, lineY ?? 0.72));
        }
        if (preset.value !== "lyrics") frameText(isTitle, lineY);
        if (isTitle) document2.dispatchEvent(new CustomEvent("visualizationtitle", { detail: { message, options } }));
        show.launchText(message, options).catch((error) => console.warn("Text effect unavailable", error));
      }
      function sparkleWord(element, colors) {
        const row = element?.closest(".current"), end = Number(row?.dataset.end), previewEnd = Number(row?.dataset.previewEnd);
        const holdDuration = Number.isFinite(previewEnd) ? Math.max(1800, previewEnd - performance.now() + 1e3) : Number.isFinite(end) ? Math.max(1800, (end - media.currentTime) * 1e3 + 1e3) : 2400;
        emitLyricFirework(show, element, { host: sparks, colors, holdDuration, qualityLevel, lane: byId("showLine").style.getPropertyValue("--lyric-lane") || "72%" });
      }
      let wordColors = ["#7cecff", "#3ba6ff"];
      function lyricVisibility() {
        if (byId("placement")?.value === "off") {
          show?._clearTextEffects();
          lastWordElement = null;
        }
        controls();
      }
      document2.addEventListener("lyricvisibilitychange", lyricVisibility);
      let resizeTimer;
      const fireworksResize = new ResizeObserver(() => {
        clearTimeout2(resizeTimer);
        resizeTimer = setTimeout2(() => {
          if (!show || sparks.hidden) return;
          show._resize();
          show._clearTextEffects();
          lastWordElement = null;
          if (previewTimer && preset.value === "lyrics") {
            const row = byId("showLine").querySelector(".current"), active2 = row?.querySelector(".sing");
            if (active2) for (const span of row.children) {
              sparkleWord(span, wordColors);
              if (span === active2) break;
            }
          }
        }, 120);
      });
      fireworksResize.observe(sparks);
      function followWords(time) {
        const display = byId("showLine");
        if (!display || display.hidden) return;
        const cue = tracks2.lyricStart(time), word = display.querySelector(".current .sing");
        if (cue === null) {
          show.textBlocks = show.textBlocks.filter((block) => !block.cfg.lyricLane);
          for (const particle of show.particles) if (particle.text && particle.lyricLane) particle.releaseAt = Math.min(particle.releaseAt, show.effectTime);
          lastWordElement = null;
          return;
        }
        const newCue = cue !== null && cue !== lastCue;
        if (newCue) {
          lastCue = cue;
          const palette = lyricFireworkPalette(lastLyricPalette);
          lastLyricPalette = palette.index;
          wordColors = palette.colors;
          const lane = lyricLane(nextLineAtTop);
          nextLineAtTop = !nextLineAtTop;
          const laneKey = lane * 100 + "%";
          show.textBlocks = show.textBlocks.filter((block) => block.cfg.lyricLane !== laneKey);
          for (const particle of show.particles) if (particle.text && particle.lyricLane === laneKey) particle.releaseAt = Math.min(particle.releaseAt, show.effectTime);
          display.style.setProperty("--lyric-lane", laneKey);
          display.style.setProperty("--lyric-color", wordColors[0]);
          const size = isFullScreen() ? lyricFireworkLayout(display.textContent, sparks.clientWidth, sparks.clientHeight, lane).fontSize : Math.max(22, Math.min(38, sparks.clientWidth * 0.07));
          display.style.fontSize = size + "px";
        }
        if (word && word !== lastWordElement) {
          if (newCue || !lastWordElement) {
            for (const span of display.querySelectorAll(".current span")) {
              sparkleWord(span, wordColors);
              if (span === word) break;
            }
          } else sparkleWord(word, wordColors);
          lastWordElement = word;
        } else if (!word) lastWordElement = null;
      }
      function onBeat({ strength }) {
        if (!show || sparks.hidden || !Number(bursts.value)) return;
        if (++hits % Number(bursts.value) !== 0) return;
        const now = performance.now();
        if (now - lastBurst < 310) return;
        lastBurst = now;
        burst(strength);
      }
      function follow() {
        if (!show || sparks.hidden || media.paused || media.seeking || media.readyState < 2) return;
        const t = media.currentTime;
        if (!started && t > 0.25) {
          started = true;
          if (t < 3 && ["both", "title"].includes(captions.value)) write(tracks2.songTitle(), true);
        }
        if (bursts.value === "auto") {
          if (t < lastTime) resetClock();
          lastTime = t;
          let event;
          while (nextEvent < plan.length && plan[nextEvent].time <= t + flight) event = plan[nextEvent++];
          if (event && t - event.time < 0.5) burst(1, { ...event, delay: event.time - t });
          else if (!plan.length && t >= nextBurst) {
            burst(1, { count: 1 });
            nextBurst = t + 2.5;
          }
        }
        if (bursts.value === "barrage" && t >= nextBurst) {
          burst(1);
          nextBurst = t + [0.64, 0.96, 1.28][qualityLevel];
        }
        if (bursts.value === "timer" && t >= nextBurst) {
          burst(0.9);
          nextBurst = t + 8;
        }
        if (!["both", "lyrics"].includes(captions.value)) return;
        followWords(t);
      }
      let lastTime = 0;
      media.addEventListener("trackchange", (event) => {
        song = { file: event.detail.file };
        plan = [];
        lastTime = 0;
        started = false;
        resetClock();
        show?.clear();
      });
      media.addEventListener("loadedmetadata", () => {
        if (preset.value !== "off" && bursts.value === "auto") prepareShow();
      });
      media.addEventListener("seeking", () => {
        if (bursts.value === "auto") show?.clear();
        resetClock();
        if (media.currentTime === 0) started = false;
      });
      media.addEventListener("timeupdate", follow);
      const response = { bass: 0, mid: 0, treble: 0, beat: 0, level: 0 };
      let pulseRate = 0, lastPulse = -Infinity, envelope = 0;
      let edges, previousFrame = 0, accent = 0;
      function resetResponse() {
        lastWordElement = null;
        if (media.seeking) show?._clearTextEffects();
        pulseRate = envelope = 0;
        lastPulse = -Infinity;
        previousFrame = accent = 0;
        for (const key of Object.keys(response)) response[key] = 0;
        liveMeter = false;
        if (!previewTimer) scene?.setAudio(response);
      }
      function shareMilkAudio(levels, audio2) {
        if (!scene || sky.hidden || previewTimer || !levels || !sharedLevels()) return;
        const percent = (value) => Math.max(0, Math.min(100, (value || 0) * 50));
        const { bass, mid, treb, bass_att, mid_att, treb_att } = levels;
        response.bass = percent(bass);
        response.mid = percent(mid);
        response.treble = percent(treb);
        response.beat = percent(3 * Math.max(bass - bass_att, mid - mid_att, treb - treb_att));
        response.level = percent(0.5 * bass_att + 0.3 * mid_att + 0.2 * treb_att);
        if (scene.needsDetailedAudio && audio2?.freqArray?.length) {
          const bins2 = audio2.freqArray;
          const spectrum2 = Array.from({ length: 64 }, (_, i) => Math.min(100, bins2[Math.floor(i * bins2.length / 64)] * 100 / 255));
          scene.setAudio({ ...response, spectrum: spectrum2 });
        } else scene.setAudio(response);
      }
      function driveBackground(bins2, now) {
        if (sharedLevels()) return;
        if (!scene || sky.hidden || previewTimer || !edges) return;
        if (liveMeter || media.paused || media.seeking) return;
        const dt = previousFrame ? Math.min(0.1, (now - previousFrame) / 1e3) : 1 / 60;
        previousFrame = now;
        function band(i) {
          const start = edges[i], stop = edges[i + 1];
          let sum = 0;
          for (let k = start; k < stop; k++) sum += bins2[k];
          return sum / Math.max(1, stop - start) * (100 / 255);
        }
        const low = band(0), mid = band(1), high = band(2);
        const energy = 0.6 * low + 0.4 * mid;
        pulseRate *= Math.exp(-dt / 3);
        if (energy > 38 && energy > envelope + 9 && now - lastPulse > 260) {
          pulseRate += 1 / 3;
          lastPulse = now;
        }
        envelope += (energy - envelope) * (1 - Math.exp(-dt / 0.18));
        const drive = Math.max(0, Math.min(1, (pulseRate - 0.85) / 1.35));
        function smooth(value, target) {
          const seconds = target > value ? 0.65 - 0.49 * drive : 1.25 - 0.83 * drive;
          return value + (target - value) * (1 - Math.exp(-dt / seconds));
        }
        const attack = Math.max(low - response.bass, mid - response.mid);
        accent = Math.max(accent * Math.exp(-dt / 0.32), Math.min(50, Math.max(0, attack - 12) * 1.4));
        response.beat = smooth(response.beat, accent * (0.15 + 0.85 * drive));
        response.bass = smooth(response.bass, Math.max(low, mid * 0.55));
        response.mid = smooth(response.mid, mid);
        response.treble = smooth(response.treble, high);
        response.level = 0.35 * response.bass + 0.5 * response.mid + 0.15 * response.treble;
        scene.setAudio(scene.needsDetailedAudio ? { ...response, spectrum: Array.from({ length: 64 }, (_, index) => bins2[Math.floor(index * bins2.length / 64)] * 100 / 255) } : response);
      }
      media.addEventListener("playing", syncMeter);
      media.addEventListener("seeked", syncMeter);
      media.addEventListener("pause", resetResponse);
      media.addEventListener("seeking", resetResponse);
      media.addEventListener("trackchange", resetResponse);
      function listen(input) {
        if (input === analyser2) return;
        analyser2 = input;
        const hz = input.context.sampleRate / input.fftSize;
        edges = [25, 160, 2200, 11e3].map((f) => Math.min(input.frequencyBinCount, Math.max(1, Math.round(f / hz))));
        resetResponse();
        syncMeter();
      }
      function updatePreview() {
        if (preset.value === "lyrics") preview.disabled = !media.paused;
      }
      media.addEventListener("play", updatePreview);
      media.addEventListener("pause", updatePreview);
      function stopPreview() {
        if (!previewTimer) return;
        clearInterval(previewTimer);
        previewTimer = null;
        show?._clearTextEffects();
        lastWordElement = null;
        preview.textContent = byId("effectsToggle") ? "Preview visualizations" : "Preview effects";
        document2.dispatchEvent(new CustomEvent("lyricpreviewchange", { detail: false }));
        document2.dispatchEvent(new Event("lyricdisplayrefresh"));
        scene?.setAudio(analyser2 ? response : null);
        syncMeter();
      }
      preview.onclick = () => {
        if (previewTimer) return stopPreview();
        if (preset.value === "lyrics") {
          let sampleLine2 = function() {
            for (const span2 of row.children) span2.classList.remove("sing", "lit");
            const span = row.children[step2++];
            if (!span) {
              clearInterval(previewTimer);
              previewTimer = setTimeout2(stopPreview, 5e3);
              return;
            }
            span.classList.add("sing", "lit");
            sparkleWord(span, wordColors);
          };
          var sampleLine = sampleLine2;
          if (!media.paused) return;
          document2.dispatchEvent(new CustomEvent("lyricpreviewchange", { detail: true }));
          const display = byId("showLine"), row = document2.createElement("div");
          row.className = "current";
          const words = "Each word sparkles in its own place".split(" ");
          row.dataset.previewEnd = performance.now() + words.length * 650 + 300;
          for (const word of words) {
            const span = document2.createElement("span");
            span.textContent = word + " ";
            row.append(span);
          }
          display.replaceChildren(row);
          display.hidden = false;
          display.style.setProperty("--lyric-lane", "28%");
          display.style.fontSize = lyricFireworkLayout(words.join(" "), sparks.clientWidth, sparks.clientHeight, 0.28).fontSize + "px";
          let step2 = 0;
          preview.textContent = "Stop preview";
          previewTimer = setInterval(sampleLine2, 650);
          syncMeter();
          sampleLine2();
          return;
        }
        if (!media.paused) {
          burst(1, bursts.value === "auto" ? { count: 2 } : null);
          return;
        }
        let step = 0;
        function pulse() {
          const bass = 50 + 50 * Math.cos(step * 0.3);
          if (!sky.hidden) scene?.setAudio({ bass, mid: 100 - bass, treble: bass / 2, beat: step % 12 ? 0 : 100 });
          if (bursts.value === "auto") {
            if (step === 0 || step === 32) burst(1, { count: step ? 3 : 1, accent: !!step, delay: flight });
          } else if (step % 12 === 0 && (bursts.value === "timer" ? step === 0 : step / 12 % Number(bursts.value) === 0)) burst(0.96);
          if (++step >= 58) stopPreview();
        }
        preview.textContent = "Stop preview";
        previewTimer = setInterval(pulse, 50);
        syncMeter();
        pulse();
      };
      function destroy() {
        milkdrop?.destroy();
        contextMenu?.destroy();
        cancelAnimationFrame(performanceFrame);
        clearTimeout2(finaleTimer);
        document2.removeEventListener("visibilitychange", performanceVisibility);
        document2.removeEventListener("lyricvisibilitychange", lyricVisibility);
        fireworksResize.disconnect();
        clearTimeout2(resizeTimer);
        document2.body.classList.remove("word-fireworks");
        clearInterval(previewTimer);
        media.removeEventListener("play", updatePreview);
        media.removeEventListener("pause", updatePreview);
        unsubscribe?.();
        media.removeEventListener("playing", syncMeter);
        media.removeEventListener("seeked", syncMeter);
        media.removeEventListener("pause", resetResponse);
        media.removeEventListener("seeking", resetResponse);
        media.removeEventListener("trackchange", resetResponse);
        scene?.destroy();
        backgroundSurface?.destroy();
        show?.destroy();
      }
      function setBackground(config) {
        if (!window2.GrandBackgrounds) throw new Error("Load Grand Backgrounds JS before setting a scene.");
        stopPreview();
        configureBackground(config);
        heat.value = "custom";
        controls();
      }
      let lastRemoteReduction = -Infinity;
      const contextRegistry = /* @__PURE__ */ new Map();
      function lyricMode(mode) {
        const placement = byId("placement");
        if (mode === "off") {
          if (placement) placement.value = "off";
          if (preset.value === "lyrics") {
            preset.value = "off";
            changeShow();
          } else {
            captions.value = "off";
            controls();
          }
        } else {
          if (placement?.value === "off") placement.value = "bar";
          if (mode === "dissolve") {
            if (preset.value === "off") {
              preset.value = "lyrics";
              changeShow();
            } else {
              captions.value = "lyrics";
              controls();
            }
          } else if (preset.value === "lyrics") {
            preset.value = "off";
            changeShow();
          } else {
            captions.value = "off";
            controls();
          }
        }
        placement?.dispatchEvent(new Event("change"));
        document2.dispatchEvent(new Event("lyricvisibilitychange"));
        controls();
      }
      if (byId("lyricRendering")) byId("lyricRendering").onchange = () => lyricMode(byId("lyricRendering").value);
      function editLayer(number, patch) {
        const layer = activeLayers()[number - 1];
        if (!layer) return;
        selectedLayer = number - 1;
        layer.set(patch);
        heat.value = "custom";
        syncLayerControls();
        controls();
      }
      function disableLayer(number) {
        const layer = activeLayers()[number - 1];
        if (!layer) return;
        layer.remove({ duration: 0 });
        if (!activeLayers().length) {
          heat.value = "off";
          changeHeat();
        } else {
          heat.value = "custom";
          syncLayerControls();
          controls();
        }
      }
      function randomLayer(number) {
        const layer = activeLayers()[number - 1];
        if (!layer) return;
        const pool = [...backgrounds.values()].filter((effect) => effect !== layer.effect), palettes = (GrandBackgrounds.palettes || ["ocean", "sunset", "forest", "candy", "ember"]).filter((name) => name !== "original");
        editLayer(number, { effect: pool[Math.floor(Math.random() * pool.length)], palette: palettes[Math.floor(Math.random() * palettes.length)], effects: [...backgrounds.values()], order: "shuffle", vary: true, colorCycle: true, transition: "morph", morph: 25 + Math.round(Math.random() * 50), speed: 15 + Math.round(Math.random() * 40), density: 30 + Math.round(Math.random() * 40) });
        scene.change(layer.group, { every: [8, 20], beats: [4, 12], moments: false });
      }
      function contextActions() {
        contextRegistry.clear();
        function item(id, label, run, extra2 = {}) {
          if (run) contextRegistry.set(id, run);
          return { id, label, run, ...extra2 };
        }
        const branch = (id, label, items, extra2 = {}) => item(id, label, null, { items, ...extra2 });
        const looks = [
          "MilkDrop only",
          "MilkDrop + 1 background \xB7 10s / 10s",
          "MilkDrop + 2 backgrounds \xB7 12s / 8s",
          "2 random backgrounds",
          "4 random backgrounds",
          "Insane \xB7 Cinematic fireworks only"
        ];
        const result = [branch("quick-looks", "Visualization presets", looks.map((label, index) => {
          const key = index + 1;
          return item("preset-" + key, label, () => shortcutLook(key), {
            key: "Shift+" + key,
            disabled: key === 6 ? preset.disabled : key >= 4 ? heat.disabled : !milkdrop
          });
        }))];
        for (let number = 1; number <= 5; number++) {
          const layer = activeLayers()[number - 1], settings = layer?.get() || {}, prefix = "layer-" + number;
          const patch = (key, value) => editLayer(number, key === "palette" ? paletteSettings(value) : { [key]: value });
          const choices2 = (key, values) => values.map(([label, value]) => item(prefix + "-" + key + "-" + value, label, () => patch(key, value), { checked: key === "palette" ? value === "random" ? !!settings.colorCycle : !settings.colorCycle && settings[key] === value : settings[key] === value }));
          const list = [item(prefix + "-enable", layer ? "Disable this background" : "Enable background " + number, () => layer ? disableLayer(number) : setLayerCount(number), { disabled: !layer && number > layerLimit() })];
          list.push(item(prefix + "-select", "Select / configure this layer\u2026", () => {
            selectLayer(number);
            window2.visualizationPanel?.open("backgrounds");
          }, { disabled: !layer }));
          list.push(item(prefix + "-random", "Random effect + colours + morph", () => randomLayer(number), { disabled: !layer }));
          list.push(branch(prefix + "-effects", "Specific effect", [
            branch(prefix + "-looks", "Looks from the example", Object.entries(PLAYER_BACKGROUND_LOOKS).map(([id, look]) => item(prefix + "-look-" + id, look.name, () => {
              selectLayer(number);
              setLayerShader("look:" + id);
            }, { checked: layerLooks.get(layer) === id }))),
            ...(window2.GrandBackgrounds?.effects || []).map(({ slug, name }) => item(prefix + "-effect-" + slug, name, () => {
              selectLayer(number);
              setLayerShader(slug);
            }, { checked: layer?.effect === slug }))
          ], { disabled: !layer }));
          list.push(branch(prefix + "-colours", "Colours", choices2("palette", [["Random", "random"], ["Ocean", "ocean"], ["Sunset", "sunset"], ["Forest", "forest"], ["Candy", "candy"], ["Ember", "ember"], ["Original", "original"]]), { disabled: !layer }));
          list.push(branch(prefix + "-blend", "Blend", choices2("blend", ["normal", "screen", "add", "overlay", "lighten", "multiply", "difference"].map((value) => [humanize(value), value])), { disabled: !layer }));
          for (const [key, label, values] of [["morph", "Morph", [0, 25, 50, 75, 100]], ["transparency", "Transparency", [0, 25, 50, 75, 100]], ["speed", "Speed", [0, 15, 40, 75, 100]], ["density", "Density", [15, 30, 50, 75, 100]]]) list.push(branch(prefix + "-" + key, label, choices2(key, values.map((value) => [value + "%", value])), { disabled: !layer }));
          const schedules = [["Hold", 0, 0, false], ["Every 8\u201320 seconds", [8, 20], 0, false], ["Every 4\u201312 beats", 0, [4, 12], false], ["Time or beat", [8, 20], [4, 12], false], ["Musical moments with time limit", 20, 0, true]];
          list.push(branch(prefix + "-switch", "Automatic switching", schedules.map(([label, every, beats, moments], index) => item(prefix + "-schedule-" + index, label, () => {
            editLayer(number, { effects: [...backgrounds.values()], order: "shuffle", vary: !!(every || beats || moments), colorCycle: !!(every || beats || moments), transition: "morph" });
            const target = activeLayers()[number - 1];
            if (target) scene.change(target.group, { every, beats, moments });
          })), { disabled: !layer }));
          result.push(branch(prefix, "Background " + number + (layer ? " \xB7 " + humanize(layer.effect.replaceAll("-", " ")) : " \xB7 Off"), list, { icon: layer ? "\u25CF" : "\u25CB" }));
        }
        result.push({ separator: true });
        result.push(branch("random-morph", "Random + Morph", [1, 2, 3, 4, 5].map((count) => item("random-morph-" + count, count + " background" + (count === 1 ? "" : "s"), () => randomLayers(count), { disabled: count > layerLimit() })), { icon: "\u219D" }));
        const resolutions = [...byId("backgroundResolution").options].map((option) => item("resolution-" + option.value, option.textContent, () => {
          byId("backgroundResolution").value = option.value;
          byId("backgroundResolution").dispatchEvent(new Event("change"));
        }, { checked: byId("backgroundResolution").value === option.value }));
        result.push(branch("performance", "Render / performance", [
          branch("resolution", "Background resolution", resolutions),
          item("quality-status", qualityLevel ? "Performance protection active" : "Automatic FPS protection on", null, { disabled: true }),
          item("quality-reduce", "Conserve GPU \xB7 at most 2 layers", reduceQuality, { disabled: qualityLevel >= 2 }),
          item("quality-retry", "Retry full quality", () => byId("retryQuality").click(), { disabled: !qualityLevel })
        ], { icon: "\u26A1" }));
        const mode = byId("placement")?.value === "off" ? "off" : document2.body.classList.contains("word-fireworks") ? "dissolve" : "standard";
        result.push(branch("lyrics", "Lyric rendering", [
          item("lyrics-dissolve", "Dissolving firework lyrics", () => lyricMode("dissolve"), { checked: mode === "dissolve" }),
          item("lyrics-standard", "Standard lyrics", () => lyricMode("standard"), { checked: mode === "standard" }),
          item("lyrics-off", "Lyrics off", () => lyricMode("off"), { checked: mode === "off" })
        ], { icon: "T" }));
        result.push({ separator: true });
        result.push(item("fullscreen", "Maximize player", () => window2.playerMaximize?.choose(), { key: "F", icon: "\u25A1" }));
        if (typeof window2.grandDisplayActions?.all === "function") result.push(branch("all-displays", "Open visualizer displays", [
          item("all-displays-open", "Open linked windows on all displays", () => window2.grandDisplayActions.all()),
          item("all-displays-stop", "Close all linked display windows", () => window2.grandDisplayActions.stop()),
          item("screen-picker", "Choose displays\u2026", () => byId("chooseDisplay").click())
        ]));
        result.push(item("visualizations-toggle", "Toggle visualizations", () => {
          const button = byId("effectsToggle") || document2.querySelector(".global-visual input");
          button?.click();
        }, { key: "V" }));
        result.push(branch("configure", "Edit visualizations\u2026", [
          item("configure-backgrounds", "Backgrounds", () => window2.visualizationPanel?.open("backgrounds")),
          item("configure-fireworks", "Fireworks", () => window2.visualizationPanel?.open("fireworks")),
          item("configure-milkdrop", "MilkDrop", () => window2.visualizationPanel?.open("milkdrop"))
        ]));
        if (byId("shortcuts")) result.push(item("keyboard-help", "Keyboard shortcuts", () => byId("shortcuts").click(), { key: "?" }));
        if (byId("playerAbout")) result.push(item("player-about", "About Grand Music Player JS", () => byId("playerAbout").click()));
        return result;
      }
      function menuSnapshot() {
        function serialize(items) {
          return items.map(({ id, label, key, icon: icon2, separator, checked, disabled, items: items2 }) => ({ id, label, key, icon: icon2, separator, checked: typeof checked === "function" ? checked() : checked, disabled: typeof disabled === "function" ? disabled() : disabled, ...items2 ? { children: serialize(typeof items2 === "function" ? items2() : items2) } : {} }));
        }
        return serialize(contextActions());
      }
      function runContextAction(id) {
        const action = contextRegistry.get(id);
        if (action) action();
        return !!action;
      }
      const contextMenu = typeof setupVisualizationMenu === "function" ? setupVisualizationMenu({ target: view, ignore: (target) => !!target.closest("button,select,input,a,header,#visualizationHud"), actions: contextActions }) : null;
      let menuCache, menuCachedAt = -Infinity;
      function reportPerformance({ slow }) {
        if (slow && performance.now() - lastRemoteReduction > 2e4) {
          lastRemoteReduction = performance.now();
          reduceQuality();
        }
      }
      function displaySnapshot() {
        tracks2.sync?.();
        const row = byId("showLine").querySelector(".current") || byId("lyricBar")?.querySelector(".current") || byId("words")?.querySelector(".current"), words = row ? [...row.children] : [];
        const end = Number(row?.dataset.end), previewEnd = Number(row?.dataset.previewEnd);
        if (!menuCache || performance.now() - menuCachedAt > 1e3) {
          menuCache = menuSnapshot();
          menuCachedAt = performance.now();
        }
        return {
          contextMenu: menuCache,
          audioResponse: { ...response },
          background: sky.hidden ? null : scene?.getConfig(),
          fireworks: sparks.hidden ? null : { ...qualitySettings(), baseStyle: fireStyle.value, visuals: { explosionFlashes: preset.value !== "lyrics" } },
          qualityLevel,
          renderResolution: renderResolution?.value || "auto",
          lyricRendering: byId("lyricRendering")?.value || "standard",
          preset: preset.value,
          shell: shape.value,
          amount: Number(cluster.value),
          timing: bursts.value,
          playing: !media.paused,
          ownerVisible: !document2.hidden,
          title: tracks2.songTitle(),
          lyrics: byId("placement")?.value !== "off" && words.length ? {
            cue: row.dataset.cueStart || row.dataset.previewEnd || row.textContent,
            words: words.map((word) => word.textContent.trim()),
            index: words.findIndex((word) => word.classList.contains("sing")),
            colors: wordColors,
            lane: byId("showLine").style.getPropertyValue("--lyric-lane") || "72%",
            holdDuration: Number.isFinite(previewEnd) ? Math.max(1800, previewEnd - performance.now() + 1e3) : Number.isFinite(end) ? Math.max(1800, (end - media.currentTime) * 1e3 + 1e3) : 2400
          } : null
        };
      }
      return {
        milkdrop,
        shortcutLook,
        listen,
        driveBackground,
        stopPreview,
        destroy,
        off,
        setBackground,
        scope,
        follow,
        cycleBackground,
        cycleLook,
        randomize,
        randomLayers,
        cycleLayers,
        selectLayer,
        setLayerCount,
        displaySnapshot,
        reportPerformance,
        runContextAction,
        contextActions,
        lyricMode,
        get background() {
          return scene;
        },
        get fireworks() {
          return show;
        }
      };
    }
    ;
    function setupDisplayManager({ player: player2, visuals: visuals2, status = () => {
    }, levels: providedLevels }) {
      let channel, timer, windows = [], analyser2, bins2, waveform, previousEnergy = 0, lastBeat = 0, lastMenus;
      const stopButton = document2.getElementById("stopDisplays");
      function stop() {
        clearInterval(timer);
        timer = void 0;
        channel?.postMessage({ kind: "close" });
        channel?.close();
        channel = void 0;
        for (const view of windows) try {
          if (!view.closed) view.close();
        } catch {
        }
        windows = [];
        if (stopButton) stopButton.hidden = true;
      }
      const allowedKey = (key) => [" ", "arrowleft", "arrowright", "arrowup", "arrowdown", "pageup", "pagedown", "p", "n", "m", "r", "v", "l", "[", "]", "/", "\\", "{", "}", "1", "2", "3", "4", "5", "!", "@", "#", "$", "%", "^", "6"].includes(key.toLowerCase());
      function audioLevels() {
        if (!analyser2 || player2.audio.paused) return { bass: 0, mid: 0, treble: 0, level: 0, beat: 0 };
        analyser2.getByteFrequencyData(bins2);
        analyser2.getFloatTimeDomainData(waveform);
        const spectrum2 = Array.from({ length: 64 }, (_, index) => {
          const from = Math.floor(index * bins2.length / 64), to = Math.max(from + 1, Math.floor((index + 1) * bins2.length / 64));
          let sum = 0;
          for (let spot = from; spot < to; spot++) sum += bins2[spot];
          return sum / (to - from) * 100 / 255;
        });
        const hz = analyser2.context.sampleRate / analyser2.fftSize;
        function band(from, to) {
          const first = Math.min(bins2.length - 1, Math.floor(from / hz)), last = Math.min(bins2.length, Math.max(first + 1, Math.ceil(to / hz)));
          let sum = 0;
          for (let i = first; i < last; i++) sum += bins2[i];
          return sum / (last - first) * 100 / 255;
        }
        const bass = band(25, 160), mid = band(160, 2200), treble = band(2200, 11e3), level = bass * 0.35 + mid * 0.5 + treble * 0.15, now = performance.now();
        const beat = bass > 35 && bass > previousEnergy + 8 && now - lastBeat > 250 ? 100 : 0;
        previousEnergy = bass;
        if (beat) lastBeat = now;
        return { bass, mid, treble, level, beat, spectrum: spectrum2, waveform: Array.from({ length: 64 }, (_, index) => waveform[Math.floor(index * waveform.length / 64)]) };
      }
      function send(force = false) {
        if (!channel) return;
        windows = windows.filter((view) => !view.closed);
        if (!windows.length) {
          stop();
          status("All display windows are closed.");
          return;
        }
        const state2 = visuals2.displaySnapshot(), menus = state2.contextMenu;
        if (!force && menus === lastMenus) delete state2.contextMenu;
        else lastMenus = menus;
        channel.postMessage({ kind: "state", state: state2, audio: providedLevels?.() || audioLevels(), sentAt: Date.now() });
      }
      function start(screens) {
        stop();
        if (typeof BroadcastChannel !== "function") {
          status("Linked display windows are unavailable in this browser.");
          return;
        }
        const token = crypto.randomUUID();
        channel = new BroadcastChannel("grand-player-displays-" + token);
        channel.onmessage = ({ data }) => {
          if (data?.kind === "ready") send(true);
          else if (data?.kind === "performance") visuals2.reportPerformance(data);
          else if (data?.kind === "configure" && ["backgrounds", "fireworks"].includes(data.section)) {
            document2.dispatchEvent(new Event("pointerdown"));
            window2.visualizationPanel?.open(data.section);
            window2.focus();
          } else if (data?.kind === "context-action" && typeof data.id === "string") visuals2.runContextAction?.(data.id);
          else if (data?.kind === "key" && typeof data.key === "string" && allowedKey(data.key)) {
            document2.body.dispatchEvent(new KeyboardEvent("keydown", { key: data.key, code: data.code || "", shiftKey: !!data.shiftKey, bubbles: true, cancelable: true }));
          }
        };
        for (const [index, screen] of screens.entries()) {
          const url = new URL("visualizer.html", document2.baseURI || location.href);
          url.hash = new URLSearchParams({ session: token, screen: String(index) }).toString();
          const features = "popup,left=" + screen.availLeft + ",top=" + screen.availTop + ",width=" + screen.availWidth + ",height=" + screen.availHeight;
          const view = window2.open(url.href, "grand-player-display-" + token + "-" + index, features);
          if (view) windows.push(view);
        }
        if (!windows.length) {
          stop();
          status("Chrome blocked the display windows. Allow pop-ups for this page, then choose All displays again.");
          return;
        }
        analyser2 = player2.getAnalyser();
        if (analyser2) {
          bins2 = new Uint8Array(analyser2.frequencyBinCount);
          waveform = new Float32Array(analyser2.fftSize);
        }
        timer = setInterval(send, 100);
        send();
        if (stopButton) stopButton.hidden = false;
        status(windows.length + " of " + screens.length + " display windows opened." + (windows.length < screens.length ? " Allow pop-ups and retry to open the rest." : " Use Enter fullscreen in any window where Chrome requires a click."));
      }
      if (stopButton) stopButton.onclick = () => {
        stop();
        status("All display windows closed.");
      };
      for (const [event, kind] of [["visualizationshell", "shell"], ["visualizationfinale", "finale"], ["visualizationtitle", "title"]]) document2.addEventListener(event, (event2) => channel?.postMessage({ kind, ...event2.detail }));
      window2.addEventListener("pagehide", stop);
      return { start, stop };
    }
    function setupDisplaySelection(options) {
      const manager = setupDisplayManager(options), get = (id) => document2.getElementById(id), choose = get("chooseDisplay");
      const supported = typeof window2.getScreenDetails === "function";
      if (!choose) return manager;
      choose.hidden = !supported;
      choose.textContent = "Open visualizer displays";
      if (!get("displayPicker")) {
        const dialog2 = document2.createElement("dialog");
        dialog2.id = "displayPicker";
        dialog2.setAttribute("aria-labelledby", "displayPickerHeading");
        dialog2.innerHTML = '<form method="dialog"><button aria-label="Close display picker">Close</button></form><h2 id="displayPickerHeading">Visualizer displays</h2><p>Open a linked visualizer window on one display, or all displays.</p><div id="displayChoices"></div>';
        document2.body.append(dialog2);
      }
      const dialog = get("displayPicker");
      document2.body.append(dialog);
      const close = dialog.querySelector('[aria-label="Close display picker"]');
      close.type = "button";
      close.onclick = () => dialog.close();
      dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        dialog.close();
      });
      get("displayPickerHeading").textContent = "Visualizer displays";
      const description = dialog.querySelector("p");
      if (description) description.textContent = "Open a separate visualizer window on one display, or on all displays.";
      const status = options.status || (() => {
      });
      async function all() {
        try {
          const details = await window2.getScreenDetails();
          manager.start(details.screens);
        } catch {
          status("Display access was not granted. Fullscreen on the current display remains available.");
        }
      }
      if (supported) window2.grandDisplayActions = { all, stop: () => {
        manager.stop();
        status("All display windows closed.");
      } };
      choose.onclick = async () => {
        choose.disabled = true;
        try {
          const details = await window2.getScreenDetails(), choices2 = get("displayChoices");
          choices2.replaceChildren();
          status("");
          if (details.screens.length > 1) {
            const button = document2.createElement("button");
            button.type = "button";
            button.textContent = "All displays \xB7 " + details.screens.length + " linked visualizer windows";
            button.onclick = () => {
              get("displayPicker").close();
              manager.start(details.screens);
            };
            choices2.append(button);
          }
          for (const [index, screen] of details.screens.entries()) {
            const button = document2.createElement("button");
            button.type = "button";
            button.textContent = (screen.label || "Display " + (index + 1)) + " \xB7 " + screen.width + " \xD7 " + screen.height + (screen.isPrimary ? " \xB7 Primary" : "");
            button.onclick = () => {
              get("displayPicker").close();
              manager.start([screen]);
            };
            choices2.append(button);
          }
          get("displayPicker").showModal();
        } catch {
          status("Display access was not granted. The player remains available on this page.");
        } finally {
          choose.disabled = false;
        }
      };
      return manager;
    }
    ;
    const byId = (id) => document2.getElementById(id);
    const video = document2.createElement("video");
    video.playsInline = true;
    byId("screen").append(video);
    const player = window2.GrandMusicPlayer({ audio: video, askToPlayOnLoad: window2.grandMusicPlayerOptions?.askToPlayOnLoad === true, startMusicMessage: window2.grandMusicPlayerOptions?.startMusicMessage });
    const { audio } = player;
    audio.controls = false;
    audio.volume = 0.8;
    const file = byId("file");
    const seek = byId("seek");
    const title = byId("title");
    const state = byId("state");
    const panel = byId("player");
    function describe(button, text) {
      button.title = text;
      button.setAttribute("aria-label", text);
    }
    function fill(input) {
      input.style.setProperty("--fill", 100 * input.value / (input.max || 100) + "%");
    }
    function clock(seconds) {
      if (!Number.isFinite(seconds)) return "0:00";
      return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
    }
    function updateTime() {
      seek.disabled = !Number.isFinite(audio.duration);
      seek.max = seek.disabled ? 1 : audio.duration;
      seek.value = audio.currentTime;
      fill(seek);
      const text = clock(audio.currentTime) + " / " + clock(audio.duration);
      byId("length").textContent = text;
      seek.setAttribute("aria-valuetext", text);
    }
    function transport(status) {
      state.textContent = status;
      describe(byId("play"), audio.paused ? "Play" : "Pause");
      describe(byId("cover"), audio.paused ? "Play" : "Pause");
      for (const button of [byId("play"), byId("cover")]) {
        button.querySelector("path").setAttribute("d", audio.paused ? "M7 4v16l13-8z" : "M5 4h5v16H5zM14 4h5v16h-5z");
      }
    }
    let artwork;
    const cover = byId("cover").querySelector("img");
    function clearCover() {
      cover.hidden = true;
      cover.removeAttribute("src");
      if (artwork) URL.revokeObjectURL(artwork);
      artwork = null;
    }
    function setCover(blob) {
      clearCover();
      if (!blob) return;
      artwork = URL.createObjectURL(blob);
      cover.src = artwork;
    }
    cover.draggable = false;
    cover.addEventListener("dragstart", (event) => event.preventDefault());
    cover.onload = () => {
      cover.hidden = false;
    };
    cover.onerror = () => {
      clearCover();
      byId("message").textContent = "Choose a valid cover image.";
    };
    const queue = setupQueue(file, openTrack, (item, blob) => tracks.setArtwork(item, blob));
    window2.playerMaximize = setupPlayerMaximize({ button: byId("expand"), anchor: () => byId("player"), media: audio, autoHide: window2.grandMusicPlayerOptions?.autoHide !== false, beforeChange(on) {
      if (on && panel.classList.contains("mini")) byId("mini").click();
    } });
    byId("open").onclick = () => queue.pick(false);
    byId("previousTrack").onclick = () => queue.previous(!audio.paused);
    byId("nextTrack").onclick = () => queue.next(!audio.paused);
    function refreshTrackButtons() {
      byId("previousTrack").disabled = !queue.hasPrevious;
      byId("nextTrack").disabled = !queue.hasNext;
    }
    document2.addEventListener("playerqueuechange", refreshTrackButtons);
    refreshTrackButtons();
    let selection = 0;
    async function openTrack(item, autoplay = true) {
      const request = ++selection;
      if (item.url && !(item.file instanceof File)) {
        player.clear();
        transport("Loading");
        title.textContent = item.title || item.file.name.replace(/[.]mp3$/i, "");
        try {
          const [response, text, image] = await Promise.all([fetch(item.url), demoText(item), demoCover(item)]);
          if (!response.ok) throw new Error("Track unavailable");
          const blob = await response.blob();
          if (request !== selection) return;
          if (text) item.sidecar = new Blob([text], { type: "text/plain" });
          item.cover = image;
          item.file = new File([blob], item.file.name, { type: "audio/mpeg", lastModified: 0 });
        } catch {
          if (request === selection) {
            transport("Error");
            title.textContent = "Unable to load this song. Choose another track.";
          }
          return;
        }
      }
      const track = item.file;
      visuals.stopPreview();
      clearCover();
      title.textContent = item.title || track.name.replace(/\.[^.]+$/, "") || track.name;
      title.title = item.title || track.name;
      transport("Loading");
      byId("screen").hidden = true;
      enableAnalysis();
      const scanFirst = byId("autoScan").value === "before" && /[.]mp3$/i.test(track.name);
      const pending = player.play(track, { autoplay: autoplay && !scanFirst });
      tracks.select(item);
      try {
        if (await pending) {
          if (!autoplay || scanFirst) transport("Press play");
          tracks.ready(track);
        }
      } catch (error) {
        if (error.name === "NotAllowedError") {
          transport("Press play");
          tracks.ready(track);
        } else {
          transport("Error");
          tracks.failed();
          title.textContent = "Choose a playable MP3 or MP4";
        }
      }
    }
    byId("play").onclick = async () => {
      if (!audio.src) return;
      if (!audio.paused) return audio.pause();
      enableAnalysis();
      try {
        await audio.play();
      } catch (error) {
        if (error.name !== "AbortError") transport("Press play");
      }
    };
    byId("cover").onclick = () => byId("play").click();
    byId("stop").onclick = () => {
      visuals.stopPreview();
      if (!audio.src) return;
      audio.pause();
      audio.currentTime = 0;
      transport("Stopped");
    };
    byId("repeat").onclick = (event) => {
      audio.loop = !audio.loop;
      event.currentTarget.setAttribute("aria-pressed", String(audio.loop));
    };
    seek.oninput = () => {
      audio.currentTime = Number(seek.value);
      updateTime();
    };
    audio.ontimeupdate = audio.ondurationchange = updateTime;
    let lastAudibleVolume = audio.volume || 0.8;
    byId("mute").onclick = () => {
      if (audio.muted || !audio.volume) {
        if (!audio.volume) audio.volume = lastAudibleVolume;
        audio.muted = false;
      } else audio.muted = true;
    };
    byId("volume").oninput = (event) => {
      audio.volume = Number(event.target.value) / 100;
      audio.muted = false;
    };
    function syncVolume() {
      if (audio.volume > 0) lastAudibleVolume = audio.volume;
      const silent = audio.muted || audio.volume === 0;
      describe(byId("mute"), silent ? "Unmute" : "Mute");
      byId("sound").setAttribute("d", silent ? "M16 9l6 6m-6 0 6-6" : "M16 8q4 4 0 8m3-11q7 7 0 14");
      byId("volume").value = audio.muted ? 0 : Math.round(audio.volume * 100);
      fill(byId("volume"));
    }
    audio.onvolumechange = syncVolume;
    syncVolume();
    byId("mini").onclick = () => {
      window2.playerMaximize?.set(false);
      const small = panel.classList.toggle("mini");
      document2.body.classList.toggle("minimized", small);
      describe(byId("mini"), small ? "Restore player" : "Minimize player");
      byId("mini").querySelector("path").setAttribute("d", small ? "M4 5h16v14H4z" : "M5 17h14");
      document2.dispatchEvent(new CustomEvent("playerminimizechange", { detail: { minimized: small } }));
    };
    const largeSpectrum = byId("largeSpectrum");
    window2.grandPlayer = player;
    window2.placePlayer = movePlayer(byId("workspace"), void 0, () => window2.revealPlayer?.()).place;
    setupEffectsWindow(byId("effectsWindow"));
    movePlayer(byId("floatingLyrics"), "grand-lyrics-position");
    const visuals = setupVisuals(player, {
      songTitle: () => tracks.songTitle(),
      lyricStart: (time) => tracks.lyricStart(time),
      lyricAt: (time) => tracks.lyricAt(time),
      sync: () => tracks.sync()
    });
    window2.grandPlayerEffects = visuals;
    const canvas = byId("spectrum");
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    ["#53e8ff", "#63ffc7", "#ffde66", "#ff888b", "#c887ff"].forEach((color, index) => gradient.addColorStop(index / 4, color));
    function spectrum(data) {
      const columns = 70;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = gradient;
      ctx.globalAlpha = 0.43;
      for (let i = 0; i < columns; i++) ctx.fillRect(i * 10, 56, 7, 3.5);
      ctx.globalAlpha = 1;
      for (let i = 0; i < columns; i++) {
        const x = i / columns;
        const bin = Math.round(2 * 400 ** x);
        const level = data ? data[bin] / 255 : 0.45 + 0.19 * Math.sin(i * 0.34) + 0.11 * Math.cos(i * 1.47) + 0.12 * Math.sin(i * 0.72);
        const bars = Math.round(level * 12);
        for (let j = 0; j < bars; j++) ctx.fillRect(i * 10, 56 - j * 5, 7, 3.5);
      }
      if (!largeSpectrum.hidden && document2.body.classList.contains("showtime")) {
        const layer = largeSpectrum.getContext("2d");
        layer.clearRect(0, 0, canvas.width, canvas.height);
        layer.drawImage(canvas, 0, 0);
      }
    }
    spectrum();
    setupSplitView(queue);
    let frame, bins, analyser;
    function enableAnalysis() {
      analyser = player.getAnalyser();
      if (!analyser) return;
      bins ??= new Uint8Array(analyser.frequencyBinCount);
      visuals.listen(analyser);
    }
    function sample(now) {
      analyser.getByteFrequencyData(bins);
      visuals.driveBackground(bins, now);
      spectrum(bins);
      tracks.sync();
      visuals.follow();
      frame = requestAnimationFrame(sample);
    }
    audio.addEventListener("seeked", () => tracks.sync());
    audio.onplaying = () => {
      visuals.stopPreview();
      transport("Playing");
      cancelAnimationFrame(frame);
      if (bins) frame = requestAnimationFrame(sample);
    };
    audio.onpause = () => {
      cancelAnimationFrame(frame);
      if (audio.src) transport(audio.ended ? "Ended" : audio.currentTime ? "Paused" : "Stopped");
      spectrum();
    };
    audio.onended = () => {
      transport("Ended");
      queue.next();
    };
    for (const popup of document2.querySelectorAll("#workspace>dialog")) document2.body.append(popup);
    const shortcutHelp = byId("keyboardShortcuts");
    byId("closeShortcuts").onclick = () => shortcutHelp.close();
    const toggleShortcutHelp = () => shortcutHelp.open ? shortcutHelp.close() : shortcutHelp.showModal();
    byId("shortcuts").onclick = toggleShortcutHelp;
    if (byId("openMilkSettings")) byId("openMilkSettings").onclick = () => window2.visualizationPanel.open("milkdrop");
    let lastLyricPlacement = "bar";
    document2.addEventListener("keydown", (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (shortcutHelp.open && (key === "h" || key === "?" || key === "escape")) {
        event.preventDefault();
        if (!event.repeat) shortcutHelp.close();
        return;
      }
      if (event.target.closest?.('input,textarea,select,[contenteditable="true"]')) return;
      if (key === "h" || key === "?") {
        event.preventDefault();
        if (!event.repeat) toggleShortcutHelp();
        return;
      }
      if (document2.querySelector("dialog[open]")) return;
      if ((key === " " || key === "enter") && event.target.closest?.('button,a,[role="button"]')) return;
      if (event.shiftKey && (event.code === "Digit6" || key === "6" || key === "^")) {
        event.preventDefault();
        if (!event.repeat) visuals.shortcutLook(6);
        return;
      }
      const layerKey = /^Digit[1-5]$/.test(event.code) ? Number(event.code.slice(-1)) : /^[1-5]$/.test(key) ? Number(key) : 0;
      if (layerKey) {
        event.preventDefault();
        if (!event.repeat) {
          if (event.shiftKey) visuals.shortcutLook(layerKey);
          else visuals.selectLayer(layerKey);
        }
        return;
      }
      const buttons = { " ": "play", m: "mute", r: "repeat", f: "expand", enter: "expand", v: "effectsToggle" };
      if (buttons[key]) {
        event.preventDefault();
        if (!event.repeat) byId(buttons[key]).click();
        return;
      }
      if (["[", "]", "/", "\\", "{", "}"].includes(key)) {
        event.preventDefault();
        if (event.repeat) return;
        if (key === "[" || key === "]") visuals.cycleBackground(key === "[" ? -1 : 1);
        else if (key === "/") visuals.cycleLook();
        else if (key === "\\") visuals.randomize();
        else if (key === "{") visuals.randomLayers();
        else visuals.cycleLayers();
        return;
      }
      if (key === "p" || key === "pageup" || key === "n" || key === "pagedown" || event.shiftKey && (key === "arrowleft" || key === "arrowright")) {
        event.preventDefault();
        if (event.repeat) return;
        if (key === "p" || key === "pageup" || key === "arrowleft") queue.previous(!audio.paused);
        else queue.next(!audio.paused);
        return;
      }
      if (key === "l") {
        event.preventDefault();
        if (event.repeat) return;
        const placement = byId("placement");
        if (placement.value === "off") {
          const option = placement.querySelector('[value="' + lastLyricPlacement + '"]');
          placement.value = option && !option.disabled ? lastLyricPlacement : "bar";
        } else {
          lastLyricPlacement = placement.value;
          placement.value = "off";
        }
        placement.dispatchEvent(new Event("change"));
        return;
      }
      if (key === "arrowleft" || key === "arrowright") {
        if (!Number.isFinite(audio.duration)) return;
        event.preventDefault();
        audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + (key === "arrowright" ? 1 : -1) * 5));
        updateTime();
      } else if (key === "arrowup" || key === "arrowdown") {
        event.preventDefault();
        audio.muted = false;
        audio.volume = Math.max(0, Math.min(1, audio.volume + (key === "arrowup" ? 0.05 : -0.05)));
      }
    });
    for (const [id, key] of Object.entries({ play: "Space", mute: "M", repeat: "R", expand: "F Enter", effectsToggle: "V", shortcuts: "H Shift+/" })) byId(id).setAttribute("aria-keyshortcuts", key);
    const tracks = setupTracks({ audio, openTrack: queue.saved, setCover, title });
    audio.onloadedmetadata = () => {
      byId("screen").hidden = audio.videoWidth === 0;
      updateTime();
    };
    window2.addEventListener("pagehide", (event) => {
      if (event.persisted) return;
      cancelAnimationFrame(frame);
      visuals.destroy();
      player.destroy();
      clearCover();
    });
    queue.loadDemo();
    ;
    (() => {
      const view = document2.getElementById("effectsWindow"), stage = document2.getElementById("stage");
      document2.body.append(view);
      const top = document2.createElement("div");
      top.id = "visualizationForeground";
      top.hidden = true;
      document2.body.append(top);
      const lifted = ["sparks", "showLine", "visualizationHud"].map((id) => document2.getElementById(id));
      top.append(...lifted);
      const picker = document2.createElement("dialog");
      picker.id = "visualizationPlacementPicker";
      picker.className = "visualization-placement-picker";
      picker.setAttribute("aria-labelledby", "visualizationPlacementHeading");
      picker.innerHTML = '<h2 id="visualizationPlacementHeading">Where should visualizations appear?</h2><p>Firework lyrics stay above the page in either mode.</p><div><button type="button" data-visualization-placement="background"><strong>Page background</strong><span>Behind your page content</span></button><button type="button" data-visualization-placement="foreground"><strong>Foreground</strong><span>In front of your page content</span></button></div><button type="button" class="cancel-placement">Cancel</button>';
      document2.body.append(picker);
      const label = document2.createElement("label");
      label.className = "visualization-placement-choice";
      label.innerHTML = 'Visualization placement<select id="visualizationPlacement"><option value="background">Page background \xB7 lyrics above content</option><option value="foreground">Foreground</option></select>';
      document2.querySelector(".visualization-tabs").after(label);
      const select = label.querySelector("select");
      const fixed = window2.grandMusicPlayerOptions?.visualizationPlacement;
      let mode = null, last = "background", wasOn = false, pending = false, busy = false, applied = "off";
      function apply() {
        if (busy) return;
        busy = true;
        try {
          const ready = wasOn && !pending && !!mode;
          document2.body.classList.toggle("visualizations-on", ready);
          if (ready) {
            document2.body.dataset.visualizationPlacement = mode;
            if (view.parentElement !== document2.body) document2.body.append(view);
            view.hidden = false;
            top.hidden = false;
            select.value = mode;
          } else {
            view.hidden = true;
            top.hidden = true;
          }
          const next = ready ? mode : "off";
          if (next !== applied) {
            applied = next;
            window2.grandPlayerEffects?.scope();
            document2.dispatchEvent(new Event("lyricdisplayrefresh"));
          }
        } finally {
          busy = false;
        }
      }
      function choose(value) {
        if (!["background", "foreground"].includes(value)) return;
        mode = last = value;
        pending = false;
        if (picker.open) picker.close();
        apply();
      }
      function cancel() {
        pending = false;
        if (picker.open) picker.close();
        window2.grandPlayerEffects.off();
      }
      for (const button of picker.querySelectorAll("[data-visualization-placement]")) button.onclick = () => choose(button.dataset.visualizationPlacement);
      picker.querySelector(".cancel-placement").onclick = cancel;
      picker.addEventListener("cancel", (event) => {
        event.preventDefault();
        cancel();
      });
      select.onchange = () => {
        last = select.value;
        if (wasOn) choose(last);
      };
      function update() {
        const on = !stage.hidden;
        if (!on) {
          wasOn = false;
          mode = null;
          pending = false;
          if (picker.open) picker.close();
          apply();
          return;
        }
        if (!wasOn) {
          wasOn = true;
          if (["background", "foreground"].includes(fixed)) {
            choose(fixed);
            return;
          }
          pending = true;
          select.value = last;
          apply();
          picker.showModal();
          return;
        }
        apply();
      }
      const hud = document2.getElementById("visualizationHud"), settings = document2.getElementById("visualizationSettings"), backgroundTab = document2.getElementById("backgroundTab");
      let menuEditing = false, shortcutUntil = 0, shortcutTimer;
      function hudState() {
        const editing = settings.open && backgroundTab.getAttribute("aria-selected") === "true" || menuEditing || Date.now() < shortcutUntil;
        document2.body.classList.toggle("configuring-layers", editing);
        hud.inert = !editing;
        hud.setAttribute("aria-hidden", String(!editing));
      }
      new MutationObserver(hudState).observe(settings, { attributes: true, attributeFilter: ["open"] });
      new MutationObserver(hudState).observe(backgroundTab, { attributes: true, attributeFilter: ["aria-selected"] });
      document2.addEventListener("visualizationmenuchange", (event) => {
        menuEditing = !!event.detail.layers;
        hudState();
      });
      document2.addEventListener("keydown", (event) => {
        if (!event.defaultPrevented || event.target.closest?.("input,textarea,select,[contenteditable=true]") || !wasOn) return;
        const layerKey = /^[1-5\[\]{}]$/.test(event.key) || event.shiftKey && /^Digit[1-6]$/.test(event.code);
        if (layerKey) {
          shortcutUntil = Date.now() + 2500;
          clearTimeout2(shortcutTimer);
          shortcutTimer = setTimeout2(hudState, 2600);
          hudState();
        }
      });
      hudState();
      document2.addEventListener("effectschange", update);
      document2.addEventListener("playerlayoutchange", apply);
      window2.grandVisualizationPlacement = { choose, cancel, get enabled() {
        return wasOn && !pending && !!mode;
      }, get mode() {
        return mode;
      }, get pending() {
        return pending;
      } };
    })();
    ;
    {
      const primary = () => document2.getElementById("player");
      const candidates = () => [primary(), ...Object.values(window2.grandPlayerPanels).filter((item) => item.visible).map((item) => item.panel)];
      const lyrics = createDockablePanel({ id: "lyricsPanel", title: "Lyrics", priority: 2, content: document2.getElementById("lyrics"), anchor: () => playerPanelAnchor(primary, 2), anchors: candidates, edges: ["bottom", "left"], buttons: [document2.querySelector('[aria-controls="lyrics"]')] });
      const saved = createDockablePanel({ id: "savedTracksPanel", title: "Saved tracks", disabled: true, priority: 3, defaultDock: "free", content: document2.getElementById("library"), anchor: () => playerPanelAnchor(primary, 3), anchors: candidates, edges: ["bottom", "left", "right"], buttons: [document2.querySelector('[aria-controls="library"]')] });
      const appearance = document2.getElementById("appearance"), appearanceButton = document2.querySelector('[aria-controls="appearance"]');
      const popover = document2.createElement("div");
      popover.id = "appearanceMenu";
      popover.className = "appearance-menu";
      popover.setAttribute("popover", "auto");
      popover.setAttribute("aria-label", "Appearance");
      document2.body.append(popover);
      popover.append(appearance);
      appearance.removeAttribute("name");
      appearance.open = true;
      appearanceButton.setAttribute("aria-controls", "appearanceMenu");
      appearanceButton.setAttribute("aria-haspopup", "true");
      appearanceButton.onclick = () => {
        if (popover.matches(":popover-open")) popover.hidePopover();
        else {
          popover.showPopover();
          const box = appearanceButton.getBoundingClientRect();
          popover.style.left = Math.max(8, Math.min(innerWidth - popover.offsetWidth - 8, box.left)) + "px";
          popover.style.top = Math.max(8, Math.min(innerHeight - popover.offsetHeight - 8, box.bottom + 4)) + "px";
        }
      };
      popover.addEventListener("toggle", () => appearanceButton.setAttribute("aria-expanded", String(popover.matches(":popover-open"))));
      const toolbar = window2.grandPlaylistPanel.panel.querySelector(".playlist-toolbar");
      toolbar.hidden = false;
      for (const [id, label, text] of [["open", "Open files", "Open"], ["add", "Add tracks", "Add"], ["save", "Save track offline", "Save"], ["repeat", "Repeat track", "Repeat"], ["shuffle", "Shuffle playlist", "Shuffle"]]) {
        const button = document2.getElementById(id);
        button.hidden = false;
        button.title = label;
        button.setAttribute("aria-label", label);
        if (!button.querySelector("svg")) button.textContent = text;
        toolbar.append(button);
      }
      const visual = document2.getElementById("effectsToggle");
      visual.setAttribute("aria-label", "Toggle visualizations");
      visual.innerHTML = '<span class="effects-light" aria-hidden="true"></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h3l3-7 5 14 3-7h4"/></svg>';
      document2.querySelector(".transport").insertBefore(visual, document2.querySelector(".volume"));
      document2.getElementById("uploadArt").hidden = true;
      const cover2 = document2.getElementById("cover");
      cover2.addEventListener("contextmenu", (event) => event.stopPropagation());
      setupVisualizationMenu({ target: cover2, actions: () => [
        { id: "cover-play", label: audio.paused ? "Play" : "Pause", run: () => document2.getElementById("play").click() },
        { id: "cover-open", label: "Open music\u2026", run: () => queue.pick(false) },
        { id: "cover-add", label: "Add music\u2026", run: () => queue.pick(true) },
        { separator: true },
        { id: "cover-update", label: "Update cover art\u2026", run: () => queue.updateCover() },
        { id: "cover-reset", label: "Reset cover art", run: () => queue.resetCover() }
      ] });
    }
    ;
    function setupSlimline({ openLayout }) {
      const player2 = document2.getElementById("player"), deck = player2.querySelector(".deck");
      const controls = ["previousTrack", "play", "stop", "nextTrack", "effectsToggle"].map((id) => document2.getElementById(id));
      const homes = controls.map((control) => {
        const marker = document2.createComment("Standard " + control.id);
        control.before(marker);
        return marker;
      });
      const playback = document2.createElement("div");
      playback.className = "slimline-playback";
      deck.append(playback);
      const tools = document2.createElement("div");
      tools.id = "slimlineTools";
      tools.setAttribute("role", "group");
      tools.setAttribute("aria-label", "Player windows");
      tools.innerHTML = '<button type="button" data-slim-panel="playlistPanel" aria-controls="playlistPanel" aria-label="Playlist" title="Playlist"><svg viewBox="0 0 24 24"><path d="M9 6h12M9 12h12M9 18h8M3 6h1M3 12h1M3 18h1"/></svg></button><button type="button" data-slim-panel="lyricsPanel" aria-controls="lyricsPanel" aria-label="Lyrics" title="Lyrics"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 10h12M4 15h16M4 20h9"/></svg></button><button type="button" class="slimline-configure" aria-label="Configure" title="Configure" aria-haspopup="true" aria-controls="slimlineSettings"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6"/></svg></button>';
      deck.append(tools);
      const settings = document2.createElement("div");
      settings.id = "slimlineSettings";
      settings.className = "appearance-menu";
      settings.setAttribute("popover", "auto");
      settings.setAttribute("aria-label", "Configure Slimline");
      settings.innerHTML = '<button type="button" data-slim-setting="appearance">Appearance</button><button type="button" data-slim-setting="visualizations">Visualization settings</button><button type="button" data-slim-setting="shortcuts">Keyboard shortcuts</button><button type="button" data-slim-setting="layout">Player layout</button><button type="button" data-slim-setting="minimize">Minimize player</button><button type="button" data-slim-setting="bottom">Lock to bottom</button>';
      document2.body.append(settings);
      const restore = document2.createElement("button");
      restore.id = "slimlineRestore";
      restore.type = "button";
      restore.hidden = true;
      restore.ariaLabel = restore.title = "Restore floating player";
      restore.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 10V5h5m4 0h5v5m0 4v5h-5m-4 0H5v-5"/></svg>';
      restore.onclick = () => window2.playerMaximize.set(false);
      document2.body.append(restore);
      const minimize = document2.createElement("button");
      minimize.id = "slimlineMinimize";
      minimize.type = "button";
      minimize.hidden = true;
      minimize.ariaLabel = minimize.title = "Minimize player";
      minimize.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 17h14"/></svg>';
      minimize.onclick = () => document2.getElementById("mini").click();
      document2.body.append(minimize);
      let moved = false;
      const isSlim = () => document2.body.dataset.playerLayout === "slimline";
      function placePopover(popover, button) {
        const box = button.getBoundingClientRect();
        popover.style.left = Math.max(8, Math.min(innerWidth - popover.offsetWidth - 8, box.right - popover.offsetWidth)) + "px";
        popover.style.top = Math.max(8, Math.min(innerHeight - popover.offsetHeight - 8, box.top - popover.offsetHeight - 8)) + "px";
      }
      function openPanel(id) {
        const panel2 = window2.grandPlayerPanels[id];
        panel2.open();
        const rect = player2.getBoundingClientRect();
        panel2.floatAt(Math.min(innerWidth - panel2.panel.offsetWidth - 8, rect.right - panel2.panel.offsetWidth), Math.max(8, rect.top - panel2.panel.offsetHeight - 12));
      }
      for (const button of tools.querySelectorAll("[data-slim-panel]")) button.onclick = () => {
        const panel2 = window2.grandPlayerPanels[button.dataset.slimPanel];
        if (panel2.visible) panel2.close();
        else openPanel(button.dataset.slimPanel);
      };
      const configure = tools.querySelector(".slimline-configure");
      configure.onclick = () => {
        if (settings.matches(":popover-open")) settings.hidePopover();
        else {
          settings.querySelector('[data-slim-setting="bottom"]').textContent = window2.playerMaximize.active ? "Unlock from bottom" : "Lock to bottom";
          settings.showPopover();
          placePopover(settings, configure);
        }
      };
      settings.addEventListener("toggle", () => configure.setAttribute("aria-expanded", String(settings.matches(":popover-open"))));
      for (const button of settings.querySelectorAll("button")) button.onclick = () => {
        settings.hidePopover();
        const action = button.dataset.slimSetting;
        if (action === "visualizations") window2.visualizationPanel.open();
        else if (action === "saved") openPanel("savedTracksPanel");
        else if (action === "shortcuts") document2.getElementById("shortcuts").click();
        else if (action === "layout") openLayout();
        else if (action === "minimize") document2.getElementById("mini").click();
        else if (action === "bottom") window2.playerMaximize.set(!window2.playerMaximize.active, "bottom");
        else {
          document2.querySelector('#extras [aria-controls="appearanceMenu"]').click();
          placePopover(document2.getElementById("appearanceMenu"), configure);
        }
      };
      function sync() {
        const on = isSlim() && !player2.classList.contains("mini");
        if (on && !window2.playerMaximize.active) {
          const workspace = document2.getElementById("workspace"), box = player2.getBoundingClientRect();
          workspace.style.left = Math.max(0, Math.min(innerWidth - box.width, box.left)) + "px";
          workspace.style.top = Math.max(0, Math.min(innerHeight - box.height, box.top)) + "px";
        }
        if (moved !== on) {
          moved = on;
          if (on) {
            playback.append(...controls.slice(0, 4));
            tools.insertBefore(controls[4], configure);
          } else controls.forEach((control, index) => homes[index].after(control));
        }
        playback.hidden = tools.hidden = !on;
        minimize.hidden = restore.hidden = !(on && window2.playerMaximize.active);
        minimize.inert = restore.inert = document2.body.classList.contains("controls-idle");
        if (!on && settings.matches(":popover-open")) settings.hidePopover();
        const options = window2.grandPlayerUI?.configuration.controls || {};
        tools.querySelector('[data-slim-panel="playlistPanel"]').hidden = options.playlist === false;
        configure.hidden = options.settings === false;
        for (const button of tools.querySelectorAll("[data-slim-panel]")) button.setAttribute("aria-expanded", String(window2.grandPlayerPanels[button.dataset.slimPanel].visible));
        if (isSlim()) {
          const lock = window2.playerMaximize.active, expand = document2.getElementById("expand");
          expand.title = expand.ariaLabel = lock ? "Unlock from bottom" : "Lock to bottom";
        }
        document2.body.style.setProperty("--slimline-dock-height", Math.ceil(player2.getBoundingClientRect().height + (window2.playerMaximize.active && isSlim() ? 12 : 16)) + "px");
      }
      new ResizeObserver(sync).observe(player2);
      new MutationObserver(sync).observe(document2.body, { attributes: true, attributeFilter: ["class", "data-player-layout"] });
      document2.addEventListener("playerlayoutchange", sync);
      document2.addEventListener("dockpanelschange", sync);
      window2.addEventListener("resize", sync);
      return { sync, openPanel };
    }
    ;
    var songs = [], layouts = /* @__PURE__ */ new Map(), active;
    function icon(id) {
      return '<svg aria-hidden="true"><use href="#coverflow-icon-' + id + '"/></svg>';
    }
    function fmt(value) {
      return Math.floor((value || 0) / 60) + ":" + String(Math.floor((value || 0) % 60)).padStart(2, "0");
    }
    {
      let filterAllowed2 = function(values) {
        const list = Array.isArray(values) ? values.map((value) => value === "standard" ? "classic" : value).filter((value) => Object.hasOwn(names, value)) : Object.keys(names);
        return list.length ? [...new Set(list)] : ["classic"];
      }, imageFor2 = function(item) {
        const blob = item.track?.cover ?? item.cover;
        if (blob instanceof Blob) {
          if (!covers.has(blob)) covers.set(blob, URL.createObjectURL(blob));
          return covers.get(blob);
        }
        return item.coverUrl || assetURL("assets/grand-music-player-conductor.png");
      }, syncCatalog2 = function() {
        window2.inlineTracks = queue.entries.map((item) => ({ title: item.title || item.track?.songTitle || item.file.name.replace(/\.[^.]+$/, "").replaceAll("-", " "), url: item.url || "", cover: imageFor2(item), seconds: 272 }));
        songs.splice(0, songs.length, ...window2.inlineTracks.map((item) => [item.title, "", "cover", item.seconds]));
        if (!songs.length) {
          window2.inlineTracks = [{ title: "Open music", cover: assetURL("assets/grand-music-player-conductor.png"), seconds: 0 }];
          songs.push(["Open music", "", "cover", 0]);
        }
        controller?.refreshCatalog();
        syncPlayback2();
      }, syncPlayback2 = function() {
        if (!controller || !queue.entries.length) return;
        active = layout === "coverflow" ? controller : void 0;
        const playing = layout === "coverflow" && !audio.paused;
        if (adoptedIndex !== queue.currentIndex) {
          adoptedIndex = queue.currentIndex;
          controller.adopt(adoptedIndex, audio.currentTime);
        } else controller.tick(audio.currentTime);
        if (wasPlaying !== playing) {
          wasPlaying = playing;
          controller.state(playing);
        }
      }, ensureCoverflow2 = function() {
        return loading ||= (async () => {
          syncCatalog2();
          for (const file2 of ["flow.css", "dock.css", "fan.css", "geometry.css", "resting.css"]) {
            const link = document2.createElement("link");
            link.rel = "stylesheet";
            link.href = "docs/working/mockups/compact-player/" + file2 + "?v=player-review-20261231-1";
            document2.head.append(link);
          }
          await loadScript("docs/working/mockups/compact-player/coverflow.js?v=player-review-20261231-1");
          controller = layouts.get("flow");
          await loadScript("docs/working/mockups/compact-player/dock.js?v=player-review-20261231-1");
          syncPlayback2();
        })();
      }, choices2 = function() {
        for (const button of navigation.querySelectorAll("button")) button.remove();
        const select = menu.querySelector("select");
        select.replaceChildren();
        for (const value of allowed) {
          const button = document2.createElement("button");
          button.type = "button";
          button.dataset.playerLayout = value;
          button.setAttribute("aria-label", names[value]);
          if (options.previewOnly || navRoot.hidden) button.textContent = names[value];
          else {
            const key = value === "classic" ? "standard" : value, descriptions = { classic: "Full deck with an integrated playlist and lyrics.", coverflow: "Browse your music through its cover art.", slimline: "A compact bar with independent popup windows." };
            button.innerHTML = '<span class="layout-image"><img src="assets/screenshots/layout-' + key + '.jpg" alt="" draggable="false" width="650" height="260"></span><span class="layout-copy"><strong>' + names[value] + "</strong><small>" + descriptions[value] + "</small></span>";
          }
          button.setAttribute("aria-pressed", String(value === layout));
          button.onclick = () => showLayout(value);
          navigation.append(button);
          select.add(new Option(names[value], value));
        }
        select.value = layout;
        menu.querySelector('[aria-label="Player placement"]').value = placement;
        menu.querySelector('[aria-label="Player placement"]').closest("label").hidden = layout !== "classic";
      }, applyControls2 = function() {
        const controls = options.controls || {};
        document2.querySelector('#player>.tabs [aria-controls="playlistPanel"]').hidden = controls.playlist === false;
        document2.getElementById("more").hidden = controls.settings === false;
        document2.getElementById("effectsToggle").hidden = controls.visualizations === false;
        host.querySelector(".flow-playlist").hidden = controls.playlist === false;
        if (controls.playlist === false) window2.grandPlaylistPanel.close();
        host.querySelector(".flow-settings").hidden = controls.settings === false;
        host.querySelector(".flow-visuals").hidden = controls.visualizations === false;
        window2.grandSlimline?.sync();
      }, revealRestored2 = function() {
        if (layout === "coverflow" || window2.playerMaximize.active || document2.body.classList.contains("showtime")) return;
        const box = workspace.getBoundingClientRect();
        if (box.top >= 0 && box.left >= 0 && box.bottom <= innerHeight && box.right <= innerWidth) return;
        if (document2.body.dataset.playerPlacement === "inline") {
          workspace.scrollIntoView({ block: "nearest" });
          return;
        }
        const floating = workspace.classList.contains("floating");
        workspace.classList.add("floating");
        window2.placePlayer(floating ? { x: box.left, y: box.top } : { x: (innerWidth - workspace.offsetWidth) / 2, y: (innerHeight - workspace.offsetHeight) / 2 });
      }, restorePlayer2 = function() {
        if (layout !== "coverflow" && classic.classList.contains("mini")) document2.getElementById("mini").click();
        else revealRestored2();
        window2.playerMaximize.reveal();
        return true;
      }, openLyrics2 = function() {
        restorePlayer2();
        const panel2 = window2.grandPlayerPanels.lyricsPanel;
        if (!panel2.visible) {
          if (layout === "slimline") {
            window2.grandSlimline.sync();
            window2.grandSlimline.openPanel("lyricsPanel");
          } else if (layout === "coverflow") flowPopup2("lyricsPanel");
          else panel2.open();
          const box = panel2.panel.getBoundingClientRect(), owner = classic.getBoundingClientRect();
          if (!panel2.panel.classList.contains("playlist-inline") && box.top + Math.min(box.height, 110) > innerHeight) panel2.floatAt(owner.right + box.width <= innerWidth ? owner.right : owner.left, owner.top);
        }
        panel2.panel.querySelector("header").focus({ preventScroll: true });
        return true;
      }, setPlacement2 = function(value) {
        if (layout === "classic" && ["left", "right"].includes(value)) {
          window2.playerMaximize.set(true, value === "left" ? "top-left" : "right");
          return true;
        }
        if (layout === "slimline") {
          if (!["floating", "bottom"].includes(value)) return false;
          window2.playerMaximize.set(value === "bottom", "bottom");
          if (value === "bottom") return true;
        }
        if (!["inline", "floating"].includes(value)) return false;
        window2.playerMaximize.set(false);
        placement = value;
        document2.body.dataset.playerPlacement = value;
        if (value === "inline") {
          workspace.classList.remove("floating");
          workspace.style.removeProperty("left");
          workspace.style.removeProperty("top");
        } else {
          const box = workspace.getBoundingClientRect();
          workspace.classList.add("floating");
          workspace.style.left = Math.round(box.left) + "px";
          workspace.style.top = Math.round(box.top) + "px";
        }
        return true;
      }, flowPopup2 = function(id) {
        const panel2 = window2.grandPlayerPanels[id];
        panel2.setDock("free");
        panel2.open();
      }, flowAppearance2 = function() {
        document2.querySelector('#extras [aria-controls="appearanceMenu"]').click();
        const popover = document2.getElementById("appearanceMenu");
        popover.style.left = Math.max(8, Math.min(innerWidth - popover.offsetWidth - 8, innerWidth / 2)) + "px";
        popover.style.top = Math.max(8, innerHeight - popover.offsetHeight - 220) + "px";
      };
      var filterAllowed = filterAllowed2, imageFor = imageFor2, syncCatalog = syncCatalog2, syncPlayback = syncPlayback2, ensureCoverflow = ensureCoverflow2, choices = choices2, applyControls = applyControls2, revealRestored = revealRestored2, restorePlayer = restorePlayer2, openLyrics = openLyrics2, setPlacement = setPlacement2, flowPopup = flowPopup2, flowAppearance = flowAppearance2;
      const names = { classic: "Standard", coverflow: "Cover Flow", slimline: "Slimline" }, options = window2.grandMusicPlayerOptions || {}, classic = document2.getElementById("player"), workspace = document2.getElementById("workspace"), view = document2.getElementById("effectsWindow");
      const home = document2.createComment("visualization window home");
      view.before(home);
      let layout = "classic", placement = options.placement === "inline" ? "inline" : "floating", allowed = filterAllowed2(options.allowedLayouts), loading, controller, layoutRequest = 0, startupRestorePin = null;
      const sheet = document2.createElement("link");
      sheet.rel = "stylesheet";
      sheet.href = "player-layouts.css?v=player-review-20261231-1";
      document2.head.append(sheet);
      const host = document2.createElement("section");
      host.id = "coverflow";
      host.hidden = true;
      host.innerHTML = '<div class="coverflow-actions" hidden><button type="button" id="coverStyle" aria-pressed="false" title="Switch to Mini Shelf">3D Cover Flow</button><button type="button" class="flow-playlist">Playlist</button><button type="button" class="flow-settings">Settings</button><button type="button" class="flow-visuals">Visualizations</button></div><div id="flow"><div class="rack"><button class="arrow backward" aria-label="Previous page"><svg viewBox="0 0 24 24"><path d="M15 5 8 12 15 19"/></svg></button><div class="shelf" aria-label="Album covers"></div><button class="arrow forward" aria-label="Next page"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div><button class="dock-handle" aria-controls="dock-controls" aria-expanded="false" aria-label="Show playback controls"><span></span></button><div class="flow-footer" id="dock-controls" inert><button class="toggle" aria-label="Play"></button><button class="now" title="Show current cover"></button><span class="time at"></span><input type="range" class="flow-seek" min="0" step="0.1" value="0" aria-label="Song progress"><span class="time length"></span><div class="sound"><button class="flow-mute" aria-label="Mute"></button><input type="range" class="flow-volume" min="0" max="1" step=".01" aria-label="Volume"></div><span class="count" aria-live="polite"></span></div></div>';
      document2.body.append(host);
      const symbols = document2.createElementNS("http://www.w3.org/2000/svg", "svg");
      symbols.setAttribute("width", "0");
      symbols.setAttribute("height", "0");
      symbols.style.position = "absolute";
      symbols.innerHTML = '<defs><symbol id="coverflow-icon-play" viewBox="0 0 24 24"><path d="M6 3.8Q6 2 7.9 3L21 11q1.5 1 0 2L7.9 21Q6 22 6 20Z" fill="currentColor" stroke="none"/></symbol><symbol id="coverflow-icon-pause" viewBox="0 0 24 24"><path d="M8 5V19M16 5V19" stroke-width="5"/></symbol><symbol id="coverflow-icon-volume" viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z" fill="currentColor"/><path d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/></symbol></defs>';
      document2.body.append(symbols);
      const covers = /* @__PURE__ */ new Map();
      let adoptedIndex = -1, wasPlaying;
      async function loadScript(path) {
        if (path.includes("/coverflow.js")) loadCoverFlow();
        else if (path.includes("/dock.js")) loadCoverDock();
        else throw new Error("Unknown player component");
      }
      window2.grandCoverflowHost = { choose(index) {
        if (!queue.entries.length) {
          queue.pick(false);
          return;
        }
        if (index === queue.currentIndex && audio.src) document2.getElementById("play").click();
        else queue.select(index);
      } };
      const navRoot = document2.querySelector(".layout-previews"), navigation = navRoot.querySelector(".layout-options") || navRoot;
      const caption = document2.createElement("span");
      caption.textContent = "Player layout";
      navigation.replaceChildren(caption);
      const flowMenu = document2.createElement("div");
      flowMenu.className = "appearance-menu";
      flowMenu.setAttribute("popover", "auto");
      flowMenu.innerHTML = '<button type="button" data-flow-setting="appearance">Appearance</button><button type="button" data-flow-setting="lyrics">Lyrics</button><button type="button" data-flow-setting="saved">Saved tracks</button><button type="button" data-flow-setting="shortcuts">Keyboard shortcuts</button><button type="button" data-flow-setting="about">About</button>';
      document2.body.append(flowMenu);
      for (const button of flowMenu.querySelectorAll("button")) button.onclick = () => {
        flowMenu.hidePopover();
        const action = button.dataset.flowSetting;
        if (action === "lyrics" || action === "saved") {
          const panel2 = window2.grandPlayerPanels[action === "lyrics" ? "lyricsPanel" : "savedTracksPanel"];
          panel2.setDock("free");
          panel2.open();
        } else if (action === "about") document2.getElementById("playerAbout").click();
        else document2.querySelector(action === "appearance" ? '[aria-controls="appearanceMenu"]' : "#shortcuts").click();
      };
      const menuButton = document2.createElement("button");
      menuButton.type = "button";
      menuButton.textContent = "Player layout";
      menuButton.setAttribute("aria-haspopup", "true");
      document2.getElementById("extras").prepend(menuButton);
      const menu = document2.createElement("div");
      menu.id = "playerLayoutMenu";
      menu.className = "appearance-menu";
      menu.setAttribute("popover", "auto");
      menu.innerHTML = '<label>Player layout<select aria-label="Player layout"></select></label><label>Standard placement<select aria-label="Player placement"><option value="floating">Floating</option><option value="inline">Inline in page</option></select></label>';
      document2.body.append(menu);
      menuButton.onclick = () => {
        menu.showPopover();
        const box = menuButton.getBoundingClientRect();
        menu.style.left = Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, box.left)) + "px";
        menu.style.top = Math.max(8, Math.min(innerHeight - menu.offsetHeight - 8, box.bottom)) + "px";
      };
      async function showLayout(value) {
        await setLayout(value);
        if (classic.classList.contains("mini")) document2.getElementById("mini").click();
        if (value !== "coverflow") {
          setPlacement2("floating");
          const box = classic.getBoundingClientRect();
          workspace.style.left = Math.max(10, (innerWidth - box.width) / 2) + "px";
          workspace.style.top = Math.max(10, (innerHeight - box.height) / 2) + "px";
        }
        window2.playerMaximize.reveal();
      }
      async function setLayout(value) {
        if (value === "standard") value = "classic";
        if (!allowed.includes(value)) return false;
        const request = ++layoutRequest;
        if (value !== layout) window2.playerMaximize.set(false);
        if (value === "coverflow") {
          window2.playerMaximize.set(false);
          if (classic.classList.contains("mini")) document2.getElementById("mini").click();
          await ensureCoverflow2();
          if (request !== layoutRequest) return false;
          for (const panel2 of Object.values(window2.grandPlayerPanels)) panel2.close();
          if (!window2.grandVisualizationPlacement) document2.body.append(view);
        } else if (!window2.grandVisualizationPlacement) home.after(view);
        layout = value;
        classic.hidden = value === "coverflow";
        host.hidden = value !== "coverflow";
        document2.body.dataset.playerLayout = value;
        document2.body.dataset.playerPlacement = value === "slimline" ? "floating" : placement;
        if (value === "slimline") {
          if (!workspace.classList.contains("floating")) {
            const box = workspace.getBoundingClientRect();
            workspace.classList.add("floating");
            workspace.style.left = Math.max(0, Math.min(innerWidth - box.width, box.left)) + "px";
            workspace.style.top = Math.max(0, Math.min(innerHeight - box.height, box.top)) + "px";
          }
          for (const panel2 of Object.values(window2.grandPlayerPanels)) panel2.close();
        }
        choices2();
        applyControls2();
        syncPlayback2();
        document2.dispatchEvent(new Event("playerlayoutchange"));
        return true;
      }
      window2.revealPlayer = revealRestored2;
      menu.querySelector("select").onchange = (event) => setLayout(event.target.value);
      menu.querySelector('[aria-label="Player placement"]').onchange = (event) => setPlacement2(event.target.value);
      host.querySelector(".flow-playlist").onclick = () => {
        window2.grandPlaylistPanel.setDock("free");
        window2.grandPlaylistPanel.open();
      };
      host.querySelector(".flow-settings").onclick = () => {
        flowMenu.showPopover();
        flowMenu.style.left = Math.max(8, innerWidth - flowMenu.offsetWidth - 16) + "px";
        flowMenu.style.top = "54px";
      };
      host.querySelector(".flow-visuals").onclick = () => window2.visualizationPanel.open();
      let artworkIndex = 0;
      host.title = "Right-click for player controls and settings";
      host.addEventListener("contextmenu", (event) => {
        const card = event.target.closest("[data-song-index]");
        artworkIndex = card ? Number(card.dataset.songIndex) : queue.currentIndex;
      });
      setupVisualizationMenu({ target: host, actions: () => [
        { label: audio.paused ? "Play" : "Pause", run: () => window2.grandCoverflowHost.choose(artworkIndex) },
        { label: "Previous track", disabled: !queue.hasPrevious, run: () => queue.previous(!audio.paused) },
        { label: "Next track", disabled: !queue.hasNext, run: () => queue.next(!audio.paused) },
        ...options.controls?.playlist === false ? [] : [{ id: "flow-playlist", label: "Playlist", run: () => flowPopup2("playlistPanel") }],
        { id: "flow-lyrics", label: "Lyrics", run: () => flowPopup2("lyricsPanel") },
        ...options.controls?.settings === false ? [] : [{ id: "flow-settings", label: "Configure", items: () => [
          { label: "Appearance", run: flowAppearance2 },
          ...options.controls?.visualizations === false ? [] : [{ id: "flow-visualizations", label: "Visualization settings", run: () => window2.visualizationPanel.open() }],
          { label: "Keyboard shortcuts", run: () => document2.getElementById("shortcuts").click() },
          { label: "About", run: () => document2.getElementById("playerAbout").click() },
          { label: "Player layout", items: allowed.map((value) => ({ label: names[value], checked: value === layout, run: () => setLayout(value) })) },
          { label: document2.getElementById("flow").classList.contains("mini-shelf") ? "3D Cover Flow" : "Mini Shelf", run: () => document2.getElementById("coverStyle").click() }
        ] }],
        { separator: true },
        { label: "Open music\u2026", run: () => queue.pick(false) },
        { label: "Add music\u2026", run: () => queue.pick(true) },
        { label: "Update cover art\u2026", run: () => queue.updateCover(queue.entries[artworkIndex]) },
        { label: "Reset cover art", run: () => queue.resetCover(queue.entries[artworkIndex]) }
      ] });
      for (const event of ["timeupdate", "playing", "pause", "loadedmetadata"]) audio.addEventListener(event, () => {
        if (event === "loadedmetadata" && controller) {
          songs[queue.currentIndex][3] = Number.isFinite(audio.duration) ? audio.duration : 272;
        }
        syncPlayback2();
      });
      document2.addEventListener("playerqueuechange", syncCatalog2);
      document2.addEventListener("playerartworkchange", syncCatalog2);
      const bannerVisuals = document2.getElementById("banner-visualizer-settings");
      if (bannerVisuals) bannerVisuals.onclick = () => window2.visualizationPanel.open("backgrounds");
      window2.grandSlimline = setupSlimline({ openLayout: () => menuButton.click() });
      window2.grandPlayerUI = { setLayout, setPlacement: setPlacement2, restore: restorePlayer2, openLyrics: openLyrics2, configure(next = {}) {
        if (next.allowedLayouts) allowed = filterAllowed2(next.allowedLayouts);
        if (next.controls) Object.assign(options.controls ||= {}, next.controls);
        applyControls2();
        choices2();
        if (!allowed.includes(layout)) setLayout(allowed[0]);
        return this.configuration;
      }, get configuration() {
        return { layout, minimized: document2.body.classList.contains("minimized"), placement: layout === "coverflow" || layout === "slimline" && window2.playerMaximize.active ? "bottom" : layout === "slimline" ? "floating" : window2.playerMaximize.active ? window2.playerMaximize.edge === "right" ? "right" : "left" : placement, allowedLayouts: [...allowed], controls: { playlist: options.controls?.playlist !== false, settings: options.controls?.settings !== false, visualizations: options.controls?.visualizations !== false } };
      }, get bottomOnly() {
        return layout === "coverflow";
      } };
      document2.addEventListener("playerminimizechange", (event) => {
        if (!event.detail.minimized && startupRestorePin) {
          const pin = startupRestorePin;
          startupRestorePin = null;
          setPlacement2(pin);
        }
        if (!event.detail.minimized) revealRestored2();
      });
      const configured = options.layout === "standard" ? "classic" : options.layout;
      const initial = location.hash.includes("slimline") ? "slimline" : location.hash.includes("coverflow") || location.hash === "#flow" ? "coverflow" : location.hash.includes("classic") || location.hash.includes("standard") ? "classic" : configured || "classic";
      window2.grandPlayerUI.ready = setLayout(allowed.includes(initial) ? initial : allowed[0]).then(() => {
        const pinned = layout === "classic" && ["left", "right"].includes(options.placement) || layout === "slimline" && options.placement === "bottom";
        if (options.minimized === true && layout !== "coverflow") {
          startupRestorePin = pinned ? options.placement : null;
          document2.getElementById("mini").click();
        } else if (pinned) setPlacement2(options.placement);
        else if (options.previewOnly && layout !== "coverflow" && !options.minimized) {
          const box = classic.getBoundingClientRect();
          workspace.style.left = Math.max(0, (innerWidth - box.width) / 2) + "px";
          workspace.style.top = Math.max(0, (innerHeight - box.height) / 2) + "px";
          workspace.classList.add("floating");
        }
      });
      window2.addEventListener("pagehide", (event) => {
        if (!event.persisted) for (const url of covers.values()) URL.revokeObjectURL(url);
      });
    }
    return { player, ui: window2.grandPlayerUI, visuals, queue };
  }
  var excludedContent = 'nav,aside,header,footer,dialog,[popover],[role="navigation"],[role="dialog"],[role="complementary"],grand-music-player,[data-grand-music-player-host]';
  var contentSelectors = 'main,[role="main"],#main-content,#mainContent,#content,#page-content,#site-content,.main-content,.site-content,.page-content,.content-wrapper,.entry-content,.post-content,.content,article';
  function visibleContent(element, doc) {
    if (element === doc.body || element === doc.documentElement || element.closest(excludedContent) || element.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    const view = doc.defaultView, rect = element.getBoundingClientRect();
    if (rect.width < 180 || rect.height < 100 || rect.right <= 0 || rect.left >= view.innerWidth) return false;
    for (let node = element; node && node !== doc.body; node = node.parentElement) {
      const style = view.getComputedStyle(node);
      if (style.display === "none" || style.visibility !== "visible" || Number(style.opacity) === 0 || ["fixed", "sticky", "absolute"].includes(style.position)) return false;
    }
    return true;
  }
  function detectContentTarget(doc = document) {
    const width = doc.defaultView.innerWidth, found = [];
    for (const element of [...doc.querySelectorAll(contentSelectors)].slice(0, 128)) {
      if (!visibleContent(element, doc)) continue;
      const rect = element.getBoundingClientRect(), text = (element.innerText || "").replace(/\s+/g, " ").trim();
      if (text.length < 120 || element.querySelectorAll("p,h1,h2,h3,table,label,li").length < 2) continue;
      if (width > 760 && (rect.width > width * 0.98 || rect.left < 8 || rect.right > width - 8)) continue;
      if (Math.abs(rect.left + rect.width / 2 - width / 2) > Math.max(48, width * 0.15)) continue;
      const semantic = element.matches('main,[role="main"]'), article = element.matches("article");
      let score = semantic ? 100 : article ? 72 : 84;
      score += Math.min(8, Math.log2(Math.max(1, text.length / 120)) * 2);
      if (element.querySelector('aside,[role="complementary"]')) score -= 45;
      if (element.querySelector('nav,[role="navigation"]')) score -= 8;
      found.push({ element, score, reason: semantic ? "semantic-main" : article ? "article" : "content-wrapper" });
    }
    found.sort((a, b) => b.score - a.score);
    const best = found[0];
    if (!best || best.score < 72) return { element: null, reason: "not-found" };
    if (found.some((item) => item !== best && best.score - item.score < 10 && !best.element.contains(item.element) && !item.element.contains(best.element))) return { element: null, reason: "ambiguous" };
    return { element: best.element, reason: best.reason };
  }
  var panels = { dark: [8, 13, 29], light: [247, 249, 253] };
  var colours = /* @__PURE__ */ new Map();
  var paint;
  function readColour(value) {
    if (!colours.has(value)) {
      if (!paint) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        paint = canvas.getContext("2d", { willReadFrequently: true });
      }
      if (colours.size > 500) colours.clear();
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = "#000";
      paint.fillStyle = value;
      paint.fillRect(0, 0, 1, 1);
      colours.set(value, [...paint.getImageData(0, 0, 1, 1).data]);
    }
    return colours.get(value);
  }
  var over = (top, alpha, under) => under.map((value, index) => top[index] * alpha + value * (1 - alpha));
  function contrast(one, two) {
    const [a, b] = [one, two].map((colour) => {
      const [r, g, b2] = colour.map((value) => (value /= 255) <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
    });
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }
  function panelTone(element, alpha = 0.8) {
    const doc = element.ownerDocument, view = doc.defaultView, walker = doc.createTreeWalker(element, view.NodeFilter.SHOW_TEXT);
    const dark = over(panels.dark, alpha, [255, 255, 255]), light = over(panels.light, alpha, [0, 0, 0]);
    let node, seen = 0, all = 0, needLight = 0;
    while (seen < 400 && (node = walker.nextNode())) {
      const letters = node.data.replace(/\s+/g, "").length, parent = node.parentElement;
      if (!letters || !parent || parent.closest("script,style,noscript,template,grand-music-player")) continue;
      seen++;
      const style = view.getComputedStyle(parent);
      if (style.visibility !== "visible" || !parent.getClientRects().length) continue;
      let surface = parent, own = false;
      while (surface && surface !== element && !own) {
        own = readColour(view.getComputedStyle(surface).backgroundColor)[3] > 200;
        surface = surface.parentElement;
      }
      if (own) continue;
      const [r, g, b, a] = readColour(style.color), text = [r, g, b], opacity = a / 255;
      const onLight = contrast(over(text, opacity, light), light), onDark = contrast(over(text, opacity, dark), dark);
      all += letters;
      if (onLight >= 4.5 && onLight > onDark) needLight += letters;
    }
    return all && needLight / all >= 0.8 ? "light" : "dark";
  }
  function createContentBackdrop({ root, target, opacity = 0.8, doc = document }) {
    const view = doc.defaultView, auto = target === "auto", amount = Number(opacity), alpha = Math.max(0, Math.min(1, Number.isFinite(amount) ? amount : 0.8));
    let selected = null, reason = "disabled", tone = "dark", saved = null, applied = null, appliedTone = null, frame = 0, timer = 0, searched = 0, stale = true, wasActive = false, destroyed = false;
    const isActive = () => root.classList.contains("visualizations-on") && root.dataset.visualizationPlacement === "background";
    function restore() {
      if (selected && saved && selected.style.getPropertyValue("background-color") === applied && selected.style.getPropertyPriority("background-color") === "important") {
        if (saved.value) selected.style.setProperty("background-color", saved.value, saved.priority);
        else if (saved.shorthand) selected.style.setProperty("background", saved.shorthand, saved.shorthandPriority);
        else selected.style.removeProperty("background-color");
      }
      saved = applied = null;
    }
    function choose() {
      if (auto) return detectContentTarget(doc);
      if (typeof target !== "string" || !target.trim()) return { element: null, reason: "disabled" };
      try {
        const element = doc.querySelector(target);
        return element && element !== doc.body && element !== doc.documentElement && !element.closest("grand-music-player,[data-grand-music-player-host]") ? { element, reason: "explicit" } : { element: null, reason: element ? "unsafe-target" : "not-found" };
      } catch {
        return { element: null, reason: "invalid-selector" };
      }
    }
    function find() {
      if (timer) {
        view.clearTimeout(timer);
        timer = 0;
      }
      const next = choose();
      reason = next.reason;
      stale = false;
      searched = view.performance.now();
      if (next.element !== selected) {
        restore();
        selected = next.element;
      }
      tone = selected ? panelTone(selected, alpha) : "dark";
    }
    function apply() {
      wasActive = isActive();
      if (!wasActive || !selected) {
        restore();
        return;
      }
      const value = selected.style.getPropertyValue("background-color"), priority = selected.style.getPropertyPriority("background-color");
      const colour = "rgb(" + panels[tone].join(" ") + " / " + alpha + ")", paintPanel = () => {
        selected.style.setProperty("background-color", colour, "important");
        applied = selected.style.getPropertyValue("background-color");
        appliedTone = tone;
      };
      if (saved && value === applied && priority === "important") {
        if (appliedTone !== tone) paintPanel();
        return;
      }
      saved = { value, priority, shorthand: selected.style.getPropertyValue("background"), shorthandPriority: selected.style.getPropertyPriority("background") };
      paintPanel();
    }
    function refresh() {
      if (destroyed) return;
      if (frame) {
        view.cancelAnimationFrame(frame);
        frame = 0;
      }
      find();
      apply();
    }
    function schedule() {
      if (!destroyed && !frame) frame = view.requestAnimationFrame(() => {
        frame = 0;
        if (isActive() && !wasActive) find();
        apply();
      });
    }
    function pageChanged() {
      stale = true;
      if (destroyed || !isActive()) return;
      schedule();
      if (!timer) timer = view.setTimeout(() => {
        timer = 0;
        if (!destroyed && isActive()) {
          find();
          apply();
        }
      }, Math.max(0, searched + 250 - view.performance.now()));
    }
    const rootObserver = new view.MutationObserver(schedule);
    rootObserver.observe(root, { attributes: true, attributeFilter: ["class", "data-visualization-placement"] });
    const pageObserver = new view.MutationObserver(pageChanged);
    const scheme = view.matchMedia("(prefers-color-scheme:dark)"), recoloured = (event) => {
      if (event.propertyName === "color") pageChanged();
    };
    if (auto || typeof target === "string") {
      pageObserver.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "hidden", "aria-hidden", "id", "role", "data-theme"] });
      pageObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
      scheme.addEventListener("change", pageChanged);
      doc.addEventListener("transitionend", recoloured);
    }
    view.addEventListener("resize", pageChanged);
    root.addEventListener("effectschange", schedule);
    refresh();
    const current = () => {
      if (stale && !destroyed && !isActive()) find();
    };
    return { refresh, get target() {
      current();
      return selected;
    }, get reason() {
      current();
      return reason;
    }, get tone() {
      current();
      return tone;
    }, destroy() {
      destroyed = true;
      if (frame) view.cancelAnimationFrame(frame);
      if (timer) view.clearTimeout(timer);
      rootObserver.disconnect();
      pageObserver.disconnect();
      view.removeEventListener("resize", pageChanged);
      scheme.removeEventListener("change", pageChanged);
      doc.removeEventListener("transitionend", recoloured);
      root.removeEventListener("effectschange", schedule);
      restore();
      selected = null;
    } };
  }
  var instances = /* @__PURE__ */ new WeakMap();
  var dependencyLoads = /* @__PURE__ */ new Map();
  function dependency(src, globalName) {
    if (window[globalName]) return Promise.resolve();
    if (!dependencyLoads.has(src)) dependencyLoads.set(src, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        dependencyLoads.delete(src);
        reject(new Error("Unable to load " + globalName));
      };
      document.head.append(script);
    }));
    return dependencyLoads.get(src);
  }
  async function extra(src, globalName, missing, limit = 8e3) {
    let timer;
    try {
      await Promise.race([dependency(src, globalName), new Promise((resolve, reject) => {
        timer = setTimeout(() => {
          dependencyLoads.delete(src);
          reject(new Error(globalName + " did not load within " + limit / 1e3 + " seconds"));
        }, limit);
      })]);
      if (!window[globalName]) {
        dependencyLoads.delete(src);
        throw new Error(globalName + " did not start");
      }
    } catch (error) {
      missing.push(globalName);
      console.warn("Grand Music Player: " + error.message + ". The player works without it; mount again to retry.");
    } finally {
      clearTimeout(timer);
    }
  }
  var transparent = (style) => /^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor) && style.backgroundImage === "none";
  function stackingProblem(host) {
    const html = getComputedStyle(document.documentElement), body = getComputedStyle(document.body);
    const layered = (style) => style.position !== "static" && style.zIndex !== "auto" || ["fixed", "sticky"].includes(style.position) || style.transform !== "none" || style.filter !== "none" || style.perspective !== "none" || style.isolation === "isolate" || style.opacity !== "1" || style.mixBlendMode !== "normal" || /paint|layout|strict|content/.test(style.contain) || /transform|filter|opacity|perspective/.test(style.willChange);
    for (let node = host.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) if (layered(getComputedStyle(node))) return "the player sits inside an element with its own stacking layer, so visuals may cover page content. Mount it directly in <body>";
    if (!transparent(html) && !transparent(body) && !layered(body)) return 'both <html> and <body> have a background, so <body> hides the visuals. Keep one of them, or add "isolation: isolate" to <body>';
    return "";
  }
  function createEnvironment(root, shadow, options, assetBase) {
    const nativeDocument = document, nativeWindow = window, abort = new AbortController(), rafs = /* @__PURE__ */ new Set(), timeouts = /* @__PURE__ */ new Set(), intervals = /* @__PURE__ */ new Set(), observers = /* @__PURE__ */ new Set(), values = /* @__PURE__ */ Object.create(null);
    const assetURL = (path) => new URL(path, assetBase).href;
    let destroyed = false;
    const raf = (callback) => {
      const id = nativeWindow.requestAnimationFrame((time) => {
        rafs.delete(id);
        if (!destroyed) callback(time);
      });
      rafs.add(id);
      return id;
    };
    const timeout = (callback, delay, ...args) => {
      const id = nativeWindow.setTimeout(() => {
        timeouts.delete(id);
        if (!destroyed) callback(...args);
      }, delay);
      timeouts.add(id);
      return id;
    };
    const interval = (callback, delay, ...args) => {
      const id = nativeWindow.setInterval(() => {
        if (!destroyed) callback(...args);
      }, delay);
      intervals.add(id);
      return id;
    };
    const listen = (target, type, callback, config) => target.addEventListener(type, callback, { ...typeof config === "boolean" ? { capture: config } : config, signal: abort.signal });
    const observer = (Constructor) => class extends Constructor {
      constructor(callback) {
        super((...args) => {
          if (!destroyed) callback(...args);
        });
        observers.add(this);
      }
    };
    const doc = new Proxy(nativeDocument, { get(target, key) {
      if (key === "body" || key === "documentElement") return root;
      if (key === "head") return { append(...nodes) {
        for (const node of nodes) {
          if (node.tagName === "LINK") continue;
          shadow.append(node);
        }
      } };
      if (key === "currentScript") return { src: assetURL("js/embed-runtime.js") };
      if (key === "baseURI") return assetBase;
      if (key === "activeElement") return shadow.activeElement || nativeDocument.activeElement;
      if (key === "getElementById") return (id) => shadow.getElementById(id);
      if (key === "querySelector") return (selector) => root.querySelector(selector);
      if (key === "querySelectorAll") return (selector) => root.querySelectorAll(selector);
      if (key === "addEventListener") return (type, callback, config) => listen(root, type, callback, config);
      if (key === "removeEventListener") return root.removeEventListener.bind(root);
      if (key === "dispatchEvent") return root.dispatchEvent.bind(root);
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    } });
    const windowValues = { document: doc, grandMusicPlayerOptions: options, requestAnimationFrame: raf, setTimeout: timeout, setInterval: interval };
    const win = new Proxy(values, { get(target, key) {
      if (key in target) return target[key];
      if (key in windowValues) return windowValues[key];
      const value = nativeWindow[key];
      return typeof value === "function" && ["addEventListener", "removeEventListener", "dispatchEvent", "getComputedStyle", "open", "focus", "getScreenDetails"].includes(key) ? key === "addEventListener" ? (type, callback, config) => listen(nativeWindow, type, callback, config) : value.bind(nativeWindow) : value;
    }, set(target, key, value) {
      target[key] = value;
      return true;
    } });
    return {
      document: doc,
      window: win,
      location: new URL(assetBase),
      assetURL,
      fetch: (input, init) => nativeWindow.fetch(typeof input === "string" ? new URL(input, assetBase) : input, init),
      ResizeObserver: observer(nativeWindow.ResizeObserver),
      MutationObserver: observer(nativeWindow.MutationObserver),
      requestAnimationFrame: raf,
      cancelAnimationFrame: (id) => {
        rafs.delete(id);
        nativeWindow.cancelAnimationFrame(id);
      },
      setTimeout: timeout,
      clearTimeout: (id) => {
        timeouts.delete(id);
        nativeWindow.clearTimeout(id);
      },
      setInterval: interval,
      clearInterval: (id) => {
        intervals.delete(id);
        nativeWindow.clearInterval(id);
      },
      destroy() {
        destroyed = true;
        abort.abort();
        for (const id of rafs) nativeWindow.cancelAnimationFrame(id);
        for (const id of timeouts) nativeWindow.clearTimeout(id);
        for (const id of intervals) nativeWindow.clearInterval(id);
        for (const observer2 of observers) observer2.disconnect();
      }
    };
  }
  function trackNames(track) {
    let file = new URL(track.url).pathname.split("/").pop();
    try {
      file = decodeURIComponent(file);
    } catch {
    }
    const supplied = String(track.name || track.title || "").trim(), stem = file.replace(/\.[^.]+$/, "");
    return { title: [file, stem].includes(supplied) ? "" : supplied, file: { name: supplied || file || "Track" } };
  }
  function normalizedOptions(options) {
    const result = { layout: "standard", placement: "floating", minimized: false, askToPlayOnLoad: false, ignoreUserConfig: true, autoHide: true, ...options };
    result.playlist = (Array.isArray(options.playlist) ? options.playlist : []).map((track) => {
      if (!track || typeof track.url !== "string") throw new TypeError("Each playlist item needs a URL.");
      const url = new URL(track.url, document.baseURI);
      if (!["https:", "http:", "blob:"].includes(url.protocol)) throw new TypeError("Unsupported track URL.");
      return { ...track, url: url.href, ...track.coverUrl ? { coverUrl: new URL(track.coverUrl, document.baseURI).href } : {} };
    });
    return result;
  }
  function applySettings(app, options) {
    const root = app.root, change = (id, value) => {
      if (value === void 0) return;
      const input = root.querySelector("#" + id);
      if (!input) return;
      input.value = String(value);
      input.dispatchEvent(new Event(input.type === "range" || ["skin", "textSize", "highlight"].includes(id) ? "input" : "change"));
    };
    change("skin", options.theme);
    change("textSize", options.textSize);
    change("highlight", options.highlight);
    if (Number.isFinite(options.volume)) app.player.audio.volume = Math.max(0, Math.min(1, options.volume));
    if (options.muted !== void 0) app.player.audio.muted = !!options.muted;
    if (options.loop !== void 0) {
      app.player.audio.loop = !!options.loop;
      root.querySelector("#repeat").setAttribute("aria-pressed", String(!!options.loop));
    }
    const settings = options.visualizations;
    if (settings) {
      const chosen = (value) => value && value !== "off", backgrounds = !!window.GrandBackgrounds;
      const milk = settings.milkdrop;
      change("backgroundResolution", settings.renderResolution);
      if (settings.enabled) {
        const unchosen = settings.background === void 0 && settings.preset === void 0 && !milk?.enabled;
        if (backgrounds && unchosen) app.visuals.randomLayers(2);
        if (backgrounds && chosen(settings.background) && !milk?.enabled) app.visuals.setBackground(settings.background);
        if (!app.missing.includes("GrandFireworks")) change("showPreset", unchosen ? "lyrics" : settings.preset || "off");
      }
      for (const [id, value] of Object.entries(settings.controls || {})) change(id, value);
      if (milk) {
        const fields = { mode: "milkMode", seconds: "milkSeconds", beats: "milkBeats", morph: "milkMorph", order: "milkOrder" };
        for (const [key, id] of Object.entries(fields)) change(id, milk[key]);
        if (settings.enabled && milk.enabled) {
          const mix = ["solo", "blend", "cycle"].includes(milk.mix) ? milk.mix : "solo";
          app.visuals.milkdrop.start(backgrounds ? mix : "solo", milk.preset, chosen(settings.background) ? settings.background : void 0);
        }
      }
      if (settings.enabled) app.window.grandVisualizationPlacement.choose(settings.placement || "background");
    }
    change("placement", options.lyricPlacement);
  }
  async function mount(options = {}) {
    const target = typeof options.target === "string" ? document.querySelector(options.target) : options.target || document.body;
    if (!(target instanceof HTMLElement)) throw new TypeError("GrandMusicPlayerUI.mount needs an existing target element.");
    if (instances.has(target)) throw new Error("This target already has a player. Destroy it before mounting again.");
    const settings = normalizedOptions(options), base = new URL("../", bundleURL).href;
    const host = document.createElement("grand-music-player");
    host.dataset.grandMusicPlayerHost = "";
    host.style.display = "contents";
    const shadow = host.attachShadow({ mode: "open" }), root = document.createElement("div");
    root.className = "grand-player-root";
    const template = document.createElement("template");
    template.innerHTML = playerTemplate;
    const parts = template.content;
    parts.querySelectorAll(".grand-brand,.music-intro,.layout-previews,.visualization-explainer,#configuration,#site-content").forEach((node) => node.remove());
    const choices = document.createElement("section");
    choices.className = "layout-previews";
    choices.hidden = true;
    choices.innerHTML = '<div class="layout-options"></div>';
    parts.append(choices);
    for (const node of parts.querySelectorAll("[src],[href]")) for (const attribute of ["src", "href"]) {
      const path = node.getAttribute(attribute);
      if (path && !path.startsWith("#")) node.setAttribute(attribute, new URL(path, base).href);
    }
    root.append(parts);
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL("GrandMusicPlayerUI.css", bundleURL).href;
    const styled = new Promise((resolve, reject) => {
      sheet.onload = resolve;
      sheet.onerror = () => reject(new Error("Player stylesheet failed to load."));
      setTimeout(sheet.onerror, 3e4);
    });
    shadow.append(sheet, root);
    target.append(host);
    instances.set(target, host);
    const missing = [];
    let destroyed = false, env, app, contentBackdrop, pageMenu;
    try {
      await Promise.all([styled, extra(new URL("../vendor/GrandBackgrounds.js", bundleURL).href, "GrandBackgrounds", missing), extra(new URL("../vendor/jsmediatags.min.js", bundleURL).href, "jsmediatags", missing), extra("https://cdn.jsdelivr.net/gh/travisjmac/grand-fireworks-js@v1.11.1/dist/GrandFireworks.min.js", "GrandFireworks", missing)]);
      if (settings.visualizations?.enabled) {
        settings.visualizationPlacement = settings.visualizations.placement === "foreground" ? "foreground" : "background";
      }
      env = createEnvironment(root, shadow, settings, base);
      app = runPlayer(env);
      app.root = root;
      app.window = env.window;
      app.missing = missing;
      await app.ui.ready;
      contentBackdrop = createContentBackdrop({ root, target: settings.contentTarget, opacity: settings.contentBackdropOpacity });
      applySettings(app, settings);
      const inBackground = () => root.classList.contains("visualizations-on") && root.dataset.visualizationPlacement === "background";
      pageMenu = (event) => {
        if (event.defaultPrevented || !inBackground() || ![document.body, document.documentElement].includes(event.target)) return;
        event.preventDefault();
        shadow.getElementById("stage").dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: event.clientX, clientY: event.clientY }));
      };
      document.addEventListener("contextmenu", pageMenu);
      let warned = false;
      const warn = () => {
        if (warned || !inBackground()) return;
        const problem = stackingProblem(host);
        if (problem) {
          warned = true;
          console.warn("Grand Music Player: " + problem + ".");
        }
      };
      root.addEventListener("effectschange", warn);
      warn();
      if (settings.placement === "inline") {
        host.style.display = "block";
        host.style.minHeight = "640px";
        root.classList.add("embed-inline");
      }
      return { audio: app.player.audio, root: shadow, player: app.player, setLayout: app.ui.setLayout, setPlacement: app.ui.setPlacement, configure: app.ui.configure, restore: () => !destroyed && app.ui.restore(), openLyrics: () => !destroyed && app.ui.openLyrics(), openVisualizations: () => app.window.visualizationPanel.open(), get configuration() {
        return app.ui.configuration;
      }, get contentTarget() {
        return contentBackdrop.target;
      }, get contentDetectionReason() {
        return contentBackdrop.reason;
      }, get contentPanelTone() {
        return contentBackdrop.tone;
      }, get unavailable() {
        return [...missing];
      }, refreshContentTarget: () => contentBackdrop.refresh(), destroy() {
        destroyed = true;
        document.removeEventListener("contextmenu", pageMenu);
        contentBackdrop.destroy();
        app.window.grandDisplayActions?.stop();
        app.visuals.destroy();
        app.player.destroy();
        env.destroy();
        host.remove();
        instances.delete(target);
      } };
    } catch (error) {
      document.removeEventListener("contextmenu", pageMenu);
      contentBackdrop?.destroy();
      app?.visuals.destroy();
      app?.player.destroy();
      env?.destroy();
      host.remove();
      instances.delete(target);
      throw error;
    }
  }
  window.GrandMusicPlayerUI = { mount, version: "0.2.5" };
})();
