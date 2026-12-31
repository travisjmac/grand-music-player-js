const songs=[
  ['The Unlocked Mind','The-Unlocked-Mind','jpg',272],
  ['Built You a Sky','Built-You-a-Sky','jpeg',343],
  ['Chaos and Calm','chaos-and-calm','jpg',178]
];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const button=(id,title)=>'<button class="'+id+'" aria-label="'+title+'" title="'+title+'">'+icon(id)+'</button>';
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const audio=new Audio();
audio.preload='none';
let active;const layouts=new Map();songs.splice(0,songs.length,...window.inlineTracks.map(t=>[t.title,t.url.split("/").pop().slice(0,-4),t.cover.split(".").pop(),t.seconds]));
for(const panel of document.querySelectorAll('.player:not(.inline,.normal)')){
  let index=Number(panel.dataset.song),position=0;
  const inline=panel.classList.contains('inline'),widget=panel.classList.contains('widget');
  const seek='<div class="seek"><input type="range" min="0" step=".1" aria-label="Seek"></div>';
  panel.innerHTML='<img class="art" alt=""><div class="meta"><strong></strong><span>Travis MacDonald</span></div>'+
    button('play','Play')+(widget?'<div class="timeline"><span class="elapsed time"></span>'+seek+'<span class="time duration"></span></div>':
    button('next','Next song')+seek+'<span class="time elapsed"></span>'+button(inline?'volume':'list',inline?'Mute':'Playlist'))+
    '<div class="queue" '+(widget?'':'hidden')+'></div>';
  const $=q=>panel.querySelector(q);
  const input=$('input'),play=$('.play'),queue=$('.queue');
  const bars=[];
  if(inline){
    for(let i=0;i<84;i++){
      const bar=document.createElement('i');
      bar.style.height=(4+Math.round(27*Math.abs(Math.sin(i*.46)*.46+Math.cos(i*4.4)*.22+Math.sin(i*.14)*.31)))+'px';
      bars.push(bar);$('.seek').append(bar);
    }
  }else $('.seek').insertAdjacentHTML('beforeend','<b></b>');
  function draw(){
    const ratio=position/songs[index][3];
    input.value=position;$('.elapsed').textContent=fmt(position)+(inline?' / '+fmt(songs[index][3]):'');
    if(widget)$('.duration').textContent=fmt(songs[index][3]);
    if(inline)bars.forEach((bar,i)=>bar.classList.toggle('on',i/bars.length<ratio));
    else $('.seek b').style.width=(ratio*100)+'%';
  }
  function display(){
    const [name,file,ext,length]=songs[index];
    $('.meta strong').textContent=name;
    $('.art').src=window.inlineTracks[index].cover;
    input.max=length;
    queue.replaceChildren();
    if(!inline) songs.forEach(([title,,,seconds],i)=>{
      const row=document.createElement('button');
      row.innerHTML=icon('play')+title+'<small>'+fmt(seconds)+'</small>';
      if(i===index)row.className='active';
      row.onclick=()=>start(i,0);
      queue.append(row);
    });
    draw();
  }
  function state(playing){
    play.innerHTML=icon(playing?'pause':'play');
    play.title=play.ariaLabel=playing?'Pause':'Play';
  }
  const control={state,tick:t=>{position=t;draw()},next:()=>start((index+1)%songs.length,0)};
  control.select=i=>start(i,0);
  layouts.set(widget?'widget':'floating',control);
  control.adopt=(i,t)=>{index=i;position=t;display();state(!audio.paused);queue.hidden=!widget};
  async function start(i,at){
    if(active)active.state(false);
    active=control;index=i;position=at;display();
    audio.src=window.inlineTracks[i].url;
    audio.currentTime=at;
    try{await audio.play()}catch(e){if(e.name!=='AbortError')$('.meta span').textContent='Audio unavailable'}
  }
  play.onclick=()=>{if(active!==control)start(index,position);else if(audio.paused)audio.play();else audio.pause()};
  input.oninput=()=>{position=Number(input.value);if(active===control)audio.currentTime=position;draw()};
  if(!widget)$('.next').onclick=control.next;
  if(inline)$('.volume').onclick=()=>{audio.muted=!audio.muted;$('.volume').style.opacity=audio.muted?.4:1;$('.volume').ariaLabel=audio.muted?'Unmute':'Mute'};
  if($('.list'))$('.list').onclick=()=>{queue.hidden=!queue.hidden};
  display();
}
audio.onplaying=()=>active.state(true);
audio.onpause=()=>active.state(false);
audio.ontimeupdate=()=>active.tick(audio.currentTime);
audio.onended=()=>active.next();
