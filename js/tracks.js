// Demo additions. Files and optional artwork stay in this browser.
function setupTracks({ audio, openTrack, setCover, title }) {
  const get = id => document.getElementById(id);
  const storage=window.grandPlayerPreferences||localStorage;
  const words = get('words');
  const message = get('message');
  let current, cues = [], last = -1, lastWord = -1;

  let source = '', mapping, mappedDuration;
  let detected, needsTiming = false;
  let started = false, attempted = false;
  const isMP3 = track => /[.]mp3$/i.test(track?.file.name || '');
  const repairToggle=get('repairTiming'),gapInput=get('repairGap'),repairStatus=get('repairStatus');
  const lyricsEnabled=()=>get('placement').value!=='off';
  const gapLimit=()=>Math.max(3,Math.min(60,Number(gapInput.value)||10));
  try {
    repairToggle.checked=storage.getItem('grand-player-repair-timing')!=='false';
    gapInput.value=storage.getItem('grand-player-repair-gap')||'10';
    const placement=get('placement'),saved=storage.getItem('grand-player-lyric-placement');
    if([...placement.options].some(option=>option.value===saved&&!option.disabled))placement.value=saved;
  } catch { /* Settings still work for this session. */ }
  async function prepareRepair(pending,text,duration) {
    try {
      pending.key=await lyricRepairKey(current.file,text,gapLimit()).catch(()=>null);
      if(pending!==mapping||!lyricsEnabled())return;
      const stored=await timingCache('readonly',pending.key).catch(()=>null);
      if(pending!==mapping||!lyricsEnabled())return;
      if(validTimingCache(stored,duration)) {
        pending.cache=stored;
      } else {
        repairStatus.textContent='Analysing local audio structure…';
        pending.profile=await scanSong(current.file);
      }
      if(pending!==mapping||!lyricsEnabled())return;
      if(!pending.cache&&!pending.profile)repairStatus.textContent='Audio timing unavailable; original timing kept.';
      readLyrics(source,detected);
    } catch {
      if(pending===mapping)repairStatus.textContent='Could not analyse timing; original timing kept.';
    }
  }
  function readLyrics(text = '', transcript = current?.transcript) {
    source = text;
    detected = transcript;
    const duration = audio.duration;
    mappedDuration = duration;
    const signature=text+'\u0000'+duration+'\u0000'+gapLimit();
    if(mapping&&mapping.signature!==signature)mapping=null;
    const result = mapLyrics(text, duration, mapping?.profile);
    const diagnosis=inspectLyricTiming(result,duration,gapLimit());
    const canRepair=lyricsEnabled()&&repairToggle.checked&&text.trim()&&Number.isFinite(duration)&&duration>0&&duration<=900;
    if(canRepair&&mapping?.cache) {
      result.cues=structuredClone(mapping.cache.cues);
      result.timing=mapping.cache.timing;
      repairStatus.textContent='Saved audio timing loaded from this browser.';
    } else if(canRepair&&mapping?.profile) {
      const repair=repairLyricTiming(result,mapping.profile,duration,gapLimit());
      repairStatus.textContent=repair.changed?'Timing repaired from audio · estimated':diagnosis.gaps.length?'Long gaps analysed; plausible supplied timing kept.':'Timing checked.';
      if((repair.changed||diagnosis.gaps.length)&&!mapping.saved) {
        const pending=mapping;
        pending.saved=true;
        const record={key:pending.key,version:LYRIC_REPAIR_VERSION,timing:result.timing,cues:structuredClone(result.cues),updatedAt:Date.now()};
        if(validTimingCache(record,duration)&&pending.key)timingCache('readwrite',pending.key,record).then(()=>{
          if(pending===mapping&&lyricsEnabled())repairStatus.textContent=repair.changed?'Audio timing repaired and saved in this browser · estimated':'Timing check saved in this browser; supplied anchors kept.';
        }).catch(()=>{if(pending===mapping)repairStatus.textContent='Timing repaired for this session; browser storage unavailable.'});
      }
    }
    needsTiming = !text.trim() || result.untimed || result.estimated;
    if (transcript?.length&&!mapping?.cache&&!mapping?.profile) {
      if (!text.trim()) {
        result.cues = vocalCues(transcript);
        result.timing = 'Whisper · English';
      } else if (needsTiming && Number.isFinite(duration) && duration > 0) {
        const matched = alignLyrics(result,transcript,duration,transcript === current?.transcript);
        if (!matched) result.timing = 'Estimated · no match';
      }
    }
    cues = result.cues;
    const fullText=cues.length?cues.map(cue=>cue.parts.map(part=>part.word).join('').trim()).filter(Boolean).join('\n'):text.trim();
    if(get('lyricText').value!==fullText)get('lyricText').value=fullText;
    last = -1;
    words.replaceChildren();
    get('timing').textContent = result.timing;
    plain = cues.length ? '' : text;
    if (!cues.length) words.textContent = plain || 'Add an LRC, VTT, SRT or text file to this track.';
    words.scrollTop = 0;
    displayLyrics();
    if(!recognizer.busy)scan.textContent=text.trim()?'Repair timing':'Scan vocals';
    updateLyricActions();
    if(canRepair&&diagnosis.needed&&current&&!mapping) {
      repairStatus.textContent='Checking saved timing…';
      const pending=mapping={signature};
      prepareRepair(pending,text,duration);
    } else if(!canRepair) {
      repairStatus.textContent=lyricsEnabled()?'':'Lyrics off; audio analysis disabled.';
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
        if (delayMs) storage.setItem(offsetKey(), String(delayMs));
        else storage.removeItem(offsetKey());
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
  const placementSettings=get('placementSettings');
  get('configureLyrics').onclick=()=>get('lyricSettings').showModal();
  placementSettings.onchange=()=>{placement.value=placementSettings.value;placement.dispatchEvent(new Event('change'));};
  const bar = get('lyricBar'), popup = get('floatingLyrics'), line = get('floatingLine'), stageText = get('showLine');
  const frameButton = get('ghost');
  let mirror, plain = '', spans = [], stageSpans=[], painted = -1,displayState='',previewingLyrics=false;
  document.addEventListener('lyricpreviewchange',event=>{
    previewingLyrics=event.detail===true;stageSpans=[];
    if(previewingLyrics&&mirror===stageText)mirror=null;
  });
  const displayMode=()=>[placement.value,get('fullShow').checked&&!get('fullShow').disabled,document.body.classList.contains('showtime'),document.body.classList.contains('word-fireworks'),document.body.classList.contains('visualizations-on')].join(':');
  function displayLyrics() {
    const fullscreen = document.body.classList.contains('visualizations-on')||document.body.classList.contains('showtime')||get('fullShow').checked && !get('fullShow').disabled;
    const stageOption = placement.querySelector('[value=stage]');
    stageOption.disabled = !fullscreen;
    if (!fullscreen && placement.value === 'stage') placement.value = 'bar';
    placementSettings.replaceChildren(...[...placement.options].map(option=>option.cloneNode(true)));
    placementSettings.value=placement.value;
    displayState=displayMode();
    // Reserve the selected bar even before lyrics load or between vocal cues.
    bar.hidden = placement.value !== 'bar';
    popup.hidden = placement.value !== 'window';
    const wordEffects=document.body.classList.contains('word-fireworks')&&lyricsEnabled();
    stageText.hidden = !previewingLyrics&&!wordEffects&&!(fullscreen&&lyricsEnabled());
    mirror = !bar.hidden ? bar : !popup.hidden ? line : !stageText.hidden ? stageText : null;
    if(previewingLyrics&&mirror===stageText)mirror=null;
    for (const output of [bar,line,stageText])if(output!==stageText||!previewingLyrics)output.replaceChildren();
    if (mirror && !cues.length) {
      mirror.textContent = plain || '';
      mirror.scrollTop = 0;
    }
    painted = lastWord = -1;
    spans = [];stageSpans=[];
    sync();
  }
  document.addEventListener('effectschange',()=>{if(displayState!==displayMode())displayLyrics()});
  document.addEventListener('lyricdisplayrefresh',displayLyrics);
  placement.onchange = () => {
    try{storage.setItem('grand-player-lyric-placement',placement.value)}catch{}
    if(!lyricsEnabled()){mapping=null;cancelScan()}
    readLyrics(source,detected);
    document.dispatchEvent(new Event('lyricvisibilitychange'));
  };
  repairToggle.onchange=gapInput.onchange=()=>{
    gapInput.value=String(gapLimit());
    try{
      storage.setItem('grand-player-repair-timing',String(repairToggle.checked));
      storage.setItem('grand-player-repair-gap',gapInput.value);
    }catch{}
    mapping=null;readLyrics(source,detected);
  };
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
        row.dataset.end=cues[index].end+delayMs/1000;
        row.dataset.cueStart=cues[index].start+delayMs/1000;
        for (const part of cues[index].parts) {
          const span = document.createElement('span');
          span.textContent = part.word;
          span.dataset.time = part.start;
          span.tabIndex = 0;
          span.setAttribute('role','button');
          span.title = 'Seek to ' + clock(part.start);
          row.append(span);
        }
        words.append(row);
        words.scrollTop = 0;
      }
    }
    if ((mirror||!stageText.hidden) && painted !== index) {
      painted = index;
      mirror?.replaceChildren();
      if(mirror!==stageText&&!previewingLyrics)stageText.replaceChildren();
      spans = [];stageSpans=[];
      if (index >= 0) {
        const row = words.querySelector('.current').cloneNode(true);
        if(mirror){mirror.append(row);spans=[...row.children];mirror.scrollTop=0}
        if(!stageText.hidden&&mirror!==stageText&&!previewingLyrics){const stageRow=row.cloneNode(true);stageText.append(stageRow);stageSpans=[...stageRow.children]}
      }
    }
    if (index < 0) return;
    const parts = cues[index].parts;
    const singing = parts.findLastIndex(part => part.start <= time && (part.end === undefined || time < part.end));
    if (singing === lastWord) return;
    lastWord = singing;
    for (const targets of [words.querySelector('.current').children, spans,stageSpans]) {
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
  function updateLyricActions(){
    const button=get('generateLyrics'),hasLyrics=!!get('lyricText').value.trim();
    button.hidden=hasLyrics&&!recognizer.busy;button.disabled=scan.disabled;
    button.textContent=recognizer.busy?'Cancel generation':'Generate lyrics';
    const status=get('generateStatus');status.hidden=button.hidden;
    status.textContent=get('scanStatus').textContent;
  }
  get('generateLyrics').onclick=()=>{
    if(!lyricsEnabled()){placement.value='bar';placement.dispatchEvent(new Event('change'));}
    scan.click();updateLyricActions();
  };
  const scanObserver=new MutationObserver(updateLyricActions);
  scanObserver.observe(scan,{attributes:true,attributeFilter:['disabled'],childList:true,subtree:true,characterData:true});
  scanObserver.observe(get('scanStatus'),{childList:true,subtree:true,characterData:true});
  updateLyricActions();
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
    if (track === current && lyricsEnabled() && !source.trim() && auto.value !== 'manual' && needsTiming &&
        !track.transcript && /[.]mp3$/i.test(track.file.name)) {
      attempted = true;
      get('timing').textContent = 'Scanning vocals';
      recognizer.start(track);
    }
  }
  scan.onclick = () => {
    if (recognizer.busy) cancelScan();
    else if(current&&source.trim()){
      repairToggle.checked=true;mapping=null;readLyrics(source,detected);
    }
    else if (current&&lyricsEnabled()) { attempted = true; recognizer.start(current); }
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
  get('uploadArt').onclick = get('chooseArt').onclick = () => get('art').click();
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
    if(item.cover!==undefined&&track.cover===undefined)track.cover=item.cover;
    if (item.url && sidecar) get('scanStatus').textContent = 'Word timing from the song’s LRC file';
    if (item.info) track.info = item.info;
    // A title supplied by the page outranks the song's own tags.
    if (item.title) track.songTitle = item.title;
    let savedDelay = 0;
    try { savedDelay = Number(storage.getItem(offsetKey())); } catch { /* Storage unavailable. */ }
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
        if (tags.title && !item.title) track.songTitle = String(tags.title);
        if (item.title || tags.title) title.textContent = [track.songTitle, tags.artist].filter(Boolean).join(' — ');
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

  function store(mode, operation) {
    return openPlayerDatabase().then(db => new Promise((resolve, reject) => {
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
      const value = storage.getItem(key);
      if (value && (input.type !== 'select-one' || [...input.options].some(o => o.value === value))) input.value = value;
    } catch { /* Preferences are optional. */ }
    input.oninput = () => {
      apply(input);
      try { storage.setItem(key,input.value); } catch { /* Session only. */ }
    };
    apply(input);
  }

  return {
    select, sync, lyricAt, lyricStart,
    setArtwork(item,blob){if(!item)return;if(!Object.hasOwn(item,'originalCover'))item.originalCover=item.track?.cover??item.cover??null;item.cover=blob;item.track??=item.saved||{file:item.file,key:item.file.name+':'+item.file.size+':'+item.file.lastModified};item.track.cover=blob;if(current===item.track)setCover(blob);document.dispatchEvent(new Event('playerartworkchange'));},
    songTitle: () => current?.songTitle || title.textContent,
    ready(file) { if (current?.file === file) scan.disabled = get('save').disabled = false; },
    failed() { recognizer.stop(); scan.disabled = true; mapping = null; current = null; get('save').disabled = true; readLyrics(); setCover(null); }
  };
}
