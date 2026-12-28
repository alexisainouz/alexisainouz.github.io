// Transcription dans le navigateur : le son ne quitte jamais la machine.
import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';

const MODEL = 'onnx-community/whisper-small';
let ready;

function load() {
  const files = {};
  const progress_callback = p => {
    if (p.status !== 'progress' || !p.total) return;
    files[p.file] = [p.loaded, p.total];
    const sum = i => Object.values(files).reduce((a, f) => a + f[i], 0);
    postMessage({ type: 'progress', loaded: sum(0), total: sum(1) });
  };
  const make = options => pipeline('automatic-speech-recognition', MODEL, { progress_callback, ...options });
  const plain = () => make({ device: 'wasm', dtype: 'q8' });
  return (async () => {
    const gpu = await navigator.gpu?.requestAdapter().catch(() => null);
    if (!gpu) return plain();
    try {
      return await make({ device: 'webgpu', dtype: { encoder_model: gpu.features.has('shader-f16') ? 'fp16' : 'fp32', decoder_model_merged: 'q4' } });
    } catch { return plain(); }
  })();
}

onmessage = async ({ data }) => {
  try {
    ready ??= load();
    const hear = await ready;
    if (data.type === 'load') return postMessage({ type: 'ready' });
    const { text } = await hear(data.audio, { language: data.language, task: 'transcribe' });
    postMessage({ type: 'text', text: text.trim() });
  } catch (e) {
    if (data.type === 'load') ready = undefined;
    postMessage({ type: data.type === 'load' ? 'failed' : 'text', text: '', error: String(e?.message ?? e) });
  }
};
