// Optional demo adapters. The reusable player has no dependency on either engine.
const PLAYER_BACKGROUND_LOOKS={
  waves:{name:'Waves',effect:'liquid-silk',palette:'ocean',speed:20,scale:32,density:55,distortion:28,brightness:55},
  nebula:{name:'Nebula',effect:'ink-drop',palette:'custom',colors:['#00ffa3','#00c2ff','#7a5cff'],speed:12,scale:62,density:64,distortion:68,brightness:63},
  bokeh:{name:'Bokeh Glow',effect:'fireflies',palette:'ember',speed:12,scale:80,density:38,distortion:12,brightness:72},
  neon:{name:'Neon Particles',effect:'embers-rising',palette:'custom',colors:['#ff00e5','#00fff0','#faff00'],speed:32,scale:38,density:72,distortion:30,brightness:75}
};
function lyricFireworkLayout(message,width,height,lineY=.72) {
  const padding=Math.min(height*.15,Math.max(24,Math.min(96,height*.1)));
  const requested=lineY<.5?.28:.72;
  const available=Math.max(1,Math.min(requested*height-padding,(1-requested)*height-padding));
  let fontSize=Math.round(Math.max(20,Math.min(72,width*.045,height*.065)));
  let lineLength,lines,reach;
  do {
    lineLength=Math.max(12,Math.min(46,Math.floor(width*.78/(fontSize*.65))));
    lines=1;let length=0;
    for(const word of String(message).trim().split(/\s+/)) {
      if(length&&length+1+word.length>lineLength){lines++;length=word.length}
      else length+=(length?1:0)+word.length;
    }
    reach=fontSize*(1.18*(lines-1)+1.45-1.18*lines/2)+14;
    if(reach<=available||fontSize<=8)break;
    fontSize--;
  } while(fontSize>0);
  const inset=Math.min(.5,(padding+reach)/Math.max(1,height));
  return {fontSize,maxCharactersPerLine:lineLength,lineHeight:1.18,maxWidth:.78,
    verticalPosition:Math.max(inset,Math.min(1-inset,requested))};
}

const LYRIC_FIREWORK_PALETTES=[
  ['#7cecff','#3ba6ff'],['#ff9bdc','#d653ff'],['#8dffd0','#30cba0'],
  ['#c8afff','#8765ff'],['#ffe18a','#ff9955'],['#a3ccff','#5d8eff']
];
function lyricFireworkPalette(previous,random=Math.random) {
  const count=LYRIC_FIREWORK_PALETTES.length;
  const index=previous<0?Math.floor(random()*count):(previous+1+Math.floor(random()*(count-1)))%count;
  return {index,colors:LYRIC_FIREWORK_PALETTES[index].slice()};
}

// Sample visible animation time, with a warm-up and two sustained slow windows.
function visualFrameSampler(onSample,{warmup=8000,windowMs=6000}={}) {
  let previous=null,readyAt=null,elapsed=0,frames=0,slowWindows=0,longStalls=0;
  function reset(){previous=readyAt=null;elapsed=frames=slowWindows=longStalls=0;}
  function frame(now,active=true,hidden=false){
    if(!active||hidden){reset();return;}
    if(previous===null){previous=now;readyAt=now+warmup;return;}
    const delta=now-previous;previous=now;
    if(delta<=0){reset();return;}
    if(delta>1500){
      const consecutive=longStalls+1;reset();longStalls=consecutive;previous=now;readyAt=now+warmup;
      // A single suspended frame is ignored; repeated multi-second frames are
      // severe overload and must not evade the guard by continually resetting it.
      if(longStalls>=3){longStalls=0;onSample({fps:1000/delta,slow:true});}
      return;
    }
    longStalls=0;
    if(now<readyAt)return;
    elapsed+=delta;frames++;
    if(elapsed<windowMs)return;
    const fps=frames*1000/elapsed;
    slowWindows=fps<28?slowWindows+1:0;
    elapsed=frames=0;
    onSample({fps,slow:slowWindows>=2});
  }
  return {frame,reset};
}

function emitLyricFirework(show,element,{host,colors,holdDuration=2400,lane="72%",qualityLevel=0}) {
    if(!show||!element||document.hidden||host.hidden)return;
    const rect=element.getBoundingClientRect(),stageRect=host.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    if(Math.abs(show.width-stageRect.width)>1||Math.abs(show.height-stageRect.height)>1)show._resize();
    // The pinned engine's normal text planner/emitter, placed immediately rather
    // than queued behind a text rocket. Its own text particles hold and dissolve.
    const style=getComputedStyle(element),zoom=show.zoom||1;
    const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const cfg={...show.options.textFirework,enabled:true,exclusive:false,renderMode:reduced?'crisp':'hybrid',
      fontFamily:style.fontFamily,fontWeight:Number(style.fontWeight)||650,fontSize:parseFloat(style.fontSize)/zoom,
      textAlign:'center',lineHeight:1.15,tilt:0,maxWidth:Math.min(1,rect.width/Math.max(1,stageRect.width)),
      horizontalPosition:.5,verticalPosition:.5,colors,revealDuration:0,
      holdDuration,
      dissolveDuration:reduced?150:1600,fallDuration:reduced?0:2400,particleSpacing:qualityLevel?5:3,shimmer:!reduced&&!qualityLevel};
    cfg.lyricLane=lane;
    const plans=show._textPlans([element.textContent.trim()],cfg);
    show._activateManual('manual');
    for(const plan of plans){
      const x=rect.left-stageRect.left+rect.width/2,y=rect.top-stageRect.top+rect.height/2;
      const dx=x-plan.x,dy=y-plan.y;
      for(const point of plan.points){point.x+=dx;point.y+=dy}
      plan.x=x;plan.y=y;plan.pivotX+=dx;plan.pivotY+=dy;plan.burstX=x;plan.burstY=y;
      const before=show.particles.length;
      show._explode({type:'text',textPlan:plan,cfg,colors,silent:true,x:x/zoom,y:y/zoom,z:0,dof:1,apparentScale:1,styleScale:1},show.effectTime);
      for(let i=before;i<show.particles.length;i++)show.particles[i].lyricLane=cfg.lyricLane;
    }
  }

