  const footer=root.querySelector('.flow-footer');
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
