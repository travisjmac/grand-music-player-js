const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function context(){const c=vm.createContext({});vm.runInContext(fs.readFileSync('js/effects.js','utf8'),c);return c}
test('Full-screen lyric text is smaller and leaves room above and below',()=>{
  const c=context();
  for(const [width,height] of [[1920,1080],[1156,864],[390,400],[844,250]]){
    for(const message of ['A SHORT LYRIC LINE','A longer supplied lyric cue that should wrap without touching the screen edges'])for(const lane of [.28,.72]){
      c.args=[message,width,height,lane];const options=vm.runInContext('lyricFireworkLayout(...args)',c);
      assert.ok(options.fontSize<=72);assert.ok(options.fontSize>=8);
      let lines=1,length=0;
      for(const word of message.split(/\s+/)){if(length&&length+word.length+1>options.maxCharactersPerLine){lines++;length=word.length}else length+=(length?1:0)+word.length}
      const reach=options.fontSize*(1.18*(lines-1)+1.45-1.18*lines/2)+14;
      const top=height*options.verticalPosition-reach,bottom=height*options.verticalPosition+reach;
      const padding=Math.min(height*.15,Math.max(24,Math.min(96,height*.1)));
      assert.ok(top>=padding-1,`${width}x${height}: top padding ${top}`);
      assert.ok(bottom<=height-padding+1,`${width}x${height}: bottom padding ${bottom}`);
    }
  }
});
test('Random lyric palettes never repeat consecutively and return independent arrays',()=>{
  const c=context();let previous=-1;
  for(let i=0;i<30;i++){
    c.previous=previous;c.random=()=>i%2?0:.9999;
    const palette=vm.runInContext('lyricFireworkPalette(previous,random)',c);
    assert.notEqual(palette.index,previous);assert.equal(palette.colors.length,2);
    assert.ok(palette.colors.every(color=>/^#[a-f0-9]{6}$/i.test(color)));
    previous=palette.index;palette.colors[0]='changed';
  }
  assert.notEqual(vm.runInContext('lyricFireworkPalette(-1,()=>0).colors[0]',c),'changed');
});
function idleFixture(options={}){
  let now=0,next=0,active=true,focus=false;
  const timers=new Map(),classes=new Set();
  const main={inert:false,contains:()=>false,querySelector:()=>focus?{}:null};
  const doc=new EventTarget();doc.hidden=false;doc.body={classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)}};doc.querySelector=()=>null;
  const win=new EventTarget();
  const c=vm.createContext({document:doc,window:win,setTimeout(fn,ms){const id=++next;timers.set(id,{fn,at:now+ms});return id},clearTimeout:id=>timers.delete(id)});
  vm.runInContext(fs.readFileSync('js/position.js','utf8'),c);
  c.workspace={querySelector:()=>main};c.isActive=()=>active;c.idleOptions=options;
  const controller=vm.runInContext('setupFullscreenIdle(workspace,isActive,idleOptions)',c);
  function advance(ms){now+=ms;for(const [id,timer] of [...timers])if(timer.at<=now){timers.delete(id);timer.fn()}}
  return{controller,doc,win,main,advance,isHidden:()=>classes.has('controls-idle'),setActive:value=>active=value,setFocus:value=>focus=value};
}
test('Hides at five seconds and reveals on pointer, touch and keyboard activity',()=>{
  const f=idleFixture();f.controller.refresh();f.advance(4999);assert.equal(f.isHidden(),false);f.advance(1);assert.equal(f.isHidden(),true);assert.equal(f.main.inert,true);
  for(const event of ['pointermove','pointerdown','keydown']){
    f.doc.dispatchEvent(new Event(event));assert.equal(f.isHidden(),false);assert.equal(f.main.inert,false);f.advance(5000);assert.equal(f.isHidden(),true);
  }
});
test('Movement restarts the timeout and leaving full screen cancels it',()=>{
  const f=idleFixture();f.controller.refresh();f.advance(4000);f.doc.dispatchEvent(new Event('pointermove'));f.advance(4000);assert.equal(f.isHidden(),false);f.advance(1000);assert.equal(f.isHidden(),true);
  f.setActive(false);f.controller.refresh();f.advance(6000);assert.equal(f.isHidden(),false);
});
test('Idle keyboard focus also hides, while input reveals it; background tabs and destruction cancel timers',()=>{
  const f=idleFixture();f.setFocus(true);f.controller.refresh();f.advance(5000);assert.equal(f.isHidden(),true);
  f.doc.dispatchEvent(new Event('keydown'));assert.equal(f.isHidden(),false);
  f.setFocus(false);f.doc.hidden=true;f.controller.refresh();f.advance(5000);assert.equal(f.isHidden(),false);
  f.doc.hidden=false;f.doc.dispatchEvent(new Event('visibilitychange'));f.controller.destroy();f.advance(5000);assert.equal(f.isHidden(),false);assert.equal(f.main.inert,false);
});

test('Manual reveal mode ignores page movement, taps and keys while hidden until explicitly revealed',()=>{
 const f=idleFixture({revealOnActivity:false});f.controller.refresh();f.advance(5000);assert.equal(f.isHidden(),true);
 for(const type of ['pointermove','pointerdown','keydown','focusin']){f.doc.dispatchEvent(new Event(type));assert.equal(f.isHidden(),true);assert.equal(f.main.inert,true);}
 f.doc.hidden=true;f.doc.dispatchEvent(new Event('visibilitychange'));f.doc.hidden=false;f.doc.dispatchEvent(new Event('visibilitychange'));assert.equal(f.isHidden(),true);
 f.controller.reveal();assert.equal(f.isHidden(),false);assert.equal(f.main.inert,false);f.advance(5000);assert.equal(f.isHidden(),true);
 f.setActive(false);f.controller.refresh();assert.equal(f.isHidden(),false);
});
test('Page activity does not indefinitely keep a manually revealed player visible',()=>{
 const f=idleFixture({revealOnActivity:false});f.controller.refresh();f.advance(4000);f.doc.dispatchEvent(new Event('pointermove'));f.doc.dispatchEvent(new Event('pointerdown'));f.advance(1000);assert.equal(f.isHidden(),true);
});
