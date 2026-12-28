// Keep supplied timing anchors. Fill only the gaps between them.
function mapLyrics(text, duration, profile) {
  const time = value => value.replace(',', '.').split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
  const offset = -Number(text.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1] || 0) / 1000;
  const lines = text.replace(/\r/g, '').trim().split('\n');
  const cues = [];
  const plain = [];
  const add = (start, end, content) => cues.push({ start: start + offset, end: end + offset, content });
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const range = line.match(/^([\d:.,]+)\s+-->\s+([\d:.,]+)/);
    if (range) {
      const block = [];
      while (lines[i+1]?.trim()) block.push(lines[++i]);
      add(time(range[1]), time(range[2]), block.join(' ').replace(/<(?!\d+:)[^>]*>/g, ''));
      continue;
    }
    // Only adjacent leading stamps repeat a line. Later stamps mark words.
    const prefix = line.match(/^(?:\[\d+:\d+(?:[.,]\d+)?\]\s*)+/)?.[0];
    if (prefix) {
      const content = line.slice(prefix.length).replace(/\[(\d+:\d+(?:[.,]\d+)?)\]/g, '<$1>');
      for (const stamp of prefix.matchAll(/\[([^\]]+)\]/g)) add(time(stamp[1]), Infinity, content);
    } else if (/^<(?:\d+:)?\d+:\d+(?:[.,]\d+)?>/.test(line)) {
      add(time(line.slice(1,line.indexOf('>'))), Infinity, line);
    } else if (line && !/^\[[^\]]+\]$/.test(line)) {
      plain.push(line);
    }
  }
  const untimed = !cues.length && plain.length > 0;
  const hasDuration = Number.isFinite(duration) && duration > 0;
  if (untimed && hasDuration) {
    const weights = plain.map(line => line.split(/\s+/).length);
    const total = weights.reduce((sum,n) => sum + n, 0);
    let count = 0;
    for (const [index,content] of plain.entries()) {
      cues.push({ start: duration * count / total, end: Infinity, content });
      count += weights[index];
    }
  }
  cues.sort((a,b) => a.start - b.start);
  let estimated = false;
  for (const [index,cue] of cues.entries()) {
    cue.end = Math.min(cue.end, cues[index+1]?.start ?? (hasDuration ? duration : Infinity));
    const end = Number.isFinite(cue.end) ? cue.end : cue.start + 5;
    const chunks = cue.content.split(/<((?:\d+:)?\d+:\d+(?:[.,]\d+)?)>/);
    cue.parts = [];
    for (let i = 0; i < chunks.length; i += 2) {
      const start = i ? time(chunks[i-1]) + offset : cue.start;
      const stop = i+1 < chunks.length ? time(chunks[i+1]) + offset : end;
      const tokens = chunks[i].match(/\s*\S+\s*/g) || [];
      if (tokens.length > 1) estimated = true;
      const spacing = Math.max(0,stop-start) / tokens.length;
      for (const [j,word] of tokens.entries()) {
        const target = start + spacing * j;
        const at = j && !untimed ? nearestAttack(profile?.onsets,target,Math.min(.24,spacing * .4)) : target;
        cue.parts.push({ word, start: at, fixed: !untimed && j === 0 && (i > 0 || tokens.length === 1) });
      }
    }
    // Enhanced LRC can give an explicit end for the last sung word.
    if (chunks.length > 1 && !chunks.at(-1).trim()) {
      cue.end = Math.min(cue.end,time(chunks.at(-2)) + offset);
    }
    if (untimed && profile) {
      const { activity } = profile;
      cue.start = activity(cue.start);
      cue.end = activity(cue.end);
      for (const [i,part] of cue.parts.entries()) {
        const target = activity(part.start);
        const slack = Math.min(.2,(target - (cue.parts[i-1]?.start ?? target)) * .4);
        part.start = nearestAttack(profile.onsets,target,slack);
      }
    }
  }
  const timing = untimed ? 'Estimated sync' : estimated ? 'Line sync · estimated words' : cues.length ? 'Word sync' : 'No lyrics';
  return { cues, timing, untimed, estimated };
}

// Only adjust interpolated words. A nearby attack may be an instrument.
function nearestAttack(onsets, target, tolerance) {
  if (!onsets?.length) return target;
  let low = 0, high = onsets.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (onsets[mid] < target) low = mid + 1;
    else high = mid;
  }
  const before = onsets[low-1] ?? -Infinity;
  const after = onsets[low] ?? Infinity;
  const closest = target - before < after - target ? before : after;
  return Math.abs(closest - target) <= tolerance ? closest : target;
}

