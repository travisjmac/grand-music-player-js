{
  const sections=[...document.querySelectorAll('main>section')];
  const modes=['flow','inline','floating','widget','normal'];
  const menu=document.querySelector('#modes'),btn=document.querySelector('#layoutBtn');
  function openMenu(open,x,y){
    menu.hidden=!open;
    btn.setAttribute('aria-expanded',String(open));
    if(!open)return;
    const bounds=btn.getBoundingClientRect();
    menu.style.left=Math.max(6,Math.min(innerWidth-menu.offsetWidth-8,x??bounds.right-menu.offsetWidth))+'px';
    menu.style.top=Math.max(6,Math.min(innerHeight-menu.offsetHeight-8,y??bounds.bottom+6))+'px';
    menu.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  function swap(mode){
    if(mode!=='normal'&&document.body.classList.contains('mini-player'))document.querySelector('.bar-restore').click();
    const sel=modes.indexOf(mode);
    sections.forEach((sec,i)=>sec.hidden=i!==sel);
    const name=menu.children[sel].textContent;
    btn.querySelector('strong').textContent=name;
    [...menu.children].forEach((row,i)=>row.setAttribute('aria-pressed',String(i===sel)));
    if(active&&active!==layouts.get(mode)){
      const i=window.inlineTracks.findIndex(item=>audio.src.endsWith('/'+item.url.split('/').pop()));
      if(i>=0){
        active.state(false);
        active=layouts.get(mode);
        active.adopt(i,audio.currentTime);
      }
    }
    openMenu(false);
    document.body.dataset.playerLayout=mode;
    document.dispatchEvent(new Event('playerlayoutchange'));
  }
  sections.forEach((sec,i)=>{
    const option=document.createElement('button');
    option.textContent=i===0?'Cover Flow':sec.querySelector('h2').firstChild.textContent.trim();
    option.onclick=()=>{swap(modes[i]);btn.focus({preventScroll:true})};
    menu.append(option);
  });
  btn.onclick=()=>openMenu(menu.hidden);
  document.addEventListener('click',e=>{if(!e.target.closest('.layout-tools'))openMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden){openMenu(false);btn.focus()}
  });
  const context=document.createElement('div');
  context.id='player-context';
  context.hidden=true;
  context.setAttribute('role','group');
  context.setAttribute('aria-label','Player controls');
  context.innerHTML='<button class="ctx-format" aria-expanded="false" aria-controls="formats">Player format <span>›</span></button><div id="formats" hidden></div><button class="ctx-play">Play</button><button class="ctx-visual"></button><button class="ctx-settings">Visualizer settings…</button><button class="ctx-position"></button><button class="ctx-size"></button><button class="ctx-mute">Mute</button>';
  document.body.append(context);
  const format=context.querySelector('.ctx-format'),sub=context.querySelector('#formats');
  const visualToggle=context.querySelector('.ctx-visual');
  visualToggle.onclick=()=>{
    advanced.enable(byId('stage').hidden);
    dismiss(true);
  };
  const dockPosition=context.querySelector('.ctx-position');
  const sizeButton=context.querySelector('.ctx-size');
  context.querySelector('.ctx-settings').onclick=()=>{
    dismiss();
    advanced.open();
  };
  dockPosition.onclick=()=>{dismiss(true);document.querySelector('.bar-position').click()};
  sizeButton.onclick=()=>{
    dismiss();
    document.querySelector(document.body.classList.contains('mini-player')?'.bar-restore':'.minimize').click();
  };
  let origin;
  function dismiss(restore=false){
    if(context.hidden)return;
    context.hidden=true;
    if(restore)origin?.focus({preventScroll:true});
  }
  function clampMenu(){
    context.style.left=Math.max(5,Math.min(innerWidth-context.offsetWidth-6,parseFloat(context.style.left)))+'px';
    context.style.top=Math.max(5,Math.min(innerHeight-context.offsetHeight-6,parseFloat(context.style.top)))+'px';
  }
  function formats(open){
    sub.hidden=!open;
    format.setAttribute('aria-expanded',String(open));
    clampMenu();
  }
  modes.forEach((mode,i)=>{
    const option=document.createElement('button');
    option.textContent=menu.children[i].textContent;
    option.onclick=()=>{dismiss();swap(mode);btn.focus({preventScroll:true})};
    sub.append(option);
  });
  format.onclick=()=>formats(sub.hidden);
  context.querySelector('.ctx-play').onclick=()=>{
    dismiss(true);
    sections.find(sec=>!sec.hidden).querySelector('.toggle,.play').click();
  };
  context.querySelector('.ctx-mute').onclick=()=>{
    if(!audio.volume){audio.volume=.8;audio.muted=false}
    else audio.muted=!audio.muted;
    dismiss(true);
  };
  document.addEventListener('contextmenu',e=>{
    const player=e.target.closest('#flow,.player');
    if(!player||e.shiftKey||e.target.closest('input,select,a'))return;
    e.preventDefault();
    openMenu(false);
    origin=e.target.closest('button')||btn;
    const mini=document.body.classList.contains('mini-player');
    dockPosition.hidden=!mini;
    dockPosition.textContent=document.querySelector('.bar-position').title;
    sizeButton.hidden=byId('normal').hidden;
    sizeButton.textContent=mini?'Restore player':'Minimize player';
    visualToggle.textContent=byId('stage').hidden?'Visualizer · Off':'Visualizer · On';
    visualToggle.setAttribute('aria-pressed',String(!byId('stage').hidden));
    context.querySelector('.ctx-play').textContent=audio.paused?'Play':'Pause';
    context.querySelector('.ctx-mute').textContent=audio.muted||!audio.volume?'Unmute':'Mute';
    [...sub.children].forEach((option,i)=>option.setAttribute('aria-pressed',String(!sections[i].hidden)));
    context.hidden=false;
    const bounds=origin.getBoundingClientRect();
    context.style.left=(e.clientX||bounds.left)+'px';
    context.style.top=(e.clientY||bounds.bottom)+'px';
    formats(false);format.focus({preventScroll:true});
  });
  document.addEventListener('pointerdown',e=>{if(!context.contains(e.target))dismiss()});
  document.addEventListener('focusin',e=>{if(!context.contains(e.target))dismiss()});
  window.addEventListener('resize',()=>dismiss());
  context.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();dismiss(true)}
    if(e.key==='ArrowRight'&&e.target===format){formats(true);sub.querySelector('[aria-pressed=true]').focus()}
    if(e.key==='ArrowLeft'){formats(false);format.focus()}
    if(['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      const choices=[...context.querySelectorAll('button')].filter(b=>b.offsetHeight);
      choices[(choices.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus();
    }
  };

  window.addEventListener('resize',()=>openMenu(false));
  const fallback=img=>{
    img.hidden=true;
    img.style.display='none';
    if(img.nextElementSibling?.classList.contains('fallback-art'))return;
    const art=document.createElement('div');
    art.className='art fallback-art';
    art.textContent='♫';
    img.after(art);
  };
  for(const img of document.querySelectorAll('.player img.art')){
    img.addEventListener('error',()=>fallback(img));
    img.addEventListener('load',()=>{
      img.hidden=false;img.style.display='';
      if(img.nextElementSibling?.classList.contains('fallback-art'))img.nextElementSibling.remove();
    });
    if(img.complete&&!img.naturalWidth)fallback(img);
  }
  const key='grand-music.demo.resume';
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  const viewKey=key+'.view';
  let view;
  try{view=JSON.parse(localStorage.getItem(viewKey))}catch{}
  // An explicit layout link takes priority over a previously saved preview.
  const mode=[location.hash.slice(1),view?.mode,saved?.mode].find(name=>modes.includes(name))||'flow';
  swap(mode);
  if(mode==='normal'&&view?.maximized)document.querySelector('#normal .maximize').click();

  if(mode==='normal'&&view?.mini)document.querySelector('.minimize').click();
  function saveView(){
    const mode=modes[sections.findIndex(section=>!section.hidden)];
    const maximized=document.body.classList.contains('max-player')||document.body.classList.contains('player-maximized');
    try{localStorage.setItem(viewKey,JSON.stringify({mode,maximized,
      mini:document.body.classList.contains('mini-player')
    }))}catch{}
  }
  window.addEventListener('pagehide',saveView);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)saveView()});

  let restoring=false;
  function remember(){
    if(!active||restoring||!audio.src)return;
    const mode=modes.find(name=>layouts.get(name)===active);
    try{
      localStorage.setItem(key,JSON.stringify({
        mode,file:audio.src.split('/').pop(),time:audio.currentTime,playing:!audio.paused
      }));
    }catch{}
  }
  const index=window.inlineTracks.findIndex(t=>t.url.split('/').pop()===saved?.file);
  if(index>=0&&Number.isFinite(saved.time)&&saved.time>=0){
    restoring=true;
    active=layouts.get(mode);
    audio.src=window.inlineTracks[index].url;
    active.adopt(index,saved.time);
    const source=audio.src;
    audio.addEventListener('loadedmetadata',()=>{
      restoring=false;
      if(audio.src!==source)return;
      audio.currentTime=saved.time<audio.duration?saved.time:0;
      active.tick(audio.currentTime);
      if(saved.playing&&window.grandMusicPlayerOptions?.askToPlayOnLoad!==true)audio.play().catch(error=>{
        active.state(false);
        if(error.name!=='NotAllowedError'||document.activeElement!==document.body)return;
        const section=sections[modes.findIndex(name=>layouts.get(name)===active)];
        if(section?.id==='coverflow')section.querySelector('#flow').dispatchEvent(new Event('resumeBlocked'));
        else section?.querySelector('.play')?.focus({preventScroll:true});
      });
    },{once:true});
    audio.load();
  }
  for(const event of ['timeupdate','seeked','play','pause'])audio.addEventListener(event,remember);
  window.addEventListener('pagehide',remember);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
}
