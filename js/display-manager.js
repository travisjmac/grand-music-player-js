// Created only by the user's All displays action. No audio is sent to a receiver.
function setupDisplayManager({player,visuals,status=()=>{},levels:providedLevels}){
  let channel,timer,windows=[],analyser,bins,waveform,previousEnergy=0,lastBeat=0,lastMenus;
  const stopButton=document.getElementById('stopDisplays');
  function stop(){
    clearInterval(timer);timer=undefined;
    channel?.postMessage({kind:'close'});channel?.close();channel=undefined;
    for(const view of windows)try{if(!view.closed)view.close();}catch{}
    windows=[];if(stopButton)stopButton.hidden=true;
  }
  const allowedKey=key=>[' ','arrowleft','arrowright','arrowup','arrowdown','pageup','pagedown','p','n','m','r','v','l','[',']','/','\\','{','}','1','2','3','4','5','!','@','#','$','%','^','6'].includes(key.toLowerCase());
  function audioLevels(){
    if(!analyser||player.audio.paused)return {bass:0,mid:0,treble:0,level:0,beat:0};
    analyser.getByteFrequencyData(bins);analyser.getFloatTimeDomainData(waveform);
    const spectrum=Array.from({length:64},(_,index)=>{
      const from=Math.floor(index*bins.length/64),to=Math.max(from+1,Math.floor((index+1)*bins.length/64));
      let sum=0;for(let spot=from;spot<to;spot++)sum+=bins[spot];return sum/(to-from)*100/255;
    });
    const hz=analyser.context.sampleRate/analyser.fftSize;
    function band(from,to){const first=Math.min(bins.length-1,Math.floor(from/hz)),last=Math.min(bins.length,Math.max(first+1,Math.ceil(to/hz)));let sum=0;for(let i=first;i<last;i++)sum+=bins[i];return sum/(last-first)*100/255;}
    const bass=band(25,160),mid=band(160,2200),treble=band(2200,11000),level=bass*.35+mid*.5+treble*.15,now=performance.now();
    const beat=bass>35&&bass>previousEnergy+8&&now-lastBeat>250?100:0;
    previousEnergy=bass;if(beat)lastBeat=now;
    return {bass,mid,treble,level,beat,spectrum,waveform:Array.from({length:64},(_,index)=>waveform[Math.floor(index*waveform.length/64)])};
  }
  function send(force=false){
    if(!channel)return;
    windows=windows.filter(view=>!view.closed);
    if(!windows.length){stop();status('All display windows are closed.');return;}
    const state=visuals.displaySnapshot(),menus=state.contextMenu;
    if(!force&&menus===lastMenus)delete state.contextMenu;else lastMenus=menus;
    channel.postMessage({kind:'state',state,audio:providedLevels?.()||audioLevels(),sentAt:Date.now()});
  }
  function start(screens){
    stop();
    if(typeof BroadcastChannel!=='function'){status('Linked display windows are unavailable in this browser.');return;}
    const token=crypto.randomUUID();channel=new BroadcastChannel('grand-player-displays-'+token);
    channel.onmessage=({data})=>{
      if(data?.kind==='ready')send(true);
      else if(data?.kind==='performance')visuals.reportPerformance(data);
      else if(data?.kind==='configure'&&['backgrounds','fireworks'].includes(data.section)){
        document.dispatchEvent(new Event('pointerdown'));window.visualizationPanel?.open(data.section);window.focus();
      }
      else if(data?.kind==='context-action'&&typeof data.id==='string')visuals.runContextAction?.(data.id);
      else if(data?.kind==='key'&&typeof data.key==='string'&&allowedKey(data.key)){
        document.body.dispatchEvent(new KeyboardEvent('keydown',{key:data.key,code:data.code||'',shiftKey:!!data.shiftKey,bubbles:true,cancelable:true}));
      }
    };
    for(const [index,screen]of screens.entries()){
      const url=new URL('visualizer.html',document.baseURI||location.href);url.hash=new URLSearchParams({session:token,screen:String(index)}).toString();
      const features='popup,left='+screen.availLeft+',top='+screen.availTop+',width='+screen.availWidth+',height='+screen.availHeight;
      const view=window.open(url.href,'grand-player-display-'+token+'-'+index,features);
      if(view)windows.push(view);
    }
    if(!windows.length){stop();status('Chrome blocked the display windows. Allow pop-ups for this page, then choose All displays again.');return;}
    // Reuse the player's existing graph; receivers contain no media element.
    analyser=player.getAnalyser();
    if(analyser){bins=new Uint8Array(analyser.frequencyBinCount);waveform=new Float32Array(analyser.fftSize);}
    timer=setInterval(send,100);send();
    if(stopButton)stopButton.hidden=false;
    status(windows.length+' of '+screens.length+' display windows opened.'+(windows.length<screens.length?' Allow pop-ups and retry to open the rest.':' Use Enter fullscreen in any window where Chrome requires a click.'));
  }
  if(stopButton)stopButton.onclick=()=>{stop();status('All display windows closed.');};
  for(const [event,kind]of [['visualizationshell','shell'],['visualizationfinale','finale'],['visualizationtitle','title']])document.addEventListener(event,event=>channel?.postMessage({kind,...event.detail}));
  window.addEventListener('pagehide',stop);
  return {start,stop};
}

