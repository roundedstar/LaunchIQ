import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { checkpoint, cosine, loadText, loadVision } from './engine.mjs';

const samples = ['sweater-cream', 'sweater-rust', 'jeans'];
const prompts = ['a knitted sweater', 'a pair of blue denim jeans'];
const result = { checkpoint, backend: 'ONNX Runtime CPU', dtype: 'q8' };

async function measure(run) {
  const start = performance.now();
  const value = await run();
  return { value, ms: performance.now() - start };
}

const vision = await measure(loadVision);
result.visionLoadMs = vision.ms;
result.images = {};
try {
  for (const name of samples) {
    const input = await measure(async () => {
      const path = fileURLToPath(new URL(`./samples/${name}.png`, import.meta.url));
      return vision.value.preprocess(path);
    });
    const inference = await measure(() => vision.value.infer(input.value));
    result.images[name] = {
      preprocessingMs: input.ms, inferenceMs: inference.ms,
      embedding: inference.value,
    };
  }
} finally {
  await vision.value.dispose();
}

const similarity = (a, b) => cosine(result.images[a].embedding, result.images[b].embedding);
result.imageCosines = {
  creamVsRust: similarity(samples[0], samples[1]),
  creamVsJeans: similarity(samples[0], samples[2]),
  rustVsJeans: similarity(samples[1], samples[2]),
};
const { creamVsRust, creamVsJeans, rustVsJeans } = result.imageCosines;
result.sweaterRankingPass = creamVsRust > Math.max(creamVsJeans, rustVsJeans);

const text = await measure(loadText);
result.textLoadMs = text.ms;
result.text = {};
try {
  for (const prompt of prompts) {
    const input = text.value.tokenize(prompt);
    const inference = await measure(() => text.value.infer(input));
    const vector = inference.value;
    result.text[prompt] = {
      inferenceMs: inference.ms, embedding: vector,
      imageCosines: Object.fromEntries(samples.map(name =>
        [name, cosine(result.images[name].embedding, vector)])),
    };
  }
} finally {
  await text.value.dispose();
}

await writeFile(new URL('./results.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, (key, value) => key === 'embedding' ? { dimensions: value.length } : value, 2));
if (!result.sweaterRankingPass) process.exitCode = 1;
