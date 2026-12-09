import { fileURLToPath } from 'node:url';
import {
  AutoTokenizer, CLIPImageProcessor, CLIPTextModelWithProjection,
  CLIPVisionModelWithProjection, env, RawImage,
} from '@huggingface/transformers';

export const checkpoint = 'Xenova/clip-vit-base-patch32';
export const revision = '6b7c523703ae26e39be4b03774966f8571c7f523';
env.allowRemoteModels = false;
env.localModelPath = fileURLToPath(new URL('./cache/', import.meta.url));
const options = { device: 'cpu', dtype: 'q8', local_files_only: true };

function embedding(tensor) {
  const vector = Array.from(tensor.data);
  if (tensor.dims[0] !== 1 || vector.length !== 512 ||
      !vector.every(Number.isFinite) || Math.hypot(...vector) === 0) {
    throw new Error('Expected a finite, nonzero 512-dimensional CLIP embedding');
  }
  return vector;
}

export function cosine(a, b) {
  const dot = a.reduce((sum, value, i) => sum + value * b[i], 0);
  return Math.max(-1, Math.min(1, dot / (Math.hypot(...a) * Math.hypot(...b))));
}

export async function loadVision() {
  const processor = await CLIPImageProcessor.from_pretrained(checkpoint, options);
  const model = await CLIPVisionModelWithProjection.from_pretrained(checkpoint, options);
  return {
    async preprocess(source) {
      const image = typeof source === 'string' ? await RawImage.read(source) : await RawImage.fromBlob(source);
      return processor(image);
    },
    async infer(input) {
      return embedding((await model(input)).image_embeds);
    },
    dispose: () => model.dispose(),
  };
}

export async function loadText() {
  const tokenizer = await AutoTokenizer.from_pretrained(checkpoint, options);
  const model = await CLIPTextModelWithProjection.from_pretrained(checkpoint, options);
  return {
    tokenize: prompt => tokenizer(prompt, { truncation: true }),
    async infer(input) {
      return embedding((await model(input)).text_embeds);
    },
    dispose: () => model.dispose(),
  };
}
