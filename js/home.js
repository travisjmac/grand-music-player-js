// The demo owns the controls. Embeds can still use grand-music-player.js on its own.
const byId = id => document.getElementById(id);
const video = document.createElement('video');
video.playsInline = true;
byId('screen').append(video);
const player = window.GrandMusicPlayer({ audio: video, askToPlayOnLoad:window.grandMusicPlayerOptions?.askToPlayOnLoad===true,startMusicMessage:window.grandMusicPlayerOptions?.startMusicMessage });
const { audio } = player;
audio.controls = false;
audio.volume = 0.8;
const file = byId('file');
const seek = byId('seek');
const title = byId('title');
const state = byId('state');
const panel = byId('player');

function describe(button, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
}

function fill(input) {
  input.style.setProperty('--fill', 100 * input.value / (input.max || 100) + '%');
}

function clock(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function updateTime() {
  seek.disabled = !Number.isFinite(audio.duration);
  seek.max = seek.disabled ? 1 : audio.duration;
  seek.value = audio.currentTime;
  fill(seek);
  const text = clock(audio.currentTime) + ' / ' + clock(audio.duration);
  byId('length').textContent = text;
  seek.setAttribute('aria-valuetext', text);
}

function transport(status) {
  state.textContent = status;
  describe(byId('play'), audio.paused ? 'Play' : 'Pause');
  describe(byId('cover'), audio.paused ? 'Play' : 'Pause');
  for (const button of [byId('play'),byId('cover')]) {
    button.querySelector('path').setAttribute('d', audio.paused ? 'M7 4v16l13-8z' : 'M5 4h5v16H5zM14 4h5v16h-5z');
  }
}

let artwork;
const cover = byId('cover').querySelector('img');
function clearCover() {
  cover.hidden = true;
  cover.removeAttribute('src');
  if (artwork) URL.revokeObjectURL(artwork);
  artwork = null;
}
function setCover(blob) {
  clearCover();
  if (!blob) return;
  artwork = URL.createObjectURL(blob);
  cover.src = artwork;
}
cover.draggable=false;cover.addEventListener('dragstart',event=>event.preventDefault());
cover.onload = () => { cover.hidden = false; };
cover.onerror = () => { clearCover(); byId('message').textContent = 'Choose a valid cover image.'; };

const queue = setupQueue(file, openTrack,(item,blob)=>tracks.setArtwork(item,blob));
window.playerMaximize=setupPlayerMaximize({button:byId('expand'),anchor:()=>byId('player'),media:audio,autoHide:window.grandMusicPlayerOptions?.autoHide!==false,beforeChange(on){if(on&&panel.classList.contains('mini'))byId('mini').click();}});
byId('open').onclick = () => queue.pick(false);
byId('previousTrack').onclick=()=>queue.previous(!audio.paused);
byId('nextTrack').onclick=()=>queue.next(!audio.paused);
function refreshTrackButtons(){byId('previousTrack').disabled=!queue.hasPrevious;byId('nextTrack').disabled=!queue.hasNext;}
document.addEventListener('playerqueuechange',refreshTrackButtons);refreshTrackButtons();
let selection = 0;
async function openTrack(item, autoplay = true) {
  const request = ++selection;
  if (item.url && !(item.file instanceof File)) {
    player.clear();
    transport('Loading');
    title.textContent = item.title || item.file.name.replace(/[.]mp3$/i, '');
    try {
      const [response, text, image] = await Promise.all([fetch(item.url), demoText(item), demoCover(item)]);
      if (!response.ok) throw new Error('Track unavailable');
      const blob = await response.blob();
      if (request !== selection) return;
      if (text) item.sidecar = new Blob([text], { type: 'text/plain' });
      item.cover=image;
      item.file = new File([blob], item.file.name, { type: 'audio/mpeg', lastModified: 0 });
    } catch {
      if (request === selection) {
        transport('Error');
        title.textContent = 'Unable to load this song. Choose another track.';
      }
      return;
    }
  }
  const track = item.file;
  visuals.stopPreview();
  clearCover();
  title.textContent = item.title || track.name.replace(/\.[^.]+$/, '') || track.name;
  title.title = item.title || track.name;
  transport('Loading');
  byId('screen').hidden = true;
  enableAnalysis();
  const scanFirst = byId('autoScan').value === 'before' && /[.]mp3$/i.test(track.name);
  const pending = player.play(track,{ autoplay: autoplay && !scanFirst });
  tracks.select(item);
  try {
    if (await pending) {
      if (!autoplay || scanFirst) transport('Press play');
      tracks.ready(track);
    }
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      transport('Press play');
      tracks.ready(track);
    } else {
      transport('Error');
      tracks.failed();
      title.textContent = 'Choose a playable MP3 or MP4';
    }
  }
}

