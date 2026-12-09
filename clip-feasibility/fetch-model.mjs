import { execFile } from 'node:child_process';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const checkpoint = 'Xenova/clip-vit-base-patch32';
const revision = '6b7c523703ae26e39be4b03774966f8571c7f523';
const files = {
  'config.json': 4524,
  'preprocessor_config.json': 520,
  'tokenizer.json': 2224119,
  'tokenizer_config.json': 775,
  'onnx/vision_model_quantized.onnx': 89117001,
  'onnx/text_model_quantized.onnx': 64504507,
};

const run = promisify(execFile);
const start = performance.now();
const downloads = await Promise.allSettled(Object.entries(files).map(async ([name, bytes]) => {
  const path = fileURLToPath(new URL(`./cache/${checkpoint}/${name}`, import.meta.url));
  const current = await stat(path).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (current?.size === bytes) return 0;

  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${process.pid}.part`;
  try {
    await run('curl', ['-q', '-fLsS', '--retry', '2', '--max-time', '180',
      '-o', temporary, `https://huggingface.co/${checkpoint}/resolve/${revision}/${name}`]);
    if ((await stat(temporary)).size !== bytes) throw new Error(`Unexpected size for ${name}`);
    await rename(temporary, path);
    return bytes;
  } finally {
    await rm(temporary, { force: true });
  }
}));

const errors = downloads.filter(download => download.status === 'rejected');
if (errors.length) throw new AggregateError(errors.map(error => error.reason), 'Model download failed');

console.log(JSON.stringify({
  checkpoint, revision, cacheBytes: Object.values(files).reduce((sum, bytes) => sum + bytes, 0),
  downloadedBytes: downloads.reduce((sum, download) => sum + download.value, 0),
  elapsedMs: performance.now() - start,
}, null, 2));
