// Only the centered site content receives the readability panel; edges stay clear.
(()=>{
 const content=document.createElement('div');content.id='site-content';
 const nodes=[...document.querySelectorAll('.grand-brand,.music-intro,#layout-banner,#visualization-guide,#configuration')];
 nodes[0]?.before(content);content.append(...nodes);
 const opacity=Number(window.grandMusicPlayerOptions?.contentBackdropOpacity??.8);
 content.style.setProperty('--content-backdrop-opacity',String(Math.max(0,Math.min(1,Number.isFinite(opacity)?opacity:.8))));
})();
