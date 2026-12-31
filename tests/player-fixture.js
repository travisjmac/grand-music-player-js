// Start each real-page fixture from explicit settings rather than the site's
// intentionally minimized, permission-prompting presentation defaults.
window.loadPlayerFixture=async function(frame,options={}) {
  const response=await fetch('../index.html');
  if(!response.ok)throw new Error('Could not load player fixture');
  const defaults={layout:'standard',placement:'floating',minimized:false,askToPlayOnLoad:false,ignoreUserConfig:false,autoHide:true,...options};
  const settings=JSON.stringify(defaults).replace(/</g,'\\u003c');
  const source=(await response.text()).replace('<head>','<head><base href="'+new URL('../',location.href)+'"><script>window.grandMusicPlayerOptions='+settings+';<\/script>');
  await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc=source});
  return frame.contentWindow;
};
