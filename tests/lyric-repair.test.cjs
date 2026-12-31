const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
function library(){
  const c=vm.createContext({console,crypto:webcrypto,TextEncoder,Uint8Array});
  for(const name of ['song-analysis','lyrics','lyric-repair','lyric-cache'])vm.runInContext(fs.readFileSync('js/'+name+'.js','utf8'),c);
  return c;
}
test('Detects the real collapsed early verse while preserving its text and healthy anchors',()=>{
  const c=library();c.text=fs.readFileSync('audio/The-Unlocked-Mind.lrc','utf8');
  vm.runInContext(String.raw`
    const r=mapLyrics(text,272),before=r.cues.map(c=>c.parts.map(p=>p.word).join(''));
    const diagnosis=inspectLyricTiming(r,272);
    if(diagnosis.suspect.size!==17)throw new Error('Expected the 17-word collapsed run');
    const anchor=r.cues[4].parts[1].start;
    const repaired=repairLyricTiming(r,{onsets:[],phraseOnset:t=>t,phraseEnd:t=>t},272);
    if(!repaired.changed)throw new Error('Expected repair');
    if(JSON.stringify(before)!==JSON.stringify(r.cues.map(c=>c.parts.map(p=>p.word).join(''))))throw new Error('Text changed');
    if(r.cues[1].parts[2].start!==17.06||r.cues[4].parts[1].start!==anchor)throw new Error('Healthy anchor moved');
    if(r.cues[2].start>=25||r.cues[3].start>=28)throw new Error('Lines still collapse at 30 seconds');
  `,c);
});
test('Healthy karaoke timing is unchanged',()=>{
  const c=library();
  vm.runInContext(String.raw`const r=mapLyrics('[00:01]<00:01>One <00:02>two <00:03>three<00:04>',10),before=JSON.stringify(r);if(repairLyricTiming(r,{onsets:[]},10).changed||JSON.stringify(r)!==before)throw new Error('Changed healthy timing');`,c);
});
test('A genuine instrumental gap triggers review without moving supplied lines',()=>{
  const c=library();
  vm.runInContext(String.raw`const r=mapLyrics('[00:01]<00:01>First <00:02>phrase<00:03>\n[00:25]<00:25>Second <00:26>phrase<00:27>',30);const starts=r.cues.map(c=>c.start);const check=repairLyricTiming(r,{onsets:[]},30,10);if(check.changed||!check.diagnosis.gaps.length||starts.some((t,i)=>t!==r.cues[i].start))throw new Error('Instrumental gap was compressed');`,c);
});
test('Gap review threshold is configurable',()=>{
  const c=library();
  vm.runInContext(String.raw`const r=mapLyrics('[00:01]First\n[00:16]Second',20);if(inspectLyricTiming(r,20,10).gaps.length!==1||inspectLyricTiming(r,20,20).gaps.length)throw new Error('Threshold ignored');`,c);
});
test('Untimed text uses the audio profile and stays ordered',()=>{
  const c=library();
  vm.runInContext(String.raw`const r=mapLyrics('First supplied phrase\nSecond supplied phrase',20,{activity:t=>t,onsets:[]});const check=repairLyricTiming(r,{onsets:[],phraseOnset:t=>t+.1},20);if(!check.changed)throw new Error('Not repaired');for(const cue of r.cues)for(const part of cue.parts)if(part.end<part.start||part.start<cue.start)throw new Error('Invalid word interval');`,c);
});
test('Insufficient audio or anchor space keeps original timing',()=>{
  const c=library();
  vm.runInContext(String.raw`for(const profile of [null,{onsets:[]}]){const r=mapLyrics('[00:01]<00:01>A <00:01.01>B <00:01.02>C <00:01.03>D<00:01.04>',2),before=JSON.stringify(r);if(repairLyricTiming(r,profile,2).changed||JSON.stringify(r)!==before)throw new Error('Invented room for repair');}`,c);
});
test('Cache identity includes audio bytes, lyric text, settings and algorithm version',async()=>{
  const c=library();c.a=new Blob(['first recording']);c.b=new Blob(['other recording']);
  const keys=await vm.runInContext(String.raw`Promise.all([lyricRepairKey(a,'Words',10),lyricRepairKey(a,'Words',10),lyricRepairKey(b,'Words',10),lyricRepairKey(a,'Other words',10),lyricRepairKey(a,'Words',20)])`,c);
  assert.equal(keys[0],keys[1]);assert.equal(new Set(keys).size,4);assert.ok(keys[0].startsWith('1:10:'));
});
test('Rejects malformed or stale timing cache records',()=>{
  const c=library();
  vm.runInContext(String.raw`const r=mapLyrics('[00:01]<00:01>One <00:02>two<00:03>',10);const record={version:1,cues:r.cues};if(!validTimingCache(record,10))throw new Error('Valid cache rejected');record.version=0;if(validTimingCache(record,10))throw new Error('Old cache accepted');record.version=1;record.cues[0].parts[1].start=-1;if(validTimingCache(record,10))throw new Error('Bad timestamp accepted');`,c);
});
