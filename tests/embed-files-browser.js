// The host page lives in its own folder, so any path left relative to it shows up as a request there.
(async()=>{
 const frame=document.querySelector('iframe'),results=document.getElementById('results');let passed=0,failed=0,win,app,texts;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms)),assert=(value,message)=>{if(!value)throw new Error(message)};
 async function until(test,message,limit=6000){const end=performance.now()+limit;while(!test()){if(performance.now()>end)throw new Error(message());await wait(30)}}
 async function check(name,run){const row=document.createElement('li');try{await run();passed++;row.className='pass';row.textContent='PASS: '+name}catch(error){failed++;row.className='fail';row.textContent='FAIL: '+name+' — '+error.message}try{app?.destroy()}catch{}app=null;results.append(row)}
 const root=new URL('../',location.href).href,site=root+'somebody-elses-site/slides/',song=root+'audio/Four-Weeks.mp3';
 // Two ID3v2.3 text frames in front of real audio give the file its own title and artist.
 const frameBytes=(id,text)=>{const body=[0,...text].map((c,i)=>i?c.charCodeAt(0):0);return[...id].map(c=>c.charCodeAt(0)).concat([0,0,0,body.length,0,0],body)};
 const audio=new Uint8Array(await(await fetch(song)).arrayBuffer());
 const strip=audio[0]===73&&audio[1]===68?10+(audio[6]<<21|audio[7]<<14|audio[8]<<7|audio[9]):0,tags=[...frameBytes('TIT2','Did-it-land'),...frameBytes('TPE1','Travis')];
 const tagged=new Blob([new Uint8Array([73,68,51,3,0,0,0,0,0,tags.length,...tags]),audio.subarray(strip,strip+400000)],{type:'audio/mpeg'});
 // replies: end of URL -> response, so missing and odd lyric files need no fixtures on disk.
 async function mount(playlist,{replies={},...options}={}){
  await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc='<!doctype html><html><head><base href="'+site+'"><script>window.errors=[];addEventListener("error",e=>errors.push(e.message));addEventListener("unhandledrejection",e=>errors.push(String(e.reason)))<\/script></head><body><main><p>Host page</p></main><div id="music"></div><script src="'+root+'dist/GrandMusicPlayerUI.js"><\/script></body></html>'});
  win=frame.contentWindow;texts=[];const real=win.fetch.bind(win);
  win.fetch=(input,init)=>{const url=String(input?.url||input);texts.push(url);for(const [end,reply] of Object.entries(replies))if(url.endsWith(end))return Promise.resolve(reply());return real(input,init)};
  app=await win.GrandMusicPlayerUI.mount({target:'#music',playlist,...options});
 }
 const get=id=>app.root.getElementById(id),shown=()=>get('title').textContent;
 const loaded=()=>until(()=>app.audio.src&&app.audio.readyState>=1,()=>'Song did not load: '+shown());
 const reply=(text,type='text/plain')=>()=>new win.Response(text,{headers:{'content-type':type}}),missing=()=>new win.Response('Not found',{status:404}),track=()=>new win.Response(tagged);
 const calm=()=>assert(!win.errors.length,'Errors: '+win.errors.join('; '));
 const requests=()=>win.performance.getEntriesByType('resource').map(entry=>entry.name);
 for(const layout of ['standard','slimline','coverflow'])await check(layout+' asks the host site for nothing and loads no hidden previews',async()=>{
  await mount([{url:song,name:'Song',lyrics:'words'}],{layout});await wait(600);const all=requests(),stray=all.filter(url=>url.startsWith(site));
  assert(!stray.length,'Requested from the host: '+stray.map(url=>url.slice(site.length)).join(', '));
  const previews=all.filter(url=>/screenshots|Logo/.test(url));assert(!previews.length,'Hidden pictures loaded: '+previews.join(', '));calm();
 });
 await check('Cover Flow uses the player\'s own artwork when a song has none',async()=>{await mount([{url:song,name:'Song',lyrics:'words'}]);await app.setLayout('coverflow');await wait(500);const pictures=[...app.root.querySelectorAll('#coverflow img')].map(image=>image.src);assert(pictures.length&&pictures.every(src=>src.startsWith(root)||src.startsWith('blob:')),'Pictures: '+pictures);assert(!requests().some(url=>url.startsWith(site)),'Host was asked for artwork')});
 for(const name of ['Did It Land?','“Quotes” & \'more\' <b>','東京の夜 — Ночь','Vol. 2','AC/DC-Style'])await check('Page title '+name+' wins over the song\'s own tags',async()=>{
  await mount([{url:root+'audio/Did-it-land.mp3',name,lyrics:'words'}],{replies:{'Did-it-land.mp3':track}});await loaded();await until(()=>shown().includes('Travis'),()=>'Shows '+shown());
  assert(shown()===name+' — Travis','Shows '+shown());assert(app.root.querySelector('#playlist li button').textContent===name,'Playlist shows '+app.root.querySelector('#playlist li button').textContent);
  await app.setLayout('coverflow');await wait(200);const now=app.root.querySelector('.now').textContent;assert(now.includes(name),'Cover Flow shows '+now);calm();
 });
 await check('title works like name',async()=>{await mount([{url:root+'audio/Did-it-land.mp3',title:'Did It Land?',lyrics:'words'}],{replies:{'Did-it-land.mp3':track}});await loaded();await until(()=>shown().includes('Travis'),()=>'Shows '+shown());assert(shown()==='Did It Land? — Travis','Shows '+shown())});
 for(const name of [undefined,'Did-it-land.mp3'])await check('Song tags still replace '+(name?'a plain file name':'a missing name'),async()=>{await mount([{url:root+'audio/Did-it-land.mp3',name,lyrics:'words'}],{replies:{'Did-it-land.mp3':track}});await loaded();await until(()=>shown()==='Did-it-land — Travis',()=>'Shows '+shown())});
 await check('An encoded file name is shown as words',async()=>{await mount([{url:root+'audio/%E6%9D%B1%E4%BA%AC%20Night.mp3',lyrics:'words'}],{replies:{'Night.mp3':()=>new win.Response(audio.subarray(strip,strip+400000))}});await loaded();assert(shown()==='東京 Night','Shows '+shown())});
 const words=()=>get('words').textContent;
 await check('A missing .lrc leaves a calm message and the song plays',async()=>{await mount([{url:song,name:'Song'}],{replies:{'.lrc':missing}});await loaded();await wait(300);assert(/^Add an LRC/.test(words()),'Shows '+words());calm()});
 await check('A plain lyric sheet given by the page is shown',async()=>{await mount([{url:song,name:'Song',lyrics:'First plain line\nSecond plain line'}]);await loaded();await until(()=>get('lyricText').value.includes('Second plain line'),()=>'Shows '+get('lyricText').value);assert(!texts.some(url=>url.endsWith('.lrc')),'Still looked for an .lrc file');calm()});
 await check('lyrics: "" means none, so no file is guessed',async()=>{await mount([{url:song,name:'Song',lyrics:''}]);await loaded();await wait(200);assert(!texts.some(url=>url.endsWith('.lrc')),'Guessed '+texts.join(', '));calm()});
 await check('A song address with a query never reads the audio as lyrics',async()=>{await mount([{url:song+'?v=2',name:'Song'}],{replies:{'.lrc?v=2':missing}});await loaded();await wait(300);assert(texts.filter(url=>url.includes('.mp3')).length===1,'Audio requested '+texts.filter(url=>url.includes('.mp3')).length+' times');assert(/^Add an LRC/.test(words()),'Shows '+words().slice(0,40));calm()});
 await check('A website\'s "not found" page is not shown as lyrics',async()=>{await mount([{url:song,name:'Song'}],{replies:{'.lrc':reply('<!doctype html><h1>Page not found</h1>','text/html; charset=utf-8')}});await loaded();await wait(300);assert(/^Add an LRC/.test(words()),'Shows '+words().slice(0,40));calm()});
 document.getElementById('status').textContent=passed+' passed; '+failed+' failed';
})().catch(error=>document.getElementById('status').textContent='ERROR: '+error.message);
