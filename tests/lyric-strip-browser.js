(async()=>{
 const frame=document.querySelector('iframe'),results=document.getElementById('results');let passed=0,failed=0;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms)),assert=(ok,message)=>{if(!ok)throw new Error(message)};
 async function until(test){const end=performance.now()+15000;while(!test()){if(performance.now()>end)throw new Error('Player not ready');await wait(50)}}
 async function check(name,run){const row=document.createElement('li');try{await run();passed++;row.className='pass';row.textContent='PASS: '+name}catch(error){failed++;row.className='fail';row.textContent='FAIL: '+name+' — '+error.message}results.append(row)}
 const win=await loadPlayerFixture(frame,{ignoreUserConfig:true,autoHide:false,previewOnly:true});await until(()=>win.grandPlayer&&win.grandPlayer.audio.readyState>=1);
 const doc=win.document,tracks=win.eval('tracks'),audio=win.grandPlayer.audio,bar=doc.getElementById('lyricBar');audio.pause();
 doc.getElementById('placement').value='bar';doc.getElementById('placement').dispatchEvent(new win.Event('change'));
 const file=new win.File(['alignment fixture'],'alignment.wav',{type:'audio/wav'});
 function cue(text){tracks.select({file,saved:{file,key:'alignment-fixture',lyrics:'WEBVTT\n\n00:01.000 --> 00:08.000\n'+text}});audio.currentTime=2;tracks.sync()}
 for(const width of [1100,390])await check('Short and wrapped lyrics fill a stable, centered strip at '+width+'px',async()=>{
  frame.style.width=width+'px';await wait(180);cue('A short lyric');await wait(180);
  const row=bar.querySelector('.current'),box=bar.getBoundingClientRect(),text=row.getBoundingClientRect(),seek=doc.getElementById('seek').getBoundingClientRect();
  assert(Math.abs((text.top+text.bottom)/2-(box.top+box.bottom)/2)<1.5,'Short cue is aligned to the top');
  cue('These words form a longer sentence that should wrap naturally over more than one line');await wait(180);
  const wrapped=bar.querySelector('.current'),wrappedBox=wrapped.getBoundingClientRect();
  assert(wrappedBox.height>parseFloat(win.getComputedStyle(wrapped).lineHeight)*1.7,'Cue did not wrap');
  assert(bar.getBoundingClientRect().height===box.height&&Math.abs(doc.getElementById('seek').getBoundingClientRect().top-seek.top)<.5,'Progress bar moved');
  const spans=[...wrapped.children],first=spans[0].getBoundingClientRect();assert(first.top>=box.top-1,'First line is clipped');
  audio.currentTime=8.5;tracks.sync();assert(!bar.textContent,'Cue persists into the gap');assert(bar.getBoundingClientRect().height===box.height,'Empty strip collapsed');
 });
 await check('Cover image cannot start a native drag or intercept the parent control',()=>{const image=doc.querySelector('#cover img');assert(!image.draggable,'Native image dragging is enabled');assert(win.getComputedStyle(image).pointerEvents==='none','Image intercepts cover interactions');});
 document.getElementById('status').textContent=passed+' passed; '+failed+' failed';
})().catch(error=>document.getElementById('status').textContent='ERROR: '+error.message);
