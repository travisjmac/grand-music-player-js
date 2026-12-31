// Nested context menus shared by all player layouts and linked displays.
function setupVisualizationMenu({target,actions,ignore=()=>false}){
  let root,origin,levels=[];
  const compact=()=>innerWidth<600||window.matchMedia?.('(pointer:coarse)').matches;
  function entries(){return typeof actions==='function'?actions():actions;}
  function hideFrom(depth){for(let index=levels.length-1;index>=depth;index--){const item=levels.pop();if(item.menu.hidePopover)item.menu.hidePopover();item.menu.remove();if(item.trigger)item.trigger.setAttribute('aria-expanded','false');}if(!levels.length)root=null;else levels[levels.length-1].menu.hidden=false;}
  function announce(){document.dispatchEvent(new CustomEvent('visualizationmenuchange',{detail:{layers:levels.some(item=>!!item.menu.querySelector('[data-action^="layer-"],[data-action^="mix-"]'))}}));}
  function close(restore=false){hideFrom(0);announce();if(restore&&origin?.isConnected)origin.focus({preventScroll:true});}
  function place(menu,x,y){const rect=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(innerWidth-rect.width-8,x))+'px';menu.style.top=Math.max(8,Math.min(innerHeight-rect.height-8,y))+'px';}
  function build(list,depth,trigger,stacked=false){
    hideFrom(depth);
    const menu=document.createElement('div');menu.className='visualization-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label',depth?'Visualization submenu':'Visualization actions');menu.setAttribute('popover','manual');
    (depth&&!stacked?levels[depth-1].menu:document.body).append(menu);levels.push({menu,trigger});if(!depth)root=menu;
    if(stacked){const back=document.createElement('button');back.type='button';back.className='menu-back';back.setAttribute('role','menuitem');back.textContent='‹ Back';back.onclick=event=>{event.stopPropagation();hideFrom(depth);announce();trigger?.focus({preventScroll:true});};menu.append(back);}
    for(const item of list){
      if(item.separator){const divider=document.createElement('div');divider.setAttribute('role','separator');menu.append(divider);continue;}
      const button=document.createElement('button');button.type='button';button.setAttribute('role',item.checked!==undefined?'menuitemcheckbox':'menuitem');
      if(item.id)button.dataset.action=item.id;
      const checked=typeof item.checked==='function'?item.checked():item.checked;
      if(checked!==undefined)button.setAttribute('aria-checked',String(!!checked));
      if(item.icon){const icon=document.createElement('span');icon.className='menu-icon';icon.textContent=item.icon;button.append(icon);}
      const label=document.createElement('span');label.className='menu-label';label.textContent=(checked?'✓ ':'')+(typeof item.label==='function'?item.label():item.label);button.append(label);
      button.disabled=typeof item.disabled==='function'?item.disabled():!!item.disabled;
      const nested=!!(item.items||item.children);
      if(nested){button.setAttribute('aria-haspopup','menu');button.setAttribute('aria-expanded','false');}
      if(item.key||nested){const hint=document.createElement('kbd');hint.textContent=nested?'›':item.key;button.append(hint);}
      function openChild(focus=false){
        if(button.disabled)return;
        const existing=levels[depth+1];if(existing?.trigger===button){if(focus)existing.menu.querySelector('button:not(:disabled)')?.focus({preventScroll:true});return;}
        const children=typeof item.items==='function'?item.items():item.items||item.children||[];
        const stacked=compact(),child=build(children,depth+1,button,stacked),rect=button.getBoundingClientRect(),parentRect=menu.getBoundingClientRect();button.setAttribute('aria-expanded','true');
        if(child.showPopover)child.showPopover();
        const width=child.getBoundingClientRect().width;if(stacked){menu.hidden=true;place(child,parentRect.left,parentRect.top);}else place(child,rect.right+width+8<innerWidth?rect.right+3:rect.left-width-3,rect.top);
        if(focus)child.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
      }
      button.onclick=event=>{event.preventDefault();event.stopPropagation();if(nested)openChild(true);else{close();item.run?.();}};
      button.onpointerenter=event=>{if(event.pointerType!=='mouse'||compact())return;if(nested)openChild();else{hideFrom(depth+1);announce();}};
      button.onkeydown=event=>{if(event.key==='ArrowRight'&&nested){event.preventDefault();event.stopPropagation();openChild(true);}};
      menu.append(button);
    }
    menu.onkeydown=event=>{
      if(event.key==='Escape'||event.key==='ArrowLeft'){
        event.preventDefault();event.stopPropagation();if(depth){const parent=levels[depth]?.trigger;hideFrom(depth);announce();parent?.focus({preventScroll:true});}else close(true);return;
      }
      if(['ArrowUp','ArrowDown','Home','End'].includes(event.key)){
        event.preventDefault();event.stopPropagation();const buttons=[...menu.children].filter(button=>button.tagName==='BUTTON'&&!button.disabled),index=buttons.indexOf(document.activeElement);
        const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[next]?.focus({preventScroll:true});
      }
    };
    announce();return menu;
  }
  function open(event){
    if(event.shiftKey||event.defaultPrevented||ignore(event.target))return;
    event.preventDefault();close();origin=document.activeElement;
    const menu=build(entries(),0,null);if(menu.showPopover)menu.showPopover();
    const bounds=target===document?{left:innerWidth/2,top:innerHeight/2}:target.getBoundingClientRect();place(menu,event.clientX||bounds.left+20,event.clientY||bounds.top+20);
    menu.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  }
  const outside=event=>{if(root&&!levels.some(item=>item.menu.contains(event.target)))close();},resize=()=>{for(const item of levels){if(item.menu.hidden)continue;const rect=item.menu.getBoundingClientRect();place(item.menu,rect.left,rect.top);}};
  target.addEventListener('contextmenu',open);document.addEventListener('pointerdown',outside);window.addEventListener('resize',resize);
  return {get menu(){return root;},close,destroy(){close();target.removeEventListener('contextmenu',open);document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',resize);}};
}
