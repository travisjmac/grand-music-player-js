// Reuse existing controls and their listeners; no duplicate queue or media player.
{
  const primary=()=>document.getElementById('player');
  const candidates=()=>[primary(),...Object.values(window.grandPlayerPanels).filter(item=>item.visible).map(item=>item.panel)];
  const lyrics=createDockablePanel({id:'lyricsPanel',title:'Lyrics',priority:2,content:document.getElementById('lyrics'),anchor:()=>playerPanelAnchor(primary,2),anchors:candidates,edges:['bottom','left'],buttons:[document.querySelector('[aria-controls="lyrics"]')]});
  const saved=createDockablePanel({id:'savedTracksPanel',title:'Saved tracks',disabled:true,priority:3,defaultDock:'free',content:document.getElementById('library'),anchor:()=>playerPanelAnchor(primary,3),anchors:candidates,edges:['bottom','left','right'],buttons:[document.querySelector('[aria-controls="library"]')]});
  const appearance=document.getElementById('appearance'),appearanceButton=document.querySelector('[aria-controls="appearance"]');
  const popover=document.createElement('div');popover.id='appearanceMenu';popover.className='appearance-menu';popover.setAttribute('popover','auto');popover.setAttribute('aria-label','Appearance');document.body.append(popover);popover.append(appearance);appearance.removeAttribute('name');appearance.open=true;
  appearanceButton.setAttribute('aria-controls','appearanceMenu');appearanceButton.setAttribute('aria-haspopup','true');appearanceButton.onclick=()=>{if(popover.matches(':popover-open'))popover.hidePopover();else{popover.showPopover();const box=appearanceButton.getBoundingClientRect();popover.style.left=Math.max(8,Math.min(innerWidth-popover.offsetWidth-8,box.left))+'px';popover.style.top=Math.max(8,Math.min(innerHeight-popover.offsetHeight-8,box.bottom+4))+'px';}};
  popover.addEventListener('toggle',()=>appearanceButton.setAttribute('aria-expanded',String(popover.matches(':popover-open'))));
  const toolbar=window.grandPlaylistPanel.panel.querySelector('.playlist-toolbar');toolbar.hidden=false;
  for(const [id,label,text]of [['open','Open files','Open'],['add','Add tracks','Add'],['save','Save track offline','Save'],['repeat','Repeat track','Repeat'],['shuffle','Shuffle playlist','Shuffle']]){
    const button=document.getElementById(id);button.hidden=false;button.title=label;button.setAttribute('aria-label',label);if(!button.querySelector('svg'))button.textContent=text;toolbar.append(button);
  }
  const visual=document.getElementById('effectsToggle');visual.setAttribute('aria-label','Toggle visualizations');visual.innerHTML='<span class="effects-light" aria-hidden="true"></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h3l3-7 5 14 3-7h4"/></svg>';document.querySelector('.transport').insertBefore(visual,document.querySelector('.volume'));
  document.getElementById('uploadArt').hidden=true;
  const cover=document.getElementById('cover');cover.addEventListener('contextmenu',event=>event.stopPropagation());
  setupVisualizationMenu({target:cover,actions:()=>[
    {id:'cover-play',label:audio.paused?'Play':'Pause',run:()=>document.getElementById('play').click()},
    {id:'cover-open',label:'Open music…',run:()=>queue.pick(false)},
    {id:'cover-add',label:'Add music…',run:()=>queue.pick(true)},
    {separator:true},{id:'cover-update',label:'Update cover art…',run:()=>queue.updateCover()},
    {id:'cover-reset',label:'Reset cover art',run:()=>queue.resetCover()}
  ]});
}
