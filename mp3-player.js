// Grand Music Player JS — a local file player with one reusable audio element.
window.GrandMusicPlayer = function({ audio = new Audio(), target } = {}) {
  audio.controls = true;
  let url = null;

  // A media element can only be routed through Web Audio once. All listeners
  // read the same analyser, and only the source is connected to the speakers.
  let analyser, source, bins, frame;
  const listeners = new Set();
  let hits = 0, average = 0, lastHit = 0;
  const reset = () => { hits = average = 0; lastHit = performance.now(); };

  function getAnalyser() {
    if (lifecycle.signal.aborted) return null;
    if (!analyser) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return null;
      const context = new Context();
      const meter = context.createAnalyser();
      meter.fftSize = 2048;
      meter.smoothingTimeConstant = .55;
      try {
        source = context.createMediaElementSource(audio);
      } catch (error) {
        context.close();
        throw error;
      }
      source.connect(context.destination);
      source.connect(meter);
      analyser = meter;
      bins = new Uint8Array(meter.frequencyBinCount);
    }
    const context = analyser.context;
    if (context.state === 'suspended') context.resume().catch(() => {});
    return analyser;
  }

  function sample(now) {
    if (audio.paused || !listeners.size) return;
    frame = requestAnimationFrame(sample);
    analyser.getByteFrequencyData(bins);
    const end = Math.max(1, Math.floor(160 * analyser.fftSize / analyser.context.sampleRate));
    let bass = 0;
    for (let i = 1; i <= end; i++) bass += bins[i];
    bass /= end * 255;
    const hit = bass > Math.max(.15, average * 1.24) && now - lastHit > 260;
    average += .12 * (bass - average);
    if (!hit || audio.seeking || audio.readyState < 3) return;
    lastHit = now;
    const beat = { count: ++hits, strength: bass, time: audio.currentTime };
    for (const callback of listeners) {
      try { callback(beat); } catch (error) { console.error('Beat listener failed',error); }
    }
  }

  function startListening() {
    cancelAnimationFrame(frame);
    if (listeners.size && getAnalyser()) frame = requestAnimationFrame(sample);
  }
  function onBeat(callback) {
    if (lifecycle.signal.aborted) throw new Error('Player destroyed.');
    if (typeof callback !== 'function') throw new TypeError('Expected a beat callback.');
    listeners.add(callback);
    if (listeners.size === 1 && !audio.paused) startListening();
    return () => {
      listeners.delete(callback);
      if (!listeners.size) cancelAnimationFrame(frame);
    };
  }
  const lifecycle = new AbortController();
  const events = { signal: lifecycle.signal };
  audio.addEventListener('play', () => {
    if (analyser || listeners.size) getAnalyser();
  }, events);
  audio.addEventListener('playing', startListening, events);
  audio.addEventListener('pause', () => cancelAnimationFrame(frame), events);
  audio.addEventListener('seeking', reset, events);
  audio.addEventListener('loadstart', reset, events);

  function clear() {
    if (!url) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    URL.revokeObjectURL(url);
    url = null;
  }

  async function play(file, { autoplay = true } = {}) {
    if (lifecycle.signal.aborted) throw new Error('Player destroyed.');
    const next = URL.createObjectURL(file);
    clear();
    url = next;
    audio.src = next;
    audio.dispatchEvent(new CustomEvent('trackchange', { detail: { file } }));
    if (url !== next) return false;
    if (!autoplay) {
      audio.load();
      return true;
    }
    try {
      await audio.play();
    } catch (error) {
      // A new selection or a switch to the demo can interrupt an earlier play().
      if (url !== next) return false;
      if (error.name !== 'NotAllowedError') clear();
      throw error;
    }
    return url === next;
  }

  if (target) {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'audio/mpeg,.mp3,audio/*';
    picker.hidden = true;
    const open = document.createElement('button');
    open.type = 'button';
    open.textContent = 'Open MP3';
    open.addEventListener('click', () => picker.click(), events);
    const status = document.createElement('output');
    status.textContent = 'Choose a song from your device.';
    target.append(open, picker, status, audio);

    picker.addEventListener('change', async () => {
      const [file] = picker.files;
      picker.value = '';
      if (!file) return;
      status.textContent = file.name;
      try {
        await play(file);
      } catch (error) {
        status.textContent = error.name === 'NotAllowedError'
          ? 'Press Play to start the song.'
          : 'This file could not be played. Choose another song.';
      }
    }, events);
  }

  function destroy() {
    if (lifecycle.signal.aborted) return;
    lifecycle.abort();
    clear();
    cancelAnimationFrame(frame);
    listeners.clear();
    source?.disconnect();
    analyser?.disconnect();
    analyser?.context.close();
  }

  return { audio, play, clear, getAnalyser, onBeat, destroy };
};
