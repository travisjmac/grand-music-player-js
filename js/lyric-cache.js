// Small timing records only. Audio is saved only by the existing Save offline action.
let playerDatabase;
function openPlayerDatabase() {
  playerDatabase ??= new Promise((resolve,reject)=>{
    const request=indexedDB.open('grand-music-player',2);
    request.onupgradeneeded=()=>{
      for(const name of ['songs','lyric-timing']) {
        if(!request.result.objectStoreNames.contains(name))request.result.createObjectStore(name,{keyPath:'key'});
      }
    };
    request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();resolve(db)};
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Close other player tabs to enable the timing cache.'));
  });
  return playerDatabase;
}

async function timingCache(mode,key,record) {
  if(!key)return null;
  const db=await openPlayerDatabase();
  return new Promise((resolve,reject)=>{
    const transaction=db.transaction('lyric-timing',mode),store=transaction.objectStore('lyric-timing');
    const request=record ? store.put(record) : store.get(key);
    transaction.oncomplete=()=>resolve(record??request.result??null);
    transaction.onabort=()=>reject(transaction.error);
    transaction.onerror=()=>reject(transaction.error);
  });
}

function validTimingCache(record,duration) {
  if(record?.version!==LYRIC_REPAIR_VERSION||!Array.isArray(record.cues)||!record.cues.length)return false;
  let previous=-Infinity;
  for(const cue of record.cues) {
    if(!Number.isFinite(cue.start)||!Number.isFinite(cue.end)||cue.start<previous||cue.start<0||cue.end<cue.start||cue.end>duration+.01||!cue.parts?.length)return false;
    let wordStart=cue.start;
    for(const part of cue.parts) {
      if(typeof part.word!=='string'||!Number.isFinite(part.start)||part.start<wordStart||part.start<cue.start||part.start>cue.end)return false;
      if(part.end!==undefined&&(!Number.isFinite(part.end)||part.end<part.start||part.end>cue.end))return false;
      wordStart=part.start;
    }
    previous=cue.start;
  }
  return true;
}
