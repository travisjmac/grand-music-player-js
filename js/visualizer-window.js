(()=>{
  const get=id=>document.getElementById(id),params=new URLSearchParams(location.hash.slice(1)),session=params.get('session');
  const status=get('displayStatus'),host=get('displaySparks'),line=get('displayLine'),help=get('displayShortcutHelp');
  if(!/^[a-f0-9-]{36}$/i.test(session||'')||typeof BroadcastChannel!=='function'){status.textContent='Open linked displays using Configure → Visualizations → Choose full-screen display → All displays in the player.';return;}
  const channel=new BroadcastChannel('grand-player-displays-'+session);
  let scene,show,surface,state,backgroundKey,resolutionKey,fireworkKey,lastCue,lastIndex=-1,lastMessage=Date.now(),lastBurst=0,beatCount=0,frame,idleTimer,resizeTimer,finaleTimer,disconnected=false,cleaned=false;
  const say=message=>{status.textContent=message;};
  async function fullscreen(){
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    try{
      let screen;
      if(typeof window.getScreenDetails==='function')try{screen=(await window.getScreenDetails()).screens[Number(params.get('screen'))||0];}catch{}
      await document.documentElement.requestFullscreen({navigationUI:'hide',...(screen?{screen}:{})});say('Linked to the player · Audio plays in the main player only.');
    }catch{say('Chrome requires a click here. Choose Enter fullscreen or press F.');}
  }
  get('displayFullscreen').onclick=fullscreen;get('displayClose').onclick=()=>window.close();
  const toggleHelp=()=>help.open?help.close():help.showModal();get('displayHelp').onclick=toggleHelp;
  document.addEventListener('fullscreenchange',()=>{get('displayFullscreen').textContent=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';});
  function activity(){document.body.classList.remove('idle');clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(!help.open&&!disconnected)document.body.classList.add('idle');},5000);}
  for(const event of ['pointermove','pointerdown','keydown'])document.addEventListener(event,activity,{passive:true});activity();
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.altKey||event.metaKey||event.repeat)return;
    const key=event.key.toLowerCase();
    if(help.open){if(['h','?','escape'].includes(key)){event.preventDefault();help.close();}return;}
    if(key==='h'||key==='?'){event.preventDefault();toggleHelp();return;}
    if((key==='enter'||key===' ')&&event.target.closest('button'))return;
    if(key==='f'||key==='enter'){event.preventDefault();fullscreen();return;}
    if([' ','arrowleft','arrowright','arrowup','arrowdown','pageup','pagedown','p','n','m','r','v','l','[',']','/','\\','{','}','1','2','3','4','5','!','@','#','$','%','^','6'].includes(key)){
      event.preventDefault();channel.postMessage({kind:'key',key:event.key,code:event.code,shiftKey:event.shiftKey});
    }
  });
  function paintWords(lyrics,qualityLevel,mode){
    if(!lyrics||lyrics.index<0)return;
    const cue=String(lyrics.cue),changed=cue!==lastCue;
    if(changed){
      const lane=lyrics.lane;
      if(show){show.textBlocks=show.textBlocks.filter(block=>block.cfg.lyricLane!==lane);
      for(const particle of show.particles)if(particle.text&&particle.lyricLane===lane)particle.releaseAt=Math.min(particle.releaseAt,show.effectTime);}
      const row=document.createElement('div');row.className='current';
      for(const word of lyrics.words){const span=document.createElement('span');span.textContent=word;row.append(span);}
      line.replaceChildren(row);line.style.top=lane;lastCue=cue;lastIndex=-1;
    }
    line.style.fontSize=lyricFireworkLayout(lyrics.words.join(' '),innerWidth,innerHeight,parseFloat(lyrics.lane)/100).fontSize+'px';
    line.style.opacity=mode==='standard'?'1':'0';
    if(mode==='standard'){lastIndex=lyrics.index;return;}
    if(!show)return;
    for(let index=lastIndex+1;index<=lyrics.index&&index<line.firstElementChild.children.length;index++){
      emitLyricFirework(show,line.firstElementChild.children[index],{host,colors:lyrics.colors,holdDuration:lyrics.holdDuration,lane:lyrics.lane,qualityLevel});
    }
    lastIndex=lyrics.index;
  }
  function receive(packet){
    if(!packet.state)return;
    const next={...packet.state,contextMenu:packet.state.contextMenu||state?.contextMenu};if(!Array.isArray(next.background?.groups)&&next.background!==null)return;
    lastMessage=Date.now();disconnected=false;state=next;
    const nextBackground=JSON.stringify(next.background);
    const nextResolution=(next.renderResolution||'auto')+':'+next.qualityLevel;
    if(nextBackground!==backgroundKey||nextResolution!==resolutionKey){
      if(next.background){
        // The controller supplies the current effect/settings; avoid independent
        // shader timers drifting away from the main player between updates.
        const config=structuredClone(next.background);
        surface??=createBackgroundSurface(get('displaySky'),quality=>{scene?.set({quality});scene?.resize();});
        config.quality=surface.set(next.renderResolution||'auto',next.qualityLevel);
        for(const group of config.groups){group.every=group.beats=0;group.moments=false;for(const layer of group.backgrounds){layer.effects=[layer.effect];layer.vary=false;}}
        if(!scene)scene=GrandBackgrounds.start({...config,target:surface.target});else{scene.set(config);scene.resume();}
      }else{scene?.pause();scene?.destroy();scene=undefined;surface?.destroy();surface=undefined;get('displaySky').replaceChildren();}
      backgroundKey=nextBackground;resolutionKey=nextResolution;
    }
    scene?.setAudio(packet.audio||{});
    const nextFirework=JSON.stringify(next.fireworks);
    if(nextFirework!==fireworkKey){
      if(next.fireworks){
        if(!show)show=new GrandFireworks({...next.fireworks,mode:'contained',container:host,autoStart:false,sound:{enabled:false},renderer:{preferred:'webgl2'}});
        else{show.clear();show.setOptions({...next.fireworks,sound:{enabled:false}});}
      }else{show?.clear();show?.destroy();show=undefined;}
      fireworkKey=nextFirework;lastCue=undefined;lastIndex=-1;
    }
    if(next.lyrics&&lastCue===String(next.lyrics.cue)&&next.lyrics.index<lastIndex){show?._clearTextEffects();lastIndex=-1;}
    paintWords(next.lyrics,next.qualityLevel,next.lyricRendering);
    if(!next.lyrics&&lastCue!==undefined){
      if(show){show.textBlocks=show.textBlocks.filter(block=>!block.cfg.lyricLane);for(const particle of show.particles)if(particle.text&&particle.lyricLane)particle.releaseAt=Math.min(particle.releaseAt,show.effectTime);}
      lastCue=undefined;lastIndex=-1;line.replaceChildren();
    }
    if(show&&!next.ownerVisible&&next.playing&&next.preset!=='lyrics'&&next.timing!=='none'){
      const now=performance.now(),hit=packet.audio?.beat>80;
      if(hit)beatCount++;
      const launch=next.timing==='timer'?now-lastBurst>8000:next.timing==='auto'?(hit&&now-lastBurst>500)||now-lastBurst>2500:hit&&beatCount%Math.max(1,Number(next.timing))===0&&now-lastBurst>350;
      if(launch){lastBurst=now;for(let index=0;index<Math.min(4,next.amount||1);index++)show.placeburst({type:next.shell==='mixed'?'grand_peony':next.shell,radius:Math.min(innerWidth,innerHeight)*.3,x:innerWidth*(index+1)/(Math.min(4,next.amount||1)+1),y:innerHeight*(.35+Math.random()*.2),sound:false});}
    }
    document.title='Grand Music Player — '+next.title;
    say((next.qualityLevel?'Performance protection on · ':'')+'Linked to the player · Audio plays in the main player only.');
  }
  channel.onmessage=({data})=>{
    if(data?.kind==='close'){cleanup();window.close();}
    else if(data?.kind==='shell'&&show){const x=data.x*innerWidth,y=data.y*innerHeight;show.launchTo({...data.options,radius:data.radius*Math.min(innerWidth,innerHeight),x:innerWidth*.5+(x-innerWidth*.5)*.55,y:innerHeight,targetX:x,targetY:y,duration:data.duration,sound:false});}
    else if(data?.kind==='title'&&show)show.launchText(data.message,{...data.options,fontSize:Math.min(72,innerWidth*.045),sound:false}).catch(()=>{});
    else if(data?.kind==='finale'&&show){show.setOptions({show:data.show,finale:data.finale,sound:{enabled:false}});show.launchFinale({forceSuper:true,stopAfter:false});clearTimeout(finaleTimer);finaleTimer=setTimeout(()=>{if(state?.fireworks)show?.setOptions(state.fireworks);},10000);}
    else if(data?.kind==='state')try{receive(data);}catch(error){say('This display could not render the current settings. Try fewer layers.');channel.postMessage({kind:'performance',slow:true,fps:0});}
  };
  const sampler=visualFrameSampler(sample=>{if(sample.slow)channel.postMessage({kind:'performance',...sample});});
  function tick(now){sampler.frame(now,!!(state?.background||state?.fireworks),document.hidden);frame=requestAnimationFrame(tick);}
  frame=requestAnimationFrame(tick);
  document.addEventListener('visibilitychange',()=>{sampler.reset();if(!document.hidden){lastCue=undefined;lastIndex=-1;}});
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{scene?.resize();show?._resize();show?._clearTextEffects();lastCue=undefined;lastIndex=-1;},120);});
  const heartbeat=setInterval(()=>{if(Date.now()-lastMessage>6000){disconnected=true;scene?.pause();show?.clear();activity();say('The main player is disconnected. You can close this display.');}},2000);
  function cleanup(){if(cleaned)return;cleaned=true;contextMenu?.destroy();clearInterval(heartbeat);clearTimeout(idleTimer);clearTimeout(resizeTimer);clearTimeout(finaleTimer);cancelAnimationFrame(frame);scene?.destroy();surface?.destroy();show?.destroy();channel.close();}
  const configure=section=>{channel.postMessage({kind:'configure',section});window.opener?.focus();};
  function linkedActions(items){return items.map(item=>({...item,run:()=>{if(item.id==='fullscreen')fullscreen();else{channel.postMessage({kind:'context-action',id:item.id});if(item.id?.startsWith('configure-'))window.opener?.focus();}},...(item.children?{items:linkedActions(item.children)}:{})}));}
  const contextMenu=setupVisualizationMenu({target:document,ignore:target=>!!target.closest('button,#displayToolbar,dialog,.visualization-menu'),actions:()=>state?.contextMenu?linkedActions(state.contextMenu):[
    {label:'Configure backgrounds…',run:()=>configure('backgrounds')},{label:'Configure fireworks…',run:()=>configure('fireworks')},{label:'Full screen / restore',key:'F',run:fullscreen},{label:'Keyboard shortcuts',key:'?',run:toggleHelp}
  ]});
  window.addEventListener('pagehide',cleanup,{once:true});
  channel.postMessage({kind:'ready'});if(window.top===window)fullscreen();
})();
