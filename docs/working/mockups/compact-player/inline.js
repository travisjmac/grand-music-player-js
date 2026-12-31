{
  const panel=document.querySelector('.inline');
  const $=q=>panel.querySelector(q);
  const data=window.inlineTracks;
  const artist=document.querySelector('.floating .meta span').textContent;
  let song=0,pos=0,loop=false,shuffle=false;
  const paths={
    prev:'M6 5V19M20 5 9 12 20 19Z',
    shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
    repeat:'M16 2l4 4-4 4M20 6H8a5 5 0 0 0-5 5M8 22l-4-4 4-4m-4 4h12a5 5 0 0 0 5-5',
    silent:'M3 9H7L12 5V19L7 15H3ZM16 9l6 6m0-6-6 6'
  };
  function svg(id){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>'}
  function extra(id,label){return '<button class="'+id+'" title="'+label+'" aria-label="'+label+'">'+svg(id)+'</button>'}
  panel.innerHTML=`
    <img class="art" alt="">
    <div class="inline-body">
      <div class="heading">
        <div class="meta"><strong></strong><span></span></div>
        <div class="tools">
          <button class="list" aria-controls="inline-list">${icon('list')}<span>Playlist</span></button>
          <label class="visual-switch"><input type="checkbox" aria-label="Visualizer"><span>Visualizer</span></label>
          <button class="settings" aria-controls="inline-settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10"/><circle cx="11" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg><span>Settings</span></button>
        </div>
      </div>
      <div class="verse"></div>
      <div class="progress"><span class="time at"></span><div class="seek"><input type="range" min="0" step=".01" aria-label="Seek in song"></div><span class="time length"></span></div>
      <div class="actions">${extra('shuffle','Shuffle')}${extra('prev','Previous track')}${button('play','Play')}${button('next','Next track')}${extra('repeat','Repeat track')}
        <div class="loud">${button('volume','Mute')}<input class="level" type="range" min="0" max="1" step=".01" aria-label="Volume"></div>
      </div>
    </div>
    <div class="queue" id="inline-list" hidden></div>
    <div class="preferences" id="inline-settings" hidden>
      <label>Website effects <select class="mode"><option value="both">Random duo + Fireworks</option><option value="background">Random duo only</option><option value="fireworks">Fireworks only</option></select></label><label>Playback speed <select class="rate"><option value=".75">0.75×</option><option selected value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></label>
      <label><input type="checkbox" class="lyrics-visible" checked> Show lyrics</label>
    </div>`;
  const scrub=$('.seek input'),queue=$('.queue'),vol=$('.level');
  const bars=Array.from({length:96},(_,i)=>{
    const x=document.createElement('i');
    x.style.height=3+Math.round(21*Math.abs(Math.sin(i*.47)*.42+Math.sin(i*3.8)*.25+Math.cos(i*.18)*.33))+'px';
    $('.seek').append(x);
    return x;
  });
  const stamp=(m,s)=>Number(m)*60+Number(s);
  for(const track of data){
    track.lines=track.lrc.trim().split(/\r?\n/).map(line=>{
      const parts=[...line.matchAll(/<(\d+):(\d+\.\d+)>([^<]*)/g)].map(m=>({at:stamp(m[1],m[2]),word:m[3]}));
      if(parts.length<2)return null;
      return {end:parts.pop().at,parts};
    }).filter(Boolean);
  }
  let current;
  function draw(){

    scrub.value=pos;
    $('.at').textContent=fmt(pos);
    bars.forEach((x,i)=>x.classList.toggle('on',i/bars.length<pos/scrub.max));
    const line=data[song].lines.findLast(l=>l.parts[0].at<=pos);
    const cue=line&&pos<line.end?line:null;
    const verse=$('.verse');
    if(current!==cue){
      current=cue;
      verse.replaceChildren();
      if(cue)for(const part of cue.parts){
        const word=document.createElement('span');
        word.textContent=part.word;
        verse.append(word);
      }
      else verse.textContent=pos<(data[song].lines[0]?.parts[0].at??0)?'Intro':'Instrumental';
    }
    if(cue)Array.from(verse.children).forEach((word,i)=>word.classList.toggle('sung',cue.parts[i].at<=pos));
  }
  function show(){
    const item=data[song];
    $('.art').src=item.cover;
    $('.meta strong').textContent=item.title;
    $('.meta strong').title=item.title;
    panel.closest('section').querySelector('h1').textContent=item.title;
    $('.meta span').textContent=artist;
    $('.length').textContent=fmt(item.seconds);
    scrub.max=item.seconds;
    queue.replaceChildren();
    data.forEach((track,i)=>{
      const row=document.createElement('button');
      row.innerHTML=icon('play')+track.title+'<small>'+fmt(track.seconds)+'</small>';
      row.classList.toggle('active',i===song);
      row.onclick=()=>start(i,0);
      queue.append(row);
    });
    draw();
  }
  function state(on){
    updateDock(on);
    $('.play').innerHTML=icon(on?'pause':'play');
    $('.play').title=$('.play').ariaLabel=on?'Pause':'Play';
  }
  const controller={state,tick:t=>{pos=t;draw()},next:()=>start(loop?song:shuffle?(song+1+Math.floor(Math.random()*(data.length-1)))%data.length:(song+1)%data.length,0)};
  layouts.set('inline',controller);
  controller.select=i=>start(i,0);
  controller.adopt=(i,t)=>{song=i;pos=t;show();state(!audio.paused);panels("");if(!audio.paused)frame()};
  async function start(i,t){
    active?.state(false);active=controller;song=i;pos=t;show();panels("");
    audio.src=data[i].url;audio.currentTime=t;
    try{await audio.play()}catch(e){if(e.name!=='AbortError')$('.meta span').textContent='Audio unavailable'}
  }
  $('.play').onclick=()=>active!==controller?start(song,pos):audio.paused?audio.play():audio.pause();
  $('.prev').onclick=()=>start((song+data.length-1)%data.length,0);
  $('.next').onclick=()=>start(shuffle?(song+1+Math.floor(Math.random()*(data.length-1)))%data.length:(song+1)%data.length,0);
  $('.repeat').onclick=()=>$('.repeat').setAttribute('aria-pressed',String(loop=!loop));
  $('.shuffle').onclick=()=>$('.shuffle').setAttribute('aria-pressed',String(shuffle=!shuffle));

  const gear=$('.settings');
  const settings=$('.preferences');
  const listButton=$('.list');
  const rate=$('.rate');
  const lyricSwitch=$('.lyrics-visible');


  function panels(which){
    queue.hidden=which!=='playlist';
    settings.hidden=which!=='settings';
    listButton.setAttribute('aria-expanded',String(!queue.hidden));
    gear.setAttribute('aria-expanded',String(!settings.hidden));
  }
  listButton.onclick=()=>panels(queue.hidden?'playlist':'');
  gear.onclick=()=>panels(settings.hidden?'settings':'');
  panel.onkeydown=e=>{
    if(e.key==='Escape'){
      const focus=settings.hidden?listButton:gear;
      panels('');focus.focus();
    }
  };
  document.addEventListener('click',e=>{if(!e.composedPath().includes(panel))panels('')});
  rate.onchange=()=>{audio.defaultPlaybackRate=audio.playbackRate=Number(rate.value)};
  lyricSwitch.onchange=()=>{$('.verse').hidden=!lyricSwitch.checked};
  panels('');

  scrub.oninput=()=>{pos=Number(scrub.value);if(active===controller)audio.currentTime=pos;draw()};
  function volume(){
    const muted=audio.muted||!audio.volume;
    $('.volume').innerHTML=muted?svg('silent'):icon('volume');
    $('.volume').title=$('.volume').ariaLabel=muted?'Unmute':'Mute';
    vol.value=muted?0:audio.volume;
    vol.style.setProperty('--vol',vol.value*100+'%');
  }
  vol.oninput=()=>{audio.muted=false;audio.volume=Number(vol.value)};
  $('.volume').onclick=()=>{if(!audio.volume)audio.volume=.8;audio.muted=!audio.muted};
  audio.addEventListener('volumechange',volume);
  function frame(){
    if(active!==controller||audio.paused)return;
    controller.tick(audio.currentTime);
    requestAnimationFrame(frame);
  }
  audio.addEventListener('playing',()=>{if(active===controller)frame()});
  const anchor=panel.closest('.inline-anchor');
  const homeButton=document.createElement('button');
  homeButton.className='return-home';
  homeButton.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20V4M5 11l7-7 7 7"/></svg>';
  homeButton.title=homeButton.ariaLabel='Return to article player';
  panel.append(homeButton);
  let canDock=false;
  function dockPlayer(out){
    if(out===panel.classList.contains('docked'))return;
    if(out){
      anchor.style.height=panel.offsetHeight+'px';
      panels('');
    }else anchor.style.removeProperty('height');
    panel.classList.toggle('docked',out);
    document.body.classList.toggle('reading-with-player',out);
  }
  function updateDock(on){
    if(on)canDock=true;
    if(active!==controller||panel.closest('section').hidden){canDock=false;dockPlayer(false);return}
    const limit=anchor.getBoundingClientRect().bottom;
    if(limit<=0&&canDock)dockPlayer(true);
    else if(limit>0)dockPlayer(false);
  }
  homeButton.onclick=()=>{
    anchor.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    $('.play').focus({preventScroll:true});
  };
  const followArticle=()=>updateDock(active===controller&&!audio.paused);
  new IntersectionObserver(followArticle).observe(anchor);
  new MutationObserver(followArticle).observe(panel.closest('section'),{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',followArticle);
  window.addEventListener('scroll',followArticle,{passive:true});
  show();volume();
}
