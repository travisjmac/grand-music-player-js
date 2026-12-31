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
const panels={dark:[8,13,29],light:[247,249,253]},colours=new Map();let paint;
// Read any CSS colour, including oklch() and color(), as red, green, blue and alpha.
function readColour(value){
 if(!colours.has(value)){
  if(!paint){const canvas=document.createElement('canvas');canvas.width=canvas.height=1;paint=canvas.getContext('2d',{willReadFrequently:true});}
  if(colours.size>500)colours.clear();
  paint.clearRect(0,0,1,1);paint.fillStyle='#000';paint.fillStyle=value;paint.fillRect(0,0,1,1);colours.set(value,[...paint.getImageData(0,0,1,1).data]);
 }
 return colours.get(value);
}
const over=(top,alpha,under)=>under.map((value,index)=>top[index]*alpha+value*(1-alpha));
function contrast(one,two){
 const [a,b]=[one,two].map(colour=>{const [r,g,b]=colour.map(value=>(value/=255)<=.04045?value/12.92:((value+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;});
 return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
// Text colours stay as the site made them. The panel turns light only when at least
// 80% of the words need it; mixed, mid-grey or missing text keeps the dark panel.
export function panelTone(element,alpha=.8){
 const doc=element.ownerDocument,view=doc.defaultView,walker=doc.createTreeWalker(element,view.NodeFilter.SHOW_TEXT);
 // Judge each panel with the least helpful visuals showing through it.
 const dark=over(panels.dark,alpha,[255,255,255]),light=over(panels.light,alpha,[0,0,0]);
 let node,seen=0,all=0,needLight=0;
 while(seen<400&&(node=walker.nextNode())){
  const letters=node.data.replace(/\s+/g,'').length,parent=node.parentElement;
  if(!letters||!parent||parent.closest('script,style,noscript,template,grand-music-player'))continue;
  seen++;
  const style=view.getComputedStyle(parent);
  if(style.visibility!=='visible'||!parent.getClientRects().length)continue;
  // Words on their own solid surface, such as a button or code block, do not rely on the panel.
  let surface=parent,own=false;
  while(surface&&surface!==element&&!own){own=readColour(view.getComputedStyle(surface).backgroundColor)[3]>200;surface=surface.parentElement;}
  if(own)continue;
  const [r,g,b,a]=readColour(style.color),text=[r,g,b],opacity=a/255;
  const onLight=contrast(over(text,opacity,light),light),onDark=contrast(over(text,opacity,dark),dark);
  all+=letters;if(onLight>=4.5&&onLight>onDark)needLight+=letters;
 }
 return all&&needLight/all>=.8?'light':'dark';
}
export function createContentBackdrop({root,target,opacity=.8,doc=document}){
 const view=doc.defaultView,auto=target==='auto',amount=Number(opacity),alpha=Math.max(0,Math.min(1,Number.isFinite(amount)?amount:.8));
 let selected=null,reason='disabled',tone='dark',saved=null,applied=null,appliedTone=null,frame=0,timer=0,searched=0,stale=true,wasActive=false,destroyed=false;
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
  tone=selected?panelTone(selected,alpha):'dark';
 }
 function apply(){
  wasActive=isActive();
  if(!wasActive||!selected){restore();return;}
  const value=selected.style.getPropertyValue('background-color'),priority=selected.style.getPropertyPriority('background-color');
  const colour='rgb('+panels[tone].join(' ')+' / '+alpha+')',paintPanel=()=>{selected.style.setProperty('background-color',colour,'important');applied=selected.style.getPropertyValue('background-color');appliedTone=tone;};
  if(saved&&value===applied&&priority==='important'){if(appliedTone!==tone)paintPanel();return;}
  // A shorthand holding a CSS variable has no separate colour to read, so keep it whole.
  saved={value,priority,shorthand:selected.style.getPropertyValue('background'),shorthandPriority:selected.style.getPropertyPriority('background')};paintPanel();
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
 const scheme=view.matchMedia('(prefers-color-scheme:dark)'),recoloured=event=>{if(event.propertyName==='color')pageChanged();};
 if(auto||typeof target==='string'){
  pageObserver.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','id','role','data-theme']});
  // Sites often switch between light and dark themes on <html>, with or without a fade.
  pageObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['class','style','data-theme']});
  scheme.addEventListener('change',pageChanged);doc.addEventListener('transitionend',recoloured);
 }
 view.addEventListener('resize',pageChanged);root.addEventListener('effectschange',schedule);refresh();
 const current=()=>{if(stale&&!destroyed&&!isActive())find();};
 return{refresh,get target(){current();return selected;},get reason(){current();return reason;},get tone(){current();return tone;},destroy(){destroyed=true;if(frame)view.cancelAnimationFrame(frame);if(timer)view.clearTimeout(timer);rootObserver.disconnect();pageObserver.disconnect();view.removeEventListener('resize',pageChanged);scheme.removeEventListener('change',pageChanged);doc.removeEventListener('transitionend',recoloured);root.removeEventListener('effectschange',schedule);restore();selected=null;}};
}
