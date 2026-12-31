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
  const drawer=window.visualizationPanel.dialog,button=panel.querySelector('.advanced');
  drawer.dataset.layoutPreview='true';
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
    sync:()=>syncLyrics(),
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
    syncLyrics();engine.follow();
  }
  function close(){return window.visualizationPanel.close();}
  button.onclick=()=>window.visualizationPanel.open();
  document.addEventListener('effectschange',()=>{
    const enabled=!byId('stage').hidden;
    document.body.classList.toggle('lights',enabled);
    for(const input of switches)input.checked=enabled;
    if(enabled&&!audio.paused&&!frame)draw();
  });
  const fields=['heat','showPreset','fireStyle','shell','bursts','captions','radius','cluster','wordGap','bass','mid','treble'].map(byId);
  let saved={
    heat:'mild',showPreset:'lyrics',fireStyle:'cinematic',shell:'mixed',
    bursts:'none',captions:'lyrics',radius:'180',cluster:'1',wordGap:'every',
    bass:'35',mid:'18',treble:'12'
  };
  function draw(){
    frame=0;
    if(audio.paused||byId('stage').hidden)return;
    update(levels,audio.currentTime);
    frame=requestAnimationFrame(draw);
  }
  function enable(on){
    if(!document.body.classList.contains('player-maximized'))close();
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
    else if(saved.heat==='off')saved.heat='mild';
    if(selector.value==='background')saved.showPreset='off';
    else if(saved.showPreset==='off')saved.showPreset='lyrics';
    enable(true);
  };
  audio.addEventListener('playing',()=>{
    const file=audio.src.split('/').pop();
    current=window.inlineTracks.find(t=>t.url.endsWith('/'+file))||window.inlineTracks[0];
    levels=atob(recordingLevels[file]||'');
    if(!frame)draw();
  });
  let paintedCue;
  function syncLyrics(){
    const display=byId('showLine'),pos=audio.currentTime;
    const cue=track().lines.findLast(line=>line.parts[0]?.at<=pos&&pos<line.end);
    display.hidden=byId('placement').value==='off'||(!document.body.classList.contains('word-fireworks')&&!document.fullscreenElement&&!document.body.classList.contains('player-maximized'));
    if(cue!==paintedCue){
      display.replaceChildren();paintedCue=cue;
      if(cue){const row=document.createElement('div');row.className='current';row.dataset.cueStart=cue.parts[0].at;row.dataset.end=cue.end;
        for(const part of cue.parts){const span=document.createElement('span');span.textContent=part.word;row.append(span);}display.append(row);}
    }
    if(cue){const current=cue.parts.findLastIndex(part=>part.at<=pos);[...display.firstElementChild.children].forEach((span,index)=>span.classList.toggle('sing',index===current));}
  }
  document.addEventListener('playerlayoutchange',syncLyrics);
  let help=byId('keyboardShortcuts');
  if(!help){help=document.createElement('dialog');help.id='keyboardShortcuts';help.innerHTML='<h2>Visualization shortcuts</h2><p>V: visualizations on/off<br>1–5: select layer · Shift + 1–5: layer count<br>[ / ]: selected shader · /: next look · Backslash: random pairing<br>{: randomize current layers · }: cycle layer count<br>F: maximize player · H / ?: toggle help · Escape: close</p><form method="dialog"><button>Close</button></form>';document.body.append(help);}
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey)return;const key=event.key.toLowerCase();
    if(help.open){if(['h','?','escape'].includes(key)){event.preventDefault();help.close();}return;}
    if(event.target.closest('input,select,textarea')||event.repeat)return;
    if(key==='h'||key==='?'){event.preventDefault();help.showModal();return;}
    if(document.querySelector('dialog[open]'))return;
    if((key==='enter'||key===' ')&&event.target.closest('button,a'))return;
    const digit=/^Digit[1-5]$/.test(event.code)?Number(event.code.slice(-1)):/^[1-5]$/.test(key)?Number(key):0;
    if(digit){event.preventDefault();if(event.shiftKey)engine.setLayerCount(digit);else engine.selectLayer(digit);}
    else if(key==='v'){event.preventDefault();enable(byId('stage').hidden);}
    else if(key==='['||key===']'){event.preventDefault();engine.cycleBackground(key==='['?-1:1);}
    else if(key==='{'){event.preventDefault();engine.randomLayers();}
    else if(key==='}'){event.preventDefault();engine.cycleLayers();}
    else if(key==='/'){event.preventDefault();engine.cycleLook();}
    else if(key==='\\'){event.preventDefault();engine.randomize();}
    else if(key==='h'||key==='?'){event.preventDefault();help.showModal();}
    else if(key==='f'||key==='enter'){event.preventDefault();window.playerMaximize?.choose();}
  });
  window.grandPlayerEffects=engine;
  byId('placement').onchange=()=>{syncLyrics();document.dispatchEvent(new Event('lyricvisibilitychange'));};
  const full=byId('fullShow');
  function requestFullscreen(){window.playerMaximize?.choose();}
  full.onchange=()=>{if(full.checked)requestFullscreen();else window.playerMaximize?.set(false);};
  document.addEventListener('fullscreenchange',()=>{full.checked=!!document.fullscreenElement;syncLyrics();});
  if(typeof setupDisplaySelection==='function')setupDisplaySelection({player:{audio,getAnalyser:()=>null},visuals:engine,status:message=>{byId('displayAccessStatus').textContent=message;},enterFullscreen:requestFullscreen,levels(){
    if(audio.paused)return {bass:0,mid:0,treble:0,beat:0,level:0};
    const offset=Math.floor(audio.currentTime*20)*16,values=Array.from({length:16},(_,index)=>(levels.charCodeAt(offset+index)||0)*100/255);
    const mid=values.slice(1,5).reduce((sum,n)=>sum+n,0)/4,treble=values.slice(5).reduce((sum,n)=>sum+n,0)/11;
    return {bass:values[0],mid,treble,level:values[0]*.35+mid*.5+treble*.15,beat:performance.now()-lastBeat<120?100:0,spectrum:Array.from({length:64},(_,index)=>values[Math.floor(index/4)])};
  }});
  audio.addEventListener('loadedmetadata',()=>{const file=audio.src.split('/').pop();current=window.inlineTracks.find(track=>track.url.endsWith('/'+file))||window.inlineTracks[0];levels=atob(recordingLevels[file]||'');paintedCue=undefined;syncLyrics();});
  return {enable,close,open:section=>window.visualizationPanel.open(section),engine};
}
