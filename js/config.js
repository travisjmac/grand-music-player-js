function copiedPlayerOptions(){
 const layout=window.grandPlayerUI?.configuration||{};
 const state=window.grandPlayerEffects?.displaySnapshot();
 const milkdrop={enabled:!!window.grandPlayerEffects?.milkdrop?.active,mix:byId('milkMix').value,preset:byId('milkPreset').value,
   mode:byId('milkMode').value,seconds:Number(byId('milkSeconds').value),beats:Number(byId('milkBeats').value),
   morph:Number(byId('milkMorph').value),order:byId('milkOrder').value};
 const controls={};for(const id of ['fireStyle','shell','bursts','captions','radius','cluster','wordGap','backgroundAudioEngine','bass','mid','treble'])controls[id]=byId(id).value;
 const playlist=queue.entries.filter(item=>item.url&&!item.url.startsWith('blob:')).map(item=>({url:new URL(item.url,document.baseURI).href,name:item.file.name,...(item.coverUrl?{coverUrl:new URL(item.coverUrl,document.baseURI).href}:{})}));
 return{...layout,layout:layout.layout==='classic'?'standard':layout.layout,theme:byId('skin').value,textSize:Number(byId('textSize').value),highlight:byId('highlight').value,lyricPlacement:byId('placement').value,volume:Number(audio.volume.toFixed(2)),muted:audio.muted,loop:audio.loop,ignoreUserConfig:true,autoHide:window.grandMusicPlayerOptions?.autoHide!==false,askToPlayOnLoad:window.grandMusicPlayerOptions?.askToPlayOnLoad===true,startMusicMessage:window.grandMusicPlayerOptions?.startMusicMessage,playlist,visualizations:{milkdrop,enabled:window.grandVisualizationPlacement?.enabled||false,placement:window.grandVisualizationPlacement?.mode||'background',background:state?.background,renderResolution:state?.renderResolution,preset:byId('showPreset').value,controls}};
}
function updateConfiguration(){
 byId('quick-start-code').textContent=window.grandMusicPlayerEmbedCode({layout:'standard',placement:'floating',minimized:false,ignoreUserConfig:true});
 byId('current-config-code').textContent=window.grandMusicPlayerEmbedCode(copiedPlayerOptions());
}
audio.addEventListener('volumechange',updateConfiguration);
for(const name of ['milkdropchange','playerlayoutchange','playerminimizechange','effectschange','playerqueuechange','lyricvisibilitychange'])document.addEventListener(name,updateConfiguration);
document.addEventListener('input',event=>{if(event.target.matches('#skin,#textSize,#highlight'))updateConfiguration()});
document.addEventListener('change',updateConfiguration);
byId('repeat').addEventListener('click',updateConfiguration);window.grandPlayerUI.ready.then(updateConfiguration);
for(const button of document.querySelectorAll('#configuration [data-copy]'))button.addEventListener('click',async()=>{
 updateConfiguration();const code=byId(button.dataset.copy);
 try{await navigator.clipboard.writeText(code.textContent);byId('config-status').textContent='Complete styled player setup copied, including CSS, scripts and settings. Local uploaded files must be selected again on the destination site.';}
 catch{const range=document.createRange();range.selectNodeContents(code);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);byId('config-status').textContent='Code selected. Press Ctrl+C or Command+C to copy.';}
});
