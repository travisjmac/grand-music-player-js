// The handle is the only pointer entry point to the transport.
(()=>{
  const dock=document.getElementById('flow');
  const handle=dock.querySelector('.dock-handle');
  const footer=dock.querySelector('.flow-footer');
  const region=document.getElementById('coverflow');
  let idle,held=false,keyboard=false;
  function expand(open){
    clearTimeout(idle);
    dock.classList.toggle('expanded',open);
    handle.setAttribute('aria-expanded',String(open));
    handle.setAttribute('aria-label',open?'Hide playback controls':'Show playback controls');
    footer.inert=!open;
    footer.setAttribute('aria-hidden',String(!open));
    if(open)defer();
  }
  dock.addEventListener('resumeBlocked',()=>{
    expand(true);
    footer.querySelector('.toggle').focus({preventScroll:true});
    keyboard=footer.contains(document.activeElement);
  });
  function defer(){
    clearTimeout(idle);
    if(held||keyboard||!dock.classList.contains('expanded'))return;
    idle=setTimeout(()=>expand(false),3500);
  }
  handle.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'&&!dock.classList.contains('expanded'))expand(true);
  });
  handle.onclick=e=>{
    if(e.pointerType==='mouse'&&dock.classList.contains('expanded')){defer();return}
    // A mouse entering the handle already opened the dock. A tap toggles it.
    if(!dock.classList.contains('expanded'))expand(true);
    else expand(false);
  };
  dock.addEventListener('pointerdown',()=>{keyboard=false;held=true;clearTimeout(idle)});
  function end(){if(held){held=false;defer()}}
  window.addEventListener('pointerup',end);
  window.addEventListener('pointercancel',end);
  dock.addEventListener('pointermove',defer);
  dock.addEventListener('input',defer);
  dock.addEventListener('keydown',e=>{
    if(e.key==='Escape'){handle.focus({preventScroll:true});expand(false);return}
    if(e.key==='Tab'||footer.contains(e.target)){keyboard=true;clearTimeout(idle)}
  });
  dock.addEventListener('focusin',e=>{
    keyboard=footer.contains(e.target)&&e.target.matches(':focus-visible');
    defer();
  });
  dock.addEventListener('focusout',()=>{keyboard=false;defer()});
  document.addEventListener('pointerdown',e=>{
    if(!dock.contains(e.target))expand(false);
  });
  new MutationObserver(()=>{if(region.hidden)expand(false)}).observe(region,{attributes:true,attributeFilter:['hidden']});
  expand(false);
})();
