/* Local preview patch: valid silent scope buffers during shader switches. See GrandBackgrounds.scope-fix.md. */
/*! Grand Backgrounds JS v1.2.0 | (c) 2026 Travis MacDonald | MIT License
 * Galaxies follows the restricted N-body model of the classic galaxy.c screensaver:
 * Uli Siegmund, Harald Backert, Hubert Feyrer. Notice: THIRD_PARTY_NOTICES.md */
var GrandBackgrounds = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // js/library.js
  var library_exports = {};
  __export(library_exports, {
    blendModes: () => BLEND_MODES,
    effects: () => effects,
    morphTypes: () => morphTypes,
    palettes: () => palettes,
    start: () => start,
    transitions: () => TRANSITIONS,
    version: () => VERSION
  });

  // js/scope.js
  var DETAILS = ["spectrum-bars", "oscilloscope", "copper-bars", "falling-code", "scrolling-text", "synthwave"];
  var clamp = (x) => Math.max(0, Math.min(1, x));
  function readSamples(values, length, signed = false) {
    if (!values?.length) return null;
    const output = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      const pos = i * (values.length - 1) / (length - 1);
      const k = Math.floor(pos), f = pos - k;
      const v = Number(values[k]) * (1 - f) + Number(values[Math.min(k + 1, values.length - 1)]) * f;
      output[i] = Number.isFinite(v) ? signed ? Math.max(-1, Math.min(1, v)) : clamp(v / 100) : 0;
    }
    return output;
  }
  function createScope() {
    const bands = new Float32Array(64), wave = new Float32Array(256);
    const peaks = new Float32Array(64), hold = new Float32Array(64);
    let age = 0, drift = 1;
    function update(dt, input, levels) {
      age += dt;
      const idle = !input || input.paused;
      drift = idle ? Math.min(1, drift + dt * 1.25) : 0;
      const signal = !idle && input.sampleScope ? input.sampleScope() : input;
      const { bins, hz, spectrum, waveform } = signal || {};
      for (let i = 0; i < bands.length; i++) {
        const x = i / 63;
        let value;
        if (idle) {
          const swell = 0.145 + 0.065 * Math.sin(10 * x - age) + 0.04 * Math.cos(19 * x + age * 0.7);
          value = Math.max(0, bands[i] - dt * 1.8, swell * drift);
          if (drift === 1) value = swell;
        } else if (bins) {
          const from = 40 * 400 ** (i / 64) / hz, to = 40 * 400 ** ((i + 1) / 64) / hz;
          const k = Math.floor(from);
          let height = (bins[k] || 0) * (1 - from + k) + (bins[k + 1] || 0) * (from - k);
          for (let j = k + 1; j < to && j < bins.length; j++) height = Math.max(height, bins[j]);
          value = height / 255;
        } else if (spectrum) value = spectrum[i];
        else {
          const a = x < 0.5 ? levels.bass : levels.mid, b = x < 0.5 ? levels.mid : levels.treble;
          value = a + (b - a) * (x < 0.5 ? x * 2 : x * 2 - 1);
        }
        bands[i] = clamp(value);
        if (bands[i] >= peaks[i]) {
          peaks[i] = bands[i];
          hold[i] = 0.22;
        } else if (hold[i] > 0) hold[i] -= dt;
        else peaks[i] = Math.max(bands[i], peaks[i] - dt * 0.72);
      }
      let first = 0;
      if (waveform?.length > wave.length) {
        first = Math.floor((waveform.length - wave.length) / 2);
        while (first + wave.length < waveform.length && (waveform[first] < 0 || waveform[first - 1] > 0)) first++;
      }
      for (let i = 0; i < wave.length; i++) {
        wave[i] = idle ? 0.08 * drift * Math.sin(i * 0.05 + age) : waveform?.[first + i] ?? 0;
      }
    }
    return { bands, peaks, wave, update };
  }

  // js/config.js
  var DEFAULT_SETTINGS = Object.freeze({
    blend: "screen",
    // How the background mixes with what is beneath it.
    transparency: 0,
    // 0 = solid, 100 = invisible.
    morph: 0,
    // How strongly it bends what is beneath it.
    morphType: "none",
    // What it bends besides the backgrounds beneath: none, target, provided or page.
    pulse: "none",
    // bass, mid, treble, level or beat: the music opens and closes the background.
    speed: 50,
    // 0 = a still image; 50 = the normal pace; 100 = the fastest.
    scale: 50,
    // Bigger numbers make the pattern bigger.
    density: 50,
    // More ribbons, rings, stars or cells.
    distortion: 50,
    // 0 = clean geometry; larger numbers create more twisted folds.
    brightness: 50,
    contrast: 50,
    pointer: 0,
    // Pointer disturbance is opt-in. Zero means no pointer effect.
    bass: 0,
    // How strongly each part of the music moves the background. Zero ignores it.
    mid: 0,
    treble: 0,
    tint: "none",
    // Recolours the result: warm, cool, rainbow or mono.
    colorCycle: false,
    // Changes the colours while the style stays: true, or { colors, every, beats, moments, style, order, duration }.
    storm: "steady",
    // Weather styles: 'off', 'light', 'steady' or 'heavy'.
    lightning: true,
    // Weather styles: flashes, and thunder when their sound is on.
    galaxyMin: 3,
    // Galaxies: how many can start a round, 2 to 8.
    galaxyMax: 3,
    transition: "morph",
    // How it goes from one effect to another. 'never' keeps the effect when its group changes.
    transitionDuration: 1600,
    // Milliseconds.
    effects: null,
    // null uses the automatic pool; explicit lists can request any style.
    order: "sequence",
    // Or 'shuffle'.
    vary: false,
    // Pick new colours and slider values with each automatic change as well.
    hidden: false
    // A hidden background keeps its place and settings but is not drawn.
  });
  var MUSIC_MIX = Object.freeze({ bass: 60, mid: 30, treble: 20 });
  var COLOR_PRESETS = Object.freeze({
    original: { name: "Original", custom: false, colors: ["#160b27", "#b54778", "#ffc18a"] },
    sunset: { name: "Sunset", custom: true, colors: ["#251339", "#db4a6b", "#ffce8d"] },
    ocean: { name: "Ocean", custom: true, colors: ["#06182e", "#187eaa", "#b0f6ef"] },
    forest: { name: "Emerald", custom: true, colors: ["#071f20", "#258e71", "#d3f3ad"] },
    candy: { name: "Candy", custom: true, colors: ["#1a0b2e", "#ff4f9a", "#7af0ff"] },
    ember: { name: "Campfire", custom: true, colors: ["#140604", "#e23b12", "#ffd27a"] }
  });
  function hexToRgb(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error("Expected a six-digit hex colour.");
    return [1, 3, 5].map((start2) => parseInt(hex.slice(start2, start2 + 2), 16) / 255);
  }
  function shaderColors(colors) {
    const list = Array.isArray(colors) ? colors.filter((hex) => /^#[0-9a-f]{6}$/i.test(hex)) : [];
    const pick = (index) => list[Math.min(index, Math.max(0, list.length - 1))] || "#000000";
    return [0, 1, 2].map((index) => hexToRgb(pick(index)));
  }
  var EFFECT_DEFAULTS = Object.freeze([
    { zoom: 1, density: 1, distortion: 1 },
    { zoom: 1.7, density: 2.2, distortion: 1.25 },
    { zoom: 1.6, density: 2.4, distortion: 0.7 },
    { zoom: 1.15, density: 1.4, distortion: 1.1 },
    // Starfield defaults.
    { zoom: 2.2, density: 4, distortion: 1.85, brightness: 1.55, contrast: 1.4 },
    { zoom: 1.2, density: 1.2, distortion: 1.3 },
    { zoom: 1.1, density: 1, distortion: 1.4 },
    { zoom: 1.4, density: 2.2, distortion: 0.6 },
    { zoom: 1, density: 1.1, distortion: 0.8 },
    { zoom: 1.2, density: 1.3, distortion: 0.8 },
    { zoom: 1.3, density: 1.6, distortion: 0.4 },
    { zoom: 1.2, density: 1.4, distortion: 0.4 },
    { zoom: 1.1, density: 1.3, distortion: 1 },
    { zoom: 1, density: 1.2, distortion: 0.6 },
    { zoom: 1.2, density: 1.4, distortion: 0.5 },
    { zoom: 1.1, density: 1.2, distortion: 0.2 },
    { zoom: 1, density: 1.5, distortion: 0.8 },
    { zoom: 1, density: 1.3, distortion: 0.6 },
    { zoom: 1.2, density: 1.5, distortion: 0.6 },
    { zoom: 1.2, density: 1.8, distortion: 0.3 },
    { zoom: 1, density: 1.5, distortion: 0.4 },
    { zoom: 1, density: 1, distortion: 0.5 },
    { zoom: 1, density: 1, distortion: 0.5 },
    // Lightning keeps its rain off until you ask for it.
    { zoom: 1, density: 1, distortion: 0.8, storm: "off" },
    { zoom: 1, density: 1.2, distortion: 0.7 },
    { zoom: 1, density: 1.2, distortion: 0.7 },
    { zoom: 1, density: 1.4, distortion: 0.6 },
    { zoom: 1, density: 1, distortion: 0.8 },
    { zoom: 1, density: 1.2, distortion: 0.6 },
    { zoom: 1, density: 1.2, distortion: 0.6 },
    { zoom: 1, density: 1.2, distortion: 0.6 },
    // Old-school styles share a neutral coordinate system.
    ...Array.from({ length: 24 }, () => ({ zoom: 1, density: 1, distortion: 1 }))
  ]);

  // js/catalog.js
  var entries = [
    ["liquid-silk", "Liquid Silk", "Slow folds and travelling ribbons of light."],
    ["aurora", "Aurora", "Luminous curtains layered across a dark sky."],
    ["ripple-glass", "Ripple Glass", "Concentric ripples through a watery surface."],
    ["ember", "Ember", "Glowing coals with a slow, warm pulse."],
    ["starfield", "Starfield", "Stars at many depths, drifting and quietly twinkling."],
    ["oil-slick", "Oil Slick", "Iridescent bands flowing across a liquid surface."],
    ["ink-drop", "Ink Drop", "Soft blooms of colour curling into one another."],
    ["caustics", "Caustics", "Moving webs of light beneath the water."],
    ["lava-lamp", "Lava Lamp", "Soft pools of colour that drift and merge."],
    ["frost", "Frost", "Feathers of ice growing across cold glass."],
    ["voronoi", "Voronoi", "A shifting mosaic of glowing cells."],
    ["circuit", "Circuit", "Pulses of light running between chips on a board."],
    ["kaleidoscope", "Kaleidoscope", "Tumbling coloured glass mirrored into a slow mandala."],
    ["rain-glass", "Rain Glass", "Drops run down a window in front of blurred city lights."],
    ["galaxy", "Galaxy", "A luminous spiral against a star-filled sky."],
    ["stained-glass", "Stained Glass", "Coloured panes divided by dark seams."],
    ["magnetic-fields", "Magnetic Fields", "Luminous field lines bending through space."],
    ["embers-rising", "Embers Rising", "Sparks lift off a bed of coals into the dark."],
    ["truchet", "Truchet", "Turning tiles whose arcs keep joining into new paths."],
    ["neon-city", "Neon City", "A night skyline of lit windows above a glowing street grid."],
    ["galaxies", "Galaxies", "Thousands of individual stars in tilted disks collide and stretch into tidal tails."],
    ["rainstorm", "Rainstorm", "Rain leaning in the wind under heavy cloud, with lightning and sound."],
    ["snowstorm", "Snowstorm", "Flakes blowing over snowy hills and pines, from a flurry to a blizzard."],
    ["lightning", "Lightning", "Strikes light up mountains and forest under a storm."],
    ["falling-leaves", "Falling Leaves", "Autumn leaves swinging and turning on their way down."],
    ["cherry-blossoms", "Cherry Blossoms", "Pink petals riding a breeze past a dusk sky."],
    ["fireflies", "Fireflies", "Small lamps wandering and glowing over a dark meadow."],
    ["fog", "Fog", "Banks of mist sliding between rows of pines."],
    ["bubbles", "Bubbles", "Thin shells with a rainbow rim, wobbling upward."],
    ["confetti", "Confetti", "Bright paper tumbling down and catching the light."],
    ["hearts", "Hearts", "Glossy hearts floating up and swelling with the beat."],
    ["spectrum-bars", "Spectrum Bars", "Low to high bands with falling peak caps."],
    ["oscilloscope", "Oscilloscope", "A luminous trace of the sound wave."],
    ["pipes", "3D Pipes", "Polished tubes grow through a dark lattice and turn at bright joints."],
    ["bouncing-curves", "Bouncing Curves", "Two elastic outlines rebound with fading echoes."],
    ["brick-maze", "Brick Maze", "An eye-level walk through a maze of warm brick passages."],
    ["ribbons", "Floating Ribbons", "Broad iridescent ribbons twist in the dark."],
    ["scrolling-text", "Scrolling Text", "A travelling marquee with letters that ride the spectrum."],
    ["plasma", "Plasma", "Colour bands swirl through intersecting waves."],
    ["fire", "Fire", "Orange tongues of flame and rising sparks."],
    ["metaballs", "Metaballs", "Glossy liquid metal merges and separates."],
    ["rotozoomer", "Rotozoomer", "A tiled quilt turns and zooms."],
    ["copper-bars", "Copper Bars", "Horizontal metallic bands weave past one another."],
    ["wireframe", "Wireframe Shapes", "Turning meshes shift from a cube to a sphere and torus."],
    ["falling-code", "Falling Code", "Glowing columns of invented symbols."],
    ["tv-static", "TV Static", "Black-and-white analog snow with flickering scan lines and rolling interference."],
    ["bouncing-logo", "Bouncing Logo", "A neon emblem changes colour at the edges."],
    ["synthwave", "Synthwave Sun and Grid", "A slatted sunset, sound-shaped peaks and a neon highway."],
    ["pixel-starfield", "Pixel Starfield", "Square stars rush out of deep space."],
    ["pixel-landscape", "Pixel Landscape", "Layered hills, trees and clouds scroll in parallax."],
    ["falling-blocks", "Falling Blocks", "Pieces stack on contact. Full rows flash and clear, dropping the stack above."],
    ["fractal-zoom", "Fractal Zoom", "A looping dive into a Mandelbrot coastline."],
    ["game-of-life", "Game of Life", "Living cells gather and scatter on a glowing grid."],
    ["looping-curves", "Looping Curves", "Rolling gears trace a luminous rosette."],
    ["strange-attractors", "Strange Attractors", "A swarm of points follows a changing chaotic orbit."]
  ];
  var EFFECTS = Object.freeze(entries.map(([slug, name, description], id) => Object.freeze({ id, slug, name, description, defaults: EFFECT_DEFAULTS[id] })));
  function getEffect(value = 0) {
    return EFFECTS.find((effect) => effect.slug === value || effect.id === Number(value)) ?? EFFECTS[0];
  }
  var BY_REQUEST = /* @__PURE__ */ new Set(["scrolling-text", "bouncing-logo", "tv-static"]);
  var ordinary = (slug) => !BY_REQUEST.has(slug);

  // js/compositor.js
  var BLEND_MODES = Object.freeze(["screen", "add", "normal", "multiply", "overlay", "lighten", "difference"]);
  var MAX_BEND = 0.08;
  var TRANSITIONS = Object.freeze(["morph", "fade", "dissolve", "ripple", "cut"]);
  var MODES = { normal: 0, screen: 1, add: 2, multiply: 3, overlay: 4, lighten: 5, difference: 6, morph: 7, fade: 8, dissolve: 9, ripple: 10, copy: 11, map: 12, place: 13, crt: 14 };
  var QUAD_VERTEX = `#version 300 es
in vec2 vertexPosition;
out vec2 textureCoordinate;
void main() {
  textureCoordinate = vertexPosition * 0.5 + 0.5;
  gl_Position = vec4(vertexPosition, 0.0, 1.0);
}`;
  var FRAGMENT = `#version 300 es
precision highp float;
in vec2 textureCoordinate;
out vec4 pixelColor;
uniform sampler2D under;
uniform sampler2D over;
uniform int mode;
uniform float amount;
uniform float clock;
uniform float aspect;
uniform float blurLevel;
uniform int bare;       // 1: nothing is beneath this layer.
uniform int clearDark;  // 1: the dark parts of the layer become empty space.
uniform float bending;  // Morph, 0 to 1.
uniform vec4 fit;       // Placing a video: scale and offset.

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 cell = floor(p), f = p - cell;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x), mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), f.x), f.y);
}
float clouds(vec2 p) { return noise(p) * 0.6 + noise(p * 2.1 + 3.7) * 0.28 + noise(p * 4.3 + 9.1) * 0.12; }
float light(vec4 color) { return dot(color.rgb, vec3(0.2126, 0.7152, 0.0722)); }
// The morph reads shapes from small, blurred copies of each picture, so fine
// detail such as single stars or thin walls bends smoothly instead of tearing.
float soft(sampler2D image, vec2 uv) { return light(textureLod(image, uv, blurLevel)); }
vec2 slope(sampler2D image, vec2 uv) {
  vec2 reach = vec2(0.035 / aspect, 0.035);
  return vec2(soft(image, uv + vec2(reach.x, 0.0)) - soft(image, uv - vec2(reach.x, 0.0)),
              soft(image, uv + vec2(0.0, reach.y)) - soft(image, uv - vec2(0.0, reach.y)));
}
// Each picture is pulled along the other's shapes while a cloudy front,
// guided by brightness, decides which one shows.
vec4 morph(vec2 uv, float progress) {
  float strength = sin(progress * 3.14159265);
  vec2 p = uv * vec2(aspect, 1.0);
  vec2 drift = vec2(clouds(p * 2.6 + clock * 0.12), clouds(p * 2.6 + 17.0 - clock * 0.1)) - 0.5;
  vec2 pull = (slope(over, uv) - slope(under, uv)) * 0.22 + drift * 0.22;
  vec4 a = textureLod(under, uv + pull * strength * (0.35 + progress), 0.0);
  vec4 b = textureLod(over, uv - pull * strength * (1.35 - progress), 0.0);
  float front = progress + ((soft(over, uv) - soft(under, uv)) * 0.7 + drift.x * 0.9) * strength;
  return mix(a, b, smoothstep(0.0, 1.0, clamp(front, 0.0, 1.0)));
}
// How far a layer pushes what is beneath it, in picture heights. Its edges and
// highlights act as the surface of a lens; broad shapes pull more than fine ones.
float shape(vec2 uv, float level) { vec4 color = textureLod(over, uv, level); return light(color) + 0.35 * color.a; }
vec2 bendField(vec2 uv) {
  vec2 wide = vec2(0.035 / aspect, 0.035), fine = vec2(0.009 / aspect, 0.009);
  float sharp = max(0.0, blurLevel - 2.0);
  vec2 push = 0.30 * vec2(shape(uv + vec2(wide.x, 0.0), blurLevel) - shape(uv - vec2(wide.x, 0.0), blurLevel),
                          shape(uv + vec2(0.0, wide.y), blurLevel) - shape(uv - vec2(0.0, wide.y), blurLevel))
            + 0.14 * vec2(shape(uv + vec2(fine.x, 0.0), sharp) - shape(uv - vec2(fine.x, 0.0), sharp),
                          shape(uv + vec2(0.0, fine.y), sharp) - shape(uv - vec2(0.0, fine.y), sharp));
  return push / (1.0 + length(push) / ${MAX_BEND.toFixed(3)});
}
// Dark becomes empty and light stays, at the strength it needs over any page.
// Weather styles arrive with their own empty space, which is kept as it is.
vec4 emptied(vec4 color) {
  float peak = max(color.r, max(color.g, color.b));
  float kept = peak * smoothstep(0.06, 0.34, peak);
  return color.a < 0.998 ? color : vec4(color.rgb / max(peak, 0.001) * kept, kept);
}
void main() {
  vec2 uv = textureCoordinate;
  if (mode == 7) { pixelColor = morph(uv, amount); return; }
  if (mode == 12) {
    // The bend as an image file's bytes (blue, green, red), for bending the page itself.
    // Nothing is pushed at the edges, so nothing outside the page is needed.
    vec2 inside = min(uv, 1.0 - uv) * vec2(aspect, 1.0);
    vec2 push = bendField(uv) / ${MAX_BEND.toFixed(3)} * smoothstep(0.0, 0.05, min(inside.x, inside.y));
    pixelColor = vec4(0.5, 0.5 - push.y * 0.5, 0.5 + push.x * 0.5, 1.0);
    return;
  }
  if (mode == 13) {
    vec2 place = uv * fit.xy + fit.zw;
    pixelColor = place == clamp(place, 0.0, 1.0) ? texture(under, place) : vec4(0.0);
    return;
  }
  if (mode == 14) {
    vec2 q = uv * 2.0 - 1.0;
    vec2 sampleAt = uv + q * dot(q,q) * .018 * amount;
    sampleAt.x += sin(q.y * 23.0 + clock * 4.0) * bending * amount * .004;
    vec4 picture = texture(under, clamp(sampleAt,0.,1.));
    float scan = .76 + .24 * cos(gl_FragCoord.y * 2.094395);
    float edge = max(abs(sampleAt.x-.5),abs(sampleAt.y-.5));
    pixelColor = vec4(picture.rgb * mix(1.,scan,amount),picture.a) * (1.-smoothstep(.493,.502,edge)*amount);
    return;
  }
  vec4 a = texture(under, uv);
  if (mode == 11) { pixelColor = a; return; }
  vec4 b = texture(over, uv);
  if (mode == 8) { pixelColor = mix(a, b, amount); return; }
  if (mode == 9) {
    float grain = clouds(uv * vec2(aspect, 1.0) * 5.0) * 0.8 + 0.1;
    float shown = smoothstep(grain - 0.06, grain + 0.06, amount);
    float ember = shown * (1.0 - shown) * 4.0;
    pixelColor = mix(a, b, shown) + vec4(mix(a.rgb, b.rgb, 0.5) * ember * 0.9, 0.0);
    return;
  }
  if (mode == 10) {
    vec2 away = (uv - 0.5) * vec2(aspect, 1.0);
    float reach = length(away), edge = amount * (length(vec2(aspect, 1.0)) * 0.5 + 0.3) - 0.15;
    float wave = exp(-pow((reach - edge) * 9.0, 2.0)) * sin(amount * 3.14159265);
    vec2 bend = away / max(reach, 0.001) / vec2(aspect, 1.0) * wave * 0.07;
    pixelColor = mix(texture(under, uv - bend), texture(over, uv - bend), smoothstep(edge + 0.05, edge - 0.05, reach));
    pixelColor.rgb += pixelColor.rgb * wave * 0.5;
    return;
  }
  // Blend modes. Colours are premultiplied, so where nothing is beneath a layer it simply shows as it is.
  if (clearDark == 1) b = emptied(b);
  if (bare == 1) a = vec4(0.0);
  else if (bending > 0.0) a = textureLod(under, uv + bendField(uv) / vec2(aspect, 1.0) * bending, 0.0);
  float cover = b.a * amount;
  vec3 top = b.rgb * amount, both = top * a.a;
  if (mode == 1) both = top * a.a + a.rgb * cover - top * a.rgb;
  if (mode == 2) both = min(vec3(a.a * cover), top * a.a + a.rgb * cover);
  if (mode == 3) both = top * a.rgb;
  if (mode == 4) both = mix(2.0 * top * a.rgb, a.a * cover - 2.0 * (a.a - a.rgb) * (cover - top), step(0.5 * a.a, a.rgb));
  if (mode == 5) both = max(top * a.a, a.rgb * cover);
  if (mode == 6) both = abs(top * a.a - a.rgb * cover);
  float alpha = cover + a.a * (1.0 - cover);
  pixelColor = vec4(clamp(top * (1.0 - a.a) + a.rgb * (1.0 - cover) + both, 0.0, alpha), alpha);
}`;
  function buildProgram(gl, vertex, fragment) {
    const shaders = [];
    let program = null;
    try {
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "Shader compilation failed.");
      }
      program = gl.createProgram();
      shaders.forEach((shader) => gl.attachShader(program, shader));
      gl.bindAttribLocation(program, 0, "vertexPosition");
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Shader linking failed.");
      return program;
    } catch (error) {
      if (program) gl.deleteProgram(program);
      throw error;
    } finally {
      shaders.forEach((shader) => gl.deleteShader(shader));
    }
  }
  function createCompositor(gl) {
    let program = null, uniforms = null;
    const pool = [];
    function acquire() {
      let target = pool.find((item) => !item.used);
      if (!target) {
        target = { texture: gl.createTexture(), framebuffer: gl.createFramebuffer(), width: 0, height: 0, used: false };
        pool.push(target);
      }
      const { width, height } = gl.canvas;
      if (target.width !== width || target.height !== height) {
        gl.bindTexture(gl.TEXTURE_2D, target.texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
        target.width = width;
        target.height = height;
      }
      target.used = true;
      target.blurred = false;
      return target;
    }
    function use(under, over, mode, destination, width, height) {
      if (!program) {
        program = buildProgram(gl, QUAD_VERTEX, FRAGMENT);
        uniforms = Object.fromEntries(["under", "over", "mode", "amount", "clock", "aspect", "blurLevel", "bare", "clearDark", "bending", "fit"].map((name) => [name, gl.getUniformLocation(program, name)]));
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, destination ? destination.framebuffer : null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      [[under || over, mode === "morph"], [over || under, true]].forEach(([image, blurred], unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, image.texture);
        const small = blurred && image.blurred;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      });
      gl.uniform1i(uniforms.under, 0);
      gl.uniform1i(uniforms.over, 1);
      gl.uniform1f(uniforms.blurLevel, Math.max(0, Math.log2(gl.canvas.height / 26)));
      gl.uniform1i(uniforms.mode, MODES[mode] ?? MODES.fade);
      gl.uniform1f(uniforms.aspect, gl.canvas.width / gl.canvas.height);
    }
    function finish() {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    }
    function blur(image) {
      if (image.blurred) return;
      gl.bindTexture(gl.TEXTURE_2D, image.texture);
      gl.generateMipmap(gl.TEXTURE_2D);
      image.blurred = true;
    }
    return {
      acquire,
      release(target) {
        if (target) target.used = false;
      },
      /**
       * Draw `over` on top of `under` into `destination`, or onto the canvas when it
       * is null. `under` may be null. `bend` is the morph, 0 to 1.
       */
      join(under, over, mode, amount, clock, destination, { bend = 0, clearDark = false } = {}) {
        if (mode === "morph") {
          blur(under);
          blur(over);
        } else if (bend > 0) blur(over);
        use(under, over, mode, destination, gl.canvas.width, gl.canvas.height);
        gl.uniform1f(uniforms.amount, amount);
        gl.uniform1f(uniforms.clock, clock);
        gl.uniform1i(uniforms.bare, under ? 0 : 1);
        gl.uniform1i(uniforms.clearDark, clearDark ? 1 : 0);
        gl.uniform1f(uniforms.bending, bend);
        finish();
      },
      crt(image, amount, clock, bass) {
        use(image, null, "crt", null, gl.canvas.width, gl.canvas.height);
        gl.uniform1f(uniforms.amount, amount);
        gl.uniform1f(uniforms.clock, clock);
        gl.uniform1f(uniforms.bending, bass);
        finish();
      },
      copy(image, destination) {
        use(image, null, "copy", destination, gl.canvas.width, gl.canvas.height);
        finish();
      },
      /** Draw a video or canvas at the size and place that `fit` describes. */
      place(image, fit, destination) {
        use(image, null, "place", destination, gl.canvas.width, gl.canvas.height);
        gl.uniform4f(uniforms.fit, ...fit);
        finish();
      },
      /** Write how `over` bends what is beneath it into a small picture. */
      map(over, destination, width, height) {
        blur(over);
        use(null, over, "map", destination, width, height);
        finish();
      },
      /** Free idle pictures once a single layer remains. */
      trim() {
        for (let index = pool.length - 1; index >= 0; index--) {
          if (pool[index].used) continue;
          gl.deleteFramebuffer(pool[index].framebuffer);
          gl.deleteTexture(pool[index].texture);
          pool.splice(index, 1);
        }
      },
      get size() {
        return pool.length;
      },
      destroy() {
        for (const target of pool) {
          gl.deleteFramebuffer(target.framebuffer);
          gl.deleteTexture(target.texture);
        }
        pool.length = 0;
        if (program) gl.deleteProgram(program);
        program = null;
      }
    };
  }

  // js/galaxy-simulation.js
  var STEP = 1 / 120;
  var PHYSICS_STEP = STEP * 0.45;
  var GRAVITY = 0.014;
  var SOFTENING_SQUARED = 0.018 ** 2;
  var CYCLE_SECONDS = 48;
  var BUILTIN_TINTS = [[0.4, 0.72, 1], [1, 0.4, 0.3], [0.82, 0.4, 1], [1, 0.8, 0.3], [0.3, 1, 0.75]];
  function clampCount(value, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(2, Math.min(8, Math.round(number)));
  }
  var GalaxySimulation = class {
    constructor({ density = 1.5, random = Math.random, galaxyCount = 3, galaxyMin = galaxyCount, galaxyMax = galaxyCount } = {}) {
      this.random = random;
      this.galaxyCount = 3;
      this.generation = 0;
      this.density = 0;
      this.appearanceDirty = false;
      this.tints = BUILTIN_TINTS.map((tint) => tint.slice());
      this.galaxyMin = clampCount(galaxyMin, 3);
      this.galaxyMax = clampCount(galaxyMax, 3);
      if (this.galaxyMin > this.galaxyMax) [this.galaxyMin, this.galaxyMax] = [this.galaxyMax, this.galaxyMin];
      this.setDensity(density);
    }
    setGalaxyRange(min2, max2) {
      let low = clampCount(min2, this.galaxyMin);
      let high = clampCount(max2, this.galaxyMax);
      if (low > high) [low, high] = [high, low];
      if (low === this.galaxyMin && high === this.galaxyMax) return;
      this.galaxyMin = low;
      this.galaxyMax = high;
      this.reset();
    }
    setTints(tints) {
      const source = Array.isArray(tints) && tints.length ? tints : BUILTIN_TINTS;
      const next = source.map((tint) => [tint[0], tint[1], tint[2]]);
      const same2 = next.length === this.tints.length && next.every((tint, index) => tint.every((channel, axis) => channel === this.tints[index][axis]));
      if (same2) return;
      this.tints = next;
      if (this.appearance) this.applyTints();
    }
    applyTints() {
      for (let index = 0; index < this.count; index++) {
        const tint = this.tints[Math.floor(index / this.perGalaxy) % this.tints.length];
        const core = this.coreAmount[index];
        const light = this.appearance[index * 4 + 3];
        for (let axis = 0; axis < 3; axis++) this.appearance[index * 4 + axis] = (tint[axis] * (1 - core) + core) * light;
      }
      this.appearanceDirty = true;
    }
    setDensity(value) {
      const density = Math.max(0.4, Math.min(4, Number(value) || 1.5));
      if (density === this.density) return;
      this.density = density;
      this.reset();
    }
    reset() {
      const random = this.random;
      this.generation++;
      this.age = 0;
      this.remainder = 0;
      const span = this.galaxyMax - this.galaxyMin + 1;
      this.galaxyCount = this.galaxyMin + Math.floor(this.random() * span);
      this.perGalaxy = Math.round(1400 * this.density);
      this.count = this.perGalaxy * this.galaxyCount;
      this.positions = new Float32Array(this.count * 3);
      this.velocities = new Float32Array(this.count * 3);
      this.accelerations = new Float32Array(this.count * 3);
      this.appearance = new Float32Array(this.count * 4);
      this.coreAmount = new Float32Array(this.count);
      this.centres = [];
      const phase = random() * Math.PI * 2;
      for (let g = 0; g < this.galaxyCount; g++) {
        const angle = phase + g / this.galaxyCount * Math.PI * 2;
        const distance = 0.6 + random() * 0.12;
        this.centres.push({
          position: [Math.cos(angle) * distance, Math.sin(angle) * distance * 0.8, (random() - 0.5) * 0.3],
          velocity: [-Math.cos(angle) * 0.028 - Math.sin(angle) * 0.025, -Math.sin(angle) * 0.028 + Math.cos(angle) * 0.025, (random() - 0.5) * 0.012],
          acceleration: [0, 0, 0],
          mass: 0.8 + random() * 0.55
        });
      }
      const mass = this.centres.reduce((sum, centre) => sum + centre.mass, 0);
      for (const field of ["position", "velocity"]) {
        const mean = [0, 0, 0];
        for (const centre of this.centres) for (let axis = 0; axis < 3; axis++) mean[axis] += centre[field][axis] * centre.mass / mass;
        for (const centre of this.centres) for (let axis = 0; axis < 3; axis++) centre[field][axis] -= mean[axis];
      }
      for (let g = 0; g < this.galaxyCount; g++) {
        const centre = this.centres[g];
        const tilt = 0.25 + random() * 1.25;
        const orientation = random() * Math.PI * 2;
        const c = Math.cos(orientation), s = Math.sin(orientation), ct = Math.cos(tilt), st = Math.sin(tilt);
        const radius = 0.19 + random() * 0.055;
        const direction = random() < 0.25 ? -1 : 1;
        const rotate = (x, y, z) => [c * x - s * (ct * y - st * z), s * x + c * (ct * y - st * z), st * y + ct * z];
        for (let n = 0; n < this.perGalaxy; n++) {
          const index = g * this.perGalaxy + n, p = index * 3, a = index * 4;
          const r = 0.016 + Math.pow(random(), 1.25) * radius;
          const theta = random() * Math.PI * 2;
          const height = (random() - 0.5) * 0.025 * Math.exp(-r / radius * 2);
          const offset = rotate(r * Math.cos(theta), r * Math.sin(theta), height);
          const speed = Math.sqrt(GRAVITY * centre.mass * r * r / Math.pow(r * r + SOFTENING_SQUARED, 1.5));
          const orbit = rotate(-Math.sin(theta) * speed * direction, Math.cos(theta) * speed * direction, 0);
          for (let axis = 0; axis < 3; axis++) {
            this.positions[p + axis] = centre.position[axis] + offset[axis];
            this.velocities[p + axis] = centre.velocity[axis] + orbit[axis];
          }
          const light = 0.45 + random() * 0.55;
          const core = Math.exp(-r / 0.055) * 0.4;
          this.coreAmount[index] = core;
          const tint = this.tints[g % this.tints.length];
          for (let axis = 0; axis < 3; axis++) this.appearance[a + axis] = (tint[axis] * (1 - core) + core) * light;
          this.appearance[a + 3] = light;
        }
      }
      this.computeAccelerations(1);
      this.appearanceDirty = true;
    }
    computeAccelerations(distortion) {
      const centres = this.centres;
      for (const centre of centres) centre.acceleration.fill(0);
      for (let i = 0; i < centres.length; i++) for (let j = i + 1; j < centres.length; j++) {
        const a = centres[i], b = centres[j];
        const x = b.position[0] - a.position[0], y = b.position[1] - a.position[1], z = b.position[2] - a.position[2];
        const d = x * x + y * y + z * z + SOFTENING_SQUARED;
        const force = GRAVITY / (d * Math.sqrt(d));
        for (let axis = 0; axis < 3; axis++) {
          const component = [x, y, z][axis] * force;
          a.acceleration[axis] += component * b.mass;
          b.acceleration[axis] -= component * a.mass;
        }
      }
      const tidalStrength = 0.65 + Math.max(0, Math.min(2.5, distortion)) * 0.35;
      for (let i = 0; i < this.count; i++) {
        const p = i * 3, owner = Math.floor(i / this.perGalaxy);
        let ax = 0, ay = 0, az = 0;
        for (let g = 0; g < centres.length; g++) {
          const centre = centres[g];
          const x = centre.position[0] - this.positions[p], y = centre.position[1] - this.positions[p + 1], z = centre.position[2] - this.positions[p + 2];
          const d = x * x + y * y + z * z + SOFTENING_SQUARED;
          const pull = GRAVITY * centre.mass * (g === owner ? 1 : tidalStrength) / (d * Math.sqrt(d));
          ax += x * pull;
          ay += y * pull;
          az += z * pull;
        }
        this.accelerations[p] = ax;
        this.accelerations[p + 1] = ay;
        this.accelerations[p + 2] = az;
      }
    }
    advance(seconds, distortion = 1) {
      if (!Number.isFinite(seconds) || seconds <= 0) return;
      this.remainder += Math.min(seconds, 1.5);
      while (this.remainder + 1e-10 >= STEP) {
        this.remainder -= STEP;
        const dt = PHYSICS_STEP;
        for (let p = 0; p < this.positions.length; p++) {
          this.velocities[p] += this.accelerations[p] * dt * 0.5;
          this.positions[p] += this.velocities[p] * dt;
        }
        for (const centre of this.centres) for (let axis = 0; axis < 3; axis++) {
          centre.velocity[axis] += centre.acceleration[axis] * dt * 0.5;
          centre.position[axis] += centre.velocity[axis] * dt;
        }
        this.computeAccelerations(distortion);
        for (let p = 0; p < this.velocities.length; p++) this.velocities[p] += this.accelerations[p] * dt * 0.5;
        for (const centre of this.centres) for (let axis = 0; axis < 3; axis++) centre.velocity[axis] += centre.acceleration[axis] * dt * 0.5;
        this.age += STEP;
        if (this.age >= CYCLE_SECONDS) {
          this.reset();
          break;
        }
      }
    }
  };

  // js/old-school-shaders.js
  var RETRO = {
    "ribbons": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  vec3 light = vec3(.007,.009,.042);
  for(int i=0;i<6;i++){
    float n=float(i), a=t*(1.+.05*n)+n*1.047;
    float angle=sin(p.x*3.+a)*2.+n+mid;
    float y=p.y-.24*sin(2.6*p.x+a)-.067*sin(6.*p.x-a);
    float w=.01+(.062+.033*bass)*abs(cos(angle));
    float z=min(2.,abs(y)/w);
    vec3 silk=mix(vec3(.13,.38,1.),vec3(1.,.04,.45),.5+.5*sin(a+2.*p.x));
    light+=silk*(.06*exp(-z)+(.21+.67*min(1.,z*z*z))*(1.-smoothstep(.94,1.,z)));
  }
  color=light;
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "plasma": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  vec2 q=p*9.*sqrt(density);
  float w=sin(q.x+t)+cos(q.y*1.25-t*.87)+sin(length(q+vec2(sin(t),cos(t))*4.)*1.7-bass)+cos(q.x+q.y+t*.7);
  color=(.47+.45*cos(vec3(0.,2.,4.)+w*1.55+t*.47+treble))*(.54+.46*sin(w*1.13+t));
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "fire": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  vec2 q=vec2(p.x*5.,uv.y*3.);
  q.x+=.5*sin(q.y*2.-t*3.)*uv.y;
  float plume=layeredNoise(q*vec2(1.4,.85)-vec2(0.,t*2.2));
  float heat=clamp(1.12-uv.y*1.76+.22*bass+1.35*(plume-.58),0.,1.);
  color=vec3(1.45*heat,pow(heat,2.7),.36*pow(heat,7.))+.009;
  vec2 ash=uv*vec2(96.,42.)-vec2(0.,t*6.);
  color+=vec3(1.,.48,.05)*step(.986,randomValue(floor(ash)))*(1.-smoothstep(.05,.26,length(fract(ash)-.5)))*(.26+beat);
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "metaballs": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  float field=0.; vec2 grad=vec2(0.);
  for(int i=0;i<8;i++){
    float n=float(i);
    vec2 r=p-vec2(.42,.29)*sin(vec2(1.+n*.08,.7+n*.13)*t+n*vec2(12.,75.))*(1.+beat*.23);
    float f=.019*(1.+bass*.6)/(dot(r,r)+.0003);
    field+=f;grad+=r*f*f;
  }
  vec3 normal=normalize(vec3(grad*10.,sqrt(max(0.,field-1.))));
  float spec=pow(max(dot(normal,normalize(vec3(-.4,.6,.68))),0.),24.);
  float rim=pow(1.-max(0.,normal.z),3.);
  color=mix(vec3(.01,.006,.04),vec3(.08,.4,.69)*(.35+.6*normal.y)+vec3(.1,.83,1.)*rim+spec,smoothstep(.97,1.02,field));
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "rotozoomer": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  float a=.7*t;
  vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p*(7.+4.*cos(1.3*t))*density/(1.+beat*.35)+t*.23;
  vec2 tile=fract(q)-.5;
  float edge=max(abs(tile.x),abs(tile.y));
  float check=mod(floor(q.x)+floor(q.y),2.);
  color=mix(vec3(.055,.025,.2),vec3(.95,.14,.58),check)*(.55+.45*cos(edge*11.));
  color+=vec3(.3,.91,1.)*(1.-smoothstep(.01,.02,abs(length(tile)-.28)))+.45*smoothstep(.45,.49,edge);
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "copper-bars": {
      helpers: "uniform float bands[64];",
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(.016,.007,.04);
  for(int i=0;i<9;i++){
    float n=float(i);
    float line=.3*sin(t*(.7+.08*n)+n*.76)+.005*sin(t+p.x*3.+n);
    float d=(p.y-line)/(.042+.026*bands[i*7]);
    vec3 metal=hueColor(n/9.+t*.03)*(.28+.61*sqrt(max(0.,1.-d*d)))+.66*exp(-100.*(d-.33)*(d-.33));
    color=mix(color,metal,1.-smoothstep(.92,1.,abs(d)));
  }
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "falling-code": {
      helpers: "uniform float bands[64];",
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  vec2 grid=vec2(uv.x*aspectRatio.x,1.-uv.y)*32.*density/patternScale;
  float col=floor(grid.x), seed=randomValue(vec2(col,33.));
  float roll=t*(3.+seed*10.)+seed*80.;
  grid.y+=t*.84;
  float trail=mod(roll-floor(grid.y),33.);
  vec2 q=fract(grid);
  vec2 cell=vec2(col,floor(grid.y)+floor(t*2.+seed));
  float hashValue=randomValue(cell);
  vec2 stroke=floor(q*vec2(5.,7.));
  float mark=step(.45,randomValue(stroke+floor(hashValue*45.)))*step(.1,q.x)*step(.1,q.y)*step(q.x,.9)*step(q.y,.91);
  float volume=bands[int(mod(col,64.))];
  color=vec3(.002,.018,.018)+(.2+mark)*exp(-trail*.13)*mix(vec3(.01,.94,.35),vec3(.66,1.,.9),1.-smoothstep(0.,2.,trail))*(.74+volume);
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "tv-static": {
      helpers: `// An independent signal on each scan line and each field.
float snow(highp uvec3 sampleId) {
  highp uint seed = sampleId.x * 1597334677u ^ sampleId.y * 3812015801u ^ sampleId.z * 2798796415u;
  seed ^= seed >> 16u;
  seed *= 2246822519u;
  seed ^= seed >> 13u;
  seed *= 3266489917u;
  seed ^= seed >> 16u;
  return float(seed >> 8u) / 16777216.;
}`,
      body: `  float seconds = elapsedSeconds + audioFlow;
  highp uint field = uint(floor(seconds * 60.));
  highp uvec2 pixel = uvec2(gl_FragCoord.xy);
  float fine = snow(uvec3(pixel,field));
  float streak = snow(uvec3(pixel.x / 3u,pixel.y,field + 73u));
  float line = snow(uvec3(0u,pixel.y,field));
  float signal = (fine - .5) * 1.28 + (streak - .5) * .48 + (line - .5) * .21;
  // Horizontal sync drifts independently of the rapidly changing snow.
  float roll = fract(textureCoordinate.y + seconds * .19);
  float band = 1. - smoothstep(.0,.07,abs(roll - .5));
  float gain = .5 + signal * (1. + .16 * treble) - band * .14;
  if (line > .978) gain += .24 * streak;
  gain *= mix(.91,1.,float(pixel.y % 2u));
  pixelColor = vec4(finishColor(vec3(clamp(gain,0.,1.))),1.);`
    },
    "synthwave": {
      helpers: "uniform float bands[64];",
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  vec2 q=p+vec2(0.,.085);
  float y=q.y;
  color=mix(vec3(.96,.13,.39),vec3(.043,.004,.128),smoothstep(-.1,.55,y));
  float disk=length(q-vec2(0.,.176));
  color+=vec3(.65,.17,.05)*exp(-disk*7.);
  if(disk<.214 && (y>.2||fract(y*36.)<.42+y*2.5)) color=mix(vec3(1.,.015,.4),vec3(1.,.94,.24),smoothstep(0.,.39,y));
  float h=.024+.076*abs(sin(q.x*13.+.43))+.036*sin(q.x*35.+t*.37)+.16*bands[clamp(int(uv.x*64.),0,63)];
  if(y<h) color=vec3(.057,.013,.114)+vec3(.56,.05,.57)*exp(-abs(h-y)*125.);
  if(y<0.){
    vec2 road=vec2(q.x*.92/(-y+.003),.68/(-y+.003)+t*1.7);
    vec2 edge=abs(fract(road+.5)-.5)/max(fwidth(road),vec2(.00001));
    float neon=exp(-min(edge.x,edge.y)*1.45);
    color=vec3(.024,.006,.083)+vec3(.06,.58,1.)*neon*smoothstep(.02,.24,-y)*(1.+.55*beat);
  }
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "pixel-starfield": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  vec2 pixel=floor(gl_FragCoord.xy/max(1.,round(2./patternScale)))-floor(resolution/(2.*max(1.,round(2./patternScale))));
  color=vec3(.008,.005,.043);
  // A star stays in the same angular lane as its depth wraps.

  float lane=floor((atan(pixel.y,pixel.x+.00002)+3.14159)*56.);
  for(int i=0;i<4;i++){
    float seed=randomValue(vec2(lane,float(i)));
    float travel=fract(t*.13+seed+bass*.05);
    float angle=(lane+fract(seed*42.))/56.-3.14159;
    vec2 star=round(vec2(cos(angle),sin(angle))*travel*travel*length(resolution/(2.*max(1.,round(2./patternScale)))));
    vec2 gap=abs(pixel-star);
    float block=step(max(gap.x,gap.y),.4+1.3*travel);
    color+=mix(vec3(.24,.57,1.),vec3(1.,.74,.56),fract(seed*35.))*block*smoothstep(.05,.35,travel);
  }
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "pixel-landscape": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  vec2 q=floor(p*160.)/160.;
  color=mix(vec3(1.,.65,.38),vec3(.16,.35,.75),smoothstep(-.23,.45,q.y));
  if(length(q-vec2(.24,.19))<.082) color=vec3(1.,.93,.67);
  if(smoothNoise(q*vec2(6.,20.)+vec2(t*.26,0.))>.69 && q.y>.09) color=vec3(1.,.87,.75);
  for(int i=0;i<4;i++){
    float n=float(i), x=q.x*4.+t*(.36+n*.37);
    float hill=.21*smoothNoise(vec2(x,n))-.14-n*.096+.03*bass;
    vec3 ink=mix(vec3(.43,.32,.57),vec3(.011,.023,.076),n/3.);
    if(q.y<hill) color=ink;
    float treeX=floor(x*4.)+.5;
    float foot=.21*smoothNoise(vec2(treeX/4.,n))-.14-n*.096+.03*bass;
    float treeH=.024+.11*randomValue(vec2(treeX,n));
    if(n>0. && q.y>=foot && q.y-foot<treeH-abs(x*4.-treeX)*.34) color=ink*.8;
  }
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "fractal-zoom": {
      body: `  vec2 uv=textureCoordinate, p=samplePoint;
  float t=animationTime;
  vec3 color=vec3(0.);
  float cycle=t*.17+beat*.012;
  for(int layer=0;layer<2;layer++){
    float z=fract(cycle+float(layer)*.5);
    vec2 c=vec2(-.743643887,.131825904)+p*3.*exp2(-z*17.);
    vec2 v=vec2(0.);
    float count=0.;
    for(int i=0;i<90;i++){
      v=vec2(v.x*v.x-v.y*v.y,2.*v.x*v.y)+c;
      if(dot(v,v)>64.) break;
      count+=1.;
    }
    float light=clamp(1.-count/90.,0.,1.);
    float smoothCount=count-log2(max(.01,log(max(length(v),1.001))));
    color+=pow(abs(sin(z*3.14159265)),2.)*(.025+step(.001,light)*(.51+.45*cos(vec3(.2,2.1,4.1)+smoothCount*.32+t*.28+mid)));
  }
  pixelColor=vec4(finishColor(color*(1.+.12*mid+.07*treble)),1.);`
    },
    "brick-maze": {
      helpers: `// The camera follows the open ring. The next lane has alternating side passages.
float mazeTexture(vec2 tile){
  vec3 v=fract(tile.xyx*vec3(.113,.127,.097));
  v+=dot(v,v.zxy+27.1);
  return fract((v.x+v.y)*v.z);
}
bool mazeWall(vec2 cell){
  vec2 j=mod(cell,8.);
  if(j.x==0. || j.y==0.)return false;
  if(j.x==1. || j.x==7.)return j.y!=3. && j.y!=6.;
  if(j.y==1. || j.y==7.)return j.x!=2. && j.x!=5.;
  return mod(j.x,2.)==1. && mod(j.y,2.)==1.;
}`,
      body: `  // Travel at eye level, slowing into each turn without crossing a wall.
  float walk=animationTime*1.74;
  float leg=floor(walk/9.);
  float u=mod(walk,9.);
  float turn=leg*1.570796327+smoothstep(7.08,8.92,u)*1.570796327;
  vec2 heading=vec2(cos(leg*1.570796327),sin(leg*1.570796327));
  vec2 eye=vec2(4.5)+mat2(heading,vec2(-heading.y,heading.x))*vec2(clamp(u,0.,7.)-3.5,-3.5);
  vec2 ray=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*vec2(.72,samplePoint.x);
  float ry=samplePoint.y+.012*sin(walk*5.4)+beat*.012;
  vec2 cell=floor(eye), stepDir=sign(ray);
  vec2 stride=1./max(vec2(.00001),abs(ray));
  vec2 edges=(.5+stepDir*(cell+.5-eye))*stride;
  float depth=0.;
  bool vertical=false;
  for(int i=0;i<28;i++){
    vertical=edges.x<edges.y;
    if(vertical){depth=edges.x;edges.x+=stride.x;cell.x+=stepDir.x;}
    else{depth=edges.y;edges.y+=stride.y;cell.y+=stepDir.y;}
    if(mazeWall(cell))break;
  }
  float z=.5+ry*depth;
  vec3 color;
  if(z>=0. && z<=1.) {
    vec2 hit=eye+ray*depth;
    vec2 brick=vec2((vertical?hit.y:hit.x)*3.,z*7.);
    brick.x+=floor(brick.y)*.5;
    vec2 f=fract(brick);
    vec2 border=min(f,1.-f);
    float mortar=smoothstep(.02,.073,min(border.x*2.,border.y));
    float variation=mazeTexture(floor(brick));
    vec3 clay=mix(vec3(.34,.087,.044),vec3(.87,.39,.18),variation);
    color=mix(vec3(.145,.111,.105),clay,mortar);
    color*=.8+.24*mazeTexture(floor(brick*vec2(16.,8.)));
    color*=vertical?.82:1.;
    color*=.55+.45*sin(z*3.14159265);
  }else{
    depth=.5/max(.0001,abs(ry));
    vec2 floorPoint=(eye+depth*ray)*2.;
    vec2 f=abs(fract(floorPoint)-.5);
    color=vec3(.39,.33,.30)*(.72+.3*mazeTexture(floor(floorPoint)));
    color*=1.-.64*smoothstep(.451,.484,max(f.x,f.y));
    if(ry>0.)color*=.43;
  }
  color*=exp(-depth*.255)*(1.14+.13*bass+.12*beat);
  pixelColor=vec4(finishColor(color),1.);`
    }
  };

  // js/shaders.js
  var COLOR_FRONT = `uniform vec4 colorFront; // Style (0 off, 1 fade, 2 from the centre, 3 tug of war), amount, time and direction.
float colorShare(vec2 place, float shape, out float seam) {
  seam = 0.0;
  if (colorFront.x < 0.5) return 0.0;
  if (colorFront.x < 1.5) return colorFront.y;
  vec2 p = (place - 0.5) * vec2(shape, 1.0);
  float time = colorFront.z, away;
  float ragged = sin(p.x * 9.0 + time * 2.6) * 0.4 + sin(p.y * 13.0 - time * 3.4) * 0.35 + sin((p.x + p.y) * 23.0 + time * 5.2) * 0.25;
  if (colorFront.x < 2.5) away = colorFront.y * (length(vec2(shape, 1.0)) * 0.5 + 0.26) - 0.13 - length(p) + ragged * 0.03;
  else {
    vec2 rope = vec2(cos(colorFront.w), sin(colorFront.w));
    float reach = (abs(rope.x) * shape + abs(rope.y)) * 0.5 + 0.18;
    away = dot(p, rope) + colorFront.y * reach + ragged * 0.07;
  }
  seam = exp(-away * away * 900.0);
  return smoothstep(-0.035, 0.035, away);
}`;
  var SHARED_GLSL = `#version 300 es
precision highp float;
out vec4 pixelColor;
    in vec2 textureCoordinate;
// Uniforms are values JavaScript uploads before drawing each frame.
uniform vec2 resolution; // Canvas size in physical pixels.
uniform float elapsedSeconds; // Accumulated animation clock;
    // Stops on pause.
uniform vec2 pointerPosition; // Pointer position, normalized to 0..1.
uniform float density; // Number of ribbons and rings across the screen.
uniform int colorRange; // 0: palette, 1: warm, 2: cool, 3: rainbow, 4: monochrome.
uniform float bend; // The Distortion setting. Music adds to it in main().
uniform float patternScale; // Multiplier for spatial coordinates.
uniform float pointerInfluence; // Zero completely disables pointer disturbance.
uniform vec3 firstColors[3]; // Custom palette: dark, middle and highlight (RGB 0..1).
uniform vec3 secondColors[3]; // A second palette, while the colours are changing.
uniform vec2 recolored; // For each palette: 0 preserves the original effect colours.
uniform float brightness; // 1.0 keeps the original exposure.
uniform float contrast; // 1.0 keeps the original tonal range.
uniform vec4 audio; // Bass, mid, treble and beat, each 0..1. All zero without music.
uniform vec4 weather; // Weather styles: amount, flash, strike seed, strike distance.
uniform int seeThrough; // 1: weather styles draw only what falls, without their scenery. So do the drifting pieces.
uniform float audioFlow; // Extra travel accumulated from the music, in seconds.

float bass, mid, treble, beat, distortion;
vec3 backgroundColor, primaryColor, accentColor; // The palette at this pixel.
float customColors, colorSeam; // How far it replaces the original colours, and the glow where two palettes meet.
${COLOR_FRONT}

const float FULL_CIRCLE = 6.28318530718;
const int NOISE_LAYERS = 6;

// A repeatable pseudo-random number for a grid coordinate. It is not
// cryptographic randomness: repeatability makes the surface continuous.
float randomValue(vec2 gridPosition) {
    return fract(sin(dot(gridPosition, vec2(127.1, 311.7))) * 43758.5453123);
}

// Interpolate four neighbouring grid values with a smooth cubic curve.
// This turns blocky random values into a continuous two-dimensional field.
float smoothNoise(vec2 samplePoint) {
    vec2 cell = floor(samplePoint);
    // Not fract(): some graphics cards round it to 0 just below a whole number, which drew a line.
    vec2 fractionInCell = samplePoint - cell;
    vec2 blend = fractionInCell * fractionInCell * (3.0 - 2.0 * fractionInCell);

    float lowerLeft = randomValue(cell);
    float lowerRight = randomValue(cell + vec2(1.0, 0.0));
    float upperLeft = randomValue(cell + vec2(0.0, 1.0));
    float upperRight = randomValue(cell + vec2(1.0, 1.0));

    float lowerEdge = mix(lowerLeft, lowerRight, blend.x);
    float upperEdge = mix(upperLeft, upperRight, blend.x);
    return mix(lowerEdge, upperEdge, blend.y);
}

// Add six progressively smaller, finer noise layers. Rotating and shifting
// each layer reduces visible grid alignment. This is often called fBm.
float layeredNoise(vec2 samplePoint) {
    float noiseTotal = 0.0;
    float amplitude = 0.52;
    mat2 layerRotation = mat2(0.80, 0.60, -0.60, 0.80);

    for (int layer = 0;
    layer < NOISE_LAYERS;
    layer++) {
        noiseTotal += amplitude * smoothNoise(samplePoint);
        samplePoint = layerRotation * samplePoint * 2.03 + vec2(8.3, 2.8);
        amplitude *= 0.50;
    }
    return noiseTotal;
}

// The original Liquid Silk palette uses cosine waves to vary each RGB
// channel independently. Keep these defaults for the original warm look.
vec3 originalPalette(float positionOnPalette) {
    vec3 midpoint = vec3(0.24, 0.12, 0.30);
    vec3 colorRange = vec3(0.42, 0.36, 0.44);
    vec3 channelFrequency = vec3(1.0, 0.72, 0.48);
    vec3 channelOffset = vec3(0.02, 0.13, 0.31);
    return midpoint + colorRange * cos(
        FULL_CIRCLE * (channelFrequency * positionOnPalette + channelOffset)
    );
}

// A custom palette recolours the existing light pattern rather than
// replacing the geometry. Original colours pass through unchanged unless
// a preset, colour picker or colour cycle raises customColors.
// Convert a hue position on the colour wheel to RGB, without a texture.
vec3 hueColor(float hue) {
    vec3 channels = abs(fract(vec3(hue) + vec3(0.0, 0.666667, 0.333333)) * 6.0 - 3.0);
    return clamp(channels - 1.0, 0.0, 1.0);
}

vec3 finishColor(vec3 surfaceColor) {
    if (customColors > 0.0) {
        float lightLevel = clamp(dot(surfaceColor, vec3(0.2126, 0.7152, 0.0722)) * 1.7, 0.0, 1.0);
        vec3 lowerRange = mix(backgroundColor, primaryColor, smoothstep(0.0, 0.65, lightLevel));
        surfaceColor = mix(surfaceColor, mix(lowerRange, accentColor, smoothstep(0.55, 1.0, lightLevel)), customColors);
    }
    if (colorRange > 0) {
        float lightLevel = clamp(dot(surfaceColor, vec3(0.2126, 0.7152, 0.0722)) * 1.8, 0.0, 1.0);
        float hue = lightLevel;
        if (colorRange == 1) hue = 0.94 + lightLevel * 0.24;
        if (colorRange == 2) hue = 0.45 + lightLevel * 0.32;
        vec3 rangeColor = hueColor(hue);
        if (colorRange == 4) rangeColor = vec3(1.0);
        surfaceColor = rangeColor * (0.08 + lightLevel * 0.92);
    }
    surfaceColor = (surfaceColor - 0.5) * contrast + 0.5;
    return clamp(surfaceColor * brightness * (1.0 + 0.16 * bass + 0.14 * beat) * (1.0 + 0.7 * colorSeam), 0.0, 1.0);
}`;
  var PRELUDE = `void main() {
  bass = audio.x; mid = audio.y; treble = audio.z; beat = audio.w;
  distortion = bend * (1.0 + 0.35 * mid);
  float second = colorShare(textureCoordinate, resolution.x / resolution.y, colorSeam);
  backgroundColor = mix(firstColors[0], secondColors[0], second);
  primaryColor = mix(firstColors[1], secondColors[1], second);
  accentColor = mix(firstColors[2], secondColors[2], second);
  customColors = mix(recolored.x, recolored.y, second);
  // Correct for screen shape so circular waves stay circular.
  vec2 aspectRatio = vec2(resolution.x / resolution.y, 1.0);
  vec2 samplePoint = (textureCoordinate - 0.5) * aspectRatio * patternScale;
  float animationTime = (elapsedSeconds + audioFlow) * 0.12;
  // Bass breathes the frame; mids sway it.
  samplePoint *= 1.0 - 0.06 * bass - 0.04 * beat;
  samplePoint += 0.035 * mid * vec2(sin(samplePoint.y * 4.0 + animationTime * 5.0), cos(samplePoint.x * 4.0 - animationTime * 4.0));
  // A pointer ripple bends the sampling coordinates instead of adding a flat overlay.
  vec2 pointer = (pointerPosition - 0.5) * aspectRatio;
  vec2 delta = samplePoint - pointer * patternScale;
  float distanceToPointer = length(delta);
  samplePoint += delta * exp(-distanceToPointer * distanceToPointer * 3.0) * sin(distanceToPointer * 12.0 - elapsedSeconds) * pointerInfluence * 0.16;`;
  var CELL_FIELD = `// Nearest cell, its identity, and the even distance to the closest shared wall.
vec4 cellField(vec2 grid, float drift, float clock) {
  vec2 home = floor(grid);
  vec2 bestSite = vec2(0.0), bestCell = home;
  float nearest = 64.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = home + vec2(float(x), float(y));
    float seed = randomValue(cell) * 6.2831853;
    vec2 site = cell + 0.5 + 0.7 * (vec2(randomValue(cell + 5.3), randomValue(cell + 19.0)) - 0.5)
      + drift * vec2(sin(clock + seed), cos(clock * 0.8 + seed * 1.7));
    float gap = dot(grid - site, grid - site);
    if (gap < nearest) { nearest = gap; bestSite = site; bestCell = cell; }
  }
  float wall = 8.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = bestCell + vec2(float(x), float(y));
    if (cell == bestCell) continue;
    float seed = randomValue(cell) * 6.2831853;
    vec2 site = cell + 0.5 + 0.7 * (vec2(randomValue(cell + 5.3), randomValue(cell + 19.0)) - 0.5)
      + drift * vec2(sin(clock + seed), cos(clock * 0.8 + seed * 1.7));
    vec2 across = site - bestSite;
    wall = min(wall, dot(0.5 * (site + bestSite) - grid, across / max(length(across), 0.0001)));
  }
  return vec4(bestCell, sqrt(nearest), wall);
}`;
  var WEATHER = `// Weather styles share the uniform \`weather\`: amount, flash, strike seed, strike distance.
float wander(float place, float seed) {
  return smoothNoise(vec2(place, seed)) * 0.6 + smoothNoise(vec2(place * 2.7 + 5.0, seed + 9.0)) * 0.28 + smoothNoise(vec2(place * 7.0, seed + 3.0)) * 0.12;
}
// Falling rain: thin streaks at four distances, leaning with the wind.
float rainfall(vec2 place, float amount, float clock, float lean) {
  float total = 0.0;
  for (int depth = 0; depth < 4; depth++) {
    float far = float(depth) / 3.0;
    float columns = mix(9.0, 34.0, far) * sqrt(density);
    vec2 sheet = place + 3.7 * float(depth);
    sheet.x += sheet.y * lean * (1.0 - 0.3 * far);
    float column = floor(sheet.x * columns);
    float seed = randomValue(vec2(column, 11.0 + float(depth)));
    float reach = mix(0.62, 0.3, far);
    float fall = sheet.y / reach + clock * mix(4.6, 3.6, far) * (0.85 + 0.3 * seed) + seed * 17.0;
    vec2 cell = vec2(column, floor(fall));
    float there = smoothstep(0.0, 0.08, amount * 0.72 - randomValue(cell + 2.3));
    float inside = fract(fall);
    float aside = (fract(sheet.x * columns) - 0.2 - 0.6 * randomValue(cell + 7.7)) / columns;
    float width = max(mix(0.0021, 0.0009, far), 0.75 * patternScale / resolution.y);
    float extent = mix(0.42, 0.3, far);
    float streak = smoothstep(width * 1.6, width * 0.3, abs(aside)) * smoothstep(0.0, 0.03, inside) * smoothstep(extent, 0.03, inside);
    total += streak * there * mix(0.85, 0.32, far);
  }
  return total;
}
// One jagged stroke from the clouds down to \`ground\`, with two branches.
float lightningBolt(vec2 view, float seed, float ground, float width) {
  float middle = (randomValue(vec2(seed, 1.0)) - 0.5) * resolution.x / resolution.y * 0.72;
  float path = middle + (wander(view.y * 2.4, seed) - 0.5) * 0.55 + (smoothNoise(vec2(view.y * 17.0, seed)) - 0.5) * 0.06 + (smoothNoise(vec2(view.y * 60.0, seed)) - 0.5) * 0.014;
  float glow = smoothstep(ground - 0.01, ground + 0.01, view.y) * width / (abs(view.x - path) + width * 0.35);
  for (int branch = 0; branch < 3; branch++) {
    float index = float(branch), own = randomValue(vec2(seed + index, 5.0));
    float start = 0.34 - 0.2 * index + 0.12 * own, below = start - view.y;
    float side = own > 0.5 ? 1.0 : -1.0;
    float root = middle + (wander(start * 2.4, seed) - 0.5) * 0.55;
    float twig = root + side * below * (0.55 + 0.5 * own) + (smoothNoise(vec2(view.y * 15.0, seed + 20.0 + index)) - 0.5) * 0.09 * smoothstep(0.0, 0.06, below);
    glow += 0.5 * step(0.0, below) * smoothstep(0.2 + 0.1 * own, 0.0, below) * width * 0.6 / (abs(view.x - twig) + width * 0.4);
  }
  return glow;
}
// Pine tops along a line: 1 inside a tree, 0 above it.
float pines(vec2 view, float spacing, float line, float height, float seed) {
  float inside = 0.0;
  for (int shift = 0; shift < 2; shift++) {
    float along = view.x / spacing + float(shift) * 0.5 + seed;
    float tree = floor(along), own = randomValue(vec2(tree, seed + float(shift)));
    float across = abs(fract(along) - 0.5 - (own - 0.5) * 0.3) * spacing;
    float tall = height * (0.55 + 0.65 * own);
    float down = (line + tall - view.y) / tall;
    float boughs = down * spacing * 0.55 * (0.62 + 0.38 * fract(down * 5.5 + own));
    inside = max(inside, smoothstep(0.0, 1.5 / resolution.y, boughs - across) * step(0.0, down));
  }
  return max(inside, smoothstep(1.5 / resolution.y, 0.0, view.y - line - height * 0.13));
}`;
  var PIECES = `// Drifting pieces: one to a cell, on sheets at several distances.
vec2 pieceIn(vec2 sheet, float sway, out vec2 cell) {
  // Columns are staggered, so the cells never line up into rows.
  sheet.y += randomValue(vec2(floor(sheet.x), 41.0)) * 7.0;
  cell = floor(sheet);
  vec2 spot = 0.36 + 0.28 * vec2(randomValue(cell + 3.1), randomValue(cell + 8.9));
  return fract(sheet) - spot - vec2(sway, 0.0);
}
vec2 turned(vec2 place, float angle) { float c = cos(angle), s = sin(angle); return vec2(c * place.x + s * place.y, c * place.y - s * place.x); }
// The colour of one piece: its own, or one from the chosen palette or range.
vec3 pieceColor(float own, vec3 original) {
  vec3 color = original;
  color = mix(color, own < 0.42 ? primaryColor : own < 0.78 ? accentColor : mix(primaryColor, accentColor, 0.5), customColors);
  if (colorRange == 1) color = hueColor(0.94 + own * 0.24);
  if (colorRange == 2) color = hueColor(0.45 + own * 0.32);
  if (colorRange == 3) color = hueColor(own);
  if (colorRange == 4) color = vec3(0.55 + 0.45 * own);
  return clamp(((color - 0.5) * contrast + 0.5) * brightness * (1.0 + 0.16 * bass + 0.14 * beat), 0.0, 1.0);
}
// Lay one piece over what has been drawn so far. Colours carry their cover.
void lay(inout vec4 drawn, vec3 color, float cover) { drawn = vec4(min(color, 1.0) * cover, cover) + drawn * (1.0 - cover); }
// Soft round lights far out of focus.
vec3 distantLights(vec2 view, vec3 first, vec3 second, float clock) {
  vec3 glow = vec3(0.0);
  for (int sheet = 0; sheet < 2; sheet++) {
    vec2 grid = view * (3.2 + 1.7 * float(sheet)) + float(sheet) * 5.3, cell = floor(grid);
    float own = randomValue(cell + 2.0);
    vec2 spot = 0.36 + 0.28 * vec2(randomValue(cell + 6.0), randomValue(cell + 12.0));
    float size = 0.14 + 0.19 * randomValue(cell + 21.0);
    glow += mix(first, second, own) * smoothstep(size, size * 0.8, length(fract(grid) - spot)) * step(0.45, own) * (0.5 + 0.5 * sin(clock * (0.8 + own) + own * 40.0));
  }
  return glow;
}
void finishPieces(vec4 drawn, vec3 scene) {
  if (seeThrough == 1) { pixelColor = drawn * 0.99; return; }
  pixelColor = vec4(finishColor(scene) * (1.0 - drawn.a) + drawn.rgb, 1.0);
}`;
  var canvasStyle = {
    helpers: "uniform sampler2D studio;",
    body: `  vec2 q = samplePoint / aspectRatio + .5;
  vec3 ink = texture(studio, vec2(q.x,1.-q.y)).rgb;
  pixelColor = vec4(finishColor(ink),1.);`
  };
  var STYLES = {
    "pipes": canvasStyle,
    "bouncing-curves": canvasStyle,
    "scrolling-text": canvasStyle,
    "wireframe": canvasStyle,
    "bouncing-logo": canvasStyle,
    "falling-blocks": canvasStyle,
    "game-of-life": canvasStyle,
    "looping-curves": canvasStyle,
    "strange-attractors": canvasStyle,
    ...RETRO,
    "spectrum-bars": {
      helpers: "uniform vec3 audioGain; uniform float bands[64], caps[64];",
      body: `  vec2 uv = textureCoordinate;
  float count = clamp(round(density * 64.0), 8., min(128.,max(8.,floor(resolution.x / 3.))));
  float x = uv.x * count;
  int k = min(63,int((floor(x)+.5)*64./count));
  float gain = mix(mix(audioGain.x,audioGain.y,min(1.,uv.x*2.)),audioGain.z,max(0.,uv.x*2.-1.));
  float height = min(.96, bands[k]*gain*.95);
  float peak = min(.98,caps[k]*gain*.95+.009);
  float gap = smoothstep(.43,.47,abs(fract(x)-.5));
  float strip = .62 + .38*smoothstep(.04,.16,fract(uv.y*48.));
  float bar = (1.-smoothstep(height,height+.002,uv.y))*strip;
  float cap = (1.-smoothstep(.003,.007,abs(uv.y-peak)))*step(.012,peak);
  vec3 shade = mix(vec3(.02,.98,.67),vec3(1.,.87,.05),smoothstep(.2,.7,uv.y));
  shade = mix(shade,vec3(1.,.11,.2),smoothstep(.71,.94,uv.y));
  vec3 col = vec3(.005,.011,.028) + (shade*bar+cap*vec3(1.,.97,.71))*(1.-gap);
  pixelColor = vec4(finishColor(col),1.);`
    },
    "oscilloscope": {
      helpers: "uniform vec3 audioGain; uniform float trace[256];",
      body: `  float x = textureCoordinate.x*255.;
  int k = min(int(x),254);
  float height = mix(trace[k],trace[k+1],fract(x)) * .43 * dot(audioGain,vec3(.333333));
  float y = textureCoordinate.y-.5;
  float d = abs(y-height) / max(.0015,fwidth(y-height));
  vec2 mesh = abs(fract(textureCoordinate*vec2(16.,10.)+.5)-.5);
  vec3 col = vec3(.002,.017,.026) + vec3(.01,.065,.073)*(1.-smoothstep(.0,.026,min(mesh.x,mesh.y)));
  col += vec3(.03,1.,.75)*(.9*exp(-d*.66)+.42*exp(-abs(y-height)*52.)) + .76*exp(-d*d);
  pixelColor = vec4(finishColor(col),1.);`
    },
    "liquid-silk": {
      body: `  samplePoint *= sqrt(density);
  // Liquid Silk: sample noise, warp the coordinates, then sample again.
  // Layered domain warping creates slow liquid folds rather than plain noise.
  vec2 firstWarp = vec2(
      layeredNoise(samplePoint * 1.25 + vec2(animationTime * 0.22, -animationTime * 0.16)),
      layeredNoise(samplePoint * 1.25 + vec2(4.7, -3.1) - vec2(animationTime * 0.13, animationTime * 0.19))
  );
  vec2 secondWarp = vec2(
      layeredNoise(samplePoint * 1.75 + 3.8 * firstWarp * distortion + vec2(-animationTime * 0.34, animationTime * 0.11)),
      layeredNoise(samplePoint * 1.65 + 3.5 * firstWarp * distortion + vec2(animationTime * 0.15, -animationTime * 0.28))
  );
  float liquid = layeredNoise(samplePoint*1.7+4.6*secondWarp*distortion);
  
  float folds = 0.5+0.5*sin(8.0*(samplePoint.x*0.48+samplePoint.y*0.22)+liquid*8.5*distortion+secondWarp.x*5.0*distortion-animationTime*1.15);
  folds = pow(folds,2.2);
  float ribbon = 0.5+0.5*sin(5.5*length(samplePoint+vec2(secondWarp.x-0.5,secondWarp.y-0.5)*0.65)-animationTime*1.2+liquid*5.0);
  
  vec3 surfaceColor = originalPalette(liquid*0.85+secondWarp.x*0.32+animationTime*0.025);
  surfaceColor = mix(vec3(0.018,0.006,0.045),surfaceColor,0.48+0.52*liquid);
  surfaceColor+=vec3(1.0,0.18,0.035)*folds*(0.48+0.55*bass);
  surfaceColor+=vec3(0.12,0.20,0.95)*pow(ribbon,4.0)*(0.26+0.6*treble);
  
  // Soft pointer disturbance and travelling highlights.
  float pointerDistance = length(samplePoint-pointer*0.22);
  surfaceColor+=vec3(0.85,0.20,0.62)*exp(-pointerDistance*pointerDistance*5.5)*(0.16+0.16*sin(elapsedSeconds*1.2))*pointerInfluence;
  surfaceColor+=0.10*originalPalette(elapsedSeconds*0.035+textureCoordinate.x+liquid)*pow(max(0.0,1.0-abs(liquid-0.56)*5.0),3.0);
  
  float vignette = 1.0-smoothstep(0.30,1.15,length(samplePoint));
  surfaceColor*=0.66+0.42*vignette;
  surfaceColor = pow(max(surfaceColor,0.0),vec3(0.88));
  pixelColor = vec4(finishColor(surfaceColor), 1.0);`
    },
    "aurora": {
      body: `  // Several offset curtains overlap. Narrow filaments add detail inside
  // the broader haze, so zooming out reveals a field of moving light.
  vec3 aurora = vec3(0.015, 0.025, 0.08);
  for (int curtainIndex = 0; curtainIndex < 3; curtainIndex++) {
      float offset = float(curtainIndex) * 1.73;
      float warp = layeredNoise(samplePoint * 1.6 + vec2(animationTime * 0.25, offset));
      float curtain = samplePoint.y + 0.22 * sin(samplePoint.x * 2.8 + animationTime + offset);
      curtain += warp * distortion * 0.42 + offset;
      float phase = curtain * 11.0 * density + animationTime;
      float light = pow(0.5 + 0.5 * sin(phase), 10.0);
      float filaments = pow(0.5 + 0.5 * sin(samplePoint.x * 26.0 * density + warp * 8.0), 3.0);
      float haze = pow(0.5 + 0.5 * sin(curtain * 5.0 - animationTime * 0.4), 2.0);
      vec3 curtainColor = mix(vec3(0.03, 0.65, 0.48), vec3(0.35, 0.12, 0.7), float(curtainIndex) * 0.5);
      aurora += curtainColor * light * (0.25 + (0.5 + treble) * filaments) * (1.0 + 1.3 * bass);
      aurora += vec3(0.12, 0.06, 0.25) * haze * 0.18;
  }
  pixelColor = vec4(finishColor(aurora), 1.0);`
    },
    "ripple-glass": {
      body: `  float ripple = length(samplePoint)*13.0*density+layeredNoise(samplePoint*2.0+vec2(animationTime*0.3))*distortion*4.0-animationTime*2.0;
  // A second off-centre wave intersects the main rings, adding the
  // interference patterns seen where ripples meet on water.
  float crossingWave = length(samplePoint - vec2(0.45, -0.3)) * 9.0 * density + animationTime * 1.3;
  ripple += sin(crossingWave) * 0.6 * distortion;
  // A bass hit pushes the rings out from the centre.
  ripple -= (bass * 2.4 + beat * 1.6) * exp(-length(samplePoint) * 1.4);
  float rings = 0.5+0.5*sin(ripple);
  vec3 glass = mix(vec3(0.015,0.04,0.10),vec3(0.1,0.4,0.58),rings);
  glass+=vec3(0.65,0.32,0.8)*pow(rings,12.0)*(0.55+0.7*treble);
  glass+=vec3(0.28,0.75,0.8)*pow(0.5+0.5*cos(ripple+0.4),30.0)*0.5;
  pixelColor = vec4(finishColor(glass), 1.0);`
    },
    "ember": {
      body: `  float coals = layeredNoise(samplePoint * 1.5 * density + vec2(animationTime * 0.22, -animationTime * 0.16));
  float pulse = 0.5 + 0.5 * sin(length(samplePoint) * 7.0 * density - animationTime * 3.2);
  float core = exp(-length(samplePoint) * (1.2 + distortion * 0.35));
  vec3 ember = mix(vec3(0.04, 0.0, 0.015), vec3(0.72, 0.16, 0.03), coals);
  ember += vec3(1.0, 0.42, 0.08) * pow(pulse, 5.0) * core * (1.0 + 1.6 * bass);
  ember += vec3(1.0, 0.78, 0.35) * pow(coals, 7.0) * (0.45 + 2.0 * treble);
  pixelColor = vec4(finishColor(ember), 1.0);`
    },
    "starfield": {
      body: `  // Starfield: most grid cells stay dark and a few become stars. Three depths
  // drift at different rates, and no star is ever smaller than a pixel can show.
  vec3 stars = vec3(0.0);
  for (int depth = 0; depth < 3; depth++) {
    float far = float(depth);
    float scale = 7.0 * density * (1.0 - 0.27 * far);
    vec2 starGrid = (samplePoint + vec2(animationTime * 0.012 * (1.0 + far * 1.4), far * 3.7)) * scale;
    vec2 cell = floor(starGrid);
    float seed = randomValue(cell + far * 13.0);
    vec2 starOffset = vec2(randomValue(cell + 3.1), randomValue(cell + 8.7)) - 0.5;
    float twinkle = 0.62 + 0.38 * sin(animationTime * 8.0 + seed * 400.0);
    float magnitude = pow(randomValue(cell + 5.5), 3.0);
    float pixel = scale * patternScale / resolution.y;
    float radius = max(0.045 + 0.05 * magnitude, pixel * (1.1 + 0.9 * magnitude));
    float away = length(fract(starGrid) - 0.5 - starOffset * 0.55);
    float star = smoothstep(radius, radius * 0.2, away) + 0.22 * magnitude * exp(-away * away * 40.0 / (0.3 + magnitude));
    vec3 tint = mix(vec3(0.68, 0.8, 1.0), vec3(1.0, 0.84, 0.66), randomValue(cell + 2.2));
    stars += mix(vec3(1.0), tint, 0.7) * star * step(0.84, seed) * twinkle * (0.45 + 0.75 * magnitude + 0.2 * far);
  }
  float dust = layeredNoise(samplePoint * 0.55 + vec2(animationTime * 0.04, distortion));
  vec3 sky = mix(vec3(0.012, 0.012, 0.04), vec3(0.10, 0.05, 0.20), dust);
  sky += stars * (1.0 + 2.2 * treble + beat);
  sky += vec3(0.40, 0.22, 0.62) * pow(dust, 3.0) * (0.4 + 1.6 * bass);
  pixelColor = vec4(finishColor(sky), 1.0);`
    },
    "oil-slick": {
      body: `  float film = layeredNoise(samplePoint * 1.4 * density + vec2(animationTime * 0.2, -animationTime * 0.15 + mid * 0.22));
  float warp = layeredNoise(samplePoint * 2.2 + film * distortion);
  vec3 oil = hueColor(film * 0.8 + warp * 0.45 + animationTime * 0.15) * (0.25 + 0.75 * film);
  pixelColor = vec4(finishColor(oil * (0.35 + 0.65 * smoothstep(0.2 - 0.2 * bass, 0.8 - 0.25 * bass, warp))), 1.0);`
    },
    "ink-drop": {
      body: `  vec2 drop = samplePoint - vec2(sin(animationTime * 0.3), cos(animationTime * 0.22)) * 0.15 * distortion;
  float bloom = layeredNoise(drop * 2.0 * density + animationTime * 0.1);
  float edge = smoothstep(0.35, 0.75, length(drop) * (1.25 - bloom * 0.45) * (1.0 - 0.32 * bass));
  float tendril = layeredNoise(drop * 5.0 + bloom * distortion * 3.0 + treble * 0.8);
  vec3 ink = mix(vec3(0.02, 0.03, 0.08), vec3(0.86, 0.9, 0.94), edge);
  ink = mix(ink, vec3(0.02, 0.03, 0.08), smoothstep(0.55, 0.9, tendril) * (1.0 - edge));
  pixelColor = vec4(finishColor(ink), 1.0);`
    },
    "caustics": {
      body: `  vec2 pool = samplePoint * 3.0 * density;
  float waveA = sin(pool.x * 2.1 + animationTime) + sin(pool.y * 1.7 - animationTime * 0.8);
  float waveB = sin((pool.x + pool.y) * 1.5 + layeredNoise(pool) * distortion * 2.0 + bass * 1.4);
  float net = pow(1.0 - abs(sin(waveA * 3.0 + waveB)), 10.0);
  vec3 water = vec3(0.02, 0.07, 0.14) + vec3(0.45, 0.85, 1.0) * net * (1.0 + 1.4 * treble);
  pixelColor = vec4(finishColor(water), 1.0);`
    },
    "lava-lamp": {
      body: `  float blobs = 0.0;
  for (int blob = 0; blob < 5; blob++) {
    float index = float(blob);
    vec2 centre = vec2(sin(animationTime * 0.35 + index * 1.7), cos(animationTime * 0.28 + index) * 0.75);
    centre += distortion * 0.18 * vec2(layeredNoise(samplePoint + index), layeredNoise(samplePoint + index + 4.0));
    blobs += exp(-length(samplePoint * density - centre) * (3.4 - 1.1 * bass));
  }
  float lamp = smoothstep(0.45, 0.9, blobs);
  vec3 lava = mix(vec3(0.12, 0.0, 0.04), vec3(1.0, 0.32, 0.04), lamp);
  lava += vec3(1.0, 0.8, 0.3) * pow(lamp, 4.0) * (0.45 + 0.6 * beat);
  pixelColor = vec4(finishColor(lava), 1.0);`
    },
    "frost": {
      helpers: `// One feather of ice: a spine with side needles that shorten toward the tip,
// and finer needles along each of those.
float feather(vec2 point, float reach) {
  float along = clamp(point.x / reach, 0.0, 1.0);
  float side = abs(point.y);
  float spine = smoothstep(0.012, 0.0, side - 0.006 * (1.0 - along));
  float room = reach * 0.36 * (1.0 - along) * smoothstep(0.0, 0.12, along);
  // Side needles lean forward at sixty degrees.
  float lean = point.x - side * 0.577;
  float comb = abs(fract(lean * 15.0) - 0.5) / 15.0;
  float needles = smoothstep(0.011, 0.002, comb) * smoothstep(room, room * 0.55, side);
  float fine = abs(fract((point.x + side * 1.7) * 38.0) - 0.5) / 38.0;
  float barbs = smoothstep(0.006, 0.001, fine) * smoothstep(0.024, 0.008, comb) * smoothstep(room, room * 0.4, side) * 0.55;
  return (max(spine, needles * 0.8) + barbs) * step(0.0, point.x) * step(point.x, reach);
}
// Feathers scattered over the glass, each with its own place, angle and length.
float feathers(vec2 point, float salt, float grown) {
  vec2 home = floor(point);
  float ice = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = home + vec2(float(x), float(y));
    vec2 root = cell + vec2(randomValue(cell + salt), randomValue(cell + salt + 7.7));
    float turn = randomValue(cell + salt + 3.1) * 6.2831853;
    vec2 away = point - root;
    away = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * away;
    away.y += away.x * away.x * (randomValue(cell + salt + 5.9) - 0.5) * 0.7;
    ice = max(ice, feather(away, (0.55 + 0.45 * randomValue(cell + salt + 1.3)) * grown));
  }
  return ice;
}`,
      body: `  // Frost: feathers of ice creep in from the edge of the glass, thaw a little, and regrow.
  vec2 pane = samplePoint * density * 1.9;
  vec2 bent = pane + (vec2(layeredNoise(pane * 0.8), layeredNoise(pane * 0.8 + 7.4)) - 0.5) * 0.28 * distortion;
  vec2 edge = abs(textureCoordinate - 0.5) * 2.0;
  float inward = max(edge.x, edge.y) + (layeredNoise(pane * 0.9 + 11.0) - 0.5) * 0.8;
  float breath = 0.5 - 0.5 * cos(animationTime * 1.6 + 1.2);
  float front = mix(0.55, -0.4, breath) - 0.35 * bass;
  float covered = smoothstep(front, front + 0.5, inward);
  float grown = 0.25 + 0.75 * covered;
  float ice = max(feathers(bent * 0.8, 2.0, grown), 0.85 * feathers(bent * 1.15 + 13.0, 83.0, grown));
  ice = max(ice, 0.6 * feathers(bent * 1.9 + 5.0, 31.0, grown)) + 0.35 * feathers(bent * 3.2 + 9.0, 57.0, grown);
  float grain = layeredNoise(pane * 7.0);
  // A slow light crosses the glass and picks out the needles it meets.
  float sheen = pow(0.5 + 0.5 * sin(dot(samplePoint, vec2(1.8, 2.6)) + layeredNoise(pane) * 3.0 - animationTime * 5.0), 3.0);
  float rim = exp(-abs(inward - front - 0.15) * 9.0);
  vec3 frost = mix(vec3(0.01, 0.035, 0.08), vec3(0.045, 0.13, 0.23), layeredNoise(samplePoint * 1.2 + animationTime * 0.15));
  frost += vec3(0.3, 0.48, 0.62) * covered * (0.1 + 0.32 * grain);
  frost += vec3(0.7, 0.88, 1.0) * ice * covered * (0.42 + 0.5 * sheen + 0.7 * treble);
  frost += vec3(0.25, 0.55, 0.8) * rim * (0.12 + 0.35 * beat);
  pixelColor = vec4(finishColor(frost), 1.0);`
    },
    "voronoi": {
      helpers: CELL_FIELD,
      body: `  // Voronoi: breathing cells with bright shared walls. Colour follows the cell.
  vec4 cell = cellField(samplePoint * 3.4 * density, 0.16 * distortion, animationTime * 2.0);
  float seed = randomValue(cell.xy + 3.7);
  float glow = 0.5 + 0.5 * sin(animationTime * 3.0 + seed * 12.0);
  vec3 cellColor = 0.5 + 0.5 * cos(vec3(0.0, 2.0, 4.0) + seed * 5.0 + mid * 1.2);
  vec3 cells = cellColor * (0.16 + 0.55 * smoothstep(0.75, 0.0, cell.z) + 0.2 * glow + 0.7 * bass * step(0.55, seed));
  cells += cellColor * exp(-cell.w * 9.0) * 0.5;
  cells += vec3(0.85, 0.95, 1.0) * smoothstep(0.035, 0.008, cell.w) * (0.8 + treble);
  pixelColor = vec4(finishColor(cells), 1.0);`
    },
    "circuit": {
      helpers: `// A wire is shared by the two pads it joins, so every trace connects.
float wireOn(vec2 pad, float axis) { return step(0.42, randomValue(pad * 1.37 + axis * 41.7)); }
// x: trace, y: solder pad, z: how many wires meet here
vec3 traceLayer(vec2 board, float width) {
  vec2 pad = floor(board);
  vec2 local = board - pad - 0.5;
  float right = wireOn(pad, 1.0), left = wireOn(pad - vec2(1.0, 0.0), 1.0);
  float up = wireOn(pad, 2.0), down = wireOn(pad - vec2(0.0, 1.0), 2.0);
  float gap = 1.0;
  if (right > 0.5) gap = min(gap, length(vec2(local.x - clamp(local.x, 0.0, 0.5), local.y)));
  if (left > 0.5) gap = min(gap, length(vec2(local.x - clamp(local.x, -0.5, 0.0), local.y)));
  if (up > 0.5) gap = min(gap, length(vec2(local.x, local.y - clamp(local.y, 0.0, 0.5))));
  if (down > 0.5) gap = min(gap, length(vec2(local.x, local.y - clamp(local.y, -0.5, 0.0))));
  float wires = right + left + up + down;
  float ring = abs(length(local) - 0.15);
  float solder = (wires == 1.0 || wires == 3.0) ? smoothstep(width * 1.5, width * 0.4, ring) : 0.0;
  if (wires == 1.0 && length(local) < 0.13) gap = 1.0;
  return vec3(smoothstep(width * 1.6, width * 0.5, gap), solder, wires);
}`,
      body: `  // Circuit: connected traces, solder pads and chips, with signals running through.
  vec2 board = samplePoint * 5.0 * density;
  vec2 block = floor(board / 4.0);
  vec2 inBlock = (board / 4.0 - block - 0.5) * 4.0;
  float hasChip = step(0.68, randomValue(block + 2.9));
  vec2 chipSize = vec2(0.92, 0.92 - 0.5 * step(0.5, randomValue(block + 6.1)));
  vec2 outside = abs(inBlock) - chipSize;
  float chipEdge = length(max(outside, 0.0)) + min(max(outside.x, outside.y), 0.0) - 0.06;
  float chip = hasChip * smoothstep(0.02, -0.02, chipEdge);
  float outline = hasChip * smoothstep(0.035, 0.005, abs(chipEdge));
  vec3 near = traceLayer(board, 0.035);
  vec3 far = traceLayer(board * 2.0 + 17.0, 0.05);
  // Signals follow x + y, so they stay continuous through corners and junctions.
  float route = board.x + board.y + (randomValue(floor(vec2(board.x - board.y, 0.0) * 0.34)) * 3.0);
  float signal = pow(fract(route * 0.11 - animationTime * (1.5 + distortion)), 14.0);
  float counter = pow(fract(-(board.x - board.y) * 0.09 - animationTime * 1.1), 18.0);
  float lit = (signal + 0.7 * counter) * (1.0 + 1.5 * treble) + 0.35 * beat;
  vec3 green = vec3(0.1, 0.72, 0.42);
  vec3 circuit = vec3(0.004, 0.022, 0.02) + vec3(0.0, 0.03, 0.022) * layeredNoise(board * 0.5);
  circuit += green * far.x * 0.1;
  circuit += green * near.x * (0.32 + 0.5 * bass) + vec3(0.75, 1.0, 0.8) * near.x * lit;
  circuit += vec3(0.95, 0.72, 0.3) * near.y * (0.55 + lit);
  circuit = mix(circuit, vec3(0.012, 0.03, 0.034), chip);
  circuit += vec3(0.2, 0.85, 0.75) * outline * (0.5 + 0.5 * sin(animationTime * 7.0 + randomValue(block) * 20.0) * 0.5 + 0.8 * bass);
  circuit += vec3(0.95, 0.72, 0.3) * chip * smoothstep(0.07, 0.04, length(inBlock - vec2(-chipSize.x, chipSize.y) + vec2(-0.2, 0.2))) * 0.8;
  pixelColor = vec4(finishColor(circuit), 1.0);`
    },
    "kaleidoscope": {
      body: `  // Kaleidoscope: tumbling pieces of coloured glass between two mirrors.
  float reach = length(samplePoint);
  float turn = atan(samplePoint.y, samplePoint.x) + animationTime * 0.09;
  float angle = abs(mod(turn, 1.04719755) - 0.523598775);
  vec2 glass = vec2(cos(angle), sin(angle)) * reach * density * (1.25 - 0.12 * bass);
  glass += vec2(sin(animationTime * 0.21), cos(animationTime * 0.17)) * 0.45;
  float edge = 1.0, shard = 0.0, scale = 1.0;
  for (int fold = 0; fold < 5; fold++) {
    float index = float(fold);
    float lean = 0.7 + 0.35 * distortion * sin(animationTime * 0.13 + index * 1.7) + index * 0.4;
    glass = mat2(cos(lean), -sin(lean), sin(lean), cos(lean)) * glass;
    shard += step(0.0, glass.x) * (0.31 + 0.17 * index) + step(0.0, glass.y) * (0.13 + 0.23 * index);
    edge = min(edge, min(abs(glass.x), abs(glass.y)) / scale);
    glass = (abs(glass) - vec2(0.42, 0.3)) * 1.25;
    scale *= 1.25;
  }
  vec3 dye = 0.5 + 0.5 * cos(FULL_CIRCLE * (vec3(0.0, 0.33, 0.67) + shard * 0.62 + reach * 0.12 + animationTime * 0.025));
  dye *= dye;
  float facet = 0.5 + 0.5 * sin(glass.x * 3.0 + glass.y * 2.0 + animationTime * 0.8);
  float sparkle = pow(facet, 9.0) * (0.35 + 1.4 * treble);
  vec3 mandala = dye * (0.35 + 0.6 * facet) * (0.85 + 0.5 * mid) + sparkle * (0.35 + dye);
  mandala *= smoothstep(0.0, 0.022, edge) * 0.92 + 0.08;
  mandala += (0.5 + 0.5 * dye) * smoothstep(0.03, 0.018, abs(edge - 0.028) + 0.012) * 0.25;
  mandala *= smoothstep(2.3 * patternScale, 0.2, reach) * (1.0 + 0.4 * beat);
  pixelColor = vec4(finishColor(mandala), 1.0);`
    },
    "rain-glass": {
      body: `  // Rain glass: beads and running drops bend the blurred lights behind a window.
  vec2 lens = vec2(0.0);
  float wet = 0.0, shine = 0.0;
  for (int depth = 0; depth < 3; depth++) {
    float far = float(depth);
    vec2 scale = vec2(5.0 + far * 3.0, 1.6 + far * 0.9) * density;
    vec2 sheet = samplePoint * scale + far * 7.1;
    float column = floor(sheet.x);
    float pace = randomValue(vec2(column, 3.0 + far));
    sheet.y += animationTime * (1.6 + 2.2 * pace) * (1.0 + 0.5 * bass) + pace * 9.0;
    vec2 cell = vec2(column, floor(sheet.y));
    vec2 local = fract(sheet) - 0.5;
    float seed = randomValue(cell + 4.0);
    // Drops wander sideways as they run, and leave a trail of small beads above.
    float path = (seed - 0.5) * 0.5 + 0.09 * distortion * sin(sheet.y * 6.0 + seed * 9.0);
    vec2 away = vec2(local.x - path, (local.y + 0.28) * scale.x / scale.y);
    float drop = smoothstep(0.15, 0.03, length(away * vec2(1.0, 0.8))) * step(0.35, seed);
    vec2 bead = vec2(local.x - path, (fract(sheet.y * 7.0) - 0.5) * scale.x / scale.y / 7.0);
    float trail = smoothstep(0.075, 0.015, length(bead)) * smoothstep(-0.26, -0.18, local.y) * smoothstep(0.5, -0.1, local.y) * step(0.35, seed);
    lens += away * drop * 1.1 + bead * trail * 1.6;
    wet += drop + trail * 0.6;
    shine += smoothstep(0.05, 0.0, length(away - vec2(-0.045, 0.06))) * drop + trail * 0.12;
  }
  vec2 street = samplePoint + lens * 0.9;
  vec3 glass = mix(vec3(0.02, 0.035, 0.07), vec3(0.07, 0.12, 0.2), layeredNoise(street * 1.4 + 3.0));
  for (int lamp = 0; lamp < 7; lamp++) {
    float index = float(lamp);
    vec2 place = vec2(randomValue(vec2(index, 1.0)) - 0.5, randomValue(vec2(index, 2.0)) - 0.5) * vec2(2.0, 1.0) * patternScale;
    place.x += 0.12 * sin(animationTime * (0.7 + 0.3 * index) + index * 2.0);
    vec3 hue = 0.55 + 0.45 * cos(vec3(0.0, 1.6, 3.4) + index * 1.9);
    float soft = length(street - place);
    glass += hue * smoothstep(0.26, 0.12, soft) * 0.2 * (1.0 + 0.9 * bass) + hue * exp(-soft * soft * 14.0) * 0.16;
  }
  glass *= 0.86 + 0.5 * min(wet, 1.0);
  glass += vec3(0.75, 0.88, 1.0) * shine * (0.55 + 1.2 * treble);
  pixelColor = vec4(finishColor(glass), 1.0);`
    },
    "galaxy": {
      body: `  float radius = length(samplePoint);
  float arm = sin(atan(samplePoint.y, samplePoint.x) * 2.0 - log(radius + 0.05) * (4.0 + distortion * 2.0) + animationTime);
  float disk = exp(-radius * 1.5 * density);
  vec3 spiral = vec3(0.03, 0.01, 0.06) + vec3(0.4, 0.22, 0.8) * disk * 0.55;
  spiral += vec3(0.92, 0.94, 1.0) * smoothstep(0.5 - 0.5 * mid, 1.0, arm) * disk * (1.0 + 0.8 * treble);
  spiral += vec3(1.0, 0.72, 0.4) * exp(-radius * radius * (16.0 - 10.0 * bass)) * (1.0 + 0.6 * beat);
  pixelColor = vec4(finishColor(spiral), 1.0);`
    },
    "stained-glass": {
      helpers: CELL_FIELD,
      body: `  // Stained glass: even leading, rippled panes, and sunlight crossing the window.
  vec4 cell = cellField(samplePoint * 3.0 * density, 0.1 + 0.08 * distortion, animationTime * 0.9);
  float seed = randomValue(cell.xy + 8.1);
  vec3 pane = 0.5 + 0.5 * cos(vec3(0.2, 2.0, 4.0) + seed * 7.0);
  pane = mix(pane, pane * pane * 1.25, 0.6);
  float glassGrain = layeredNoise(samplePoint * 9.0 + cell.xy * 3.0);
  float beam = 0.5 + 0.5 * sin(dot(samplePoint, vec2(2.1, 1.3)) - animationTime * 4.0 + layeredNoise(samplePoint * 1.2) * 2.0 * distortion);
  float light = 0.5 + 0.35 * glassGrain + 1.05 * beam * beam + bass * 0.7 * step(0.5, seed);
  vec3 window = pane * light + vec3(1.0, 0.9, 0.7) * pow(beam, 6.0) * (0.12 + 0.3 * treble);
  // A soft bevel lets the lead read as a raised strip.
  float lead = smoothstep(0.075, 0.045, cell.w);
  vec3 metal = vec3(0.02) + vec3(0.1, 0.1, 0.12) * smoothstep(0.03, 0.0, abs(cell.w - 0.022));
  window *= 0.7 + 0.3 * smoothstep(0.045, 0.2, cell.w);
  pixelColor = vec4(finishColor(mix(window, metal, lead)), 1.0);`
    },
    "magnetic-fields": {
      body: `  vec2 north = vec2(-0.42, 0.0);
  vec2 south = vec2(0.42, sin(animationTime * 0.6) * 0.25 * distortion + bass * 0.3);
  vec2 fromNorth = samplePoint - north;
  vec2 fromSouth = samplePoint - south;
  float alignment = dot(normalize(fromNorth + vec2(0.0001)), normalize(fromSouth + vec2(0.0001)));
  float lines = pow(0.5 + 0.5 * sin(alignment * 16.0 * density + length(fromNorth) - length(fromSouth)), 14.0);
  vec3 field = vec3(0.015, 0.02, 0.06) + vec3(0.25, 0.7, 1.0) * lines * (1.0 + 1.4 * treble);
  field += vec3(1.0, 0.35, 0.25) * exp(-dot(fromNorth, fromNorth) * 10.0);
  field += vec3(0.3, 0.45, 1.0) * exp(-dot(fromSouth, fromSouth) * 10.0);
  pixelColor = vec4(finishColor(field), 1.0);`
    },
    "embers-rising": {
      body: `  // Embers rising: round sparks lifting off a bed of coals, swaying as they cool.
  vec3 fire = vec3(0.028, 0.004, 0.006);
  float height = textureCoordinate.y;
  float bed = layeredNoise(vec2(samplePoint.x * 2.4, samplePoint.y * 2.0 - animationTime * 1.6));
  fire += vec3(0.62, 0.12, 0.02) * bed * pow(1.0 - height, 3.0) * (1.0 + 1.2 * bass);
  fire += vec3(1.0, 0.45, 0.1) * pow(bed, 3.0) * pow(1.0 - height, 7.0) * 1.6;
  for (int depth = 0; depth < 4; depth++) {
    float far = float(depth);
    float scale = (3.2 + far * 1.7) * density;
    vec2 air = samplePoint * scale;
    air.y -= animationTime * (4.6 - 0.6 * far);
    air.x += sin(air.y * 0.9 + far * 2.1 + animationTime * 1.4) * 0.32 * (0.4 + distortion) + far * 5.3;
    vec2 cell = floor(air);
    float seed = randomValue(cell + far * 17.0);
    vec2 place = 0.25 + 0.5 * vec2(randomValue(cell + 2.7), randomValue(cell + 6.3));
    vec2 away = fract(air) - place;
    float size = 0.022 + 0.035 * randomValue(cell + 9.4);
    float glow = exp(-dot(away, away) / (size * size * 5.0)) * 0.4 + smoothstep(size, size * 0.3, length(away * vec2(1.0, 0.72)));
    float flicker = 0.65 + 0.35 * sin(animationTime * (18.0 + 14.0 * seed) + seed * 60.0);
    float life = smoothstep(1.15, 0.1, height + 0.3 * randomValue(cell + 1.9));
    vec3 heat = mix(vec3(1.0, 0.2, 0.03), vec3(1.0, 0.76, 0.34), life * flicker);
    fire += heat * glow * flicker * life * step(0.56 - 0.25 * bass, seed) * (1.25 - 0.18 * far) * (1.0 + treble);
  }
  pixelColor = vec4(finishColor(fire), 1.0);`
    },
    "truchet": {
      body: `  // Truchet: a tile thins its arcs away, turns, and draws them back in, so
  // the paths keep reconnecting without a hard cut.
  vec2 tiles = samplePoint * 4.2 * density + 8.0;
  vec2 tileId = floor(tiles);
  vec2 local = tiles - tileId - 0.5;
  float seed = randomValue(tileId);
  float turns = animationTime * (0.3 + 0.25 * randomValue(tileId + 4.4)) + seed * 8.0;
  float turning = smoothstep(0.0, 0.3, fract(turns));
  float facing = floor(turns) + step(0.5, turning) + step(0.5, randomValue(tileId + 9.2));
  if (mod(facing, 2.0) > 0.5) local.x = -local.x;
  float drawn = abs(1.0 - 2.0 * turning);
  float arc = min(abs(length(local + 0.5) - 0.5), abs(length(local - 0.5) - 0.5));
  float width = (0.075 + 0.05 * bass) * drawn;
  float path = smoothstep(width + 0.012, width - 0.018, arc) * smoothstep(0.0, 0.2, drawn);
  float core = smoothstep(width * 0.5, 0.0, arc) * drawn;
  float flow = 0.5 + 0.5 * sin(layeredNoise(samplePoint * 1.3 + animationTime * 0.12) * (9.0 + 5.0 * distortion) - animationTime * 9.0);
  vec3 ribbon = mix(vec3(0.12, 0.45, 0.85), vec3(0.45, 0.98, 0.86), flow);
  vec3 maze = vec3(0.018, 0.024, 0.05) + ribbon * exp(-arc * 9.0) * 0.16 * drawn;
  maze = mix(maze, ribbon * (0.42 + 0.5 * flow + 0.5 * (1.0 - drawn)), path);
  maze += vec3(0.9, 1.0, 0.98) * core * (0.12 + 0.55 * pow(flow, 4.0) + 1.1 * treble);
  pixelColor = vec4(finishColor(maze), 1.0);`
    },
    "neon-city": {
      body: `  // Neon City: a night skyline in layers above a wet, glowing street grid.
  float aspect = resolution.x / resolution.y;
  vec2 view = vec2((textureCoordinate.x - 0.5) * aspect, textureCoordinate.y - 0.36) * patternScale / 1.2;
  view.x += (pointerPosition.x - 0.5) * pointerInfluence * 0.05;
  bool street = view.y < 0.0;
  // The street mirrors the skyline; its ripples follow Distortion.
  vec2 seen = vec2(view.x, abs(view.y));
  if (street) seen += vec2((smoothNoise(vec2(view.x * 9.0, view.y * 60.0 + animationTime * 2.0)) - 0.5) * 0.09 * (0.3 + distortion), 0.0);
  vec3 city = mix(vec3(0.42, 0.05, 0.38), vec3(0.015, 0.01, 0.06), smoothstep(0.0, 0.55, seen.y));
  city += vec3(1.0, 0.25, 0.4) * exp(-seen.y * 7.0) * (0.25 + 0.5 * bass);
  for (int row = 0; row < 3; row++) {
    float near = float(row);
    float width = (0.055 + 0.03 * near) / (0.55 + 0.45 * density / 1.8);
    float along = seen.x / width + animationTime * (0.12 + 0.13 * near) + near * 37.0;
    float block = floor(along), across = fract(along);
    float seed = randomValue(vec2(block, near + 3.0));
    float height = (0.5 - 0.115 * near) * (0.35 + 0.65 * seed);
    float setback = step(0.55, randomValue(vec2(block, near + 8.0))) * 0.18 * step(height * 0.72, seen.y);
    if (seen.y > height || across < 0.03 + setback || across > 0.97 - setback) continue;
    vec3 hue = 0.55 + 0.45 * cos(vec3(0.0, 2.2, 4.0) + seed * 7.0 + near);
    vec3 tower = mix(vec3(0.1, 0.03, 0.17), vec3(0.012, 0.01, 0.035), near * 0.5);
    vec2 floors = vec2(across * (5.0 + floor(seed * 3.0)), seen.y / (0.013 + 0.004 * near));
    vec2 pane = fract(floors);
    float lit = randomValue(floor(floors) + vec2(block * 7.0, near * 31.0));
    float awake = step(0.6 - 0.2 * mid, fract(lit + floor(animationTime * 0.25 + lit * 9.0) * 0.37));
    float window = step(0.22, pane.x) * step(pane.x, 0.8) * step(0.25, pane.y) * step(pane.y, 0.75);
    tower += mix(vec3(1.0, 0.72, 0.36), hue, step(0.6, seed)) * window * awake * (0.4 + 0.25 * near) * (1.0 + 0.8 * beat);
    // Neon trim along the roof, and a sign down some of the towers.
    tower += hue * smoothstep(0.007, 0.0, height - seen.y) * (0.7 + 1.2 * treble);
    float sign = step(0.74, randomValue(vec2(block, near + 5.0))) * step(abs(across - 0.5), 0.09) * step(height * 0.3, seen.y) * step(seen.y, height * 0.85);
    tower = mix(tower, hue * (0.75 + 0.7 * bass + 0.15 * sin(animationTime * 3.0 + seed * 40.0)), sign * step(0.12, fract(seen.y * 40.0)));
    city = tower;
  }
  if (street) {
    float depth = 0.12 / (0.02 - view.y);
    vec2 lanes = vec2(view.x * depth * 5.0, depth * 2.2 + animationTime * 0.9);
    vec2 line = abs(fract(lanes) - 0.5);
    float grid = smoothstep(0.46, 0.5, line.x) + smoothstep(0.45, 0.5, line.y);
    float fade = smoothstep(0.0, 0.1, -view.y);
    city *= 0.42 * (1.0 - 0.6 * fade);
    city += vec3(1.0, 0.1, 0.6) * grid * fade * (0.45 + 1.1 * bass);
  }
  city += vec3(1.0, 0.35, 0.75) * exp(-abs(view.y) * 90.0) * (0.5 + 0.8 * beat);
  pixelColor = vec4(finishColor(city), 1.0);`
    },
    "rainstorm": {
      helpers: WEATHER,
      body: `  // Rainstorm: heavy cloud, leaning rain and rings where the drops land.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  float amount = weather.x, flash = weather.y;
  float drops = rainfall(samplePoint, amount, animationTime * 1.9, 0.1 + 0.14 * distortion);
  float bolt = flash > 0.01 ? min(lightningBolt(view, weather.z, -0.3, mix(0.003, 0.0014, weather.w)), 2.5) * flash : 0.0;
  float landing = smoothstep(-0.27, -0.33, view.y), rings = 0.0;
  if (landing > 0.0) {
    float away = 0.09 / (-0.22 - view.y);
    vec2 floorPlace = vec2(view.x * away * 9.0, away * 11.0) * sqrt(density) * patternScale;
    for (int set = 0; set < 3; set++) {
      vec2 grid = floorPlace + float(set) * vec2(3.3, 7.1), cell = floor(grid);
      float age = animationTime * 3.4 + randomValue(cell) * 9.0, turn = floor(age); age = fract(age);
      vec2 spot = cell + 0.3 + 0.4 * vec2(randomValue(cell + turn), randomValue(cell - turn));
      float ring = abs(length(grid - spot) - age * 0.3);
      rings += smoothstep(0.07, 0.0, ring) * (1.0 - age) * step(randomValue(cell + turn * 3.1), amount * 0.8);
    }
    rings *= landing;
  }
  vec3 tint = vec3(0.66, 0.78, 0.94);
  if (seeThrough == 1) {
    float cover = clamp(drops * 0.8 + rings * 0.4 + bolt * 0.8 + flash * 0.1, 0.0, 1.0);
    pixelColor = vec4(finishColor(mix(tint * vec3(0.74, 0.8, 0.88), vec3(0.95, 0.96, 1.0), smoothstep(0.5, 1.8, bolt))) * cover, cover);
    return;
  }
  vec2 sky = vec2(view.x * 1.5, view.y * 2.6 + 0.4) + vec2(animationTime * 0.1, 0.0);
  float cloud = layeredNoise(sky + layeredNoise(sky * 1.6 + 4.0) * 0.8);
  vec3 storm = mix(vec3(0.018, 0.028, 0.05), vec3(0.12, 0.16, 0.22), smoothstep(0.25, 0.85, cloud)) * (0.62 + 0.75 * smoothstep(-0.45, 0.5, view.y));
  storm += vec3(0.05, 0.075, 0.1) * exp(-pow((view.y + 0.24) * 5.0, 2.0)) * (0.6 + 0.6 * amount);
  storm = mix(storm, storm * 0.55 + vec3(0.012, 0.02, 0.03), landing);
  storm += vec3(0.5, 0.58, 0.8) * flash * (0.16 + 0.75 * cloud * cloud);
  storm += tint * (drops * (0.5 + 0.5 * flash + 0.3 * treble) + rings * (0.24 + 0.4 * flash)) + vec3(0.86, 0.9, 1.0) * bolt;
  pixelColor = vec4(finishColor(storm), 1.0);`
    },
    "snowstorm": {
      helpers: WEATHER,
      body: `  // Snowstorm: soft flakes at seven depths over snowy hills and pines.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  float amount = weather.x, flash = weather.y, snow = 0.0;
  float gale = (0.12 + 1.5 * amount * amount) * (0.4 + distortion);
  for (int depth = 0; depth < 7; depth++) {
    float far = float(depth) / 6.0;
    float scale = mix(3.2, 19.0, far) * sqrt(density);
    vec2 sheet = samplePoint * scale;
    float pace = mix(2.1, 5.2, far);
    sheet += vec2(-animationTime * pace * gale, animationTime * pace * (0.8 + 0.6 * amount)) + 5.3 * float(depth);
    sheet.x += sin(sheet.y * 0.7 + float(depth) * 2.0) * 0.45;
    vec2 cell = floor(sheet);
    float own = randomValue(cell + 1.7);
    vec2 spot = 0.25 + 0.5 * vec2(randomValue(cell + 3.1), randomValue(cell + 8.9));
    spot.x += 0.14 * sin(animationTime * 7.0 + own * 40.0);
    vec2 gap = fract(sheet) - spot;
    // A gale smears each flake along its path.
    vec2 along = normalize(vec2(-gale, 1.0));
    gap = vec2(dot(gap, along) / (1.0 + 1.3 * pow(amount, 4.0)), dot(gap, vec2(-along.y, along.x)));
    float size = mix(0.065, 0.12, own) * mix(1.25, 0.95, far), soft = mix(0.75, 0.35, far);
    float flake = smoothstep(size, size * (1.0 - soft), length(gap)) * smoothstep(0.0, 0.1, amount * 0.95 + 0.04 - randomValue(cell + 6.6));
    snow += flake * mix(0.95, 0.42, far) * (depth == 0 ? 0.5 : 1.0);
  }
  float haze = amount * amount * (0.25 + 0.75 * layeredNoise(vec2(view.x * 1.4 + animationTime * gale * 1.4, view.y * 3.2 + animationTime * 0.4)));
  vec3 white = vec3(0.92, 0.96, 1.0);
  if (seeThrough == 1) {
    float cover = clamp(snow + haze * 0.22 + flash * 0.1, 0.0, 1.0);
    // A hint of blue at the edges keeps flakes visible on pale pages.
    pixelColor = vec4(finishColor(mix(vec3(0.62, 0.73, 0.9), white, smoothstep(0.35, 0.95, cover))) * cover, cover);
    return;
  }
  vec3 scene = mix(vec3(0.24, 0.32, 0.45), vec3(0.045, 0.075, 0.15), smoothstep(-0.3, 0.5, view.y));
  scene += vec3(0.03, 0.04, 0.05) * layeredNoise(view * vec2(1.6, 3.0) + vec2(animationTime * 0.12, 0.0));
  for (int hill = 0; hill < 3; hill++) {
    float near = float(hill);
    float line = -0.1 - 0.12 * near + (wander(view.x * (1.5 - 0.3 * near) + near * 7.0, near + 2.0) - 0.5) * 0.24;
    vec3 bank = mix(vec3(0.21, 0.28, 0.4), vec3(0.42, 0.52, 0.68), near * 0.36) * (0.72 + 0.5 * smoothstep(-0.28, 0.0, view.y - line));
    if (hill < 2) {
      float woods = pines(view, 0.05 + 0.045 * near, line - 0.012, 0.075 + 0.075 * near, near * 13.0 + 1.0);
      scene = mix(scene, mix(vec3(0.15, 0.21, 0.31), vec3(0.07, 0.11, 0.18), near) + white * 0.1 * smoothNoise(view * 90.0), woods);
    }
    scene = mix(scene, bank, smoothstep(2.0 / resolution.y, 0.0, view.y - line));
  }
  scene += vec3(0.45, 0.5, 0.62) * flash * 0.6;
  scene = mix(scene, vec3(0.5, 0.58, 0.7), clamp(haze * 0.85, 0.0, 0.8));
  scene = mix(scene, white, clamp(snow * 0.92, 0.0, 1.0));
  pixelColor = vec4(finishColor(scene), 1.0);`
    },
    "lightning": {
      helpers: WEATHER,
      body: `  // Lightning: strikes behind mountains, lighting the peaks and the forest below.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  float amount = weather.x, flash = weather.y, seed = weather.z;
  float middle = (randomValue(vec2(seed, 1.0)) - 0.5) * aspectRatio.x * 0.72;
  float bolt = flash > 0.01 ? min(lightningBolt(view, seed, -0.2, mix(0.0032, 0.0015, weather.w)), 2.6) * flash : 0.0;
  float drops = amount > 0.01 ? rainfall(samplePoint, amount, animationTime * 1.9, 0.1 + 0.14 * distortion) : 0.0;
  if (seeThrough == 1) {
    // A violet edge keeps the bolt visible on pale pages.
    float cover = clamp(bolt * 0.9 + drops * 0.75 + flash * 0.12 * exp(-abs(view.x - middle) * 1.5), 0.0, 1.0);
    pixelColor = vec4(finishColor(mix(vec3(0.5, 0.56, 0.98), vec3(0.95, 0.96, 1.0), smoothstep(0.5, 1.8, bolt))) * cover, cover);
    return;
  }
  vec2 sky = vec2(view.x * 1.3, view.y * 2.4) * (0.7 + 0.3 * density) + vec2(animationTime * 0.12, 0.0);
  float cloud = layeredNoise(sky + (0.5 + 0.4 * distortion) * layeredNoise(sky * 1.7 + vec2(4.0, animationTime * 0.08)));
  vec3 scene = mix(vec3(0.035, 0.04, 0.085), vec3(0.2, 0.2, 0.32), smoothstep(0.25, 0.85, cloud));
  scene += vec3(0.17, 0.155, 0.25) * exp(-pow((view.y + 0.1) * 4.5, 2.0));
  float near = exp(-abs(view.x - middle) * 1.7);
  scene += vec3(0.5, 0.48, 0.85) * flash * (0.1 + near) * (0.15 + 1.1 * cloud * cloud);
  scene += vec3(0.88, 0.88, 1.0) * bolt;
  for (int range = 0; range < 3; range++) {
    float step3 = float(range), slope = 1.25 + 0.55 * step3;
    float peak = wander(view.x * slope + 3.0 + step3 * 11.0, 4.0 + step3), rough = layeredNoise(vec2(view.x * 7.0, step3 * 5.0 + 2.0));
    // Folding the noise gives sharp crests instead of round hills.
    float crest = 1.0 - abs(2.0 * wander(view.x * slope * 1.25 + step3 * 7.0, 31.0 + step3) - 1.0);
    float line = 0.0 - 0.13 * step3 + crest * (0.2 - 0.05 * step3) + (peak - 0.5) * 0.24 + (rough - 0.5) * 0.08;
    float inside = smoothstep(1.8 / resolution.y, 0.0, view.y - line);
    if (inside <= 0.0) continue;
    // Shade each face by its slope, so the flash picks out one side of the ridges.
    vec2 rock = vec2(view.x * 9.0 + (line - view.y) * 6.0, view.y * 7.0) + step3 * 4.0;
    float here = layeredNoise(rock), beside = layeredNoise(rock + vec2(0.35 * clamp((middle - view.x) * 5.0, -1.0, 1.0), 0.12));
    float facing = clamp(0.42 + (here - beside) * 2.6, 0.0, 1.0);
    float snowcap = smoothstep(0.16, 0.0, line - view.y + (here - 0.5) * 0.16) * smoothstep(-0.02, 0.2, line);
    vec3 stone = mix(vec3(0.1, 0.105, 0.175), vec3(0.045, 0.05, 0.085), step3 * 0.5) * (0.6 + 0.8 * facing) + vec3(0.13, 0.145, 0.21) * snowcap;
    stone += vec3(0.55, 0.58, 0.95) * flash * (0.12 + 0.8 * near) * (0.1 + facing * facing) * (0.5 + 0.9 * snowcap) * (1.0 - 0.2 * step3);
    stone = mix(stone, vec3(0.1, 0.1, 0.17) + vec3(0.3, 0.3, 0.5) * flash * near, 0.35 * smoothstep(0.0, 0.3, line - view.y) * (1.0 - 0.35 * step3));
    scene = mix(scene, stone, inside);
  }
  for (int row = 0; row < 3; row++) {
    float close = float(row);
    float ground = -0.25 - 0.095 * close + (wander(view.x * 1.7 + close * 6.0, close + 20.0) - 0.5) * 0.1;
    float woods = pines(view, 0.034 + 0.03 * close, ground, 0.07 + 0.055 * close, close * 17.0 + 3.0);
    vec3 leaf = mix(vec3(0.038, 0.052, 0.075), vec3(0.008, 0.013, 0.02), close * 0.5);
    leaf += vec3(0.22, 0.27, 0.42) * flash * (0.1 + 0.6 * near) * (1.0 - 0.4 * close) * (0.55 + 0.5 * smoothNoise(view * vec2(170.0, 60.0)));
    scene = mix(scene, leaf, woods);
  }
  scene += vec3(0.66, 0.78, 0.94) * drops * (0.32 + 0.5 * flash);
  pixelColor = vec4(finishColor(scene), 1.0);`
    },
    "falling-leaves": {
      helpers: PIECES,
      body: `  // Falling leaves: each one swings, turns and shows its underside on the way down.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  vec4 drawn = vec4(0.0);
  for (int depth = 5; depth >= 0; depth--) {
    float far = float(depth) / 5.0, scale = mix(2.1, 7.5, far) * sqrt(density), pace = mix(0.62, 1.5, far);
    vec2 cell;
    vec2 sheet = samplePoint * scale + vec2(-animationTime * pace * 0.5 * distortion, animationTime * pace) + float(depth) * 4.7;
    float swing = sin(animationTime * 3.1 + sheet.y * 1.7 + float(depth)) * 0.13;
    vec2 gap = pieceIn(sheet, swing, cell);
    float own = randomValue(cell + 1.3);
    if (own < 0.3) continue;
    float kind = fract(own * 17.0), spin = animationTime * mix(1.2, 3.2, kind) + own * 40.0;
    vec2 leaf = turned(gap, swing * 5.0 + spin * 0.35) / (0.15 + 0.05 * kind) / (1.0 + 0.1 * beat);
    float roll = cos(spin);
    leaf.x /= mix(0.32, 1.0, abs(roll));
    float halfWidth = 0.56 * (1.0 - leaf.y * leaf.y) * (1.0 - 0.28 * leaf.y) * (1.0 + 0.13 * sin(leaf.y * 26.0) * step(0.4, kind));
    float soft = mix(0.2, 0.05, smoothstep(0.0, 0.3, far));
    float cover = smoothstep(soft, -soft * 0.4, abs(leaf.x) - halfWidth) * step(abs(leaf.y), 1.0);
    float stem = smoothstep(0.075, 0.03, abs(leaf.x + 0.1 * (leaf.y + 1.0))) * step(-1.42, leaf.y) * step(leaf.y, -0.85);
    vec3 autumn = kind < 0.3 ? vec3(0.8, 0.2, 0.07) : kind < 0.6 ? vec3(0.95, 0.5, 0.09) : kind < 0.85 ? vec3(0.98, 0.74, 0.18) : vec3(0.52, 0.3, 0.1);
    float veins = smoothstep(0.05, 0.0, abs(leaf.x)) + 0.5 * smoothstep(0.16, 0.0, abs(fract((leaf.y - abs(leaf.x) * 0.8) * 3.5) - 0.5));
    vec3 color = pieceColor(kind, autumn) * (0.72 + 0.32 * step(0.0, roll) + 0.18 * leaf.y * roll) * (1.0 - 0.2 * veins);
    lay(drawn, color * mix(1.0, 0.72, far), max(cover, stem) * mix(0.96, 0.88, far));
  }
  vec3 scene = mix(vec3(0.3, 0.13, 0.05), vec3(0.07, 0.045, 0.07), smoothstep(-0.45, 0.45, view.y));
  scene += vec3(0.5, 0.24, 0.07) * exp(-dot(view - vec2(0.32, 0.12), view - vec2(0.32, 0.12)) * 5.0) * 0.6;
  scene += distantLights(view, vec3(0.5, 0.2, 0.04), vec3(0.5, 0.36, 0.1), animationTime) * 0.24;
  float floorLine = -0.36 + 0.05 * smoothNoise(vec2(view.x * 3.0, 2.0));
  scene = mix(scene, vec3(0.15, 0.065, 0.025) + vec3(0.32, 0.14, 0.03) * layeredNoise(vec2(view.x * 22.0, view.y * 48.0)), smoothstep(0.05, -0.05, view.y - floorLine) * 0.85);
  finishPieces(drawn, scene);`
    },
    "cherry-blossoms": {
      helpers: PIECES,
      body: `  // Cherry blossoms: notched petals riding a breeze past a dusk sky.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  vec4 drawn = vec4(0.0);
  for (int depth = 6; depth >= 0; depth--) {
    float far = float(depth) / 6.0, scale = mix(2.6, 9.5, far) * sqrt(density), pace = mix(0.7, 1.55, far);
    vec2 cell;
    vec2 sheet = samplePoint * scale + vec2(-animationTime * pace * (0.35 + 0.9 * distortion), animationTime * pace * 0.8) + float(depth) * 3.9;
    float swing = sin(animationTime * 2.4 + sheet.y * 1.5 + float(depth) * 2.0) * 0.12;
    vec2 gap = pieceIn(sheet, swing, cell);
    float own = randomValue(cell + 1.9);
    if (own < 0.25) continue;
    float kind = fract(own * 23.0), spin = animationTime * mix(1.5, 3.4, kind) + own * 50.0;
    vec2 petal = turned(gap, spin * 0.5 + own * 9.0) / (0.12 + 0.04 * kind) / (1.0 + 0.12 * beat);
    float roll = cos(spin * 1.3);
    petal.x /= mix(0.35, 1.0, abs(roll));
    // Narrow at the base, broad at the tip, with a small notch.
    float reach = clamp(petal.y * 0.5 + 0.5, 0.0, 1.0);
    float halfWidth = 0.74 * pow(reach, 0.62) * sqrt(max(0.0, 1.0 - pow(reach, 4.0)));
    float notch = smoothstep(0.0, 0.1, abs(petal.x) * 0.9 + 0.8 - petal.y);
    float soft = mix(0.26, 0.07, smoothstep(0.0, 0.3, far));
    float cover = smoothstep(soft, -soft * 0.4, abs(petal.x) - halfWidth) * step(abs(petal.y), 1.0) * notch;
    vec3 pink = mix(vec3(1.0, 0.68, 0.79), vec3(1.0, 0.9, 0.93), kind);
    vec3 color = pieceColor(kind, pink) * (0.88 + 0.12 * step(0.0, roll)) * mix(vec3(0.96, 0.7, 0.8), vec3(1.0), smoothstep(-0.9, 0.3, petal.y));
    lay(drawn, color * mix(1.0, 0.9, far), cover * mix(0.95, 0.85, far));
  }
  vec3 scene = mix(vec3(0.42, 0.22, 0.32), vec3(0.09, 0.08, 0.19), smoothstep(-0.42, 0.45, view.y));
  scene += vec3(0.5, 0.3, 0.32) * exp(-dot(view + vec2(0.35, 0.08), view + vec2(0.35, 0.08)) * 6.0) * 0.45;
  scene += distantLights(view, vec3(0.55, 0.2, 0.34), vec3(0.6, 0.42, 0.5), animationTime) * 0.26;
  // Blossoming boughs lean in from the top corners.
  float bough = layeredNoise(view * 4.0 + 3.0) - 0.5 + (view.y + abs(view.x) * 0.36 - 0.34) * 1.5;
  for (int sheet = 0; sheet < 3; sheet++) {
    vec2 grid = turned(view, 0.5 + 0.9 * float(sheet)) * (17.0 + 5.0 * float(sheet)) + float(sheet) * 3.7;
    grid.y += randomValue(vec2(floor(grid.x), 5.0)) * 3.0;
    vec2 bloom = floor(grid);
    float own = randomValue(bloom + 14.0);
    vec2 away = fract(grid) - 0.34 - 0.32 * vec2(own, randomValue(bloom + 31.0));
    // Five round petals make one flower.
    float flower = smoothstep(0.03, -0.05, length(away) - 0.24 - 0.07 * cos(atan(away.y, away.x) * 5.0 + own * 6.0));
    vec3 bloomColor = mix(vec3(0.62, 0.3, 0.43), vec3(0.98, 0.74, 0.82), own) * (0.72 + 0.14 * float(sheet));
    bloomColor = mix(vec3(0.78, 0.26, 0.4), bloomColor, smoothstep(0.03, 0.1, length(away)));
    scene = mix(scene, bloomColor, flower * smoothstep(0.0, 0.16, bough - 0.16 * own));
  }
  finishPieces(drawn, scene);`
    },
    "fireflies": {
      helpers: PIECES,
      body: `  // Fireflies: small lamps that wander, glow and fade over a dark meadow.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  vec3 lights = vec3(0.0);
  for (int depth = 0; depth < 4; depth++) {
    float far = float(depth) / 3.0, scale = mix(2.4, 6.4, far) * sqrt(density);
    vec2 sheet = samplePoint * scale + float(depth) * 6.1;
    sheet += 0.32 * distortion * vec2(sin(animationTime * 0.9 + sheet.y), cos(animationTime * 0.8 + sheet.x));
    vec2 home = floor(sheet);
    // A lamp may cross into the next cell, so the neighbours are looked at too.
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 cell = home + vec2(float(x), float(y));
      float own = randomValue(cell + 1.1);
      if (own < 0.42) continue;
      vec2 roam = 0.36 * vec2(sin(animationTime * (0.9 + own) + own * 30.0), cos(animationTime * (0.7 + 0.8 * own) + own * 50.0));
      float gap = length(sheet - cell - 0.5 - roam) / scale;
      float glow = pow(max(0.0, 0.5 + 0.5 * sin(animationTime * (1.7 + 1.5 * own) + own * 90.0)), 2.5) * (1.0 + 0.8 * bass + 0.9 * beat);
      float size = mix(0.0078, 0.0034, far);
      lights += pieceColor(fract(own * 13.0), mix(vec3(0.72, 1.0, 0.26), vec3(1.0, 0.85, 0.3), fract(own * 13.0))) * glow
        * (smoothstep(size, size * 0.35, gap) + 0.42 * exp(-gap / size * 0.5) + 0.05 * exp(-gap * 16.0)) * mix(1.0, 0.65, far);
    }
  }
  if (seeThrough == 1) {
    float cover = clamp(max(lights.r, max(lights.g, lights.b)), 0.0, 0.99);
    pixelColor = vec4(min(lights, vec3(cover)), cover);
    return;
  }
  vec3 scene = mix(vec3(0.06, 0.14, 0.14), vec3(0.018, 0.032, 0.085), smoothstep(-0.25, 0.45, view.y));
  vec2 stars = view * 46.0;
  scene += vec3(0.6, 0.7, 0.85) * smoothstep(0.09, 0.0, length(fract(stars) - 0.5)) * step(0.955, randomValue(floor(stars))) * smoothstep(-0.05, 0.3, view.y) * 0.8;
  for (int row = 0; row < 3; row++) {
    float close = float(row);
    float line = -0.06 - 0.1 * close + (smoothNoise(vec2(view.x * (2.2 + close) + close * 9.0, close)) - 0.5) * 0.13;
    float leafy = (layeredNoise(vec2(view.x * (9.0 - 2.0 * close), close * 4.0)) - 0.5) * 0.17;
    scene = mix(scene, mix(vec3(0.03, 0.075, 0.08), vec3(0.008, 0.025, 0.022), close * 0.5), smoothstep(0.004, -0.004, view.y - line - leafy));
  }
  // Grass blades along the bottom sway with the air.
  for (int row = 0; row < 2; row++) {
    float close = float(row), along = view.x * (62.0 - 22.0 * close) + close * 3.0;
    along += (view.y + 0.5) * (3.0 + 2.0 * sin(animationTime * 1.2 + view.x * 3.0)) * (0.5 + distortion);
    float blade = floor(along), tall = -0.41 - 0.03 * close + 0.13 * randomValue(vec2(blade, close));
    float thin = 0.5 * clamp((tall - view.y) * 9.0, 0.0, 1.0);
    scene = mix(scene, vec3(0.012, 0.036, 0.02) * (1.0 - 0.45 * close), smoothstep(0.12, 0.0, abs(fract(along) - 0.5) - thin) * step(view.y, tall));
  }
  pixelColor = vec4(clamp(finishColor(scene) + lights, 0.0, 1.0), 1.0);`
    },
    "fog": {
      helpers: WEATHER,
      body: `  // Fog: banks of mist sliding between rows of pines.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  vec2 drift = vec2(animationTime * 0.34, 0.0);
  if (seeThrough == 1) {
    vec2 bank = samplePoint * vec2(1.3, 2.3) * sqrt(density) + drift;
    float mist = layeredNoise(bank + distortion * 0.7 * layeredNoise(bank * 1.4 - drift * 0.7));
    float cover = clamp(smoothstep(0.3, 0.86, mist) * (0.5 + 0.45 * smoothstep(0.4, -0.45, view.y)) * (1.0 + 0.3 * bass), 0.0, 0.92);
    pixelColor = vec4(finishColor(vec3(0.82, 0.87, 0.92)) * cover, cover);
    return;
  }
  vec3 air = mix(vec3(0.48, 0.55, 0.6), vec3(0.25, 0.32, 0.4), smoothstep(-0.2, 0.5, view.y));
  vec3 scene = air + vec3(0.2, 0.18, 0.13) * exp(-dot(view - vec2(-0.3, 0.2), view - vec2(-0.3, 0.2)) * 9.0);
  for (int row = 0; row < 5; row++) {
    float close = float(row) / 4.0;
    float ground = 0.05 - 0.36 * close + (wander(view.x * (1.8 - 0.6 * close) + float(row) * 5.0, float(row) + 11.0) - 0.5) * 0.2;
    float woods = pines(view, mix(0.03, 0.17, close), ground, mix(0.07, 0.34, close), float(row) * 7.0 + 2.0);
    scene = mix(scene, mix(vec3(0.33, 0.4, 0.46), vec3(0.03, 0.05, 0.065), close), woods * mix(0.6, 1.0, close));
    vec2 bank = view * vec2(1.5 - 0.5 * close, 3.4) * sqrt(density) * patternScale + drift * (0.5 + close) + float(row) * 6.0;
    float mist = layeredNoise(bank + distortion * 0.6 * layeredNoise(bank * 1.5 - drift));
    scene = mix(scene, air * 1.12 + 0.05, smoothstep(0.2, 0.68, mist) * smoothstep(0.3, -0.12, view.y - ground) * mix(0.8, 0.74, close) + 0.16 * close * smoothstep(0.1, -0.2, view.y - ground) * (1.0 + 0.35 * bass));
  }
  pixelColor = vec4(finishColor(scene), 1.0);`
    },
    "bubbles": {
      helpers: PIECES,
      body: `  // Bubbles: thin shells with a rainbow rim, wobbling upward through light rays.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  vec4 drawn = vec4(0.0);
  for (int depth = 5; depth >= 0; depth--) {
    float far = float(depth) / 5.0, scale = mix(1.7, 7.5, far) * sqrt(density), pace = mix(0.42, 1.35, far);
    vec2 cell;
    vec2 sheet = samplePoint * scale + vec2(0.0, -animationTime * pace) + float(depth) * 5.9;
    vec2 gap = pieceIn(sheet, 0.08 * distortion * sin(animationTime * 2.2 + sheet.y * 2.0 + float(depth)), cell);
    float own = randomValue(cell + 2.7);
    if (own < 0.38) continue;
    float size = (0.1 + 0.17 * fract(own * 19.0)) * (1.0 + 0.16 * beat), wobble = 0.05 * distortion * sin(animationTime * 6.0 + own * 30.0);
    vec2 ball = gap * vec2(1.0 + wobble, 1.0 - wobble) / size;
    float reach = length(ball), fine = 1.5 * patternScale * scale / resolution.y / size;
    float inside = smoothstep(1.0 + fine, 1.0 - fine, reach);
    if (inside <= 0.0) continue;
    float rim = pow(clamp(reach, 0.0, 1.0), 7.0), angle = atan(ball.y, ball.x);
    vec3 film = 0.62 + 0.38 * cos(vec3(0.0, 2.1, 4.2) + angle * 1.5 + reach * 5.0 + own * 20.0 + animationTime);
    vec3 color = pieceColor(fract(own * 7.0), mix(vec3(0.6, 0.86, 1.0), film, 0.62));
    float glint = smoothstep(0.24, 0.08, length((ball - vec2(-0.42, 0.46)) * vec2(1.0, 1.5))) + 0.6 * smoothstep(0.13, 0.04, length(ball - vec2(0.45, -0.5)));
    float cover = inside * clamp(0.07 + 0.72 * rim + 0.2 * treble * rim, 0.0, 1.0);
    lay(drawn, mix(color, vec3(1.0), glint), max(cover, glint * 0.92 * inside) * mix(1.0, 0.7, far));
  }
  vec3 scene = mix(vec3(0.012, 0.05, 0.13), vec3(0.04, 0.24, 0.4), smoothstep(-0.5, 0.55, view.y));
  float slant = view.x + view.y * 0.35;
  float rays = smoothNoise(vec2(slant * 6.0 + animationTime * 0.3, animationTime * 0.22)) * smoothNoise(vec2(slant * 13.0 - animationTime * 0.24, 7.0));
  scene += vec3(0.16, 0.42, 0.5) * rays * smoothstep(-0.45, 0.5, view.y) * (0.9 + 0.8 * bass);
  finishPieces(drawn, scene);`
    },
    "confetti": {
      helpers: PIECES,
      body: `  // Confetti: paper strips, squares and dots that tumble and catch the light.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  vec4 drawn = vec4(0.0);
  for (int depth = 6; depth >= 0; depth--) {
    float far = float(depth) / 6.0, scale = mix(3.0, 11.0, far) * sqrt(density), pace = mix(1.35, 2.7, far);
    vec2 cell;
    vec2 sheet = samplePoint * scale + vec2(animationTime * 0.12 * (float(depth) - 3.0), animationTime * pace) + float(depth) * 4.3;
    float swing = sin(animationTime * 3.6 + sheet.y * 1.4 + float(depth)) * 0.12 * (0.4 + distortion);
    vec2 gap = pieceIn(sheet, clamp(swing, -0.2, 0.2), cell);
    float own = randomValue(cell + 5.1);
    if (own < 0.2) continue;
    float kind = fract(own * 29.0), hue = fract(own * 61.0), spin = animationTime * mix(5.0, 12.0, kind) + own * 70.0;
    vec2 paper = turned(gap, own * 20.0 + animationTime * (kind - 0.5) * 3.0) / (1.0 + 0.2 * beat);
    float roll = cos(spin);
    vec2 size = kind < 0.45 ? vec2(0.062, 0.13) : kind < 0.8 ? vec2(0.085, 0.085) : vec2(0.08);
    paper.y /= mix(0.12, 1.0, abs(roll));
    float fine = 1.2 * patternScale * scale / resolution.y + (depth == 0 ? 0.02 : 0.0);
    float edge = kind < 0.8 ? max(abs(paper.x) - size.x, abs(paper.y) - size.y) : length(paper) - size.x;
    float cover = smoothstep(fine, -fine, edge);
    vec3 party = hue < 0.17 ? vec3(1.0, 0.25, 0.36) : hue < 0.34 ? vec3(1.0, 0.78, 0.16) : hue < 0.5 ? vec3(0.2, 0.82, 0.5) : hue < 0.67 ? vec3(0.2, 0.62, 1.0) : hue < 0.84 ? vec3(0.7, 0.36, 1.0) : vec3(1.0, 0.45, 0.8);
    float shine = pow(max(0.0, sin(spin + 0.6)), 14.0);
    lay(drawn, pieceColor(hue, party) * (0.66 + 0.34 * step(0.0, roll)) * mix(1.0, 0.76, far) + shine * 0.45, cover);
  }
  vec3 scene = mix(vec3(0.11, 0.04, 0.17), vec3(0.03, 0.03, 0.1), smoothstep(-0.45, 0.45, view.y));
  scene += vec3(0.34, 0.1, 0.36) * exp(-dot(view + vec2(0.5, -0.4), view + vec2(0.5, -0.4)) * 3.5) + vec3(0.07, 0.17, 0.42) * exp(-dot(view - vec2(0.5, 0.4), view - vec2(0.5, 0.4)) * 3.5);
  scene += distantLights(view, vec3(0.5, 0.18, 0.5), vec3(0.5, 0.36, 0.12), animationTime * 2.0) * (0.2 + 0.4 * bass);
  finishPieces(drawn, scene);`
    },
    "hearts": {
      helpers: `${PIECES}
// Distance to the edge of a heart about one unit tall, negative inside.
float heartEdge(vec2 place) {
  place = vec2(abs(place.x), place.y + 0.55);
  if (place.x + place.y > 1.0) return length(place - vec2(0.25, 0.75)) - 0.35355;
  vec2 low = place - 0.5 * max(place.x + place.y, 0.0), top = place - vec2(0.0, 1.0);
  return sqrt(min(dot(top, top), dot(low, low))) * sign(place.x - place.y);
}`,
      body: `  // Hearts: glossy hearts floating up, swelling with the beat.
  vec2 view = (textureCoordinate - 0.5) * aspectRatio;
  vec4 drawn = vec4(0.0);
  for (int depth = 5; depth >= 0; depth--) {
    float far = float(depth) / 5.0, scale = mix(1.9, 7.0, far) * sqrt(density), pace = mix(0.5, 1.3, far);
    vec2 cell;
    vec2 sheet = samplePoint * scale + vec2(0.0, -animationTime * pace) + float(depth) * 6.7;
    float swing = sin(animationTime * 1.8 + sheet.y * 1.6 + float(depth)) * 0.08 * (0.5 + distortion);
    vec2 gap = pieceIn(sheet, clamp(swing, -0.16, 0.16), cell);
    float own = randomValue(cell + 4.4);
    if (own < 0.36) continue;
    float kind = fract(own * 31.0), pulse = 1.0 + 0.05 * sin(animationTime * 9.0 + own * 40.0) + 0.24 * beat;
    float size = (0.2 + 0.2 * kind) * pulse;
    vec2 heart = turned(gap, swing * 2.6 + (own - 0.68) * 0.7) / size;
    float fine = 1.3 * patternScale * scale / resolution.y / size + (depth == 0 ? 0.05 : 0.0);
    float edge = heartEdge(heart), cover = smoothstep(fine, -fine, edge);
    if (cover <= 0.0) continue;
    vec3 love = kind < 0.4 ? vec3(0.93, 0.13, 0.27) : kind < 0.75 ? vec3(1.0, 0.36, 0.52) : vec3(1.0, 0.68, 0.77);
    vec3 color = pieceColor(kind, love) * (0.74 + 0.5 * smoothstep(-0.5, 0.45, heart.y) * smoothstep(0.0, -0.25, edge));
    color += 0.5 * smoothstep(0.13, 0.02, length((turned(heart - vec2(-0.25, 0.27), 0.7)) * vec2(1.0, 2.1)));
    lay(drawn, color * mix(1.0, 0.72, far), cover * mix(0.96, 0.85, far));
  }
  vec3 scene = mix(vec3(0.25, 0.03, 0.12), vec3(0.075, 0.015, 0.09), smoothstep(-0.45, 0.5, view.y));
  scene += vec3(0.42, 0.07, 0.2) * exp(-dot(view, view) * 3.0) * (0.55 + 0.7 * bass);
  scene += distantLights(view, vec3(0.6, 0.1, 0.25), vec3(0.6, 0.25, 0.4), animationTime) * 0.26;
  finishPieces(drawn, scene);`
    }
  };
  function styleGlsl(slug) {
    const style = STYLES[slug];
    return style ? `
${style.helpers ? `${style.helpers}
` : ""}${PRELUDE}
${style.body}
}` : null;
  }

  // js/galaxy-renderer.js
  var VERTEX = `#version 300 es
precision highp float;
in vec3 starPosition;
in vec4 starAppearance;
in float starCore;
uniform vec3 nextTints[8]; // The second colour set, one for each galaxy.
uniform int perGalaxy;
uniform vec2 resolution;
uniform float clock;
uniform float scale;
uniform float pixelRatio;
uniform vec2 pointer;
uniform float influence;
uniform vec4 audio;
out vec3 starColor;
${COLOR_FRONT}
void main() {
  float yaw=0.35+clock*0.065;
  float pitch=0.24+sin(clock*0.035)*0.22;
  vec3 p=starPosition;
  p=vec3(cos(yaw)*p.x-sin(yaw)*p.z,p.y,sin(yaw)*p.x+cos(yaw)*p.z);
  p=vec3(p.x,cos(pitch)*p.y-sin(pitch)*p.z,sin(pitch)*p.y+cos(pitch)*p.z);
  // Bass swells each star; beats give the whole encounter a small push.
  vec2 projected=p.xy/scale*(1.0+audio.x*0.07+audio.w*0.05);
  vec2 delta=projected-(pointer-0.5)*2.0;
  projected+=delta*exp(-dot(delta,delta)*6.0)*influence*0.08;
  projected.x*=resolution.y/resolution.x;
  gl_Position=vec4(projected,0.0,1.0);
  gl_PointSize=clamp((1.05+starAppearance.a*0.75)*(1.0+audio.x*0.8+audio.w*0.4)*pixelRatio,1.0,6.0);
  float seam;
  float second=colorShare(projected*0.5+0.5,resolution.x/resolution.y,seam);
  vec3 other=(nextTints[(gl_VertexID/perGalaxy)%8]*(1.0-starCore)+starCore)*starAppearance.a;
  starColor=mix(starAppearance.rgb,other,second)*(1.0+audio.z*0.8+audio.w*0.4+seam);
}`;
  var FRAGMENT2 = `#version 300 es
precision highp float;
in vec3 starColor;
uniform int colorRange;
uniform float brightness;
uniform float contrast;
out vec4 pixelColor;
vec3 hueColor(float hue) {
  vec3 channels=abs(fract(vec3(hue)+vec3(0.0,0.666667,0.333333))*6.0-3.0);
  return clamp(channels-1.0,0.0,1.0);
}
void main() {
  float radius=length(gl_PointCoord-0.5);
  if(radius>0.5) discard;
  vec3 color=starColor;
  float light=clamp(dot(color,vec3(0.2126,0.7152,0.0722))*1.6,0.0,1.0);
  if(colorRange>0) {
    float hue=light;
    if(colorRange==1) hue=0.94+light*0.24;
    if(colorRange==2) hue=0.45+light*0.32;
    color=(colorRange==4?vec3(1.0):hueColor(hue))*(0.35+light*0.65);
  }
  color=clamp(((color-0.5)*contrast+0.5)*brightness,0.0,1.0);
  float alpha=1.0-smoothstep(0.24,0.5,radius);
  pixelColor=vec4(color*alpha,alpha);
}`;
  function createGalaxyLayer(gl, initial = {}) {
    const shaders = [];
    let program = null, positions = null, appearance = null, cores = null, vao = null;
    const simulation = new GalaxySimulation({ density: initial.density, galaxyMin: initial.galaxyMin, galaxyMax: initial.galaxyMax });
    let uploadedGeneration = 0;
    let cameraScale = 1.15;
    function destroy() {
      if (positions) gl.deleteBuffer(positions);
      if (appearance) gl.deleteBuffer(appearance);
      if (cores) gl.deleteBuffer(cores);
      if (vao) gl.deleteVertexArray(vao);
      if (program) gl.deleteProgram(program);
      positions = appearance = cores = vao = program = null;
    }
    try {
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT2]]) {
        const shader = gl.createShader(type);
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      }
      program = gl.createProgram();
      shaders.forEach((shader) => gl.attachShader(program, shader));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      positions = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, positions);
      const position = gl.getAttribLocation(program, "starPosition");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
      appearance = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, appearance);
      const color = gl.getAttribLocation(program, "starAppearance");
      gl.enableVertexAttribArray(color);
      gl.vertexAttribPointer(color, 4, gl.FLOAT, false, 0, 0);
      cores = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, cores);
      const core = gl.getAttribLocation(program, "starCore");
      gl.enableVertexAttribArray(core);
      gl.vertexAttribPointer(core, 1, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
    } catch (error) {
      destroy();
      throw error;
    } finally {
      shaders.forEach((shader) => gl.deleteShader(shader));
    }
    const names = ["resolution", "clock", "scale", "pixelRatio", "pointer", "influence", "colorRange", "colorFront", "nextTints", "perGalaxy", "brightness", "contrast", "audio"];
    const uniforms = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
    return {
      simulation,
      advance(delta, options) {
        simulation.advance(delta, options.distortion);
        const radii = [];
        const stride = Math.max(1, Math.floor(simulation.count / 128));
        for (let i = 0; i < simulation.count; i += stride) {
          const p = i * 3;
          radii.push(Math.hypot(simulation.positions[p], simulation.positions[p + 1], simulation.positions[p + 2]));
        }
        radii.sort((a, b) => a - b);
        const target = Math.max(1.15, radii[Math.floor(radii.length * 0.92)] * 1.12);
        cameraScale += (target - cameraScale) * (1 - Math.exp(-Math.max(0, delta) * 1.4));
      },
      draw(options, pointer = [0.5, 0.5], felt = [0, 0, 0, 0], cycle = null) {
        const tintsOf = ({ custom, colors }) => custom && Array.isArray(colors) && colors.length ? colors.map(hexToRgb) : null;
        const [first, second] = cycle ? cycle.sides : [{ custom: options.palette !== "original", colors: options.colors }, null];
        simulation.setTints(tintsOf(first));
        simulation.setGalaxyRange(options.galaxyMin, options.galaxyMax);
        simulation.setDensity(options.density);
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, positions);
        if (uploadedGeneration !== simulation.generation) {
          cameraScale = 1.15;
          gl.bufferData(gl.ARRAY_BUFFER, simulation.positions, gl.DYNAMIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, appearance);
          gl.bufferData(gl.ARRAY_BUFFER, simulation.appearance, gl.STATIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, cores);
          gl.bufferData(gl.ARRAY_BUFFER, simulation.coreAmount, gl.STATIC_DRAW);
          uploadedGeneration = simulation.generation;
          simulation.appearanceDirty = false;
        } else {
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, simulation.positions);
          if (simulation.appearanceDirty) {
            gl.bindBuffer(gl.ARRAY_BUFFER, appearance);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, simulation.appearance);
            simulation.appearanceDirty = false;
          }
        }
        gl.clearColor(0, 0, 0, options.seeThrough ? 0 : 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.uniform2f(uniforms.resolution, gl.canvas.width, gl.canvas.height);
        gl.uniform1f(uniforms.clock, simulation.age);
        gl.uniform1f(uniforms.scale, options.zoom * cameraScale);
        gl.uniform1f(uniforms.pixelRatio, Math.min(devicePixelRatio || 1, 1.5));
        gl.uniform2f(uniforms.pointer, ...pointer);
        gl.uniform1f(uniforms.influence, options.influence);
        gl.uniform4f(uniforms.audio, ...felt);
        gl.uniform1i(uniforms.colorRange, options.range || 0);
        const next = second && tintsOf(second) || BUILTIN_TINTS;
        gl.uniform4f(uniforms.colorFront, ...cycle ? cycle.front : [0, 0, 0, 0]);
        gl.uniform1i(uniforms.perGalaxy, simulation.perGalaxy);
        gl.uniform3fv(uniforms.nextTints, Array.from({ length: 8 }, (_, index) => next[index % next.length]).flat());
        gl.uniform1f(uniforms.brightness, options.brightness);
        gl.uniform1f(uniforms.contrast, options.contrast);
        gl.drawArrays(gl.POINTS, 0, simulation.count);
        gl.disable(gl.BLEND);
        gl.bindVertexArray(null);
      },
      destroy
    };
  }

  // js/retro-art.js
  var tau = 2 * Math.PI;
  var { sin, cos, abs, floor, min, max } = Math;
  var bounce = (u) => 1 - abs(1 - (u % 2 + 2) % 2);
  var hue = (h, l = 61) => `hsl(${h} 94% ${l}%)`;
  function stroke(ctx, points, color, width = 2) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function curves({ ctx, w, h, t, beat, treble }) {
    ctx.globalCompositeOperation = "lighter";
    for (let n = 0; n < 2; n++) {
      for (let i = 15; i >= 0; i--) {
        const phase = t - i * 0.06 + n * 3;
        const points = [];
        for (let j = 0; j < 4; j++) {
          const x = bounce(phase * (0.31 + j * 0.08) + j * 1.46 + 0.04 * beat);
          const y = bounce(phase * (0.57 - j * 0.06) + j * 0.33 + 0.07 * beat);
          points.push([w * x, h * y]);
        }
        const [a, b, c, d] = points;
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.bezierCurveTo(...b, ...c, ...d);
        ctx.bezierCurveTo(...c, ...a, ...b);
        ctx.closePath();
        ctx.strokeStyle = hue(173 + 118 * n + i * 4 + t * 18, i ? 13 + (15 - i) * 1.3 + treble * 9 : 74);
        ctx.lineWidth = i ? 1.3 : 3;
        ctx.stroke();
      }
    }
  }
  function pipes({ ctx, w, h, t, state, bass, hits, driven }) {
    const side = min(w, h), size = side * 0.105;
    state.progress ?? (state.progress = 0);
    const delta = max(0, t - (state.time ?? 0));
    state.time = t;
    state.progress += delta * (driven ? 1.2 : 3);
    if (driven && hits && state.beat !== hits) state.progress = Math.ceil(state.progress);
    state.beat = hits;
    const travel = state.progress;
    const round = floor(travel / 54);
    if (state.round !== round || state.width !== w || state.height !== h) {
      state.height = h;
      state.width = w;
      state.round = round;
      state.tubes = Array.from({ length: 4 }, (_, k) => {
        const line = [[w * (0.2 + 0.2 * k), h * (0.25 + 0.15 * k)]];
        for (let j = 0; j < 60; j++) {
          const [x, y] = line.at(-1);
          const turn = k * 39 + j * 17 + round * 71;
          const length = size * (1 + Math.floor(3 * abs(sin(turn * 0.97))));
          const move = (v, limit) => v + length < limit - size * 0.3 && (v < length || sin(turn * 5) > 0) ? v + length : max(size * 0.3, v - length);
          line.push((j + k) % 2 ? [move(x, w), y] : [x, move(y, h)]);
        }
        return line;
      });
    }
    const r = size * (0.178 + 0.035 * bass);
    state.tubes.forEach((path, k) => {
      const reach = 6 + travel % 54;
      for (let j = 1; j <= Math.ceil(reach); j++) {
        const a = path[j - 1], b = path[j], f = min(1, reach - j + 1);
        const end = a.map((v, i) => v + (b[i] - v) * f);
        const dx = a[0] === b[0] ? r : 0, dy = dx ? 0 : r;
        const metal = ctx.createLinearGradient(a[0] - dx, a[1] - dy, a[0] + dx, a[1] + dy);
        const tint = k * 81 + 22;
        for (const [u, l] of [[0, 13], [0.24, 54], [0.37, 94], [0.48, 55], [0.84, 17], [1, 39]]) metal.addColorStop(u, hue(tint, l));
        stroke(ctx, [a, end], metal, r * 2);
        const ball = ctx.createRadialGradient(a[0] - r * 0.38, a[1] - r * 0.45, 0, ...a, r * 1.24);
        ball.addColorStop(0, "white");
        ball.addColorStop(0.36, hue(tint));
        ball.addColorStop(1, hue(tint, 11));
        ctx.fillStyle = ball;
        ctx.beginPath();
        ctx.arc(...a, r * 1.24, 0, tau);
        ctx.fill();
      }
    });
  }
  function marquee({ ctx, w, h, t, text, bands }) {
    const message = Array.from(text?.trim() || document.title?.trim() || "Grand Backgrounds").slice(0, 128);
    const height = min(h * 0.38, w * 0.23);
    ctx.font = `900 ${height}px sans-serif`;
    ctx.textBaseline = "middle";
    const widths = message.map((c) => ctx.measureText(c).width + height * 0.035);
    const length = widths.reduce((a, b) => a + b, 0) + height;
    ctx.shadowBlur = 14;
    for (let x = w - (t * height * 0.92 + min(w, length * 0.45)) % (w + length); x < w; x += length) {
      let pen = x;
      message.forEach((c, i) => {
        const band = Math.max(0, Math.min(63, floor(pen / w * 64)));
        ctx.fillStyle = ctx.shadowColor = hue(165 + i * 9 + t * 22);
        ctx.fillText(c, pen, h * (0.57 - 0.29 * bands[band]));
        pen += widths[i];
      });
    }
  }
  function emblem({ ctx, w, h, t, beat, text }) {
    const x = t * 0.29 + 0.24, y = t * 0.43 + 0.36;
    const ink = hue(184 + floor(x) * 97 + floor(y) * 56);
    const size = min(w, h) * 0.105 * (1 + 0.16 * beat);
    ctx.shadowColor = ink;
    ctx.shadowBlur = 10;
    ctx.lineJoin = "round";
    if (text?.trim()) {
      ctx.font = `900 ${size}px sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillStyle = ink;
      const width = min(w * 0.5, ctx.measureText(text).width);
      ctx.fillText(text, width / 2 + (w - width) * bounce(x), size + (h - size * 2) * bounce(y), width);
      return;
    }
    ctx.translate(size + (w - size * 2) * bounce(x), size + (h - size * 2) * bounce(y));
    for (let i = 0; i < 3; i++) {
      const r = size * (1 - 0.29 * i);
      stroke(ctx, [[-r, 0], [0, -r * 0.67], [r, 0], [0, r * 0.67], [-r, 0]], ink, size * 0.086);
    }
  }
  function mesh({ ctx, w, h, t, hits, driven, beat }) {
    const u = driven ? hits : t * 0.45;
    const shape = floor(u) % 3;
    function point(a, b, form) {
      const x = cos(a) * sin(b), y = cos(b), z = sin(a) * sin(b);
      if (form === 0) {
        const m = max(abs(x), abs(y), abs(z)) * 1.33;
        return [x / m, y / m, z / m];
      }
      if (form === 1) return [x, y, z];
      return [cos(a) * (0.73 + 0.34 * cos(2 * b)), 0.34 * sin(2 * b), sin(a) * (0.73 + 0.34 * cos(2 * b))];
    }
    const angle = t * 0.65, size = min(w, h) * 0.32 * (1 + beat * 0.08);
    for (let family = 0; family < 2; family++) for (let i = 0; i <= 20; i++) {
      const points = [];
      for (let j = 0; j <= 60; j++) {
        const a = tau * (family ? j / 60 : i / 20), b = Math.PI * (family ? i / 20 : j / 60);
        const first = point(a, b, shape), second = point(a, b, (shape + 1) % 3);
        const [x, y, z] = first.map((v, k) => v + (second[k] - v) * (driven ? 0 : Math.max(0, u % 1 - 0.5) * 2));
        const side = x * cos(angle) + z * sin(angle), depth = z * cos(angle) - x * sin(angle);
        const scale = size / (1 + 0.22 * depth);
        points.push([w / 2 + scale * side, h / 2 + scale * (y * cos(t * 0.42) - depth * sin(t * 0.42))]);
      }
      stroke(ctx, points, hue(163 + family * 70 + i * 2), 1.3);
    }
  }
  function loops({ ctx, w, h, t, mid, density }) {
    const size = min(w, h) * 0.42;
    const gear = 3 + floor(density * 4) + 0.44 * sin(t * 0.23) + 0.32 * mid;
    ctx.translate(w / 2, h / 2);
    ctx.rotate(t * 0.18);
    for (let pass = 0; pass < 4; pass++) {
      const path = [];
      for (let i = 0; i < 980; i++) {
        const a = t * 2.4 - i * 0.018 + pass * Math.PI / 2;
        path.push([size * (0.66 * cos(a) + 0.33 * cos(gear * a)), size * (0.66 * sin(a) - 0.33 * sin(gear * a))]);
      }
      stroke(ctx, path, hue(167 + pass * 45 + t * 8), 1.45);
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(...path[0], 3, 0, tau);
      ctx.fill();
    }
  }
  function attractor({ ctx, w, h, t, bass }) {
    let x = 0.12, y = 0.21;
    const a = -1.52 + 0.24 * cos(t * 0.24) + bass * 0.25, b = 1.55 + 0.25 * sin(t * 0.34);
    ctx.translate(w / 2, h / 2);
    const scale = min(w, h) * 0.22;
    ctx.globalCompositeOperation = "lighter";
    for (let group = 0; group < 8; group++) {
      ctx.fillStyle = hue(168 + group * 16, 12);
      for (let i = 0; i < 3500; i++) {
        [x, y] = [sin(a * y) - 0.94 * cos(a * x), sin(b * x) + 0.82 * cos(b * y)];
        ctx.fillRect(x * scale, y * scale, 1.2, 1.2);
      }
    }
  }
  function life({ ctx, w, h, t, state, density, hits, driven }) {
    const size = Math.max(4, Math.round(h / (74 * Math.sqrt(density))));
    const cols = Math.ceil(w / size), rows = Math.ceil(h / size);
    if (state.cols !== cols || state.rows !== rows) {
      state.cols = cols;
      state.rows = rows;
      state.grid = Uint8Array.from({ length: cols * rows }, (_, i) => sin(i * 17.214 + cos(i * 2.353) * 44) > 0.59 ? 1 : 0);
      state.next = new Uint8Array(cols * rows);
      state.generation = 0;
    }
    const { grid, next } = state;
    if (driven && state.hit !== hits) {
      state.hit = hits;
      const seed = hits * 1399 % grid.length;
      for (let i = 0; i < 32; i++) grid[(seed + i % 8 + floor(i / 8) * cols) % grid.length] = Number(i % 3 !== 1);
    }
    const generation = floor(t * 6);
    if (state.generation !== generation) {
      state.generation = generation;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        let near = 0;
        for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
          if (j || k) near += Number(grid[(y + j + rows) % rows * cols + (x + k + cols) % cols] > 0);
        }
        const i = y * cols + x;
        next[i] = near === 3 || near === 2 && grid[i] ? min(255, grid[i] + 1) : 0;
      }
      grid.set(next);
    }
    const tones = ["#ebfcff", "#71faff", "#06ccbc", "#6566ff", "#cf72ff"];
    for (let i = 0; i < grid.length; i++) if (grid[i]) {
      ctx.fillStyle = tones[Math.min(4, grid[i] - 1)];
      ctx.fillRect(i % cols * size, floor(i / cols) * size, size - 1, size - 1);
    }
  }
  function rotations(pattern) {
    let cells = [];
    pattern.split("/").forEach((row, y) => {
      [...row].forEach((mark, x) => {
        if (mark === "#") cells.push([x, y]);
      });
    });
    const shapes = [];
    for (let turn = 0; turn < 4; turn++) {
      const width = 1 + max(...cells.map(([x]) => x));
      const height = 1 + max(...cells.map(([, y]) => y));
      shapes.push({ cells, width, height });
      cells = cells.map(([x, y]) => [height - 1 - y, x]);
    }
    return shapes;
  }
  var pieces = ["####", "##/##", "###/.#.", ".##/##.", "##./.##", "#../###", "..#/###"].map(rotations);
  var blockColors = ["#11dfe9", "#ffda55", "#9f68ff", "#44ea8b", "#ff448a", "#328aff", "#ff9446"];
  function fits(board, cells, x, y) {
    return cells.every(([dx, dy]) => y + dy < 0 || board[y + dy]?.[x + dx] === 0);
  }
  function clearRows(board) {
    const remaining = board.filter((row) => row.includes(0));
    while (remaining.length < board.length) remaining.unshift(new Uint8Array(board[0].length));
    return remaining;
  }
  function nextBlock(game) {
    const { board, cols, rows } = game;
    if (!game.bag.length) {
      game.bag = pieces.map((_, i) => i);
      for (let i = game.bag.length - 1; i > 0; i--) {
        const j = floor(Math.random() * (i + 1));
        [game.bag[i], game.bag[j]] = [game.bag[j], game.bag[i]];
      }
    }
    const type = game.bag.pop();
    let best = -Infinity;
    for (const { cells, width, height } of pieces[type]) {
      for (let x = 0; x <= cols - width; x++) {
        let y = -height;
        while (fits(board, cells, x, y + 1)) y++;
        if (y < 0) continue;
        for (const [dx, dy] of cells) board[y + dy][x + dx] = type + 1;
        let score = 0;
        for (let j = y; j < y + height; j++) {
          if (!board[j].includes(0)) score += 100;
        }
        let previous;
        for (let i = 0; i < cols; i++) {
          let top = 0;
          while (top < rows && !board[top][i]) top++;
          if (previous !== void 0) score -= abs(previous - top);
          previous = top;
          score += top;
          for (let j = top + 1; j < rows; j++) if (!board[j][i]) score -= 12;
        }
        for (const [dx, dy] of cells) board[y + dy][x + dx] = 0;
        if (score > best) {
          best = score;
          game.active = { cells, x, y: -height, target: y, color: type + 1 };
        }
      }
    }
    if (!game.active) {
      for (const row of board) row.fill(0);
      game.bag.push(type);
      nextBlock(game);
    }
  }
  function stepBlocks(game) {
    if (game.flash) {
      if (--game.flash) return;
      game.board = clearRows(game.board);
      nextBlock(game);
      return;
    }
    const piece = game.active;
    if (piece.y < piece.target) {
      piece.y++;
      return;
    }
    for (const [dx, dy] of piece.cells) game.board[piece.y + dy][piece.x + dx] = piece.color;
    game.active = null;
    if (game.board.some((row) => !row.includes(0))) game.flash = 3;
    else nextBlock(game);
  }
  function createBoard(cols, rows) {
    const game = { cols, rows, board: Array.from({ length: rows }, () => new Uint8Array(cols)), bag: [], flash: 0 };
    nextBlock(game);
    return game;
  }
  function blocks({ ctx, w, h, t, hits, driven, state, density }) {
    const rows = max(8, Math.round(14 * Math.sqrt(density)));
    const cols = max(4, Math.round(w * rows / h));
    const size = min(w / cols, h / rows);
    if (state.game?.cols !== cols || state.game.rows !== rows) {
      state.game = createBoard(cols, rows);
      state.progress = 0;
      for (let n = 0; n < Math.ceil(cols * 0.75); n++) {
        do {
          stepBlocks(state.game);
        } while (state.game.active?.y >= 0);
      }
    }
    const game = state.game;
    state.progress += min(0.25, max(0, t - (state.previous ?? t))) * rows * (driven ? 1.2 : 2);
    state.previous = t;
    if (driven && hits && state.hit !== hits && game.active) {
      state.progress = game.active.target - game.active.y + 1;
    }
    state.hit = hits;
    while (state.progress >= 1) {
      stepBlocks(game);
      state.progress--;
    }
    const tile = (x, y, tint) => {
      const glass = ctx.createLinearGradient(x, y, x + size * 0.38, y + size);
      glass.addColorStop(0, "#fff");
      glass.addColorStop(0.15, tint);
      glass.addColorStop(0.75, tint);
      glass.addColorStop(1, "#14143b");
      ctx.fillStyle = glass;
      ctx.strokeStyle = tint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, Math.max(0.5, size - 2), Math.max(0.5, size - 2), size * 0.14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#07143963";
      ctx.fillRect(x + 0.19 * size, y + 0.26 * size, size * 0.62, size * 0.58);
    };
    ctx.translate((w - cols * size) / 2, h - rows * size);
    game.board.forEach((row, y) => {
      const flash = game.flash && !row.includes(0);
      row.forEach((color, x) => {
        if (color) tile(x * size, y * size, flash ? "#efffff" : blockColors[color - 1]);
      });
    });
    const piece = game.active;
    if (piece) {
      const y = min(piece.target, piece.y + state.progress);
      for (const [dx, dy] of piece.cells) tile((piece.x + dx) * size, (y + dy) * size, blockColors[piece.color - 1]);
    }
  }
  var drawings = {
    "pipes": pipes,
    "bouncing-curves": curves,
    "scrolling-text": marquee,
    "wireframe": mesh,
    "bouncing-logo": emblem,
    "falling-blocks": blocks,
    "game-of-life": life,
    "looping-curves": loops,
    "strange-attractors": attractor
  };
  function createDrawing(gl, slug) {
    const paint = drawings[slug];
    const sheet = document.createElement("canvas"), ctx = sheet.getContext("2d", { alpha: false });
    const texture = gl.createTexture(), state = {};
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return {
      draw(picture, bands, hits, driven, felt) {
        const { engine, elapsed, flow } = picture;
        const scale = min(1, 1024 / gl.canvas.width, 768 / gl.canvas.height);
        const w = max(1, Math.round(gl.canvas.width * scale)), h = max(1, Math.round(gl.canvas.height * scale));
        const resized = sheet.width !== w || sheet.height !== h;
        if (resized) {
          sheet.width = w;
          sheet.height = h;
        }
        ctx.save();
        ctx.fillStyle = "#040618";
        ctx.fillRect(0, 0, w, h);
        const [bass, mid, treble, beat] = felt;
        const time = (elapsed + flow) / 3.5;
        const frame = {
          ctx,
          w,
          h,
          t: time,
          state,
          density: engine.density,
          text: engine.text,
          bands,
          hits,
          driven,
          bass,
          mid,
          treble,
          beat
        };
        paint(frame);
        ctx.restore();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        if (!state.uploaded || resized) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
          state.uploaded = true;
        } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      },
      destroy() {
        gl.deleteTexture(texture);
      }
    };
  }

  // js/audio.js
  var BANDS = { bass: [25, 160], mid: [160, 2200], treble: [2200, 11e3] };
  var clamp01 = (value) => Math.min(1, Math.max(0, Number(value) || 0));
  var SILENCE = Object.freeze({ bass: 0, mid: 0, treble: 0, level: 0, beat: 0 });
  function createMomentFinder() {
    const WEIGHTS = [1, 0.8, 0.7];
    const now = [0, 0, 0], recent = [0, 0, 0];
    let heard = 0, silent = 0, since = 0, held = 0, usualBass = 0, bassAway = 0, strongest = 0, last = 0;
    return function find(raw, dt) {
      const ease3 = (seconds) => 1 - Math.exp(-dt / seconds);
      raw.forEach((value, index) => {
        now[index] += (value - now[index]) * ease3(value > now[index] ? 0.05 : 0.7);
      });
      silent = now[0] + now[1] + now[2] < 0.06 ? silent + dt : 0;
      if (silent > 1.5) heard = strongest = usualBass = bassAway = held = 0;
      heard += dt;
      since += dt;
      let lift = 0;
      now.forEach((value, index) => {
        lift += WEIGHTS[index] * (value - recent[index]);
        recent[index] += (value - recent[index]) * ease3(Math.min(5, Math.max(0.1, heard / 2)));
      });
      usualBass = Math.max(usualBass * Math.exp(-dt / 240), usualBass + (now[0] - usualBass) * ease3(3));
      if (heard > 4) strongest = Math.max(lift, strongest * Math.exp(-dt / 30));
      let needed = Math.max(0.17, strongest * 0.65), drop = false;
      if (now[0] < usualBass * 0.85) {
        needed *= 2.2;
        bassAway = Math.min(4, bassAway + dt);
      } else {
        drop = bassAway > 1.5;
        if (drop) needed *= 0.6;
        bassAway = Math.max(0, bassAway - dt * 2);
      }
      held = lift > needed ? held + dt * Math.min(3, lift / needed) : Math.max(0, held - dt * 2);
      const rested = since > 8 || since > 3 && (drop || lift > last * 1.8);
      if (held <= 0.25 || heard <= 5 || !rested) return false;
      since = held = 0;
      last = lift;
      return true;
    };
  }
  function createLevelTracker() {
    const peaks = { bass: 0.25, mid: 0.2, treble: 0.12 };
    const levels = { ...SILENCE };
    let average = 0, previous = 0, sinceBeat = 1, beats = 0, moments = 0;
    const findMoment = createMomentFinder();
    return {
      get levels() {
        return { ...levels };
      },
      get beats() {
        return beats;
      },
      get moments() {
        return moments;
      },
      update(bins, hertzPerBin, seconds) {
        const dt = Math.min(0.1, Math.max(1e-3, seconds));
        const heights = [];
        for (const [name, [low, high]] of Object.entries(BANDS)) {
          const first = Math.max(1, Math.floor(low / hertzPerBin));
          const last = Math.min(bins.length - 1, Math.max(first, Math.ceil(high / hertzPerBin)));
          let sum = 0;
          for (let index = first; index <= last; index++) sum += bins[index];
          const raw = last >= first ? sum / ((last - first + 1) * 255) : 0;
          heights.push(raw);
          peaks[name] = Math.max(raw, peaks[name] * Math.exp(-dt / 9), 0.06);
          const target = raw < 0.02 ? 0 : clamp01((raw / peaks[name] - 0.25) / 0.75) ** 1.4;
          levels[name] += (target - levels[name]) * (1 - Math.exp(-dt * (target > levels[name] ? 26 : 7)));
          if (levels[name] < 2e-3) levels[name] = 0;
        }
        levels.level = levels.bass * 0.5 + levels.mid * 0.3 + levels.treble * 0.2;
        const [rawBass] = heights;
        if (findMoment(heights, dt)) moments++;
        sinceBeat += dt;
        if (rawBass > 0.08 && rawBass > previous && rawBass > average * 1.22 + 0.015 && sinceBeat > 0.22) {
          levels.beat = 1;
          sinceBeat = 0;
          beats++;
        } else levels.beat = levels.beat * Math.exp(-dt * 7) < 4e-3 ? 0 : levels.beat * Math.exp(-dt * 7);
        previous = rawBass;
        average += (rawBass - average) * (1 - Math.exp(-dt * 5));
        return levels;
      }
    };
  }
  var elementRoutes = /* @__PURE__ */ new WeakMap();
  var sharedContext = null;
  function audioContext() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) throw new Error("Web Audio is unavailable in this browser.");
    if (!sharedContext || sharedContext.state === "closed") sharedContext = new Context();
    return sharedContext;
  }
  function createAudioInput(input) {
    const source = typeof input === "string" ? document.querySelector(input) : input;
    if (!source) throw new TypeError("connectAudio() could not find that audio source.");
    const tracker = createLevelTracker();
    let analyser, release = () => {
    }, element = null;
    const isAnalyser = typeof AnalyserNode !== "undefined" && source instanceof AnalyserNode;
    if (isAnalyser) analyser = source;
    else {
      const isElement2 = typeof HTMLMediaElement !== "undefined" && source instanceof HTMLMediaElement;
      const isStream = typeof MediaStream !== "undefined" && source instanceof MediaStream;
      const isNode = typeof AudioNode !== "undefined" && source instanceof AudioNode;
      if (!isElement2 && !isStream && !isNode) throw new TypeError("connectAudio() needs an audio or video element, a MediaStream, an AudioNode or an AnalyserNode.");
      let node = source;
      if (isElement2) {
        element = source;
        node = elementRoutes.get(source);
        if (!node) {
          node = audioContext().createMediaElementSource(source);
          node.connect(node.context.destination);
          elementRoutes.set(source, node);
        }
      } else if (isStream) node = audioContext().createMediaStreamSource(source);
      analyser = node.context.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.55;
      node.connect(analyser);
      release = () => {
        try {
          node.disconnect(analyser);
        } catch {
        }
      };
    }
    const context = analyser.context;
    const wake = () => {
      if (context.state === "suspended") context.resume?.().catch(() => {
      });
    };
    element?.addEventListener("play", wake);
    wake();
    let meter, samples, detailed;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    function sampleScope() {
      if (!meter) {
        meter = context.createAnalyser();
        meter.fftSize = 4096;
        meter.smoothingTimeConstant = 0.35;
        analyser.connect(meter);
        detailed = new Uint8Array(meter.frequencyBinCount);
        samples = new Float32Array(meter.fftSize);
      }
      meter.getByteFrequencyData(detailed);
      meter.getFloatTimeDomainData(samples);
      return { bins: detailed, hz: context.sampleRate / meter.fftSize, waveform: samples };
    }
    return {
      sampleScope,
      get paused() {
        return !!element?.paused || context.state !== "running";
      },
      read(seconds) {
        analyser.getByteFrequencyData(bins);
        return tracker.update(bins, context.sampleRate / analyser.fftSize, seconds);
      },
      get beats() {
        return tracker.beats;
      },
      get moments() {
        return tracker.moments;
      },
      destroy() {
        if (meter) analyser.disconnect(meter);
        element?.removeEventListener("play", wake);
        release();
      }
    };
  }

  // js/color-cycle.js
  var CYCLE_STYLES = Object.freeze(["tug", "center", "fade"]);
  var DEFAULTS = { colors: ["random"], every: [3, 10], beats: 0, moments: false, style: "tug", order: "sequence", duration: 800 };
  var SHORTEST = 1 / 3;
  var within = (value) => Array.isArray(value) ? value[0] + Math.random() * (value[1] - value[0]) : value;
  var clamp2 = (value, low, high) => Math.min(high, Math.max(low, value));
  var ease = (t) => t * t * (3 - 2 * t);
  var toHex = (parts) => `#${parts.map((part) => Math.round(clamp2(part, 0, 1) * 255).toString(16).padStart(2, "0")).join("")}`;
  var toParts = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  var toward = (hex, goal, share) => toHex(toParts(hex).map((part) => part + (goal - part) * share));
  function hue2(turn, strength, lightness) {
    const reach = strength * Math.min(lightness, 1 - lightness), at = (step) => {
      const place = (step + turn * 12) % 12;
      return lightness - reach * Math.max(-1, Math.min(place - 3, 9 - place, 1));
    };
    return toHex([at(0), at(8), at(4)]);
  }
  function mixed(entry, hueNow) {
    if (entry === "random") {
      const turn = (hueNow.value + 0.22 + Math.random() * 0.56) % 1;
      hueNow.value = turn;
      return { custom: true, colors: [hue2(turn, 0.7, 0.08), hue2((turn + Math.random() * 0.1) % 1, 0.85, 0.48), hue2((turn + 0.08 + Math.random() * 0.12) % 1, 0.95, 0.8)] };
    }
    if (typeof entry === "string" && !entry.startsWith("#")) return { custom: COLOR_PRESETS[entry].custom, colors: [...COLOR_PRESETS[entry].colors] };
    const list = [entry].flat();
    return { custom: true, colors: list.length === 1 ? [toward(list[0], 0, 0.88), list[0], toward(list[0], 1, 0.65)] : [...list] };
  }
  var same = (one, two) => one.custom === two.custom && (!one.custom || one.colors.join() === two.colors.join());
  function createColorCycle(request, own, start2) {
    const wanted = { ...DEFAULTS, ...request === true ? {} : request }, tug = wanted.style === "tug", hueNow = { value: Math.random() };
    if (request.beats && request.every === void 0) wanted.every = DEFAULTS.every;
    const list = wanted.colors.length === 1 && wanted.colors[0] !== "random" ? [null, ...wanted.colors] : wanted.colors;
    let place = 0;
    const entry = (index) => list[index] === null ? own : mixed(list[index], hueNow);
    function next(beside) {
      if (wanted.order === "shuffle") {
        const others = list.map((_, index) => index).filter((index) => index !== place);
        place = others.length ? others[Math.floor(Math.random() * others.length)] : place;
      } else place = (place + 1) % list.length;
      for (let tries = 0; tries < list.length; tries++) {
        const found = entry(place);
        if (!same(found, beside)) return found;
        place = (place + 1) % list.length;
      }
      return entry(place);
    }
    const sides = [start2 || (list[0] === "random" ? own : entry(0)), null];
    sides[1] = start2 && list[0] !== null && !same(entry(0), start2) ? entry(0) : next(sides[0]);
    let pull = -1, speed = 0, surge = 0, champion = 0, streak = 0, mean = 0;
    let progress = 0, running = false;
    let angle = Math.random() * 6.28, clock = 0, since = SHORTEST, wait = 0, seconds = 0, beatGoal = 0, lastBeat = null, lastMoment = null, ending = 0, done = false;
    function plan() {
      wait = 0;
      seconds = Math.max(SHORTEST, within(wanted.every) || Infinity);
      beatGoal = Math.round(within(wanted.beats));
    }
    plan();
    function isDue(step, { beats, moments, listening }) {
      if (lastBeat === null || beats < lastBeat) lastBeat = beats;
      if (lastMoment === null || moments < lastMoment) lastMoment = moments;
      wait += step;
      since += step;
      const due = wanted.moments && moments > lastMoment || (beatGoal && listening ? beats - lastBeat >= beatGoal : wait >= seconds);
      if (!due || since < SHORTEST || running || surge) return false;
      lastBeat = beats;
      lastMoment = moments;
      since = 0;
      plan();
      return true;
    }
    function pullRope(step, { bass, treble, listening }) {
      const length = Math.max(0.15, wanted.duration / 1e3);
      if (surge) {
        pull = clamp2(pull + surge * step * 2 / length, -1, 1);
        speed = 0;
        if (pull !== surge) return;
        const winner = surge > 0 ? 1 : 0;
        surge = 0;
        streak = winner === champion ? streak + 1 : 1;
        champion = winner;
        if (ending === 2) {
          done = true;
          return;
        }
        sides[1 - winner] = ending ? own : next(sides[winner]);
        angle = Math.random() * 6.28;
        if (ending) {
          ending = 2;
          surge = winner ? -1 : 1;
        }
        return;
      }
      let goal;
      if (listening && (bass || treble)) {
        const lead = bass - treble;
        mean += (lead - mean) * Math.min(1, step / 3);
        goal = clamp2((lead - mean) * 2.2, -0.8, 0.8);
      } else goal = 0.34 * Math.sin(clock * 2.3) + 0.26 * Math.sin(clock * 3.7 + 1.3) + 0.16 * Math.sin(clock * 0.9 + 4);
      speed += ((goal - pull) * 34 - speed * 8) * step;
      pull = clamp2(pull + speed * step, -0.99, 0.99);
    }
    return {
      get done() {
        return done;
      },
      get sides() {
        return sides;
      },
      /** What covers most of the picture. */
      get main() {
        return sides[tug ? pull > 0 ? 1 : 0 : progress > 0.5 ? 1 : 0];
      },
      /** For the shaders: style (0 is one colour set), how far, time and direction. */
      get front() {
        return tug ? [3, pull, clock, angle] : [wanted.style === "center" ? 2 : 1, wanted.style === "center" ? progress : ease(progress), clock, angle];
      },
      /** Go back to the background's own colours and finish. */
      end(home) {
        own = home;
        ending || (ending = 1);
        if (tug && !surge) surge = pull > 0 ? 1 : -1;
      },
      /** Move on. `heard` has bass, treble (0 to 1), beats, moments and listening. */
      advance(step, heard) {
        if (done) return;
        clock += step;
        const due = !ending && isDue(step, heard);
        if (tug) {
          if (due) {
            surge = pull > 0 ? 1 : -1;
            if (streak >= 2 && (surge > 0 ? 1 : 0) === champion) surge = -surge;
          }
          pullRope(step, heard);
          return;
        }
        if (due) running = true;
        if (ending === 1 && !running) {
          sides[1] = own;
          running = true;
          ending = 2;
        }
        if (!running) return;
        progress = wanted.duration ? Math.min(1, progress + step * 1e3 / wanted.duration) : 1;
        if (progress < 1) return;
        running = false;
        progress = 0;
        sides[0] = sides[1];
        if (ending === 2) {
          done = true;
          return;
        }
        sides[1] = next(sides[0]);
      }
    };
  }

  // js/backdrop.js
  var VIDEO_FILE = /^data:video\/|\.(mp4|m4v|webm|ogv|mov)([?#]|$)/i;
  var LONGHANDS = ["background-color", "background-image", "background-size", "background-position", "background-repeat", "background-origin", "background-clip", "background-blend-mode"];
  var FITS = ["cover", "contain", "fill"];
  var isElement = (value) => value instanceof HTMLImageElement || value instanceof HTMLVideoElement || value instanceof HTMLCanvasElement;
  function readBackground(value) {
    if (value === void 0 || value === null || value === "") return null;
    if (value === "target" || value === "none") return { kind: value };
    if (isElement(value)) return { kind: "element", source: value, fit: "cover", position: "center" };
    if (typeof value === "object") {
      const own = readBackground(value.source);
      if (!own || own.kind === "target" || own.kind === "none") throw new TypeError("A background object needs a source: a file address, a CSS background, or an image, video or canvas element.");
      if (value.fit !== void 0 && !FITS.includes(value.fit)) throw new RangeError(`Unknown fit "${value.fit}". Choose ${FITS.join(", ")}.`);
      return own.kind === "css" ? own : { ...own, fit: value.fit || "cover", position: String(value.position ?? "center") };
    }
    const text = String(value).trim();
    if (CSS.supports("background", text)) return { kind: "css", css: text };
    return { kind: "file", source: text, fit: "cover", position: "center" };
  }
  function ownBackground(element) {
    const read = (item) => {
      const style = getComputedStyle(item);
      return Object.fromEntries(LONGHANDS.map((name) => [name, style.getPropertyValue(name)]));
    };
    const own = read(element);
    return element === document.body && isEmpty(own) ? read(document.documentElement) : own;
  }
  var isClear = (color) => color === "transparent" || /^rgba\(.*, 0\)$/.test(color);
  var isEmpty = (style) => style["background-image"] === "none" && isClear(style["background-color"]);
  function readPosition(text) {
    const names = { left: [0, null], right: [1, null], top: [null, 0], bottom: [null, 1] }, found = [null, null];
    for (const word of text.toLowerCase().split(/\s+/)) {
      if (names[word]) names[word].forEach((share, axis) => {
        if (share !== null) found[axis] = share;
      });
      else {
        const axis = found[0] === null ? 0 : 1;
        found[axis] = word.endsWith("%") ? Math.min(1, Math.max(0, parseFloat(word) / 100)) || 0 : 0.5;
      }
    }
    return found.map((share) => share ?? 0.5);
  }
  function fitBox(fit, position, width, height, boxWidth, boxHeight) {
    if (fit === "fill") return [0, 0, boxWidth, boxHeight];
    const size = Math[fit === "contain" ? "min" : "max"](boxWidth / width, boxHeight / height), [x, y] = readPosition(position);
    return [(boxWidth - width * size) * x, (boxHeight - height * size) * y, width * size, height * size];
  }
  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`${String(source).slice(0, 80)} could not be read`));
      image.src = source;
    });
  }
  async function dataAddress(address) {
    if (address.startsWith("data:")) return address;
    const response = await fetch(address);
    if (!response.ok) throw new Error(`${address} answered ${response.status}`);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
  async function paintCss(style, cssWidth, cssHeight, width, height, files) {
    let images = style["background-image"];
    for (const [whole, , address] of images.matchAll(/url\((["']?)(.*?)\1\)/g)) {
      if (!files.has(address)) files.set(address, await dataAddress(address));
      images = images.replace(whole, `url("${files.get(address)}")`);
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const box = document.createElement("div");
    for (const name of LONGHANDS) box.style.setProperty(name, name === "background-image" ? images : style[name]);
    box.style.width = `${cssWidth}px`;
    box.style.height = `${cssHeight}px`;
    const markup = new XMLSerializer().serializeToString(box);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${cssWidth} ${cssHeight}"><foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
    context.drawImage(await loadImage(`data:image/svg+xml,${encodeURIComponent(svg)}`), 0, 0, width, height);
    try {
      context.getImageData(0, 0, 1, 1);
      return canvas;
    } catch {
    }
    if (/gradient\(/.test(images)) throw new Error("this browser cannot read a CSS gradient");
    const plain = document.createElement("canvas");
    plain.width = width;
    plain.height = height;
    const pen = plain.getContext("2d");
    pen.fillStyle = style["background-color"];
    pen.fillRect(0, 0, width, height);
    const [first] = [...images.matchAll(/url\("(.*?)"\)/g)];
    if (first) {
      const image = await loadImage(first[1]);
      pen.drawImage(image, ...fitBox(style["background-size"].startsWith("contain") ? "contain" : "cover", style["background-position"].split(",")[0], image.naturalWidth, image.naturalHeight, width, height));
    }
    return plain;
  }
  function createBackdrop({ gl, target, warn, redraw }) {
    let key = null, current = null, image = null, live = null, texture = null, stamp = -1, turn = 0, problem = false, timer = 0, painted = "";
    const files = /* @__PURE__ */ new Map();
    function upload(source) {
      texture ?? (texture = gl.createTexture());
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      } finally {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      }
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    function fail(error) {
      problem = true;
      image = null;
      closeVideo();
      warn(`the background could not be used: ${error.message}. A file from another website needs that site's permission (CORS). The layers carry on without it`);
      redraw();
    }
    function closeVideo() {
      if (live?.ours) {
        live.element.pause();
        live.element.removeAttribute("src");
        live.element.load();
      }
      live = null;
    }
    function openVideo(source, wanted) {
      const video = document.createElement("video");
      Object.assign(video, { muted: true, defaultMuted: true, loop: true, playsInline: true, crossOrigin: "anonymous", preload: "auto" });
      const mine = turn;
      video.addEventListener("loadeddata", () => {
        if (mine === turn) redraw();
      });
      video.addEventListener("error", () => {
        if (mine === turn) fail(new Error(`${String(source).slice(0, 80)} could not be read`));
      });
      video.src = source;
      live = { element: video, ours: true, ...wanted };
      if (playing) video.play().catch(() => {
      });
    }
    let playing = true;
    async function paint(size) {
      const mine = ++turn, wanted = current;
      try {
        let next = null;
        if (wanted.style) next = isEmpty(wanted.style) ? null : await paintCss(wanted.style, size.cssWidth, size.cssHeight, size.width, size.height, files);
        else {
          let picture = wanted.source;
          if (typeof picture === "string") {
            try {
              picture = files.get(picture) || await loadImage(picture);
              files.set(wanted.source, picture);
            } catch (error) {
              if (mine !== turn) return;
              openVideo(wanted.source, wanted);
              return;
            }
          } else if (!picture.complete || !picture.naturalWidth) await picture.decode();
          next = document.createElement("canvas");
          next.width = size.width;
          next.height = size.height;
          const context = next.getContext("2d");
          context.drawImage(picture, ...fitBox(wanted.fit, wanted.position, picture.naturalWidth, picture.naturalHeight, size.width, size.height));
          context.getImageData(0, 0, 1, 1);
        }
        if (mine !== turn) return;
        image = next;
        stamp = -1;
        redraw();
      } catch (error) {
        if (mine === turn) fail(error);
      }
    }
    return {
      /** CSS that cannot be read is still shown behind the canvas by the browser. */
      get behind() {
        return problem && Boolean(current?.style);
      },
      /** Whether it moves by itself, so the picture has to be drawn again and again. */
      get live() {
        return Boolean(live && !problem && (live.element instanceof HTMLCanvasElement || !live.element.paused));
      },
      /** Choose what to show. `wanted` is null, or what readBackground() returned with `style` for CSS. */
      show(wanted, size) {
        const name = wanted && (wanted.style ? JSON.stringify(wanted.style) : [wanted.source, wanted.fit, wanted.position]);
        const same2 = wanted && key && (Array.isArray(name) && Array.isArray(key) ? name.every((part, index) => part === key[index]) : name === key);
        const area = `${size.cssWidth} ${size.cssHeight} ${size.width} ${size.height}`;
        if (same2) {
          if (area !== painted && !live && !problem) {
            painted = area;
            clearTimeout(timer);
            timer = setTimeout(() => paint(size), 120);
          }
          return;
        }
        turn++;
        clearTimeout(timer);
        closeVideo();
        image = null;
        problem = false;
        stamp = -1;
        key = name;
        current = wanted;
        painted = area;
        if (!wanted) {
          files.clear();
          return;
        }
        const { source } = wanted;
        if (source instanceof HTMLVideoElement || source instanceof HTMLCanvasElement) live = { element: source, ours: false, ...wanted };
        else if (typeof source === "string" && VIDEO_FILE.test(source)) openVideo(source, wanted);
        else paint(size);
      },
      /** The backdrop as a picture for the compositor, or null while there is none. `release` it afterwards. */
      picture(compositor) {
        if (problem || !gl) return null;
        if (live) {
          const { element } = live, video = element instanceof HTMLVideoElement;
          const width = video ? element.videoWidth : element.width, height = video ? element.videoHeight : element.height;
          if (!width || !height || video && element.readyState < 2) return null;
          try {
            if (!video || stamp !== element.currentTime || !texture) {
              upload(element);
              stamp = video ? element.currentTime : 0;
            }
          } catch (error) {
            queueMicrotask(() => fail(error));
            return null;
          }
          const target2 = compositor.acquire(), { width: w, height: h } = gl.canvas;
          const [left, top, wide, high] = fitBox(live.fit, live.position, width, height, w, h);
          compositor.place({ texture }, [w / wide, h / high, -left / wide, 1 - (h - top) / high], target2);
          return target2;
        }
        if (!image) return null;
        if (stamp !== 1) {
          upload(image);
          stamp = 1;
        }
        return { texture, shared: true };
      },
      play() {
        playing = true;
        if (live?.ours) live.element.play().catch(() => {
        });
      },
      pause() {
        playing = false;
        if (live?.ours) live.element.pause();
      },
      /** The graphics context is gone, and the texture with it. */
      forget() {
        texture = null;
        stamp = -1;
      },
      destroy() {
        turn++;
        clearTimeout(timer);
        closeVideo();
        if (texture) gl.deleteTexture(texture);
        texture = image = null;
        files.clear();
      }
    };
  }

  // js/page-morph.js
  var SVG = "http://www.w3.org/2000/svg";
  var TARGET_FPS = 60;
  var NOISE = 2;
  var CHECK_SECONDS = 3;
  var WARM_UP = 1;
  var STUCK_FPS = 12;
  var canBendPage = () => CSS.supports("backdrop-filter", "url(#a)") && Boolean(navigator.userAgentData?.brands?.some(({ brand }) => /Chromium/.test(brand)));
  function createSpeedGuard(stepped) {
    let level = 0, start2 = null, warm = false, frames = 0, passed = false, slow = 0;
    const begin = (now) => {
      start2 = now;
      frames = 0;
    };
    return {
      get level() {
        return level;
      },
      /** Forget the frames so far, for example after the tab was hidden. */
      restart() {
        start2 = null;
        warm = false;
      },
      frame(now) {
        if (level === 2) return;
        if (start2 === null) {
          begin(now);
          return;
        }
        const seconds = (now - start2) / 1e3;
        if (!warm) {
          if (seconds > WARM_UP) {
            warm = true;
            begin(now);
          }
          return;
        }
        frames++;
        const fps = frames / seconds, stuck = seconds >= 1 && fps < STUCK_FPS;
        if (seconds < CHECK_SECONDS && !stuck) return;
        begin(now);
        if (fps >= TARGET_FPS - NOISE) {
          passed = true;
          slow = 0;
          return;
        }
        if (passed && !stuck && ++slow < 2) return;
        level++;
        start2 = null;
        warm = passed = false;
        slow = 0;
        stepped(level, fps);
      }
    };
  }
  function imageFile(pixels, width, height) {
    const head = new DataView(new ArrayBuffer(54));
    head.setUint16(0, 16973);
    head.setUint32(2, 54 + pixels.length, true);
    head.setUint32(10, 54, true);
    head.setUint32(14, 40, true);
    head.setInt32(18, width, true);
    head.setInt32(22, height, true);
    head.setUint16(26, 1, true);
    head.setUint16(28, 32, true);
    head.setUint32(34, pixels.length, true);
    return new Blob([head.buffer, pixels], { type: "image/bmp" });
  }
  var made = 0;
  function createPageMorph({ gl, host, fixed, warn }) {
    let parts = null, target = null, buffer = null, busy = false, turn = 0, address = null;
    const guard = createSpeedGuard((level, fps) => {
      const got = `averaged ${fps.toFixed(0)} fps, target ${TARGET_FPS}`;
      warn(level === 1 ? `performance reduced: the map that bends the page dropped from a quarter to an eighth of the window (${got})` : `performance reduced: bending the page is off, because it was still too slow (${got}). Everything else carries on`);
      if (level === 2) remove();
    });
    const make = (name, values) => {
      const element = document.createElementNS(SVG, name);
      for (const [key, value] of Object.entries(values)) element.setAttribute(key, value);
      return element;
    };
    function build() {
      const id = `grand-backgrounds-bend-${++made}`;
      const svg = make("svg", { width: 0, height: 0, "aria-hidden": "true" });
      svg.style.cssText = "position:absolute;width:0;height:0;pointer-events:none";
      const filter = make("filter", { id, x: 0, y: 0, width: "100%", height: "100%", "color-interpolation-filters": "sRGB" });
      const image = make("feImage", { x: 0, y: 0, preserveAspectRatio: "none", result: "map" });
      const move = make("feDisplacementMap", { in: "SourceGraphic", in2: "map", xChannelSelector: "R", yChannelSelector: "G", scale: 0 });
      filter.append(image, move);
      svg.append(filter);
      const glass = document.createElement("div");
      glass.setAttribute("aria-hidden", "true");
      glass.dataset.grandBackgrounds = "bend";
      glass.style.cssText = `position:${fixed ? "fixed" : "absolute"};inset:0;pointer-events:none;z-index:2147482999;opacity:0;backdrop-filter:url(#${id})`;
      host.append(svg, glass);
      parts = { svg, image, move, glass };
    }
    function remove() {
      turn++;
      busy = false;
      if (parts) {
        parts.svg.remove();
        parts.glass.remove();
        parts = null;
      }
      if (address) URL.revokeObjectURL(address);
      address = null;
    }
    function room(width, height) {
      if (target?.width === width && target.height === height) return;
      if (target) {
        gl.deleteFramebuffer(target.framebuffer);
        gl.deleteTexture(target.texture);
      }
      target = { texture: gl.createTexture(), framebuffer: gl.createFramebuffer(), width, height };
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    async function present(pixels, width, height, mine, size) {
      const next = URL.createObjectURL(imageFile(pixels, width, height)), picture = new Image();
      picture.src = next;
      try {
        await picture.decode();
      } catch {
      }
      if (mine !== turn || !parts) {
        URL.revokeObjectURL(next);
        return;
      }
      parts.image.setAttribute("width", size.cssWidth);
      parts.image.setAttribute("height", size.cssHeight);
      parts.image.setAttribute("href", next);
      parts.glass.style.opacity = "1";
      const old = address;
      address = next;
      busy = false;
      if (old) setTimeout(() => URL.revokeObjectURL(old), 200);
    }
    return {
      get active() {
        return guard.level < 2;
      },
      get level() {
        return guard.level;
      },
      guard,
      /** Take a new map from the layer picture `over`, unless one is still on its way. */
      capture(compositor, over, bend, size) {
        if (guard.level === 2) return;
        if (!parts) build();
        parts.move.setAttribute("scale", (2 * MAX_BEND * size.cssHeight * bend).toFixed(2));
        if (busy) return;
        busy = true;
        const mine = turn, share = guard.level ? 8 : 4, ratio = globalThis.devicePixelRatio || 1;
        const width = Math.max(8, Math.round(size.cssWidth * ratio / share)), height = Math.max(8, Math.round(size.cssHeight * ratio / share));
        room(width, height);
        compositor.map(over, target, width, height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
        buffer ?? (buffer = gl.createBuffer());
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
        gl.bufferData(gl.PIXEL_PACK_BUFFER, width * height * 4, gl.STREAM_READ);
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, 0);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (mine !== turn || gl.isContextLost()) {
            if (mine === turn) busy = false;
            return;
          }
          if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) {
            requestAnimationFrame(poll);
            return;
          }
          gl.deleteSync(fence);
          const pixels = new Uint8Array(width * height * 4);
          gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
          gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, pixels);
          gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
          present(pixels, width, height, mine, size);
        };
        requestAnimationFrame(poll);
      },
      forget() {
        turn++;
        busy = false;
        target = buffer = null;
      },
      destroy() {
        remove();
        if (gl.isContextLost()) return;
        if (target) {
          gl.deleteFramebuffer(target.framebuffer);
          gl.deleteTexture(target.texture);
        }
        if (buffer) gl.deleteBuffer(buffer);
        target = buffer = null;
      }
    };
  }

  // js/settings.js
  var FIELDS = Object.freeze({
    transparency: { label: "Transparency", help: "0 is solid and 100 is invisible." },
    morph: { label: "Morph", help: "How strongly this layer bends what is beneath it. 0 bends nothing. It works with every blend." },
    speed: { label: "Speed", help: "0 holds a still frame, 50 is the normal pace and 100 is the fastest." },
    scale: { label: "Scale", help: "Size of the pattern. 50 is the normal size; bigger numbers make it bigger." },
    density: { label: "Density", help: "How many ribbons, rings, stars or cells there are. 50 is normal." },
    distortion: { label: "Distortion", help: "How strongly the pattern itself bends. 0 keeps the clean geometry and 50 is normal." },
    brightness: { label: "Brightness", help: "0 is black and 50 is normal." },
    contrast: { label: "Contrast", help: "0 is flat grey and 50 is normal." },
    pointer: { label: "Pointer", help: "How strongly the pointer disturbs the picture. 0 turns this off, which is the default." }
  });
  var BANDS2 = Object.freeze({ bass: "Bass", mid: "Mids", treble: "Treble" });
  var isHex = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  var GALAXY_LIMITS = Object.freeze({ min: 2, max: 8 });
  var MAX_COLORS = 32;
  var MAX_LAYERS = 6;
  var STORMS = Object.freeze(["off", "light", "steady", "heavy"]);
  var TINTS = Object.freeze(["none", "warm", "cool", "rainbow", "mono"]);
  var PULSES = Object.freeze(["none", "bass", "mid", "treble", "level", "beat"]);
  var MORPH_TYPES = Object.freeze(["auto", "none", "target", "provided", "page"]);
  var POSITIONS = Object.freeze(["behind", "above"]);
  var WEATHER_STYLES = Object.freeze(["rainstorm", "snowstorm", "lightning"]);
  var NAMES = { blend: BLEND_MODES, transition: [...TRANSITIONS, "never"], morphType: MORPH_TYPES, pulse: PULSES, order: ["sequence", "shuffle"] };
  var TRIGGERS = Object.freeze(["every", "beats", "moments"]);
  var SWITCHES = { true: true, 1: true, false: false, 0: false };
  var clamp3 = (value, low, high) => Math.min(high, Math.max(low, value));
  var given = (value) => value !== void 0 && value !== null && value !== "";
  var percent = (value, fallback) => given(value) && Number.isFinite(Number(value)) ? clamp3(Number(value), 0, 100) : fallback;
  function defaultSettings(effect = 0) {
    const { slug, defaults } = getEffect(effect);
    const meter = slug === "spectrum-bars" || slug === "oscilloscope";
    return { ...DEFAULT_SETTINGS, ...meter ? { bass: 50, mid: 50, treble: 50 } : {}, palette: "original", colors: [...COLOR_PRESETS.original.colors], storm: defaults.storm || DEFAULT_SETTINGS.storm, lightning: slug !== "snowstorm" };
  }
  function readSpan(value, low) {
    const list = (Array.isArray(value) ? value : [value]).map(Number);
    if (!list.length || list.length > 2 || !list.every(Number.isFinite)) return void 0;
    const kept = list.map((item) => Math.max(low, item)).sort((one, two) => one - two);
    return kept.length === 1 ? kept[0] : kept;
  }
  function readColorCycle(value, lenient) {
    if (value === "random" || String(value) in SWITCHES) return value === "random" || SWITCHES[value];
    const wrong = (text) => {
      if (!lenient) throw new RangeError(`colorCycle: ${text}`);
    }, source = Array.isArray(value) ? { colors: value } : value, result = {};
    if (typeof source !== "object") {
      wrong('use true, a list of colours or an object such as { every: 5, style: "tug" }.');
      return void 0;
    }
    if (given(source.colors)) {
      const usable = (item) => item === "random" || item !== "custom" && Object.hasOwn(COLOR_PRESETS, item) || isHex(item) || Array.isArray(item) && item.length >= 1 && item.length <= MAX_COLORS && item.every(isHex);
      const list = Array.isArray(source.colors) ? source.colors : [source.colors], known = list.filter(usable).slice(0, MAX_COLORS);
      if (known.length < list.length) wrong(`colors holds palette names (${Object.keys(COLOR_PRESETS).join(", ")}), "random", #RRGGBB colours, or lists of those colours.`);
      if (known.length) result.colors = known.map((item) => Array.isArray(item) ? item.map((hex) => hex.toLowerCase()) : isHex(item) ? item.toLowerCase() : item);
    }
    for (const [key, low] of [["every", SHORTEST], ["beats", 1]]) if (given(source[key]) && Number(source[key]) !== 0) {
      const own = readSpan(source[key], low);
      if (own !== void 0) result[key] = own;
    }
    if (given(source.moments)) result.moments = Boolean(source.moments);
    for (const [key, names] of [["style", CYCLE_STYLES], ["order", NAMES.order]]) if (given(source[key])) {
      if (names.includes(source[key])) result[key] = source[key];
      else wrong(`unknown ${key} "${source[key]}". Choose ${names.join(", ")}.`);
    }
    if (given(source.duration) && Number.isFinite(Number(source.duration))) result.duration = clamp3(Number(source.duration), 0, 6e4);
    return Object.keys(result).length ? result : true;
  }
  function readTriggers(source = {}) {
    const result = {};
    for (const [key, low] of [["every", 1], ["beats", 1]]) if (source[key] === null) result[key] = null;
    else if (source[key] !== void 0) {
      const own = Number(source[key]) === 0 || source[key] === false ? 0 : readSpan(source[key], low);
      if (own !== void 0) result[key] = own;
    }
    if (source.moments === null) result.moments = null;
    else if (source.moments !== void 0) result.moments = Boolean(source.moments);
    return result;
  }
  function readSettings(source = {}, { lenient = false } = {}) {
    const result = {}, put = (key, read) => {
      if (source[key] === null) result[key] = null;
      else if (given(source[key])) {
        const own = read(source[key]);
        if (own !== void 0) result[key] = own;
      }
    };
    for (const key of [...Object.keys(FIELDS), ...Object.keys(BANDS2)]) put(key, (value) => percent(value, void 0));
    for (const [key, names] of Object.entries(NAMES)) put(key, (value) => {
      if (names.includes(value)) return value;
      if (key === "pulse" && value === false) return "none";
      if (!lenient) throw new RangeError(`Unknown ${key} "${value}". Choose ${names.filter((name) => name !== "auto").join(", ")}.`);
    });
    put("transitionDuration", (value) => Number.isFinite(Number(value)) ? clamp3(Number(value), 0, 6e4) : void 0);
    put("text", (value) => typeof value === "string" ? value.slice(0, 256) : void 0);
    put("palette", (value) => value === "custom" || Object.hasOwn(COLOR_PRESETS, value) ? value : void 0);
    put("colors", (value) => Array.isArray(value) && value.length >= 1 && value.length <= MAX_COLORS && value.every(isHex) ? value.map((hex) => hex.toLowerCase()) : void 0);
    put("tint", (value) => TINTS.includes(value) ? value : void 0);
    for (const key of ["galaxyMin", "galaxyMax"]) put(key, (value) => Number.isFinite(Number(value)) ? clamp3(Math.round(Number(value)), GALAXY_LIMITS.min, GALAXY_LIMITS.max) : void 0);
    put("colorCycle", (value) => readColorCycle(value, lenient));
    put("storm", (value) => STORMS.includes(value) ? value : void 0);
    for (const key of ["lightning", "vary", "hidden"]) put(key, (value) => SWITCHES[String(value)]);
    put("effects", (value) => {
      const known = (Array.isArray(value) ? value : [value]).filter((name) => {
        const found = EFFECTS.some(({ slug }) => slug === name);
        if (!found && !lenient) throw new RangeError(`Unknown effect "${name}" in effects.`);
        return found;
      });
      return known.length ? known : void 0;
    });
    return result;
  }
  var DEFAULT_NAMES = Object.fromEntries([...Object.keys(DEFAULT_SETTINGS), "palette", "colors", ...TRIGGERS].filter((key) => key !== "hidden").map((key) => [`default${key[0].toUpperCase()}${key.slice(1)}`, key]));
  function readDefaults(scene, options) {
    const found = {};
    for (const [name, key] of Object.entries(DEFAULT_NAMES)) if (scene[name] !== void 0) found[key] = scene[name];
    return { settings: readSettings(found, options), triggers: readTriggers(found) };
  }
  var nameDefaults = (defaults) => Object.fromEntries(Object.entries(DEFAULT_NAMES).filter(([, key]) => defaults[key] !== void 0).map(([name, key]) => [name, defaults[key]]));
  var readName = (value) => typeof value === "string" && value.trim() && value.length <= 64 || Number.isFinite(value) ? value : void 0;
  function mergeSettings(earlier, later) {
    const result = { ...earlier };
    for (const [key, value] of Object.entries(later)) {
      if (value === null) delete result[key];
      else result[key] = value;
    }
    if (later.colors && !later.palette) result.palette = "custom";
    if (later.palette && later.palette !== "custom") delete result.colors;
    if ((later.palette || later.colors || later.colorCycle) && later.tint === void 0) delete result.tint;
    return result;
  }
  function resolveSettings(effect, defaults = {}, own = {}) {
    const base = defaultSettings(effect), result = { ...base, ...defaults, ...own };
    const { morph, morphType } = { ...defaults, ...own };
    result.morphType = morphType ?? (morph > 0 ? "auto" : "none");
    result.morph = morph ?? (result.morphType === "none" ? 0 : 50);
    const colors = own.palette ? own.colors : own.colors || defaults.colors;
    result.colors = [...result.palette === "custom" ? colors || defaults.colors || base.colors : COLOR_PRESETS[result.palette].colors];
    if (result.galaxyMin > result.galaxyMax) [result.galaxyMin, result.galaxyMax] = [result.galaxyMax, result.galaxyMin];
    return result;
  }
  function curve(value, low, normal, high) {
    const growth = (high - normal) / (normal - low), share = value / 100;
    return Math.abs(growth - 1) < 1e-3 ? low + (high - low) * share : low + (normal - low) * (growth ** (2 * share) - 1) / (growth - 1);
  }
  function engineOptions(effect, settings) {
    const own = getEffect(effect).defaults;
    return {
      speed: curve(settings.speed, 0, 3.5, 30),
      zoom: own.zoom * 2.5 ** ((50 - settings.scale) / 50),
      // The shaders count the other way: larger fits more in.
      density: curve(settings.density, 0.4, own.density, Math.max(4, own.density * 1.6)),
      distortion: curve(settings.distortion, 0, own.distortion, Math.max(2.5, own.distortion * 1.5)),
      brightness: settings.brightness / 50 * (own.brightness || 1),
      contrast: settings.contrast / 50 * (own.contrast || 1),
      influence: settings.pointer / 100 * 3,
      // Bass, mids, treble and beat. A beat is a sudden rise in the bass, so it follows that strength.
      felt: [settings.bass, settings.mid, settings.treble, settings.bass].map((value) => value / 50),
      reactivity: (settings.bass + settings.mid + settings.treble) / 150,
      range: TINTS.indexOf(settings.tint),
      text: settings.text,
      palette: settings.palette,
      colors: settings.colors,
      galaxyMin: settings.galaxyMin,
      galaxyMax: settings.galaxyMax,
      storm: settings.storm,
      lightning: settings.lightning
    };
  }
  function randomSettings(effect, random = Math.random) {
    const palettes2 = Object.keys(COLOR_PRESETS), between2 = (low, high) => Math.round(low + random() * (high - low));
    return {
      palette: palettes2[Math.floor(random() * palettes2.length)],
      speed: between2(48, 53),
      scale: between2(38, 62),
      density: between2(40, 60),
      distortion: between2(35, 60),
      brightness: between2(45, 55),
      contrast: between2(45, 55),
      pointer: 0,
      ...WEATHER_STYLES.includes(getEffect(effect).slug) ? { storm: STORMS[1 + Math.floor(random() * 3)] } : {}
    };
  }
  var VERSION = "1.2.0";
  var CDN_BASE = `https://cdn.jsdelivr.net/gh/travisjmac/grand-backgrounds-js@v${VERSION}/`;
  var OWN_COLORS = ["spectrum-bars", "oscilloscope", "falling-blocks", "synthwave", "falling-code", "fire", "pixel-landscape", "plasma", "starfield", ...WEATHER_STYLES, "falling-leaves", "cherry-blossoms", "fireflies", "fog", "bubbles", "confetti", "hearts"];

  // js/weather.js
  var STRENGTH = { off: 0, light: 0.3, steady: 0.62, heavy: 1 };
  var between = (low, high) => low + Math.random() * (high - low);
  function createWeather(style, options) {
    if (!WEATHER_STYLES.includes(style)) return null;
    let clock = between(0, 100), wait = between(1.2, 2.6), age = 99, seed = 1, far = 0.5, moments = 0;
    let amount = STRENGTH[options.storm], flash = 0;
    return {
      style,
      get amount() {
        return amount;
      },
      /** Values for the shader: amount, flash, strike seed, strike distance. */
      get uniform() {
        return [amount, flash, seed, far];
      },
      /** Storms run faster when they are heavier, so gusts are seen as well as heard. */
      get pace() {
        return style === "lightning" ? 1 : 0.62 + 0.62 * amount;
      },
      /** Take a new strength at once, for a picture that is standing still. */
      settle(settings) {
        amount = STRENGTH[settings.storm];
      },
      strike() {
        seed = Math.floor(between(1, 900));
        far = Math.random();
        age = 0;
        flash = 1;
        return far;
      },
      /** Move on. Returns the distance of a new strike, 0 near to 1 far, or null. */
      advance(seconds, settings, levels, momentCount) {
        clock += seconds;
        age += seconds;
        const gust = 1 + 0.2 * Math.sin(clock * 0.43) + 0.14 * Math.sin(clock * 1.07 + 1.3);
        const goal = STRENGTH[settings.storm] * gust * (1 + 0.45 * levels.level * settings.reactivity);
        amount += (Math.min(1.25, goal) - amount) * (1 - Math.exp(-seconds / 1.1));
        flash = Math.exp(-age * 9) + (age > 0.17 ? 0.75 * Math.exp(-(age - 0.17) * 4.2) : 0);
        if (flash < 4e-3) flash = 0;
        const surge = momentCount !== moments;
        moments = momentCount;
        if (!settings.lightning) return null;
        wait -= seconds * (style === "lightning" ? 1.6 : 0.5 + STRENGTH[settings.storm] * 0.7);
        if (wait > 0 && !surge || age < 1.2) return null;
        wait = between(5, 15);
        return this.strike();
      }
    };
  }
  function noiseBuffer(context, seconds, smooth) {
    const length = Math.round(seconds * context.sampleRate), join = Math.round(0.25 * context.sampleRate);
    const buffer = context.createBuffer(2, length, context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const raw = new Float32Array(length + join), data = buffer.getChannelData(channel);
      let last = 0, peak = 0;
      for (let index = 0; index < raw.length; index++) {
        last = last * smooth + (Math.random() * 2 - 1) * (1 - smooth);
        raw[index] = last;
        peak = Math.max(peak, Math.abs(last));
      }
      for (let index = 0; index < length; index++) {
        const mix = Math.min(1, index / join);
        data[index] = (raw[index] * Math.sqrt(mix) + (index < join ? raw[length + index] * Math.sqrt(1 - mix) : 0)) / peak;
      }
    }
    return buffer;
  }
  function dropBuffer(context, seconds, perSecond) {
    const rate = context.sampleRate, buffer = context.createBuffer(2, Math.round(seconds * rate), rate);
    for (let drop = 0; drop < seconds * perSecond; drop++) {
      const at = Math.floor(Math.random() * buffer.length), pitch = between(1400, 5200), size = between(0.1, 1) ** 2.4, fade = between(90, 420), side = Math.random();
      for (let channel = 0; channel < 2; channel++) {
        const data = buffer.getChannelData(channel), gain = size * Math.sqrt(channel ? side : 1 - side);
        for (let step = 0; step < rate * 0.03; step++) {
          const time = step / rate;
          data[(at + step) % buffer.length] += gain * Math.exp(-time * fade) * (Math.sin(time * pitch * 6.2832) * 0.6 + (Math.random() - 0.5) * 0.9) * Math.min(1, step / 12);
        }
      }
    }
    return buffer;
  }
  function thunderBuffer(context, far) {
    const rate = context.sampleRate, seconds = between(5, 8), buffer = context.createBuffer(2, Math.round(seconds * rate), rate);
    const rolls = Array.from({ length: 9 }, (_, index) => ({ at: index ? between(0.05, seconds * 0.55) : 0, size: index ? between(0.25, 0.8) : 1, fade: between(1.1, 3.2) }));
    const cracks = Array.from({ length: 5 }, () => between(0, 0.2));
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let low = 0, lower = 0, peak = 0;
      for (let index = 0; index < data.length; index++) {
        const time = index / rate, white = Math.random() * 2 - 1;
        low += (white - low) * (0.05 - 0.032 * far);
        lower += (low - lower) * 0.03;
        let swell = 0, crack = 0;
        for (const roll of rolls) if (time >= roll.at) swell += roll.size * Math.min(1, (time - roll.at) * 24) * Math.exp(-(time - roll.at) * roll.fade);
        if (time < 0.8) {
          for (const at of cracks) if (time >= at) crack += Math.exp(-(time - at) * 26);
        }
        const ending = Math.min(1, (seconds - time) * 0.8);
        data[index] = (lower * 9 * swell + low * 1.4 * swell * (1 - far) + white * crack * 0.17 * (1 - far) ** 2) * ending;
        peak = Math.max(peak, Math.abs(data[index]));
      }
      for (let index = 0; index < data.length; index++) data[index] /= peak;
    }
    return buffer;
  }
  function createWeatherSound(context, destination = context.destination) {
    const output = context.createGain(), squeeze = context.createDynamicsCompressor();
    squeeze.threshold.value = -8;
    squeeze.ratio.value = 14;
    squeeze.attack.value = 1e-3;
    output.gain.value = 0;
    squeeze.connect(output).connect(destination);
    const playing = /* @__PURE__ */ new Set();
    function loop(buffer, ...filters) {
      const source = context.createBufferSource(), gain = context.createGain();
      gain.gain.value = 0;
      source.buffer = buffer;
      source.loop = true;
      let node = source;
      for (const [type, frequency, q] of filters) {
        const filter = context.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        filter.Q.value = q ?? 0.5;
        node = node.connect(filter);
      }
      node.connect(gain).connect(squeeze);
      source.start();
      playing.add(source);
      return { level: gain.gain, tone: node.frequency };
    }
    const hiss = noiseBuffer(context, 5, 0.25), rumble = noiseBuffer(context, 7, 0.97);
    const drops = loop(dropBuffer(context, 6, 70), ["highpass", 700]);
    const sheet = loop(hiss, ["highpass", 1100], ["lowpass", 8500]);
    const roar = loop(noiseBuffer(context, 6, 0.8), ["lowpass", 1300]);
    const wind = loop(rumble, ["bandpass", 420, 1.6]), howl = loop(rumble, ["bandpass", 760, 7]);
    const glide = (param, value, seconds = 0.5) => param.setTargetAtTime(value, context.currentTime, seconds);
    return {
      /** Rain, blowing and quick gusts, each 0 to about 1.2. */
      update(rain, blow, gust = 0) {
        glide(drops.level, rain > 0 ? 1.9 * Math.sqrt(rain) * (1 - 0.35 * Math.min(1, rain)) : 0);
        glide(sheet.level, 0.7 * rain ** 1.2);
        glide(roar.level, 1.3 * rain ** 2.2);
        glide(wind.level, 3.2 * blow ** 1.3 * (0.75 + 0.35 * gust));
        glide(howl.level, 4 * blow ** 2 * (0.4 + 0.5 * gust));
        glide(wind.tone, 330 + 260 * blow + 130 * gust, 0.9);
        glide(howl.tone, 560 + 340 * blow + 240 * gust, 0.9);
      },
      thunder(far) {
        const source = context.createBufferSource(), gain = context.createGain();
        source.buffer = thunderBuffer(context, far);
        gain.gain.value = 2.6 - 1.3 * far;
        source.connect(gain).connect(squeeze);
        playing.add(source);
        source.onended = () => {
          playing.delete(source);
          gain.disconnect();
        };
        source.start(context.currentTime + 0.12 + far * 2.4);
      },
      setVolume(value, seconds = 0.4) {
        glide(output.gain, value * 0.5, seconds);
      },
      stop() {
        for (const source of playing) {
          source.onended = null;
          try {
            source.stop();
          } catch {
          }
        }
        playing.clear();
        output.disconnect();
        squeeze.disconnect();
      }
    };
  }

  // js/renderer.js
  var UNIFORMS = ["resolution", "elapsedSeconds", "pointerPosition", "density", "bend", "patternScale", "pointerInfluence", "brightness", "contrast", "colorRange", "firstColors", "secondColors", "recolored", "colorFront", "audio", "audioFlow", "weather", "seeThrough", "bands", "caps", "trace", "studio", "audioGain"];
  var SEE_THROUGH = ["starfield", "galaxies", "aurora", "caustics", "circuit", "embers-rising", "truchet", "magnetic-fields", "ripple-glass", "galaxy", "frost", "neon-city", "rainstorm", "snowstorm", "falling-leaves", "cherry-blossoms", "fireflies", "fog", "bubbles", "confetti", "hearts"];
  var NAVY = "#070816";
  var ABOVE = "2147483000";
  var EASE_MS = 300;
  var pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  var clamp4 = (value, low, high) => Math.min(high, Math.max(low, value));
  var finite = (value, fallback) => value === void 0 || value === null || value === "" || !Number.isFinite(Number(value)) ? fallback : Number(value);
  var given2 = (value) => value !== void 0 && value !== null;
  var ease2 = (t) => t * t * (3 - 2 * t);
  var toward2 = (value, goal, step) => value < goal ? Math.min(goal, value + step) : Math.max(goal, value - step);
  function findTarget(value) {
    if (value === void 0) value = document.body;
    if (typeof value === "string") {
      const found = document.querySelector(value);
      if (!found) throw new TypeError(`start() found no element for target "${value}".`);
      value = found;
    }
    if (!(value instanceof HTMLElement)) throw new TypeError("start() needs a target that exists: an HTML element, a canvas or a selector. Run it after the page body exists.");
    return value;
  }
  function createScene(options, styles2) {
    if (options instanceof Element || options === null || typeof options !== "object") throw new TypeError("start() takes one object: start({ target, background, groups: [{ backgrounds: [{ effect }] }] }).");
    const target = findTarget(options.target);
    function findStyle(name) {
      if (name === void 0) return styles2[0];
      const style = styles2.find((item) => item.slug === name);
      if (!style) throw new RangeError(`Unknown effect "${name}". Available here: ${styles2.map((item) => item.slug).join(", ")}.`);
      return style;
    }
    function readPlacement(source, now) {
      if (source.position !== void 0 && !POSITIONS.includes(source.position)) throw new RangeError(`Unknown position "${source.position}". Choose ${POSITIONS.join(" or ")}.`);
      const read = readDefaults(source), triggers = { ...now.triggers, ...read.triggers };
      return {
        background: "background" in source ? source.background : now.background,
        backing: "background" in source ? readBackground(source.background) : now.backing,
        position: source.position ?? now.position,
        clearDark: source.clearDark === void 0 ? now.clearDark : Boolean(source.clearDark),
        scanlines: percent(source.scanlines, now.scanlines),
        quality: percent(source.quality, now.quality),
        defaults: mergeSettings(now.defaults, read.settings),
        triggers: Object.fromEntries(Object.entries(triggers).filter(([, value]) => value !== null))
      };
    }
    let scene = readPlacement(options, { background: void 0, backing: null, position: "behind", clearDark: false, scanlines: 0, quality: 100, defaults: {}, triggers: {} });
    const warned = /* @__PURE__ */ new Set();
    const warn = (text) => {
      if (!warned.has(text)) {
        warned.add(text);
        console.warn(`Grand Backgrounds: ${text}.`);
      }
    };
    const suppliedCanvas = target instanceof HTMLCanvasElement, wholePage = target === document.body;
    const canvas = suppliedCanvas ? target : document.createElement("canvas");
    const canvasBackground = suppliedCanvas ? ownBackground(canvas) : null;
    const originalStyle = Object.fromEntries(["position", "isolation", "zIndex", "pointerEvents", "background", "mixBlendMode"].map((key) => [key, target.style[key]]));
    if (!suppliedCanvas) {
      if (getComputedStyle(target).position === "static") target.style.position = "relative";
      Object.assign(canvas.style, { position: wholePage ? "fixed" : "absolute", inset: "0", width: "100%", height: "100%" });
      canvas.setAttribute("aria-hidden", "true");
      target.prepend(canvas);
    }
    const events = new AbortController();
    const on = (object, name, handler) => object.addEventListener(name, handler, { signal: events.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let paused = reduced.matches, destroyed = false, lost = false, ready = false;
    let frameId = 0, last = 0, clock = 0;
    let pointer = [0.5, 0.5];
    let buffer = null, compositor = null, backdrop = null, pageMorph = null, observer = null;
    const programs = /* @__PURE__ */ new Map();
    let groups = [];
    let layers = [];
    let audio = null, manual = null, levels = { ...SILENCE }, manualBeats = 0;
    let scope, spectrum, waveform;
    const quietBands = new Float32Array(64);
    function readScope(seconds) {
      if (!layers.some(({ picture, change }) => DETAILS.includes(picture.style.slug) || DETAILS.includes(change?.from?.style.slug))) {
        scope = null;
        return;
      }
      scope ?? (scope = createScope());
      scope.update(seconds, audio || (manual ? { spectrum, waveform } : null), levels);
    }
    let sound = null, volume = 0.6;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true });
    const staying = () => layers.filter((layer) => !layer.leaving);
    const shown = () => staying().filter((layer) => !hiddenNow(layer));
    const hiddenNow = (layer) => layer.settings.hidden || layer.group.hidden;
    const asleep = (layer) => hiddenNow(layer) && layer.presence === 0 && !layer.leaving;
    const wantedBend = (layer) => hiddenNow(layer) || layer.settings.morphType === "none" ? 0 : layer.settings.morph / 100;
    const morphing = (layer) => wantedBend(layer) > 0 || layer.bend > 0;
    const pageLayer = () => layers.findLast((layer) => layer.settings.morphType === "page" && morphing(layer)) || null;
    function backingKind() {
      const { backing, position } = scene, own = backing && backing.kind !== "target" && backing.kind !== "none";
      const asked = shown().findLast((layer) => wantedBend(layer) > 0 && ["target", "provided"].includes(layer.settings.morphType))?.settings.morphType;
      if (asked === "provided" && !own) warn('morphType "provided" needs a picture, and no background was given. Only the layers beneath are bent');
      if (position === "above") {
        if (asked || own || backing?.kind === "target") warn('a background is not drawn while position is "above", because it would cover the page. Only the layers are drawn');
        return null;
      }
      if (backing?.kind === "none") return null;
      if (asked === "target") return "target";
      if (own) return "provided";
      if (backing?.kind === "target") return "target";
      return !backing && shown().some((layer) => wantedBend(layer) > 0 && layer.settings.morphType === "auto") ? "target" : null;
    }
    function pageBlend(kind = backingKind()) {
      const lowest = shown()[0]?.settings.blend;
      if (!lowest || kind) return null;
      return scene.backing?.kind === "none" || !scene.backing && !["screen", "normal"].includes(lowest) ? lowest : null;
    }
    const fallback = () => Boolean(backdrop?.behind && backingKind());
    const clearing = () => scene.clearDark || scene.position === "above" && !pageBlend() || fallback();
    function sizes() {
      const rect = canvas.getBoundingClientRect();
      return { cssWidth: Math.max(1, rect.width), cssHeight: Math.max(1, rect.height), width: canvas.width, height: canvas.height };
    }
    function applyPlacement() {
      const kind = backingKind(), blend = pageBlend(kind), above = scene.position === "above", { backing } = scene;
      const css = kind === "provided" ? backing.kind === "css" ? backing.css : typeof backing.source === "string" && backdrop?.behind ? `url(${JSON.stringify(backing.source)}) ${backing.position} / ${backing.fit === "fill" ? "100% 100%" : backing.fit} no-repeat` : NAVY : null;
      canvas.style.background = css ? css : blend || kind === "target" || clearing() || scene.backing?.kind === "none" ? "transparent" : NAVY;
      canvas.style.mixBlendMode = !blend || blend === "normal" ? suppliedCanvas ? originalStyle.mixBlendMode : "normal" : blend === "add" ? "plus-lighter" : blend;
      canvas.style.zIndex = above ? ABOVE : suppliedCanvas ? originalStyle.zIndex : "-1";
      canvas.style.pointerEvents = above || !suppliedCanvas ? "none" : originalStyle.pointerEvents;
      if (!suppliedCanvas) {
        const outside = wholePage && isEmpty(ownStyle(document.documentElement));
        target.style.isolation = blend && outside ? originalStyle.isolation : "isolate";
      }
      if (!backdrop || !ready) return;
      if (!kind) backdrop.show(null, sizes());
      else if (kind === "target") {
        const style = canvasBackground || ownBackground(target);
        if (isEmpty(style)) warn("the target has no CSS background of its own, so there is no picture beneath the layers");
        backdrop.show({ style }, sizes());
      } else backdrop.show(backing.kind === "css" ? { style: computed(backing.css) } : backing, sizes());
    }
    const ownStyle = (element) => {
      const style = getComputedStyle(element);
      return { "background-image": style.backgroundImage, "background-color": style.backgroundColor };
    };
    function computed(css) {
      const probe = document.createElement("i");
      probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
      probe.style.background = css;
      (suppliedCanvas ? document.body : target).append(probe);
      try {
        return ownBackground(probe);
      } finally {
        probe.remove();
      }
    }
    const makePicture = (style, settings) => {
      const engine = engineOptions(style.slug, settings);
      return { style, engine, elapsed: 0, flow: 0, particles: null, weather: createWeather(style.slug, engine) };
    };
    const ownColors = ({ palette, colors }) => ({ custom: palette !== "original", colors });
    function dropPicture(picture) {
      if (!picture) return;
      if (!lost) {
        picture.particles?.destroy();
        picture.drawing?.destroy();
      }
      picture.particles = picture.drawing = null;
    }
    function prepare(picture) {
      if (!ready || lost) return;
      if (picture.style.layer) {
        picture.particles ?? (picture.particles = picture.style.layer(gl, picture.engine));
        return;
      }
      if (programs.has(picture.style.slug)) return;
      const program = buildProgram(gl, QUAD_VERTEX, picture.style.shader);
      programs.set(picture.style.slug, { program, uniforms: Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) });
    }
    function drawPicture(picture, destination, seeThrough, cycle) {
      const { engine } = picture;
      gl.bindFramebuffer(gl.FRAMEBUFFER, destination ? destination.framebuffer : null);
      const felt = [levels.bass, levels.mid, levels.treble, levels.beat].map((value, band) => Math.min(1.5, value * engine.felt[band]));
      if (picture.style.layer) {
        picture.particles.draw({ ...engine, seeThrough }, pointer, felt, cycle);
        return;
      }
      const { program, uniforms } = programs.get(picture.style.slug);
      gl.useProgram(program);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.elapsedSeconds, picture.elapsed);
      gl.uniform2f(uniforms.pointerPosition, ...pointer);
      gl.uniform1f(uniforms.density, engine.density);
      gl.uniform1f(uniforms.bend, engine.distortion);
      gl.uniform1f(uniforms.patternScale, engine.zoom);
      gl.uniform1f(uniforms.pointerInfluence, engine.influence);
      gl.uniform1f(uniforms.brightness, engine.brightness);
      gl.uniform1f(uniforms.contrast, engine.contrast);
      gl.uniform1i(uniforms.colorRange, engine.range);
      const reactive = engine.reactivity > 0;
      const bands = reactive ? scope?.bands ?? quietBands : quietBands;
      if (uniforms.studio) {
        picture.drawing ?? (picture.drawing = createDrawing(gl, picture.style.slug));
        picture.drawing.draw(picture, bands, beatCount(), listening() && engine.felt[3] > 0, felt);
        gl.uniform1i(uniforms.studio, 0);
      }
      if (uniforms.audioGain) gl.uniform3f(uniforms.audioGain, engine.felt[0], engine.felt[1], engine.felt[2]);
      if (uniforms.bands) {
        gl.uniform1fv(uniforms.bands, bands);
        if (uniforms.caps) gl.uniform1fv(uniforms.caps, scope?.peaks ?? quietBands);
      }
      if (uniforms.trace) gl.uniform1fv(uniforms.trace, scope?.wave ?? quietBands);
      gl.uniform4f(uniforms.audio, ...felt);
      gl.uniform1f(uniforms.audioFlow, picture.flow);
      gl.uniform4f(uniforms.weather, ...picture.weather ? picture.weather.uniform : [0, 0, 1, 0]);
      gl.uniform1i(uniforms.seeThrough, seeThrough ? 1 : 0);
      const [first, second = first] = cycle ? cycle.sides : [ownColors(engine)];
      gl.uniform3fv(uniforms.firstColors, shaderColors(first.colors).flat());
      gl.uniform3fv(uniforms.secondColors, shaderColors(second.colors).flat());
      gl.uniform2f(uniforms.recolored, first.custom ? 1 : 0, second.custom ? 1 : 0);
      gl.uniform4f(uniforms.colorFront, ...cycle ? cycle.front : [0, 0, 0, 0]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (uniforms.studio) gl.bindTexture(gl.TEXTURE_2D, null);
    }
    function drawLayer(layer, seeThrough) {
      const now = compositor.acquire();
      drawPicture(layer.picture, now, seeThrough, layer.cycle);
      const { change } = layer;
      if (!change) return now;
      let from = change.still;
      if (!from) {
        from = compositor.acquire();
        drawPicture(change.from, from, seeThrough, layer.cycle);
      }
      const joined = compositor.acquire();
      compositor.join(from, now, change.type, ease2(change.progress), clock, joined);
      if (!change.still) compositor.release(from);
      compositor.release(now);
      return joined;
    }
    function strength(layer) {
      const { pulse } = layer.settings, drive = pulse !== "none" && listening() ? 0.15 + 0.85 * Math.min(1, levels[pulse]) : 1;
      return clamp4(layer.presence * layer.shown * drive, 0, 1);
    }
    const bendOf = (layer) => layer.presence * layer.bend;
    const hidesScenery = (layer, bare) => !bare || (shown()[0] || layers[0]) !== layer;
    const isBare = (kind) => !kind && !clearing() && !pageBlend(kind) && scene.backing?.kind !== "none";
    function compose() {
      const kind = backingKind(), clearDark = clearing(), bare = isBare(kind), bender = pageLayer();
      const visible = layers.filter((layer) => strength(layer) > 2e-3 || bendOf(layer) > 2e-3);
      let picture = kind ? backdrop.picture(compositor) : null;
      const release2 = (image) => {
        if (image && !image.shared) compositor.release(image);
      };
      if (!scene.scanlines && visible.length === 1 && !picture && !clearDark && !visible[0].change && !bender && strength(visible[0]) > 0.998) {
        drawPicture(visible[0].picture, null, hidesScenery(visible[0], bare), visible[0].cycle);
        return;
      }
      if (!visible.length) {
        if (picture && scene.scanlines) compositor.crt(picture, scene.scanlines / 100, clock, levels.bass);
        else if (picture) compositor.copy(picture, null);
        else {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        release2(picture);
        return;
      }
      visible.forEach((layer, index) => {
        const over = drawLayer(layer, hidesScenery(layer, bare));
        let bend = bendOf(layer);
        if (layer === bender && pageMorph?.active) {
          pageMorph.capture(compositor, over, bend, sizes());
          if (scene.position === "behind") bend = 0;
        }
        const joined = index < visible.length - 1 || scene.scanlines ? compositor.acquire() : null;
        compositor.join(picture, over, layer.settings.blend, strength(layer), clock, joined, { bend: picture ? bend : 0, clearDark });
        compositor.release(over);
        release2(picture);
        picture = joined;
      });
      if (scene.scanlines) {
        compositor.crt(picture, scene.scanlines / 100, clock, levels.bass);
        release2(picture);
      }
    }
    function draw(seconds = 0) {
      if (!ready || lost || destroyed) return;
      readScope(seconds);
      compose();
    }
    const listening = () => Boolean(audio || manual);
    function checkListeners() {
      if (staying().some((layer) => DETAILS.includes(layer.picture.style.slug))) return;
      const responds = ({ group, settings: { pulse, bass, mid, treble, colorCycle } }) => pulse !== "none" || bass || mid || treble || triggersOf(group).beats || triggersOf(group).moments || colorCycle?.beats || colorCycle?.moments;
      if (staying().length && !staying().some(responds)) warn("music is connected, but no background responds to it yet. Try bass: 60, mid: 30, treble: 20 on one of them, or defaultBass, defaultMid and defaultTreble for all");
    }
    const goal = (layer) => layer.leaving || hiddenNow(layer) ? 0 : 1;
    const settled = (layer) => !layer.change && !layer.leaving && layer.presence === goal(layer) && layer.shown === 1 - layer.settings.transparency / 100 && layer.bend === wantedBend(layer);
    const moving = () => listening() || Boolean(backdrop?.live) || layers.some((layer) => !asleep(layer) && (layer.settings.speed > 0 || layer.cycle || !settled(layer))) || live().some(changesItself);
    function stopFrame() {
      cancelAnimationFrame(frameId);
      frameId = 0;
      last = 0;
      pageMorph?.guard.restart();
    }
    function schedule() {
      if (!frameId && ready && !lost && !destroyed && !paused && !document.hidden && moving()) frameId = requestAnimationFrame(frame);
    }
    function advancePicture(picture, seconds) {
      const { weather, engine } = picture;
      const step = seconds * engine.speed * (weather ? weather.pace : 1);
      const strike = weather && engine.speed > 0 ? weather.advance(seconds, engine, levels, audio ? audio.moments : 0) : null;
      if (strike !== null) sound?.thunder(strike);
      const push = seconds * (levels.bass * 2.6 * engine.felt[0] + levels.beat * 1.8 * engine.felt[3] + levels.level * 0.8 * engine.reactivity);
      picture.elapsed += step;
      picture.flow += push;
      picture.particles?.advance(step + push * 0.35, engine);
    }
    function endChange(layer) {
      const { change } = layer;
      if (!change) return;
      dropPicture(change.from);
      if (change.still) compositor?.release(change.still);
      layer.change = null;
    }
    function dropLayer(layer) {
      endChange(layer);
      dropPicture(layer.picture);
      const list = layer.group.layers;
      if (list.includes(layer)) list.splice(list.indexOf(layer), 1);
      arrange();
    }
    function settle(layer) {
      layer.presence = goal(layer);
      layer.shown = 1 - layer.settings.transparency / 100;
      layer.bend = wantedBend(layer);
      layer.picture.weather?.settle(layer.picture.engine);
      if (!layer.settings.colorCycle) layer.cycle = null;
      if (layer.leaving) dropLayer(layer);
    }
    function advance(seconds) {
      clock += seconds;
      if (audio) levels = { ...audio.read(seconds) };
      else if (manual) levels = { ...levels, ...manual };
      const fade = seconds * 1e3 / EASE_MS;
      for (const layer of [...layers]) {
        if (asleep(layer)) {
          endChange(layer);
          continue;
        }
        const { change } = layer;
        advancePicture(layer.picture, seconds);
        if (change) {
          if (change.from) advancePicture(change.from, seconds);
          change.progress += seconds * 1e3 / change.duration;
          if (change.progress >= 1) endChange(layer);
        }
        if (layer.cycle) {
          const { bass, treble } = layer.settings;
          layer.cycle.advance(seconds, { bass: bass ? levels.bass : 0, treble: treble ? levels.treble : 0, beats: beatCount(), moments: audio ? audio.moments : 0, listening: listening() });
          if (layer.cycle.done) layer.cycle = null;
        }
        layer.presence = toward2(layer.presence, goal(layer), seconds * 1e3 / Math.max(1, layer.fade));
        layer.shown = toward2(layer.shown, 1 - layer.settings.transparency / 100, fade);
        layer.bend = toward2(layer.bend, wantedBend(layer), fade);
        if (layer.leaving && layer.presence <= 0) {
          dropLayer(layer);
          applyPlacement();
        }
      }
      if (!pageLayer()) closePageMorph();
      if (sound) hearWeather();
      if (!scene.scanlines && compositor.size && layers.length < 2 && !layers[0]?.change && !backingKind() && !clearing()) compositor.trim();
      changeByThemselves(seconds);
    }
    function hearWeather() {
      let rain = 0, blow = 0;
      for (const { picture, change, presence } of layers) for (const [heard, share] of [[picture, change && !change.still ? change.progress : 1], [change?.from, change ? 1 - change.progress : 0]]) {
        if (!heard?.weather) continue;
        const { style, amount } = heard.weather, loud = amount * share * presence;
        if (style === "snowstorm") blow = Math.max(blow, loud);
        else {
          rain = Math.max(rain, loud);
          blow = Math.max(blow, 0.12 * share * presence + 0.3 * loud);
        }
      }
      sound.update(rain, blow, Math.sin(clock * 0.7) * 0.6 + Math.sin(clock * 1.9) * 0.4);
    }
    const wakeSound = () => {
      if (sound) audioContext().resume().catch(() => {
      });
    };
    function frame(now) {
      frameId = 0;
      const seconds = last ? Math.min((now - last) / 1e3, 0.05) : 0;
      last = now;
      if (pageLayer()) pageMorph?.guard.frame(now);
      advance(seconds);
      draw(seconds);
      schedule();
    }
    function openPageMorph() {
      if (pageMorph || !ready || !pageLayer()) return;
      if (suppliedCanvas) {
        warn('morphType "page" needs an element as the target, not a canvas. Only the layers beneath are bent');
        return;
      }
      if (!canBendPage()) {
        warn('this browser cannot bend the page itself, so morphType "page" bends only the layers beneath. Chrome and Edge can');
        return;
      }
      pageMorph = createPageMorph({ gl, host: target, fixed: wholePage, warn });
    }
    function closePageMorph() {
      pageMorph?.destroy();
      pageMorph = null;
    }
    function refresh() {
      if (paused) for (const layer of [...layers]) settle(layer);
      if (pageLayer()) openPageMorph();
      else closePageMorph();
      applyPlacement();
      if (!frameId) draw();
      schedule();
    }
    function assertActive() {
      if (destroyed) throw new Error("This scene has been destroyed. Start a new one.");
    }
    function assertPresent(layer) {
      assertActive();
      if (layer.leaving || !layers.includes(layer)) throw new Error("This background has been removed from the scene.");
    }
    function assertRoom(count2) {
      if (count2 > MAX_LAYERS) throw new RangeError(`A scene can hold ${MAX_LAYERS} backgrounds, and this would make ${count2}. Remove some first.`);
    }
    const present = (group) => group.layers.filter((layer) => !layer.leaving);
    const live = () => groups.filter((group) => present(group).length);
    const count = (list) => list.reduce((sum, { backgrounds }) => sum + backgrounds.length, 0);
    const sameName = (one, two) => given2(one) && given2(two) && String(one) === String(two);
    const names = () => live().flatMap((group) => [group.name, ...present(group).map((layer) => layer.id)]).filter(given2).map(String);
    let lastName = 0;
    function freeName() {
      do
        lastName++;
      while (names().includes(String(lastName)));
      return lastName;
    }
    function checkName(what, name, used) {
      if (!given2(name)) return;
      if (readName(name) === void 0) throw new TypeError(`${what} has to be a short text or a number.`);
      if (used.has(String(name))) throw new RangeError(`The name "${name}" is used twice. Every group needs its own, and so does every id.`);
      used.add(String(name));
    }
    function checkBackgrounds(list, used) {
      if (!Array.isArray(list) || !list.length) throw new TypeError('A group needs a backgrounds list with at least one background in it, such as { backgrounds: [{ effect: "aurora" }] }.');
      for (const item of list) {
        const { effect, id, ...settings } = item || {}, stray = ["group", "backgrounds", ...TRIGGERS].filter((key) => key in settings);
        if (stray.length) throw new TypeError(`${stray.join(", ")} belongs to the group, not to a background inside it.`);
        checkName("id", id, used);
        findStyle(effect);
        readSettings(settings);
      }
    }
    function checkGroups(list, used = /* @__PURE__ */ new Set()) {
      if (!Array.isArray(list)) throw new TypeError('groups has to be a list, such as [{ backgrounds: [{ effect: "aurora" }] }].');
      for (const item of list) {
        const { group, hidden, backgrounds, ...rest } = item || {}, stray = Object.keys(rest).filter((key) => !TRIGGERS.includes(key));
        if (stray.length) throw new TypeError(`${stray.join(", ")} belongs to a background. Put it inside the group: { backgrounds: [{ ${stray[0]}: ... }] }.`);
        checkName("group", group, used);
        readTriggers(rest);
        checkBackgrounds(backgrounds, used);
      }
    }
    function arrange() {
      groups = groups.filter((group) => group.layers.length);
      layers = groups.flatMap((group) => group.layers);
    }
    function put(item, list, index, stays) {
      const place = list.filter(stays), next = index === void 0 ? null : place[clamp4(Math.round(finite(index, place.length)), 0, place.length)];
      list.splice(next ? list.indexOf(next) : list.length, 0, item);
    }
    function find(name) {
      assertActive();
      const item = live().find((group) => sameName(group.name, name)) || staying().find((layer) => sameName(layer.id, name));
      if (!item) throw new RangeError(`There is no group named "${name}". The scene has ${live().map((group) => `"${group.name}"`).join(", ") || "no groups"}.`);
      return item;
    }
    const inside = (item) => item.layers ? present(item) : [item];
    function makeLayer({ effect, id, ...rest }, group, arriving = false) {
      const style = findStyle(effect), own = mergeSettings({}, readSettings(rest)), settings = resolveSettings(style.slug, scene.defaults, own);
      const layer = { id: id ?? void 0, group, picture: makePicture(style, settings), own, settings, change: null, cycle: null, cycling: "", presence: 1, shown: 1 - settings.transparency / 100, bend: 0, fade: transitionOf(settings) === "cut" ? 0 : settings.transitionDuration, leaving: false };
      prepare(layer.picture);
      layer.presence = arriving && !paused && ready && !document.hidden ? 0 : goal(layer);
      syncCycle(layer);
      layer.bend = wantedBend(layer);
      layer.handle = makeHandle(layer);
      return layer;
    }
    function syncCycle(layer) {
      const { colorCycle } = layer.settings, wanted = JSON.stringify(colorCycle), own = ownColors(layer.settings);
      if (wanted === layer.cycling) return;
      layer.cycling = wanted;
      if (colorCycle) layer.cycle = createColorCycle(colorCycle, own, layer.cycle?.main);
      else layer.cycle?.end(own);
    }
    const without = (source) => Object.fromEntries(Object.entries(source).filter(([, value]) => value !== null));
    const makeGroup = ({ group, hidden, ...rest }) => ({ name: group ?? freeName(), named: given2(group), own: without(readTriggers(rest)), hidden: Boolean(hidden), timer: null, layers: [] });
    function addGroup(request, index, arriving) {
      const group = makeGroup(request);
      group.layers = request.backgrounds.map((item) => makeLayer(item, group, arriving));
      put(group, groups, index, (item) => present(item).length);
      arrange();
      return group;
    }
    const copy = (value) => Array.isArray(value) ? value.map(copy) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, own]) => [key, copy(own)])) : value;
    const transitionOf = ({ transition }) => transition !== "never" ? transition : scene.defaults.transition && scene.defaults.transition !== "never" ? scene.defaults.transition : "morph";
    function changeLayer(layer, { effect, ...request }, from = layer.own) {
      const before = layer.picture.style, style = effect === void 0 ? before : findStyle(effect);
      const own = mergeSettings(from, readSettings(request)), settings = resolveSettings(style.slug, scene.defaults, own), type = transitionOf(settings), duration = settings.transitionDuration;
      if (settings.hidden !== layer.settings.hidden) layer.fade = type === "cut" ? 0 : duration;
      if (style === before) {
        layer.own = own;
        layer.settings = settings;
        layer.picture.engine = engineOptions(style.slug, settings);
        syncCycle(layer);
        return false;
      }
      const next = makePicture(style, settings);
      prepare(next);
      const instant = type === "cut" || duration === 0 || paused || document.hidden || !ready || lost || asleep(layer);
      const still = !instant && layer.change ? drawLayer(layer, hidesScenery(layer, isBare(backingKind()))) : null;
      endChange(layer);
      const previous = layer.picture;
      layer.picture = next;
      layer.own = own;
      layer.settings = settings;
      syncCycle(layer);
      if (instant || still) dropPicture(previous);
      if (!instant) layer.change = { from: still ? null : previous, still, type, duration, progress: 0 };
      return true;
    }
    const announce = (layer) => options.onEffectChange?.(layer.handle, api);
    const fadeTime = (layer, { duration } = {}) => duration === void 0 && transitionOf(layer.settings) === "cut" ? 0 : clamp4(finite(duration, layer.settings.transitionDuration), 0, 6e4);
    function changeGroup(group, { group: name, hidden, backgrounds, ...request }) {
      const triggers = readTriggers(request), settings = Object.fromEntries(Object.entries(request).filter(([key]) => !TRIGGERS.includes(key))), used = new Set(names());
      used.delete(String(group.name));
      if (name !== void 0) checkName("group", name, used);
      if (backgrounds !== void 0) {
        for (const { id } of present(group)) used.delete(String(id));
        checkBackgrounds(backgrounds, used);
        assertRoom(staying().length - present(group).length + backgrounds.length);
      }
      if (given2(settings.id)) throw new RangeError("An id belongs to one background, so it cannot be set on a whole group.");
      findStyle(settings.effect);
      readSettings(settings);
      if (name !== void 0) {
        group.named = name !== null;
        group.name = name ?? freeName();
      }
      group.own = without({ ...group.own, ...triggers });
      const changed = backgrounds === void 0 ? [] : fill(group, backgrounds);
      if (Object.keys(settings).length) {
        for (const layer of present(group)) if (changeLayer(layer, settings) && !changed.includes(layer)) changed.push(layer);
      }
      if (given2(hidden)) reveal(group, !hidden);
      refresh();
      changed.forEach(announce);
    }
    function changeOne(layer, request) {
      const { id, ...settings } = request;
      if (id !== void 0) {
        const used = new Set(names());
        used.delete(String(layer.id));
        checkName("id", id, used);
      }
      checkBackgrounds([{ effect: layer.picture.style.slug, ...settings }], /* @__PURE__ */ new Set());
      if (id !== void 0) layer.id = id ?? void 0;
      const changed = changeLayer(layer, settings);
      refresh();
      if (changed) announce(layer);
    }
    function reveal(item, visible, how) {
      if (item.layers) item.hidden = !visible;
      else changeLayer(item, { hidden: visible ? null : true });
      for (const layer of inside(item)) layer.fade = fadeTime(layer, how);
      refresh();
    }
    function fadeOut(layer, how) {
      layer.leaving = true;
      layer.fade = fadeTime(layer, how);
      if (!ready || lost || document.hidden || layer.presence === 0) dropLayer(layer);
    }
    function remove(item, how) {
      for (const layer of inside(item)) fadeOut(layer, how);
      refresh();
    }
    function fill(group, wanted) {
      const now = present(group), changed = [], matches = wanted.map(({ id }) => now.find((layer) => sameName(layer.id, id)));
      const rest = now.filter((layer) => !matches.includes(layer));
      const list = wanted.map((request, place) => {
        const layer = matches[place] || rest.shift(), { effect = styles2[0].slug, id, ...settings } = request;
        if (!layer) return makeLayer(request, group, true);
        layer.id = id ?? void 0;
        if (changeLayer(layer, { ...settings, effect }, {})) changed.push(layer);
        return layer;
      });
      group.layers = [...list, ...group.layers.filter((layer) => !list.includes(layer))];
      arrange();
      for (const layer of rest) fadeOut(layer);
      return changed;
    }
    function replaceGroups(wanted) {
      checkGroups(wanted);
      assertRoom(count(wanted));
      const now = live(), changed = [], matches = wanted.map(({ group }) => now.find((item) => item.named && sameName(item.name, group)));
      const rest = now.filter((group) => !matches.includes(group));
      const list = wanted.map((request, place) => {
        const found = matches[place] || rest.shift();
        if (!found) return { made: request };
        found.own = without(readTriggers(request));
        found.hidden = Boolean(request.hidden);
        return { found, request };
      });
      for (const group of rest) for (const layer of present(group)) fadeOut(layer);
      for (const { found, request } of list) if (found) {
        found.named = given2(request.group);
        found.name = request.group ?? null;
        for (const layer of present(found)) layer.id = void 0;
      }
      const order = list.map(({ found, request, made: made2 }) => {
        if (!found) return addGroup({ ...made2, group: made2.group ?? void 0 }, void 0, true);
        found.name ?? (found.name = freeName());
        const ids = request.backgrounds;
        changed.push(...fill(found, ids));
        return found;
      });
      groups = [...order, ...groups.filter((group) => !order.includes(group))];
      arrange();
      return changed;
    }
    function moveLayer(layer, index, name) {
      const from = layer.group, to = name === void 0 ? from : name === null ? null : live().find((group) => sameName(group.name, name));
      if (to === void 0) {
        checkName("group", name, new Set(names()));
      }
      const target2 = to || makeGroup({ group: name ?? void 0 });
      if (!to) groups.splice(groups.indexOf(from) + 1, 0, target2);
      from.layers.splice(from.layers.indexOf(layer), 1);
      layer.group = target2;
      put(layer, target2.layers, index, (item) => !item.leaving);
      arrange();
      refresh();
    }
    function makeHandle(layer) {
      const handle = {
        get id() {
          return layer.id;
        },
        /** The name of the group it is in. */
        get group() {
          return layer.group.name;
        },
        get effect() {
          return layer.picture.style.slug;
        },
        /** Its place in its group, from the bottom. */
        get index() {
          return present(layer.group).indexOf(layer);
        },
        get changing() {
          return Boolean(layer.change);
        },
        get removed() {
          return layer.leaving || !layers.includes(layer);
        },
        /** Every setting in effect now, defaults included. */
        get() {
          return { effect: layer.picture.style.slug, ...given2(layer.id) ? { id: layer.id } : {}, ...copy(layer.settings) };
        },
        set(request = {}) {
          assertPresent(layer);
          changeOne(layer, request);
          return handle;
        },
        hide(how) {
          assertPresent(layer);
          reveal(layer, false, how);
          return handle;
        },
        show(how) {
          assertPresent(layer);
          reveal(layer, true, how);
          return handle;
        },
        move(index, { group } = {}) {
          assertPresent(layer);
          moveLayer(layer, index, group);
          return handle;
        },
        remove(how) {
          assertPresent(layer);
          remove(layer, how);
        }
      };
      return handle;
    }
    const triggersOf = (group) => ({ every: 0, beats: 0, moments: false, ...scene.triggers, ...group.own });
    const describe = (group) => ({
      ...group.named ? { group: group.name } : {},
      ...copy(group.own),
      ...group.hidden ? { hidden: true } : {},
      backgrounds: present(group).map((layer) => ({ effect: layer.picture.style.slug, ...given2(layer.id) ? { id: layer.id } : {}, ...copy(layer.own) }))
    });
    const within2 = (value) => Array.isArray(value) ? value[0] + Math.random() * (value[1] - value[0]) : value;
    const beatCount = () => audio ? audio.beats : manualBeats;
    const plan = ({ every, beats }) => ({ wait: 0, seconds: within2(every), beats: Math.round(within2(beats)), lastBeat: beatCount(), lastMoment: audio ? audio.moments : 0 });
    const changesItself = (group) => {
      const { every, beats, moments } = triggersOf(group);
      return Boolean(within2(every) || within2(beats) || moments);
    };
    function nextEffect(layer) {
      const { effects: effects2, order } = layer.settings, others = staying().filter((item) => item !== layer).map((item) => item.picture.style.slug), now = layer.picture.style.slug;
      const wanted = effects2?.filter((slug) => styles2.some((item) => item.slug === slug)), all = wanted?.length ? wanted : styles2.map((item) => item.slug).filter(ordinary);
      const free = (slug) => slug !== now && !others.includes(slug);
      const clear = !wanted?.length && shown()[0] !== layer ? all.filter((slug) => SEE_THROUGH.includes(slug)) : [], pool = clear.some(free) ? clear : all;
      if (order === "shuffle") return pickOne(pool.filter(free));
      const start2 = pool.indexOf(now);
      return pool.map((slug, step) => pool[(start2 + 1 + step) % pool.length]).find(free);
    }
    const randomLook = (effect, lowest) => ({ ...randomSettings(effect), ...lowest ? {} : { blend: pickOne(["screen", "add", "lighten"]), transparency: Math.round(within2([10, 50])) } });
    function isDue(group, triggers, seconds) {
      const plans = JSON.stringify(triggers);
      if (group.timer?.plans !== plans) group.timer = { ...plan(triggers), plans };
      const { timer } = group, moments = audio ? audio.moments : 0;
      timer.wait += seconds;
      const moment = triggers.moments && audio && moments !== timer.lastMoment;
      timer.lastMoment = moments;
      const due = moment || (timer.beats && listening() ? beatCount() - timer.lastBeat >= timer.beats : timer.seconds > 0 && timer.wait >= timer.seconds);
      if (!due || group.layers.some((layer) => layer.change) && !moment) return false;
      group.timer = { ...plan(triggers), plans };
      return true;
    }
    function advanceGroup(group) {
      const list = present(group).filter((layer) => !hiddenNow(layer) && layer.settings.transition !== "never").sort((one, two) => Boolean(two.settings.effects) - Boolean(one.settings.effects));
      return list.filter((layer) => {
        const effect = nextEffect(layer);
        return effect && changeLayer(layer, { ...layer.settings.vary ? randomLook(effect, shown()[0] === layer) : {}, effect });
      });
    }
    function changeByThemselves(seconds) {
      const changed = [];
      for (const group of groups) {
        if (!present(group).some((layer) => !hiddenNow(layer)) || !changesItself(group)) group.timer = null;
        else if (isDue(group, triggersOf(group), seconds)) changed.push(...advanceGroup(group));
      }
      if (!changed.length) return;
      applyPlacement();
      changed.forEach(announce);
    }
    function resize() {
      if (destroyed || lost || !ready) return;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width), height = Math.max(1, rect.height);
      const ratio = Math.min(devicePixelRatio || 1, 1.5, 1920 / width) * Math.max(25, scene.quality) / 100;
      const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        for (const layer of layers) if (layer.change?.still) endChange(layer);
      }
      gl.viewport(0, 0, w, h);
      applyPlacement();
      draw();
    }
    function release() {
      stopFrame();
      for (const layer of layers) {
        endChange(layer);
        dropPicture(layer.picture);
      }
      closePageMorph();
      if (gl && !lost) {
        backdrop?.destroy();
        compositor?.destroy();
        for (const { program } of programs.values()) gl.deleteProgram(program);
        if (buffer) gl.deleteBuffer(buffer);
      } else backdrop?.pause();
      programs.clear();
      compositor = buffer = backdrop = null;
      ready = false;
    }
    function initialize() {
      programs.clear();
      compositor = createCompositor(gl);
      lost = false;
      ready = true;
      if (backdrop) backdrop.forget();
      else backdrop = createBackdrop({ gl, warn, redraw() {
        if (destroyed) return;
        applyPlacement();
        if (!frameId) draw();
        schedule();
      } });
      if (paused) backdrop.pause();
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      for (const layer of layers) prepare(layer.picture);
      resize();
      refresh();
    }
    const api = {
      get canvas() {
        return canvas;
      },
      get target() {
        return target;
      },
      get supported() {
        return Boolean(gl);
      },
      get paused() {
        return paused;
      },
      get destroyed() {
        return destroyed;
      },
      get effects() {
        return styles2.map((item) => item.slug);
      },
      /** The groups, bottom to top, each with its name, triggers and backgrounds. */
      get groups() {
        return live().map((group) => ({ group: group.name, ...copy(triggersOf(group)), hidden: group.hidden, backgrounds: present(group).map((layer) => layer.handle) }));
      },
      /** Every background of every group, bottom to top. */
      get backgrounds() {
        return staying().map((layer) => layer.handle);
      },
      // Include scheduled styles so switching within a group keeps the same audio input.
      get needsDetailedAudio() {
        return staying().some(({ picture, settings }) => DETAILS.includes(picture.style.slug) || settings.effects?.some((slug) => DETAILS.includes(slug)));
      },
      get changing() {
        return layers.some((layer) => Boolean(layer.change) || layer.leaving || layer.presence !== goal(layer));
      },
      get sounding() {
        return Boolean(sound);
      },
      get audioLevels() {
        return Object.fromEntries(Object.entries(levels).map(([name, value]) => [name, value * 100]));
      },
      /** The scene as it was asked for. Pass it to start() to get it back. */
      getConfig() {
        const { background, position, clearDark, scanlines, quality, defaults, triggers } = scene;
        return { ...background === void 0 ? {} : { background }, position, clearDark, scanlines, quality, ...copy(nameDefaults({ ...defaults, ...triggers })), groups: live().map(describe) };
      },
      /** Add a group on top, or at a place in the list. Returns its name, which is a number when you give none. */
      add(request = {}, { index } = {}) {
        assertActive();
        checkGroups([request], new Set(names()));
        assertRoom(staying().length + count([request]));
        const group = addGroup(request, index, true);
        refresh();
        return group.name;
      },
      // These take a group's name and act on every background in it. The id of a single background works as well.
      change(name, request = {}) {
        const item = find(name);
        if (item.layers) changeGroup(item, request);
        else changeOne(item, request);
        return api;
      },
      /** Let a group change now, as its own trigger would: every background goes to its next effect. */
      next(name) {
        const item = find(name), group = item.layers ? item : item.group;
        group.timer = null;
        const changed = advanceGroup(group);
        refresh();
        changed.forEach(announce);
        return api;
      },
      hide(name, how) {
        reveal(find(name), false, how);
        return api;
      },
      show(name, how) {
        reveal(find(name), true, how);
        return api;
      },
      remove(name, how) {
        remove(find(name), how);
        return api;
      },
      /** Move a group to another place in the stack. 0 is the bottom. */
      move(name, index) {
        const item = find(name), group = item.layers ? item : item.group;
        groups.splice(groups.indexOf(group), 1);
        put(group, groups, index, (own) => present(own).length);
        arrange();
        refresh();
        return api;
      },
      /** Change whole-scene settings. `groups` replaces the list, changing what it can. */
      set(request = {}) {
        assertActive();
        const before = scene;
        scene = readPlacement(request, scene);
        let changed = [];
        try {
          if (request.groups !== void 0) changed = replaceGroups(request.groups);
        } catch (error) {
          scene = before;
          throw error;
        }
        const sharper = scene.quality !== before.quality;
        for (const layer of layers) changeLayer(layer, {});
        if (sharper) resize();
        refresh();
        changed.forEach(announce);
        return api;
      },
      connectAudio(source) {
        assertActive();
        const input = createAudioInput(source);
        audio?.destroy();
        audio = input;
        manual = null;
        scope = null;
        for (const { timer } of groups) if (timer) timer.lastBeat = timer.lastMoment = 0;
        setTimeout(() => {
          if (audio === input) checkListeners();
        }, 1e3);
        schedule();
        return api;
      },
      setAudio(values) {
        assertActive();
        if (!values) return api.disconnectAudio();
        audio?.destroy();
        audio = null;
        const next = { ...manual || SILENCE };
        for (const key of PULSES) if (key !== "none" && values[key] !== void 0) next[key] = percent(values[key], 0) / 100;
        if (values.level === void 0) next.level = next.bass * 0.5 + next.mid * 0.3 + next.treble * 0.2;
        if (next.beat > 0.8 && !(manual?.beat > 0.8)) manualBeats++;
        if (values.spectrum !== void 0 || !manual) spectrum = readSamples(values.spectrum, 64);
        if (values.waveform !== void 0 || !manual) waveform = readSamples(values.waveform, 256, true);
        manual = next;
        levels = { ...next };
        refresh();
        return api;
      },
      disconnectAudio() {
        assertActive();
        audio?.destroy();
        audio = manual = null;
        scope = null;
        levels = { ...SILENCE };
        refresh();
        return api;
      },
      /** Rain, wind and thunder for the storm styles. Browsers wait for a click or key press first. */
      playSound(request = {}) {
        assertActive();
        volume = percent(request.volume, volume * 100) / 100;
        sound ?? (sound = createWeatherSound(audioContext()));
        sound.setVolume(volume);
        hearWeather();
        wakeSound();
        schedule();
        return api;
      },
      stopSound() {
        assertActive();
        sound?.stop();
        sound = null;
        return api;
      },
      /** Make lightning strike now, in every storm on screen. */
      strike() {
        assertActive();
        for (const { picture } of layers) if (picture.weather) {
          const far = picture.weather.strike();
          sound?.thunder(far);
        }
        refresh();
        return api;
      },
      pause() {
        assertActive();
        paused = true;
        stopFrame();
        backdrop?.pause();
        return api;
      },
      resume() {
        assertActive();
        paused = false;
        stopFrame();
        backdrop?.play();
        schedule();
        return api;
      },
      /** Fit to the target now, and read its CSS background again. */
      resize() {
        assertActive();
        resize();
        return api;
      },
      destroy() {
        if (destroyed) return;
        release();
        audio?.destroy();
        audio = null;
        sound?.stop();
        sound = null;
        destroyed = true;
        events.abort();
        observer?.disconnect();
        if (!suppliedCanvas) {
          canvas.remove();
          target.style.position = originalStyle.position;
          target.style.isolation = originalStyle.isolation;
        } else for (const key of ["zIndex", "pointerEvents", "background", "mixBlendMode"]) canvas.style[key] = originalStyle[key];
      }
    };
    observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(suppliedCanvas ? canvas : target);
    on(window, "resize", resize);
    on(window, "pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = [clamp4((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1), clamp4(1 - (event.clientY - rect.top) / Math.max(1, rect.height), 0, 1)];
      if (!frameId && layers.some((layer) => layer.settings.pointer > 0)) draw();
    });
    on(document, "visibilitychange", () => {
      stopFrame();
      schedule();
    });
    on(reduced, "change", () => {
      if (reduced.matches) api.pause();
      else api.resume();
    });
    on(canvas, "webglcontextlost", (event) => {
      event.preventDefault();
      for (const layer of layers) endChange(layer);
      lost = true;
      stopFrame();
      backdrop?.forget();
      pageMorph?.destroy();
      pageMorph = null;
      for (const layer of layers) dropPicture(layer.picture);
    });
    on(canvas, "webglcontextrestored", () => {
      try {
        initialize();
      } catch (error) {
        release();
        console.error("Grand Backgrounds: unable to restore graphics.", error);
      }
    });
    on(window, "pagehide", (event) => {
      if (event.persisted) stopFrame();
      else api.destroy();
    });
    on(window, "pageshow", schedule);
    for (const name of ["pointerdown", "keydown"]) on(window, name, wakeSound);
    try {
      if (options.backgrounds !== void 0 || options.effect !== void 0) throw new TypeError('Backgrounds go inside a group: start({ groups: [{ backgrounds: [{ effect: "aurora" }] }] }).');
      const wanted = options.groups === void 0 ? [{ backgrounds: [{}] }] : options.groups;
      checkGroups(wanted);
      assertRoom(count(wanted));
      for (const request of wanted) addGroup(request);
      if (gl) initialize();
      else applyPlacement();
      if (options.audio) api.connectAudio(options.audio);
      if (options.sound) api.playSound(options.sound === true ? {} : options.sound);
    } catch (error) {
      api.destroy();
      throw error;
    }
    return api;
  }

  // js/library.js
  var styles = EFFECTS.map(({ id, slug }) => {
    const own = styleGlsl(slug);
    return own ? { id, slug, get shader() {
      return SHARED_GLSL + own;
    } } : { id, slug, layer: createGalaxyLayer };
  });
  var effects = Object.freeze(EFFECTS.map(({ slug, name, description }) => Object.freeze({ slug, name, description, needsDetailedAudio: DETAILS.includes(slug) })));
  var palettes = Object.freeze(Object.keys(COLOR_PRESETS));
  var morphTypes = Object.freeze(MORPH_TYPES.filter((name) => name !== "auto"));
  function start(options = {}) {
    return createScene(options, styles);
  }
  return __toCommonJS(library_exports);
})();
