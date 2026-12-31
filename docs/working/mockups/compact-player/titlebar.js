function movablePlayer(card){
  const handle=card.querySelector('.n-head');
  const region=card.closest('section');
  const interactive='button,input,a,label,select,textarea,[contenteditable]';
  let drag,x=0,y=0,frame=0;
  handle.title='Drag to move · Double-click to centre';
  handle.tabIndex=0;
  handle.ariaLabel='Move player with arrow keys. Home to re-centre.';
  function place(left,top){
    const pad=Math.min(12,innerWidth/20);
    x=Math.max(pad,Math.min(left,innerWidth-card.offsetWidth-pad));
    const maxTop=innerHeight-Math.min(card.offsetHeight,handle.offsetHeight+16)-12;
    y=Math.max(8,Math.min(top,maxTop));
    card.style.transform='translate3d('+x+'px,'+y+'px,0)';
    card.style.setProperty('--room',Math.max(60,innerHeight-y-10)+'px');
  }
  function detach(){
    if(card.classList.contains('detached'))return;
    const r=card.getBoundingClientRect();
    region.style.minHeight=region.offsetHeight+'px';
    card.classList.add('detached');
    place(r.left,r.top);
  }
  function end(){
    if(!drag)return;
    const id=drag.id;
    drag=null;
    handle.classList.remove('grabbing');
    if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
    window.playerMaximize?.commitEdge();
  }
  function reset(){
    end();
    card.classList.remove('detached');
    card.style.removeProperty('transform');
    card.style.removeProperty('--room');
    region.style.removeProperty('min-height');
  }
  handle.onpointerdown=e=>{
    if(document.body.classList.contains("max-player")||document.body.classList.contains('player-maximized'))return;
    if(!e.isPrimary||e.button!==0||e.target.closest(interactive))return;
    const r=card.getBoundingClientRect();
    drag={id:e.pointerId,left:e.clientX-r.left,top:e.clientY-r.top,sx:e.clientX,sy:e.clientY};
    handle.setPointerCapture(e.pointerId);
    handle.classList.add('grabbing');
  };
  handle.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<3&&!card.classList.contains('detached'))return;
    detach();place(e.clientX-drag.left,e.clientY-drag.top);
    window.playerMaximize?.previewEdge(e.clientX,e.clientY);
  };
  handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=end;
  handle.ondblclick=e=>{if(!e.target.closest(interactive))reset()};
  handle.onkeydown=e=>{
    if(document.body.classList.contains("max-player"))return;
    if(e.target!==handle)return;
    if(e.key==='Home'){reset();return}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;
    e.preventDefault();detach();
    const step=e.shiftKey?32:8;
    place(x+delta[0]*step,y+delta[1]*step);
  };
  window.addEventListener('resize',()=>{
    if(card.classList.contains('detached'))place(x,Math.min(y,innerHeight-Math.min(card.scrollHeight+2,innerHeight-20)-12));
  });
  new MutationObserver(()=>{if(region.hidden)reset()}).observe(region,{attributes:true,attributeFilter:['hidden']});
  return reset;
}
