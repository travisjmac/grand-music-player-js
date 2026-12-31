(async()=>{
  const frame=document.querySelector('iframe'),results=document.querySelector('#results');
  const savedResolution=localStorage.getItem('grand-player-background-resolution'),savedPlacement=localStorage.getItem('grand-player-lyric-placement');
  localStorage.setItem('grand-player-background-resolution','auto');localStorage.setItem('grand-player-lyric-placement','bar');
  // Capture the sampler only in this fixture, without adding a test API to the player.
  let source=await fetch('../index.html').then(response=>response.text());
  source=source.replace('<head>','<head><base href="'+new URL('../',location.href)+'"><script>window.grandMusicPlayerOptions={minimized:false,askToPlayOnLoad:false,ignoreUserConfig:false,visualizationPlacement:"background"};<\/script>');
  source=source.replace('<script src="js/home.js',`<script>
    const originalSampler=visualFrameSampler;visualFrameSampler=(...args)=>{const sampler=originalSampler(...args);window.testFrameSampler=sampler;return {frame(){},reset:()=>sampler.reset()}};
    window.testScreens=[{label:'Display A',width:1920,height:1080,availLeft:0,availTop:0,availWidth:1920,availHeight:1040,isPrimary:true},{label:'Display B',width:1600,height:900,availLeft:1920,availTop:0,availWidth:1600,availHeight:860}];
    window.getScreenDetails=async()=>({screens:window.testScreens});window.testDisplayWindows=[];
    window.open=(url,name,features)=>{const view={url,name,features,closed:false,close(){this.closed=true}};window.testDisplayWindows.push(view);return view};
    <\/script><script src="js/home.js`);
  frame.srcdoc=source;
  let passed=0,failed=0;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function assert(condition,message){if(!condition)throw new Error(message)}
  async function until(predicate,reason='player state'){const end=performance.now()+12000;while(!predicate()){if(performance.now()>end)throw new Error('Timed out: '+reason);await wait(50)}}
  async function check(name,run){try{await run();passed++;const row=document.createElement('li');row.className='pass';row.textContent='PASS: '+name;results.append(row)}catch(error){failed++;const row=document.createElement('li');row.className='fail';row.textContent='FAIL: '+name+' — '+error.message;results.append(row)}}
  if(!frame.contentWindow.grandPlayer)await new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
  const win=frame.contentWindow,doc=win.document;
  await until(()=>win.grandPlayer.audio.readyState>=1);
  // Exercise the same split view without taking over the user's native desktop.
  const fullscreenRequests=[];
  const requestFullscreen=options=>{fullscreenRequests.push(options);return Promise.resolve();};
  doc.documentElement.requestFullscreen=requestFullscreen;
  await check('Simple Effects toggle selects the default, lights green and restores selections',()=>{
    const button=doc.getElementById('effectsToggle');button.click();
    assert(button.getAttribute('aria-pressed')==='true','Effects indicator off');
    assert(doc.getElementById('heat').value==='cool'&&doc.getElementById('showPreset').value==='lyrics','Wrong default scene');
    assert(doc.querySelector('#visuals a[href*="grand-backgrounds-js"]')&&doc.querySelector('#visuals a[href*="grand-fireworks-js"]'),'Missing project links');
    button.click();assert(button.getAttribute('aria-pressed')==='false','Effects did not switch off');
    button.click();assert(doc.getElementById('heat').value==='cool','Previous choice not restored');
  });
  doc.getElementById('showPreset').value='lyrics';doc.getElementById('showPreset').dispatchEvent(new win.Event('change'));
  const show=win.grandPlayerEffects.fireworks,calls=[],bursts=[],textWords=[],launch=show.launchText.bind(show),pointBurst=show.placeburst.bind(show),explode=show._explode.bind(show);
  show.launchText=(text,options)=>{calls.push({text,options});return launch(text,options)};
  show.placeburst=options=>{bursts.push(options);return pointBurst(options)};
  show._explode=(rocket,now)=>{if(rocket.type==='text')textWords.push({text:rocket.textPlan.line,x:rocket.textPlan.x,y:rocket.textPlan.y,cfg:rocket.cfg});return explode(rocket,now)};
  win.playerMaximize.set(!win.playerMaximize.active);
  await check('Native firework text appears word by word in sentence slots and dissolves',async()=>{
    doc.getElementById('preview').click();await until(()=>textWords.length>0,'first native word');
    const display=doc.getElementById('showLine'),words=[...display.querySelectorAll('.current span')];
    assert(words.length>4&&display.textContent.includes('Each word sparkles'),'Preview lost sentence layout');
    assert(parseFloat(display.style.fontSize)<=72,'Text too large');
    const rowStyle=win.getComputedStyle(words[0].parentElement);
    assert(rowStyle.display==='flex'&&parseFloat(rowStyle.columnGap)>=parseFloat(win.getComputedStyle(words[0]).fontSize)*.35,'Missing stable word spacing');
    const slots=words.map(word=>word.getBoundingClientRect());
    for(let index=1;index<slots.length;index++)if(Math.abs(slots[index].top-slots[index-1].top)<1)assert(slots[index].left-slots[index-1].right>=parseFloat(rowStyle.columnGap)-1,'Word slots overlap');
    assert(textWords[0].cfg.holdDuration>=1800&&textWords[0].cfg.dissolveDuration>=1600,'Words disappear too quickly');
    assert(display.style.getPropertyValue('--lyric-lane')==='28%','Top padding lost');
    assert(calls.length===0&&!show.pendingRockets.some(r=>r.textPlan),'Launched a text rocket');
    assert(show.textBlocks.length>0&&show.particles.some(p=>p.text),'Not using the native text engine');
    assert(textWords[0].cfg.revealDuration===0&&textWords[0].cfg.dissolveDuration>0,'Native reveal/dissolve not configured');
    doc.dispatchEvent(new win.Event('lyricdisplayrefresh'));
    assert(display.textContent.includes('Each word sparkles'),'An asynchronous lyric refresh erased the running preview');
    await until(()=>{
      const canvas=show.textCanvas;if(canvas.style.display!=='block')return false;
      const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
      for(let index=3;index<pixels.length;index+=4)if(pixels[index])return true;
      return false;
    },'painted text canvas');
    assert(Math.abs(show.width-doc.getElementById('sparks').clientWidth)<=1,'Fireworks canvas kept its old width');
    win.grandPlayerEffects.stopPreview();
  });
  await check('Fireworks use Ultra, unlimited budgets and no adaptive quality reduction',()=>{
    assert(show.options.performance.preset==='ultra'&&show.options.performance.adaptive===false,'Quality reduced');
    assert(show.options.show.maxParticles===Infinity&&show.options.show.maxRockets===Infinity,'Budget capped');
    assert(!doc.getElementById('grandFinale').disabled&&!doc.getElementById('worldEnder'),'Grand Finale did not replace World Ender');
  });
  let pointerX=50;
  const movePointer=()=>doc.dispatchEvent(new win.PointerEvent('pointermove',{clientX:++pointerX,clientY:80}));
  await check('Leaving full screen restores controls',async()=>{
    win.playerMaximize.set(!win.playerMaximize.active);
    assert(!doc.body.classList.contains('player-maximized')&&!doc.body.classList.contains('controls-idle'),'Fullscreen state remained');
    assert(!doc.querySelector('#workspace>main').inert,'Controls stayed inert');
  });
  await check('Actual sung words emit once from their own sentence positions',async()=>{
    const media=win.grandPlayer.audio,original={};let time=11.26;
    for(const name of ['paused','readyState','seeking','currentTime'])original[name]=Object.getOwnPropertyDescriptor(media,name);
    Object.defineProperties(media,{paused:{configurable:true,get:()=>false},readyState:{configurable:true,get:()=>4},seeking:{configurable:true,get:()=>false},currentTime:{configurable:true,get:()=>time}});
    try{
      const tracks=win.eval('tracks'),count=textWords.length,launchCount=calls.length;
      tracks.sync();win.grandPlayerEffects.follow();assert(textWords.length>count,'Sung word did not enter text engine');
      assert(doc.querySelector('#showLine .sing').textContent.includes('Encyclopedias'),'Wrong highlighted word');
      const first=doc.querySelector('#showLine .sing').getBoundingClientRect(),stage=doc.querySelector('#sparks').getBoundingClientRect();
      assert(textWords.slice(count).every(p=>p.x>=first.left-stage.left-1&&p.x<=first.right-stage.left+1),'Text did not use its word slot');
      const emitted=textWords.length;win.grandPlayerEffects.follow();assert(textWords.length===emitted,'Repeated the same word');
      doc.getElementById('showPreset').dispatchEvent(new win.Event('change'));
      tracks.sync();win.grandPlayerEffects.follow();assert(textWords.length>emitted,'Changing a show lost the current word');
      const rebuilt=textWords.length;
      time=12.3;tracks.sync();win.grandPlayerEffects.follow();assert(textWords.length>rebuilt,'Next word did not appear');
      assert(calls.length===launchCount,'Word effect launched a text rocket');
    }finally{for(const [name,descriptor]of Object.entries(original)){if(descriptor)Object.defineProperty(media,name,descriptor);else delete media[name]}}
  });
  await check('Demo cover loads automatically and fallback record is centred',async()=>{
    const image=doc.querySelector('#cover img');
    await until(()=>!image.hidden&&image.naturalWidth>0);
    const [actual,expected]=await Promise.all([fetch(image.src).then(r=>r.arrayBuffer()),fetch('../assets/covers/The-Unlocked-Mind.jpg').then(r=>r.arrayBuffer())]);
    assert(actual.byteLength===expected.byteLength&&new Uint8Array(actual).every((v,i)=>v===new Uint8Array(expected)[i]),'Wrong song cover');
    doc.querySelector('#clearArt').click();
    const record=doc.querySelector('.record').getBoundingClientRect(),icon=doc.querySelector('.cover-playback svg').getBoundingClientRect();
    assert(image.hidden,'Reset did not reveal the fallback record');
    assert(Math.abs(record.x+record.width/2-icon.x-icon.width/2)<.5&&Math.abs(record.y+record.height/2-icon.y-icon.height/2)<.5,'Record spindle and playback icon differ');
  });
  const key=(value,shift=false,target=doc.body,code='')=>{target.dispatchEvent(new win.KeyboardEvent('keydown',{key:value,code,shiftKey:shift,bubbles:true,cancelable:true}));if(doc.getElementById('playerDockPicker').open)doc.querySelector('#playerDockPicker [data-player-edge]').click();};
  await check('Configure contains visualizations and a keyboard shortcut guide',()=>{
    assert(doc.getElementById('more').textContent.includes('Configure'),'Configure label missing');
    assert(!doc.querySelector('[aria-label="Player panels"] [data-visualization-configure]'),'Visualization settings remain on main tabs');
    assert(doc.querySelector('#extras [data-visualization-configure]'),'Visualization settings missing under Configure');
    for(const value of ['h','?']){
      key(value);assert(doc.getElementById('keyboardShortcuts').open,'Shortcut guide did not open');
      key(value);assert(!doc.getElementById('keyboardShortcuts').open,'Shortcut guide did not toggle closed');
      key(value);key('Escape');assert(!doc.getElementById('keyboardShortcuts').open,'Escape did not close shortcut guide');
    }
  });
  await check('Shared visualization window has separate tabs and actual low-resolution WebGL rendering',async()=>{
    doc.querySelector('[data-visualization-configure]').click();const dialog=doc.getElementById('visualizationSettings');
    assert(dialog.open&&!doc.getElementById('player').contains(dialog),'Settings are still confined to the player');
    assert(dialog.querySelectorAll('[role="tab"]').length===3,'Missing background/fireworks/MilkDrop tabs');
    doc.getElementById('fireworksTab').click();assert(doc.getElementById('backgroundSettings').hidden&&!doc.getElementById('fireworkSettings').hidden,'Fireworks tab did not switch');
    doc.getElementById('backgroundTab').click();
    const resolution=doc.getElementById('backgroundResolution'),scene=win.grandPlayerEffects.background;
    for(const [value,width,height]of [['320x240',320,240],['640x480',640,480],['800x600',800,600]]){
      resolution.value=value;resolution.dispatchEvent(new win.Event('change'));
      await until(()=>scene.canvas.width<=width&&scene.canvas.height<=height,'backing render resolution');
      const rect=doc.getElementById('sky').getBoundingClientRect();
      assert(Math.abs(scene.canvas.width/scene.canvas.height-rect.width/rect.height)<.025,'Resolution distorted the aspect ratio');
      assert(scene.canvas.getContext('webgl2'),'Background stopped using WebGL');
    }
    resolution.value='auto';resolution.dispatchEvent(new win.Event('change'));dialog.close();
  });
  await check('Arrow keys seek and adjust volume without stealing input keys',async()=>{
    const media=win.grandPlayer.audio;media.currentTime=10;
    key('ArrowRight');assert(Math.abs(media.currentTime-15)<.1,'Right did not seek');
    key('ArrowLeft');assert(Math.abs(media.currentTime-10)<.1,'Left did not seek');
    media.volume=.5;key('ArrowUp');assert(Math.abs(media.volume-.55)<.001,'Volume up failed');
    key('ArrowDown');assert(Math.abs(media.volume-.5)<.001,'Volume down failed');
    const time=media.currentTime;key('ArrowRight',false,doc.getElementById('repairGap'));assert(media.currentTime===time,'Shortcut stole a number input key');
    const muted=media.muted;key('m');assert(media.muted!==muted,'Mute failed');key('m');
    assert(Math.abs(media.volume-.5)<.001,'Unmute lost the previous volume');
    const loop=media.loop;key('r');assert(media.loop!==loop,'Repeat failed');key('r');
  });
  await check('F and Enter toggle full screen; V and L toggle visualizations and lyrics',()=>{
    const requests=fullscreenRequests.length;
    key('f');assert(doc.body.classList.contains('player-maximized'),'F did not enter full screen');
    assert(fullscreenRequests.length===requests,'Maximize requested browser fullscreen');
    assert(win.testDisplayWindows.length===0,'F unexpectedly opened extra display windows');
    key('Enter');assert(!doc.body.classList.contains('player-maximized'),'Enter did not restore');
    const toggle=doc.getElementById('effectsToggle'),before=toggle.getAttribute('aria-pressed');key('v');assert(toggle.getAttribute('aria-pressed')!==before,'V failed');key('v');
    const placement=doc.getElementById('placement');key('l');assert(placement.value==='off','L did not switch lyrics off');key('l');assert(placement.value!=='off','L did not restore lyrics');
  });
  await check('N/P and Page Down/Up select the next/previous song while paused',async()=>{
    const media=win.grandPlayer.audio;media.pause();
    for(const [button,title,shift=false]of [['n','Built-You-a-Sky'],['p','The-Unlocked-Mind'],['PageDown','Built-You-a-Sky'],['PageUp','The-Unlocked-Mind'],['ArrowRight','Built-You-a-Sky',true],['ArrowLeft','The-Unlocked-Mind',true]]){
      key(button,shift);await until(()=>doc.getElementById('title').textContent.includes(title)&&media.readyState>=1);
      assert(media.paused,'Track shortcut unexpectedly started playback');
    }
  });
  await check('Brackets cycle the selected shader; slash cycles looks; backslash randomizes both engines',()=>{
    const background=doc.getElementById('heat'),fireworks=doc.getElementById('showPreset');
    const first=win.grandPlayerEffects.background.backgrounds[0].effect;
    key(']');const next=win.grandPlayerEffects.background.backgrounds[0].effect;assert(next!==first,'Next shader failed');
    key('[');assert(win.grandPlayerEffects.background.backgrounds[0].effect===first,'Previous shader failed');
    const prior=background.value;key('/');assert(background.value!==prior,'Next background preset failed');
    const pair=[background.value,fireworks.value];key('\\');assert(background.value!==pair[0]&&fireworks.value===pair[1],'Random background mix changed the fireworks');
  });
  await check('Shift + 4 starts two layers; digits and shader controls affect only the selected layer',()=>{
    key('$',true,doc.body,'Digit4');const scene=win.grandPlayerEffects.background;
    assert(scene.backgrounds.filter(layer=>!layer.removed).length===2,'Shift+4 did not set two layers');
    key('4');assert(scene.backgrounds.filter(layer=>!layer.removed).length===2&&doc.getElementById('layerFeedback').textContent.includes('inactive'),'Inactive digit added a layer');
    key('2');assert(doc.getElementById('layerStatus').textContent.startsWith('Layer 2 of 2'),'Layer 2 not selected');
    const handles=scene.backgrounds.filter(layer=>!layer.removed).slice(),before=handles.map(layer=>JSON.stringify(layer.get()));
    key(']');assert(scene.backgrounds.filter(layer=>!layer.removed)[0]===handles[0]&&JSON.stringify(handles[0].get())===before[0],'Changed the other layer');
    assert(JSON.stringify(handles[1].get())!==before[1],'Selected shader did not change');
    const selector=doc.getElementById('layerShader');selector.value='starfield';selector.dispatchEvent(new win.Event('change'));
    assert(handles[1].effect==='starfield'&&JSON.stringify(handles[0].get())===before[0],'Shader selector replaced the scene');
    win.grandPlayerEffects.randomLayers(5);assert(scene.backgrounds.filter(layer=>!layer.removed).length===5,'Random + Morph did not set five layers');
    key('5');assert(doc.getElementById('layerStatus').textContent.startsWith('Layer 5 of 5'),'Fifth layer not selected');
    win.grandPlayerEffects.randomLayers(1);assert(scene.backgrounds.filter(layer=>!layer.removed).length===1&&doc.getElementById('layerStatus').textContent.startsWith('Layer 1 of 1'),'Selection not clamped after removing layers');
    key('3',true,doc.getElementById('repairGap'),'Digit3');assert(scene.backgrounds.filter(layer=>!layer.removed).length===1,'Shortcut stole an input key');
    assert(doc.querySelector('#visualizationHud p').textContent.includes('Shift + 1–6'),'Missing on-screen instructions');
  });
  await check('Opening brace randomizes every current layer and switching controls target only the selected layer',()=>{
    win.grandPlayerEffects.randomLayers(5);key('{');const scene=win.grandPlayerEffects.background;
    assert(scene.backgrounds.filter(layer=>!layer.removed).length===5,'Randomization changed the active layer count');
    assert(scene.backgrounds.filter(layer=>!layer.removed).every(layer=>layer.get().transition==='morph'&&layer.get().colorCycle&&layer.get().vary&&layer.get().effects.length>10),'Not all layers morph and randomize '+doc.getElementById('heat').value+' dialogs='+[...doc.querySelectorAll('dialog[open]')].map(dialog=>dialog.id).join(',')+': '+JSON.stringify(scene.backgrounds.filter(layer=>!layer.removed).map(layer=>({effect:layer.effect,transition:layer.get().transition,cycle:!!layer.get().colorCycle,vary:layer.get().vary,count:layer.get().effects?.length}))));
    assert(scene.groups.every(group=>group.every),'A layer has no automatic switching');
    key('2');const untouched=scene.groups.filter(group=>group.group!==scene.backgrounds.filter(layer=>!layer.removed)[1].group).map(group=>JSON.stringify({group:group.group,every:group.every,beats:group.beats}));
    const switching=doc.getElementById('layerSwitch');switching.value='both';switching.dispatchEvent(new win.Event('change'));
    const seconds=doc.getElementById('layerEvery');seconds.value=11;seconds.dispatchEvent(new win.Event('change'));
    const beats=doc.getElementById('layerBeats');beats.value=4;beats.dispatchEvent(new win.Event('change'));
    const selected=scene.groups.find(group=>group.group===scene.backgrounds.filter(layer=>!layer.removed)[1].group);
    assert(selected.every===11&&selected.beats===4,'Selected layer schedule did not change');
    assert(scene.groups.filter(group=>group.group!==selected.group).every((group,index)=>JSON.stringify({group:group.group,every:group.every,beats:group.beats})===untouched[index]),'Changed another layer schedule');
    win.grandPlayerEffects.randomLayers(1);key('{');assert(scene.backgrounds.filter(layer=>!layer.removed).length===1,'Randomization added an unwanted second layer');
  });
  await check('Nested stage menu enables layers, edits one layer, exposes looks, resolution and fullscreen choices',()=>{
    const stage=doc.getElementById('stage');
    const open=()=>stage.dispatchEvent(new win.MouseEvent('contextmenu',{clientX:win.innerWidth-2,clientY:win.innerHeight-2,bubbles:true,cancelable:true}));
    const click=id=>{const button=doc.querySelector('.visualization-menu [data-action="'+id+'"]');assert(button,'Missing menu action '+id);button.click();};
    open();assert(doc.querySelectorAll('.visualization-menu').length===1,'No root menu');
    click('layer-2');click('layer-2-enable');assert(win.grandPlayerEffects.background.backgrounds.length===2,'Inactive layer did not enable');
    const first=JSON.stringify(win.grandPlayerEffects.background.backgrounds[0].get());
    open();click('layer-2');click('layer-2-colours');click('layer-2-palette-candy');
    assert(win.grandPlayerEffects.background.backgrounds[1].get().palette==='candy','Layer palette failed');
    assert(JSON.stringify(win.grandPlayerEffects.background.backgrounds[0].get())===first,'Menu changed the other layer');
    open();click('layer-2');click('layer-2-effects');click('layer-2-looks');click('layer-2-look-nebula');
    assert(win.grandPlayerEffects.background.backgrounds[1].effect==='ink-drop','WebGL example look failed');
    open();click('performance');click('resolution');click('resolution-320x240');assert(doc.getElementById('backgroundResolution').value==='320x240','Menu resolution failed');
    open();assert(doc.querySelector('[data-action="all-displays"]'),'Supported multi-display action missing');
    const root=doc.querySelector('.visualization-menu').getBoundingClientRect();assert(root.right<=win.innerWidth+1&&root.bottom<=win.innerHeight+1,'Menu escaped the viewport');
    const item=doc.querySelector('.visualization-menu button');item.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    assert(!doc.querySelector('.visualization-menu'),'Escape did not close the context menu');
    doc.getElementById('backgroundResolution').value='auto';doc.getElementById('backgroundResolution').dispatchEvent(new win.Event('change'));
  });
  await check('Audio-scope and studio shaders can switch repeatedly in the same frame',()=>{
    const selector=doc.getElementById('layerShader'),errors=[],onError=event=>errors.push(event.message);win.addEventListener('error',onError);
    try{
      win.grandPlayerEffects.setLayerCount(1);win.grandPlayerEffects.selectLayer(1);
      for(const effect of ['spectrum-bars','pipes','oscilloscope','wireframe','scrolling-text','starfield','synthwave','aurora']){
        selector.value=effect;selector.dispatchEvent(new win.Event('change'));
        assert(win.grandPlayerEffects.background.backgrounds[0].effect===effect,'Shader switch failed: '+effect);
      }
      assert(!errors.length&&!doc.getElementById('heat').disabled,'Shader transition accessed a missing scope buffer');
    }finally{win.removeEventListener('error',onError);}
  });
  await check('Sustained low FPS caps layers and fireworks, including new selections; retry restores options',()=>{
    win.grandPlayerEffects.randomLayers(5);const scene=win.grandPlayerEffects.background;assert(scene.backgrounds.filter(layer=>!layer.removed).length===5,'Missing test layers');
    win.testFrameSampler.reset();
    for(let time=0;time<=21000;time+=50)win.testFrameSampler.frame(time);
    assert(scene.backgrounds.filter(layer=>!layer.removed).length<=2,'Slow FPS did not reduce layers');
    assert(show.options.show.maxParticles<=3000&&show.options.show.maxRockets<=6&&show.options.performance.adaptive,'Fireworks did not scale down');
    assert(scene.getConfig().quality===65&&doc.getElementById('performanceNote').textContent.includes('Performance protection'),'Quality/status missing');
    win.grandPlayerEffects.randomLayers(5);assert(scene.backgrounds.filter(layer=>!layer.removed).length<=2,'Layer cap bypassed by Random + Morph');
    const heat=doc.getElementById('heat');heat.value='insane';heat.dispatchEvent(new win.Event('change'));assert(scene.backgrounds.filter(layer=>!layer.removed).length<=2,'Preset bypassed the cap');
    const preset=doc.getElementById('showPreset');preset.value='crazy';preset.dispatchEvent(new win.Event('change'));assert(show.options.show.maxParticles<=3000,'Fireworks preset bypassed the cap');
    win.testFrameSampler.reset();for(let time=0;time<=21000;time+=50)win.testFrameSampler.frame(time);
    assert(show.options.show.maxParticles<=1500&&scene.getConfig().quality===50,'Continued low FPS did not reduce further');
    doc.getElementById('retryQuality').click();assert(show.options.show.maxParticles===Infinity&&scene.getConfig().quality===100,'Retry did not restore quality');
    win.grandPlayerEffects.randomLayers(3);assert(scene.backgrounds.filter(layer=>!layer.removed).length===3,'Retry did not restore available layers');
  });
  await check('Grand Finale has finite budgets, cannot invoke World Ender, and prevents repeated clicks',()=>{
    const finale=doc.getElementById('grandFinale'),native=show.launchFinale.bind(show);let calls=0,options;
    show.launchFinale=value=>{calls++;options=value;return show};
    finale.click();finale.click();
    assert(calls===1&&options.forceSuper===true,'Finale repeated or can invoke World Ender');
    assert(show.options.show.maxParticles===8000&&show.options.show.maxRockets===14,'Finale is unlimited');
    show.launchFinale=native;
  });
  await check('Lyrics opens full song text; repairs are in a dialog with synchronized display controls',()=>{
    doc.querySelector('[aria-controls="lyricsPanel"]').click();
    const text=doc.getElementById('lyricText');
    assert(text.value.includes('Encyclopedias')&&text.value.includes('James')&&text.value.split('\n').length>15,'Lyrics tab does not show the full song');
    assert(!doc.getElementById('lyrics').contains(doc.getElementById('repairGap')),'Repair controls clutter the lyrics tab');
    assert(doc.getElementById('generateLyrics').hidden,'Generation offered despite existing lyrics');
    doc.getElementById('configureLyrics').click();const dialog=doc.getElementById('lyricSettings');assert(dialog.open,'Lyric configuration did not open');
    const select=doc.getElementById('placementSettings');select.value='tab';select.dispatchEvent(new win.Event('change'));
    assert(doc.getElementById('placement').value==='tab','Settings display selection did not sync');
    dialog.close();const placement=doc.getElementById('placement');placement.value='bar';placement.dispatchEvent(new win.Event('change'));
    assert(select.value==='bar','Main display selection did not sync');
    const tracks=win.eval('tracks'),file=new win.File(['test'],'no-lyrics.wav',{type:'audio/wav'});
    tracks.select({file,saved:{file,lyrics:'',key:'test-no-lyrics'}});tracks.ready(file);
    assert(text.value===''&&!doc.getElementById('generateLyrics').hidden,'Missing lyrics do not offer generation');
    // Disabled state mirrors the existing transcription control on the next microtask.
  });
  await check('Gaps clear completed lyrics, never reveal the next line early, and standard lyrics work with fireworks off',()=>{
    const tracks=win.eval('tracks'),file=new win.File(['test'],'gap.wav',{type:'audio/wav'}),media=win.grandPlayer.audio;
    tracks.select({file,saved:{file,lyrics:'[00:01.00]<00:01.00>First <00:02.00>line<00:03.00>\n[00:08.00]<00:08.00>Next <00:09.00>line<00:10.00>',key:'test-gap'}});tracks.ready(file);
    const heat=doc.getElementById('heat');heat.value='mild';heat.dispatchEvent(new win.Event('change'));
    const preset=doc.getElementById('showPreset');preset.value='off';preset.dispatchEvent(new win.Event('change'));key('f');
    media.currentTime=2;tracks.sync();assert(!doc.getElementById('showLine').hidden&&doc.getElementById('showLine').textContent.includes('First'),'Standard lyrics missing with fireworks off');
    media.currentTime=4;tracks.sync();assert(doc.getElementById('lyricBar').textContent===''&&doc.getElementById('showLine').textContent==='','Completed or future lyric leaked into the gap');
    media.currentTime=7.9;tracks.sync();assert(!doc.getElementById('showLine').textContent.includes('Next'),'Next line appeared early');
    media.currentTime=8;tracks.sync();assert(doc.getElementById('showLine').textContent.includes('Next'),'Next line did not appear at its cue');
    key('Escape');
  });
  await check('Only All displays opens linked windows; receiver renders without audio and stop closes owned windows',async()=>{
    const preset=doc.getElementById('showPreset');preset.value='lyrics';preset.dispatchEvent(new win.Event('change'));
    const heat=doc.getElementById('heat');heat.value='mild';heat.dispatchEvent(new win.Event('change'));
    const tracks=win.eval('tracks'),file=new win.File(['test'],'linked.wav',{type:'audio/wav'});
    tracks.select({file,saved:{file,lyrics:'[00:00.00]<00:00.00>Linked <00:05.00>display <00:10.00>words',key:'test-linked'}});tracks.ready(file);
    win.grandPlayer.audio.currentTime=6;tracks.sync();
    doc.getElementById('chooseDisplay').click();await until(()=>doc.getElementById('displayPicker').open,'all display choice');
    assert(win.testDisplayWindows.length===0,'Merely opening the picker created windows');
    [...doc.querySelectorAll('#displayChoices button')].find(button=>button.textContent.startsWith('All displays')).click();
    assert(win.testDisplayWindows.length===2,'All displays did not open one window per screen');
    assert(win.testDisplayWindows[1].features.includes('left=1920'),'Wrong second display placement');
    const receiver=document.createElement('iframe');receiver.title='Linked receiver under test';receiver.style.cssText='width:700px;height:500px';receiver.src=win.testDisplayWindows[0].url;document.body.append(receiver);receiver.scrollIntoView();
    try{
      await until(()=>receiver.contentDocument?.querySelector('#displayLine .current')?.textContent.includes('Linked'),'linked lyric state');
      const display=receiver.contentDocument;
      assert(!display.querySelector('audio,video'),'Receiver contains another audio player');
      await until(()=>display.querySelector('#displaySky iframe')?.contentDocument?.querySelector('canvas')&&display.querySelector('#displaySparks canvas'),'linked engines');
      assert(display.querySelector('#displayStatus').textContent.includes('Linked to the player'),'Receiver not connected');
      receiver.contentWindow.document.body.dispatchEvent(new receiver.contentWindow.KeyboardEvent('keydown',{key:'v',bubbles:true,cancelable:true}));
      await until(()=>doc.getElementById('effectsToggle').getAttribute('aria-pressed')==='false','linked keyboard control');
      doc.getElementById('stopDisplays').click();assert(win.testDisplayWindows.every(view=>view.closed),'Owned display windows remained open');
      assert(doc.getElementById('stopDisplays').hidden,'Stop display control remained active');
    }finally{receiver.remove();}
  });
  win.grandPlayerEffects.off();
  if(savedPlacement===null)localStorage.removeItem('grand-player-lyric-placement');else localStorage.setItem('grand-player-lyric-placement',savedPlacement);
  if(savedResolution===null)localStorage.removeItem('grand-player-background-resolution');else localStorage.setItem('grand-player-background-resolution',savedResolution);
  document.querySelector('#status').textContent=`${passed} passed; ${failed} failed`;
})().catch(error=>{document.querySelector('#status').textContent='ERROR: '+error.message});
