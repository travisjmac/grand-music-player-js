const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('js/milkdrop.js','utf8');
function renderer(){
  const measure=source.slice(source.indexOf('  function measure('),source.indexOf('  function switchPreset('));
  return new Function(`
    let scale=1,sampleStart=0,frames=0,slow=0,recovery=0,holdUntil=0,blendUntil=0;
    const output={},canvas={width:1920,height:1080},resize=()=>{};
    ${measure}
    let now=100;
    measure(now);
    return (fps,seconds,morph=false)=>{
      blendUntil=morph?now+seconds*1000+10:0;
      for(let i=0;i<fps*seconds;i++)measure(now+=1000/fps);
      return scale;
    };
  `)();
}
test('Morphing responds sooner and recovers gradually without exceeding the selection',()=>{
  const sample=renderer();
  assert.equal(sample(20,.5,true),.65);
  assert.equal(sample(20,.5,true),.65);
  const recovered=sample(60,10);
  assert.ok(recovered>.65&&recovered<1);
  assert.equal(sample(60,40),1);
});
test('Ordinary playback tolerates a short dip and sustained overload has a floor',()=>{
  const sample=renderer();
  assert.equal(sample(20,1),1);
  assert.equal(sample(20,1),.8);
  assert.equal(sample(12,40,true),.25);
});
