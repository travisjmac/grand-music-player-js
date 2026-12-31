const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function fixture(){
  const samples=[],context=vm.createContext({onSample:sample=>samples.push(sample)});
  vm.runInContext(fs.readFileSync('js/effects.js','utf8'),context);
  return {samples,sampler:vm.runInContext('visualFrameSampler(onSample)',context)};
}
function feed(sampler,start,end,step,active=true,hidden=false){for(let time=start;time<=end;time+=step)sampler.frame(time,active,hidden)}
test('Requires warm-up and two sustained slow windows before reducing quality',()=>{
  const {samples,sampler}=fixture();feed(sampler,0,14500,50);
  assert.equal(samples.length,1);assert.equal(samples[0].slow,false);
  feed(sampler,14550,20500,50);assert.equal(samples.length,2);assert.equal(samples[1].slow,true);
  assert.ok(Math.abs(samples[1].fps-20)<.1);
});
test('A brief dip followed by normal FPS does not trigger a downgrade',()=>{
  const {samples,sampler}=fixture();feed(sampler,0,14500,50);feed(sampler,14510,27500,10);
  assert.ok(samples.length>=3);assert.ok(samples.every(sample=>!sample.slow));
});
test('Stable 30 Hz, 60 Hz and high refresh displays are not marked slow',()=>{
  for(const step of [1000/30,1000/60,1000/144]){
    const {samples,sampler}=fixture();feed(sampler,0,30000,step);
    assert.ok(samples.length>=3);assert.ok(samples.every(sample=>!sample.slow));
  }
});
test('Hidden tabs, disabled effects and long system pauses reset the measurement',()=>{
  for(const reason of ['hidden','off','pause']){
    const {samples,sampler}=fixture();feed(sampler,0,14500,50);
    if(reason==='pause')sampler.frame(17000);else sampler.frame(14550,reason!=='off',reason==='hidden');
    feed(sampler,18000,32000,50);
    assert.ok(samples.every(sample=>!sample.slow),reason+' retained a stale slow window');
  }
});
test('Repeated multi-second frames still trigger protection',()=>{
  const {samples,sampler}=fixture();feed(sampler,0,8000,2000);
  assert.ok(samples.some(sample=>sample.slow&&sample.fps<1));
});
