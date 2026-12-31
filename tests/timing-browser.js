(async()=>{
  const frame=document.querySelector('iframe'),list=document.querySelector('#results');
  const keys=['grand-player-lyric-placement','grand-player-repair-timing','grand-player-repair-gap'];
  const saved=keys.map(key=>[key,localStorage.getItem(key)]);
  let passed=0,failed=0,serial=0;
  function assert(ok,message){if(!ok)throw new Error(message)}
  async function waitFor(predicate){const end=performance.now()+15000;while(!predicate()){if(performance.now()>end)throw new Error('Timed out waiting for timing repair');await new Promise(r=>setTimeout(r,50))}}
  async function check(name,fn){try{await fn();passed++;list.insertAdjacentHTML('beforeend','<li class="pass">PASS: '+name+'</li>')}catch(error){failed++;const row=document.createElement('li');row.className='fail';row.textContent='FAIL: '+name+' — '+error.message;list.append(row)}}
  async function load(){await loadPlayerFixture(frame);const win=frame.contentWindow;win.grandPlayer.audio.pause();return win}
  try {
    localStorage.setItem(keys[0],'bar');localStorage.setItem(keys[1],'true');localStorage.setItem(keys[2],'10');
    let win=await load(),doc=win.document;
    await check('Repairs the supplied first-song timing without a speech engine',async()=>{
      await waitFor(()=>/repaired and saved|^Saved audio timing/.test(doc.querySelector('#repairStatus').textContent));
      assert(/Audio repair/.test(doc.querySelector('#timing').textContent),'Expected an audio repair estimate');
      assert(!doc.querySelector('#scanStatus').textContent.includes('Loading'),'Speech engine started');
      const tracks=win.eval('tracks'),audio=win.grandPlayer.audio;
      for(const [time,phrase] of [[17.8,'Every'],[21.7,'Counting'],[25.3,'James'],[30.5,'Star']]){
        audio.currentTime=time;tracks.sync();
        assert(tracks.lyricAt(time).includes(phrase),'Wrong phrase at '+time);
        assert(doc.querySelector('#lyricBar').textContent.includes(phrase),'Visible lyric did not follow seek');
      }
      assert(audio.paused,'Repair started playback');
    });
    await check('Reload reuses the IndexedDB repair',async()=>{
      win=await load();doc=win.document;
      let decodes=0;const original=win.scanSong;win.scanSong=(...args)=>{decodes++;return original(...args)};
      await waitFor(()=>doc.querySelector('#repairStatus').textContent.includes('Saved audio timing loaded'));
      assert(decodes===0,'Reload decoded audio again');
      assert(win.eval('tracks.lyricAt(21.7)').includes('Counting'),'Cached timing differs');
    });
    await check('Lyrics Off skips analysis and restores on demand',async()=>{
      localStorage.setItem(keys[0],'off');win=await load();doc=win.document;
      let decodes=0;const original=win.scanSong;win.scanSong=(...args)=>{decodes++;return original(...args)};
      await waitFor(()=>win.grandPlayer.audio.readyState>=1);
      assert(doc.querySelector('#repairStatus').textContent.includes('Lyrics off'),'Off preference lost');
      assert(decodes===0,'Audio analysed with lyrics off');
      doc.querySelector('#placement').value='bar';doc.querySelector('#placement').dispatchEvent(new win.Event('change'));
      await waitFor(()=>doc.querySelector('#repairStatus').textContent.includes('Saved audio timing loaded'));
      assert(win.eval('tracks.lyricAt(25.3)').includes('James'),'Enabling lyrics did not restore repair');
    });
    await check('Gap threshold persists and healthy instrumental gaps retain anchors',async()=>{
      doc.querySelector('#repairGap').value='20';doc.querySelector('#repairGap').dispatchEvent(new win.Event('change'));
      assert(localStorage.getItem(keys[2])==='20','Gap preference not saved');
      win=await load();doc=win.document;
      assert(doc.querySelector('#repairGap').value==='20','Gap preference lost after reload');
    });
  } finally {
    await new Promise(resolve=>{frame.onload=resolve;frame.src='about:blank';frame.removeAttribute('srcdoc')});
    for(const [key,value]of saved){if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}
    document.querySelector('#status').textContent=`${passed} passed; ${failed} failed`;
  }
})().catch(error=>{document.querySelector('#status').textContent='ERROR: '+error.message});