function setupVisuals(player, tracks) {
  const heat = byId('heat');
  const storage=window.grandPlayerPreferences||localStorage;
  const bursts = byId('bursts');
  const bands = ['bass', 'mid', 'treble'].map(byId);
  let scene, show, unsubscribe,backgroundSurface;
  const maximumQuality={performance:{preset:'ultra',adaptive:false,fps:60,dprCap:2,particleScale:1.2,secondary:2},show:{maxParticles:Infinity,maxRockets:Infinity},sound:{enabled:false}};
  let qualityLevel=0,performanceFrame=0,performanceSampler,lastFps;
  const layerLimit=()=>qualityLevel?2:5;
  const qualitySettings=()=>qualityLevel?{
    performance:{preset:qualityLevel===1?'medium':'low',adaptive:true,fps:60,dprCap:qualityLevel===1?1.25:1,particleScale:qualityLevel===1?.72:.5,secondary:qualityLevel===1?.45:.2},
    show:{maxParticles:qualityLevel===1?3000:1500,maxRockets:qualityLevel===1?6:4},sound:{enabled:false}
  }:maximumQuality;
  const sky = byId('sky');
  const sparks = byId('sparks');
  const renderResolution=byId('backgroundResolution');
  try{const saved=storage.getItem('grand-player-background-resolution');if(renderResolution&&[...renderResolution.options].some(option=>option.value===saved))renderResolution.value=saved;}catch{}
  function renderQuality(){return backgroundSurface?.set(renderResolution?.value||'auto',qualityLevel)??(qualityLevel===1?65:qualityLevel>=2?50:100);}
  function renderInfo(){const output=byId('renderResolutionInfo');if(output)output.textContent=scene&&!sky.hidden?scene.canvas.width+' × '+scene.canvas.height+' rendered pixels · screen aspect ratio preserved':'Choose a size for the background. Lyrics and controls keep their normal resolution.';}
  if(renderResolution)renderResolution.onchange=()=>{
    try{storage.setItem('grand-player-background-resolution',renderResolution.value);}catch{}
    milkdrop?.resize();scene?.set({quality:renderQuality()});scene?.resize();renderInfo();
  };
  function launchShell({x,y,...options}, duration=820) {
    const width=sparks.clientWidth;
    document.dispatchEvent(new CustomEvent('visualizationshell',{detail:{x:x/width,y:y/sparks.clientHeight,radius:options.radius/Math.min(width,sparks.clientHeight),options,duration}}));
    show.launchTo({
      ...options, x:width*.5+(x-width*.5)*.55, y:sparks.clientHeight,
      targetX:x, targetY:y, duration
    });
  }
  const preset = byId('showPreset');
  const fireStyle = byId('fireStyle');
  const shape = byId('shell');
  const captions = byId('captions');
  const radius = byId('radius');
  const cluster = byId('cluster');
  const gap = byId('wordGap');
  const preview = byId('preview');
  const full = byId('fullShow');
  const stage = byId('stage');
  const view = byId('effectsWindow');
  const note = byId('effectNote');
  const media = player.audio;
  const skyOptions = {
    cool:   { speed:12,response:[18,8,6],layers:[['galaxy'],['starfield','screen',72,10]] },
    mild:   { speed:16,response:[30,16,10],layers:[['aurora'],['fireflies','screen',76,15]] },
    medium: { speed:22,response:[44,26,18],layers:[['liquid-silk'],['starfield','screen',70,16]] },
    hot:    { speed:32,response:[66,38,24],layers:[['neon-city'],['magnetic-fields','add',76,24]] },
    insane: { speed:20,response:[38,22,14],layers:[['kaleidoscope'],['oil-slick','screen',78,22]] }
  };
  const randomPresetCounts={cool:2,mild:3,medium:4,hot:5,insane:1};
  const shows = {
    classy: { style: 'cinematic', type: 'mixed', interval: 'auto', text: 'both', gap: 16, description: 'Large mixed shells accelerate as the music builds.' },
    lyrics: { style: 'cinematic', type: 'mixed', interval: 'none', text: 'lyrics', gap: 'every', description: 'Timed firework words build the sentence, then dissolve into sparks. Pause and preview to try it.' },
    slow: { style: 'classic', type: 'weeping_willow', interval: 'timer', size: 210, amount: 1, text: 'off', gap: 24, description: 'A long willow every eight seconds.' },
    beat: { style: 'bold', type: 'diamond_ring', interval: 1, size: 170, amount: 1, text: 'lyrics', gap: 8, description: 'Rings on bass hits and lyric accents.' },
    show: { style: 'spectacle', type: 'mixed', interval: 2, size: 240, amount: 2, text: 'both', gap: 16, description: 'Paired shells with a title and lyric accents.' },
    insane: { style: 'cinematic', type: 'mixed', interval: 'barrage', size: 360, amount: 5, text: 'both', gap: 'every', description: 'Fireworks only · Grand Finale, continuous five-shell cinematic volleys, title and lyrics on every line.' },
    crazy: { style: 'mixed', type: 'mixed', interval: 1, size: 320, amount: 4, text: 'both', gap: 8, description: 'Four big bursts per hit and frequent words.' }
  };
  const visualizationLooks=['cool','mild','medium','hot','insane'];
  function randomPalette(){const pool=(GrandBackgrounds.palettes||['ocean','sunset','forest','candy','ember']).filter(name=>name!=='original');return pool[Math.floor(Math.random()*pool.length)];}
  function paletteSettings(value){return {palette:value==='random'?randomPalette():value,colorCycle:value==='random',vary:false};}
  const types = window.GrandFireworks?.TYPES || [];
  const humanize = key => key.replace(/([A-Z])/g,' $1').replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
  for (const key of [...Object.keys(window.GrandFireworks?.STYLES || {}),'mixed']) {
    fireStyle.add(new Option(humanize(key),key));
  }
  for (const key of types) shape.add(new Option(humanize(key),key));
  fireStyle.value = 'cinematic';
  heat.disabled = !window.GrandBackgrounds;
  heat.add(new Option('Random layered mix · Morph','random-duo'));
  let layeredCount=2,currentLayerCount=1,layeredMix=[],selectedLayer=0,layerSerial=0;
  const layerShader=byId('layerShader');
  const layerLooks=new WeakMap();
  const layerPickers=[...document.querySelectorAll('.layer-picker')];
  for(const picker of layerPickers)for(let index=0;index<5;index++){
    const button=document.createElement('button');button.type='button';button.textContent=index+1;
    button.dataset.layer=String(index);button.onclick=()=>selectLayer(index+1);picker.append(button);
  }
  const backgrounds = new Map();
  if (window.GrandBackgrounds?.effects?.length) {
    const group = document.createElement('optgroup');
    group.label = 'Individual backgrounds';
    for (const { slug, name, description } of GrandBackgrounds.effects) {
      const option = new Option(name, 'effect:' + slug);
      option.title = description;
      group.append(option);
      backgrounds.set(option.value, slug);
      layerShader?.add(new Option(name,slug));
    }
    heat.append(group);
  }
  if(layerShader){const group=document.createElement('optgroup');group.label='Looks from the context-menu example';for(const [id,look]of Object.entries(PLAYER_BACKGROUND_LOOKS))group.append(new Option(look.name,'look:'+id));layerShader.append(group);}
  preset.disabled = !window.GrandFireworks;
  // The renderer reads detailed meters directly from the player's existing audio graph.
  const audioEngine=byId('backgroundAudioEngine');
  const meterStatus=byId('audioEngineStatus');
  function sharedLevels(){
    return audioEngine?.value!=='player'&&milkdrop?.levels;
  }
  if(audioEngine)audioEngine.onchange=()=>{resetResponse();syncMeter();};
  let liveMeter = false;
  function syncMeter() {
    if(meterStatus){
      meterStatus.textContent=sharedLevels()?'Following MilkDrop bass, mids and treble.':
        audioEngine.value==='milkdrop'?'Using player audio until you select a MilkDrop mix.':'Using player audio.';
    }
    const needed = !!(scene && typeof analyser?.getByteFrequencyData==='function' && !sky.hidden && !previewTimer && !media.paused && !media.seeking
      && scene.needsDetailedAudio && !sharedLevels());
    if (needed === liveMeter) return;
    if (needed) scene.connectAudio(analyser);
    else scene.setAudio(response);
    liveMeter = needed;
  }
  let analyser, previewTimer, hits = 0, started = false;
  let lastCue = null,lastWordElement=null;
  let nextLineAtTop = true;
  let nextBurst = 8, nextLyric = 16, lastBurst = -Infinity;
  let song, plan = [], nextEvent = 0;
  const flight = .6;
  function prepareShow() {
    if (!song || !Number.isFinite(media.duration) || media.duration <= 0 || media.duration > 900) return;
    const pending = song;
    if (!pending.scan) {
      pending.scan = scanSong(pending.file).then(profile => {
        if (pending !== song || !profile) return;
        pending.profile = profile;
        prepareShow();
      });
    }
    plan = planShow(song.profile,media.duration);
    seekShow();
  }
  function seekShow() {
    nextEvent = plan.findIndex(event => event.time >= media.currentTime - .05);
    if (nextEvent < 0) nextEvent = plan.length;
  }
  function mix() {
    const values = {};
    for (const input of bands) {
      fill(input);
      input.previousElementSibling.value = input.value;
      input.disabled = heat.value === 'off';
      values['default' + input.id[0].toUpperCase() + input.id.slice(1)] = Number(input.value);
    }
    return values;
  }
  // Create each renderer only on demand, after its container has dimensions.
  function configureBackground(config,mixingMilk=false) {
    if(!mixingMilk)milkdrop?.stop();
    if(qualityLevel){
      let available=layerLimit();
      config={...config,quality:qualityLevel===1?65:50,groups:(config.groups||[]).map(group=>{
        const backgrounds=group.backgrounds.slice(0,available);available-=backgrounds.length;
        return {...group,backgrounds};
      }).filter(group=>group.backgrounds.length)};
    }
    sky.hidden = false;
    stage.hidden = view.hidden = false;
    backgroundSurface??=createBackgroundSurface(sky,quality=>{scene?.set({quality});scene?.resize();renderInfo();});
    config={...config,quality:renderQuality()};
    if (!scene) {
      scene = GrandBackgrounds.start({ ...config, target: backgroundSurface.target, onEffectChange:()=>syncLayerControls() });
      if (analyser) scene.setAudio(response);
    } else {
      scene.set(config);
      scene.resume();
    }
    syncMeter();
    syncLayerControls();
    renderInfo();
  }
  function activeLayers(){return heat.value==='off'?[]:(scene?.backgrounds||[]).filter(layer=>!layer.removed);}
  function layerMessage(message){const output=byId('layerFeedback');if(output)output.textContent=message;}
  function syncLayerControls(){
    const layers=activeLayers(),count=layers.length;
    currentLayerCount=count||currentLayerCount;selectedLayer=Math.max(0,Math.min(selectedLayer,count-1));
    for(const picker of layerPickers)for(const button of picker.children){
      const index=Number(button.dataset.layer);button.disabled=index>=count;
      button.setAttribute('aria-pressed',String(index<count&&index===selectedLayer));
      button.setAttribute('aria-label','Layer '+(index+1)+(index<count?' · '+layers[index].effect:' · inactive'));
      button.title=index<count?'Select layer '+(index+1):'Enable this layer via Random + Morph';
    }
    const layer=layers[selectedLayer];
    if(layerShader){layerShader.disabled=!layer;layerShader.value=layer?.effect||'';}
    const settings=layer?.get();
    const lookId=layer&&layerLooks.get(layer),look=PLAYER_BACKGROUND_LOOKS[lookId];
    if(look&&layer.effect===look.effect&&layerShader)layerShader.value='look:'+lookId;
    for(const [id,key]of Object.entries({layerPalette:'palette',layerBlend:'blend',layerTransparency:'transparency',layerMorph:'morph',layerSpeed:'speed',layerDensity:'density'})){
      const input=byId(id);if(!input)continue;input.disabled=!layer;
      if(settings){input.value=key==='palette'&&settings.colorCycle?'random':settings[key];if(input.type==='range'){input.previousElementSibling.value=input.value;fill(input);}}
    }
    const label=layerShader?.selectedOptions[0]?.textContent||layer?.effect;
    const group=scene?.groups.find(group=>group.group===layer?.group);
    const timed=!!group?.every,beaten=!!group?.beats;
    const switching=byId('layerSwitch'),every=byId('layerEvery'),beats=byId('layerBeats');
    const middle=value=>Array.isArray(value)?Math.round((value[0]+value[1])/2):value;
    if(switching){
      switching.disabled=!layer;switching.value=group?.moments?'moments':timed&&beaten?'both':timed?'timer':beaten?'beats':'hold';
      every.disabled=!layer||!timed;beats.disabled=!layer||!beaten;
      every.value=middle(group?.every)||14;beats.value=middle(group?.beats)||8;
      byId('layerEveryLabel').hidden=!timed;byId('layerBeatsLabel').hidden=!beaten;
      const range=value=>Array.isArray(value)?value.join('–'):value;
      byId('layerSchedule').textContent=layer?[timed&&'Every '+range(group.every)+' seconds',beaten&&'every '+range(group.beats)+' beats',group.moments&&'big musical moments'].filter(Boolean).join(' · ')||'No automatic effect changes.':'';
    }
    if(byId('layerStatus'))byId('layerStatus').textContent=layer?'Layer '+(selectedLayer+1)+' of '+count+' · '+label:'Backgrounds off';
    const button=byId('cycleLayers');if(button)button.textContent=count+' '+(count===1?'layer':'layers')+' · }';
    if(byId('visualizationHud'))byId('visualizationHud').hidden=heat.value==='off'&&preset.value==='off';
  }
  function selectLayer(number){
    const layers=activeLayers();
    if(number>layers.length){layerMessage('Layer '+number+' is inactive. Use Random + Morph to enable more layers'+(number>layerLimit()?' (currently capped at 2 for performance).':'.'));return;}
    selectedLayer=number-1;layerMessage('');syncLayerControls();
  }
  function setLayerShader(effect){
    if(effect?.startsWith('look:')){
      const id=effect.slice(5),look=PLAYER_BACKGROUND_LOOKS[id];if(!look)return;
      setLayerShader(look.effect);const layer=activeLayers()[selectedLayer];if(!layer)return;
      const {name,...settings}=look;layer.set({...settings,effects:[look.effect],vary:false,colorCycle:false,transition:'morph'});layerLooks.set(layer,id);syncLayerControls();controls();return;
    }
    if(heat.disabled||![...backgrounds.values()].includes(effect))return;
    if(!activeLayers().length)setLayerCount(1);
    const layer=activeLayers()[selectedLayer];if(!layer)return;
    layerLooks.delete(layer);
    if(scene.groups.find(group=>group.group===layer.group).backgrounds.length>1)layer.move(0,{group:null});
    stopPreview();layer.set({effect,effects:[effect],vary:false});
    scene.change(layer.group,{every:0,beats:0,moments:false});
    heat.value='custom';layerMessage('');syncLayerControls();controls();
  }
  if(layerShader)layerShader.onchange=()=>setLayerShader(layerShader.value);
  for(const [id,key]of Object.entries({layerPalette:'palette',layerBlend:'blend',layerTransparency:'transparency',layerMorph:'morph',layerSpeed:'speed',layerDensity:'density'})){
    const input=byId(id);if(!input)continue;
    const apply=()=>{const layer=activeLayers()[selectedLayer];if(!layer)return;layer.set(key==='palette'?paletteSettings(input.value):{[key]:input.type==='range'?Number(input.value):input.value});heat.value='custom';syncLayerControls();controls();};
    if(input.type==='range')input.oninput=apply;else input.onchange=apply;
  }
  function setLayerSwitching(){
    const layer=activeLayers()[selectedLayer];if(!layer)return;
    if(scene.groups.find(group=>group.group===layer.group).backgrounds.length>1)layer.move(0,{group:null});
    const mode=byId('layerSwitch').value;
    const every=['timer','both','moments'].includes(mode)?Math.max(3,Math.min(120,Number(byId('layerEvery').value)||14)):0;
    const beats=['beats','both'].includes(mode)?Math.max(1,Math.min(64,Number(byId('layerBeats').value)||8)):0;
    layer.set({effects:[...backgrounds.values()],order:'shuffle',vary:mode!=='hold',colorCycle:mode!=='hold',transition:'morph'});
    scene.change(layer.group,{every,beats,moments:mode==='moments'});
    heat.value='custom';syncLayerControls();controls();
  }
  for(const id of ['layerSwitch','layerEvery','layerBeats'])if(byId(id))byId(id).onchange=setLayerSwitching;
  function updatePerformanceStatus(){
    const message=qualityLevel?'Performance protection: at most 2 backgrounds, '+(qualityLevel===1?'reduced':'low')+' fireworks and render resolution.':'';
    if(byId('performanceNote'))byId('performanceNote').textContent=message;
    if(byId('retryQuality'))byId('retryQuality').hidden=!qualityLevel;
    if(byId('fpsStatus'))byId('fpsStatus').textContent=(lastFps===undefined?'Checking performance…':Math.round(lastFps)+' FPS')+(qualityLevel?' · performance protection on':'');
  }
  function reduceQuality(){
    if(qualityLevel>=2)return;
    qualityLevel++;
    // Clear any existing expensive finale before applying the new budgets.
    show?.clear();lastWordElement=null;show?.setOptions(qualitySettings());
    if(activeLayers().length)setLayerCount(Math.min(2,activeLayers().length));
    scene?.set({quality:renderQuality()});renderInfo();
    updatePerformanceStatus();controls();performanceSampler?.reset();
  }
  function performanceTick(now){
    performanceFrame=0;
    performanceSampler.frame(now,!view.hidden,document.hidden);
    refreshPerformance();
  }
  function refreshPerformance(){
    if(!performanceSampler)return;
    if(view.hidden||document.hidden||(heat.value==='off'&&preset.value==='off')){
      if(performanceFrame)cancelAnimationFrame(performanceFrame);
      performanceFrame=0;performanceSampler.reset();return;
    }
    if(!performanceFrame)performanceFrame=requestAnimationFrame(performanceTick);
  }
  function performanceVisibility(){performanceSampler.reset();refreshPerformance();}
  function changeHeat(mixingMilk=false) {
    if(!mixingMilk)milkdrop?.stop();
    if(Object.hasOwn(randomPresetCounts,heat.value)){const selected=heat.value;randomLayers(randomPresetCounts[selected]);heat.value=selected;controls();return;}
    stopPreview();
    if(heat.value==='custom'&&scene){sky.hidden=false;scene.resume();mix();controls();return;}
    const effect = backgrounds.get(heat.value);
    const duo = heat.value === 'random-duo';
    const pool = [...backgrounds.values()];
    const pick = () => pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    if(duo)while(layeredMix.length<layeredCount){
      const used=new Set(layeredMix.map(layer=>layer[0]));
      const available=[...backgrounds.values()].filter(effect=>!used.has(effect));
      const effect=available[Math.floor(Math.random()*available.length)];
      layeredMix.push([effect,layeredMix.length?['overlay','screen','add'][Math.floor(Math.random()*3)]:'normal',layeredMix.length?35+Math.round(Math.random()*30):0,25+Math.round(Math.random()*40)]);
    }
    const config = duo ? {
      speed: 28, response: [48,32,20],
      layers: layeredMix.slice(0,layeredCount)
    } : effect
      ? { speed: 41, response: bands.map(input => Number(input.value)), layers: [[effect]] }
      : skyOptions[heat.value];
    sky.hidden = !config;
    if (!config) {
      scene?.pause();
      syncMeter();
      mix();
    } else {
      currentLayerCount=config.layers.length;
      bands.forEach((input,index) => { input.value = config.response[index]; });
      const groups = config.layers.map(([effect,blend = 'normal',transparency = 0,morph = 0,next], index) => {
        const layer = { effect, blend, transparency, morph, speed: config.speed, palette:randomPalette(),colorCycle:true,transition: 'morph', transitionDuration: 1500 };
        if (duo) {
          const palettes=(GrandBackgrounds.palettes||['sunset','ocean','forest','candy','ember']).filter(name=>name!=='original');
          layer.palette=palettes[Math.floor(Math.random()*palettes.length)];
          layer.effects = [...backgrounds.values()];
          layer.order = 'shuffle';
          layer.vary = true;
          layer.colorCycle = true;
          layer.speed=18+Math.round(Math.random()*35);
          layer.scale=30+Math.round(Math.random()*40);
          layer.density=25+Math.round(Math.random()*45);
          layer.distortion=20+Math.round(Math.random()*45);
          layer.transitionDuration=2200;
        }
        if (next) layer.effects = [effect,next];
        const group = { group: 'layer' + index, backgrounds: [layer] };
        if (duo){
          const seconds=7+Math.floor(Math.random()*8);group.every=[seconds,seconds+5+Math.floor(Math.random()*8)];
          if(Math.random()<.5){const beats=3+Math.floor(Math.random()*6);group.beats=[beats,beats+4];}
        }
        if (next) { group.every = 9 + index * 2; group.beats = 8 + index * 4; }
        return group;
      });
      try {
        configureBackground({ ...mix(), groups },mixingMilk);
      } catch (error) {
        console.warn('Background unavailable', error);
        heat.value = 'off';
        sky.hidden = heat.disabled = true;
        mix();
      }
    }
    controls();
  }
  for (const input of bands) input.oninput = () => scene?.set(mix());
  function controls() {
    const active = preset.value !== 'off';
    document.body.classList.toggle('word-fireworks',active&&['both','lyrics'].includes(captions.value));
    if(byId('lyricRendering'))byId('lyricRendering').value=byId('placement')?.value==='off'?'off':active&&['both','lyrics'].includes(captions.value)?'dissolve':'standard';
    const lyricsOnly = preset.value === 'lyrics';
    const onBeats = active && Number(bursts.value) > 0;
    if (onBeats && !unsubscribe) unsubscribe = player.onBeat(onBeat);
    if (!onBeats && unsubscribe) { unsubscribe(); unsubscribe = null; }
    for (const field of [fireStyle,shape,bursts,cluster,radius,captions,gap]) field.disabled = !active;
    for (const field of [shape,bursts,captions]) {
      field.closest('label').hidden = lyricsOnly;
      field.disabled = !active || lyricsOnly;
    }
    for (const input of [radius,cluster]) {
      input.closest('label').hidden = lyricsOnly || bursts.value === 'auto';
      fill(input);
      input.previousElementSibling.value = input.value + (input === radius ? ' px' : '');
    }
    gap.disabled = !active || !['both','lyrics'].includes(captions.value);
    gap.closest('label').hidden=active&&['both','lyrics'].includes(captions.value);
    const off = !active && heat.value === 'off' && !milkdrop?.active;
    const toggle=byId('effectsToggle');
    if(toggle){toggle.setAttribute('aria-pressed',String(!off));toggle.title=!off?'Turn visualizations off':'Turn visualizations on';}
    const finale=byId('grandFinale');
    if(finale)finale.disabled=!active||typeof show?.launchFinale!=='function'||performance.now()<finaleReadyAt;
    syncLayerControls();
    preview.disabled = milkdrop?.active || off || (lyricsOnly && !media.paused);
    full.disabled = false;
    stage.hidden = off;
    view.hidden = off;
    byId('largeSpectrum').hidden = true;
    note.textContent = [
      milkdrop?.active && 'MilkDrop',
      heat.disabled ? 'Backgrounds unavailable.' : heat.value !== 'off' && heat.selectedOptions[0].text,
      preset.disabled ? 'Fireworks unavailable.' : active && (lyricsOnly && gap.value !== 'every' ? 'Lyrics only · ' + gap.selectedOptions[0].text : shows[preset.value].description),
      off && 'Choose a background or fireworks show to open the effects window.'
    ].filter(Boolean).join(' · ');
    scope();
    refreshPerformance();
    document.dispatchEvent(new Event('effectschange'));
  }
  function scope() {
    const on = full.checked && !full.disabled || document.body.classList.contains('visualizations-on');
    if (stage.classList.contains('takeover') === on) return;
    stage.classList.toggle('takeover', on);
    const placement = byId('placement');
    if (on && placement.value === 'bar') placement.value = 'stage';
    placement.dispatchEvent(new Event('change'));
  }
  byId('closeEffects').onclick = () => { off(); byId('heat').focus(); };

  function resetClock() {
    lastWordElement=null;
    hits = 0;
    seekShow();
    lastBurst = -Infinity;
    nextBurst = media.currentTime + (bursts.value === 'barrage' ? 0 : bursts.value === 'auto' ? .25 : 8);
    lastCue = null;
    nextLineAtTop = true;
    nextLyric = player.audio.currentTime + Number(gap.value);
  }
  function changeShow() {
    stopPreview();
    const settings = shows[preset.value];
    const insane=preset.value==='insane';
    if(insane){
      heat.value='off';
      changeHeat();
    }
    show?.clear();
    sparks.hidden = !settings;
    if (settings) {
      fireStyle.value = settings.style;
      shape.value = settings.type;
      bursts.value = String(settings.interval);
      radius.value = settings.size ?? 320;
      cluster.value = settings.amount ?? 2;
      captions.value = settings.text;
      gap.value = settings.gap;
      try {
        view.hidden = stage.hidden = false;
        if (show) show.setOptions({ ...qualitySettings(),baseStyle: settings.style,visuals:{explosionFlashes:preset.value!=='lyrics'} });
        else show = new GrandFireworks({
          mode: 'contained', container: sparks, autoStart: false, zIndex: 1,
          ...qualitySettings(),renderer: { preferred: 'webgl2' }, baseStyle: settings.style,
          visuals:{explosionFlashes:preset.value!=='lyrics'}
        });
      } catch (error) {
        console.warn('Fireworks unavailable', error);
        sparks.hidden = preset.disabled = true;
        preset.value = 'off';
      }
    }
    if (bursts.value === 'auto' && preset.value !== 'off') prepareShow();
    resetClock();
    controls();
    if(insane&&!sparks.hidden){
      if(grandFinale&&!grandFinale.disabled)grandFinale.click();
      else burst(1);
    }
  }
  heat.onchange = ()=>backgrounds.has(heat.value)?setLayerShader(backgrounds.get(heat.value)):changeHeat();
  preset.onchange = changeShow;
  fireStyle.onchange = () => show?.setOptions({ baseStyle: fireStyle.value });
  for (const item of [cluster,radius,captions,gap,bursts,shape]) item.oninput = () => {
    if (item === captions && captions.value === 'lyrics') gap.value = 'every';
    if (item === bursts && bursts.value === 'auto') prepareShow();
    resetClock();
    controls();
    if (preset.value === 'lyrics') return;
    note.textContent = 'Custom settings · ' + (bursts.value === 'timer' ? 'Every 8 seconds' : bursts.selectedOptions[0].text);
  };
  byId('customize').onclick = event => {
    const tweaks = byId('tweaks');
    tweaks.hidden = !tweaks.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!tweaks.hidden));
    event.currentTarget.textContent = tweaks.hidden ? 'Customize' : 'Less';
  };
  function off() {
    heat.value = preset.value = 'off';
    changeHeat();
    changeShow();
  }
  byId('reset').onclick = off;
  const effectsToggle=byId('effectsToggle');
  let rememberedEffects={background:'cool',fireworks:'lyrics'};
  if(effectsToggle)effectsToggle.onclick=()=>{
    if(milkdrop?.active||heat.value!=='off'||preset.value!=='off'){
      rememberedEffects={background:heat.value,fireworks:preset.value,milk:milkdrop?.active};off();
    }else{
      heat.value=rememberedEffects.background;preset.value=rememberedEffects.fireworks;
      if(rememberedEffects.milk)milkdrop.start();else changeHeat();changeShow();
    }
  };
  let finaleReadyAt=0,finaleTimer;
  const grandFinale=byId('grandFinale');
  if(grandFinale)grandFinale.onclick=()=>{
    if(!show||performance.now()<finaleReadyAt)return;
    const intense=preset.value==='insane'&&qualityLevel===0;
    const budget=qualityLevel||intense?qualitySettings().show:{maxParticles:8000,maxRockets:14};
    // Grand Fireworks 1.11.1 caps trails at 20 and both finale multipliers at 2.
    const finale={
      type:'super-grand-finale',
      trails:intense?20:qualityLevel===2?3:qualityLevel?5:8,
      burstScale:intense?2:1,
      particleScale:intense?2:qualityLevel?.65:.9
    };
    show.setOptions({show:budget,finale});
    show.launchFinale({stopAfter:false,forceSuper:true});
    document.dispatchEvent(new CustomEvent('visualizationfinale',{detail:{show:budget,finale}}));
    finaleReadyAt=performance.now()+10000;grandFinale.disabled=true;
    clearTimeout(finaleTimer);finaleTimer=setTimeout(()=>{show?.setOptions(qualitySettings());controls();},10000);
  };
  function cycleBackground(direction=1){
    if(heat.disabled)return;
    const pool=[...backgrounds.values()];if(!pool.length)return;
    const current=activeLayers()[selectedLayer]?.effect;
    const found=pool.indexOf(current),index=found<0&&direction<0?0:found,next=(index+(direction<0?-1:1)+pool.length)%pool.length;
    setLayerShader(pool[next]);
  }
  function cycleLook(){
    if(heat.disabled)return;const current=visualizationLooks.indexOf(heat.value);
    heat.value=visualizationLooks[(current+1)%visualizationLooks.length];changeHeat();
  }
  function randomize(){
    randomLayers();
  }
  function randomLayers(requested,withMilk=false){
    if(heat.disabled)return;
    layeredCount=Math.min(layerLimit(),Number.isFinite(requested)?requested:activeLayers().length||2);layeredMix=[];heat.value='random-duo';changeHeat(withMilk);layerMessage('');
  }
  function setLayerCount(requested){
    if(heat.disabled)return;
    const count=Math.max(1,Math.min(layerLimit(),requested));
    if(!activeLayers().length){heat.value='mild';changeHeat();}
    const layers=activeLayers();
    for(const layer of layers.slice(count))layer.remove({duration:0});
    const used=new Set(activeLayers().map(layer=>layer.effect));
    while(activeLayers().length<count){
      const pool=[...backgrounds.values()].filter(effect=>!used.has(effect));
      const effect=pool[Math.floor(Math.random()*pool.length)];used.add(effect);
      let name;do{name='player-layer-'+layerSerial++;}while(scene.groups.some(group=>group.group===name));
      scene.add({group:name,every:[12,22],backgrounds:[{effect,palette:randomPalette(),effects:[...backgrounds.values()],order:'shuffle',vary:true,colorCycle:true,blend:'screen',transparency:55,morph:40,speed:28,transition:'morph',transitionDuration:2200}]});
    }
    heat.value='custom';layeredCount=count;currentLayerCount=count;
    if(qualityLevel)scene.set({quality:renderQuality()});
    layerMessage(requested>count?'Performance protection limits backgrounds to '+count+' layers.':'');
    syncLayerControls();controls();
  }
  function cycleLayers(){
    if(heat.disabled)return;
    setLayerCount(activeLayers().length%layerLimit()+1);
  }
  if(byId('previousBackground'))byId('previousBackground').onclick=()=>cycleBackground(-1);
  if(byId('nextBackground'))byId('nextBackground').onclick=()=>cycleBackground(1);
  if(byId('nextVisualization'))byId('nextVisualization').onclick=cycleLook;
  if(byId('randomVisualization'))byId('randomVisualization').onclick=randomize;
  if(byId('randomLayers'))byId('randomLayers').onclick=randomLayers;
  if(byId('cycleLayers'))byId('cycleLayers').onclick=cycleLayers;
  function shortcutLook(key){
    if(key===6){
      if(preset.disabled)return;
      preset.value='insane';
      changeShow();
      return;
    }
    if(key>=4)randomLayers(key===4?2:4);
    else milkdrop?.start(['solo','blend','cycle'][key-1]);
  }
  const milkdrop=byId('milkdropTab')?setupMilkDrop(player,sky,(mode,background)=>{
    stopPreview();
    if(mode!=='solo'&&!heat.disabled){
      if(background){
        configureBackground(background,true);
        heat.value='custom';
        controls();
      }else randomLayers(mode==='cycle'?2:1,true);
      if(!sky.hidden){syncMeter();return true;}
    }
    heat.value='off';
    sky.hidden=true;
    scene?.pause();
    syncMeter();
    controls();
  },()=>{syncMeter();controls();},shareMilkAudio):null;
  heat.value = preset.value = 'off';
  full.checked = false;
  changeShow();
  changeHeat();
  performanceSampler=visualFrameSampler(({fps,slow})=>{lastFps=fps;if(slow)reduceQuality();updatePerformanceStatus();});
  document.addEventListener('visibilitychange',performanceVisibility);
  if(byId('retryQuality'))byId('retryQuality').onclick=()=>{
    qualityLevel=0;show?.clear();lastWordElement=null;show?.setOptions(qualitySettings());scene?.set({quality:renderQuality()});renderInfo();
    performanceSampler.reset();lastFps=undefined;layerMessage('Full quality restored. Use Random + Morph to add layers.');
    updatePerformanceStatus();controls();
  };
  updatePerformanceStatus();refreshPerformance();

  function burst(strength, event) {
    if (!show || sparks.hidden || document.hidden) return;
    const width = sparks.clientWidth, height = sparks.clientHeight;
    if (!width || !height) return;
    const amount = event?.count ?? Number(cluster.value);
    const offset = Math.floor(Math.random() * types.length);
    const left = Math.random() < .5;
    const extent = Math.min(width,height);
    for (let i = 0; i < amount; i++) {
      const x = amount === 1 ? (left ? .3 : .7) : (i + .5) / amount;
      const type = shape.value === 'mixed' ? types[(offset+i) % types.length] : shape.value;
      const middle = i === 1 && amount === 3;
      const size = event ? extent * (amount === 1 ? .44 : middle ? .42 : .35)
        : Math.min(width * .32, height * .58, Number(radius.value) * (.72 + .28 * strength) * (1 - i * .05));
      const intense=bursts.value==='barrage'&&!event;
      const options = {
        radius: intense?Math.min(width*.32,height*.58,Number(radius.value)):size,
        type,
        density: intense&&!qualityLevel ? 8 : intense||event?.accent ? 1.45 : amount > 2 ? .75 : 1.3,
        sound: false
      };
      if (event) {
        // Converge on the accent together, even when the rockets fan out.
        const targetX = width * (amount === 3 ? .16 + i * .34 : x);
        const targetY = height * (middle ? .34 : .42 + Math.random() * .15);
        const duration=event.delay>.08 ? event.delay*1000/media.playbackRate : 820;
        launchShell({...options,x:targetX,y:targetY},duration);
      } else {
        launchShell({
          ...options, x: width * (.5 + (x - .5) * (full.checked ? 1 : .6) + (Math.random() - .5) * .09),
          y: height * (.18 + Math.random() * .54)
        });
      }
    }
  }
  // Alternate a quick pair, a three-shell run and a mirrored five-shell fan.
  const salvos = [
    [[.16,0],[.84,200]],
    [[.14,0],[.5,180],[.86,360]],
    [[.5,0],[.29,180],[.71,180],[.11,360],[.89,360]]
  ];
  let salvoIndex=0,lastLyricPalette=-1;
  const isFullScreen=()=>full.checked||document.body.classList.contains('showtime')||document.body.classList.contains('max-player');
  const lyricLane = top => isFullScreen() ? (top ? .28 : .72) : (top ? .22 : .78);
  function frameText(isTitle, lineY) {
    const width=sparks.clientWidth, height=sparks.clientHeight;
    const salvo=salvos[salvoIndex++ % salvos.length];
    for(const [x,delay] of salvo){
      const center=x===.5;
      // Keep the accompanying shells in the same half as the lyric.
      let targetY = center ? (isTitle ? .46 : .16) : .29;
      if (lineY !== undefined) targetY = lineY + (lineY < .5 ? -1 : 1) * (center ? .12 : -.11);
      const shellRadius=Math.min(width*.11,height*.14);
      if(!isTitle&&isFullScreen()){
        const inset=Math.min(.45,(Math.max(24,height*.08)+shellRadius)/height);
        targetY=Math.max(inset,Math.min(1-inset,targetY));
      }
      launchShell({
        x:width*x, y:height*targetY,
        radius:shellRadius, density:.7,
        type:shape.value==='mixed' ? types[Math.floor(Math.random()*types.length)] : shape.value,
        sound:false
      },760+delay);
    }
  }
  function write(text, isTitle, lineY) {
    if (!show || sparks.hidden || !text || document.hidden) return;
    const large = isFullScreen();
    const message = isTitle ? String(text).slice(0,72) : text;
    // Let the renderer wrap the entire cue, including long lines on phones.
    const width = sparks.clientWidth, height = sparks.clientHeight;
    const fontSize = Math.round(Math.max(24, Math.min(180, width * .085, height * .14)));
    const lineLength = Math.max(12, Math.min(26, Math.round(width * 1.5 / fontSize)));
    const options = {
      enabled: true, exclusive: false, synchronizeExplosions: false,
      maxWidth: isTitle ? .8 : .9,
      maxLines: isTitle ? 2 : message.split(/\s+/).length,
      maxCharacters: isTitle ? 72 : message.length,
      maxCharactersPerLine: isTitle ? Math.max(24,lineLength) : lineLength,
      horizontalPosition: .5,
      verticalPosition: lineY ?? (large ? (isTitle ? .13 : .76) : .46),
      tilt: 0, fontSize, holdDuration: isTitle ? 1800 : 2300,
      colors: ['#ffe281','#ffffff']
    };
    if(!isTitle){
      const palette=lyricFireworkPalette(lastLyricPalette);
      lastLyricPalette=palette.index;options.colors=palette.colors;
      if(large)Object.assign(options,lyricFireworkLayout(message,width,height,lineY??.72));
    }
    if (preset.value !== 'lyrics') frameText(isTitle, lineY);
    if(isTitle)document.dispatchEvent(new CustomEvent('visualizationtitle',{detail:{message,options}}));
    show.launchText(message,options).catch(error => console.warn('Text effect unavailable',error));
  }
  function sparkleWord(element,colors) {
    const row=element?.closest('.current'),end=Number(row?.dataset.end),previewEnd=Number(row?.dataset.previewEnd);
    const holdDuration=Number.isFinite(previewEnd)?Math.max(1800,previewEnd-performance.now()+1000):Number.isFinite(end)?Math.max(1800,(end-media.currentTime)*1000+1000):2400;
    emitLyricFirework(show,element,{host:sparks,colors,holdDuration,qualityLevel,lane:byId('showLine').style.getPropertyValue('--lyric-lane')||'72%'});
  }
  let wordColors=['#7cecff','#3ba6ff'];
  function lyricVisibility(){
    if(byId('placement')?.value==='off'){show?._clearTextEffects();lastWordElement=null;}
    controls();
  }
  document.addEventListener('lyricvisibilitychange',lyricVisibility);
  let resizeTimer;
  const fireworksResize=new ResizeObserver(()=>{
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{
      if(!show||sparks.hidden)return;
      show._resize();show._clearTextEffects();lastWordElement=null;
      if(previewTimer&&preset.value==='lyrics'){
        const row=byId('showLine').querySelector('.current'),active=row?.querySelector('.sing');
        if(active)for(const span of row.children){sparkleWord(span,wordColors);if(span===active)break}
      }
    },120);
  });
  fireworksResize.observe(sparks);
  function followWords(time) {
    const display=byId('showLine');
    if(!display||display.hidden)return;
    const cue=tracks.lyricStart(time),word=display.querySelector('.current .sing');
    if(cue===null){
      // A completed cue may dissolve into particles; no solid previous/future
      // lyric is displayed during the instrumental gap.
      show.textBlocks=show.textBlocks.filter(block=>!block.cfg.lyricLane);
      for(const particle of show.particles)if(particle.text&&particle.lyricLane)particle.releaseAt=Math.min(particle.releaseAt,show.effectTime);
      lastWordElement=null;return;
    }
    const newCue=cue!==null&&cue!==lastCue;
    if(newCue){
      lastCue=cue;
      const palette=lyricFireworkPalette(lastLyricPalette);lastLyricPalette=palette.index;wordColors=palette.colors;
      const lane=lyricLane(nextLineAtTop);nextLineAtTop=!nextLineAtTop;
      const laneKey=lane*100+'%';
      // A reused sentence lane must not retain solid words from an older cue.
      show.textBlocks=show.textBlocks.filter(block=>block.cfg.lyricLane!==laneKey);
      for(const particle of show.particles)if(particle.text&&particle.lyricLane===laneKey)particle.releaseAt=Math.min(particle.releaseAt,show.effectTime);
      display.style.setProperty('--lyric-lane',laneKey);
      display.style.setProperty('--lyric-color',wordColors[0]);
      const size=isFullScreen()?lyricFireworkLayout(display.textContent,sparks.clientWidth,sparks.clientHeight,lane).fontSize:Math.max(22,Math.min(38,sparks.clientWidth*.07));
      display.style.fontSize=size+'px';
    }
    if(word&&word!==lastWordElement){
      if(newCue||!lastWordElement){
        for(const span of display.querySelectorAll('.current span')){sparkleWord(span,wordColors);if(span===word)break}
      }else sparkleWord(word,wordColors);
      lastWordElement=word;
    }
    else if(!word)lastWordElement=null;
  }
  function onBeat({ strength }) {
    if (!show || sparks.hidden || !Number(bursts.value)) return;
    if (++hits % Number(bursts.value) !== 0) return;
    const now = performance.now();
    if (now - lastBurst < 310) return;
    lastBurst = now;
    burst(strength);
  }
  function follow() {
    if (!show || sparks.hidden || media.paused || media.seeking || media.readyState < 2) return;
    const t = media.currentTime;
    if (!started && t > .25) {
      started = true;
      if (t < 3 && ['both','title'].includes(captions.value)) write(tracks.songTitle(),true);
    }
    if (bursts.value === 'auto') {
      if (t < lastTime) resetClock();
      lastTime = t;
      let event;
      while (nextEvent < plan.length && plan[nextEvent].time <= t + flight) event = plan[nextEvent++];
      if (event && t - event.time < .5) burst(1,{ ...event, delay: event.time - t });
      else if (!plan.length && t >= nextBurst) {
        burst(1,{ count: 1 });
        nextBurst = t + 2.5;
      }
    }
    // Use playback time so quiet passages keep firing and pause freezes the cadence.
    if(bursts.value==='barrage'&&t>=nextBurst){
      burst(1);
      nextBurst=t+[.64,.96,1.28][qualityLevel];
    }
    if (bursts.value === 'timer' && t >= nextBurst) {
      burst(.9);
      nextBurst = t + 8;
    }
    if (!['both','lyrics'].includes(captions.value)) return;
    followWords(t);
  }
  let lastTime = 0;
  media.addEventListener('trackchange', event => {
    song = { file: event.detail.file };
    plan = [];
    lastTime = 0;
    started = false;
    resetClock();
    show?.clear();
  });
  media.addEventListener('loadedmetadata', () => {
    if (preset.value !== 'off' && bursts.value === 'auto') prepareShow();
  });
  media.addEventListener('seeking', () => {
    if (bursts.value === 'auto') show?.clear();
    resetClock();
    if (media.currentTime === 0) started = false;
  });
  media.addEventListener('timeupdate',follow);

  // Use the spectrum already sampled by the player. A steady midrange floor
  // keeps sparse bass notes from repeatedly stopping and starting the flow.
  const response = { bass: 0, mid: 0, treble: 0, beat: 0, level: 0 };
  // Let isolated accents drift by. Repeated strong attacks tighten the response.
  let pulseRate=0, lastPulse=-Infinity, envelope=0;
  let edges, previousFrame = 0, accent = 0;
  function resetResponse() {
    lastWordElement=null;
    if(media.seeking)show?._clearTextEffects();
    pulseRate=envelope=0;
    lastPulse=-Infinity;
    previousFrame = accent = 0;
    for (const key of Object.keys(response)) response[key] = 0;
    liveMeter = false;
    if (!previewTimer) scene?.setAudio(response);
  }
  // Butterchurn normalizes each band around 1. Grand Backgrounds takes percentages.
  function shareMilkAudio(levels,audio){
    if(!scene||sky.hidden||previewTimer||!levels||!sharedLevels())return;
    const percent=value=>Math.max(0,Math.min(100,(value||0)*50));
    const {bass,mid,treb,bass_att,mid_att,treb_att}=levels;
    response.bass=percent(bass);
    response.mid=percent(mid);
    response.treble=percent(treb);
    response.beat=percent(3*Math.max(bass-bass_att,mid-mid_att,treb-treb_att));
    response.level=percent(.5*bass_att+.3*mid_att+.2*treb_att);
    if(scene.needsDetailedAudio&&audio?.freqArray?.length){
      const bins=audio.freqArray;
      const spectrum=Array.from({length:64},(_,i)=>Math.min(100,bins[Math.floor(i*bins.length/64)]*100/255));
      scene.setAudio({...response,spectrum});
    }else scene.setAudio(response);
  }
  function driveBackground(bins, now) {
    if(sharedLevels())return;
    if (!scene || sky.hidden || previewTimer || !edges) return;
    if (liveMeter || media.paused || media.seeking) return;
    const dt = previousFrame ? Math.min(.1,(now - previousFrame) / 1000) : 1 / 60;
    previousFrame = now;
    function band(i) {
      const start = edges[i], stop = edges[i+1];
      let sum = 0;
      for (let k = start; k < stop; k++) sum += bins[k];
      return sum / Math.max(1,stop-start) * (100 / 255);
    }
    const low = band(0), mid = band(1), high = band(2);
    const energy=.6*low+.4*mid;
    pulseRate*=Math.exp(-dt/3);
    if(energy>38 && energy>envelope+9 && now-lastPulse>260){
      pulseRate+=1/3;
      lastPulse=now;
    }
    envelope+=(energy-envelope)*(1-Math.exp(-dt/.18));
    const drive=Math.max(0,Math.min(1,(pulseRate-.85)/1.35));
    function smooth(value, target) {
      const seconds = target > value ? .65-.49*drive : 1.25-.83*drive;
      return value + (target - value) * (1 - Math.exp(-dt / seconds));
    }
    // Ease strong attacks into a small pulse rather than flashing on every
    // tiny variation in a quiet band. Fireworks still get the original beats.
    const attack = Math.max(low - response.bass, mid - response.mid);
    accent = Math.max(accent * Math.exp(-dt / .32),Math.min(50, Math.max(0,attack - 12) * 1.4));
    response.beat = smooth(response.beat,accent*(.15+.85*drive));
    response.bass = smooth(response.bass,Math.max(low,mid * .55));
    response.mid = smooth(response.mid,mid);
    response.treble = smooth(response.treble,high);
    response.level = .35 * response.bass + .5 * response.mid + .15 * response.treble;
    scene.setAudio(scene.needsDetailedAudio?{...response,spectrum:Array.from({length:64},(_,index)=>bins[Math.floor(index*bins.length/64)]*100/255)}:response);
  }
  media.addEventListener('playing', syncMeter);
  media.addEventListener('seeked', syncMeter);
  media.addEventListener('pause', resetResponse);
  media.addEventListener('seeking', resetResponse);
  media.addEventListener('trackchange', resetResponse);

  function listen(input) {
    if (input === analyser) return;
    analyser = input;
    const hz = input.context.sampleRate / input.fftSize;
    edges = [25,160,2200,11000].map(f => Math.min(input.frequencyBinCount,Math.max(1,Math.round(f/hz))));
    resetResponse();
    syncMeter();
  }
  function updatePreview() {
    if (preset.value === 'lyrics') preview.disabled = !media.paused;
  }
  media.addEventListener('play', updatePreview);
  media.addEventListener('pause', updatePreview);
  function stopPreview() {
    if (!previewTimer) return;
    clearInterval(previewTimer);
    previewTimer = null;
    show?._clearTextEffects();lastWordElement=null;
    preview.textContent = byId('effectsToggle')?'Preview visualizations':'Preview effects';
    document.dispatchEvent(new CustomEvent('lyricpreviewchange',{detail:false}));
    document.dispatchEvent(new Event('lyricdisplayrefresh'));
    scene?.setAudio(analyser ? response : null);
    syncMeter();
  }
  preview.onclick = () => {
    if (previewTimer) return stopPreview();
    if (preset.value === 'lyrics') {
      if (!media.paused) return;
      document.dispatchEvent(new CustomEvent('lyricpreviewchange',{detail:true}));
      const display=byId('showLine'),row=document.createElement('div');row.className='current';
      const words='Each word sparkles in its own place'.split(' ');
      row.dataset.previewEnd=performance.now()+words.length*650+300;
      for(const word of words){const span=document.createElement('span');span.textContent=word+' ';row.append(span)}
      display.replaceChildren(row);display.hidden=false;display.style.setProperty('--lyric-lane','28%');
      display.style.fontSize=lyricFireworkLayout(words.join(' '),sparks.clientWidth,sparks.clientHeight,.28).fontSize+'px';
      let step=0;
      function sampleLine(){
        for(const span of row.children)span.classList.remove('sing','lit');
        const span=row.children[step++];
        if(!span){clearInterval(previewTimer);previewTimer=setTimeout(stopPreview,5000);return;}
        span.classList.add('sing','lit');sparkleWord(span,wordColors);
      }
      preview.textContent = 'Stop preview';
      previewTimer = setInterval(sampleLine, 650);
      syncMeter();
      sampleLine();
      return;
    }
    if (!media.paused) { burst(1,bursts.value === 'auto' ? { count: 2 } : null); return; }
    let step = 0;
    function pulse() {
      const bass = 50 + 50 * Math.cos(step * .3);
      if (!sky.hidden) scene?.setAudio({ bass, mid: 100 - bass, treble: bass / 2, beat: step % 12 ? 0 : 100 });
      if (bursts.value === 'auto') {
        if (step === 0 || step === 32) burst(1,{ count: step ? 3 : 1, accent: !!step, delay: flight });
      } else if (step % 12 === 0 && (bursts.value === 'timer' ? step === 0 : step / 12 % Number(bursts.value) === 0)) burst(.96);
      if (++step >= 58) stopPreview();
    }
    preview.textContent = 'Stop preview';
    previewTimer = setInterval(pulse,50);
    syncMeter();
    pulse();
  };
  function destroy() {
    milkdrop?.destroy();
    contextMenu?.destroy();
    cancelAnimationFrame(performanceFrame);clearTimeout(finaleTimer);
    document.removeEventListener('visibilitychange',performanceVisibility);
    document.removeEventListener('lyricvisibilitychange',lyricVisibility);
    fireworksResize.disconnect();clearTimeout(resizeTimer);
    document.body.classList.remove('word-fireworks');
    clearInterval(previewTimer);
    media.removeEventListener('play', updatePreview);
    media.removeEventListener('pause', updatePreview);
    unsubscribe?.();
    media.removeEventListener('playing', syncMeter);
    media.removeEventListener('seeked', syncMeter);
    media.removeEventListener('pause', resetResponse);
    media.removeEventListener('seeking', resetResponse);
    media.removeEventListener('trackchange', resetResponse);
    scene?.destroy();
    backgroundSurface?.destroy();
    show?.destroy();
  }
  function setBackground(config) {
    if (!window.GrandBackgrounds) throw new Error('Load Grand Backgrounds JS before setting a scene.');
    stopPreview();
    configureBackground(config);
    heat.value = 'custom';
    controls();
  }
  let lastRemoteReduction=-Infinity;
  const contextRegistry=new Map();
  function lyricMode(mode){
    const placement=byId('placement');
    if(mode==='off'){
      if(placement)placement.value='off';
      if(preset.value==='lyrics'){preset.value='off';changeShow();}else{captions.value='off';controls();}
    }else{
      if(placement?.value==='off')placement.value='bar';
      if(mode==='dissolve'){
        if(preset.value==='off'){preset.value='lyrics';changeShow();}else{captions.value='lyrics';controls();}
      }else if(preset.value==='lyrics'){preset.value='off';changeShow();}
      else{captions.value='off';controls();}
    }
    placement?.dispatchEvent(new Event('change'));
    document.dispatchEvent(new Event('lyricvisibilitychange'));controls();
  }
  if(byId('lyricRendering'))byId('lyricRendering').onchange=()=>lyricMode(byId('lyricRendering').value);
  function editLayer(number,patch){
    const layer=activeLayers()[number-1];if(!layer)return;
    selectedLayer=number-1;layer.set(patch);heat.value='custom';syncLayerControls();controls();
  }
  function disableLayer(number){
    const layer=activeLayers()[number-1];if(!layer)return;
    layer.remove({duration:0});
    if(!activeLayers().length){heat.value='off';changeHeat();}else{heat.value='custom';syncLayerControls();controls();}
  }
  function randomLayer(number){
    const layer=activeLayers()[number-1];if(!layer)return;
    const pool=[...backgrounds.values()].filter(effect=>effect!==layer.effect),palettes=(GrandBackgrounds.palettes||['ocean','sunset','forest','candy','ember']).filter(name=>name!=='original');
    editLayer(number,{effect:pool[Math.floor(Math.random()*pool.length)],palette:palettes[Math.floor(Math.random()*palettes.length)],effects:[...backgrounds.values()],order:'shuffle',vary:true,colorCycle:true,transition:'morph',morph:25+Math.round(Math.random()*50),speed:15+Math.round(Math.random()*40),density:30+Math.round(Math.random()*40)});
    scene.change(layer.group,{every:[8,20],beats:[4,12],moments:false});
  }
  function contextActions(){
    contextRegistry.clear();
    function item(id,label,run,extra={}){if(run)contextRegistry.set(id,run);return {id,label,run,...extra};}
    const branch=(id,label,items,extra={})=>item(id,label,null,{items,...extra});
    const looks=['MilkDrop only','MilkDrop + 1 background · 10s / 10s','MilkDrop + 2 backgrounds · 12s / 8s',
      '2 random backgrounds','4 random backgrounds','Insane · Cinematic fireworks only'];
    const result=[branch('quick-looks','Visualization presets',looks.map((label,index)=>{
      const key=index+1;
      return item('preset-'+key,label,()=>shortcutLook(key),{
        key:'Shift+'+key,disabled:key===6?preset.disabled:key>=4?heat.disabled:!milkdrop
      });
    }))];
    for(let number=1;number<=5;number++){
      const layer=activeLayers()[number-1],settings=layer?.get()||{},prefix='layer-'+number;
      const patch=(key,value)=>editLayer(number,key==='palette'?paletteSettings(value):{[key]:value});
      const choices=(key,values)=>values.map(([label,value])=>item(prefix+'-'+key+'-'+value,label,()=>patch(key,value),{checked:key==='palette'?(value==='random'?!!settings.colorCycle:!settings.colorCycle&&settings[key]===value):settings[key]===value}));
      const list=[item(prefix+'-enable',layer?'Disable this background':'Enable background '+number,()=>layer?disableLayer(number):setLayerCount(number),{disabled:!layer&&number>layerLimit()})];
      list.push(item(prefix+'-select','Select / configure this layer…',()=>{selectLayer(number);window.visualizationPanel?.open('backgrounds');},{disabled:!layer}));
      list.push(item(prefix+'-random','Random effect + colours + morph',()=>randomLayer(number),{disabled:!layer}));
      list.push(branch(prefix+'-effects','Specific effect',[
        branch(prefix+'-looks','Looks from the example',Object.entries(PLAYER_BACKGROUND_LOOKS).map(([id,look])=>item(prefix+'-look-'+id,look.name,()=>{selectLayer(number);setLayerShader('look:'+id);},{checked:layerLooks.get(layer)===id}))),
        ...(window.GrandBackgrounds?.effects||[]).map(({slug,name})=>item(prefix+'-effect-'+slug,name,()=>{selectLayer(number);setLayerShader(slug);},{checked:layer?.effect===slug}))
      ],{disabled:!layer}));
      list.push(branch(prefix+'-colours','Colours',choices('palette',[['Random','random'],['Ocean','ocean'],['Sunset','sunset'],['Forest','forest'],['Candy','candy'],['Ember','ember'],['Original','original']]),{disabled:!layer}));
      list.push(branch(prefix+'-blend','Blend',choices('blend',['normal','screen','add','overlay','lighten','multiply','difference'].map(value=>[humanize(value),value])),{disabled:!layer}));
      for(const [key,label,values]of [['morph','Morph',[0,25,50,75,100]],['transparency','Transparency',[0,25,50,75,100]],['speed','Speed',[0,15,40,75,100]],['density','Density',[15,30,50,75,100]]])list.push(branch(prefix+'-'+key,label,choices(key,values.map(value=>[value+'%',value])),{disabled:!layer}));
      const schedules=[['Hold',0,0,false],['Every 8–20 seconds',[8,20],0,false],['Every 4–12 beats',0,[4,12],false],['Time or beat',[8,20],[4,12],false],['Musical moments with time limit',20,0,true]];
      list.push(branch(prefix+'-switch','Automatic switching',schedules.map(([label,every,beats,moments],index)=>item(prefix+'-schedule-'+index,label,()=>{
        editLayer(number,{effects:[...backgrounds.values()],order:'shuffle',vary:!!(every||beats||moments),colorCycle:!!(every||beats||moments),transition:'morph'});
        const target=activeLayers()[number-1];if(target)scene.change(target.group,{every,beats,moments});
      })),{disabled:!layer}));
      result.push(branch(prefix,'Background '+number+(layer?' · '+humanize(layer.effect.replaceAll('-',' ')):' · Off'),list,{icon:layer?'●':'○'}));
    }
    result.push({separator:true});
    result.push(branch('random-morph','Random + Morph',[1,2,3,4,5].map(count=>item('random-morph-'+count,count+' background'+(count===1?'':'s'),()=>randomLayers(count),{disabled:count>layerLimit()})),{icon:'↝'}));
    const resolutions=[...byId('backgroundResolution').options].map(option=>item('resolution-'+option.value,option.textContent,()=>{byId('backgroundResolution').value=option.value;byId('backgroundResolution').dispatchEvent(new Event('change'));},{checked:byId('backgroundResolution').value===option.value}));
    result.push(branch('performance','Render / performance',[
      branch('resolution','Background resolution',resolutions),
      item('quality-status',qualityLevel?'Performance protection active':'Automatic FPS protection on',null,{disabled:true}),
      item('quality-reduce','Conserve GPU · at most 2 layers',reduceQuality,{disabled:qualityLevel>=2}),
      item('quality-retry','Retry full quality',()=>byId('retryQuality').click(),{disabled:!qualityLevel})
    ],{icon:'⚡'}));
    const mode=byId('placement')?.value==='off'?'off':document.body.classList.contains('word-fireworks')?'dissolve':'standard';
    result.push(branch('lyrics','Lyric rendering',[
      item('lyrics-dissolve','Dissolving firework lyrics',()=>lyricMode('dissolve'),{checked:mode==='dissolve'}),
      item('lyrics-standard','Standard lyrics',()=>lyricMode('standard'),{checked:mode==='standard'}),
      item('lyrics-off','Lyrics off',()=>lyricMode('off'),{checked:mode==='off'})
    ],{icon:'T'}));
    result.push({separator:true});
    result.push(item('fullscreen','Maximize player',()=>window.playerMaximize?.choose(),{key:'F',icon:'□'}));
    if(typeof window.grandDisplayActions?.all==='function')result.push(branch('all-displays','Open visualizer displays',[
      item('all-displays-open','Open linked windows on all displays',()=>window.grandDisplayActions.all()),
      item('all-displays-stop','Close all linked display windows',()=>window.grandDisplayActions.stop()),
      item('screen-picker','Choose displays…',()=>byId('chooseDisplay').click())
    ]));
    result.push(item('visualizations-toggle','Toggle visualizations',()=>{const button=byId('effectsToggle')||document.querySelector('.global-visual input');button?.click();},{key:'V'}));
    result.push(branch('configure','Edit visualizations…',[
      item('configure-backgrounds','Backgrounds',()=>window.visualizationPanel?.open('backgrounds')),
      item('configure-fireworks','Fireworks',()=>window.visualizationPanel?.open('fireworks')),
      item('configure-milkdrop','MilkDrop',()=>window.visualizationPanel?.open('milkdrop'))
    ]));
    if(byId('shortcuts'))result.push(item('keyboard-help','Keyboard shortcuts',()=>byId('shortcuts').click(),{key:'?'}));
    if(byId('playerAbout'))result.push(item('player-about','About Grand Music Player JS',()=>byId('playerAbout').click()));
    return result;
  }
  function menuSnapshot(){
    function serialize(items){return items.map(({id,label,key,icon,separator,checked,disabled,items})=>({id,label,key,icon,separator,checked:typeof checked==='function'?checked():checked,disabled:typeof disabled==='function'?disabled():disabled,...(items?{children:serialize(typeof items==='function'?items():items)}:{})}));}
    return serialize(contextActions());
  }
  function runContextAction(id){const action=contextRegistry.get(id);if(action)action();return !!action;}
  const contextMenu=typeof setupVisualizationMenu==='function'?setupVisualizationMenu({target:view,ignore:target=>!!target.closest('button,select,input,a,header,#visualizationHud'),actions:contextActions}):null;
  let menuCache,menuCachedAt=-Infinity;
  function reportPerformance({slow}){
    if(slow&&performance.now()-lastRemoteReduction>20000){lastRemoteReduction=performance.now();reduceQuality();}
  }
  function displaySnapshot(){
    tracks.sync?.();
    const row=byId('showLine').querySelector('.current')||byId('lyricBar')?.querySelector('.current')||byId('words')?.querySelector('.current'),words=row?[...row.children]:[];
    const end=Number(row?.dataset.end),previewEnd=Number(row?.dataset.previewEnd);
    if(!menuCache||performance.now()-menuCachedAt>1000){menuCache=menuSnapshot();menuCachedAt=performance.now();}
    return {
      contextMenu:menuCache,audioResponse:{...response},background:sky.hidden?null:scene?.getConfig(),
      fireworks:sparks.hidden?null:{...qualitySettings(),baseStyle:fireStyle.value,visuals:{explosionFlashes:preset.value!=='lyrics'}},
      qualityLevel,renderResolution:renderResolution?.value||'auto',lyricRendering:byId('lyricRendering')?.value||'standard',preset:preset.value,shell:shape.value,amount:Number(cluster.value),timing:bursts.value,
      playing:!media.paused,ownerVisible:!document.hidden,title:tracks.songTitle(),
      lyrics:byId('placement')?.value!=='off'&&words.length?{
        cue:row.dataset.cueStart||row.dataset.previewEnd||row.textContent,
        words:words.map(word=>word.textContent.trim()),index:words.findIndex(word=>word.classList.contains('sing')),
        colors:wordColors,lane:byId('showLine').style.getPropertyValue('--lyric-lane')||'72%',
        holdDuration:Number.isFinite(previewEnd)?Math.max(1800,previewEnd-performance.now()+1000):Number.isFinite(end)?Math.max(1800,(end-media.currentTime)*1000+1000):2400
      }:null
    };
  }
  return {
    milkdrop, shortcutLook, listen, driveBackground, stopPreview, destroy, off, setBackground, scope, follow,cycleBackground,cycleLook,randomize,randomLayers,cycleLayers,selectLayer,setLayerCount,
    displaySnapshot,reportPerformance,runContextAction,contextActions,lyricMode,
    get background() { return scene; },
    get fireworks() { return show; }
  };
}
