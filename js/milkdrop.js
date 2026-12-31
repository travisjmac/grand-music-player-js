// Butterchurn is a separate renderer. It shares the existing audio graph and stage.
const milkLibraries=new Map();
function loadMilkLibrary(file,globalName,hash){
  const page=window.document.defaultView.document;
  if(page.defaultView[globalName])return Promise.resolve();
  if(!milkLibraries.has(file))milkLibraries.set(file,new Promise((resolve,reject)=>{
    const script=page.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/'+file;
    script.crossOrigin='anonymous';
    script.integrity='sha384-'+hash;
    script.onload=()=>page.defaultView[globalName]?resolve():script.onerror();
    script.onerror=()=>{
      milkLibraries.delete(file);
      script.remove();
      reject(new Error('Could not load '+globalName+' from jsDelivr. Check your connection and retry.'));
    };
    page.head.append(script);
  }));
  return milkLibraries.get(file);
}

function setupMilkDrop(player,sky,activate,controls,shareAudio){
  const media=player.audio,stage=sky.parentElement;
  const preset=byId('milkPreset'),mode=byId('milkMode'),status=byId('milkStatus');
  const resolution=byId('milkResolution'),original=byId('backgroundResolution');
  resolution.replaceChildren(...Array.from(original.options,option=>option.cloneNode(true)));
  resolution.value=original.value;
  const number=id=>{
    const field=byId(id);
    const value=Number(field.value||field.defaultValue);
    return Math.min(Number(field.max),Math.max(Number(field.min),value));
  };
  let running=false,loading=false,disposed=false,token=0,engine,canvas,node,bank,names=[];
  let frame=0,unsubscribe,beats=0,blendUntil=0,elapsed=0,lastTime=0;
  let scale=1,signature='',sampleStart=0,frames=0,slow=0,recovery=0,holdUntil=0;
  const output=byId('milkPixels');
  const observer=new ResizeObserver(()=>{resize();if(stage.clientWidth)resume();});
  function resize(){
    resolution.value=original.value;
    if(!canvas)return;
    const rect=stage.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const size=backgroundRenderSize(resolution.value,rect.width,rect.height);
    const width=Math.max(1,Math.round(size.width*scale)),height=Math.max(1,Math.round(size.height*scale));
    const key=width+'x'+height;
    if(signature===key)return;
    signature=key;
    canvas.width=width;
    canvas.height=height;
    engine?.setRendererSize(width,height,{pixelRatio:1});
    output.textContent=width+' × '+height+(scale<1?' · FPS protection '+Math.round(scale*100)+'%':' · Full selected resolution');
  }
  function resetQuality(){
    scale=1;
    sampleStart=frames=slow=recovery=holdUntil=0;
    resize();
  }
  resolution.onchange=()=>{
    original.value=resolution.value;
    original.dispatchEvent(new Event('change'));
  };
  original.addEventListener('change',resetQuality);
  function measure(now){
    if(!sampleStart){sampleStart=now;return;}
    frames++;
    const blending=now<blendUntil;
    const span=now-sampleStart;
    if(span<(blending?350:1000))return;
    const fps=frames*1000/span;
    frames=0;sampleStart=now;
    output.textContent=canvas.width+' × '+canvas.height+' · '+Math.round(fps)+' FPS'+(scale<1?' · FPS protection '+Math.round(scale*100)+'%':'');
    slow=fps<(blending?34:27)?slow+1:0;
    recovery=!blending&&fps>=48?recovery+1:0;
    if(now>=holdUntil&&slow>=(blending?1:2)&&scale>.25){
      scale=Math.max(.25,scale*(blending ? .65 : .8));
      holdUntil=now+1800;
      slow=recovery=0;
      resize();
    }else if(now>=holdUntil&&recovery>=8&&scale<1){
      scale=Math.min(1,scale+.1);
      recovery=0;
      resize();
    }
  }
  function switchPreset(index,instant=false){
    if(!engine||!names.length)return;
    const now=performance.now(),duration=instant?0:number('milkMorph');
    try{engine.loadPreset(bank[names[index]],duration);}catch(error){if(!running)throw error;fail(error);return;}
    preset.selectedIndex=index;

    blendUntil=now+duration*1000;
    beats=elapsed=0;
    status.textContent=names[index]+(media.paused?' · Press Play for audio response.':'');
    document.dispatchEvent(new Event('milkdropchange'));
  }
  function next(random=byId('milkOrder').value==='random'){
    if(!running||names.length<2)return;
    const step=random?1+Math.floor(Math.random()*(names.length-1)):1;
    switchPreset((preset.selectedIndex+step)%names.length);
  }
  function schedule(){
    beats=elapsed=0;
    byId('milkSecondsLabel').hidden=mode.value!=='timer';
    byId('milkBeatsLabel').hidden=mode.value!=='beat';
    unsubscribe?.();unsubscribe=null;
    if(running&&mode.value==='beat')unsubscribe=player.onBeat(()=>{
      if(media.paused||media.seeking||document.hidden)return;
      if(++beats>=number('milkBeats')&&performance.now()>=blendUntil)next();
    });
  }
  const mixSelect=byId('milkMix');
  let mixTime=0;
  function applyMix(background){
    mixTime=0;
    if(!activate(mixSelect.value,background))mixSelect.value='solo';
    canvas.style.transition=mixSelect.value==='solo'?'none':'opacity 1s ease-in-out';
    canvas.style.opacity='1';
  }
  function render(now){
    frame=0;
    if(!running||document.hidden||!stage.clientWidth){lastTime=sampleStart=frames=0;return;}
    try{
      if(lastTime&&!media.paused&&!media.seeking){
        const delta=(now-lastTime)/1000;
        elapsed+=delta;
        if(mixSelect.value!=='solo'){
          // Split playback time, never brightness. Preset morphs stay inside MilkDrop.
          mixTime=(mixTime+delta)%20;
          const milkSeconds=mixSelect.value==='cycle'?12:10;
          const opacity=mixTime<milkSeconds?'1':'0';
          if(canvas.style.opacity!==opacity){
            canvas.style.opacity=opacity;
            blendUntil=Math.max(blendUntil,now+1000);
          }
        }
      }
      lastTime=now;
      if(mode.value==='timer'&&elapsed>=number('milkSeconds')&&now>=blendUntil)next();
      engine.render();
      if(mixSelect.value!=='solo'&&!media.paused&&!media.seeking){
        shareAudio(engine.renderer?.audioLevels,engine.audio);
      }
      measure(now);
      frame=requestAnimationFrame(render);
    }catch(error){fail(error);}
  }
  function resume(){
    lastTime=sampleStart=frames=0;
    if(running&&!frame&&!document.hidden)frame=requestAnimationFrame(render);
  }
  function stop(){
    token++;loading=false;running=false;
    cancelAnimationFrame(frame);frame=0;
    unsubscribe?.();unsubscribe=null;
    observer.disconnect();
    if(engine&&node)engine.disconnectAudio(node);
    engine=node=null;
    canvas?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    canvas?.remove();canvas=null;signature='';
    preset.disabled=byId('milkRandom').disabled=byId('milkStop').disabled=true;
    byId('milkRetry').hidden=false;
    byId('milkRetry').textContent='Start MilkDrop';
    status.textContent='MilkDrop off';
    if(!disposed)document.dispatchEvent(new Event('milkdropchange'));
    output.textContent='';
  }
  function fail(error){
    stop();controls();
    status.textContent=error.message;
    byId('milkRetry').textContent='Retry MilkDrop';
  }
  async function start(selection,initialPreset,background){
    if(disposed)return;
    if(typeof selection==='string')mixSelect.value=selection;
    if(running){if(typeof selection==='string')applyMix();return;}
    if(loading)return;
    const request=++token;
    loading=true;
    byId('milkRetry').hidden=true;
    byId('milkStop').disabled=false;
    status.textContent='Loading Butterchurn and presets…';
    try{
      await Promise.all([
        loadMilkLibrary('butterchurn@2.6.7/lib/butterchurn.min.js','butterchurn','UFJaCfaF0GgY3A7CbM6QI84I2k70zdNFGZbjyG5u/0O45ZQ5anDTzZNNWlCMSJq5'),
        loadMilkLibrary('butterchurn-presets@2.4.7/lib/butterchurnPresets.min.js','butterchurnPresets','uq6Hlgqutu/LNpq0SfYtLrftx2ck92d4pFaTwYfCNqQiPZHaqi9aZRQU+u+80/k9')
      ]);
      if(request!==token)return;
      const globals=document.defaultView;
      const library=globals.butterchurn.default||globals.butterchurn;
      bank=globals.butterchurnPresets.getPresets();
      names=Object.keys(bank).sort();
      if(!names.length)throw new Error('No MilkDrop presets available.');
      const previous=initialPreset||preset.value;
      preset.replaceChildren(...names.map(name=>new Option(name,name)));
      if(names.includes(previous))preset.value=previous;
      canvas=document.createElement('canvas');
      canvas.id='milkCanvas';
      canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      if(!canvas.getContext('webgl2'))throw new Error('MilkDrop requires WebGL 2. Choose a different background.');
      node=player.getAnalyser();
      if(!node)throw new Error('MilkDrop needs Web Audio.');
      stage.append(canvas);
      engine=library.createVisualizer(node.context,canvas,{width:640,height:360,pixelRatio:1});
      engine.connectAudio(node);
      switchPreset(preset.selectedIndex,true);
      running=true;loading=false;
      preset.disabled=byId('milkRandom').disabled=false;
      applyMix(background);
      if(!running)return;
      resetQuality();observer.observe(stage);schedule();resume();
    }catch(error){if(request===token)fail(error);}
  }
  preset.onchange=()=>switchPreset(preset.selectedIndex);
  byId('milkRandom').onclick=()=>next(true);
  mixSelect.onchange=()=>start(mixSelect.value);
  mode.onchange=schedule;
  byId('milkRetry').onclick=()=>start();
  byId('milkStop').onclick=()=>{stop();controls()};
  document.addEventListener('visibilitychange',resume);
  media.addEventListener('playing',updateStatus);
  media.addEventListener('pause',updateStatus);
  function updateStatus(){if(running)status.textContent=preset.value+(media.paused?' · Press Play for audio response.':'');}
  document.addEventListener('effectschange',resume);
  return{start,resize:resetQuality,get active(){return running;},get levels(){return running&&mixSelect.value!=='solo'?engine.renderer?.audioLevels:null;},cancelLoad(){if(loading)stop();},
    stop(){if(running||loading)stop();},
    destroy(){disposed=true;stop();media.removeEventListener('playing',updateStatus);media.removeEventListener('pause',updateStatus);document.removeEventListener('visibilitychange',resume);document.removeEventListener('effectschange',resume);original.removeEventListener('change',resetQuality);}
  };
}
