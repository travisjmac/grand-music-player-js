function setupWebsiteEffects({panel,visual,mode,controller,data,track,clock}){
  const backdrop=document.querySelector('#pageSky');
  const sparks=document.querySelector('#pageSparks');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scene,fireworks,levels,lastTrack=-1,lastSample=-1,lastBurst=-10,previousEnergy=0;
  const motion={bass:0,mid:0,treble:0,beat:0};
  let pulseRate=0,lastPulse=-Infinity;
  function visualize(){
    const song=track(),pos=clock();
    if(!visual.checked||panel.closest('section').hidden)return;
    if(lastTrack!==song){
      levels=atob(recordingLevels[data[song].url.split('/').pop()]||'');
      pulseRate=0;lastPulse=-Infinity;
      lastTrack=song;lastSample=-1;lastBurst=-10;previousEnergy=0;
    }
    const sample=Math.floor(pos*20);
    if(sample===lastSample)return;
    if(sample<lastSample||sample>lastSample+8){
      lastBurst=pos-1;
      lastPulse=-Infinity;
      pulseRate=0;
    }
    const dt=Math.min(.1,Math.max(.05,(sample-lastSample)/20));
    lastSample=sample;
    function band(lo,hi){
      let sum=0;
      for(let i=lo;i<hi;i++)sum+=levels.charCodeAt(sample*16+i)||0;
      return 100*sum/(255*(hi-lo));
    }
    const bass=band(0,1),mid=band(1,5),treble=band(5,16);
    const energy=.45*bass+.45*mid+.1*treble;
    const accent=energy-previousEnergy>7&&energy>41;
    previousEnergy=previousEnergy*.85+energy*.15;
    pulseRate*=Math.exp(-dt/3);
    if(accent&&pos-lastPulse>.26){pulseRate+=1/3;lastPulse=pos}
    const drive=Math.max(0,Math.min(1,(pulseRate-.85)/1.35));
    const targets={bass:Math.max(bass,.55*mid),mid,treble,beat:accent?5+23*drive:0};
    for(const key of Object.keys(motion)){
      const seconds=targets[key]>motion[key] ? .65-.49*drive:1.25-.83*drive;
      motion[key]+=(targets[key]-motion[key])*(1-Math.exp(-dt/seconds));
    }
    scene?.setAudio(motion);
    if(fireworks&&playingNow()&&pos-lastBurst>2.6&&(accent||pos-lastBurst>6&&energy>33)){
      lastBurst=pos;
      const x=(Math.random()<.5?.12:.88)+(Math.random()-.5)*.13;
      fireworks.launchTo({x:innerWidth*.5,y:innerHeight,duration:850,targetX:x*innerWidth,targetY:innerHeight*(.12+Math.random()*.6),radius:Math.min(165,innerWidth*.16,innerHeight*.2),density:.68,sound:false});
    }
  }
  function playingNow(){return active===controller&&!audio.paused&&!audio.seeking}
  function syncScene(){
    scene?.destroy();fireworks?.destroy();scene=fireworks=null;
    if(panel.closest("section").hidden&&!scene&&!fireworks)return;
    const enabled=!document.body.classList.contains("max-player")&&visual.checked&&!panel.closest('section').hidden;
    document.body.classList.toggle('lights',enabled);
    backdrop.hidden=!enabled||mode.value==='fireworks';
    sparks.hidden=!enabled||mode.value==='background';
    lastSample=-1;lastBurst=clock()-3;
    if(!enabled)return;
    try{
      if(!backdrop.hidden) scene=GrandBackgrounds.start({target:backdrop,defaultBass:32,defaultMid:29,defaultTreble:13,groups:[{group:'night',backgrounds:[{effect:'aurora',speed:reduced.matches?4:22}]}]});
      if(!sparks.hidden) fireworks=new GrandFireworks({mode:'contained',container:sparks,autoStart:false,zIndex:1,renderer:{preferred:'webgl2'},baseStyle:'cinematic'});
      visualize();
      if(fireworks&&!reduced.matches)fireworks.launchTo({x:innerWidth*.5,y:innerHeight,duration:850,targetX:innerWidth*.8,targetY:innerHeight*.2,radius:Math.min(150,innerWidth*.15),density:.7,sound:false});
    }catch(e){console.warn(e);visual.checked=false;syncScene();panel.querySelector('.meta span,.normal-state').textContent='Visuals unavailable in this browser'}
  }
  visual.onchange=syncScene;
  mode.onchange=()=>{visual.checked=true;syncScene()};
  new MutationObserver(syncScene).observe(panel.closest('section'),{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('pagehide',()=>{scene?.destroy();fireworks?.destroy()});

  return {visualize,syncScene};
}
