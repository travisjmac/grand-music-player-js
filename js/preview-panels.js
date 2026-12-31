// Shared panel adapters for the five preview skins, using their single audio.
{
  const playlist=window.grandPlaylistPanel,primary=playlist.primary,tools=document.querySelector('.layout-tools');
  const createButton=(label,run)=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=run;return button;};
  const currentIndex=()=>Math.max(0,window.inlineTracks.findIndex(track=>audio.src.endsWith('/'+track.url.split('/').pop())));
  const select=index=>layouts.get(document.body.dataset.playerLayout||'flow')?.select(index);
  const toolbar=playlist.panel.querySelector('.playlist-toolbar');toolbar.hidden=false;
  const input=document.createElement('input');input.type='file';input.multiple=true;input.accept='audio/*,.mp3,.wav,.lrc,.txt';input.hidden=true;input.className='preview-music-picker';document.body.append(input);
  const art=document.createElement('input');art.type='file';art.accept='image/png,image/jpeg,image/webp';art.hidden=true;art.className='preview-cover-picker';document.body.append(art);
  const urls=new Set();let adding=false,coverIndex=0;
  function pick(append){adding=append;input.click();}
  function appendTrack(track){const index=window.inlineTracks.length;track.lines ||= [];window.inlineTracks.push(track);songs.push([track.title,track.url.split('/').pop().replace(/\.mp3$/i,''),'png',track.seconds]);layouts.get('flow').addTrack(index);playlist.render();return index;}
  function parseLines(text){return text.trim().split(/\r?\n/).map(line=>{const parts=[...line.matchAll(/<(\d+):(\d+\.\d+)>([^<]*)/g)].map(match=>({at:Number(match[1])*60+Number(match[2]),word:match[3]}));return parts.length>1?{end:parts.pop().at,parts}:null;}).filter(Boolean);}
  input.onchange=async()=>{
    const files=[...input.files];input.value='';const sidecars=new Map();for(const file of files)if(/\.(lrc|txt)$/i.test(file.name))sidecars.set(file.name.replace(/\.[^.]+$/,'').toLowerCase(),await file.text());
    let first;for(const file of files.filter(file=>!(/\.(lrc|txt)$/i.test(file.name)))){const url=URL.createObjectURL(file);urls.add(url);const lrc=sidecars.get(file.name.replace(/\.[^.]+$/,'').toLowerCase())||'';const index=appendTrack({title:file.name.replace(/\.[^.]+$/,''),url,cover:'../../../../assets/grand-music-player-conductor.png',seconds:0,lrc,lines:parseLines(lrc),file});first??=index;}
    if(first!==undefined&&(!adding||!audio.src))select(first);
  };
  const open=createButton('Open',()=>pick(false)),add=createButton('Add',()=>pick(true)),save=createButton('Save',saveCurrent),repeat=createButton('Repeat',()=>{audio.loop=!audio.loop;repeat.setAttribute('aria-pressed',String(audio.loop));});
  for(const [button,label]of [[open,'Open files'],[add,'Add tracks'],[save,'Save track offline'],[repeat,'Repeat track']]){button.title=label;button.setAttribute('aria-label',label);toolbar.append(button);}repeat.setAttribute('aria-pressed',String(audio.loop));
  for(const button of document.querySelectorAll('.normal-repeat,.inline .repeat'))button.onclick=()=>{repeat.click();button.setAttribute('aria-pressed',String(audio.loop));};
  const lyricsContent=document.createElement('div');lyricsContent.className='effects';lyricsContent.innerHTML='<label>Display lyrics<select class="preview-lyric-display"><option value="off">Off</option><option value="bar">Player</option><option value="stage">Visualization</option></select></label><textarea readonly aria-label="Song lyrics"></textarea>';
  const lyricButton=createButton('Lyrics'),savedButton=createButton('Saved tracks');tools.append(lyricButton,savedButton);
  const candidates=()=>[primary(),...Object.values(window.grandPlayerPanels).filter(item=>item.visible).map(item=>item.panel)];
  const lyrics=createDockablePanel({id:'lyricsPanel',title:'Lyrics',priority:2,content:lyricsContent,anchor:()=>playerPanelAnchor(primary,2),anchors:candidates,edges:['bottom','left'],buttons:[lyricButton]});
  const savedContent=document.createElement('div');savedContent.className='effects';const savedStatus=document.createElement('p');savedStatus.setAttribute('role','status');const savedList=document.createElement('ol');savedContent.append(savedStatus,savedList);
  const saved=createDockablePanel({id:'savedTracksPanel',title:'Saved tracks',priority:3,defaultDock:'free',content:savedContent,anchor:()=>playerPanelAnchor(primary,3),anchors:candidates,edges:['bottom','left','right'],buttons:[savedButton],onOpen:listSaved});
  function refreshLyrics(){const track=window.inlineTracks[currentIndex()];lyricsContent.querySelector('textarea').value=(track.lrc||'').replace(/(?:\[|<)(?:\d+:)?\d+:\d+(?:[.,]\d+)?(?:\]|>)/g,'').trim()||'No lyrics available for this song.';lyricsContent.querySelector('select').value=document.getElementById('placement').value;}
  lyricsContent.querySelector('select').onchange=event=>{const placement=document.getElementById('placement');placement.value=event.target.value;placement.dispatchEvent(new Event('change'));};
  document.getElementById('placement').addEventListener('change',refreshLyrics);
  async function storage(mode,run){const db=await openPlayerDatabase();return new Promise((resolve,reject)=>{const tx=db.transaction('songs',mode),request=run(tx.objectStore('songs'));tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(tx.error);});}
  function savedCover(record){if(!record.cover)return '../../../../assets/grand-music-player-conductor.png';const url=URL.createObjectURL(record.cover);urls.add(url);return url;}
  async function listSaved(){try{const records=await storage('readonly',store=>store.getAll());savedList.replaceChildren();savedStatus.textContent=records.length?records.length+' saved tracks':'No saved tracks yet.';for(const record of records){const row=document.createElement('li'),load=createButton(record.songTitle||record.file.name,()=>{const url=URL.createObjectURL(record.file);urls.add(url);select(appendTrack({title:record.songTitle||record.file.name.replace(/\.[^.]+$/,''),url,cover:savedCover(record),seconds:0,lrc:record.lyrics||'',lines:parseLines(record.lyrics||''),file:record.file}));}),remove=createButton('Remove',async()=>{try{await storage('readwrite',store=>store.delete(record.key));listSaved();}catch{savedStatus.textContent='Could not remove this copy.';}});row.append(load,remove);savedList.append(row);}}catch{savedStatus.textContent='Browser storage is unavailable.';}}
  async function saveCurrent(){const track=window.inlineTracks[currentIndex()];save.disabled=true;try{const file=track.file||new File([await fetch(track.url).then(response=>{if(!response.ok)throw new Error();return response.blob();})],track.url.split('/').pop(),{type:'audio/mpeg',lastModified:0});await storage('readwrite',store=>store.put({key:file.name+':'+file.size+':'+file.lastModified,file,lyrics:track.lrc||'',songTitle:track.title,cover:track.artFile||null}));savedStatus.textContent='Saved in this browser.';saved.open();await listSaved();}catch{savedStatus.textContent='Could not save. Check browser storage space.';saved.open();}finally{save.disabled=false;}}
  function updateCover(index=currentIndex()){coverIndex=index;art.click();}
  function applyCover(index,url){const track=window.inlineTracks[index];track.originalCover??=track.cover;track.cover=url;for(const card of document.querySelectorAll('#flow .shelf>button'))if(card.getAttribute('aria-label')==='Play '+track.title)card.querySelector('img').src=url;if(index===currentIndex()&&active)active.adopt(index,audio.currentTime);playlist.render();}
  art.onchange=()=>{const file=art.files[0];art.value='';if(!file)return;const url=URL.createObjectURL(file);urls.add(url);window.inlineTracks[coverIndex].artFile=file;applyCover(coverIndex,url);};
  function resetCover(index=currentIndex()){const track=window.inlineTracks[index];if(track.originalCover){track.artFile=null;applyCover(index,track.originalCover);}}
  let menuIndex=0,menuTrigger;
  const trackMenu=setupVisualizationMenu({target:document,ignore:target=>!target.closest('.preview-track-options'),actions:()=>[
    {id:'track-play',label:'Play',run:()=>select(menuIndex)},
    {id:'track-update-cover',label:'Update cover art…',run:()=>updateCover(menuIndex)},
    {id:'track-reset-cover',label:'Reset cover art',run:()=>resetCover(menuIndex)},
    {id:'track-view-lyrics',label:'View lyrics',run:()=>{lyrics.open();lyricsContent.querySelector('textarea').value=(window.inlineTracks[menuIndex].lrc||'').replace(/(?:\[|<)(?:\d+:)?\d+:\d+(?:[.,]\d+)?(?:\]|>)/g,'').trim();}}
  ]});
  window.previewMusic={showOptions(index,button){menuIndex=index;menuTrigger=button;const rect=button.getBoundingClientRect();button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:rect.left,clientY:rect.bottom}));},pick,updateCover,resetCover};
  for(const target of document.querySelectorAll('.normal-cover-play,.player>img.art')){
    target.addEventListener('contextmenu',event=>event.stopPropagation());setupVisualizationMenu({target,actions:()=>[
      {id:'cover-play',label:audio.paused?'Play':'Pause',run:()=>{const mode=document.body.dataset.playerLayout||'flow';document.querySelector(mode==='flow'?'#flow .toggle':mode==='normal'?'#normal .play':'.player.'+mode+' .play').click();}},
      {id:'cover-open',label:'Open music…',run:()=>pick(false)},{id:'cover-add',label:'Add music…',run:()=>pick(true)},
      {id:'cover-update',label:'Update cover art…',run:()=>updateCover()},{id:'cover-reset',label:'Reset cover art',run:()=>resetCover()}
    ]});
  }
  let flowContextIndex=0;const flow=document.getElementById('flow');flow.addEventListener('contextmenu',event=>{const sleeve=event.target.closest('.sleeve');if(!sleeve)return;event.stopPropagation();flowContextIndex=Number(sleeve.closest('[data-song-index]')?.dataset.songIndex)||0;});
  setupVisualizationMenu({target:flow,ignore:target=>!target.closest('.sleeve'),actions:()=>[
    {id:'cover-play',label:'Play this song',run:()=>select(flowContextIndex)},
    {id:'cover-open',label:'Open music…',run:()=>pick(false)},{id:'cover-add',label:'Add music…',run:()=>pick(true)},
    {id:'cover-update',label:'Update cover art…',run:()=>updateCover(flowContextIndex)},{id:'cover-reset',label:'Reset cover art',run:()=>resetCover(flowContextIndex)}
  ]});
  document.querySelector('.normal-upload').hidden=true;
  const visual=document.querySelector('.normal .visual-switch');if(visual){visual.classList.add('icon-visualization-toggle');visual.title='Toggle visualizations';visual.querySelector('input').setAttribute('aria-label','Toggle visualizations');const mark=document.createElement('span');mark.textContent='∿';mark.setAttribute('aria-hidden','true');visual.replaceChildren(visual.querySelector('input'),mark);document.querySelector('.normal .n-controls').append(visual);}
  audio.addEventListener('loadedmetadata',()=>{const index=currentIndex(),track=window.inlineTracks[index];if(track.file&&Number.isFinite(audio.duration)){track.seconds=audio.duration;songs[index][3]=audio.duration;active?.adopt(index,audio.currentTime);}refreshLyrics();});
  document.addEventListener('playerlayoutchange',refreshLyrics);refreshLyrics();
  window.addEventListener('pagehide',event=>{if(!event.persisted)for(const url of urls)URL.revokeObjectURL(url);});
}
