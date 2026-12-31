// Keep a dragged window reachable as panels open and the viewport changes.
function movePlayer(element, key = 'grand-player-position', afterReset) {
  const handle = element.querySelector('header');
  const storage=window.grandPlayerPreferences||localStorage;
  let drag, position,suppressClickUntil=0;
  try {
    const stored = key && JSON.parse(storage.getItem(key));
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
    try { storage.setItem(key, JSON.stringify(position)); }
    catch { /* Session only. */ }
  }
  function centre() {
    position = null;
    element.classList.remove('floating');
    element.style.removeProperty('left');
    element.style.removeProperty('top');
    element.dispatchEvent(new Event('playerposition'));
    remember();
    afterReset?.();
  }
  function clamp() {
    if (!position || document.body.classList.contains('showtime')) return;
    if(document.body.dataset.playerPlacement==='inline'||document.body.classList.contains('player-maximized'))return;
    if (element.id === 'workspace' && document.body.classList.contains('minimized')) return;
    place(position);
  }

  function locked() {
    if(element.id==='effectsWindow'&&window.grandVisualizationPlacement?.enabled)return true;
    return element.id !== 'floatingLyrics' && (document.body.dataset.playerPlacement==='inline' || document.body.classList.contains('showtime') || document.body.classList.contains('player-maximized') ||
      (element.id === 'workspace' && document.body.classList.contains('minimized')));
  }
  element.onpointerdown = event => {
    if(locked()||event.isPrimary===false||event.button!==0)return;
    if(event.target.closest('input,textarea,select,a,[contenteditable=true],.player-dock-panel,#resizeEffects'))return;
    if(event.target.closest('button')&&!event.target.closest('#cover'))return;
    const box=element.getBoundingClientRect();drag={id:event.pointerId,x:event.clientX-box.left,y:event.clientY-box.top,startX:event.clientX,startY:event.clientY};
  };
  element.onpointermove=event=>{
    if(drag?.id!==event.pointerId)return;
    if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<5)return;
    if(!drag.moved){drag.moved=true;handle.setPointerCapture(event.pointerId);element.classList.add('player-dragging');}
    event.preventDefault();place({x:event.clientX-drag.x,y:event.clientY-drag.y});if(element.id==='workspace')window.playerMaximize?.previewEdge(event.clientX,event.clientY);
  };
  function endDrag(event){if(!drag||event?.pointerId!==undefined&&event.pointerId!==drag.id)return;const moved=drag.moved;drag=null;element.classList.remove('player-dragging');if(moved){suppressClickUntil=Date.now()+350;if(position)remember();}if(element.id==='workspace')window.playerMaximize?.commitEdge(!moved||event?.type==='pointercancel');}
  element.onpointerup=element.onpointercancel=element.onlostpointercapture=handle.onlostpointercapture=endDrag;
  element.addEventListener('click',event=>{if(event.detail&&Date.now()<suppressClickUntil){event.preventDefault();event.stopImmediatePropagation();}},true);
  handle.ondblclick = event => { if (!event.target.closest('button') && !locked()) centre(); };
  handle.onkeydown = event => {
    if (locked()) return;
    if (event.target !== handle) return;
    if (event.key === 'Home') { event.preventDefault(); return centre(); }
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
  centre.place=place;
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
function setupFullscreenIdle(workspace,isActive,{revealOnActivity=true}={}) {
  const main=workspace.querySelector('main');let timer,lastPointer,hidden=false;
  function hide(){
    if(!isActive()||document.hidden)return;
    if(document.querySelector('dialog[open],:popover-open')){timer=setTimeout(hide,5000);return;}
    if(main.contains(document.activeElement))document.activeElement.blur();
    hidden=true;document.body.classList.add('controls-idle');main.inert=true;
  }
  function refresh(){clearTimeout(timer);hidden=false;document.body.classList.remove('controls-idle');main.inert=false;if(isActive()&&!document.hidden)timer=setTimeout(hide,5000);}
  function activity(event){if(!revealOnActivity&&(hidden||!main.contains(event.target)))return;refresh();}
  function pointermove(event){
    if(Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)){if(lastPointer&&lastPointer.x===event.clientX&&lastPointer.y===event.clientY)return;lastPointer={x:event.clientX,y:event.clientY};}activity(event);
  }
  function focusin(event){if(event.target!==document.body&&event.target!==document.documentElement)activity(event);}
  function visibility(){clearTimeout(timer);if(document.hidden)return;if(revealOnActivity||!hidden||!isActive())refresh();}
  const events=['pointerdown','keydown'];
  document.addEventListener('pointermove',pointermove,{passive:true});document.addEventListener('focusin',focusin);
  for(const name of events)document.addEventListener(name,activity,{passive:true});document.addEventListener('visibilitychange',visibility);
  function destroy(){clearTimeout(timer);main.inert=false;document.body.classList.remove('controls-idle');for(const name of events)document.removeEventListener(name,activity);document.removeEventListener('pointermove',pointermove);document.removeEventListener('focusin',focusin);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',pagehide);window.removeEventListener('pageshow',visibility);}
  function pagehide(event){if(event.persisted)clearTimeout(timer);else destroy();}
  window.addEventListener('pagehide',pagehide);window.addEventListener('pageshow',visibility);
  return {refresh,reveal:refresh,destroy};
}

function setupSplitView(queue) {
  const manager=window.playerMaximize,full=byId('fullShow'),view=byId('effectsWindow');
  for(const button of [byId('expand'),byId('expandEffects')]){button.title=button.ariaLabel='Maximize player';button.onclick=()=>manager.choose();}
  full.onchange=()=>full.checked?manager.choose():manager.set(false);
  document.addEventListener('playerlayoutchange',()=>{
    full.checked=manager.active&&!full.disabled;visuals.scope();
    view.hidden=byId('stage').hidden;document.dispatchEvent(new Event('lyricdisplayrefresh'));
  });
  document.addEventListener('effectschange',()=>{view.hidden=byId('stage').hidden;full.checked=manager.active&&!full.disabled;visuals.scope();});
  if(typeof setupDisplaySelection==='function')setupDisplaySelection({player,visuals,status:message=>{byId('displayAccessStatus').textContent=message;}});
}
