// Page placement is independent of the player layout and window docking.
(()=>{
  const view=document.getElementById('effectsWindow'),stage=document.getElementById('stage');
  document.body.append(view);
  const top=document.createElement('div');top.id='visualizationForeground';top.hidden=true;document.body.append(top);
  const lifted=['sparks','showLine','visualizationHud'].map(id=>document.getElementById(id));
  top.append(...lifted);
  const picker=document.createElement('dialog');picker.id='visualizationPlacementPicker';picker.className='visualization-placement-picker';picker.setAttribute('aria-labelledby','visualizationPlacementHeading');
  picker.innerHTML='<h2 id="visualizationPlacementHeading">Where should visualizations appear?</h2><p>Firework lyrics stay above the page in either mode.</p><div><button type="button" data-visualization-placement="background"><strong>Page background</strong><span>Behind your page content</span></button><button type="button" data-visualization-placement="foreground"><strong>Foreground</strong><span>In front of your page content</span></button></div><button type="button" class="cancel-placement">Cancel</button>';
  document.body.append(picker);
  const label=document.createElement('label');label.className='visualization-placement-choice';label.innerHTML='Visualization placement<select id="visualizationPlacement"><option value="background">Page background · lyrics above content</option><option value="foreground">Foreground</option></select>';
  document.querySelector('.visualization-tabs').after(label);const select=label.querySelector('select');
  const fixed=window.grandMusicPlayerOptions?.visualizationPlacement;let mode=null,last='background',wasOn=false,pending=false,busy=false,applied='off';
  function apply(){
    if(busy)return;busy=true;
    try{
      const ready=wasOn&&!pending&&!!mode;
      document.body.classList.toggle('visualizations-on',ready);
      if(ready){document.body.dataset.visualizationPlacement=mode;if(view.parentElement!==document.body)document.body.append(view);view.hidden=false;top.hidden=false;select.value=mode;}
      else{view.hidden=true;top.hidden=true;}
      const next=ready?mode:'off';if(next!==applied){applied=next;window.grandPlayerEffects?.scope();document.dispatchEvent(new Event('lyricdisplayrefresh'));}
    }finally{busy=false;}
  }
  function choose(value){if(!['background','foreground'].includes(value))return;mode=last=value;pending=false;if(picker.open)picker.close();apply();}
  function cancel(){pending=false;if(picker.open)picker.close();window.grandPlayerEffects.off();}
  for(const button of picker.querySelectorAll('[data-visualization-placement]'))button.onclick=()=>choose(button.dataset.visualizationPlacement);
  picker.querySelector('.cancel-placement').onclick=cancel;picker.addEventListener('cancel',event=>{event.preventDefault();cancel();});
  select.onchange=()=>{last=select.value;if(wasOn)choose(last);};
  function update(){
    const on=!stage.hidden;
    if(!on){wasOn=false;mode=null;pending=false;if(picker.open)picker.close();apply();return;}
    if(!wasOn){wasOn=true;if(['background','foreground'].includes(fixed)){choose(fixed);return;}pending=true;select.value=last;apply();picker.showModal();return;}
    apply();
  }
  const hud=document.getElementById('visualizationHud'),settings=document.getElementById('visualizationSettings'),backgroundTab=document.getElementById('backgroundTab');let menuEditing=false,shortcutUntil=0,shortcutTimer;
  function hudState(){const editing=settings.open&&backgroundTab.getAttribute('aria-selected')==='true'||menuEditing||Date.now()<shortcutUntil;document.body.classList.toggle('configuring-layers',editing);hud.inert=!editing;hud.setAttribute('aria-hidden',String(!editing));}
  new MutationObserver(hudState).observe(settings,{attributes:true,attributeFilter:['open']});new MutationObserver(hudState).observe(backgroundTab,{attributes:true,attributeFilter:['aria-selected']});
  document.addEventListener('visualizationmenuchange',event=>{menuEditing=!!event.detail.layers;hudState();});
  document.addEventListener('keydown',event=>{if(!event.defaultPrevented||event.target.closest?.('input,textarea,select,[contenteditable=true]')||!wasOn)return;const layerKey=/^[1-5\[\]{}]$/.test(event.key)||event.shiftKey&&/^Digit[1-6]$/.test(event.code);if(layerKey){shortcutUntil=Date.now()+2500;clearTimeout(shortcutTimer);shortcutTimer=setTimeout(hudState,2600);hudState();}});hudState();
  document.addEventListener('effectschange',update);document.addEventListener('playerlayoutchange',apply);
  window.grandVisualizationPlacement={choose,cancel,get enabled(){return wasOn&&!pending&&!!mode;},get mode(){return mode;},get pending(){return pending;}};
})();
