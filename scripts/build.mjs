import {readFile,writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
const source=await readFile(new URL('../dist/GrandMusicPlayer.js',import.meta.url),'utf8');
const module=source.replace('window.GrandMusicPlayer =','const GrandMusicPlayer =').replaceAll('window.GrandMusicPlayer','GrandMusicPlayer')+'\nexport {GrandMusicPlayer};\nexport default GrandMusicPlayer;\n';
await writeFile(new URL('../dist/GrandMusicPlayer.mjs',import.meta.url),module);
await build({entryPoints:['dist/GrandMusicPlayer.js'],minify:true,outfile:'dist/GrandMusicPlayer.min.js'});
await build({entryPoints:['dist/GrandMusicPlayer.mjs'],format:'esm',minify:true,outfile:'dist/GrandMusicPlayer.min.mjs'});
await import('./build-ui.mjs');
