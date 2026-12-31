// Maximize is an edge dock inside the page; it never requests browser fullscreen.
function setupPlayerMaximize({button,anchor,media,autoHide=true,beforeChange=()=>{}}){
  const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../player-maximize.css?v=player-review-20261231-1',document.currentScript.src).href;document.head.append(sheet);
  const view=document.getElementById('effectsWindow'),home=document.createComment('visualizer home');view.before(home);
  const picker=document.createElement('dialog');picker.id='playerDockPicker';picker.innerHTML='<h2>Where should the player go?</h2><p>Playlist and Lyrics can be shown or hidden inside the sidebar. Visualization settings open separately.</p><div><button type="button" data-player-edge="top-left">Left</button><button type="button" data-player-edge="right">Right</button></div><form method="dialog"><button>Cancel</button></form>';document.body.append(picker);
  const preview=document.createElement('div');preview.id='playerEdgeSnapPreview';preview.className='dock-snap-preview';preview.hidden=true;document.body.append(preview);let pendingEdge;
  const reveal=document.createElement('button');reveal.id='revealPlayer';reveal.type='button';reveal.textContent='Show player';reveal.hidden=true;reveal.setAttribute('aria-controls','player');reveal.onclick=()=>idle?.reveal();document.body.append(reveal);
  let active=false,previousDocks={},edge='top-left';
  let idle,idleAnchor;
  function refreshIdle(){const target=anchor();if(!target)return;if(idleAnchor!==target){idle?.destroy();idleAnchor=target;idle=setupFullscreenIdle({querySelector:()=>target},()=>active&&autoHide,{revealOnActivity:false});}reveal.hidden=!active;idle.refresh();}
  function set(on,nextEdge=edge){
    on=!!on;const slim=document.body.dataset.playerLayout==='slimline';if(on&&window.grandPlayerUI?.bottomOnly)return;if(slim)nextEdge='bottom';else if(on&&nextEdge==='bottom')nextEdge='top-left';if(active===on&&(!on||nextEdge===edge))return;if(on&&!active)previousDocks=Object.fromEntries(Object.entries(window.grandPlayerPanels||{}).map(([id,item])=>[id,item.dock]));beforeChange(on);active=on;edge=['top-left','bottom','right'].includes(nextEdge)?nextEdge:'top-left';document.body.dataset.playerEdge=edge;
    document.body.classList.toggle('player-maximized',on);
    button.setAttribute('aria-pressed',String(on));button.title=button.ariaLabel=on?'Restore player':'Maximize player';
    if(on){if(!window.grandVisualizationPlacement)document.body.append(view);view.classList.add('page-visualizations');if(!slim)window.grandPlaylistPanel?.open();for(const item of Object.values(window.grandPlayerPanels||{}).sort((a,b)=>a.priority-b.priority))if(item.visible&&item.priority<=2&&!slim)item.setDock(edge==='bottom'?'right':'bottom');}
    else{if(!window.grandVisualizationPlacement)home.after(view);view.classList.remove('page-visualizations');for(const [id,dock]of Object.entries(previousDocks))window.grandPlayerPanels?.[id]?.setDock(dock);}
    document.dispatchEvent(new Event('playerlayoutchange'));window.dispatchEvent(new Event('resize'));
  }
  function choose(){if(active)set(false);else if(document.body.dataset.playerLayout==='slimline')set(true,'bottom');else if(!window.grandPlayerUI?.bottomOnly)picker.showModal();}
  button.onclick=choose;const syncPicker=()=>{const full=document.getElementById('fullShow');if(full)full.checked=active;};picker.addEventListener('close',syncPicker);picker.querySelector('form').onsubmit=event=>{event.preventDefault();picker.close();syncPicker();};picker.addEventListener('cancel',event=>{event.preventDefault();picker.close();syncPicker();});
  for(const option of picker.querySelectorAll('[data-player-edge]'))option.onclick=()=>{picker.close();set(true,option.dataset.playerEdge);};
  document.addEventListener('playerlayoutchange',()=>{const target=anchor();for(const old of document.querySelectorAll('.maximized-player-anchor'))if(old!==target||!active)old.classList.remove('maximized-player-anchor');if(active&&!target?.closest('#workspace'))target?.classList.add('maximized-player-anchor');});
  document.addEventListener('playerlayoutchange',refreshIdle);refreshIdle();
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented&&active&&!document.querySelector('dialog[open],.visualization-menu')){set(false);}});
  function previewEdge(x,y){if(window.grandPlayerUI?.bottomOnly){pendingEdge=null;preview.hidden=true;return;}const box=anchor()?.getBoundingClientRect(),zone=48,candidates=box?[
    {edge:'top-left',distance:box.left},{edge:'right',distance:innerWidth-box.right},
    {edge:'bottom',distance:innerHeight-box.bottom}
  ].filter(item=>item.distance<=zone&&(document.body.dataset.playerLayout==='slimline'?item.edge==='bottom':item.edge!=='bottom')).sort((a,b)=>a.distance-b.distance):[];
    pendingEdge=candidates[0]?.edge||null;preview.hidden=!pendingEdge;if(!pendingEdge)return;const width=innerWidth<=700?Math.min(330,innerWidth-16):Math.min(390,innerWidth*.4);Object.assign(preview.style,{left:pendingEdge==='right'?innerWidth-width+'px':'0px',top:pendingEdge==='bottom'?innerHeight-(document.body.dataset.playerLayout==='slimline'?anchor().offsetHeight+16:Math.min(270,innerHeight*.4))+'px':'0px',width:pendingEdge==='bottom'?innerWidth+'px':width+'px',height:pendingEdge==='bottom'?(document.body.dataset.playerLayout==='slimline'?anchor().offsetHeight+16:Math.min(270,innerHeight*.4))+'px':innerHeight+'px'});preview.textContent='Release to dock '+(pendingEdge==='top-left'?'left':pendingEdge);}
  function commitEdge(cancel=false){const edge=pendingEdge;pendingEdge=null;preview.hidden=true;if(edge&&!cancel)set(true,edge);}
  return {set,choose,anchor,previewEdge,commitEdge,reveal(){idle?.reveal();},get active(){return active;},get edge(){return edge;}};
}
