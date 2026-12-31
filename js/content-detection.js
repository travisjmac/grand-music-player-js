// Opt-in, conservative discovery. The detector never wraps or moves host content.
const excludedContent='nav,aside,header,footer,dialog,[popover],[role="navigation"],[role="dialog"],[role="complementary"],grand-music-player,[data-grand-music-player-host]';
const contentSelectors='main,[role="main"],#main-content,#mainContent,#content,#page-content,#site-content,.main-content,.site-content,.page-content,.content-wrapper,.entry-content,.post-content,.content,article';
function visibleContent(element,doc){
 if(element===doc.body||element===doc.documentElement||element.closest(excludedContent)||element.closest('[hidden],[inert],[aria-hidden="true"]'))return false;
 const view=doc.defaultView,rect=element.getBoundingClientRect();
 if(rect.width<180||rect.height<100||rect.right<=0||rect.left>=view.innerWidth)return false;
 for(let node=element;node&&node!==doc.body;node=node.parentElement){
  const style=view.getComputedStyle(node);
  if(style.display==='none'||style.visibility!=='visible'||Number(style.opacity)===0||['fixed','sticky','absolute'].includes(style.position))return false;
 }
 return true;
}
export function detectContentTarget(doc=document){
 const width=doc.defaultView.innerWidth,found=[];
 for(const element of [...doc.querySelectorAll(contentSelectors)].slice(0,128)){
  if(!visibleContent(element,doc))continue;
  const rect=element.getBoundingClientRect(),text=(element.innerText||'').replace(/\s+/g,' ').trim();
  if(text.length<120||element.querySelectorAll('p,h1,h2,h3,table,label,li').length<2)continue;
  // Desktop edges must remain exposed. Mobile content commonly fills its screen.
  if(width>760&&(rect.width>width*.98||rect.left<8||rect.right>width-8))continue;
  if(Math.abs(rect.left+rect.width/2-width/2)>Math.max(48,width*.15))continue;
  const semantic=element.matches('main,[role="main"]'),article=element.matches('article');
  let score=semantic?100:article?72:84;
  score+=Math.min(8,Math.log2(Math.max(1,text.length/120))*2);
  // Prefer the readable article inside a main region that also contains a sidebar.
  if(element.querySelector('aside,[role="complementary"]'))score-=45;
  if(element.querySelector('nav,[role="navigation"]'))score-=8;
  found.push({element,score,reason:semantic?'semantic-main':article?'article':'content-wrapper'});
 }
 found.sort((a,b)=>b.score-a.score);
 const best=found[0];if(!best||best.score<72)return{element:null,reason:'not-found'};
 if(found.some(item=>item!==best&&best.score-item.score<10&&!best.element.contains(item.element)&&!item.element.contains(best.element)))return{element:null,reason:'ambiguous'};
 return{element:best.element,reason:best.reason};
}
export function createContentBackdrop({root,target,opacity=.8,doc=document}){
 const view=doc.defaultView,auto=target==='auto',amount=Number(opacity),alpha=Math.max(0,Math.min(1,Number.isFinite(amount)?amount:.8));
 let selected=null,reason='disabled',saved=null,applied=null,frame=0,timer=0,searched=0,stale=true,wasActive=false,destroyed=false;
 const isActive=()=>root.classList.contains('visualizations-on')&&root.dataset.visualizationPlacement==='background';
 function restore(){
  if(selected&&saved&&selected.style.getPropertyValue('background-color')===applied&&selected.style.getPropertyPriority('background-color')==='important'){
   if(saved.value)selected.style.setProperty('background-color',saved.value,saved.priority);
   else if(saved.shorthand)selected.style.setProperty('background',saved.shorthand,saved.shorthandPriority);
   else selected.style.removeProperty('background-color');
  }
  saved=applied=null;
 }
 function choose(){
  if(auto)return detectContentTarget(doc);
  if(typeof target!=='string'||!target.trim())return{element:null,reason:'disabled'};
  try{const element=doc.querySelector(target);return element&&element!==doc.body&&element!==doc.documentElement&&!element.closest('grand-music-player,[data-grand-music-player-host]')?{element,reason:'explicit'}:{element:null,reason:element?'unsafe-target':'not-found'};}
  catch{return{element:null,reason:'invalid-selector'};}
 }
 // Detection reads the layout of the whole page, so only find() runs it.
 function find(){
  if(timer){view.clearTimeout(timer);timer=0;}
  const next=choose();reason=next.reason;stale=false;searched=view.performance.now();
  if(next.element!==selected){restore();selected=next.element;}
 }
 function apply(){
  wasActive=isActive();
  if(!wasActive||!selected){restore();return;}
  const value=selected.style.getPropertyValue('background-color'),priority=selected.style.getPropertyPriority('background-color');
  if(saved&&value===applied&&priority==='important')return;
  // A shorthand holding a CSS variable has no separate colour to read, so keep it whole.
  saved={value,priority,shorthand:selected.style.getPropertyValue('background'),shorthandPriority:selected.style.getPropertyPriority('background')};selected.style.setProperty('background-color','rgb(8 13 29 / '+alpha+')','important');applied=selected.style.getPropertyValue('background-color');
 }
 function refresh(){
  if(destroyed)return;
  if(frame){view.cancelAnimationFrame(frame);frame=0;}
  find();apply();
 }
 function schedule(){if(!destroyed&&!frame)frame=view.requestAnimationFrame(()=>{frame=0;if(isActive()&&!wasActive)find();apply()});}
 // While off, only note that the page changed. While on, search again at most four times a second.
 function pageChanged(){
  stale=true;if(destroyed||!isActive())return;
  schedule();
  if(!timer)timer=view.setTimeout(()=>{timer=0;if(!destroyed&&isActive()){find();apply();}},Math.max(0,searched+250-view.performance.now()));
 }
 const rootObserver=new view.MutationObserver(schedule);rootObserver.observe(root,{attributes:true,attributeFilter:['class','data-visualization-placement']});
 const pageObserver=new view.MutationObserver(pageChanged);
 if(auto||typeof target==='string')pageObserver.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','id','role']});
 view.addEventListener('resize',pageChanged);root.addEventListener('effectschange',schedule);refresh();
 const current=()=>{if(stale&&!destroyed&&!isActive())find();};
 return{refresh,get target(){current();return selected;},get reason(){current();return reason;},destroy(){destroyed=true;if(frame)view.cancelAnimationFrame(frame);if(timer)view.clearTimeout(timer);rootObserver.disconnect();pageObserver.disconnect();view.removeEventListener('resize',pageChanged);root.removeEventListener('effectschange',schedule);restore();selected=null;}};
}
