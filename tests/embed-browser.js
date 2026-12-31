(async()=>{
 const results=document.getElementById('results');let passed=0,failed=0,app;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms)),assert=(value,message)=>{if(!value)throw new Error(message)};
 async function check(name,run){const row=document.createElement('li');try{await run();passed++;row.className='pass';row.textContent='PASS: '+name}catch(error){failed++;row.className='fail';row.textContent='FAIL: '+name+' — '+error.message}results.append(row)}
 const before={body:getComputedStyle(document.body).backgroundColor,heading:getComputedStyle(document.getElementById('host-heading')).color,button:getComputedStyle(document.getElementById('host-button')).borderTopWidth};
 await check('Complete snippet includes stylesheet, interface bundle and escaped settings',()=>{const code=grandMusicPlayerEmbedCode({startMusicMessage:'</script><img src=x onerror=alert(1)>'},new URL('../',location.href).href);assert(code.includes('GrandMusicPlayerUI.css')&&code.includes('GrandMusicPlayerUI.min.js')&&code.includes('GrandMusicPlayerUI.mount('),'Missing full interface assets');assert(code.includes('\\u003c/script>'),'Unsafe settings interpolation');});
 await check('The styled Standard player mounts on a plain unrelated page',async()=>{app=await GrandMusicPlayerUI.mount({target:'#music',theme:'day',autoHide:false});const player=app.root.getElementById('player');assert(player&&player.getBoundingClientRect().width>250,'No styled player');assert(getComputedStyle(player).borderTopStyle==='solid','CSS missing');assert(app.root.querySelector('.grand-player-root').dataset.skin==='day','Theme ignored');assert(app.audio.paused&&!app.audio.src,'Embed loaded demo music');});
 if(app){
 await check('Embedded About and MilkDrop controls are present without downloading presets',()=>{
   const root=app.root;
   assert(root.getElementById('grand-about')?.textContent.includes('Ryan Geiss'),'Missing credits');
   assert(root.getElementById('milkMix')?.options.length===3,'Missing mix options');
   assert(!document.querySelector('script[src*=butterchurn]'),'MilkDrop downloaded before selection');
 });
 await check('Host CSS, IDs and click targets remain independent',()=>{assert(getComputedStyle(document.body).backgroundColor===before.body,'Body style leaked');assert(getComputedStyle(document.getElementById('host-heading')).color===before.heading,'Heading style leaked');assert(getComputedStyle(document.getElementById('host-button')).borderTopWidth===before.button,'Button style leaked');assert(document.getElementById('player').textContent.includes('Host element'),'Host ID replaced');assert(document.getElementById('volume').value==='host volume','Host input changed');document.getElementById('host-button').click();assert(document.getElementById('host-button').textContent==='Host button works','Host click blocked');});
 await check('Playlist, lyrics and separate visualization settings are included',()=>{for(const id of ['playlistPanel','lyricsPanel','visualizationSettings','keyboardShortcuts'])assert(app.root.getElementById(id),'Missing '+id);app.openVisualizations();assert(app.root.getElementById('visualizationSettings').open,'Settings did not open');app.root.querySelector('[aria-label="Close visualization settings"]').click();});
 await check('All three styled layouts switch without replacing the media element',async()=>{const audio=app.audio;for(const layout of ['slimline','coverflow','standard']){await app.setLayout(layout);await wait(100);assert(app.audio===audio,'Media replaced');assert(app.root.querySelector('.grand-player-root').dataset.playerLayout===(layout==='standard'?'classic':layout),'Wrong layout');if(layout==='coverflow')assert(app.root.querySelector('#flow .sleeve'),'Cover Flow not included');}});
 await check('Visualizations can render behind content with a live WebGL surface',async()=>{const root=app.root,heat=root.getElementById('heat');heat.value='cool';heat.dispatchEvent(new Event('change'));const picker=root.getElementById('visualizationPlacementPicker');assert(picker.open,'Missing placement prompt');picker.querySelector('[data-visualization-placement="background"]').click();await wait(200);const canvas=root.getElementById('sky').querySelector('iframe')?.contentDocument.querySelector('canvas');assert(canvas&&canvas.width>100,'Background canvas missing or collapsed');assert(root.querySelector('.grand-player-root').dataset.visualizationPlacement==='background','Wrong placement');root.getElementById('effectsToggle').click();});
 await check('Destroy removes the component and a clean remount succeeds',async()=>{app.destroy();assert(!document.querySelector('grand-music-player'),'Component remains');app=await GrandMusicPlayerUI.mount({target:'#music',layout:'slimline',theme:'ocean',autoHide:false});assert(app.configuration.layout==='slimline','Remount lost layout');});
 await check('MilkDrop mount restores mixed mode, timer and placement',async()=>{
   app.destroy();
   const milkdrop={enabled:true,mix:'cycle',mode:'timer',seconds:45,order:'next',morph:3};
   app=await GrandMusicPlayerUI.mount({target:'#music',visualizations:{enabled:true,placement:'foreground',milkdrop}});
   const get=id=>app.root.getElementById(id);
   const deadline=performance.now()+18000;
   while(get('milkPreset').disabled){
     if(!get('milkRetry').hidden||performance.now()>deadline)throw Error(get('milkStatus').textContent);
     await wait(80);
   }
   assert(!get('visualizationPlacementPicker').open,'Unexpected placement prompt');
   assert(get('milkCanvas')&&!get('sky').hidden&&get('milkMix').value==='cycle','Renderer mix missing');
   assert(get('milkMode').value==='timer'&&get('milkSeconds').value==='45'&&get('milkMorph').value==='3','Timing missing');
   get('milkStop').click();
 });
 await check('The exact copied snippet works in a separate clean document',async()=>{const frame=document.createElement('iframe');frame.title='Copied snippet';frame.style.cssText='width:700px;height:400px';document.body.append(frame);const snippet=grandMusicPlayerEmbedCode({layout:'slimline',theme:'violet',autoHide:false},new URL('../',location.href).href);frame.srcdoc='<!doctype html><html><head><base href="'+new URL('../',location.href)+'"></head><body><h1>Destination site</h1>'+snippet+'</body></html>';const end=performance.now()+15000;while(!frame.contentDocument.querySelector('grand-music-player')?.shadowRoot?.querySelector('[data-player-layout="slimline"]')){if(performance.now()>end)throw new Error('Copied interface did not load');await wait(50)}const root=frame.contentDocument.querySelector('grand-music-player').shadowRoot;assert(root.querySelector('[data-skin="violet"]'),'Copied theme not applied');});
 }
 document.getElementById('status').textContent=passed+' passed; '+failed+' failed';window.embedReview=app;
})().catch(error=>document.getElementById('status').textContent='ERROR: '+error.message);
