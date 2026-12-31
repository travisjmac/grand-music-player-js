// All preview skins share this one queue view and their existing audio element.
{
  document.body.dataset.sharedPlaylist='true';
  const globalButton=document.createElement('button');globalButton.type='button';globalButton.textContent='Playlist';globalButton.dataset.playlistToggle='true';document.querySelector('.layout-tools').prepend(globalButton);
  const source=document.createElement('ol');source.setAttribute('aria-label','Playback queue');
  const buttons=[globalButton,...document.querySelectorAll('.normal-list-toggle,.player .list')];
  function anchor(){
    const mode=document.body.dataset.playerLayout||'flow';
    if(mode==='normal'&&document.body.classList.contains('mini-player'))return document.querySelector('.player.floating');
    return mode==='flow'?document.getElementById('flow'):mode==='normal'?document.querySelector('#normal .player'):document.querySelector('.player.'+mode);
  }
  function render(){
    const index=window.inlineTracks.findIndex(track=>audio.src.endsWith('/'+track.url.split('/').pop()));
    source.replaceChildren();
    window.inlineTracks.forEach((track,i)=>{
      const row=document.createElement('li'),button=document.createElement('button'),title=document.createElement('span'),length=document.createElement('small');button.type='button';title.textContent=track.title;length.textContent=fmt(track.seconds);button.append(title,length);
      if(i===index)button.setAttribute('aria-current','true');
      button.onclick=()=>{const controller=layouts.get(document.body.dataset.playerLayout||'flow');controller?.select(i);};
      const options=document.createElement('button');options.type='button';options.className='preview-track-options';options.textContent='⋯';options.setAttribute('aria-label','Options for '+track.title);options.onclick=()=>{window.previewMusic?.showOptions(i,options);};
      row.append(button,options);source.append(row);
    });
  }
  const playlist=createPlaylistPanel({content:source,anchor,buttons,onOpen:render});
  const maximize=document.createElement('button');maximize.type='button';maximize.textContent='Maximize';document.querySelector('.layout-tools').append(maximize);
  window.playerMaximize=setupPlayerMaximize({button:maximize,anchor,media:audio});
  const normalMax=document.querySelector('#normal .maximize');normalMax.onclick=()=>window.playerMaximize.choose();
  const wasMaximized=document.body.classList.contains('max-player');document.body.classList.remove('max-player');if(wasMaximized)window.playerMaximize.set(true);
  for(const type of ['loadstart','loadedmetadata','playing','pause'])audio.addEventListener(type,render);
  document.addEventListener('playerlayoutchange',()=>{render();playlist.refresh();});
  render();
  playlist.render=render;playlist.primary=anchor;
  if(window.grandMusicPlayerOptions?.askToPlayOnLoad===true){
    if(!audio.src){audio.src=window.inlineTracks[0].url;audio.load();}
    window.GrandMusicPlayer.promptOnLoad(audio,{enabled:true,onStart(){if(!active){active=layouts.get(document.body.dataset.playerLayout||'flow');const index=Math.max(0,window.inlineTracks.findIndex(track=>audio.src.endsWith('/'+track.url.split('/').pop())));active.adopt(index,audio.currentTime);}return audio.play();}});
  }
}
