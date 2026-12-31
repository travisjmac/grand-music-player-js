// Show the captured player area without altering the original screenshot files.
(()=>{
 if(window.grandMusicPlayerOptions?.previewOnly)return;
 const gallery=document.querySelector('.layout-options');if(!gallery)return;
 fetch('assets/screenshots/layout-previews.json').then(response=>{if(!response.ok)throw new Error('Preview images unavailable');return response.json()}).then(bounds=>{
  const watched=new WeakSet();
  function update(){for(const button of gallery.querySelectorAll('[data-player-layout]')){const image=button.querySelector('img'),box=button.querySelector('.layout-image'),key=button.dataset.playerLayout==='classic'?'standard':button.dataset.playerLayout,clip=bounds[key];if(!image||!clip||watched.has(image))continue;watched.add(image);
   function fit(){if(!image.naturalWidth)return;const scale=Math.min((box.clientWidth-28)/clip.width,(box.clientHeight-20)/clip.height);Object.assign(image.style,{position:'absolute',width:image.naturalWidth+'px',height:image.naturalHeight+'px',maxWidth:'none',left:box.clientWidth/2-(clip.x+clip.width/2)*scale+'px',top:box.clientHeight/2-(clip.y+clip.height/2)*scale+'px',transformOrigin:'top left',transform:'scale('+scale+')',objectFit:'fill'});}
   image.addEventListener('load',fit);new ResizeObserver(fit).observe(box);fit();
  }}new MutationObserver(update).observe(gallery,{childList:true,subtree:true});update();
 }).catch(()=>{});
})();
