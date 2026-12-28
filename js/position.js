// Keep a dragged window reachable as panels open and the viewport changes.
function movePlayer(element, key = 'grand-player-position') {
  const handle = element.querySelector('header');
  let drag, position;
  try {
    const stored = key && JSON.parse(localStorage.getItem(key));
    if (Number.isFinite(stored?.x) && Number.isFinite(stored?.y)) position = stored;
  } catch { /* The player can also move without storage. */ }

  function place(point) {
    const x = Math.max(0, Math.min(innerWidth - element.offsetWidth, point.x));
    const y = Math.max(0, Math.min(innerHeight - element.offsetHeight, point.y));
    element.style.left = Math.round(x) + 'px';
    element.style.top = Math.round(y) + 'px';
    element.classList.add('floating');
    position = { x, y };
    element.dispatchEvent(new Event('playerposition'));
  }
  function remember() {
    if (!key) return;
    try { localStorage.setItem(key, JSON.stringify(position)); }
    catch { /* Session only. */ }
  }
  function centre() {
    position = null;
    element.classList.remove('floating');
    element.style.removeProperty('left');
    element.style.removeProperty('top');
    element.dispatchEvent(new Event('playerposition'));
    remember();
  }
  function clamp() {
    if (!position || document.body.classList.contains('showtime')) return;
    if (element.id === 'workspace' && document.body.classList.contains('minimized')) return;
    place(position);
  }

  function locked() {
    return element.id !== 'floatingLyrics' && (document.body.classList.contains('showtime') ||
      (element.id === 'workspace' && document.body.classList.contains('minimized')));
  }
  handle.onpointerdown = event => {
    if (locked()) return;
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    const box = element.getBoundingClientRect();
    drag = { id: event.pointerId, x: event.clientX - box.left, y: event.clientY - box.top };
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
  };
  handle.onpointermove = event => {
    if (drag?.id === event.pointerId) place({ x: event.clientX - drag.x, y: event.clientY - drag.y });
  };
  handle.onlostpointercapture = () => {
    drag = null;
    if (position) remember();
  };
  handle.ondblclick = event => { if (!event.target.closest('button') && !locked()) centre(); };
  handle.onkeydown = event => {
    if (locked()) return;
    if (event.target !== handle) return;
    if (event.key === 'Home') return centre();
    const direction = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[event.key];
    if (!direction) return;
    event.preventDefault();
    const box = element.getBoundingClientRect();
    const step = event.shiftKey ? 40 : 10;
    place({ x: box.left + direction[0] * step, y: box.top + direction[1] * step });
    remember();
  };
  window.addEventListener('resize', clamp);
  new ResizeObserver(clamp).observe(element);
  clamp();
  return centre;
}

// The dock is part of the moving workspace until its own title bar is dragged.
function setupEffectsWindow(view) {
  const dock = movePlayer(view, null);
  byId('dockEffects').onclick = dock;
  const grip = byId('resizeEffects');
  let drag;
  function resize(width, height) {
    const box = view.getBoundingClientRect();
    const space = innerWidth - box.left - 4;
    view.style.width = Math.max(0,Math.min(width,space)) + 'px';
    view.style.height = Math.max(0,Math.min(height, innerHeight - box.top - 4)) + 'px';
  }
  grip.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, width: view.offsetWidth, height: view.offsetHeight };
    grip.setPointerCapture(event.pointerId);
  };
  grip.onpointermove = event => {
    if (event.pointerId !== drag?.id) return;
    resize(drag.width + event.clientX - drag.x, drag.height + event.clientY - drag.y);
  };
  grip.onlostpointercapture = () => { drag = null; };
  grip.onkeydown = event => {
    const step = event.shiftKey ? 48 : 12;
    const delta = { ArrowLeft: [-step,0], ArrowRight: [step,0], ArrowUp: [0,-step], ArrowDown: [0,step] }[event.key];
    if (!delta) return;
    event.preventDefault();
    resize(view.offsetWidth + delta[0],view.offsetHeight + delta[1]);
  };
}

// Both maximize buttons control the same layout. The browser may decline
// native fullscreen (for example inside an embed), so the layout also fits a tab.
function setupSplitView(queue) {
  const workspace = byId('workspace');
  const view = byId('effectsWindow');
  const full = byId('fullShow');
  const buttons = [byId('expand'), byId('expandEffects')];
  const enterPath = buttons[0].querySelector('path').getAttribute('d');
  const restorePath = 'M10 5v5H5m14 0h-5V5m0 14v-5h5M5 14h5v5';
  let active = false;

  function layout(on) {
    if (active === on) return;
    active = on;
    document.body.classList.toggle('showtime', on);
    if (on && panel.classList.contains('mini')) byId('mini').click();
    queue.split(on);
    view.hidden = !on && byId('stage').hidden;
    full.checked = on && !full.disabled;
    visuals.scope();
    for (const button of buttons) {
      describe(button, on ? 'Restore floating windows' : 'Full-screen visualizer');
      button.setAttribute('aria-pressed',String(on));
      button.querySelector('path').setAttribute('d',on ? restorePath : enterPath);
    }
    if (on) {
      workspace.querySelector('main').scrollTop = 0;
      if (largeSpectrum.hidden === false) spectrum();
    }
    // Reset the viewport clamps on a return to the floating desktop.
    window.dispatchEvent(new Event('resize'));
  }
  function toggle(on) {
    layout(on);
    if (on) {
      document.documentElement.requestFullscreen?.().catch(() => {
        // The split view also works without the browser's fullscreen permission.
      });
    } else if (document.fullscreenElement === document.documentElement) {
      document.exitFullscreen().catch(() => {});
    }
  }
  for (const button of buttons) button.onclick = () => toggle(!active);
  full.onchange = () => toggle(full.checked);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && active) layout(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) toggle(false);
  });
  document.addEventListener('effectschange', () => {
    // Turning off the last engine exits the show. A deliberate maximize
    // with both presets off still offers the music meter on the right.
    if (active && full.disabled) toggle(false);
    else if (active && !full.checked) {
      full.checked = true;
      visuals.scope();
    }
  });
}
