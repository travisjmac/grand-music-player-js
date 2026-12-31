// Documentation preview only. Generate code from form values and mount the same options in an isolated frame.
(()=>{
  const get=id=>document.getElementById(id);
  const tabs=document.querySelectorAll('.reference-tabs a');
  function showPage(){
    const section=document.getElementById(location.hash.slice(1));
    const methods=get('methods').contains(section);
    get('methods').hidden=!methods;
    get('settings').hidden=methods;
    for(const link of tabs){
      if(link.hash===(methods?'#methods':'#settings'))link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if(section)section.scrollIntoView();
  }
  window.addEventListener('hashchange',showPage);
  showPage();

  const form=get('guideForm'),layout=get('guideLayout'),position=get('guidePosition');
  const mix=get('guideMix'),mode=get('guideMode'),output=get('guideExample'),status=get('guideStatus');
  const preview=get('guideStage');
  let mounted,request=0;
  window.addEventListener('hashchange',()=>{if(get('settings').hidden&&!preview.hidden)clear();});
  function positions(){
    const choices={standard:['floating','inline','left','right'],slimline:['floating','bottom'],coverflow:['bottom']};
    position.replaceChildren(...choices[layout.value].map(value=>new Option(value[0].toUpperCase()+value.slice(1),value)));
  }
  function read(){
    const value=id=>get(id).value;
    const options={layout:layout.value,placement:position.value,theme:value('guideTheme'),
      volume:Number(value('guideVolume'))/100,ignoreUserConfig:true,askToPlayOnLoad:false};
    const url=value('guideTrack').trim();
    if(url){
      if(!/^https?:\/\//i.test(url))throw Error('Use a full HTTP or HTTPS track URL.');
      const track=new URL(url);
      if(track.username||track.password)throw Error('Use a track URL without embedded credentials.');
      options.playlist=[{url:track.href}];
    }
    const milk=['solo','blend','cycle'].includes(mix.value);
    if(mix.value!=='off'){
      const visuals=options.visualizations={enabled:true,placement:'foreground',preset:milk?'off':mix.value};
      if(milk){
        const config=visuals.milkdrop={enabled:true,mix:mix.value,mode:mode.value,morph:Number(value('guideMorph'))};
        if(mode.value==='timer')config.seconds=Number(value('guideSeconds'));
        if(mode.value==='beat')config.beats=Number(value('guideBeats'));
      }
    }
    return options;
  }
  function message(text,error=false){
    status.textContent=text;
    status.dataset.error=String(error);
  }
  function change(){
    get('guideLevel').textContent=get('guideVolume').value+'%';
    const milk=['solo','blend','cycle'].includes(mix.value);
    get('guideMilk').hidden=!milk;
    for(const id of ['guideSeconds','guideBeats','guideMorph']){
      const field=get(id);
      field.disabled=!milk||(id==='guideSeconds'&&mode.value!=='timer')||(id==='guideBeats'&&mode.value!=='beat');
      field.parentElement.hidden=field.disabled;
    }
    try{
      if(!form.checkValidity())throw Error('Check the highlighted settings before copying.');
      output.textContent=window.grandMusicPlayerEmbedCode(read());
      message('Code updated. Select Test settings to refresh the preview.');
    }catch(error){output.textContent='';message(error.message,true);}
    const copy=output.closest('pre').previousElementSibling;
    if(copy?.classList.contains('guide-copy'))copy.disabled=!output.textContent;
  }
  function clear(){
    request++;
    mounted?.destroy();
    mounted=null;
    preview.hidden=true;
    preview.removeAttribute('srcdoc');
  }
  form.oninput=event=>{if(event.target===layout)positions();change();};
  form.onchange=change;
  get('guideReset').onclick=()=>{clear();form.reset();positions();change();};
  form.onsubmit=async event=>{
    event.preventDefault();
    let options;
    try{options=read();}catch(error){message(error.message,true);return;}
    clear();
    const token=request;
    message('Loading the player…');
    preview.hidden=false;
    const url=new URL('dist/GrandMusicPlayerUI.min.js',document.baseURI);
    const loaded=new Promise(resolve=>{preview.onload=resolve;});
    preview.srcdoc='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#0b1021;color:#dae7ff;font:16px system-ui}main{padding:22px}</style><main id="music"></main><script src="'+url.href+'"><\/script>';
    await loaded;
    if(token!==request)return;
    try{
      const api=preview.contentWindow.GrandMusicPlayerUI;
      if(!api)throw Error('The styled player could not load. Check that the UI bundle is available.');
      const app=await api.mount({...options,target:'#music'});
      if(token!==request){app.destroy();return;}
      mounted=app;
      message('Preview ready. Open Playlist to add a file or press Play for a hosted track.');
    }catch(error){if(token===request)message(error.message,true);}
  };
  positions();
  change();
})();
