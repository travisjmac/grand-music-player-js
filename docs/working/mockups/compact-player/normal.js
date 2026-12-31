{
  const panel=document.querySelector('#normal .player');
  const $=q=>panel.querySelector(q);
  const data=window.inlineTracks;
  const artist=document.querySelector('.floating .meta span').textContent;
  const section=panel.closest('section');

  let song=0,pos=0,playing=false,repeat=false,levels='',animation=0;
  const customCovers=new Map();
  const controller={state,tick,next:()=>start(repeat?song:(song+1)%data.length),adopt(i,t){
    song=i;pos=t;show();state(!audio.paused);
  }};
  layouts.set('normal',controller);
  controller.select=start;

  const canvas=$('canvas'),ctx=canvas.getContext('2d');
  const playlist=$('.normal-list');
  const seek=$('.normal-seek');
  function tick(t){
    pos=t;
    seek.value=t;
    $('.clock').textContent=fmt(t)+' / '+fmt(data[song].seconds);
    const offset=Math.floor(t*20)*16;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const gradient=ctx.createLinearGradient(0,0,0,90);
    gradient.addColorStop(0,'#ffe374');gradient.addColorStop(1,'#58e7da');ctx.fillStyle=gradient;
    for(let i=0;i<64;i++){
      const a=Math.floor(i/4);
      const power=(levels.charCodeAt(offset+a)||0)*.75+(levels.charCodeAt(offset+Math.min(a+1,15))||0)*.25;
      const h=playing?3+power/255*84:3;
      ctx.fillRect(i*10,90-h,7,h);
    }
    const cue=data[song].lines.findLast(line=>line.parts[0].at<=t);
    const text=cue&&t<cue.end?cue.parts.map(w=>w.word).join(''):'';
    if($('.normal-line').textContent!==text)$('.normal-line').textContent=text;

  }
  function show(){
    const track=data[song];
    levels=atob(recordingLevels[track.url.split('/').pop()]||'');
    $('.normal-art').src=customCovers.get(song)||track.cover;
    $('.normal-name').textContent=track.title;
    $('.normal-artist').textContent=artist;
    seek.max=track.seconds;
    [...playlist.children].forEach((row,i)=>row.setAttribute('aria-current',String(i===song)));
    tick(pos);
  }
  function frame(){
    if(active!==controller||audio.paused||section.hidden)return;
    tick(audio.currentTime);animation=requestAnimationFrame(frame);
  }
  function state(on){
    playing=on;
    $('.play').innerHTML=icon(on?'pause':'play');
    $('.play').ariaLabel=on?'Pause':'Play';
    $('.normal-cover-icon').innerHTML=icon(on?'pause':'play');
    $('.normal-cover-play').title=$('.normal-cover-play').ariaLabel=on?'Pause':'Play';
    $('.normal-state').textContent=on?'Playing':pos?'Paused':'Ready';
    cancelAnimationFrame(animation);
    if(on)frame();else tick(pos);
  }
  async function start(i){
    active?.state(false);active=controller;song=i;pos=0;show();
    audio.src=data[i].url;
    try{await audio.play()}catch(e){if(e.name!=='AbortError')$('.normal-state').textContent='Unavailable'}
  }
  data.forEach((track,i)=>{
    const row=document.createElement('button');
    row.textContent=String(i+1).padStart(2,'0')+'   '+track.title;
    const length=document.createElement('small');length.textContent=fmt(track.seconds);row.append(length);
    row.onclick=()=>start(i);playlist.append(row);
  });
  $('.play').onclick=()=>active!==controller?start(song):audio.paused?audio.play():audio.pause();
  $('.normal-cover-play').onclick=()=>$('.play').click();
  $('.normal-upload').onclick=()=>$('.normal-art-file').click();
  $('.normal-art-file').onchange=event=>{
    const [file]=event.target.files;
    event.target.value='';
    if(!file)return;
    const index=song,url=URL.createObjectURL(file),image=new Image();
    image.onload=()=>{
      if(customCovers.has(index))URL.revokeObjectURL(customCovers.get(index));
      customCovers.set(index,url);
      if(song===index)$('.normal-art').src=url;
    };
    image.onerror=()=>URL.revokeObjectURL(url);
    image.src=url;
  };
  window.addEventListener('pagehide',event=>{
    if(!event.persisted)for(const url of customCovers.values())URL.revokeObjectURL(url);
  });
  $('.previous').onclick=()=>start((song+data.length-1)%data.length);
  $('.next').onclick=()=>start((song+1)%data.length);
  $('.stop').onclick=()=>{if(active===controller){audio.pause();audio.currentTime=0}tick(0);state(false)};
  $('.normal-repeat').onclick=e=>e.currentTarget.setAttribute('aria-pressed',String(repeat=!repeat));
  $('.normal-list-toggle').onclick=e=>e.currentTarget.setAttribute('aria-expanded',String(!(playlist.hidden=!playlist.hidden)));
  seek.oninput=()=>{tick(Number(seek.value));if(active===controller)audio.currentTime=pos};
  const level=$('.normal-volume');
  level.oninput=()=>{audio.muted=false;audio.volume=Number(level.value)};
  $('.normal-mute').onclick=()=>{if(!audio.volume){audio.volume=.8;audio.muted=false}else audio.muted=!audio.muted};
  function volume(){
    level.value=audio.muted?0:audio.volume;
    $('.normal-mute').ariaLabel=audio.muted?'Unmute':'Mute';
    $('.normal-mute').style.opacity=Number(level.value)?1:.45;
  }
  audio.addEventListener('volumechange',volume);
  const max=$('.maximize');
  const resetPosition=movablePlayer(panel);
  const isMaximized=()=>document.body.classList.contains('max-player');

  const minimize=$('.minimize'),restore=$('.bar-restore'),position=$('.bar-position');
  const bar=document.querySelector('.floating');
  const home=bar.parentElement;
  const floating=layouts.get('floating');
  bar.append(position,restore);
  function compact(on){
    if(on)window.playerMaximize?.set(false);
    if(on&&bar.classList.contains('bar-right'))position.click();
    const target=on?floating:controller;
    if(!section.hidden){
      const index=data.findIndex(item=>audio.src.endsWith('/'+item.url.split('/').pop()));
      if(active&&index>=0){
        active.state(false);
        active=target;
        target.adopt(index,audio.currentTime);
      }else if(on)floating.adopt(song,pos);
    }
    (on?document.body:home).append(bar);
    bar.querySelector('.queue').hidden=true;
    resetPosition();
    advanced.close();
    document.body.classList.toggle('mini-player',on);
    if(!section.hidden)(on?restore:minimize).focus({preventScroll:true});
  }
  minimize.onclick=()=>compact(true);
  restore.onclick=()=>compact(false);
  position.onclick=()=>{
    const right=bar.classList.toggle('bar-right');
    position.title=position.ariaLabel=right?'Move to bottom center':'Move to bottom right';
    position.querySelector('path').setAttribute('d',right?'M12 16h8':'M8 16h8');
  };
  new MutationObserver(()=>{
    if(section.hidden&&document.body.classList.contains('mini-player'))compact(false);
  }).observe(section,{attributes:true,attributeFilter:['hidden']});
  function maximize(on){
    if(window.playerMaximize){window.playerMaximize.set(on);return;}
    resetPosition();
    document.body.classList.toggle('max-player',on);
    max.textContent=on?'Restore ↙':'Maximize ↗';
    max.setAttribute('aria-pressed',String(on));
    advanced.close();
    if(on)window.scrollTo(0,0);
  }
  max.onclick=()=>maximize(!document.body.classList.contains('max-player'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&advanced.close())return;
    if(e.key==='Escape'&&document.body.classList.contains('mini-player')&&document.querySelector('#player-context').hidden){
      compact(false);
      return;
    }
    if(e.key==='Escape'&&document.body.classList.contains('max-player')&&document.querySelector('#player-context').hidden)maximize(false);
  });
  new MutationObserver(()=>{if(section.hidden&&document.body.classList.contains('max-player'))maximize(false)}).observe(section,{attributes:true,attributeFilter:['hidden']});
  show();state(false);volume();
}
