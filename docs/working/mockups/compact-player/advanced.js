function byId(id){return document.getElementById(id)}
function fill(input){
  input.style.setProperty('--fill',100*(input.value-input.min)/(input.max-input.min)+'%');
}
const advanced=advancedVisuals(document.querySelector('#normal .player'),audio);
function advancedVisuals(panel,audio){
  let current=window.inlineTracks[0],levels='',frame=0;
  const track=()=>current;
  const switches=document.querySelectorAll('.visual-switch input,.global-visual input');
  const modes=document.querySelectorAll('.mode');
  const drawer=byId('advancedPanel'),button=panel.querySelector('.advanced');
  const heat=byId('heat');
  let beat,lastBeat=0,average=0;
  const engine=setupVisuals({
    audio,onBeat(fn){beat=fn;return ()=>{beat=null}}
  },{
    songTitle:()=>track().title,
    lyricStart(t){
      const line=track().lines.findLast(l=>l.parts[0]?.at<=t);
      return line&&t<line.end?line.parts[0].at:null;
    },
    lyricAt(t){
      const line=track().lines.findLast(l=>l.parts[0]?.at<=t);
      return line&&t<line.end?line.parts.map(p=>p.word).join(''):'';
    }
  });
  // Map the demo's precomputed spectrum to the renderer's frequency bands.
  const bins=new Uint8Array(512);
  engine.listen({context:{sampleRate:24000},fftSize:1024,frequencyBinCount:bins.length});
  function update(levels,pos){
    if(audio.paused||byId('stage').hidden)return;
    const offset=Math.floor(pos*20)*16;
    for(let i=0;i<16;i++)bins.fill(levels.charCodeAt(offset+i)||0,i*32,(i+1)*32);
    const now=performance.now();
    engine.driveBackground(bins,now);
    const bass=bins[0]/255;
    if(beat&&now-lastBeat>280&&bass>average*1.2+.05){
      beat({strength:bass});
      lastBeat=now;
    }
    average+=.08*(bass-average);
    engine.follow();
  }
  function close(){
    if(drawer.hidden)return false;
    drawer.hidden=true;
    button.setAttribute('aria-expanded','false');
    button.focus();
    return true;
  }
  button.onclick=()=>{
    if(close())return;
    drawer.hidden=false;
    button.setAttribute('aria-expanded','true');
    heat.focus();
  };
  drawer.querySelector('header button').onclick=close;
  document.addEventListener('effectschange',()=>{
    const enabled=!byId('stage').hidden;
    document.body.classList.toggle('lights',enabled);
    for(const input of switches)input.checked=enabled;
    if(enabled&&!audio.paused&&!frame)draw();
  });
  const fields=[...drawer.querySelectorAll('.effects select,.effects input')].filter(f=>f.id!=='fullShow');
  let saved={
    heat:'random-duo',showPreset:'crazy',fireStyle:'cinematic',shell:'mixed',
    bursts:'1',captions:'both',radius:'360',cluster:'5',wordGap:'8',
    bass:'24',mid:'47',treble:'74'
  };
  function draw(){
    frame=0;
    if(audio.paused||byId('stage').hidden)return;
    update(levels,audio.currentTime);
    frame=requestAnimationFrame(draw);
  }
  function enable(on){
    if(!document.body.classList.contains('max-player'))close();
    if(!on){
      if(!byId('stage').hidden)saved=Object.fromEntries(fields.map(f=>[f.id,f.value]));
      engine.off();
      return;
    }
    for(const field of fields){
      if(!(field.id in saved))continue;
      field.value=saved[field.id];
      if(field.onchange)field.onchange();
      else field.oninput?.();
    }
  }
  for(const input of switches)input.onchange=()=>enable(input.checked);
  for(const selector of modes)selector.onchange=()=>{
    for(const other of modes)other.value=selector.value;
    if(!byId('stage').hidden)enable(false);
    if(selector.value==='fireworks')saved.heat='off';
    else if(saved.heat==='off')saved.heat='random-duo';
    if(selector.value==='background')saved.showPreset='off';
    else if(saved.showPreset==='off')saved.showPreset='crazy';
    enable(true);
  };
  let firstPlay=true;
  audio.addEventListener('playing',()=>{
    const file=audio.src.split('/').pop();
    current=window.inlineTracks.find(t=>t.url.endsWith('/'+file))||window.inlineTracks[0];
    levels=atob(recordingLevels[file]||'');
    if(firstPlay&&byId('stage').hidden)enable(true);
    firstPlay=false;
    if(!frame)draw();
  });
  return {enable,close};
}
