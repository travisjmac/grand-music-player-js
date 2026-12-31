// Served locally; exercises the actual demo and existing preview without playing audio.
(async()=>{
  const frame=document.querySelector('iframe'),results=document.querySelector('#results');
  const storageKeys=['grand-player-textSize','grand-player-lyric-placement','grand-player-position','grand-music.demo.resume','grand-music.demo.resume.view'];
  const originalStorage=storageKeys.map(key=>[key,localStorage.getItem(key)]);
  localStorage.setItem('grand-player-lyric-placement','bar');
  localStorage.removeItem('grand-player-position');
  let passed=0,failed=0;
  const assert=(condition,message)=>{if(!condition)throw new Error(message)};
  // Allow the real ResizeObservers to clamp the floating window after viewport
  // and font changes before taking the baseline. Chrome may suspend frames in
  // occluded test views, so retain a bounded timer fallback.
  const settle=()=>new Promise(resolve=>{
    const fallback=setTimeout(resolve,120);
    frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(()=>{clearTimeout(fallback);resolve()}));
  });
  async function waitFor(predicate){
    const deadline=performance.now()+12000;
    while(!predicate()){
      if(performance.now()>deadline)throw new Error('Timed out waiting for player');
      await new Promise(resolve=>setTimeout(resolve,50));
    }
  }
  let loadId=0;
  async function load(url){
    const target=new URL(url,location.href);
    target.searchParams.set('layout-check',String(++loadId));
    await loadPlayerFixture(frame);
    await settle();
    return frame.contentWindow;
  }
  function report(name,error){
    const row=document.createElement('li');row.className=error?'fail':'pass';
    row.textContent=(error?'FAIL: ':'PASS: ')+name+(error?' — '+error.message:'');
    results.append(row);if(error)failed++;else passed++;
  }
  async function test(name,run){try{await run();report(name)}catch(error){report(name,error)}}
  function geometry(doc){
    return ['#lyricBar','#seek','.transport'].flatMap(selector=>{
      const rect=doc.querySelector(selector).getBoundingClientRect();
      return [rect.x,rect.y,rect.width,rect.height];
    });
  }
  frame.style.width='1100px';
  const win=await load('../index.html'),doc=win.document,audio=win.grandPlayer.audio;
  audio.pause();
  await waitFor(()=>audio.readyState>=1);
  // Top-level const bindings intentionally remain private in production.
  const tracks=win.eval('tracks');
  const file=new win.File(['layout fixture'],'layout.wav',{type:'audio/wav'});
  function lyrics(text){tracks.select({file,saved:{file,key:'layout-fixture',lyrics:text}})}
  const source='WEBVTT\n\n00:01.000 --> 00:02.000\nShort test cue.\n\n00:05.000 --> 00:08.000\n'+
    'A deliberately long layout test sentence that wraps across several lines inside the reserved lyric area. '.repeat(4);
  for(const width of [1100,390])for(const size of ['90','135']){
    await test(`Stable empty, short, wrapped and gap geometry at ${width}px / ${size}%`,async()=>{
      frame.style.width=width+'px';
      doc.getElementById('textSize').value=size;
      doc.getElementById('textSize').dispatchEvent(new win.Event('input'));
      lyrics('');await settle();
      const initial=geometry(doc);
      assert(!doc.getElementById('lyricBar').hidden,'Empty bar collapsed');
      lyrics(source);
      for(const time of [0,1.5,3,5.5,10]){
        audio.currentTime=time;tracks.sync();await settle();
        const actual=geometry(doc);
        assert(actual.every((value,i)=>Math.abs(value-initial[i])<.5),'Slider or controls shifted at '+time+'s: '+JSON.stringify({initial,actual}));
        if(time===5.5)assert(doc.getElementById('lyricBar').scrollHeight>doc.getElementById('lyricBar').clientHeight,'Long cue did not exercise overflow');
      }
      lyrics('');await settle();
      assert(geometry(doc).every((value,i)=>Math.abs(value-initial[i])<.5),'Removing lyrics shifted controls');
    });
  }
  await test('Other lyric placements and minimized transport release the slot',async()=>{
    const placement=doc.getElementById('placement');
    for(const value of ['tab','window']){
      placement.value=value;placement.dispatchEvent(new win.Event('change'));await settle();
      assert(doc.getElementById('lyricBar').hidden,'Bar remained visible in '+value);
    }
    placement.value='bar';placement.dispatchEvent(new win.Event('change'));
    doc.getElementById('mini').click();await settle();
    assert(win.getComputedStyle(doc.getElementById('lyricBar')).display==='none','Minimized bar remained visible');
    assert(doc.getElementById('seek').getBoundingClientRect().width>0,'Minimized seek disappeared');
    doc.getElementById('mini').click();
  });
  await test('Cover playback and artwork upload route to separate actions',()=>{
    let plays=0,uploads=0;
    const play=doc.getElementById('play'),input=doc.getElementById('art');
    const originalPlay=play.onclick,originalClick=input.click;
    play.onclick=()=>plays++;input.click=()=>uploads++;
    try{
      doc.getElementById('cover').click();
      assert(plays===1&&uploads===0,'Cover did not route exclusively to playback');
      doc.getElementById('uploadArt').click();
      assert(plays===1&&uploads===1,'Upload changed playback');
      doc.getElementById('chooseArt').click();assert(uploads===2,'Appearance upload stopped working');
    }finally{play.onclick=originalPlay;input.click=originalClick}
  });
  await test('Classic and original Cover Flow switch on the main page and preserve playback',async()=>{
    const original=win.grandPlayer.audio,initialUrl=win.location.href;
    for(const layout of ['classic','coverflow']){await win.grandPlayerUI.setLayout(layout);await waitFor(()=>doc.body.dataset.playerLayout===layout);await new Promise(resolve=>setTimeout(resolve,400));assert(win.grandPlayer.audio===original&&win.location.href===initialUrl,'Layout changed player or page');assert(doc.querySelectorAll('#player').length===1,'Duplicate player');assert(!doc.querySelector('[data-player-layout="compact"]'),'Compact is exposed');}
  });
  await test('Layout restrictions and inline/floating placement are configurable',async()=>{
    win.grandPlayerUI.configure({allowedLayouts:['classic'],layout:'classic'});assert(doc.querySelectorAll('.layout-options button').length===1,'Allowed layouts ignored');assert(await win.grandPlayerUI.setLayout('widget')===false,'Disallowed layout accepted');win.grandPlayerUI.setPlacement('inline');assert(win.getComputedStyle(doc.getElementById('workspace')).position==='relative','Inline still floats');win.grandPlayerUI.setPlacement('floating');assert(win.getComputedStyle(doc.getElementById('workspace')).position==='fixed','Floating remains inline');win.grandPlayerUI.configure({allowedLayouts:['classic','coverflow'],layout:'classic'});
  });
  await new Promise(resolve=>{frame.onload=resolve;frame.src='about:blank';frame.removeAttribute('srcdoc')});  for(const [key,value] of originalStorage){
    if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);
  }
  document.querySelector('#status').textContent=`${passed} passed; ${failed} failed`;
})().catch(error=>{document.querySelector('#status').textContent='ERROR: '+error.message});
