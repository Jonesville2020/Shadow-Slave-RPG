let worker;
let sequence = 0;
let busy = false;

export async function browserInterpret(context, action, progress = () => {}) {
  if (!globalThis.navigator?.gpu || !globalThis.Worker) throw new Error('This browser does not support WebGPU or web workers. Try an up-to-date Safari or use the authored choices.');
  if (busy) throw new Error('The on-device AI is already working.');
  busy = true;
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter || !adapter.features.has('shader-f16')) throw new Error('This device does not support the WebGPU features required by this model.');
    if (!worker) worker = new Worker(new URL('../assets/browser-ai-worker.js', import.meta.url), { type: 'module' });
    const id = ++sequence;
    return await new Promise((resolve, reject) => {
      const cleanup = () => {
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
        worker.removeEventListener('messageerror', onError);
      };
      const onError = () => {
        cleanup();
        worker.terminate(); worker = undefined;
        reject(new Error('The on-device AI stopped unexpectedly. The device may not have enough memory.'));
      };
      const onMessage = event => {
        if (event.data?.id !== id) return;
        if (event.data.type === 'progress') {
          progress(event.data.progress);
          return;
        }
        cleanup();
        if (event.data.type === 'error') {
          worker.terminate(); worker = undefined;
          reject(new Error(`Unable to run the on-device model: ${event.data.message}`));
        } else if (event.data.type === 'result') {
          try { resolve(JSON.parse(event.data.text)); }
          catch { reject(new Error('The on-device model returned an invalid answer. Try again or use an authored choice.')); }
        } else reject(new Error('The on-device model returned an unexpected response.'));
      };
      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
      worker.addEventListener('messageerror', onError);
      worker.postMessage({ id, context, action });
    });
  } finally { busy = false; }
}
