// Cover Flow uses the same audio element as the other website samples.
(()=>{
  const root = document.querySelector('#flow');
  const tracks = songs;
  const shelf=root.querySelector('.shelf');
  const back=root.querySelector('.backward'),forward=root.querySelector('.forward');
  const toggle=root.querySelector('.toggle');
  const meter=document.createElement('span');
  meter.className='meter';
  meter.innerHTML='<i></i>';
  const phone=matchMedia('(max-width:720px)');
  const perPage=()=>phone.matches?3:5;
  const behavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
  let selected=Math.min(2,tracks.length-1),playing=false;
  const cards=tracks.map(([title,file,ext],i)=>{
    const btn=document.createElement('button');
    btn.dataset.songIndex=i;
    btn.innerHTML='<span class="sleeve"><img alt="" draggable="false"><span class="overlay">'+icon('play')+'</span><span class="playing" aria-hidden="true"><i></i><i></i><i></i></span></span><span class="caption"></span>';
    const img=btn.querySelector('img');
    img.onerror=()=>{img.hidden=true;btn.querySelector('.sleeve').classList.add('fallback')};
    if(ext)img.src=window.inlineTracks[i].cover;
    else img.onerror();
    btn.querySelector('.caption').textContent=title;
    btn.setAttribute('aria-label','Play '+title);
    btn.onclick=()=>choose(i);
    shelf.append(btn);
    return btn;
  });
  // Repeat the two outer sleeves so even the first and last track can centre.
  const wings=[];
  for(let n=1;n<=2;n++){
    for(const slot of [-n,tracks.length+n-1]){
      const index=(slot+tracks.length)%tracks.length;
      const copy=cards[index].cloneNode(true);
      copy.tabIndex=-1;
      copy.setAttribute('aria-hidden','true');
      copy.classList.add('wing','wing-'+n);
      copy.onclick=()=>choose(index);
      if(slot<0)shelf.prepend(copy);else shelf.append(copy);
      wings.push({card:copy,slot});
    }
  }
  // The scrolling shelf clips its children, so draw the label above the dock.
  const tip=document.createElement('div');
  tip.className='cover-tooltip';
  tip.hidden=true;
  tip.setAttribute('aria-hidden','true'); // Each button already names the song.
  document.body.append(tip);
  let pointed,focused,owner;
  function hideTitle(){
    owner=null;
    tip.hidden=true;
  }
  function placeTitle(){
    if(!owner)return;
    const rect=owner.getBoundingClientRect();
    if(!rect.width||!rect.height){hideTitle();return}
    const center=rect.left+rect.width/2;
    const left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,center-tip.offsetWidth/2));
    tip.style.left=left+'px';
    tip.style.top=Math.max(4,rect.top-tip.offsetHeight-12)+'px';
    tip.style.setProperty('--pointer',Math.min(tip.offsetWidth-12,Math.max(12,center-left))+'px');
  }
  function showTitle(card){
    if(!card||card.classList.contains('offstage')||shelf.matches('.dragging,.moving'))return hideTitle();
    if(owner===card)return;
    owner=card;
    tip.textContent=card.querySelector('.caption').textContent;
    tip.hidden=false;
    placeTitle();
  }
  for(const card of shelf.children){
    card.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch')return;
      pointed=card;
      showTitle(card);
    });
    card.addEventListener('pointerleave',()=>{
      if(pointed===card)pointed=null;
      if(owner===card)showTitle(focused);
    });
    card.addEventListener('focus',()=>{
      if(card.matches(':focus-visible')){focused=card;showTitle(card)}
    });
    card.addEventListener('blur',()=>{
      focused=null;
      if(owner===card)showTitle(pointed);
    });
  }
  shelf.addEventListener('pointermove',e=>{
    if(!e.buttons&&pointed&&owner!==pointed)showTitle(pointed);
  });
  shelf.addEventListener('pointerdown',hideTitle);
  shelf.addEventListener('scroll',hideTitle,{passive:true});
  shelf.addEventListener('scrollend',()=>{if(focused)showTitle(focused)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTitle()});
  window.addEventListener('resize',hideTitle);
  window.addEventListener('blur',hideTitle);
  root.addEventListener('transitionstart',e=>{
    if(e.target!==root.querySelector('.rack')||e.propertyName!=='scale')return;
    function followRack(){
      if(!owner)return;
      placeTitle();
      if(e.target.getAnimations().length)requestAnimationFrame(followRack);
    }
    followRack();
  });

  function stride(){return shelf.clientWidth/perPage()}
  const styleButton=document.getElementById('coverStyle');
  function fitDock(){
    if(!shelf.clientWidth)return;
    // Keep the scroll positions identical across both states.
    const slot=Math.min(112,(innerWidth-96)/perPage());
    root.style.setProperty('--compact',(slot/stride()).toFixed(5));
    root.style.setProperty('--capsule',(slot*perPage()+72)+'px');
    root.style.setProperty('--cover-size',Math.min(108,slot-6)+'px');
  }
  styleButton.onclick=()=>{
    const flat=root.classList.toggle('mini-shelf');
    styleButton.setAttribute('aria-pressed',String(flat));
    styleButton.textContent=flat?'Mini Shelf':'3D Cover Flow';
    styleButton.title=flat?'Switch to 3D Cover Flow':'Switch to Mini Shelf';
    fitDock();paint();
  };
  function paint(){
    if(!shelf.clientWidth)return;
    const position=shelf.scrollLeft/stride();
    const middle=Math.abs(position-Math.round(position))*stride()<1?Math.round(position):position;
    [...cards.map((card,slot)=>({card,slot})),...wings].forEach(({card,slot:i})=>{
      const distance=Math.max(-3,Math.min(3,i-middle));
      card.style.setProperty('--d',distance);
      card.style.setProperty('--lift',Math.max(0,1-Math.abs(distance))*24+'px');
      card.toggleAttribute('data-edge',Math.abs(distance)>1.5);
      card.style.setProperty('--edge-shift',-Math.sign(distance)*13);
      const abs=Math.abs(distance),near=Math.min(1,abs);
      card.style.setProperty('--rest-opacity',Math.max(0,Math.min(1-.1*abs,Math.floor(perPage()/2)+1-abs)));
      card.style.setProperty('--rest-size',1-.12*near-.075*Math.max(0,abs-1));
      card.classList.toggle('rest-hidden',abs>=Math.floor(perPage()/2)+1);
      card.style.setProperty('--rest-angle',-Math.sign(distance)*Math.min(39,abs*27)+'deg');
      card.style.setProperty('--angle',-Math.sign(distance)*Math.min(45,abs*38)+'deg');
      card.style.setProperty('--push',Math.sign(distance)*(near*13-Math.max(0,abs-1)*11)+'%');
      card.classList.toggle('offstage',Math.abs(distance)>=Math.floor(perPage()/2)+1);
      card.style.opacity=String(Math.max(0,Math.min(1,Math.floor(perPage()/2)+1-Math.abs(distance))));
      card.style.zIndex=String(50-Math.round(Math.abs(distance)*10));
      card.classList.toggle('current-cover',i===selected);
      card.style.setProperty('--factor',1-near*.16-Math.max(0,abs-1)*.1);
    });
    back.hidden=forward.hidden=tracks.length<=perPage();
    back.disabled=shelf.scrollLeft<1;
    forward.disabled=shelf.scrollWidth-shelf.clientWidth-shelf.scrollLeft<2;
    const count=(selected+1)+' / '+tracks.length;
    const counter=root.querySelector('.count');
    if(counter.textContent!==count)counter.textContent=count;
  }
  function go(i){
    wheelTarget=Math.max(0,Math.min(i,tracks.length-1));
    shelf.classList.add('moving');
    shelf.scrollTo({left:Math.max(0,Math.min(i,tracks.length-1))*stride(),behavior:behavior()});
  }
  function reveal(i){
    if(shelf.clientWidth)go(i);
  }

  const seek=root.querySelector('.flow-seek'), volume=root.querySelector('.flow-volume');
  const mute=root.querySelector('.flow-mute');
  let pendingTime=0;
  function duration(){
    return active===controller && Number.isFinite(audio.duration)?audio.duration:tracks[selected][3];
  }
  function updateVolume(){
    const silent=audio.muted||audio.volume===0;
    volume.value=silent?0:audio.volume;
    volume.style.setProperty('--fill',100*volume.value+'%');
    mute.ariaLabel=mute.title=silent?'Unmute':'Mute';
    mute.innerHTML=silent?'<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3ZM16 9l6 6m0-6-6 6"/></svg>':icon('volume');
    volume.setAttribute('aria-valuetext',Math.round(volume.value*100)+'%');
  }
  volume.oninput=()=>{audio.volume=Number(volume.value);audio.muted=false;updateVolume()};
  mute.onclick=()=>{if(!audio.volume){audio.volume=.8;audio.muted=false}else audio.muted=!audio.muted;updateVolume()};
  audio.addEventListener('volumechange',updateVolume);
  seek.oninput=()=>{
    const t=Number(seek.value);
    if(active===controller)audio.currentTime=t;
    else pendingTime=t;
    tick(t);
  };
  audio.addEventListener('loadedmetadata',()=>{
    if(active===controller)tick(audio.currentTime);
  });
  root.querySelector('.now').onclick=()=>reveal(selected);
  updateVolume();

  function state(on){
    playing=on;
    cards.forEach((btn,i)=>{
      const isOn=playing&&i===selected;
      btn.classList.toggle('on',isOn);
      btn.setAttribute('aria-label',(isOn?'Pause ':'Play ')+tracks[i][0]);
      btn.querySelector('.overlay').innerHTML=icon(isOn?'pause':'play');
    });
    cards[selected].querySelector('.sleeve').append(meter);
    const title=root.querySelector('.now');
    title.textContent=tracks[selected][0];
    const storyTitle=document.querySelector('.story-copy h1'),storyCopy=document.querySelector('.story-copy p'),storyArt=document.querySelector('.story-art img');
    if(storyTitle)storyTitle.textContent=title.textContent;
    if(storyCopy)storyCopy.textContent=document.querySelector('.floating .meta span')?.textContent||'';
    if(storyArt)storyArt.src=window.inlineTracks[selected].cover;
    const label=root.querySelector('.dock-handle span');
    label.textContent=tracks[selected][0];
    label.title=tracks[selected][0];
    title.title=tracks[selected][0];paint();
    root.querySelector('.length').textContent=fmt(tracks[selected][3]);
    toggle.innerHTML=icon(on?'pause':'play');
    toggle.ariaLabel=on?'Pause':'Play';
  }
  function tick(t){
    const total=duration();
    const progress=Math.min(100,100*t/total)+'%';
    seek.max=total;seek.value=t;
    seek.setAttribute('aria-valuetext',fmt(t)+' of '+fmt(total));
    seek.style.setProperty('--fill',progress);
    root.querySelector('.at').textContent=fmt(t);
    root.querySelector('.length').textContent=fmt(total);
    root.style.setProperty('--progress',progress);
  }
  const controller={state,tick,next:()=>choose((selected+1)%tracks.length),adopt(i,t){
    selected=i;state(!audio.paused);tick(t);paint();reveal(i);
  }};
  layouts.set('flow',controller);
  controller.select=choose;
  controller.addTrack=i=>{
    const track=window.inlineTracks[i],card=document.createElement('button');card.dataset.songIndex=i;card.innerHTML='<span class="sleeve"><img alt="" draggable="false"><span class="overlay">'+icon('play')+'</span><span class="playing" aria-hidden="true"><i></i><i></i><i></i></span></span><span class="caption"></span>';card.querySelector('img').src=track.cover;card.querySelector('.caption').textContent=track.title;card.setAttribute('aria-label','Play '+track.title);card.onclick=()=>choose(i);shelf.append(card);cards.push(card);paint();
  };
  controller.refreshCatalog=()=>{
    while(cards.length>tracks.length)cards.pop().remove();while(cards.length<tracks.length)controller.addTrack(cards.length);
    cards.forEach((card,index)=>{card.dataset.songIndex=index;card.querySelector('img').src=window.inlineTracks[index].cover;card.querySelector('.caption').textContent=tracks[index][0];card.onclick=()=>choose(index);});selected=Math.min(selected,tracks.length-1);state(!audio.paused);paint();
  };
  async function choose(i){
    if(window.grandCoverflowHost){window.grandCoverflowHost.choose(i);reveal(i);return;}
    if(active===controller && i===selected && !audio.paused){reveal(i);audio.pause();return}
    if(i!==selected)pendingTime=0;
    if(active!==controller||selected!==i){
      active?.state(false);active=controller;selected=i;
      audio.src=window.inlineTracks[i].url;
      if(pendingTime)audio.currentTime=pendingTime;
      state(false);tick(pendingTime);pendingTime=0;
    }
    reveal(i);
    try{await audio.play()}catch(e){if(e.name!=='AbortError')root.querySelector('.now').textContent='Audio unavailable'}
  }
  toggle.onclick=()=>choose(selected);
  back.onclick=()=>go(Math.round(shelf.scrollLeft/stride())-perPage());
  forward.onclick=()=>go(Math.round(shelf.scrollLeft/stride())+perPage());
  shelf.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const i=cards.indexOf(e.target);
    const target=Math.max(0,Math.min(cards.length-1,i+(e.key==='ArrowRight'?1:-1)));
    cards[target].focus({preventScroll:true});reveal(target);
  };
  // Keep fast wheel notches relative to the destination while the shelf glides.
  let wheelTarget, wheelTime=0, wheelPixels=0;
  shelf.addEventListener('wheel',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||drag?.moved||!event.deltaY||
       Math.abs(event.deltaX)>=Math.abs(event.deltaY)||!event.cancelable)return;
    const direction=Math.sign(event.deltaY);
    const now=performance.now();
    if(wheelTarget===undefined||now-wheelTime>260){
      wheelTarget=Math.round(shelf.scrollLeft/stride());
      wheelPixels=0;
    }
    wheelTime=now;
    const last=Math.max(0,tracks.length-1);
    if((direction<0&&wheelTarget<=0)||(direction>0&&wheelTarget>=last)){
      if(direction<0?!back.disabled:!forward.disabled)event.preventDefault();
      return;
    }
    event.preventDefault();
    if(Math.sign(wheelPixels)!==direction)wheelPixels=0;
    wheelPixels+=event.deltaMode===0?event.deltaY:direction*80;
    if(Math.abs(wheelPixels)<55)return;
    wheelPixels=0;
    wheelTarget+=direction;
    go(wheelTarget);
  },{passive:false});
  shelf.addEventListener('scroll',paint,{passive:true});
  let previousWidth=0;
  new ResizeObserver(()=>{
    if(!shelf.clientWidth||previousWidth===shelf.clientWidth)return;
    previousWidth=shelf.clientWidth;fitDock();
    wheelTarget=undefined;
    shelf.scrollLeft=selected*stride();
    paint();
  }).observe(shelf);
  let drag;
  shelf.onpointerdown=e=>{
    if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:shelf.scrollLeft};
  };
  shelf.onpointermove=e=>{
    shelf.classList.remove('moving');
    if(!drag||!(e.buttons&1))return;
    if(!drag.moved&&Math.abs(e.clientX-drag.x)<5)return;
    if(!drag.moved){shelf.setPointerCapture(e.pointerId);shelf.classList.add('dragging');drag.moved=true}
    shelf.scrollLeft=drag.left+drag.x-e.clientX;
  };
  function release(){
    if(drag?.moved){shelf.classList.remove('dragging');go(Math.round(shelf.scrollLeft/stride()))}
    drag=null;
  }
  shelf.onpointerup=shelf.onpointercancel=shelf.onlostpointercapture=release;
  fitDock();state(false);tick(0);
  if(shelf.clientWidth)shelf.scrollLeft=selected*stride();
  paint();
})();
