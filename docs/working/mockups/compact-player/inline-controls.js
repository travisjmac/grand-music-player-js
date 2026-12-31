  const cover=$('.art');
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=400;
  canvas.hidden=true;
  canvas.className='visual-art';
  canvas.setAttribute('aria-label','Music visualizer');
  cover.after(canvas);
  const ctx=canvas.getContext('2d');
  const visual=$('.visual-switch input');
  const gear=$('.settings');
  const settings=$('.preferences');
  const listButton=$('.list');
  const rate=$('.rate');
  const lyricSwitch=$('.lyrics-visible');
  const colors=ctx.createLinearGradient(0,80,0,320);
  colors.addColorStop(0,'#fff4c0');colors.addColorStop(.5,'#ffd35a');colors.addColorStop(1,'#f08d45');
  let levels,loadedSong=-1,lastSample=-1;
  function visualize(){
    if(!visual.checked)return;
    if(loadedSong!==song){
      levels=atob(recordingLevels[data[song].url.split('/').pop()]||'');
      loadedSong=song;lastSample=-1;
    }
    const sample=Math.floor(pos*20);
    if(sample===lastSample)return;
    lastSample=sample;
    ctx.fillStyle='#0c1022';ctx.fillRect(0,0,400,400);
    ctx.fillStyle=colors;
    for(let i=0;i<16;i++){
      const at=sample*16+i;
      const value=((levels.charCodeAt(at)||0)*.6+(levels.charCodeAt(at-16)||0)*.3+(levels.charCodeAt(at-32)||0)*.1)/255;
      const height=9+value*275;
      ctx.beginPath();ctx.roundRect(27+i*22,200-height/2,13,height,7);ctx.fill();
    }
  }
  visual.onchange=()=>{
    panel.classList.toggle('visual-on',visual.checked);
    canvas.hidden=!visual.checked;
    lastSample=-1;
    visualize();
  };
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
