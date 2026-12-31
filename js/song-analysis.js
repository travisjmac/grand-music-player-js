// One local decode for the show and karaoke. Cache only the low-rate envelope.
const songScans = new WeakMap();
function scanSong(file) {
  if (!file || file.size > 64 * 1024 * 1024) return Promise.resolve(null);
  if (!songScans.has(file)) {
    songScans.set(file, decodeLevels(file).catch(() => null));
  }
  return songScans.get(file);
}

async function decodeLevels(file) {
  const context = new OfflineAudioContext(1, 1, 8000);
  const buffer = await context.decodeAudioData(await file.arrayBuffer());
  return analyzeSongSamples(buffer.getChannelData(0),buffer.sampleRate);
}

function analyzeSongSamples(samples, sampleRate) {
  const duration=samples.length/sampleRate;
  const step = 400;
  const levels = [];
  const voiceLevels = [];
  // A broad speech band reduces bass influence; it is not vocal separation.
  const highPass=Math.exp(-2*Math.PI*350/sampleRate),lowPass=1-Math.exp(-2*Math.PI*2300/sampleRate);
  let high=0,low=0,previous=0;
  for (let i = 0; i < samples.length; i += step) {
    let sum = 0,voiceSum=0;
    const end = Math.min(samples.length,i + step);
    for (let j = i; j < end; j++) {
      const sample=samples[j];
      sum += sample ** 2;
      high=highPass*(high+sample-previous);previous=sample;
      low+=lowPass*(high-low);voiceSum+=low*low;
    }
    levels.push(Math.sqrt(sum / (end-i)));
    voiceLevels.push(Math.sqrt(voiceSum/(end-i)));
  }
  const sorted = levels.slice().sort((a,b) => a-b);
  const loud = sorted[Math.floor(sorted.length * .94)];
  if (!loud) return null;
  const quiet = sorted[Math.floor(sorted.length * .15)];
  const active = [];
  const onsets = [];
  const tick = step / sampleRate;
  for (const [index,level] of levels.entries()) {
    if (level > loud * .05) active.push(index);
    if (level > loud * .1 && level > levels[index-1] * 1.3 && level >= levels[index+1]) {
      onsets.push(index * tick);
    }
  }
  function activity(t) {
    const position = Math.min(1,Math.max(0,t / duration)) * active.length;
    const index = Math.floor(position);
    const frame = index === active.length ? active.at(-1) + 1 : active[index] + position - index;
    return Math.min(duration,frame * tick);
  }
  function energy(start, end) {
    const from = Math.max(0,Math.floor(start / tick));
    const to = Math.min(levels.length,Math.ceil(end / tick));
    let sum = 0;
    for (let i = from; i < to; i++) sum += levels[i];
    const mean = sum / Math.max(1,to-from);
    return Math.min(1,Math.max(0,(mean - quiet * .8) / (loud - quiet * .8)));
  }
  function phraseOnset(target,tolerance,minimum=0,maximum=duration) {
    let best=target,bestScore=0;
    const first=Math.max(4,Math.ceil(Math.max(minimum,target-tolerance)/tick));
    const last=Math.min(voiceLevels.length-5,Math.floor(Math.min(maximum,target+tolerance)/tick));
    for(let i=first;i<=last;i++) {
      let before=0,after=0;
      for(let j=1;j<=4;j++){before+=voiceLevels[i-j];after+=voiceLevels[i+j-1]}
      const lift=(after-before)/4;
      const distance=Math.abs(i*tick-target)/Math.max(.1,tolerance);
      const score=lift/(1+distance*distance*.45);
      if(lift>loud*.025&&score>bestScore){bestScore=score;best=i*tick}
    }
    return best;
  }
  function phraseEnd(target,tolerance,minimum=0,maximum=duration) {
    let best=target,bestScore=Infinity;
    const first=Math.max(3,Math.ceil(Math.max(minimum,target-tolerance)/tick));
    const last=Math.min(voiceLevels.length-4,Math.floor(Math.min(maximum,target+tolerance)/tick));
    for(let i=first;i<=last;i++) {
      let mean=0;for(let j=-3;j<=3;j++)mean+=voiceLevels[i+j]/7;
      const score=mean*(1+Math.abs(i*tick-target)/Math.max(.1,tolerance)*.3);
      if(score<bestScore){bestScore=score;best=i*tick}
    }
    return best;
  }
  return { activity, energy, onsets, phraseOnset, phraseEnd, end: activity(duration) };
}

// A continuous cadence between section changes, with room for a larger accent.
function planShow(profile, duration) {
  const events = [];
  const end = profile?.end ?? duration;
  let previousAccent = -12;
  for (let t = Math.min(.85,end/2); t < end; t += .25) {
    const level = profile?.energy(t,t+.8) ?? .45;
    const rise = profile ? level - profile.energy(t-2,t) : 0;
    const last = events.at(-1);
    const elapsed = last ? t - last.time : Infinity;
    const lift = t > 3 && rise > .34 && level > .55 && t - previousAccent >= 10;
    const finale = end > 12 && t >= end-3;
    if (elapsed < (lift ? .75 : finale ? .9 : 3.6 - level * 2.45)) continue;
    const accent = lift || finale;
    if (accent) previousAccent = t;
    const count = accent ? 3 : level > .65 || events.length % 4 === 2 ? 2 : 1;
    // Give strong changes a precise target without locking the cadence to a beat.
    const time = lift ? profile.onsets?.find(at => at >= t && at < t+.4) ?? t : t;
    events.push({ time, count, accent });
  }
  return events;
}
