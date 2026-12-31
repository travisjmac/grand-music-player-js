// The queue belongs to this listening session. Saved copies stay independent.
// Reuse the same small timing file for the playlist reader and playback.
async function demoText(item) {
  if (!item.url) return '';
  if (typeof item.lyrics === 'string') return item.lyrics;
  if (item.timedText === undefined) {
    const address = item.url.replace(/[.]mp3(?=$|[?#])/i,'.lrc');
    if (address === item.url) return '';
    item.timedText = fetch(address)
      // Many sites answer a missing file with a web page.
      .then(response => response.ok && !/html/i.test(response.headers.get('content-type') || '') ? response.text() : '')
      .catch(() => '');
  }
  const text = await item.timedText;
  if (!text) delete item.timedText;
  return text;
}

async function demoCover(item) {
  if(!item.coverUrl)return null;
  item.coverDownload ??= fetch(item.coverUrl).then(response=>response.ok?response.blob():null).catch(()=>null);
  return item.coverDownload;
}

function setupQueue(picker, openTrack, setArtwork) {
  const get = id => document.getElementById(id);
  const list = get('playlist');
  const playlistButton=document.querySelector('.tabs button[aria-controls="queue"]');
  const sharedPlaylist=createPlaylistPanel({content:get('queue'),anchor:()=>get('player'),buttons:[playlistButton]});
  const tabs = document.querySelectorAll('.tabs button[aria-controls]:not(#more):not([data-visualization-configure]):not([aria-controls="playlistPanel"]):not([aria-controls="lyrics"]):not([aria-controls="library"]):not([aria-controls="appearance"])');
  const items = [
    'The-Unlocked-Mind.mp3',
    'Built-You-a-Sky.mp3',
    'chaos-and-calm.mp3',
    'Four-Weeks.mp3',
    'I-Still-Want-to-Build.mp3',
    'The-One-They-Call.mp3',
    'The-Price-of-Standing-Still.mp3',
    'The-Work-Was-Never-the-Weight.mp3',
    'Wobbly-Windows-Dream-Big-ace.mp3',
    'You-Were-Losing-Me.mp3',
  ].map(name => {
    const extensions={'Built-You-a-Sky.mp3':'jpeg','The-One-They-Call.mp3':'jpeg','The-Price-of-Standing-Still.mp3':'jpeg','Wobbly-Windows-Dream-Big-ace.mp3':'webp'};
    return {file:{name},url:'audio/'+name,coverUrl:'assets/covers/'+name.replace(/[.]mp3$/i,'.'+(extensions[name]||'jpg'))};
  });
  let current = 0;
  let shuffled=false,history=[],remaining=[];
  const shuffleButton=get('shuffle');
  function syncShuffle(){
    const available=new Set(items);
    history=history.filter(item=>available.has(item));
    remaining=remaining.filter(item=>available.has(item));
    available.delete(items[current]);
    for(const item of history)available.delete(item);
    for(const item of remaining)available.delete(item);
    for(const item of available){
      const index=Math.floor(Math.random()*(remaining.length+1));
      remaining.splice(index,0,item);
    }
  }
  shuffleButton.onclick=()=>{
    shuffled=!shuffled;
    history=[];
    remaining=[];
    shuffleButton.setAttribute('aria-pressed',String(shuffled));
    if(shuffled)syncShuffle();
    document.dispatchEvent(new Event('playerqueuechange'));
  };
  let adding = false;
  const coverPicker=document.createElement('input');coverPicker.type='file';coverPicker.accept='image/png,image/jpeg,image/webp';coverPicker.hidden=true;coverPicker.className='queue-art-picker';document.body.append(coverPicker);let coverItem;
  function updateCover(item=items[current]){if(!item)return;coverItem=item;coverPicker.click();}
  function resetCover(item=items[current]){if(!item)return;setArtwork?.(item,Object.hasOwn(item,'originalCover')?item.originalCover:item.track?.cover??item.cover??null);}
  coverPicker.onchange=()=>{const image=coverPicker.files[0],item=coverItem;coverPicker.value='';if(image&&item)setArtwork?.(item,image);};

  const extras = get('extras');
  const more = get('more');
  function toggleMore(open) {
    extras.hidden = !open;
    more.setAttribute('aria-expanded',String(open));
    document.dispatchEvent(new Event('dockpanelschange'));
  }
  more.onclick = () => {
    if (extras.hidden) switchPanel('appearance');
    else {
      switchPanel('');
      toggleMore(false);
    }
  };
  function switchPanel(id) {
    if(id==='queue'){sharedPlaylist.open();toggleMore(false);id='';}
    if (id) toggleMore(id === 'library' || id === 'appearance' || id === 'visuals');
    for (const button of tabs) {
      const target = button.getAttribute('aria-controls');
      const active = target === id;
      get(target).open = active;
      button.setAttribute('aria-expanded', String(active));
    }
  }
  for (const button of tabs) {
    const id = button.getAttribute('aria-controls');
    button.onclick = () => switchPanel(get(id).open ? '' : id);
    get(id).ontoggle = () => button.setAttribute('aria-expanded', String(get(id).open));
  }

  let dragging, trigger;
  const menu = get('trackMenu');
  const details = get('trackDetails');
  menu.addEventListener('toggle', () => {
    if (!menu.matches(':popover-open')) trigger?.setAttribute('aria-expanded','false');
  });

  function move(item, destination) {
    const from = items.indexOf(item);
    if (from < 0) return;
    const playing = items[current];
    items.splice(from,1);
    const to = destination > from ? destination - 1 : destination;
    items.splice(to,0,item);
    current = items.indexOf(playing);
    render();
    reveal(to);
    list.children[to].querySelector('.track-options').focus({ preventScroll: true });
  }

  async function showDetails(item, lyrics) {
    const body = get('detailBody');
    const site = get('detailSite');
    get('detailHeading').textContent = lyrics ? 'Lyrics' : 'Song info';
    get('detailSong').textContent = item.title || item.track?.songTitle || item.file.name.replace(/[.][^.]+$/, '');
    site.hidden = true;
    site.removeAttribute('href');
    body.textContent = 'Loading…';
    details.showModal();
    try {
      if (lyrics) {
        let text = item.track?.lyrics ?? item.saved?.lyrics ?? await item.sidecar?.text();
        if (!text && item.track?.transcript) text = item.track.transcript.map(p => p.word).join(' ');
        if (!text && item.url) text = await demoText(item);
        if (!text && !item.url && window.jsmediatags) {
          const file = item.file instanceof Blob ? item.file : await fetch(item.url).then(r => {
            if (!r.ok) throw new Error();
            return r.blob();
          });
          const tags = await new Promise((resolve,reject) => new jsmediatags.Reader(file)
            .setTagsToRead(['lyrics','TXXX']).read({ onSuccess: data => resolve(data.tags), onError: reject }));
          text = tags.lyrics?.lyrics || tags.lyrics;
        }
        if (details.open && item === detailItem) body.textContent = text
          ? String(text).replace(/(?:\[|<)(?:\d+:)?\d+:\d+(?:[.,]\d+)?(?:\]|>)/g,'').trim()
          : 'No lyrics available for this song.';
      } else {
        const info = item.info;
        body.textContent = info.description || '';
        if (info.url) {
          site.href = info.url;
          site.hidden = false;
        }
      }
    } catch {
      if (item === detailItem) body.textContent = 'Could not read the lyrics for this song.';
    }
  }

  let detailItem;
  function showOptions(item, button) {
    const index = items.indexOf(item);
    if (index < 0) return;
    trigger = button;
    menu.replaceChildren();
    function action(label, run, disabled = false) {
      const control = document.createElement('button');
      control.textContent = label;
      control.disabled = disabled;
      control.onclick = () => {
        menu.hidePopover();
        button.focus({ preventScroll: true });
        run();
      };
      menu.append(control);
    }
    action('Play next', () => {
      if(shuffled){
        remaining=[item,...remaining.filter(entry=>entry!==item)];
        document.dispatchEvent(new Event('playerqueuechange'));
      }else move(item,current+1);
    },index===current||(shuffled?remaining[0]===item:index===current+1));
    action('Update cover art',()=>updateCover(item));
    action('Reset cover art',()=>resetCover(item));
    action('View lyrics', () => { detailItem = item; showDetails(item,true); });
    if (item.info?.description) action('Song info', () => { detailItem = item; showDetails(item,false); });
    if (item.info?.url) {
      const link = document.createElement('a');
      link.textContent = 'Song website ↗';
      link.href = item.info.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.onclick = () => menu.hidePopover();
      menu.append(link);
    }
    action('Move to end', () => move(item,items.length), index === items.length-1);
    action('Remove from playlist', () => {
      items.splice(index,1);
      if (index < current) current--;
      render();
      list.children[Math.min(index,items.length-1)]?.lastElementChild.focus();
    }, index === current);
    button.setAttribute('aria-expanded','true');
    menu.showPopover();
    const rect = button.getBoundingClientRect();
    menu.style.left = Math.max(4,rect.right - menu.offsetWidth) + 'px';
    menu.style.top = (rect.bottom + menu.offsetHeight < innerHeight ? rect.bottom : Math.max(4,rect.top-menu.offsetHeight)) + 'px';
    menu.querySelector('button:enabled').focus({ preventScroll: true });
  }

  function render() {
    if(shuffled)syncShuffle();
    menu.hidePopover();
    dragging = null;
    get('total').textContent = items.length;
    get('position').textContent = items.length ? (current + 1) + ' / ' + items.length : '';
    get('trim').disabled = current + 1 >= items.length;
    list.replaceChildren();
    if (!items.length) list.textContent = 'Choose one or more tracks to start a playlist.';
    items.forEach((item,index) => {
      const row = document.createElement('li');
      const track = document.createElement('button');
      const label = document.createElement('span');
      label.textContent = item.file.name;
      track.title = item.file.name;
      track.append(label);
      track.onclick = () => start(index);
      if (index === current) track.setAttribute('aria-current','true');
      row.append(track);
      const options = document.createElement('button');
      options.className = 'track-options';
      options.textContent = '⋯';
      options.setAttribute('aria-label', 'Options for ' + item.file.name);
      options.setAttribute('aria-controls','trackMenu');
      options.setAttribute('aria-expanded','false');
      options.onclick = () => showOptions(item, options);
      row.append(options);
      row.draggable = true;
      row.ondragstart = event => {
        dragging = item;
        event.dataTransfer.setData('text/plain', item.file.name);
        event.dataTransfer.effectAllowed = 'move';
      };
      row.ondragover = event => {
        if (!dragging || dragging === item) return;
        event.preventDefault();
        const rect = row.getBoundingClientRect();
        row.dataset.drop = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
      };
      row.ondragleave = () => delete row.dataset.drop;
      row.ondrop = event => {
        event.preventDefault();
        if (dragging) move(dragging, index + Number(row.dataset.drop === 'after'));
        dragging = null;
      };
      row.ondragend = () => {
        dragging = null;
        for (const target of list.children) delete target.dataset.drop;
      };
      list.append(row);
    });
    document.dispatchEvent(new Event('playerqueuechange'));
  }

  function reveal(index) {
    const row = list.children[index];
    if (row) list.scrollTop = row.offsetTop - list.clientHeight / 3;
  }
  function start(index, autoplay = true, backwards=false) {
    if(shuffled&&index!==current){
      if(!backwards&&items[current])history.push(items[current]);
      remaining=remaining.filter(item=>item!==items[index]);
    }
    current = index;
    const item = items[current];
    render();
    reveal(current);
    openTrack(item, autoplay);
  }
  function pick(append) {
    adding = append;
    picker.click();
  }
  async function readInfo(file) {
    if (!file || file.size > 512 * 1024) return;
    try {
      const text = (await file.text()).trim();
      const info = /[.]json$/i.test(file.name) ? JSON.parse(text) : { description: text };
      const description = typeof info?.description === 'string' ? info.description.trim() : '';
      let url = '';
      if (typeof info?.url === 'string' && /^https?:\/\//i.test(info.url.trim())) {
        try { url = new URL(info.url).href; } catch { /* Keep the description. */ }
      }
      if (description || url) return { description, url };
    } catch { /* A malformed optional sidecar must not prevent playback. */ }
  }
  let importId = 0;
  picker.onchange = async () => {
    const request = ++importId;
    const infoFiles = new Map();
    const chosen = [];
    const lyrics = new Map();
    const stem = file => file.name.replace(/\.[^.]+$/, '').toLowerCase();
    for (const file of picker.files) {
      if (/\.info(?:\.txt|\.json)?$/i.test(file.name)) {
        infoFiles.set(file.name.replace(/\.info(?:\.txt|\.json)?$/i,'').toLowerCase(), file);
      } else if (/\.json$/i.test(file.name)) {
        infoFiles.set(stem(file), file);
      } else if (/\.(lrc|vtt|srt|txt)$/i.test(file.name)) {
        if (file.size <= 512 * 1024) lyrics.set(stem(file), file);
      } else {
        chosen.push({ file });
      }
    }
    for (const item of chosen) item.sidecar = lyrics.get(stem(item.file));
    picker.value = '';
    if (!chosen.length) return;
    await Promise.all(chosen.map(async item => {
      item.info = await readInfo(infoFiles.get(stem(item.file)));
    }));
    if (request !== importId) return;
    if (!adding) items.length = 0;
    items.push(...chosen);
    if (items.length === chosen.length) start(0);
    else render();
    if (items.length > 1) switchPanel('queue');
  };
  get('add').onclick = () => pick(true);
  get('trim').onclick = () => { items.length = current + 1; render(); };
  render();
  // In the split layout the queue is the main lower pane. The other
  // controls can temporarily take its place without changing playback.
  let previousPanel;
  function split(active) {
    if (active) {
      previousPanel = document.querySelector('#player details[open]')?.id || '';
      switchPanel('queue');
    } else {
      switchPanel(previousPanel || '');
      if (!previousPanel) toggleMore(false);
    }
  }
  return {
    split, pick, updateCover, resetCover,
    select:start,get entries(){return items.slice();},get currentIndex(){return current;},
    loadDemo() {
      sharedPlaylist.close();
      if(items.length)start(0, false);else render();
    },
    saved(file, saved) {
      items.push({ file, saved, info: saved?.info });
      start(items.length-1);
      switchPanel('queue');
    },
    get hasNext(){return shuffled?remaining.length>0:current+1<items.length;},
    get hasPrevious(){return shuffled?history.length>0:current>0;},
    next(autoplay=true) {
      if(!this.hasNext)return;
      start(shuffled?items.indexOf(remaining[0]):current+1,autoplay);
    },
    previous(autoplay=true) {
      if(!this.hasPrevious)return;
      if(!shuffled)return start(current-1,autoplay);
      remaining.unshift(items[current]);
      start(items.indexOf(history.pop()),autoplay,true);
    }
  };
}
