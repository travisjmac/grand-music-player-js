// Optional demo adapters. The reusable player has no dependency on either engine.
function setupVisuals(player, tracks) {
  const heat = byId('heat');
  const bursts = byId('bursts');
  const bands = ['bass', 'mid', 'treble'].map(byId);
  let scene, show, unsubscribe;
  const sky = byId('sky');
  const sparks = byId('sparks');
  function launchShell({x,y,...options}, duration=820) {
    const width=sparks.clientWidth;
    show.launchTo({
      ...options, x:width*.5+(x-width*.5)*.55, y:sparks.clientHeight,
      targetX:x, targetY:y, duration
    });
  }
  const preset = byId('showPreset');
  const fireStyle = byId('fireStyle');
  const shape = byId('shell');
  const captions = byId('captions');
  const radius = byId('radius');
  const cluster = byId('cluster');
  const gap = byId('wordGap');
  const preview = byId('preview');
  const full = byId('fullShow');
  const stage = byId('stage');
  const view = byId('effectsWindow');
  const note = byId('effectNote');
  const media = player.audio;
  const skyOptions = {
    cool:   { speed: 8,  response: [10,5,0], layers: [['starfield']] },
    mild:   { speed: 23, response: [30,15,10], layers: [['aurora']] },
    medium: { speed: 41, response: [55,35,25], layers: [['liquid-silk'],['starfield','screen',50,15]] },
    hot:    { speed: 62, response: [80,50,40], layers: [['neon-city','normal',0,0,'galaxy'],['magnetic-fields','add',58,35,'aurora'],['starfield','screen',54,10]] },
    insane: { speed: 80, response: [98,82,70], layers: [
      ['kaleidoscope','normal',0,0,'stained-glass'],
      ['magnetic-fields','difference',28,72,'liquid-silk'],
      ['oil-slick','overlay',48,55,'caustics'],
      ['starfield','add',46,34,'confetti']
    ] }
  };
  const shows = {
    classy: { style: 'cinematic', type: 'mixed', interval: 'auto', text: 'both', gap: 16, description: 'Large mixed shells accelerate as the music builds.' },
    slow: { style: 'classic', type: 'weeping_willow', interval: 'timer', size: 210, amount: 1, text: 'off', gap: 24, description: 'A long willow every eight seconds.' },
    beat: { style: 'bold', type: 'diamond_ring', interval: 1, size: 170, amount: 1, text: 'lyrics', gap: 8, description: 'Rings on bass hits and lyric accents.' },
    show: { style: 'spectacle', type: 'mixed', interval: 2, size: 240, amount: 2, text: 'both', gap: 16, description: 'Paired shells with a title and lyric accents.' },
    crazy: { style: 'mixed', type: 'mixed', interval: 1, size: 320, amount: 4, text: 'both', gap: 8, description: 'Four big bursts per hit and frequent words.' }
  };
  const types = window.GrandFireworks?.TYPES || [];
  const humanize = key => key.replace(/([A-Z])/g,' $1').replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
  for (const key of [...Object.keys(window.GrandFireworks?.STYLES || {}),'mixed']) {
    fireStyle.add(new Option(humanize(key),key));
  }
  for (const key of types) shape.add(new Option(humanize(key),key));
  fireStyle.value = 'cinematic';
  heat.disabled = !window.GrandBackgrounds;
  heat.add(new Option('Random duo · Overlay + morph','random-duo'));
  const backgrounds = new Map();
  if (window.GrandBackgrounds?.effects?.length) {
    const group = document.createElement('optgroup');
    group.label = 'Individual backgrounds';
    for (const { slug, name, description } of GrandBackgrounds.effects) {
      const option = new Option(name, 'effect:' + slug);
      option.title = description;
      group.append(option);
      backgrounds.set(option.value, slug);
    }
    heat.append(group);
  }
  preset.disabled = !window.GrandFireworks;
  // The renderer reads detailed meters directly from the player's existing audio graph.
  let liveMeter = false;
  function syncMeter() {
    const needed = !!(scene && analyser && !sky.hidden && !previewTimer && !media.paused && !media.seeking
      && scene.needsDetailedAudio);
    if (needed === liveMeter) return;
    if (needed) scene.connectAudio(analyser);
    else scene.setAudio(response);
    liveMeter = needed;
  }
  let analyser, previewTimer, hits = 0, started = false;
  let lastCue = null;
  let nextLineAtTop = true;
  let nextBurst = 8, nextLyric = 16, lastBurst = -Infinity;
  let song, plan = [], nextEvent = 0;
  const flight = .6;
  function prepareShow() {
    if (!song || !Number.isFinite(media.duration) || media.duration <= 0 || media.duration > 900) return;
    const pending = song;
    if (!pending.scan) {
      pending.scan = scanSong(pending.file).then(profile => {
        if (pending !== song || !profile) return;
        pending.profile = profile;
        prepareShow();
      });
    }
    plan = planShow(song.profile,media.duration);
    seekShow();
  }
  function seekShow() {
    nextEvent = plan.findIndex(event => event.time >= media.currentTime - .05);
    if (nextEvent < 0) nextEvent = plan.length;
  }
  function mix() {
    const values = {};
    for (const input of bands) {
      fill(input);
      input.previousElementSibling.value = input.value;
      input.disabled = heat.value === 'off';
      values['default' + input.id[0].toUpperCase() + input.id.slice(1)] = Number(input.value);
    }
    return values;
  }
  // Create each renderer only on demand, after its container has dimensions.
  function configureBackground(config) {
    sky.hidden = false;
    stage.hidden = view.hidden = false;
    if (!scene) {
      scene = GrandBackgrounds.start({ ...config, target: sky });
      if (analyser) scene.setAudio(response);
    } else {
      scene.set(config);
      scene.resume();
    }
    syncMeter();
  }
  function changeHeat() {
    stopPreview();
    const effect = backgrounds.get(heat.value);
    const duo = heat.value === 'random-duo';
    const pool = [...backgrounds.values()];
    const pick = () => pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    const config = duo ? {
      speed: 38, response: [48,32,20],
      layers: [[pick()], [pick(),'overlay',32,45]]
    } : effect
      ? { speed: 41, response: bands.map(input => Number(input.value)), layers: [[effect]] }
      : skyOptions[heat.value];
    sky.hidden = !config;
    if (!config) {
      scene?.pause();
      syncMeter();
      mix();
    } else {
      bands.forEach((input,index) => { input.value = config.response[index]; });
      const groups = config.layers.map(([effect,blend = 'normal',transparency = 0,morph = 0,next], index) => {
        const layer = { effect, blend, transparency, morph, speed: config.speed, transition: 'morph', transitionDuration: 1500 };
        if (duo) {
          layer.effects = [...backgrounds.values()];
          layer.order = 'shuffle';
          layer.vary = true;
          layer.colorCycle = true;
        }
        if (next) layer.effects = [effect,next];
        const group = { group: 'layer' + index, backgrounds: [layer] };
        if (duo) group.every = index === 0 ? [14,24] : [8,15];
        if (next) { group.every = 9 + index * 2; group.beats = 8 + index * 4; }
        return group;
      });
      try {
        configureBackground({ ...mix(), groups });
      } catch (error) {
        console.warn('Background unavailable', error);
        heat.value = 'off';
        sky.hidden = heat.disabled = true;
        mix();
      }
    }
    controls();
  }
  for (const input of bands) input.oninput = () => scene?.set(mix());
  function controls() {
    const active = preset.value !== 'off';
    const onBeats = active && Number(bursts.value) > 0;
    if (onBeats && !unsubscribe) unsubscribe = player.onBeat(onBeat);
    if (!onBeats && unsubscribe) { unsubscribe(); unsubscribe = null; }
    for (const field of [fireStyle,shape,bursts,cluster,radius,captions,gap]) field.disabled = !active;
    for (const input of [radius,cluster]) {
      input.closest('label').hidden = bursts.value === 'auto';
      fill(input);
      input.previousElementSibling.value = input.value + (input === radius ? ' px' : '');
    }
    gap.disabled = !active || !['both','lyrics'].includes(captions.value);
    const off = !active && heat.value === 'off';
    preview.disabled = off;
    if (off) full.checked = false;
    full.disabled = off;
    stage.hidden = off;
    view.hidden = off && !document.body.classList.contains('showtime');
    byId('largeSpectrum').hidden = !off;
    note.textContent = [
      heat.disabled ? 'Backgrounds unavailable.' : heat.value !== 'off' && heat.selectedOptions[0].text,
      preset.disabled ? 'Fireworks unavailable.' : active && shows[preset.value].description,
      off && 'Choose a background or fireworks show to open the effects window.'
    ].filter(Boolean).join(' · ');
    scope();
    document.dispatchEvent(new Event('effectschange'));
  }
  function scope() {
    const on = full.checked && !full.disabled;
    if (stage.classList.contains('takeover') === on) return;
    stage.classList.toggle('takeover', on);
    const placement = byId('placement');
    if (on && placement.value === 'bar') placement.value = 'stage';
    placement.dispatchEvent(new Event('change'));
  }
  byId('closeEffects').onclick = () => { off(); byId('heat').focus(); };

  function resetClock() {
    hits = 0;
    seekShow();
    lastBurst = -Infinity;
    nextBurst = media.currentTime + (bursts.value === 'auto' ? .25 : 8);
    lastCue = null;
    nextLineAtTop = true;
    nextLyric = player.audio.currentTime + Number(gap.value);
  }
  function changeShow() {
    stopPreview();
    const settings = shows[preset.value];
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
        if (show) show.setOptions({ baseStyle: settings.style });
        else show = new GrandFireworks({
          mode: 'contained', container: sparks, autoStart: false, zIndex: 1,
          renderer: { preferred: 'webgl2' }, baseStyle: settings.style
        });
      } catch (error) {
        console.warn('Fireworks unavailable', error);
        sparks.hidden = preset.disabled = true;
        preset.value = 'off';
      }
    }
    if (bursts.value === 'auto' && preset.value !== 'off') prepareShow();
    resetClock();
    controls();
  }
  heat.onchange = changeHeat;
  preset.onchange = changeShow;
  fireStyle.onchange = () => show?.setOptions({ baseStyle: fireStyle.value });
  for (const item of [cluster,radius,captions,gap,bursts,shape]) item.oninput = () => {
    if (item === bursts && bursts.value === 'auto') prepareShow();
    resetClock();
    controls();
    note.textContent = 'Custom settings · ' + (bursts.value === 'timer' ? 'Every 8 seconds' : bursts.selectedOptions[0].text);
  };
  byId('customize').onclick = event => {
    const tweaks = byId('tweaks');
    tweaks.hidden = !tweaks.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!tweaks.hidden));
    event.currentTarget.textContent = tweaks.hidden ? 'Customize' : 'Less';
  };
  function off() {
    heat.value = preset.value = 'off';
    changeHeat();
    changeShow();
  }
  byId('reset').onclick = off;
  heat.value = preset.value = 'off';
  full.checked = false;
  changeShow();
  changeHeat();

  function burst(strength, event) {
    if (!show || sparks.hidden || document.hidden) return;
    const width = sparks.clientWidth, height = sparks.clientHeight;
    if (!width || !height) return;
    const amount = event?.count ?? Number(cluster.value);
    const offset = Math.floor(Math.random() * types.length);
    const left = Math.random() < .5;
    const extent = Math.min(width,height);
    for (let i = 0; i < amount; i++) {
      const x = amount === 1 ? (left ? .3 : .7) : (i + .5) / amount;
      const type = shape.value === 'mixed' ? types[(offset+i) % types.length] : shape.value;
      const middle = i === 1 && amount === 3;
      const size = event ? extent * (amount === 1 ? .44 : middle ? .42 : .35)
        : Math.min(width * .32, height * .58, Number(radius.value) * (.72 + .28 * strength) * (1 - i * .05));
      const options = {
        radius: size, type, density: event?.accent ? 1.45 : amount > 2 ? .75 : 1.3, sound: false
      };
      if (event) {
        // Converge on the accent together, even when the rockets fan out.
        const targetX = width * (amount === 3 ? .16 + i * .34 : x);
        const targetY = height * (middle ? .34 : .42 + Math.random() * .15);
        const duration=event.delay>.08 ? event.delay*1000/media.playbackRate : 820;
        launchShell({...options,x:targetX,y:targetY},duration);
      } else {
        launchShell({
          ...options, x: width * (.5 + (x - .5) * (full.checked ? 1 : .6) + (Math.random() - .5) * .09),
          y: height * (.18 + Math.random() * .54)
        });
      }
    }
  }
  // Alternate a quick pair, a three-shell run and a mirrored five-shell fan.
  const salvos = [
    [[.16,0],[.84,200]],
    [[.14,0],[.5,180],[.86,360]],
    [[.5,0],[.29,180],[.71,180],[.11,360],[.89,360]]
  ];
  let salvoIndex=0;
  function frameText(isTitle, lineY) {
    const width=sparks.clientWidth, height=sparks.clientHeight;
    const salvo=salvos[salvoIndex++ % salvos.length];
    for(const [x,delay] of salvo){
      const center=x===.5;
      // Keep the accompanying shells in the same half as the lyric.
      let targetY = center ? (isTitle ? .46 : .16) : .29;
      if (lineY !== undefined) targetY = lineY + (lineY < .5 ? -1 : 1) * (center ? .12 : -.11);
      launchShell({
        x:width*x, y:height*targetY,
        radius:Math.min(width*.11,height*.14), density:.7,
        type:shape.value==='mixed' ? types[Math.floor(Math.random()*types.length)] : shape.value,
        sound:false
      },760+delay);
    }
  }
  function write(text, isTitle, lineY) {
    if (!show || sparks.hidden || !text || document.hidden) return;
    const large = full.checked;
    const message = isTitle ? String(text).slice(0,72) : text;
    // Let the renderer wrap the entire cue, including long lines on phones.
    const width = sparks.clientWidth, height = sparks.clientHeight;
    const fontSize = Math.round(Math.max(24, Math.min(180, width * .085, height * .14)));
    const lineLength = Math.max(12, Math.min(26, Math.round(width * 1.5 / fontSize)));
    const options = {
      enabled: true, exclusive: false, synchronizeExplosions: false,
      maxWidth: isTitle ? .8 : .9,
      maxLines: isTitle ? 2 : message.split(/\s+/).length,
      maxCharacters: isTitle ? 72 : message.length,
      maxCharactersPerLine: isTitle ? Math.max(24,lineLength) : lineLength,
      horizontalPosition: .5,
      verticalPosition: lineY ?? (large ? (isTitle ? .13 : .76) : .46),
      tilt: 0, fontSize, holdDuration: isTitle ? 1800 : 2300,
      colors: ['#ffe281','#ffffff']
    };
    frameText(isTitle, lineY);
    show.launchText(message,options).catch(error => console.warn('Text effect unavailable',error));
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
    if (!started && t > .25) {
      started = true;
      if (t < 3 && ['both','title'].includes(captions.value)) write(tracks.songTitle(),true);
    }
    if (bursts.value === 'auto') {
      if (t < lastTime) resetClock();
      lastTime = t;
      let event;
      while (nextEvent < plan.length && plan[nextEvent].time <= t + flight) event = plan[nextEvent++];
      if (event && t - event.time < .5) burst(1,{ ...event, delay: event.time - t });
      else if (!plan.length && t >= nextBurst) {
        burst(1,{ count: 1 });
        nextBurst = t + 2.5;
      }
    }
    if (bursts.value === 'timer' && t >= nextBurst) {
      burst(.9);
      nextBurst = t + 8;
    }
    if (!['both','lyrics'].includes(captions.value)) return;
    const everyLine = gap.value === 'every';
    const cue = everyLine ? tracks.lyricStart(t) : null;
    if (everyLine ? cue !== null && cue !== lastCue : t >= nextLyric) {
      const line = tracks.lyricAt(t).trim().replace(/\s+/g,' ');
      if (line && !document.hidden) {
        const lineY = everyLine ? (nextLineAtTop ? .22 : .78) : undefined;
        write(line.toUpperCase(), false, lineY);
        if (everyLine) {
          lastCue = cue;
          nextLineAtTop = !nextLineAtTop;
        } else nextLyric = t + Number(gap.value);
      }
    }
  }
  let lastTime = 0;
  media.addEventListener('trackchange', event => {
    song = { file: event.detail.file };
    plan = [];
    lastTime = 0;
    started = false;
    resetClock();
    show?.clear();
  });
  media.addEventListener('loadedmetadata', () => {
    if (preset.value !== 'off' && bursts.value === 'auto') prepareShow();
  });
  media.addEventListener('seeking', () => {
    if (bursts.value === 'auto') show?.clear();
    resetClock();
    if (media.currentTime === 0) started = false;
  });
  media.addEventListener('timeupdate',follow);

  // Use the spectrum already sampled by the player. A steady midrange floor
  // keeps sparse bass notes from repeatedly stopping and starting the flow.
  const response = { bass: 0, mid: 0, treble: 0, beat: 0, level: 0 };
  // Let isolated accents drift by. Repeated strong attacks tighten the response.
  let pulseRate=0, lastPulse=-Infinity, envelope=0;
  let edges, previousFrame = 0, accent = 0;
  function resetResponse() {
    pulseRate=envelope=0;
    lastPulse=-Infinity;
    previousFrame = accent = 0;
    for (const key of Object.keys(response)) response[key] = 0;
    liveMeter = false;
    if (!previewTimer) scene?.setAudio(response);
  }
  function driveBackground(bins, now) {
    if (!scene || sky.hidden || previewTimer || !edges) return;
    if (liveMeter || media.paused || media.seeking) return;
    const dt = previousFrame ? Math.min(.1,(now - previousFrame) / 1000) : 1 / 60;
    previousFrame = now;
    function band(i) {
      const start = edges[i], stop = edges[i+1];
      let sum = 0;
      for (let k = start; k < stop; k++) sum += bins[k];
      return sum / Math.max(1,stop-start) * (100 / 255);
    }
    const low = band(0), mid = band(1), high = band(2);
    const energy=.6*low+.4*mid;
    pulseRate*=Math.exp(-dt/3);
    if(energy>38 && energy>envelope+9 && now-lastPulse>260){
      pulseRate+=1/3;
      lastPulse=now;
    }
    envelope+=(energy-envelope)*(1-Math.exp(-dt/.18));
    const drive=Math.max(0,Math.min(1,(pulseRate-.85)/1.35));
    function smooth(value, target) {
      const seconds = target > value ? .65-.49*drive : 1.25-.83*drive;
      return value + (target - value) * (1 - Math.exp(-dt / seconds));
    }
    // Ease strong attacks into a small pulse rather than flashing on every
    // tiny variation in a quiet band. Fireworks still get the original beats.
    const attack = Math.max(low - response.bass, mid - response.mid);
    accent = Math.max(accent * Math.exp(-dt / .32),Math.min(50, Math.max(0,attack - 12) * 1.4));
    response.beat = smooth(response.beat,accent*(.15+.85*drive));
    response.bass = smooth(response.bass,Math.max(low,mid * .55));
    response.mid = smooth(response.mid,mid);
    response.treble = smooth(response.treble,high);
    response.level = .35 * response.bass + .5 * response.mid + .15 * response.treble;
    scene.setAudio(response);
  }
  media.addEventListener('playing', syncMeter);
  media.addEventListener('seeked', syncMeter);
  media.addEventListener('pause', resetResponse);
  media.addEventListener('seeking', resetResponse);
  media.addEventListener('trackchange', resetResponse);

  function listen(input) {
    if (input === analyser) return;
    analyser = input;
    const hz = input.context.sampleRate / input.fftSize;
    edges = [25,160,2200,11000].map(f => Math.min(input.frequencyBinCount,Math.max(1,Math.round(f/hz))));
    resetResponse();
    syncMeter();
  }
  function stopPreview() {
    if (!previewTimer) return;
    clearInterval(previewTimer);
    previewTimer = null;
    preview.textContent = 'Preview effects';
    scene?.setAudio(analyser ? response : null);
    syncMeter();
  }
  preview.onclick = () => {
    if (previewTimer) return stopPreview();
    if (!media.paused) { burst(1,bursts.value === 'auto' ? { count: 2 } : null); return; }
    let step = 0;
    function pulse() {
      const bass = 50 + 50 * Math.cos(step * .3);
      if (!sky.hidden) scene?.setAudio({ bass, mid: 100 - bass, treble: bass / 2, beat: step % 12 ? 0 : 100 });
      if (bursts.value === 'auto') {
        if (step === 0 || step === 32) burst(1,{ count: step ? 3 : 1, accent: !!step, delay: flight });
      } else if (step % 12 === 0 && (bursts.value === 'timer' ? step === 0 : step / 12 % Number(bursts.value) === 0)) burst(.96);
      if (++step >= 58) stopPreview();
    }
    preview.textContent = 'Stop preview';
    previewTimer = setInterval(pulse,50);
    syncMeter();
    pulse();
  };
  function destroy() {
    clearInterval(previewTimer);
    unsubscribe?.();
    media.removeEventListener('playing', syncMeter);
    media.removeEventListener('seeked', syncMeter);
    media.removeEventListener('pause', resetResponse);
    media.removeEventListener('seeking', resetResponse);
    media.removeEventListener('trackchange', resetResponse);
    scene?.destroy();
    show?.destroy();
  }
  function setBackground(config) {
    if (!window.GrandBackgrounds) throw new Error('Load Grand Backgrounds JS before setting a scene.');
    stopPreview();
    configureBackground(config);
    heat.value = 'custom';
    controls();
  }
  return {
    listen, driveBackground, stopPreview, destroy, off, setBackground, scope, follow,
    get background() { return scene; },
    get fireworks() { return show; }
  };
}
