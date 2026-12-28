// The queue belongs to this listening session. Saved copies stay independent.
function setupQueue(picker, openTrack) {
  const get = id => document.getElementById(id);
  const list = get('playlist');
  const tabs = document.querySelectorAll('.tabs button:not(#more)');
  const items = [
    'The-Unlocked-Mind.mp3',
    'Built-You-a-Sky.mp3',
    'Called-It-Four-Weeks.mp3',
    'chaos-and-calm.mp3',
    'Four-Weeks.mp3',
    'Hey-Dan-Ive-Got-the-Pencil-Out.mp3',
    'I-Still-Want-to-Build.mp3',
    'The-One-They-Call.mp3',
    'The-Price-of-Standing-Still.mp3',
    'The-Work-Was-Never-the-Weight.mp3',
    'travis-and-joely-chaos-and-calm-old.mp3',
    'Wobbly-Windows-Dream-Big-ace.mp3',
    'Wobbly-Windows-Dream-Big-upstep.mp3',
    'Wobbly-Windows-Dream-Big-yue2.mp3',
    'You-Were-Losing-Me.mp3',
  ].map(name => ({ file: { name }, url: 'audio/' + name }));
  let current = 0;
  let adding = false;

  const extras = get('extras');
  const more = get('more');
  function toggleMore(open) {
    extras.hidden = !open;
    more.setAttribute('aria-expanded',String(open));
  }
  more.onclick = () => {
    if (extras.hidden) switchPanel('appearance');
    else {
      switchPanel('');
      toggleMore(false);
    }
  };
  function switchPanel(id) {
    if (!id && document.body.classList.contains('showtime')) id = 'queue';
    if (id) toggleMore(id === 'library' || id === 'appearance');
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

  function render() {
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
      if (index > current + 1) {
        const next = document.createElement('button');
        next.textContent = 'Play next';
        next.onclick = () => {
          items.splice(index,1);
          items.splice(current + 1,0,item);
          render();
          list.children[current+1].firstChild.focus({ preventScroll: true });
          reveal(current + 1);
        };
        row.append(next);
      }
      list.append(row);
    });
  }

  function reveal(index) {
    const row = list.children[index];
    if (row) list.scrollTop = row.offsetTop - list.clientHeight / 3;
  }
  function start(index, autoplay = true) {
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
  picker.onchange = () => {
    const chosen = [];
    const lyrics = new Map();
    const stem = file => file.name.replace(/\.[^.]+$/, '').toLowerCase();
    for (const file of picker.files) {
      if (/\.(lrc|vtt|srt|txt)$/i.test(file.name)) {
        if (file.size <= 512 * 1024) lyrics.set(stem(file), file);
      } else {
        chosen.push({ file });
      }
    }
    for (const item of chosen) item.sidecar = lyrics.get(stem(item.file));
    picker.value = '';
    if (!chosen.length) return;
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
      previousPanel = document.querySelector('details[open]')?.id || '';
      switchPanel('queue');
    } else {
      switchPanel(previousPanel || '');
      if (!previousPanel) toggleMore(false);
    }
  }
  return {
    split, pick,
    loadDemo() {
      switchPanel('queue');
      start(0, false);
    },
    saved(file, saved) {
      items.push({ file, saved });
      start(items.length-1);
      switchPanel('queue');
    },
    next() { if (current + 1 < items.length) start(current+1); }
  };
}
