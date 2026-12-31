// One panel and one set of IDs for every player layout. Mounted synchronously,
// including file:// previews, before the visualization adapter initializes.
function mountVisualizationPanel(){
  const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('../visualization-panel.css?v=player-review-20261231-1',document.currentScript.src).href;document.head.append(link);
  const template=document.createElement('template');template.innerHTML=`<dialog id="visualizationSettings" class="visualization-panel" aria-labelledby="visualizationHeading">
<header class="visualization-titlebar"><h2 id="visualizationHeading">Visualizations</h2><form method="dialog"><button type="submit" aria-label="Close visualization settings">Close</button></form></header>
<div class="visualization-tabs" role="tablist" aria-label="Visualization settings">
<button id="backgroundTab" type="button" role="tab" aria-selected="true" aria-controls="backgroundSettings">Backgrounds</button>
<button id="fireworksTab" type="button" role="tab" aria-selected="false" aria-controls="fireworkSettings" tabindex="-1">Fireworks</button>
<button id="milkdropTab" type="button" role="tab" aria-selected="false" aria-controls="milkdropSettings" tabindex="-1">MilkDrop</button>
</div>
<section id="visuals" aria-label="Visualization controls"><div class="effects">
<section id="backgroundSettings" role="tabpanel" aria-labelledby="backgroundTab">
<label>Audio engine<select id="backgroundAudioEngine"><option value="auto">Auto · share MilkDrop when mixed</option><option value="player">Player · smooth response</option><option value="milkdrop">MilkDrop · shared accents</option></select></label>
<output id="audioEngineStatus" aria-live="polite"></output>
<label>Render resolution<select id="backgroundResolution"><option value="auto">Auto / native resolution</option><option value="320x240">320 × 240 · fit screen ratio</option><option value="640x480">640 × 480 · fit screen ratio</option><option value="800x600">800 × 600 · fit screen ratio</option><option value="1024x768">1024 × 768 · fit screen ratio</option><option value="1280x720">1280 × 720 · fit screen ratio</option><option value="1600x900">1600 × 900 · fit screen ratio</option><option value="1920x1080">1920 × 1080 · fit screen ratio</option></select></label>
<output id="renderResolutionInfo" aria-live="polite"></output>
<label><a href="https://travisjmac.github.io/grand-backgrounds-js/" target="_blank" rel="noopener noreferrer">Grand Backgrounds JS ↗</a>
              <select id="heat">
                <option value="off" selected>Off</option>
                <optgroup label="Presets">
                  <option value="cool">Random · 2 layers (default)</option>
                <option value="mild">Random · 3 layers</option>
                <option value="medium">Random · 4 layers</option>
                <option value="hot">Random · 5 layers</option>
                <option value="insane">Random · 1 layer</option>
                </optgroup>
                <option value="custom" hidden disabled>Custom scene</option>
              </select>
            </label>
<div class="visualization-actions" role="group" aria-label="Background actions"><button id="previousBackground" type="button">Previous shader · [</button><button id="nextBackground" type="button">Next shader · ]</button><button id="randomLayers" type="button">Randomize layers · {</button><button id="cycleLayers" type="button">1 layer · }</button></div>
          <div class="layer-controls">
            <span>Active background layer</span>
            <div class="layer-picker" role="group" aria-label="Select background layer"></div>
            <label>Selected layer shader<select id="layerShader" disabled></select></label>
            <div class="choices layer-appearance">
              <label>Colours<select id="layerPalette" disabled><option value="random" selected>Random</option><option value="ocean">Ocean</option><option value="sunset">Sunset</option><option value="forest">Forest</option><option value="candy">Candy</option><option value="ember">Ember</option><option value="original">Original</option><option value="custom" disabled>Custom colours</option></select></label>
              <label>Blend<select id="layerBlend" disabled><option value="normal">Normal</option><option value="screen">Screen</option><option value="add">Add</option><option value="overlay">Overlay</option><option value="lighten">Lighten</option><option value="multiply">Multiply</option><option value="difference">Difference</option></select></label>
              <label>Transparency <output>0</output><input id="layerTransparency" type="range" min="0" max="100" value="0" disabled></label>
              <label>Morph <output>0</output><input id="layerMorph" type="range" min="0" max="100" value="0" disabled></label>
              <label>Speed <output>18</output><input id="layerSpeed" type="range" min="0" max="100" value="18" disabled></label>
              <label>Density <output>50</output><input id="layerDensity" type="range" min="0" max="100" value="50" disabled></label>
            </div>
            <label>Layer switching<select id="layerSwitch" disabled><option value="hold">Hold this effect</option><option value="timer">Timed</option><option value="beats">On beats</option><option value="both">Timed or on beats</option><option value="moments">Big moments with a time limit</option></select></label>
            <div class="choices layer-intervals">
              <label id="layerEveryLabel">Seconds<input id="layerEvery" type="number" min="3" max="120" value="14" disabled></label>
              <label id="layerBeatsLabel">Beats<input id="layerBeats" type="number" min="1" max="64" value="8" disabled></label>
            </div>
            <output id="layerSchedule"></output>
            <p class="layer-instructions">1–5 selects a layer · Shift + 1–6 presets<br>[ / ] changes the selected shader · ? opens all shortcuts.</p>
          </div>
          <div class="mix">
            <label>Bass <output>60</output><input type="range" id="bass" value="60" aria-label="Bass response"></label>
            <label>Mid <output>30</output><input type="range" id="mid" value="30" aria-label="Mid response"></label>
            <label>Treble <output>20</output><input type="range" id="treble" value="20" aria-label="Treble response"></label>
          </div>
</section>
<section id="milkdropSettings" role="tabpanel" aria-labelledby="milkdropTab" hidden>
<label>Render resolution<select id="milkResolution"></select></label>
<output id="milkPixels"></output>
<p>The selected resolution is the maximum. MilkDrop reduces it automatically when FPS drops and restores it gradually.</p>
<label>Mix<select id="milkMix"><option value="solo">MilkDrop only · Shift+1</option><option value="blend">MilkDrop 10s / one background 10s · Shift+2</option><option value="cycle">MilkDrop 12s / two backgrounds 8s · Shift+3</option></select></label>
<label>MilkDrop preset<select id="milkPreset" disabled></select></label>
<div class="visualization-actions"><button type="button" id="milkRandom" disabled>Random preset</button><button type="button" id="milkStop" disabled>Stop MilkDrop</button></div>
<label>Change presets<select id="milkMode"><option value="manual">Manually</option><option value="timer">On a timer</option><option value="beat">On the beat</option></select></label>
<div class="choices">
<label hidden id="milkSecondsLabel">Seconds between changes<input type="number" id="milkSeconds" min="1" max="600" value="20"></label>
<label hidden id="milkBeatsLabel">Beats between changes<input type="number" id="milkBeats" min="1" max="128" value="8"></label>
<label>Morph duration (seconds)<input type="number" id="milkMorph" min="0" max="30" step=".1" value="2"></label>
<label>Preset order<select id="milkOrder"><option value="random">Random</option><option value="next">In sequence</option></select></label>
</div>
<p id="milkStatus" role="status"></p>
<button id="milkRetry" type="button" hidden>Retry MilkDrop</button>
<p>Shift+2 switches every 10 seconds. Shift+3 shows MilkDrop for 12 seconds and two backgrounds for 8 seconds. Each swap fades for one second, then holds at full brightness. Firework lyrics stay on top. Select a background to switch back.</p>
<p><a href="https://github.com/jberg/butterchurn" target="_blank" rel="noopener">Butterchurn by Jordan Berg</a> · WebGL 2 · <a href="https://github.com/jberg/butterchurn-presets" target="_blank" rel="noopener">Preset pack</a></p>
</section>
<section id="fireworkSettings" role="tabpanel" aria-labelledby="fireworksTab" hidden>
<label>Lyric rendering<select id="lyricRendering"><option value="dissolve">Dissolving firework lyrics</option><option value="standard">Standard lyrics</option><option value="off">Lyrics off</option></select></label>
<label><a href="https://travisjmac.github.io/grand-fireworks-js/" target="_blank" rel="noopener noreferrer">Grand Fireworks JS ↗</a>
              <select id="showPreset">
                <option value="off" selected>Off</option>
                <option value="classy">Cinematic</option>
                <option value="lyrics">Lyrics only</option>
                <option value="slow">Slow Burn</option>
                <option value="beat">Beat Drop</option>
                <option value="show">The Real Show</option>
                <option value="crazy">Crazy</option>
                <option value="insane">Insane · Shift+6</option>
              </select>
            </label>          <div id="tweaks">
            <div class="choices">
              <label>Fireworks style<select id="fireStyle"></select></label>
              <label>Firework shape<select id="shell"><option value="mixed">Mixed</option></select></label>
              <label>Timing<select id="bursts">
                <option value="none">Off</option><option value="auto" selected>Follow song</option>
                <option value="barrage">Continuous barrage</option><option value="1">Every beat</option><option value="2">Every 2 beats</option>
                <option value="4">Every 4 beats</option><option value="8">Every 8 beats</option>
                <option value="timer">Every 8 seconds</option>
              </select></label>
              <label>Text fireworks<select id="captions">
                <option value="both">Title &amp; lyrics</option><option value="title">Title only</option>
                <option value="lyrics">Lyrics only</option><option value="off">Off</option>
              </select></label>
              <label>Burst size <output></output><input type="range" id="radius" min="60" max="360" step="10" value="180"></label>
              <label>Bursts per launch <output></output><input type="range" id="cluster" min="1" max="5" value="1"></label>
              <label>Lyric fireworks timing<select id="wordGap"><option value="every">Every line</option><option value="8">Every 8 seconds</option><option value="16" selected>Every 16 seconds</option><option value="24">Every 24 seconds</option><option value="32">Every 32 seconds</option></select></label>
            </div>
</div>
<button id="grandFinale" type="button" title="Grand Finale with a ten-second cooldown" disabled>Grand Finale</button>
</section>
<p id="performanceNote" role="status"></p><button id="retryQuality" type="button" hidden>Retry full quality</button>
<div class="visualization-actions" role="group" aria-label="Background presets and mixes"><button id="nextVisualization" type="button">Next background preset · /</button><button id="randomVisualization" type="button">Random background mix · Backslash</button></div>
<label class="stageChoice"><input id="fullShow" type="checkbox" disabled> Maximize player</label>
<button id="chooseDisplay" type="button" hidden>Choose full-screen display</button><button id="stopDisplays" type="button" hidden>Close all display windows</button><p id="displayAccessStatus" role="status"></p><p id="effectNote" role="status"></p>
<footer><button hidden id="customize" type="button" aria-expanded="true" aria-controls="tweaks">Customize</button><button id="reset" type="button">Visualizations off</button><button id="preview" type="button">Preview visualizations</button></footer>
</div></section></dialog>`;
  document.body.append(template.content);
  if(!document.getElementById('visualizationHud')){const hud=document.createElement('div');hud.id='visualizationHud';hud.innerHTML='<output id="layerStatus" aria-live="polite">Backgrounds off</output><div class="layer-picker" role="group" aria-label="Select visualizer background layer"></div><p>1–5 select · Shift + 1–6 presets<br>[ / ] shader · ? help</p><output id="layerFeedback" aria-live="polite"></output><span id="fpsStatus"></span>';document.getElementById('effectsWindow').append(hud);}
  const dialog=document.getElementById('visualizationSettings'),sections=['backgrounds','fireworks','milkdrop'],tabs=sections.map(key=>document.getElementById(key==='backgrounds'?'backgroundTab':key+'Tab'));
  let selected='backgrounds',opener,drag;
  function select(section){
    selected=sections.includes(section)?section:'backgrounds';
    document.getElementById('nextVisualization').parentElement.hidden=selected==='milkdrop';
    document.getElementById('preview').hidden=selected==='milkdrop';
    if(selected==='milkdrop')window.grandPlayerEffects?.milkdrop?.start();
    else window.grandPlayerEffects?.milkdrop?.cancelLoad();
    tabs.forEach((tab,index)=>{const on=sections[index]===selected;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;document.getElementById(tab.getAttribute('aria-controls')).hidden=!on;});
  }
  function open(section){if(section)select(section);if(!dialog.open){opener=document.activeElement;dialog.show();}clamp();tabs[sections.indexOf(selected)].focus({preventScroll:true});}
  function close(){if(!dialog.open)return false;dialog.close();return true;}
  tabs.forEach((tab,index)=>{tab.onclick=()=>select(sections[index]);tab.onkeydown=event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;select(sections[next]);tabs[next].focus();}};});
  dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}});
  function clamp(){if(!dialog.open)return;const rect=dialog.getBoundingClientRect();if(dialog.style.left){dialog.style.left=Math.max(6,Math.min(innerWidth-rect.width-6,rect.left))+'px';dialog.style.top=Math.max(6,Math.min(innerHeight-rect.height-6,rect.top))+'px';}}
  const header=dialog.querySelector('header');header.onpointerdown=event=>{if(event.target.closest('button')||event.button!==0)return;const rect=dialog.getBoundingClientRect();drag={x:event.clientX-rect.left,y:event.clientY-rect.top};dialog.style.margin='0';dialog.style.transform='none';dialog.style.left=rect.left+'px';dialog.style.top=rect.top+'px';header.setPointerCapture(event.pointerId);event.preventDefault();};
  header.onpointermove=event=>{if(!drag)return;dialog.style.left=Math.max(6,Math.min(innerWidth-dialog.offsetWidth-6,event.clientX-drag.x))+'px';dialog.style.top=Math.max(6,Math.min(innerHeight-dialog.offsetHeight-6,event.clientY-drag.y))+'px';};header.onpointerup=header.onpointercancel=()=>{drag=null};window.addEventListener('resize',clamp);
  for(const button of document.querySelectorAll('[data-visualization-configure]'))button.onclick=()=>open(button.dataset.visualizationConfigure||undefined);
  return {open,close,select,dialog};
}
window.visualizationPanel=mountVisualizationPanel();