// The same explicit display picker is used by Classic and every preview layout.
function setupDisplaySelection(options){
  const manager=setupDisplayManager(options),get=id=>document.getElementById(id),choose=get('chooseDisplay');
  const supported=typeof window.getScreenDetails==='function';
  if(!choose)return manager;choose.hidden=!supported;
  choose.textContent='Open visualizer displays';
  if(!get('displayPicker')){
    const dialog=document.createElement('dialog');dialog.id='displayPicker';dialog.setAttribute('aria-labelledby','displayPickerHeading');
    dialog.innerHTML='<form method="dialog"><button aria-label="Close display picker">Close</button></form><h2 id="displayPickerHeading">Visualizer displays</h2><p>Open a linked visualizer window on one display, or all displays.</p><div id="displayChoices"></div>';
    document.body.append(dialog);
  }
  const dialog=get('displayPicker');document.body.append(dialog);const close=dialog.querySelector('[aria-label="Close display picker"]');close.type='button';close.onclick=()=>dialog.close();dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close();});get('displayPickerHeading').textContent='Visualizer displays';const description=dialog.querySelector('p');if(description)description.textContent='Open a separate visualizer window on one display, or on all displays.';
  const status=options.status||(()=>{});
  async function all(){try{const details=await window.getScreenDetails();manager.start(details.screens);}catch{status('Display access was not granted. Fullscreen on the current display remains available.');}}
  if(supported)window.grandDisplayActions={all,stop:()=>{manager.stop();status('All display windows closed.');}};
  choose.onclick=async()=>{
    choose.disabled=true;
    try{
      const details=await window.getScreenDetails(),choices=get('displayChoices');choices.replaceChildren();status('');
      if(details.screens.length>1){const button=document.createElement('button');button.type='button';button.textContent='All displays · '+details.screens.length+' linked visualizer windows';button.onclick=()=>{get('displayPicker').close();manager.start(details.screens);};choices.append(button);}
      for(const [index,screen]of details.screens.entries()){
        const button=document.createElement('button');button.type='button';button.textContent=(screen.label||'Display '+(index+1))+' · '+screen.width+' × '+screen.height+(screen.isPrimary?' · Primary':'');
        button.onclick=()=>{get('displayPicker').close();manager.start([screen]);};choices.append(button);
      }
      get('displayPicker').showModal();
    }catch{status('Display access was not granted. The player remains available on this page.');}
    finally{choose.disabled=false;}
  };
  return manager;
}
