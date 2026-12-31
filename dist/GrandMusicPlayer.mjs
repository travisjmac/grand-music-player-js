// Grand Music Player JS v0.2.2 — a local file player with one reusable audio element.
const GrandMusicPlayer = function({ audio = new Audio(), target, askToPlayOnLoad = false, startMusicMessage } = {}) {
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
  const startPrompt=GrandMusicPlayer.promptOnLoad(audio,{enabled:askToPlayOnLoad===true,message:startMusicMessage});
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
    if (!autoplay || startPrompt.pending) {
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
    startPrompt.destroy();
    clear();
    cancelAnimationFrame(frame);
    listeners.clear();
    source?.disconnect();
    analyser?.disconnect();
    analyser?.context.close();
  }

  return { audio, play, clear, getAnalyser, onBeat, destroy };
};

// One explicit opt-in per page load; declining never starts playback.
GrandMusicPlayer.promptOnLoad=function(audio,{enabled=false,message='This page is best viewed with the music designed for it. Would you like to hear the song?',onStart=()=>audio.play()}={}){
  let pending=enabled===true,dialog,finished=false;
  const lifecycle=new AbortController(),events={signal:lifecycle.signal};
  function finish(){pending=false;finished=true;dialog?.close();dialog?.remove();lifecycle.abort();}
  function show(){
    if(!pending||finished||dialog||!audio.src)return;
    if(!document.getElementById('grand-music-prompt-style')){const style=document.createElement('style');style.id='grand-music-prompt-style';style.textContent='.music-start-prompt::backdrop{background:rgba(2,6,18,.72);backdrop-filter:blur(3px)}';document.head.append(style);}
    dialog=document.createElement('dialog');dialog.className='music-start-prompt';dialog.setAttribute('aria-label','Start music?');
    Object.assign(dialog.style,{maxWidth:'min(400px,90vw)',padding:'24px',border:'1px solid #8298bb',borderRadius:'14px',background:'#11182b',color:'#edf3ff',font:'15px/1.5 system-ui',boxShadow:'0 20px 80px #0009'});
    dialog.innerHTML='<h2 style="margin:0 0 8px;font-size:21px">Start music?</h2><p class="music-start-message"></p><p class="music-prompt-hint">Choose Start music or Not now to continue.</p><p class="start-music-status" role="status"></p><div style="display:flex;gap:10px"><button type="button" class="start-music">Start music</button><button type="button" class="skip-music">Not now</button></div>';
    dialog.querySelector('.music-start-message').textContent=typeof message==='string'&&message.trim()?message:'This page is best viewed with the music designed for it. Would you like to hear the song?';
    document.body.append(dialog);
    for(const button of dialog.querySelectorAll('button'))Object.assign(button.style,{padding:'10px 16px',border:'1px solid #8298bb',borderRadius:'7px',background:'#28334b',color:'#edf3ff',font:'600 14px system-ui',cursor:'pointer'});
    dialog.querySelector('.start-music').onclick=async()=>{
      pending=false;const start=dialog.querySelector('.start-music');start.disabled=true;
      try{await onStart();finish();}catch{if(!dialog?.isConnected)return;dialog.querySelector('.start-music-status').textContent='Music could not start. Try again, or choose Not now.';start.disabled=false;}
    };
    dialog.querySelector('.skip-music').onclick=finish;
    dialog.addEventListener('cancel',event=>{event.preventDefault();finish();});
    dialog.showModal();dialog.querySelector('.skip-music').focus();
  }
  if(pending){audio.pause();audio.addEventListener('loadedmetadata',show,events);audio.addEventListener('canplay',show,events);audio.addEventListener('loadstart',show,events);queueMicrotask(show);}
  return {get pending(){return pending;},destroy(){pending=false;finished=true;dialog?.remove();lifecycle.abort();}};
};

GrandMusicPlayer.version = '0.2.2';

export {GrandMusicPlayer};
export default GrandMusicPlayer;
