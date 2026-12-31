const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const context=vm.createContext({});vm.runInContext(fs.readFileSync('js/background-resolution.js','utf8'),context);
function size(value,width,height){context.args=[value,width,height];return vm.runInContext('backgroundRenderSize(...args)',context)}
test('Low-resolution presets fit the current aspect ratio without exceeding their pixel box',()=>{
  for(const [width,height]of [[1920,1080],[1600,1200],[1080,1920],[3440,1440]])for(const [boxWidth,boxHeight]of [[320,240],[640,480],[800,600]]){
    const result=size(boxWidth+'x'+boxHeight,width,height);assert.ok(result.width<=boxWidth&&result.height<=boxHeight);assert.ok(Math.abs(result.width/result.height-width/height)<.015);assert.equal(result.manual,true);
  }
});
test('Auto keeps the viewport size and presets never upscale a smaller view',()=>{
  assert.equal(size('auto',1920,1080).width,1920);assert.equal(size('auto',1920,1080).manual,false);
  const result=size('800x600',320,180);assert.equal(result.width,320);assert.equal(result.height,180);
});
