// The demo and workbench copy the complete styled interface, not the small core.
window.grandMusicPlayerEmbedCode=function(options={},base='https://cdn.jsdelivr.net/gh/travisjmac/grand-music-player-js@v0.2.3/'){
 const safe=JSON.stringify({target:'#music',...options},null,2).replace(/</g,'\\u003c');
 return '<div id="music"></div>\n'+
  '<link rel="preload" as="style" href="'+base+'dist/GrandMusicPlayerUI.css">\n'+
  '<script src="'+base+'dist/GrandMusicPlayerUI.min.js"><\/script>\n'+
  '<script>\nGrandMusicPlayerUI.mount('+safe+').catch(console.error);\n<\/script>';
};