// The bundled tag reader identifies SYLT but returns null for its payload.
// Read the bounded ID3v2.3/2.4 frame only when the reader reports one.
async function syncedLyrics(file) {
  const bytes = new Uint8Array(await file.slice(0,2 * 1024 * 1024).arrayBuffer());
  const view = new DataView(bytes.buffer);
  if (bytes.length < 10 || ![3,4].includes(bytes[3]) || bytes[5] & 0xc0) return '';
  const size = i => bytes[i]*2097152 + bytes[i+1]*16384 + bytes[i+2]*128 + bytes[i+3];
  const limit = Math.min(bytes.length,size(6)+10);
  for (let pos = 10; pos+10 <= limit;) {
    const id = String.fromCharCode(...bytes.subarray(pos,pos+4));
    const length = bytes[3] === 4 ? size(pos+4) : view.getUint32(pos+4);
    const start = pos + 10;
    pos = start + length;
    if (!length || pos > limit) break;
    if (id !== 'SYLT' || bytes[start-1] || bytes[start+4] !== 2 || bytes[start+5] !== 1) continue;
    const encoding = bytes[start];
    const charset = ['iso-8859-1','utf-16le','utf-16be','utf-8'][encoding];
    if (!charset) continue;
    const unit = encoding === 1 || encoding === 2 ? 2 : 1;
    let cursor = start+6;
    let decoder = new TextDecoder(charset);
    function field() {
      const from = cursor;
      while (cursor+unit <= pos && (bytes[cursor] || (unit === 2 && bytes[cursor+1]))) cursor += unit;
      if (encoding === 1 && bytes[from] === 254 && bytes[from+1] === 255) decoder = new TextDecoder('utf-16be');
      const value = decoder.decode(bytes.subarray(from,cursor));
      cursor += unit;
      return value;
    }
    field(); // Content descriptor
    const lines = [];
    let count = 0;
    while (cursor < pos) {
      const token = field();
      if (cursor+4 > pos) break;
      const ms = view.getUint32(cursor);
      cursor += 4;
      const stamp = Math.floor(ms/60000) + ':' + (ms%60000/1000).toFixed(3);
      if (!lines.length || /[\r\n]/.test(token) || count >= 8) {
        lines.push('[' + stamp + ']');
        count = 0;
      }
      const word = token.trim();
      if (word) {
        lines[lines.length-1] += (count ? ' ' : '') + '<' + stamp + '>' + word;
        count++;
      }
    }
    return lines.join('\n');
  }
  return '';
}

// Match in reading order so that a repeated chorus gets a separate set of times.
// The trace stores one byte per pair, with only two full score rows in memory.
function alignLyrics(result, transcript, duration, complete = true) {
  if (!result.untimed && !result.estimated) return 0;
  const numbers = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
  function normalize(text) {
    const key = text.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu,'');
    return /^(?:[0-9]|10)$/.test(key) ? numbers[Number(key)] : key;
  }
  const tokens = [];
  for (const cue of result.cues) {
    for (const part of cue.parts) tokens.push({ key: normalize(part.word), cue, part });
  }
  const heard = transcript.map(part => normalize(part.word));
  const width = heard.length + 1;
  if (!tokens.length || !heard.length || tokens.length * width > 12000000) return 0;
  const trace = new Uint8Array(tokens.length * width);
  let previous = new Int32Array(width), row = new Int32Array(width);
  for (const [i,token] of tokens.entries()) {
    const { key, cue } = token;
    row[0] = -i-1;
    for (let j = 1; j < width; j++) {
      const time = transcript[j-1].start;
      const fits = result.untimed || (time >= cue.start && time < cue.end);
      const score = fits && key && key === heard[j-1] ? previous[j-1]+4 : -Infinity;
      const skipText = previous[j]-1, skipAudio = row[j-1]-1;
      const best = Math.max(score,skipText,skipAudio);
      row[j] = best;
      // Prefer the first occurrence when the scan ends mid-chorus.
      trace[i*width+j] = best === skipText ? 0 : best === score ? 1 : 2;
    }
    [row,previous] = [previous,row];
  }
  // The worker may still be decoding the rest of the track.
  let j = 0;
  for (let k = 1; k < width; k++) if (previous[k] > previous[j]) j = k;
  const matches = new Map();
  for (let i = tokens.length-1; i >= 0 && j > 0;) {
    const step = trace[i*width+j];
    if (step === 1) matches.set(tokens[i].part,transcript[j-1]);
    if (step !== 2) i--;
    if (step !== 0) j--;
  }
  const overlap = Math.min(tokens.length,heard.length);
  if (matches.size < Math.min(2,overlap) || matches.size < overlap * .25) return 0;

  // Use exact starts and ends for matches. Estimate omissions only between
  // neighbouring anchors, without stretching a word across a long solo.
  if (result.untimed) {
    // Never squeeze the as-yet unprocessed remainder into this window.
    if (!complete) {
      const through = result.cues.findLastIndex(cue => cue.parts.some(part => matches.has(part)));
      result.cues.length = through + 1;
    }
    fillVocalTimes(result.cues.flatMap(cue => cue.parts),matches,0,duration);
    for (const cue of result.cues) {
      cue.start = cue.parts[0].start;
      cue.end = cue.parts.at(-1).end;
    }
  } else {
    for (const cue of result.cues) {
      if (cue.parts.some(part => matches.has(part))) {
        fillVocalTimes(cue.parts,matches,cue.start,cue.end);
      }
    }
  }
  result.timing = matches.size === tokens.length ? 'Aligned words' : 'Partial alignment';
  return matches.size;
}

function fillVocalTimes(parts,matches,start,end) {
  let prior = -1, left = start;
  for (let i = 0; i <= parts.length; i++) {
    const part = parts[i];
    const match = matches.get(part);
    if (part && !match && !part.fixed) continue;
    const right = part ? (part.fixed ? part.start : match.start) : end;
    const missing = i-prior-1;
    if (missing) {
      const space = Math.min(.45,Math.max(0,right-left) / missing);
      const first = prior < 0 ? Math.max(start,right - space * missing) : left;
      for (let k = 0; k < missing; k++) {
        const gap = parts[prior+1+k];
        gap.start = first + k * space;
        gap.end = gap.start + space;
      }
    }
    if (!part) break;
    if (!part.fixed) part.start = match.start;
    const next = parts[i+1];
    const bound = next?.fixed ? next.start : end;
    part.end = Math.min(bound,match?.end ?? part.start + .45);
    prior = i;
    left = part.end;
  }
  for (let i = 1; i < parts.length; i++) {
    parts[i-1].end = Math.min(parts[i-1].end,parts[i].start);
  }
}
