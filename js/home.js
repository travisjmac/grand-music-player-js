// The demo owns the controls. Embeds can still use grand-music-player.js on its own.
const byId = id => document.getElementById(id);
const video = document.createElement('video');
video.playsInline = true;
byId('screen').append(video);
const player = window.GrandMusicPlayer({ audio: video });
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
  byId('play').querySelector('path').setAttribute('d', audio.paused ? 'M7 4v16l13-8z' : 'M5 4h5v16H5zM14 4h5v16h-5z');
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
cover.onload = () => { cover.hidden = false; };
cover.onerror = () => { clearCover(); byId('message').textContent = 'Choose a valid cover image.'; };

const queue = setupQueue(file, openTrack);
byId('open').onclick = () => queue.pick(false);
let selection = 0;
async function openTrack(item, autoplay = true) {
  const request = ++selection;
  if (item.url && !(item.file instanceof File)) {
    player.clear();
    transport('Loading');
    title.textContent = item.file.name.replace(/[.]mp3$/i, '');
    try {
      const [response, text] = await Promise.all([fetch(item.url), demoText(item)]);
      if (!response.ok) throw new Error('Track unavailable');
      const blob = await response.blob();
      if (request !== selection) return;
      if (text) item.sidecar = new Blob([text], { type: 'text/plain' });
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
  title.textContent = track.name.replace(/\.[^.]+$/, '') || track.name;
  title.title = track.name;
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
byId('mute').onclick = () => {
  if (!audio.volume) audio.volume = 0.8;
  audio.muted = !audio.muted && Number(byId('volume').value) > 0;
};
byId('volume').oninput = event => {
  audio.volume = Number(event.target.value) / 100;
  audio.muted = false;
};
function syncVolume() {
  const silent = audio.muted || audio.volume === 0;
  describe(byId('mute'), silent ? 'Unmute' : 'Mute');
  byId('sound').setAttribute('d', silent ? 'M16 9l6 6m-6 0 6-6' : 'M16 8q4 4 0 8m3-11q7 7 0 14');
  byId('volume').value = audio.muted ? 0 : Math.round(audio.volume * 100);
  fill(byId('volume'));
}
audio.onvolumechange = syncVolume;
syncVolume();
byId('mini').onclick = () => {
  const small = panel.classList.toggle('mini');
  document.body.classList.toggle('minimized',small);
  describe(byId('mini'), small ? 'Restore player' : 'Minimize player');
  byId('mini').querySelector('path').setAttribute('d', small ? 'M4 5h16v14H4z' : 'M5 17h14');
};
const largeSpectrum = byId('largeSpectrum');
window.grandPlayer = player;
movePlayer(byId('workspace'));
setupEffectsWindow(byId('effectsWindow'));
movePlayer(byId('floatingLyrics'), 'grand-lyrics-position');
const visuals = setupVisuals(player, {
  songTitle: () => tracks.songTitle(),
  lyricStart: time => tracks.lyricStart(time),
  lyricAt: time => tracks.lyricAt(time)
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

document.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.repeat || event.target !== document.body) return;
  event.preventDefault();
  byId('play').click();
});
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
