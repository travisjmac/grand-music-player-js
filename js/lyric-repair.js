// Lightweight estimates from supplied words and the local audio envelope.
// This does not recognize speech or change the original lyrics file.
const LYRIC_REPAIR_VERSION = 1;

function inspectLyricTiming(result, duration, gapSeconds = 10) {
  const words = result.cues.flatMap((cue, cueIndex) => cue.parts.map(part => ({ part, cue, cueIndex })));
  const suspect = new Set(), gaps = [];
  for (let i = 0; i < words.length; i++) {
    const at = words[i].part.start, next = words[i+1]?.part.start;
    if (!Number.isFinite(at) || at < 0 || at >= duration) suspect.add(i);
    if (next - at > gapSeconds) gaps.push({ from: at, to: next, withinLine: words[i].cue === words[i+1].cue });
    // A run of four words less than 70 ms apart cannot be useful karaoke.
    // Keep its final timestamp as the next anchor rather than dragging it back.
    let end = i;
    while (end + 1 < words.length && words[end+1].part.start - words[end].part.start < .07) end++;
    if (end - i >= 3) {
      for (let j = i; j < end; j++) suspect.add(j);
      i = end - 1;
    } else if (next < at) suspect.add(i+1);
  }
  return { words, suspect, gaps, missing: result.untimed || result.estimated,
    needed: result.untimed || result.estimated || suspect.size > 0 || gaps.length > 0 };
}

function lyricWordWeight(word) {
  const letters = word.toLowerCase().replace(/[^a-z]/g, '');
  const syllables = Math.max(1, (letters.replace(/e$/, '').match(/[aeiouy]+/g) || []).length);
  return Math.sqrt(syllables);
}

function repairLyricTiming(result, profile, duration, gapSeconds = 10) {
  const diagnosis = inspectLyricTiming(result, duration, gapSeconds);
  if (!profile || !Number.isFinite(duration) || duration <= 0) return { changed: false, diagnosis };
  const { words, suspect } = diagnosis;
  if (result.untimed) {
    // mapLyrics has already fitted the untimed phrases to audio activity.
    for (const cue of result.cues) {
      const length = cue.end - cue.start;
      if (!(length > .1)) continue;
      const start = profile.phraseOnset?.(cue.start, Math.min(1.6, length*.3), 0, cue.end) ?? cue.start;
      cue.start = Math.min(cue.end-.1, Math.max(0,start));
      const weight=cue.parts.reduce((sum,part)=>sum+lyricWordWeight(part.word),0);
      let position=cue.start;
      for(const part of cue.parts){part.start=position;position+=(cue.end-cue.start)*lyricWordWeight(part.word)/weight}
      for (let i=0; i<cue.parts.length; i++) {
        cue.parts[i].end = Math.min(cue.end,cue.parts[i+1]?.start ?? cue.end);
      }
    }
    result.timing = 'Audio estimate · untimed lyrics';
    return { changed: true, diagnosis, estimated: true };
  }
  let changed = false;
  for (let i = 0; i < words.length; i++) {
    if (!suspect.has(i)) continue;
    const first = i;
    while (suspect.has(i+1)) i++;
    const last = i, previous = words[first-1]?.part, next = words[last+1]?.part;
    // Do not stretch a corrupt opening or ending into an unanchored intro/solo.
    if(!previous||!next)continue;
    const priorStep = first > 1 ? previous.start - words[first-2].part.start : .5;
    const left = previous ? previous.start + Math.min(.55,Math.max(.15,priorStep*.65)) : 0;
    const right = Math.min(duration,next?.start ?? duration);
    if (!Number.isFinite(left) || right-left < (last-first+1)*.09) continue;
    const groups = [];
    for (let j=first;j<=last;j++) {
      const item=words[j];
      if (groups.at(-1)?.cue !== item.cue) groups.push({ cue:item.cue, parts:[], weight:0 });
      const group=groups.at(-1);group.parts.push(item.part);group.weight+=lyricWordWeight(item.part.word);
    }
    const total=groups.reduce((sum,group)=>sum+group.weight,0)+(groups.length-1)*1.7;
    const unit=(right-left)/total;
    let weight=0;
    for (const [index,group] of groups.entries()) {
      const target=left+weight*unit;
      const minimum=index ? groups[index-1].start+.12 : left;
      const maximum=right-(groups.length-index)*.15;
      const onset=index ? profile.phraseOnset?.(target,Math.min(1.6,(right-left)*.15),minimum,maximum) : target;
      group.start=Math.max(minimum,Math.min(maximum,onset??target));
      weight+=group.weight+1.7;
    }
    for (const [index,group] of groups.entries()) {
      const stop=groups[index+1]?.start ?? right;
      const limit=stop-(index+1<groups.length ? Math.min(.45,(stop-group.start)*.15) : 0);
      const expected=Math.min(limit,group.start+group.weight*unit);
      const end=Math.max(group.start+group.parts.length*.09,Math.min(limit,
        profile.phraseEnd?.(expected,.45,group.start+group.parts.length*.09,limit)??expected));
      const rate=(end-group.start)/group.weight;
      let offset=0;
      for (const [j,part] of group.parts.entries()) {
        const target=group.start+offset*rate;
        const previousStart=group.parts[j-1]?.start ?? group.start-.1;
        const at=j ? nearestAttack(profile.onsets,target,Math.min(.16,rate*.25)) : target;
        part.start=Math.max(previousStart+.03,Math.min(end-.03,at));
        part.fixed=false;
        offset+=lyricWordWeight(part.word);
      }
      for (const [j,part] of group.parts.entries()) part.end=group.parts[j+1]?.start ?? end;
      group.cue.start=group.cue.parts[0].start;
      group.cue.end=group.cue.parts.at(-1).end ?? group.cue.end;
      changed=true;
    }
  }
  if (changed) result.timing = 'Audio repair · estimated';
  else if(result.estimated){changed=true;result.timing='Audio estimate · line anchors kept';}
  else if (diagnosis.gaps.length) result.timing = 'Timing gaps checked · supplied anchors kept';
  return { changed, diagnosis, estimated: changed };
}

async function lyricRepairKey(file, text, gapSeconds) {
  if (!globalThis.crypto?.subtle) return null;
  const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  const [audioHash,textHash]=await Promise.all([
    file.arrayBuffer().then(bytes=>crypto.subtle.digest('SHA-256',bytes)),
    crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
  ]);
  return `${LYRIC_REPAIR_VERSION}:${gapSeconds}:${hex(audioHash)}:${hex(textHash)}`;
}