byId('play').onclick = async () => {
  if (!audio.src) return;
  if (!audio.paused) return audio.pause();
  enableAnalysis();
  try { await audio.play(); }
  catch (error) { if (error.name !== 'AbortError') transport('Press play'); }
};
byId('cover').onclick = () => byId('play').click();
byId('stop').onclick = () => {
  visuals.stopPreview();
  if (!audio.src) return;
  audio.pause();
  audio.currentTime = 0;
  transport('Stopped');
};
byId('repeat').onclick = event => {
  audio.loop = !audio.loop;
  event.currentTarget.setAttribute('aria-pressed', String(audio.loop));
};
seek.oninput = () => { audio.currentTime = Number(seek.value); updateTime(); };
audio.ontimeupdate = audio.ondurationchange = updateTime;
let lastAudibleVolume=audio.volume||.8;
byId('mute').onclick = () => {
  if(audio.muted||!audio.volume){if(!audio.volume)audio.volume=lastAudibleVolume;audio.muted=false;}
  else audio.muted=true;
};
byId('volume').oninput = event => {
  audio.volume = Number(event.target.value) / 100;
  audio.muted = false;
};
function syncVolume() {
  if(audio.volume>0)lastAudibleVolume=audio.volume;
  const silent = audio.muted || audio.volume === 0;
  describe(byId('mute'), silent ? 'Unmute' : 'Mute');
  byId('sound').setAttribute('d', silent ? 'M16 9l6 6m-6 0 6-6' : 'M16 8q4 4 0 8m3-11q7 7 0 14');
  byId('volume').value = audio.muted ? 0 : Math.round(audio.volume * 100);
  fill(byId('volume'));
}
audio.onvolumechange = syncVolume;
syncVolume();
byId('mini').onclick = () => {
  window.playerMaximize?.set(false);
  const small = panel.classList.toggle('mini');
  document.body.classList.toggle('minimized',small);
  describe(byId('mini'), small ? 'Restore player' : 'Minimize player');
  byId('mini').querySelector('path').setAttribute('d', small ? 'M4 5h16v14H4z' : 'M5 17h14');
  document.dispatchEvent(new CustomEvent('playerminimizechange',{detail:{minimized:small}}));
};
const largeSpectrum = byId('largeSpectrum');
window.grandPlayer = player;
window.placePlayer=movePlayer(byId('workspace'),undefined,()=>window.revealPlayer?.()).place;
setupEffectsWindow(byId('effectsWindow'));
movePlayer(byId('floatingLyrics'), 'grand-lyrics-position');
const visuals = setupVisuals(player, {
  songTitle: () => tracks.songTitle(),
  lyricStart: time => tracks.lyricStart(time),
  lyricAt: time => tracks.lyricAt(time),
  sync:()=>tracks.sync()
});
window.grandPlayerEffects = visuals;
const canvas = byId('spectrum');
const ctx = canvas.getContext('2d');
const gradient = ctx.createLinearGradient(0,0,canvas.width,0);
['#53e8ff','#63ffc7','#ffde66','#ff888b','#c887ff'].forEach((color,index) => gradient.addColorStop(index / 4,color));
function spectrum(data) {
  const columns = 70;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = gradient;
  // A single dim row keeps the meter visible during a quiet passage.
  ctx.globalAlpha = .43;
  for (let i = 0; i < columns; i++) ctx.fillRect(i * 10,56,7,3.5);
  ctx.globalAlpha = 1;
  for (let i = 0; i < columns; i++) {
    const x = i / columns;
    const bin = Math.round(2 * 400 ** x);
    const level = data ? data[bin] / 255 : .45 + .19 * Math.sin(i * .34) + .11 * Math.cos(i * 1.47) + .12 * Math.sin(i * .72);
    const bars = Math.round(level * 12);
    for (let j = 0; j < bars; j++) ctx.fillRect(i * 10, 56 - j * 5, 7, 3.5);
  }
  if (!largeSpectrum.hidden && document.body.classList.contains('showtime')) {
    const layer = largeSpectrum.getContext('2d');
    layer.clearRect(0,0,canvas.width,canvas.height);
    layer.drawImage(canvas,0,0);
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
audio.addEventListener('seeked', () => tracks.sync());
audio.onplaying = () => {
  visuals.stopPreview();
  transport('Playing');
  cancelAnimationFrame(frame);
  if (bins) frame = requestAnimationFrame(sample);
};
audio.onpause = () => {
  cancelAnimationFrame(frame);
  if (audio.src) transport(audio.ended ? 'Ended' : audio.currentTime ? 'Paused' : 'Stopped');
  spectrum();
};
audio.onended = () => {
  transport('Ended');
  queue.next();
};

// Dialogs must not inherit the dock's pointer-events or hidden/inert state.
for(const popup of document.querySelectorAll('#workspace>dialog'))document.body.append(popup);
const shortcutHelp=byId('keyboardShortcuts');
byId('closeShortcuts').onclick=()=>shortcutHelp.close();
const toggleShortcutHelp=()=>shortcutHelp.open?shortcutHelp.close():shortcutHelp.showModal();
byId('shortcuts').onclick=toggleShortcutHelp;
if(byId('openMilkSettings'))byId('openMilkSettings').onclick=()=>window.visualizationPanel.open('milkdrop');
let lastLyricPlacement='bar';
document.addEventListener('keydown', event => {
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey)return;
  const key=event.key.toLowerCase();
  if(shortcutHelp.open&&(key==='h'||key==='?'||key==='escape')){
    event.preventDefault();if(!event.repeat)shortcutHelp.close();return;
  }
  if(event.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
  if(key==='h'||key==='?'){event.preventDefault();if(!event.repeat)toggleShortcutHelp();return;}
  if(document.querySelector('dialog[open]'))return;
  if((key===' '||key==='enter')&&event.target.closest?.('button,a,[role="button"]'))return;
  // Shift+digits produces punctuation on many keyboards; use the physical digit
  // code too, while accepting unshifted/numpad digits as ordinary layer selection.
  if(event.shiftKey&&(event.code==='Digit6'||key==='6'||key==='^')){
    event.preventDefault();
    if(!event.repeat)visuals.shortcutLook(6);
    return;
  }
  const layerKey=/^Digit[1-5]$/.test(event.code)?Number(event.code.slice(-1)):/^[1-5]$/.test(key)?Number(key):0;
  if(layerKey){event.preventDefault();if(!event.repeat){if(event.shiftKey)visuals.shortcutLook(layerKey);else visuals.selectLayer(layerKey);}return;}
  const buttons={' ':'play',m:'mute',r:'repeat',f:'expand',enter:'expand',v:'effectsToggle'};
  if(buttons[key]){event.preventDefault();if(!event.repeat)byId(buttons[key]).click();return;}
  if(['[',']','/','\\','{','}'].includes(key)){
    event.preventDefault();if(event.repeat)return;
    if(key==='['||key===']')visuals.cycleBackground(key==='['?-1:1);
    else if(key==='/')visuals.cycleLook();else if(key==='\\')visuals.randomize();
    else if(key==='{')visuals.randomLayers();else visuals.cycleLayers();
    return;
  }
  if(key==='p'||key==='pageup'||key==='n'||key==='pagedown'||event.shiftKey&&(key==='arrowleft'||key==='arrowright')){
    event.preventDefault();if(event.repeat)return;
    if(key==='p'||key==='pageup'||key==='arrowleft')queue.previous(!audio.paused);else queue.next(!audio.paused);
    return;
  }
  if(key==='l'){
    event.preventDefault();if(event.repeat)return;
    const placement=byId('placement');
    if(placement.value==='off'){
      const option=placement.querySelector('[value="'+lastLyricPlacement+'"]');
      placement.value=option&&!option.disabled?lastLyricPlacement:'bar';
    }else{lastLyricPlacement=placement.value;placement.value='off';}
    placement.dispatchEvent(new Event('change'));return;
  }
  if(key==='arrowleft'||key==='arrowright'){
    if(!Number.isFinite(audio.duration))return;
    event.preventDefault();audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+(key==='arrowright'?1:-1)*5));updateTime();
  }else if(key==='arrowup'||key==='arrowdown'){
    event.preventDefault();audio.muted=false;audio.volume=Math.max(0,Math.min(1,audio.volume+(key==='arrowup' ? .05 : -.05)));
  }
});
for(const [id,key]of Object.entries({play:'Space',mute:'M',repeat:'R',expand:'F Enter',effectsToggle:'V',shortcuts:'H Shift+/'}))byId(id).setAttribute('aria-keyshortcuts',key);
const tracks = setupTracks({ audio, openTrack: queue.saved, setCover, title });
audio.onloadedmetadata = () => {
  byId('screen').hidden = audio.videoWidth === 0;
  updateTime();
};
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  cancelAnimationFrame(frame);
  visuals.destroy();
  player.destroy();
  clearCover();
});
queue.loadDemo();
