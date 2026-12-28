// Demo additions. Files and optional artwork stay in this browser.
function setupTracks({ audio, openTrack, setCover, title }) {
  const get = id => document.getElementById(id);
  const words = get('words');
  const message = get('message');
  let current, cues = [], last = -1, lastWord = -1;

  let source = '', mapping, mappedDuration;
  let detected, needsTiming = false;
  let started = false, attempted = false;
  const isMP3 = track => /[.]mp3$/i.test(track?.file.name || '');
  function readLyrics(text = '', transcript = current?.transcript) {
    source = text;
    detected = transcript;
    const duration = audio.duration;
    mappedDuration = duration;
    const result = mapLyrics(text, duration, mapping?.profile);
    needsTiming = !text.trim() || result.untimed || result.estimated;
    if (transcript?.length) {
      if (!text.trim()) {
        result.cues = vocalCues(transcript);
        result.timing = 'Whisper · English';
      } else if (needsTiming && Number.isFinite(duration) && duration > 0) {
        const matched = alignLyrics(result,transcript,duration,transcript === current?.transcript);
        if (!matched) result.timing = 'Estimated · no match';
      }
    }
    // A duration estimate can run far ahead of the singer during an intro.
    // Show the supplied text without highlighting until vocal anchors arrive.
    if (result.untimed && isMP3(current) && auto.value !== 'manual' &&
        (!transcript?.length || result.timing === 'Estimated · no match')) {
      result.cues = [];
      result.timing = !started && auto.value === 'during' ? 'Scan on play' : 'Waiting for vocal timing';
    }
    cues = result.cues;
    last = -1;
    words.replaceChildren();
    get('timing').textContent = result.timing;
    plain = cues.length ? '' : text;
    if (!cues.length) words.textContent = plain || 'Add an LRC, VTT, SRT or text file to this track.';
    words.scrollTop = 0;
    displayLyrics();

    const estimate = (result.untimed || result.estimated) && (!isMP3(current) || auto.value === 'manual');
    if (estimate && current && Number.isFinite(duration) && duration > 0 && duration <= 900 && !mapping) {
      const pending = mapping = {};
      scanSong(current.file).then(profile => {
        if (pending !== mapping || !profile) return;
        pending.profile = profile;
        if (source) readLyrics(source,detected);
      }).catch(() => { /* Keep duration-based timing if decoding is unavailable. */ });
    }
  }
  audio.addEventListener('durationchange', () => {
    if (source && Number.isFinite(audio.duration) && audio.duration !== mappedDuration) readLyrics(source,detected);
  });

  // Text bursts need the current cue even with the lyrics panel closed.
  function cueAt(t) {
    let low = 0, high = cues.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (cues[mid].start <= t) low = mid + 1;
      else high = mid;
    }
    const cue = cues[low-1];
    if (!cue || t >= cue.end) return -1;
    // During an instrumental gap inside a supplied line, clear every display.
    if (cue.parts[0]?.end !== undefined) {
      const i = cue.parts.findLastIndex(part => part.start <= t);
      if (i < 0) return -1;
      const end = cue.parts[i].end;
      const next = cue.parts[i+1]?.start ?? cue.end;
      if (t >= end && next-end > .65) return -1;
    }
    return low-1;
  }
  // A positive delay moves the displayed words later without moving playback.
  let delayMs = 0;
  function offsetKey() {
    return 'grand-player-lyrics:' + current.key;
  }
  function adjust(value, save = true) {
    delayMs = Number.isFinite(value) ? Math.max(-60000, Math.min(60000, Math.round(value))) : 0;
    get('lyricOffset').textContent = (delayMs > 0 ? '+' : '') + delayMs + ' ms';
    if (current && save) {
      try {
        if (delayMs) localStorage.setItem(offsetKey(), String(delayMs));
        else localStorage.removeItem(offsetKey());
      } catch { /* The adjustment still works in this session. */ }
    }
    sync();
  }
  get('earlier').onclick = () => adjust(delayMs - 100);
  get('later').onclick = () => adjust(delayMs + 100);
  get('resetOffset').onclick = () => adjust(0);
  function lyricTime(seconds) { return seconds - delayMs / 1000; }

  function lyricStart(t) {
    const time = lyricTime(t);
    const cue = cues[cueAt(time)];
    return cue && time >= cue.start && time < cue.end ? cue.start : null;
  }

  function lyricAt(t) {
    if (!cues.length) return '';
    const cue = cues[cueAt(lyricTime(t))];
    return cue ? cue.parts.map(part => part.word).join('') : '';
  }
  const placement = get('placement');
  const bar = get('lyricBar'), popup = get('floatingLyrics'), line = get('floatingLine'), stageText = get('showLine');
  const frameButton = get('ghost');
  let mirror, plain = '', spans = [], painted = -1;
  function displayLyrics() {
    const fullscreen = get('fullShow').checked && !get('fullShow').disabled;
    const stageOption = placement.querySelector('[value=stage]');
    stageOption.disabled = !fullscreen;
    if (!fullscreen && placement.value === 'stage') placement.value = 'bar';
    bar.hidden = placement.value !== 'bar' || (!cues.length && !plain);
    popup.hidden = placement.value !== 'window';
    stageText.hidden = placement.value !== 'stage' || !fullscreen;
    mirror = !bar.hidden ? bar : !popup.hidden ? line : !stageText.hidden ? stageText : null;
    for (const output of [bar,line,stageText]) output.replaceChildren();
    if (mirror && !cues.length) {
      mirror.textContent = plain || '';
      mirror.scrollTop = 0;
    }
    painted = lastWord = -1;
    spans = [];
    sync();
  }
  placement.onchange = displayLyrics;
  get('closeLyrics').onclick = () => { placement.value = 'bar'; displayLyrics(); };
  frameButton.onclick = () => {
    const faded = popup.classList.toggle('ghost');
    frameButton.setAttribute('aria-pressed',String(faded));
    frameButton.title = faded ? 'Restore frame' : 'Fade lyrics frame';
    frameButton.setAttribute('aria-label',frameButton.title);
  };
  function contextLine(cue) {
    const row = document.createElement('div');
    row.className = 'lyric-context';
    row.textContent = cue.parts.map(part => part.word).join('').trim();
    return row;
  }

  function sync() {
    if (!cues.length) return;
    const time = lyricTime(audio.currentTime);
    const index = cueAt(time);
    if (index !== last) {
      lastWord = -1;
      last = index;
      words.replaceChildren();
      if (index >= 0) {
        const row = document.createElement('div');
        row.className = 'current';
        for (const part of cues[index].parts) {
          const span = document.createElement('span');
          span.textContent = part.word;
          span.dataset.time = part.start;
          span.tabIndex = 0;
          span.setAttribute('role','button');
          span.title = 'Seek to ' + clock(part.start);
          row.append(span);
        }
        const previous = cues[index-1], next = cues[index+1];
        if (previous && cues[index].start - previous.end < 4) words.append(contextLine(previous));
        words.append(row);
        if (next && next.start - cues[index].end < 4) words.append(contextLine(next));
        words.scrollTop = 0;
      }
    }
    if (mirror && painted !== index) {
      painted = index;
      mirror.replaceChildren();
      spans = [];
      if (index >= 0) {
        const row = words.querySelector('.current').cloneNode(true);
        mirror.append(row);
        spans = [...row.children];
        mirror.scrollTop = 0;
      }
    }
    if (index < 0) return;
    const parts = cues[index].parts;
    const singing = parts.findLastIndex(part => part.start <= time && (part.end === undefined || time < part.end));
    if (singing === lastWord) return;
    lastWord = singing;
    for (const targets of [words.querySelector('.current').children, spans]) {
      for (const span of targets) span.classList.remove('lit','sing');
      const span = targets[singing];
      if (!span) continue;
      span.classList.add('lit','sing');
      const owner = span.closest('.synced,#words');
      if (!owner?.clientHeight) continue;
      owner.scrollTop = span.offsetTop - (owner.clientHeight - span.offsetHeight) / 2;
    }
  }
  function seekWord(event) {
    const word = event.target.closest('[data-time]');
    if (!word || !Number.isFinite(audio.duration)) return;
    event.preventDefault();
    audio.currentTime = Math.max(0,Math.min(audio.duration,Number(word.dataset.time) + delayMs / 1000));
  }
  for (const output of [words,bar,line,stageText]) {
    output.addEventListener('click',seekWord);
    output.addEventListener('keydown',event => {
      if (event.key === 'Enter' || event.key === ' ') seekWord(event);
    });
  }

  const auto = get('autoScan');
  const scan = get('scanVocals');
  const recognizer = setupTranscription((track,parts,done) => {
    if (current !== track) return;
    if (done) track.transcript = parts;
    readLyrics(track.lyrics,parts || track.transcript);
  });
  function cancelScan() {
    if (recognizer.busy) {
      recognizer.stop('Scan cancelled.');
      readLyrics(current?.lyrics);
    }
  }
  audio.addEventListener('playing', () => {
    started = true;
    if (current && !attempted) scanIfNeeded(current);
  });
  function scanIfNeeded(track) {
    // Playback can start before the tag reader returns saved timing or a sidecar.
    if (track.lyrics === undefined || (auto.value === 'during' && !started)) return;
    if (track === current && auto.value !== 'manual' && needsTiming &&
        !track.transcript && /[.]mp3$/i.test(track.file.name)) {
      attempted = true;
      get('timing').textContent = 'Scanning vocals';
      recognizer.start(track);
    }
  }
  scan.onclick = () => {
    if (recognizer.busy) cancelScan();
    else if (current) { attempted = true; recognizer.start(current); }
  };
  auto.onchange = () => {
    if (auto.value === 'manual') {
      cancelScan();
      readLyrics(current?.lyrics);
    }
    else if (current && !scan.disabled) scanIfNeeded(current);
  };
  get('lyrics').ontoggle = () => { if (get('lyrics').open) sync(); };
  displayLyrics();
  audio.addEventListener('timeupdate', sync);
  get('addText').onclick = () => get('textFile').click();
  get('textFile').onchange = async event => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    if (file.size > 512 * 1024) { get('timing').textContent = '512 KB maximum'; return; }
    const track = current;
    const text = await file.text();
    if (current !== track) return;
    recognizer.stop();
    if (track) track.lyrics = text;
    readLyrics(text);
    if (track) scanIfNeeded(track);
  };

  function art(blob) {
    if (current) current.cover = blob;
    setCover(blob);
  }
  get('cover').onclick = get('chooseArt').onclick = () => get('art').click();
  get('art').onchange = event => {
    const [image] = event.target.files;
    event.target.value = '';
    if (image) art(image);
  };
  get('clearArt').onclick = () => art(null);

  function select(item) {
    const { file, saved, sidecar } = item;
    recognizer.stop('English · Local processing · First use downloads Whisper');
    scan.disabled = true;
    mapping = null;
    item.track ??= saved || { file, key: file.name + ':' + file.size + ':' + file.lastModified };
    started = attempted = false;
    const track = current = item.track;
    if (item.url && sidecar) get('scanStatus').textContent = 'Word timing from the song’s LRC file';
    if (item.info) track.info = item.info;
    let savedDelay = 0;
    try { savedDelay = Number(localStorage.getItem(offsetKey())); } catch { /* Storage unavailable. */ }
    adjust(savedDelay, false);
    if (track.transcript) get('scanStatus').textContent = track.transcript.length + ' words detected';
    get('save').disabled = true;
    message.textContent = saved ? 'Playing a saved copy.' : 'Save this file in this browser.';
    readLyrics(track.lyrics);
    if (track.lyrics !== undefined) scanIfNeeded(track);
    if (track.cover !== undefined) setCover(track.cover);
    if (sidecar && !track.transcript && track.lyrics === undefined) {
      sidecar.text().then(text => {
        if (track !== current || track.lyrics !== undefined || track.transcript || !text.trim()) return;
        recognizer.stop();
        track.lyrics = text;
        readLyrics(text);
        scanIfNeeded(track);
      }).catch(() => { if (track === current) message.textContent = 'Unable to read the lyrics file.'; });
    }
    function noTags() {
      if (current !== track || sidecar || track.lyrics !== undefined) return;
      track.lyrics = '';
      scanIfNeeded(track);
    }
    if (!window.jsmediatags) {
      noTags();
      return;
    }
    const fields = ['title','artist','picture','lyrics','SYLT'];
    new jsmediatags.Reader(file).setTagsToRead(fields).read({
      onSuccess({ tags }) {
        if (track !== current) return;
        if (tags.title) track.songTitle = String(tags.title);
        if (tags.title) title.textContent = [tags.title, tags.artist].filter(Boolean).join(' — ');
        if (track.cover === undefined && tags.picture?.data) {
          art(new Blob([new Uint8Array(tags.picture.data)], { type: tags.picture.format }));
        }
        if (sidecar || track.transcript || track.lyrics !== undefined) return;
        const embedded = tags.lyrics?.lyrics || tags.lyrics;
        const text = typeof embedded === 'string' ? embedded : '';
        track.lyrics = text;
        readLyrics(text);
        if (tags.SYLT && file.size && !/<(?:\d+:)?\d+:\d+/.test(track.lyrics)) {
          syncedLyrics(file).then(timed => {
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

  let database;
  function store(mode, operation) {
    database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open('grand-music-player', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('songs', { keyPath: 'key' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return database.then(db => new Promise((resolve, reject) => {
      const tx = db.transaction('songs', mode);
      const request = operation(tx.objectStore('songs'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    }));
  }
  async function list() {
    try {
      const keys = await store('readonly', songs => songs.getAllKeys());
      get('savedCount').textContent = keys.length;
      get('tracks').replaceChildren();
      for (const key of keys) {
        const row = document.createElement('li');
        const load = document.createElement('button');
        load.textContent = key.replace(/:\d+:\d+$/, '');
        load.onclick = async () => {
          const song = await store('readonly', songs => songs.get(key)).catch(() => null);
          if (song) openTrack(song.file, song);
          else message.textContent = 'Saved file unavailable.';
        };
        const remove = document.createElement('button');
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', 'Remove saved copy of ' + load.textContent);
        remove.onclick = async () => {
          try {
            await store('readwrite', songs => songs.delete(key));
            message.textContent = 'Saved copy removed.';
            await list();
          } catch { message.textContent = 'Unable to remove this copy.'; }
        };
        row.append(load, remove);
        get('tracks').append(row);
      }
    } catch { message.textContent = 'Storage unavailable. Try localhost.'; }
  }
  get('save').onclick = async () => {
    const item = current;
    if (!item) return;
    get('save').disabled = true;
    try {
      await store('readwrite', songs => songs.put(item));
      if (item === current) message.textContent = 'Saved in this browser.';
      await list();
    } catch { message.textContent = 'Could not save. Check browser storage space.'; }
    finally { if (current === item) get('save').disabled = false; }
  };
  list();

  const root = document.documentElement;
  const prefs = {
    skin(input) { root.dataset.skin = input.value; get('skinName').textContent = input.selectedOptions[0].text; },
    textSize(input) { root.style.setProperty('--scale',input.value / 100); },
    highlight(input) { root.style.setProperty('--highlight',input.value); }
  };
  for (const [name, apply] of Object.entries(prefs)) {
    const input = get(name);
    const key = 'grand-player-' + name;
    try {
      const value = localStorage.getItem(key);
      if (value && (input.type !== 'select-one' || [...input.options].some(o => o.value === value))) input.value = value;
    } catch { /* Preferences are optional. */ }
    input.oninput = () => {
      apply(input);
      try { localStorage.setItem(key,input.value); } catch { /* Session only. */ }
    };
    apply(input);
  }

  return {
    select, sync, lyricAt, lyricStart,
    songTitle: () => current?.songTitle || title.textContent,
    ready(file) { if (current?.file === file) scan.disabled = get('save').disabled = false; },
    failed() { recognizer.stop(); scan.disabled = true; mapping = null; current = null; get('save').disabled = true; readLyrics(); setCover(null); }
  };
}
