const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function fixture({blocked=false,baseURI}={}){
  const document=new EventTarget(),window=new EventTarget(),stop={hidden:true},opens=[],messages=[];
  document.getElementById=()=>stop;document.body=new EventTarget();document.baseURI=baseURI;
  window.open=(url,name,features)=>{opens.push({url,name,features});return blocked?null:{closed:false,close(){this.closed=true}}};
  let channel;
  class Channel{constructor(name){this.name=name;channel=this;}postMessage(message){messages.push(message)}close(){this.closed=true}}
  const context=vm.createContext({document,window,BroadcastChannel:Channel,URL,URLSearchParams,crypto:{randomUUID:()=> 'abc'},location:{href:'https://example.test/player/index.html'},setInterval:()=>1,clearInterval:()=>{},Event,KeyboardEvent:class extends Event{constructor(type,options){super(type,options);Object.assign(this,{key:options.key,code:options.code,shiftKey:options.shiftKey})}},performance:{now:()=>0},Date,Uint8Array,Float32Array});
  vm.runInContext(fs.readFileSync('js/display-manager.js','utf8'),context);
  const reports=[],status=[];
  context.options={player:{audio:{paused:true},getAnalyser:()=>null},visuals:{displaySnapshot:()=>({background:null,fireworks:null}),reportPerformance:value=>reports.push(value)},status:value=>status.push(value)};
  const manager=vm.runInContext('setupDisplayManager(options)',context);
  const screens=[{availLeft:0,availTop:0,availWidth:1920,availHeight:1040},{availLeft:-1600,availTop:0,availWidth:1600,availHeight:860}];
  return {manager,opens,messages,reports,status,stop,screens,channel:()=>channel};
}
test('Setup is passive; All displays creates positioned visualizer-only URLs and stops owned windows',()=>{
  const f=fixture();assert.equal(f.opens.length,0);assert.equal(f.channel(),undefined);
  f.manager.start(f.screens);assert.equal(f.opens.length,2);assert.ok(f.opens.every(view=>view.url.includes('/player/visualizer.html#session=')));
  assert.ok(f.opens[1].features.includes('left=-1600'));assert.equal(f.stop.hidden,false);
  assert.equal(f.messages[0].kind,'state');assert.equal(f.messages[0].audio.level,0);
  f.manager.stop();assert.equal(f.messages.at(-1).kind,'close');assert.ok(f.channel().closed);assert.equal(f.stop.hidden,true);
});
test('Blocked popups leave no running session and explain the action needed',()=>{
  const f=fixture({blocked:true});f.manager.start(f.screens);
  assert.equal(f.stop.hidden,true);assert.ok(f.channel().closed);assert.match(f.status.at(-1),/Allow pop-ups/);
});
test('Receiver URLs respect an embedded document base',()=>{
  const f=fixture({baseURI:'https://example.test/embedded/'});f.manager.start(f.screens);
  assert.ok(f.opens[0].url.startsWith('https://example.test/embedded/visualizer.html#'));
});
test('Only supported remote keys are forwarded and receiver FPS reports reach the guard',()=>{
  const f=fixture();f.manager.start(f.screens);const channel=f.channel();
  channel.onmessage({data:{kind:'performance',slow:true,fps:18}});assert.equal(f.reports.length,1);
  channel.onmessage({data:{kind:'key',key:'F'}});assert.equal(f.opens.length,2,'Remote F must not create windows');
});
