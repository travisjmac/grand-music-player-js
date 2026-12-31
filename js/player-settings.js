// Ignore preferences without deleting the visitor's settings, songs or lyric cache.
window.grandPlayerPreferences={
  getItem(key){if(window.grandMusicPlayerOptions?.ignoreUserConfig===true)return null;try{return localStorage.getItem(key)}catch{return null}},
  setItem(key,value){if(window.grandMusicPlayerOptions?.ignoreUserConfig===true)return;try{localStorage.setItem(key,value)}catch{}},
  removeItem(key){if(window.grandMusicPlayerOptions?.ignoreUserConfig===true)return;try{localStorage.removeItem(key)}catch{}}
};
