const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
// A damaged version suffix once left the home page without its scripts.
test('Every local script, stylesheet and picture named by a page exists',()=>{
 const root=path.join(__dirname,'..'),missing=[];
 for(const page of fs.readdirSync(root).filter(name=>name.endsWith('.html')))
  for(const [,address] of fs.readFileSync(path.join(root,page),'utf8').matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g))
   if(!/^(?:[a-z]+:|\/\/|#)/i.test(address)&&!fs.existsSync(path.join(root,address.split(/[?#]/)[0])))missing.push(page+': '+address);
 assert.deepEqual(missing,[]);
});
