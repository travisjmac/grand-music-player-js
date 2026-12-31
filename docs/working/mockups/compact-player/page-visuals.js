  const visual=$('.visual-switch input');
  const gear=$('.settings');
  const settings=$('.preferences');
  const listButton=$('.list');
  const rate=$('.rate');
  const lyricSwitch=$('.lyrics-visible');
  const mode=$('.mode');
  const backdrop=document.querySelector('#pageSky');
  const sparks=document.querySelector('#pageSparks');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scene,show,levels,lastTrack=-1,lastSample=-1,lastBurst=-10,previousEnergy=0;
  function visualize(){
    if(!visual.checked||panel.closest('section').hidden)return;
    if(lastTrack!==song){
      levels=atob(recordingLevels[data[song].url.split('/').pop()]||'');
      lastTrack=song;lastSample=-1;lastBurst=-10;previousEnergy=0;
    }
    const sample=Math.floor(pos*20);
    if(sample===lastSample)return;
    if(sample<lastSample||sample>lastSample+8)lastBurst=pos-1;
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
    scene?.setAudio({bass:Math.max(bass,.55*mid),mid,treble,beat:accent?28:0});
    if(show&&playingNow()&&pos-lastBurst>2.6&&(accent||pos-lastBurst>6&&energy>33)){
      lastBurst=pos;
      const x=(Math.random()<.5?.12:.88)+(Math.random()-.5)*.13;
      show.placeburst({x:x*innerWidth,y:innerHeight*(.12+Math.random()*.6),radius:Math.min(165,innerWidth*.16,innerHeight*.2),density:.68,type:'mixed',sound:false});
    }
  }
  function playingNow(){return active===controller&&!audio.paused&&!audio.seeking}
  function syncScene(){
    scene?.destroy();show?.destroy();scene=show=null;
    const enabled=visual.checked&&!panel.closest('section').hidden;
    document.body.classList.toggle('lights',enabled);
    backdrop.hidden=!enabled||mode.value==='fireworks';
    sparks.hidden=!enabled||mode.value==='background';
    lastSample=-1;lastBurst=pos-3;
    if(!enabled)return;
    try{
      if(!backdrop.hidden) scene=GrandBackgrounds.start({target:backdrop,defaultBass:32,defaultMid:29,defaultTreble:13,groups:[{group:'night',backgrounds:[{effect:'aurora',speed:reduced.matches?4:22}]}]});
      if(!sparks.hidden) show=new GrandFireworks({mode:'contained',container:sparks,autoStart:false,zIndex:1,renderer:{preferred:'webgl2'},baseStyle:'cinematic'});
      visualize();
      if(show&&!reduced.matches)show.placeburst({x:innerWidth*.8,y:innerHeight*.2,radius:Math.min(150,innerWidth*.15),density:.7,sound:false});
    }catch(e){console.warn(e);visual.checked=false;syncScene();$('.meta span').textContent='Visuals unavailable in this browser'}
  }
  visual.onchange=syncScene;
  mode.onchange=()=>{visual.checked=true;syncScene()};
  new MutationObserver(syncScene).observe(panel.closest('section'),{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('pagehide',()=>{scene?.destroy();show?.destroy()});
