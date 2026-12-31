import {readFile,writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const html=await read('index.html');
const template=html.slice(html.indexOf('<body>')+6,html.indexOf('<script>window.grandMusicPlayerOptions ||='));
const files=['dist/GrandMusicPlayer.js','js/player-settings.js','js/playlist-panel.js','js/player-maximize.js','js/playlist.js','js/song-analysis.js','js/lyrics.js','js/lyric-repair.js','js/lyric-cache.js','js/transcription.js','js/tracks.js','js/position.js','js/visualization-panel.js','js/visualization-menu.js','js/background-resolution.js','js/milkdrop.js','js/effects.js','js/display-manager.js','js/home.js','js/visualization-placement.js','js/player-panels.js','js/slimline.js','js/player-layouts.js'];
let code=(await Promise.all(files.map(read))).join('\n;\n');
const start=code.indexOf('  const items = [');
const end=code.indexOf('  let current = 0;',start);
if(start<0||end<0)throw new Error('Playlist template changed.');
code=code.slice(0,start)+`  const items=window.grandMusicPlayerOptions.playlist.map(track=>({...track,file:{name:track.name||new URL(track.url).pathname.split('/').pop()||'Track'},timedText:track.lyrics}));\n`+code.slice(end);
const cover=await read('docs/working/mockups/compact-player/coverflow.js'),dock=await read('docs/working/mockups/compact-player/dock.js');
const oldLoader="function loadScript(path){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=path;script.onload=resolve;script.onerror=reject;document.body.append(script);});}";
if(!code.includes(oldLoader))throw new Error('Cover Flow loader changed.');
code=code.replace(oldLoader,"async function loadScript(path){if(path.includes('/coverflow.js'))loadCoverFlow();else if(path.includes('/dock.js'))loadCoverDock();else throw new Error('Unknown player component');}");
code=code.replace("document.getElementById('flow').classList", "document.getElementById('flow').classList");
code=code.replaceAll("'assets/grand-music-player-conductor.png'","assetURL('assets/grand-music-player-conductor.png')");
const wrapper=`function runPlayer(env){\nconst {document,window,location,fetch,assetURL,ResizeObserver,MutationObserver,requestAnimationFrame,cancelAnimationFrame,setTimeout,clearTimeout,setInterval,clearInterval}=env;\nfunction loadCoverFlow(){${cover}\n}\nfunction loadCoverDock(){${dock}\n}\n${code}\nreturn {player,ui:window.grandPlayerUI,visuals,queue};\n}\n`;
const runtime=await read('js/embed-runtime.js');
const detection=(await read('js/content-detection.js')).replace(/^export /gm,'');
const source=`const bundleURL=document.currentScript.src;\nconst playerTemplate=${JSON.stringify(template)};\n${wrapper}\n${detection}\n${runtime}`;
await build({stdin:{contents:source,resolveDir:process.cwd(),sourcefile:'GrandMusicPlayerUI.source.js'},bundle:true,format:'iife',outfile:'dist/GrandMusicPlayerUI.js'});
await build({entryPoints:['dist/GrandMusicPlayerUI.js'],minify:true,outfile:'dist/GrandMusicPlayerUI.min.js'});
const moduleSource=source.replace('const bundleURL=document.currentScript.src;','const bundleURL=import.meta.url;').replace("window.GrandMusicPlayerUI={mount,version:'0.2.3'};","export {mount}; export default {mount,version:'0.2.3'};");
await build({stdin:{contents:moduleSource,resolveDir:process.cwd(),sourcefile:'GrandMusicPlayerUI.module.js'},bundle:true,format:'esm',outfile:'dist/GrandMusicPlayerUI.mjs'});
const styles=['player.css','playlist-panel.css','player-maximize.css','player-layouts.css',...['flow.css','dock.css','fan.css','geometry.css','resting.css'].map(name=>'docs/working/mockups/compact-player/'+name),'slimline.css','visualization-panel.css','visualization-placement.css','player-themes.css'];
let css=(await Promise.all(styles.map(read))).join('\n').replace(/:root/g,'.grand-player-root').replace(/\bbody\b/g,'.grand-player-root');
css+=`\n/* Shadow host integration: site typography, IDs and backgrounds remain isolated. */
:host{display:contents!important}
.grand-player-root{display:contents!important;min-height:0!important;margin:0!important;padding:0!important;background:transparent!important;pointer-events:none;font:13px/1.4 system-ui,sans-serif;color:#f6f7ff}
.grand-player-root #workspace{position:fixed;left:18px;top:18px;z-index:40}
.grand-player-root :is(#workspace>main,.player-dock-panel,#coverflow,dialog,[popover],#revealPlayer,#floatingLyrics){pointer-events:auto}
.grand-player-root #effectsWindow{z-index:-1!important}
.grand-player-root[data-visualization-placement=foreground] #effectsWindow{z-index:20!important}
.grand-player-root.embed-inline #workspace{position:relative!important;inset:auto!important;margin:0!important}
.grand-player-root .layout-previews{display:none!important}
.grand-player-root #coverflow{pointer-events:none}
`;
await writeFile(new URL('../dist/GrandMusicPlayerUI.css',import.meta.url),css);
