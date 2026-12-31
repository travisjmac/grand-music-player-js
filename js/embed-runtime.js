// The source adapters run in an instance-local document backed by a shadow root.
// Their styles, IDs and page classes never change the host website.
const instances=new WeakMap(),dependencyLoads=new Map();
function dependency(src,globalName){
 if(window[globalName])return Promise.resolve();
 if(!dependencyLoads.has(src))dependencyLoads.set(src,new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>{dependencyLoads.delete(src);reject(new Error('Unable to load '+globalName));};document.head.append(script);}));
 return dependencyLoads.get(src);
}
// Extras never decide whether music plays: a missing or stalled one is switched off,
// and the next mount asks for it again.
async function extra(src,globalName,missing,limit=8000){
 let timer;
 try{
  await Promise.race([dependency(src,globalName),new Promise((resolve,reject)=>{timer=setTimeout(()=>{dependencyLoads.delete(src);reject(new Error(globalName+' did not load within '+limit/1000+' seconds'));},limit);})]);
  if(!window[globalName]){dependencyLoads.delete(src);throw new Error(globalName+' did not start');}
 }catch(error){missing.push(globalName);console.warn('Grand Music Player: '+error.message+'. The player works without it; mount again to retry.');}
 finally{clearTimeout(timer);}
}
const transparent=style=>/^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor)&&style.backgroundImage==='none';
// Page styles that visuals cannot get behind without rewriting the host's own CSS.
function stackingProblem(host){
 const html=getComputedStyle(document.documentElement),body=getComputedStyle(document.body);
 const layered=style=>style.position!=='static'&&style.zIndex!=='auto'||['fixed','sticky'].includes(style.position)||style.transform!=='none'||style.filter!=='none'||style.perspective!=='none'||style.isolation==='isolate'||style.opacity!=='1'||style.mixBlendMode!=='normal'||/paint|layout|strict|content/.test(style.contain)||/transform|filter|opacity|perspective/.test(style.willChange);
 for(let node=host.parentElement;node&&node!==document.body&&node!==document.documentElement;node=node.parentElement)if(layered(getComputedStyle(node)))return'the player sits inside an element with its own stacking layer, so visuals may cover page content. Mount it directly in <body>';
 if(!transparent(html)&&!transparent(body)&&!layered(body))return'both <html> and <body> have a background, so <body> hides the visuals. Keep one of them, or add "isolation: isolate" to <body>';
 return'';
}
function createEnvironment(root,shadow,options,assetBase){
 const nativeDocument=document,nativeWindow=window,abort=new AbortController(),rafs=new Set(),timeouts=new Set(),intervals=new Set(),observers=new Set(),values=Object.create(null);
 const assetURL=path=>new URL(path,assetBase).href;
 let destroyed=false;
 const raf=callback=>{const id=nativeWindow.requestAnimationFrame(time=>{rafs.delete(id);if(!destroyed)callback(time)});rafs.add(id);return id};
 const timeout=(callback,delay,...args)=>{const id=nativeWindow.setTimeout(()=>{timeouts.delete(id);if(!destroyed)callback(...args)},delay);timeouts.add(id);return id};
 const interval=(callback,delay,...args)=>{const id=nativeWindow.setInterval(()=>{if(!destroyed)callback(...args)},delay);intervals.add(id);return id};
 const listen=(target,type,callback,config)=>target.addEventListener(type,callback,{...(typeof config==='boolean'?{capture:config}:config),signal:abort.signal});
 const observer=Constructor=>class extends Constructor{constructor(callback){super((...args)=>{if(!destroyed)callback(...args)});observers.add(this)}};
 const doc=new Proxy(nativeDocument,{get(target,key){
  if(key==='body'||key==='documentElement')return root;
  if(key==='head')return{append(...nodes){for(const node of nodes){if(node.tagName==='LINK')continue;shadow.append(node)}}};
  if(key==='currentScript')return{src:assetURL('js/embed-runtime.js')};
  if(key==='baseURI')return assetBase;
  if(key==='activeElement')return shadow.activeElement||nativeDocument.activeElement;
  if(key==='getElementById')return id=>shadow.getElementById(id);
  if(key==='querySelector')return selector=>root.querySelector(selector);
  if(key==='querySelectorAll')return selector=>root.querySelectorAll(selector);
  if(key==='addEventListener')return(type,callback,config)=>listen(root,type,callback,config);
  if(key==='removeEventListener')return root.removeEventListener.bind(root);
  if(key==='dispatchEvent')return root.dispatchEvent.bind(root);
  const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
 }});
 const windowValues={document:doc,grandMusicPlayerOptions:options,requestAnimationFrame:raf,setTimeout:timeout,setInterval:interval};
 const win=new Proxy(values,{get(target,key){if(key in target)return target[key];if(key in windowValues)return windowValues[key];const value=nativeWindow[key];return typeof value==='function'&&['addEventListener','removeEventListener','dispatchEvent','getComputedStyle','open','focus','getScreenDetails'].includes(key)?(key==='addEventListener'?(type,callback,config)=>listen(nativeWindow,type,callback,config):value.bind(nativeWindow)):value;},set(target,key,value){target[key]=value;return true;}});
 return{document:doc,window:win,location:new URL(assetBase),assetURL,
  fetch:(input,init)=>nativeWindow.fetch(typeof input==='string'?new URL(input,assetBase):input,init),
  ResizeObserver:observer(nativeWindow.ResizeObserver),MutationObserver:observer(nativeWindow.MutationObserver),
  requestAnimationFrame:raf,cancelAnimationFrame:id=>{rafs.delete(id);nativeWindow.cancelAnimationFrame(id)},
  setTimeout:timeout,clearTimeout:id=>{timeouts.delete(id);nativeWindow.clearTimeout(id)},setInterval:interval,clearInterval:id=>{intervals.delete(id);nativeWindow.clearInterval(id)},
  destroy(){destroyed=true;abort.abort();for(const id of rafs)nativeWindow.cancelAnimationFrame(id);for(const id of timeouts)nativeWindow.clearTimeout(id);for(const id of intervals)nativeWindow.clearInterval(id);for(const observer of observers)observer.disconnect();}
 };
}
function trackNames(track){
 let file=new URL(track.url).pathname.split('/').pop();try{file=decodeURIComponent(file);}catch{}
 const supplied=String(track.name||track.title||'').trim(),stem=file.replace(/\.[^.]+$/,'');
 // A supplied plain file name is not a title, so the song's own tags may replace it.
 return{title:[file,stem].includes(supplied)?'':supplied,file:{name:supplied||file||'Track'}};
}
function normalizedOptions(options){
 const result={layout:'standard',placement:'floating',minimized:false,askToPlayOnLoad:false,ignoreUserConfig:true,autoHide:true,...options};
 result.playlist=(Array.isArray(options.playlist)?options.playlist:[]).map(track=>{
  if(!track||typeof track.url!=='string')throw new TypeError('Each playlist item needs a URL.');
  const url=new URL(track.url,document.baseURI);if(!['https:','http:','blob:'].includes(url.protocol))throw new TypeError('Unsupported track URL.');
  return{...track,url:url.href,...(track.coverUrl?{coverUrl:new URL(track.coverUrl,document.baseURI).href}:{})};
 });return result;
}
function applySettings(app,options){
 const root=app.root,change=(id,value)=>{if(value===undefined)return;const input=root.querySelector('#'+id);if(!input)return;input.value=String(value);input.dispatchEvent(new Event(input.type==='range'||['skin','textSize','highlight'].includes(id)?'input':'change'));};
 change('skin',options.theme);change('textSize',options.textSize);change('highlight',options.highlight);
 if(Number.isFinite(options.volume))app.player.audio.volume=Math.max(0,Math.min(1,options.volume));
 if(options.muted!==undefined)app.player.audio.muted=!!options.muted;
 if(options.loop!==undefined){app.player.audio.loop=!!options.loop;root.querySelector('#repeat').setAttribute('aria-pressed',String(!!options.loop));}
 const settings=options.visualizations;
 if(settings){
   const chosen=value=>value&&value!=='off',backgrounds=!!window.GrandBackgrounds;
   const milk=settings.milkdrop;
   change('backgroundResolution',settings.renderResolution);
   if(settings.enabled){
     // Enabled without any choice shows the same look as the visualization button.
     const unchosen=settings.background===undefined&&settings.preset===undefined&&!milk?.enabled;
     if(backgrounds&&unchosen)app.visuals.randomLayers(2);
     if(backgrounds&&chosen(settings.background)&&!milk?.enabled)app.visuals.setBackground(settings.background);
     if(!app.missing.includes('GrandFireworks'))change('showPreset',unchosen?'lyrics':settings.preset||'off');
   }
   for(const [id,value]of Object.entries(settings.controls||{}))change(id,value);
   if(milk){
     const fields={mode:'milkMode',seconds:'milkSeconds',beats:'milkBeats',morph:'milkMorph',order:'milkOrder'};
     for(const [key,id] of Object.entries(fields))change(id,milk[key]);
     if(settings.enabled&&milk.enabled){
       const mix=['solo','blend','cycle'].includes(milk.mix)?milk.mix:'solo';
       app.visuals.milkdrop.start(backgrounds?mix:'solo',milk.preset,chosen(settings.background)?settings.background:undefined);
     }
   }
   if(settings.enabled)app.window.grandVisualizationPlacement.choose(settings.placement||'background');
 }
 change('placement',options.lyricPlacement);
}
async function mount(options={}){
 const target=typeof options.target==='string'?document.querySelector(options.target):options.target||document.body;
 if(!(target instanceof HTMLElement))throw new TypeError('GrandMusicPlayerUI.mount needs an existing target element.');
 if(instances.has(target))throw new Error('This target already has a player. Destroy it before mounting again.');
 const settings=normalizedOptions(options),base=new URL('../',bundleURL).href;
 const host=document.createElement('grand-music-player');host.dataset.grandMusicPlayerHost='';host.style.display='contents';const shadow=host.attachShadow({mode:'open'}),root=document.createElement('div');root.className='grand-player-root';
 // Build in an inert template: pictures in live HTML load at once, from the host page's folder.
 const template=document.createElement('template');template.innerHTML=playerTemplate;const parts=template.content;
 parts.querySelectorAll('.grand-brand,.music-intro,.layout-previews,.visualization-explainer,#configuration,#site-content').forEach(node=>node.remove());
 const choices=document.createElement('section');choices.className='layout-previews';choices.hidden=true;choices.innerHTML='<div class="layout-options"></div>';parts.append(choices);
 for(const node of parts.querySelectorAll('[src],[href]'))for(const attribute of ['src','href']){const path=node.getAttribute(attribute);if(path&&!path.startsWith('#'))node.setAttribute(attribute,new URL(path,base).href);}
 root.append(parts);
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('GrandMusicPlayerUI.css',bundleURL).href;
 const styled=new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>reject(new Error('Player stylesheet failed to load.'));setTimeout(sheet.onerror,30000);});
 shadow.append(sheet,root);target.append(host);instances.set(target,host);
 const missing=[];let destroyed=false,env,app,contentBackdrop,pageMenu;
 try{
  await Promise.all([styled,extra(new URL('../vendor/GrandBackgrounds.js',bundleURL).href,'GrandBackgrounds',missing),extra(new URL('../vendor/jsmediatags.min.js',bundleURL).href,'jsmediatags',missing),extra('https://cdn.jsdelivr.net/gh/travisjmac/grand-fireworks-js@v1.11.1/dist/GrandFireworks.min.js','GrandFireworks',missing)]);
  if(settings.visualizations?.enabled){
    settings.visualizationPlacement=settings.visualizations.placement==='foreground'?'foreground':'background';
  }
  env=createEnvironment(root,shadow,settings,base);app=runPlayer(env);app.root=root;app.window=env.window;app.missing=missing;
  await app.ui.ready;
  contentBackdrop=createContentBackdrop({root,target:settings.contentTarget,opacity:settings.contentBackdropOpacity});
  applySettings(app,settings);
  const inBackground=()=>root.classList.contains('visualizations-on')&&root.dataset.visualizationPlacement==='background';
  // Empty page areas keep the visualization menu now that visuals sit behind the page.
  pageMenu=event=>{
   if(event.defaultPrevented||!inBackground()||![document.body,document.documentElement].includes(event.target))return;
   event.preventDefault();shadow.getElementById('stage').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:event.clientX,clientY:event.clientY}));
  };
  document.addEventListener('contextmenu',pageMenu);
  let warned=false;const warn=()=>{if(warned||!inBackground())return;const problem=stackingProblem(host);if(problem){warned=true;console.warn('Grand Music Player: '+problem+'.');}};
  root.addEventListener('effectschange',warn);warn();
  if(settings.placement==='inline'){host.style.display='block';host.style.minHeight='640px';root.classList.add('embed-inline');}
  return{audio:app.player.audio,root:shadow,player:app.player,setLayout:app.ui.setLayout,setPlacement:app.ui.setPlacement,configure:app.ui.configure,restore:()=>!destroyed&&app.ui.restore(),openLyrics:()=>!destroyed&&app.ui.openLyrics(),openVisualizations:()=>app.window.visualizationPanel.open(),get configuration(){return app.ui.configuration;},get contentTarget(){return contentBackdrop.target;},get contentDetectionReason(){return contentBackdrop.reason;},get contentPanelTone(){return contentBackdrop.tone;},get unavailable(){return[...missing];},refreshContentTarget:()=>contentBackdrop.refresh(),destroy(){destroyed=true;document.removeEventListener('contextmenu',pageMenu);contentBackdrop.destroy();app.window.grandDisplayActions?.stop();app.visuals.destroy();app.player.destroy();env.destroy();host.remove();instances.delete(target);}};
 }catch(error){document.removeEventListener('contextmenu',pageMenu);contentBackdrop?.destroy();app?.visuals.destroy();app?.player.destroy();env?.destroy();host.remove();instances.delete(target);throw error;}
}
window.GrandMusicPlayerUI={mount,version:'0.2.5'};
