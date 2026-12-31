// Shared, mouse-snapped windows. The host retains playback and content ownership.
function createDockablePanel({id,title,content,anchor,anchors=()=>[anchor()],buttons=[],onOpen=()=>{},edges=['bottom','right'],priority=1,defaultDock='bottom',disabled=false}){
  const registry=window.grandPlayerPanels ||= {};
  const storage=window.grandPlayerPreferences||localStorage;
  if(registry[id])return registry[id];
  if(!document.getElementById('dock-panel-styles')){const sheet=document.createElement('link');sheet.id='dock-panel-styles';sheet.rel='stylesheet';sheet.href=new URL('../playlist-panel.css?v=player-review-20261231-1',document.currentScript.src).href;document.head.append(sheet);}
  const panel=document.createElement('section');panel.id=id;panel.className='player-dock-panel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-labelledby',id+'Heading');
  panel.innerHTML='<header class="playlist-titlebar" tabindex="0"><h2></h2><span class="playlist-grip" aria-hidden="true"></span><span class="playlist-drag-hint">Drag to detach</span><button type="button" class="playlist-close">×</button></header><div class="playlist-toolbar" hidden></div><div class="playlist-content"></div><span class="dock-status" role="status"></span>';
  panel.querySelector('h2').id=id+'Heading';panel.querySelector('h2').textContent=title;
  const header=panel.querySelector('header');header.setAttribute('aria-label','Move '+title.toLowerCase()+'. Drag to detach; arrow keys move; Home attaches below.');header.title='Drag to detach · release near an outlined edge to snap';
  panel.querySelector('.playlist-close').setAttribute('aria-label','Close '+title.toLowerCase());
  document.body.append(panel);const home=document.createComment(title+' window home');panel.before(home);
  content.removeAttribute('name');panel.querySelector('.playlist-content').append(content);
  const ghost=document.createElement('div');ghost.className='dock-snap-preview';ghost.id=id==='playlistPanel'?'playlistSnapPreview':id+'SnapPreview';ghost.hidden=true;ghost.setAttribute('aria-hidden','true');document.body.append(ghost);
  const status=panel.querySelector('[role=status]'),key='grand-player-window-'+id;
  let dock=defaultDock,point={x:24+priority*24,y:80+priority*24},drag,pending=0,opener,joined,full=false,previousDock,targetId;
  try{const saved=JSON.parse(storage.getItem(key));if([...edges,'free'].includes(saved?.dock))dock=saved.dock;if(Number.isFinite(saved?.x)&&Number.isFinite(saved?.y))point={x:saved.x,y:saved.y};targetId=saved?.targetId;}catch{}
  if(id==='playlistPanel'||id==='lyricsPanel'){dock='bottom';targetId=undefined;}
  const notify=()=>document.dispatchEvent(new Event('dockpanelschange'));
  function remember(){try{storage.setItem(key,JSON.stringify({dock,...point,targetId}));}catch{}}
  function target(){const preferred=targetId&&document.getElementById(targetId);return preferred&&!preferred.hidden&&preferred.getBoundingClientRect().width?preferred:anchor();}
  function attached(box,side){return side==='left'?{x:box.left-box.width,y:box.top}:side==='right'?{x:box.right,y:box.top}:{x:box.left,y:box.bottom};}
  function clearPreview(){ghost.hidden=true;}
  function unjoin(){joined?.classList.remove('playlist-attached');joined=null;}
  const floatingOnly=()=>document.body.dataset.playerLayout==='slimline'||priority>2&&document.body.classList.contains('player-maximized');
  function position(){
    if(document.body.classList.contains('minimized')){pending=0;return;}
    pending=0;const nextFull=document.body.classList.contains('showtime');
    if(full!==nextFull){full=nextFull;if(full){previousDock=dock;dock='bottom';}else if(previousDock){dock=previousDock;previousDock=null;}}
    if(floatingOnly())dock='free';const locked=document.body.classList.contains('player-maximized')&&!floatingOnly();panel.classList.toggle('dock-locked',locked);
    if(locked&&drag){drag=null;clearPreview();}
    const inline=locked||full&&dock==='bottom'&&!floatingOnly(),prior=Object.values(registry).filter(other=>other.priority<priority&&other.visible&&other.panel.classList.contains('playlist-inline')).sort((a,b)=>b.priority-a.priority)[0];
    const primary=window.playerMaximize?.anchor?.(),settings=document.getElementById('extras');let slot=prior?.panel||(settings&&!settings.hidden?settings:document.querySelector('#player>.tabs'))||primary?.querySelector('.n-options')||primary?.querySelector(':scope > .player-panels-slot');
    if(inline&&!slot&&primary){slot=document.createElement('span');slot.className='player-panels-slot';slot.hidden=true;primary.append(slot);}
    if(inline&&slot&&panel.previousElementSibling!==slot)slot.after(panel);else if(!inline&&panel.parentElement!==home.parentElement)home.after(panel);
    panel.classList.toggle('playlist-inline',inline);panel.inert=full&&document.body.classList.contains('controls-idle');
    if(panel.hidden||drag)return;
    const owner=target(),box=owner?.getBoundingClientRect();if(!box?.width&&dock!=='free')return;
    if(dock!=='free')panel.style.width=box.width+'px';
    let effective=dock;if(effective==='right'&&box.right+box.width>innerWidth)effective='bottom';if(effective==='left'&&box.left-box.width<0)effective='bottom';
    panel.dataset.dock=effective;unjoin();if(effective!=='free'){joined=owner;joined.classList.add('playlist-attached');}
    if(inline)return;
    const next=effective==='free'?point:attached(box,effective);
    const x=effective==='free'?Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,next.x)):next.x;
    const y=effective==='free'?Math.max(8,Math.min(innerHeight-panel.offsetHeight-8,next.y)):next.y;
    panel.style.left=Math.round(x)+'px';panel.style.top=Math.round(y)+'px';
    status.textContent=effective==='free'?'Floating. Drag near an outlined edge to snap.':'Attached to '+(owner.id==='player'?'player':owner.querySelector('h2')?.textContent||'player');
  }
  function schedule(){if(!pending)pending=requestAnimationFrame(position);}
  function syncButtons(){for(const button of buttons){button.setAttribute('aria-expanded',String(!panel.hidden));button.setAttribute('aria-controls',id);}}
  function open(){if(disabled)return false;opener=document.activeElement;panel.hidden=false;content.hidden=false;if(content.tagName==='DETAILS')content.open=true;if(floatingOnly())dock='free';else if(document.body.classList.contains('player-maximized'))dock=document.body.dataset.playerEdge==='bottom'&&edges.includes('right')?'right':'bottom';onOpen();syncButtons();position();notify();}
  function close(){panel.hidden=true;unjoin();clearPreview();syncButtons();if(panel.contains(document.activeElement)&&opener?.isConnected)opener.focus({preventScroll:true});notify();}
  function setDock(value,owner){if(floatingOnly())value='free';if(![...edges,'free'].includes(value))return;if(value==='free'){const rect=panel.getBoundingClientRect();point={x:rect.left,y:rect.top};}dock=value;targetId=owner?.id;position();remember();notify();}
  function snapAt(x,y){if(floatingOnly())return;

    const width=panel.offsetWidth,height=panel.offsetHeight,choices=[];
    for(const owner of [...new Set(anchors().filter(Boolean))]){const box=owner.getBoundingClientRect();if(!box.width||!box.height||owner===panel||owner.hidden)continue;
      const overlapX=x<box.right&&x+width>box.left,overlapY=y<box.bottom&&y+height>box.top;
      for(const side of edges){const distance=side==='bottom'?Math.abs(y-box.bottom):side==='right'?Math.abs(x-box.right):Math.abs(x+width-box.left);const overlap=side==='bottom'?overlapX:overlapY;const fits=side==='right'?box.right+box.width<=innerWidth:side==='left'?box.left-box.width>=0:box.bottom+Math.min(height,110)<=innerHeight;
        if(overlap&&fits&&distance<=28)choices.push({side,distance,owner,box});}
    }
    return choices.sort((a,b)=>a.distance-b.distance)[0];
  }
  header.onpointerdown=event=>{if(document.body.classList.contains('player-maximized')&&!floatingOnly()||event.button!==0||event.target.closest('button'))return;const rect=panel.getBoundingClientRect();drag={id:event.pointerId,x:event.clientX-rect.left,y:event.clientY-rect.top,startX:event.clientX,startY:event.clientY,from:dock};header.setPointerCapture(event.pointerId);event.preventDefault();};
  header.onpointermove=event=>{
    if(document.body.classList.contains('player-maximized')&&!floatingOnly()){drag=null;clearPreview();return;}
    if(!drag||drag.id!==event.pointerId)return;if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<4)return;
    drag.moved=true;dock='free';unjoin();panel.classList.remove('playlist-inline');if(panel.parentElement!==home.parentElement){home.after(panel);header.setPointerCapture(event.pointerId);}
    point={x:Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,event.clientX-drag.x)),y:Math.max(8,Math.min(innerHeight-panel.offsetHeight-8,event.clientY-drag.y))};panel.style.left=point.x+'px';panel.style.top=point.y+'px';
    drag.snap=snapAt(point.x,point.y);clearPreview();if(drag.snap){const {side,box}=drag.snap,where=attached(box,side);Object.assign(ghost.style,{left:where.x+'px',top:where.y+'px',width:box.width+'px',height:panel.offsetHeight+'px'});ghost.textContent='Release to snap '+(side==='bottom'?'below':side);ghost.hidden=false;}notify();
  };
  function end(event){if(!drag||event.pointerId!==drag.id)return;const old=drag;drag=null;if(!old.moved)dock=old.from;else{dock=event.type==='pointercancel'?'free':old.snap?.side||'free';targetId=old.snap?.owner.id;}clearPreview();position();remember();notify();}
  header.onpointerup=header.onpointercancel=header.onlostpointercapture=end;
  header.onkeydown=event=>{if(event.target!==header||document.body.classList.contains('player-maximized')&&!floatingOnly())return;const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(event.key==='Home'){event.preventDefault();event.stopPropagation();setDock('bottom');return;}const direction=directions[event.key];if(!direction)return;event.preventDefault();event.stopPropagation();const rect=panel.getBoundingClientRect(),step=event.shiftKey?40:12;point={x:rect.left+direction[0]*step,y:rect.top+direction[1]*step};dock='free';unjoin();position();remember();};
  panel.onkeydown=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}};
  panel.querySelector('.playlist-close').onclick=close;for(const button of buttons){if(disabled){button.hidden=true;button.disabled=true;}button.onclick=()=>panel.hidden?open():close();}syncButtons();
  const observer=new ResizeObserver(()=>{schedule();notify();});observer.observe(panel);if(anchor())observer.observe(anchor());
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class','data-player-edge']});
  document.addEventListener('playerposition',schedule,true);document.addEventListener('playerlayoutchange',schedule);document.addEventListener('dockpanelschange',schedule);document.addEventListener('pointermove',()=>{if(!panel.hidden)schedule();});window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true);
  const api={panel,priority,open,close,setDock,floatAt(x,y){dock='free';targetId=undefined;point={x,y};position();remember();notify();},refresh:schedule,toggle(){panel.hidden?open():close();},get dock(){return dock;},get visible(){return !panel.hidden;}};registry[id]=api;return api;
}
function createPlaylistPanel(options){return window.grandPlaylistPanel=createDockablePanel({id:'playlistPanel',title:'Playlist',priority:1,...options});}
function playerPanelAnchor(primary,priority){return Object.values(window.grandPlayerPanels||{}).filter(other=>other.priority<priority&&other.visible&&other.dock!=='free').sort((a,b)=>b.priority-a.priority)[0]?.panel||primary();}
