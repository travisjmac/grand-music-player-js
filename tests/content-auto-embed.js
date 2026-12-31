(async()=>{
 const results=document.getElementById('results'),content=document.getElementById('reading');let passed=0,failed=0;
 const assert=(ok,message)=>{if(!ok)throw new Error(message)},wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function until(test){const end=performance.now()+4000;while(!test()){if(performance.now()>end)throw new Error('Timed out');await wait(25)}}
 async function check(name,run){const row=document.createElement('li');try{await run();passed++;row.className='pass';row.textContent='PASS: '+name}catch(error){failed++;row.className='fail';row.textContent='FAIL: '+name+' — '+error.message}results.append(row)}
 const original=content.style.cssText,app=await GrandMusicPlayerUI.mount({target:'#music',layout:'slimline',placement:'bottom',autoHide:false,contentTarget:'auto',contentBackdropOpacity:.8});
 await check('Auto selects the host main through the actual UI mount',()=>assert(app.contentTarget===content,'Main was not detected'));
 await check('Enabling real background rendering applies only the 80% content surface',async()=>{app.root.getElementById('effectsToggle').click();app.root.querySelector('[data-visualization-placement="background"]').click();await until(()=>getComputedStyle(content).backgroundColor==='rgba(8, 13, 29, 0.8)');assert(!document.body.style.backgroundColor&&!document.getElementById('sidebar').style.backgroundColor,'Side area was changed');assert(getComputedStyle(content).opacity==='1','Text dimmed');});
 await check('Foreground restores the host styling',async()=>{const select=app.root.getElementById('visualizationPlacement');select.value='foreground';select.dispatchEvent(new Event('change'));await until(()=>content.style.cssText===original)});
 await check('Destroy restores the original content',()=>{app.destroy();assert(content.style.cssText===original,'Content style remains');});
 document.getElementById('status').textContent=passed+' passed; '+failed+' failed';
})().catch(error=>document.getElementById('status').textContent='ERROR: '+error.message);
