// Compact layout of the existing player. Playback controls keep their listeners.
function setupSlimline({openLayout}) {
  const player=document.getElementById('player'),deck=player.querySelector('.deck');
  const controls=['previousTrack','play','stop','nextTrack','effectsToggle'].map(id=>document.getElementById(id));
  const homes=controls.map(control=>{const marker=document.createComment('Standard '+control.id);control.before(marker);return marker;});
  const playback=document.createElement('div');playback.className='slimline-playback';deck.append(playback);
  const tools=document.createElement('div');tools.id='slimlineTools';tools.setAttribute('role','group');tools.setAttribute('aria-label','Player windows');
  tools.innerHTML='<button type="button" data-slim-panel="playlistPanel" aria-controls="playlistPanel" aria-label="Playlist" title="Playlist"><svg viewBox="0 0 24 24"><path d="M9 6h12M9 12h12M9 18h8M3 6h1M3 12h1M3 18h1"/></svg></button><button type="button" data-slim-panel="lyricsPanel" aria-controls="lyricsPanel" aria-label="Lyrics" title="Lyrics"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 10h12M4 15h16M4 20h9"/></svg></button><button type="button" class="slimline-configure" aria-label="Configure" title="Configure" aria-haspopup="true" aria-controls="slimlineSettings"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6"/></svg></button>';
  deck.append(tools);
  const settings=document.createElement('div');settings.id='slimlineSettings';settings.className='appearance-menu';settings.setAttribute('popover','auto');settings.setAttribute('aria-label','Configure Slimline');
  settings.innerHTML='<button type="button" data-slim-setting="appearance">Appearance</button><button type="button" data-slim-setting="visualizations">Visualization settings</button><button type="button" data-slim-setting="shortcuts">Keyboard shortcuts</button><button type="button" data-slim-setting="layout">Player layout</button><button type="button" data-slim-setting="minimize">Minimize player</button><button type="button" data-slim-setting="bottom">Lock to bottom</button>';
  document.body.append(settings);
  const restore=document.createElement('button');restore.id='slimlineRestore';restore.type='button';restore.hidden=true;restore.ariaLabel=restore.title='Restore floating player';restore.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 10V5h5m4 0h5v5m0 4v5h-5m-4 0H5v-5"/></svg>';restore.onclick=()=>window.playerMaximize.set(false);document.body.append(restore);const minimize=document.createElement('button');minimize.id='slimlineMinimize';minimize.type='button';minimize.hidden=true;minimize.ariaLabel=minimize.title='Minimize player';minimize.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 17h14"/></svg>';minimize.onclick=()=>document.getElementById('mini').click();document.body.append(minimize);
  let moved=false;
  const isSlim=()=>document.body.dataset.playerLayout==='slimline';
  function placePopover(popover,button){const box=button.getBoundingClientRect();popover.style.left=Math.max(8,Math.min(innerWidth-popover.offsetWidth-8,box.right-popover.offsetWidth))+'px';popover.style.top=Math.max(8,Math.min(innerHeight-popover.offsetHeight-8,box.top-popover.offsetHeight-8))+'px';}
  function openPanel(id){const panel=window.grandPlayerPanels[id];panel.open();const rect=player.getBoundingClientRect();panel.floatAt(Math.min(innerWidth-panel.panel.offsetWidth-8,rect.right-panel.panel.offsetWidth),Math.max(8,rect.top-panel.panel.offsetHeight-12));}
  for(const button of tools.querySelectorAll('[data-slim-panel]'))button.onclick=()=>{const panel=window.grandPlayerPanels[button.dataset.slimPanel];if(panel.visible)panel.close();else openPanel(button.dataset.slimPanel);};
  const configure=tools.querySelector('.slimline-configure');configure.onclick=()=>{if(settings.matches(':popover-open'))settings.hidePopover();else{settings.querySelector('[data-slim-setting="bottom"]').textContent=window.playerMaximize.active?'Unlock from bottom':'Lock to bottom';settings.showPopover();placePopover(settings,configure);}};
  settings.addEventListener('toggle',()=>configure.setAttribute('aria-expanded',String(settings.matches(':popover-open'))));
  for(const button of settings.querySelectorAll('button'))button.onclick=()=>{
    settings.hidePopover();const action=button.dataset.slimSetting;
    if(action==='visualizations')window.visualizationPanel.open();
    else if(action==='saved')openPanel('savedTracksPanel');
    else if(action==='shortcuts')document.getElementById('shortcuts').click();
    else if(action==='layout')openLayout();
    else if(action==='minimize')document.getElementById('mini').click();
    else if(action==='bottom')window.playerMaximize.set(!window.playerMaximize.active,'bottom');
    else{document.querySelector('#extras [aria-controls="appearanceMenu"]').click();placePopover(document.getElementById('appearanceMenu'),configure);}
  };
  function sync(){
    const on=isSlim()&&!player.classList.contains('mini');
    if(on&&!window.playerMaximize.active){const workspace=document.getElementById('workspace'),box=player.getBoundingClientRect();workspace.style.left=Math.max(0,Math.min(innerWidth-box.width,box.left))+'px';workspace.style.top=Math.max(0,Math.min(innerHeight-box.height,box.top))+'px';}
    if(moved!==on){moved=on;if(on){playback.append(...controls.slice(0,4));tools.insertBefore(controls[4],configure);}else controls.forEach((control,index)=>homes[index].after(control));}
    playback.hidden=tools.hidden=!on;minimize.hidden=restore.hidden=!(on&&window.playerMaximize.active);minimize.inert=restore.inert=document.body.classList.contains('controls-idle');
    if(!on&&settings.matches(':popover-open'))settings.hidePopover();
    const options=window.grandPlayerUI?.configuration.controls||{};
    tools.querySelector('[data-slim-panel="playlistPanel"]').hidden=options.playlist===false;
    configure.hidden=options.settings===false;
    for(const button of tools.querySelectorAll('[data-slim-panel]'))button.setAttribute('aria-expanded',String(window.grandPlayerPanels[button.dataset.slimPanel].visible));
    if(isSlim()){const lock=window.playerMaximize.active,expand=document.getElementById('expand');expand.title=expand.ariaLabel=lock?'Unlock from bottom':'Lock to bottom';}
    document.body.style.setProperty('--slimline-dock-height',Math.ceil(player.getBoundingClientRect().height+(window.playerMaximize.active&&isSlim()?12:16))+'px');
  }
  new ResizeObserver(sync).observe(player);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class','data-player-layout']});
  document.addEventListener('playerlayoutchange',sync);document.addEventListener('dockpanelschange',sync);window.addEventListener('resize',sync);
  return {sync,openPanel};
}
