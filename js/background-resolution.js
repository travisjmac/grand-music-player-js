function backgroundRenderSize(value,width,height){
  const box=/^(\d+)x(\d+)$/.exec(value),scale=box?Math.min(1,Number(box[1])/Math.max(1,width),Number(box[2])/Math.max(1,height)):1;
  return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale)),manual:!!box};
}
// A small same-origin viewport lets WebGL render at an actual low resolution.
// CSS scales that viewport to the stage, leaving lyrics and controls sharp.
function createBackgroundSurface(host,onResize=()=>{}){
  const frame=document.createElement('iframe');frame.title='Background render surface';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
  Object.assign(frame.style,{position:'absolute',left:'0',top:'0',border:'0',margin:'0',display:'block',transformOrigin:'0 0',pointerEvents:'none'});
  host.append(frame);
  const doc=frame.contentDocument;doc.open();doc.write('<!doctype html><html><head><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}</style></head><body></body></html>');doc.close();
  // Keep the element's creating realm, as the library validates HTMLElement.
  const target=document.createElement('div');Object.assign(target.style,{width:'100%',height:'100%',position:'relative'});doc.body.append(target);
  let value='auto',level=0,last='',currentQuality=100;
  function layout(){
    const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return currentQuality;
    const size=backgroundRenderSize(value,rect.width,rect.height),signature=[size.width,size.height,rect.width,rect.height,value,level,devicePixelRatio].join(':');
    if(signature===last)return currentQuality;last=signature;
    frame.style.width=size.width+'px';frame.style.height=size.height+'px';frame.style.transform='scale('+rect.width/size.width+','+rect.height/size.height+')';
    const ratio=Math.min(devicePixelRatio||1,1.5,1920/size.width);
    currentQuality=(size.manual?100/ratio:100)*(level===1?.65:level>=2?.5:1);
    onResize(currentQuality);return currentQuality;
  }
  const observer=new ResizeObserver(layout);observer.observe(host);
  return {target,frame,set(next,qualityLevel=0){value=next;level=qualityLevel;return layout();},resize:layout,destroy(){observer.disconnect();frame.remove();}};
}
