// Cover Flow uses the same audio element as the other website samples.
{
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
  let selected=0,playing=false;
  const cards=tracks.map(([title,file,ext],i)=>{
    const btn=document.createElement('button');
    btn.innerHTML='<span class="sleeve"><img alt="" draggable="false"><span class="overlay">'+icon('play')+'</span><span class="playing">'+icon('play')+' Playing</span></span><span class="caption"></span>';
    const img=btn.querySelector('img');
    img.onerror=()=>{img.hidden=true;btn.querySelector('.sleeve').classList.add('fallback')};
    if(ext)img.src=window.inlineTracks[i].cover;
    else img.onerror();
    btn.querySelector('.caption').textContent=title;
    btn.title=title;
    btn.onclick=()=>choose(i);
    shelf.append(btn);
    return btn;
  });
  function stride(){return cards[1].offsetLeft-cards[0].offsetLeft}
  function paint(){
    if(!shelf.clientWidth)return;
    const step=stride(), first=Math.max(0,Math.round(shelf.scrollLeft/step));
    const middle=shelf.scrollLeft/step+(perPage()-1)/2;
    cards.forEach((card,i)=>{
      const distance=Math.max(-3,Math.min(3,i-middle));
      card.style.setProperty('--d',distance);
      card.style.setProperty('--factor',1-Math.abs(distance)*.065);
    });
    back.hidden=forward.hidden=tracks.length<=perPage();
    back.disabled=shelf.scrollLeft<1;
    forward.disabled=shelf.scrollWidth-shelf.clientWidth-shelf.scrollLeft<2;
    const count=(first+1)+'–'+Math.min(first+perPage(),tracks.length)+' / '+tracks.length;
    const counter=root.querySelector('.count');
    if(counter.textContent!==count)counter.textContent=count;
  }
  function go(i){
    shelf.scrollTo({left:Math.max(0,Math.min(i,tracks.length-perPage()))*stride(),behavior:behavior()});
  }
  function reveal(i){
    const left=i*stride();
    if(left<shelf.scrollLeft-1||left+cards[i].offsetWidth>shelf.scrollLeft+shelf.clientWidth+1)go(i-Math.floor(perPage()/2));
  }
  function state(on){
    playing=on;
    cards.forEach((btn,i)=>{
      const isOn=playing&&i===selected;
      btn.classList.toggle('on',isOn);
      btn.setAttribute('aria-label',(isOn?'Pause ':'Play ')+tracks[i][0]);
      btn.querySelector('.overlay').innerHTML=icon(isOn?'pause':'play');
    });
    cards[selected].querySelector('.sleeve').append(meter);
    root.querySelector('.now').textContent=tracks[selected][0];
    root.querySelector('.length').textContent=fmt(tracks[selected][3]);
    toggle.innerHTML=icon(on?'pause':'play');
    toggle.ariaLabel=on?'Pause':'Play';
  }
  function tick(t){
    root.querySelector('.at').textContent=fmt(t);
    root.style.setProperty('--progress',100*t/tracks[selected][3]+'%');
  }
  const controller={state,tick,next:()=>choose((selected+1)%tracks.length),adopt(i,t){
    selected=i;state(!audio.paused);tick(t);paint();reveal(i);
  }};
  layouts.set('flow',controller);
  async function choose(i){
    if(active===controller && i===selected && !audio.paused){audio.pause();return}
    if(active!==controller||selected!==i){
      active?.state(false);active=controller;selected=i;
      audio.src=window.inlineTracks[i].url;
      state(false);tick(0);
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
  shelf.addEventListener('scroll',paint,{passive:true});
  new ResizeObserver(paint).observe(shelf);
  let drag;
  shelf.onpointerdown=e=>{
    if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:shelf.scrollLeft};
  };
  shelf.onpointermove=e=>{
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
  state(false);tick(0);paint();
}
