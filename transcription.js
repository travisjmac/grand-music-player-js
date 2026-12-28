// A classic blob worker also runs from a directly opened file:// demo.
// Only the runtime and model weights come from the network.
function whisperWorker() {
  let recognizer, backend;
  async function loadModel(device) {
    self.postMessage({ status: 'Loading English Whisper · ' + device.toUpperCase() });
    const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js');
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    backend = device;
    recognizer = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en_timestamped', {
      device, dtype: device === 'webgpu' ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8'
    });
  }

  async function recognize(input) {
    const options = { return_timestamps: 'word', chunk_length_s: 30, stride_length_s: 5 };
    try {
      if (!recognizer) await loadModel(navigator.gpu && await navigator.gpu.requestAdapter() ? 'webgpu' : 'wasm');
      return await recognizer(input,options);
    } catch (error) {
      if (backend === 'wasm') throw error;
      await recognizer?.dispose().catch(() => {});
      await loadModel('wasm');
      return recognizer(input,options);
    }
  }

  self.onmessage = async ({ data: samples }) => {
    try {
      const rate = 16000;
      const duration = samples.length / rate;
      // Overlap for context, keeping each word only in its owning section.
      for (let from = 0; from < duration; from += 20) {
        const to = Math.min(duration,from+20);
        const base = Math.max(0,from-5);
        const input = samples.subarray(base*rate,Math.min(samples.length,(from+25)*rate));
        const words = [];
        if (input.some(value => Math.abs(value) > .001)) {
          const result = await recognize(input);
          for (const chunk of result.chunks || []) {
            const [begin,finish] = chunk.timestamp || [];
            if (!Number.isFinite(begin) || !chunk.text.trim()) continue;
            const start = base + begin;
            const end = Math.min(duration,Number.isFinite(finish) && finish > begin ? base + finish : start + .3);
            if (start >= from && start < to) words.push({ word: chunk.text.trim(), start, end });
          }
        }
        self.postMessage({ words, seconds: to, duration, backend, done: to === duration });
      }
    } catch (error) {
      self.postMessage({ error: String(error) });
    }
  };
}

function setupTranscription(apply) {
  const button = byId('scanVocals');
  const status = byId('scanStatus');
  let worker, job;
  window.addEventListener('pagehide', () => {
    if (!job) { worker?.terminate(); worker = null; }
  });
  function stop(message = '') {
    if (job) {
      worker?.terminate();
      worker = job = null;
    }
    status.textContent = message;
    button.textContent = 'Scan vocals';
  }
  function failed(error) {
    console.warn('Local transcription unavailable',error);
    if (job) apply(job.track,null,false);
    stop('Scan failed. Check the model download or open a timed lyrics file.');
  }
  function createWorker() {
    const url = URL.createObjectURL(new Blob(['(' + whisperWorker.toString() + ')()'],{ type: 'text/javascript' }));
    try {
      const background = new Worker(url);
      background.onerror = event => {
        if (background === worker) failed(event.message);
      };
      background.onmessage = ({ data }) => {
        if (background !== worker || !job) return;
        if (data.error) return failed(data.error);
        if (data.status) { status.textContent = data.status; return; }
        for (const part of data.words) {
          const last = job.parts.at(-1);
          if (last && part.start <= last.start) continue;
          if (last) last.end = Math.min(last.end,part.start);
          job.parts.push(part);
        }
        const { parts, track } = job;
        if (parts.length) apply(track,parts,data.done);
        if (data.done) {
          job = null;
          button.textContent = 'Scan vocals';
          status.textContent = parts.length ? parts.length + ' words detected · ' + data.backend.toUpperCase() : 'No words detected.';
        } else {
          status.textContent = 'Scanned ' + clock(data.seconds) + ' of ' + clock(data.duration);
        }
      };
      return background;
    } finally { URL.revokeObjectURL(url); }
  }
  async function start(track) {
    if (!track || job) return;
    if (track.file.size > 64 * 1024 * 1024) {
      status.textContent = 'Local scanning supports up to 15 minutes and 64 MiB.';
      return;
    }
    const pending = job = { track, parts: [] };
    button.textContent = 'Cancel scan';
    status.textContent = 'Reading audio locally…';
    try {
      // No playback, output connection, volume or playhead changes.
      const decoder = new OfflineAudioContext(1,1,16000);
      const buffer = await decoder.decodeAudioData(await track.file.arrayBuffer());
      if (job !== pending) return;
      if (buffer.duration > 900) return stop('Local scanning supports up to 15 minutes.');
      const mono = buffer.getChannelData(0);
      if (buffer.numberOfChannels > 1) {
        const right = buffer.getChannelData(1);
        for (let i = 0; i < mono.length; i++) mono[i] = (mono[i]+right[i]) * .5;
      }
      worker ??= createWorker();
      status.textContent = 'Detecting English words…';
      worker.postMessage(mono,[mono.buffer]);
    } catch (error) {
      if (job === pending) failed(error);
    }
  }
  return { start, stop, get busy() { return !!job; } };
}

// A phrase ends on a pause, punctuation or before it outgrows the deck.
function vocalCues(parts) {
  const cues = [];
  for (const part of parts) {
    let cue = cues.at(-1);
    if (!cue || cue.parts.length >= 7 || part.start - cue.end > .65 || /[.!?]$/.test(cue.parts.at(-1).word)) {
      cue = { start: part.start, parts: [] };
      cues.push(cue);
    }
    cue.parts.push({ ...part, word: (cue.parts.length ? ' ' : '') + part.word });
    cue.end = part.end;
  }
  return cues;
}
