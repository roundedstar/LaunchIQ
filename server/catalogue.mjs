import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { catalogue, productText } from '../data/products.mjs';
import { checkpoint, revision } from '../clip-feasibility/engine.mjs';

export const cachePath = new URL('../data/embeddings.json', import.meta.url);
export const imagePath = item => fileURLToPath(new URL(`../public${item.image}`, import.meta.url));

export async function catalogueKey() {
  const hash = createHash('sha256').update(JSON.stringify([checkpoint, revision, 'q8']));
  for (const item of catalogue) hash.update(productText(item)).update(await readFile(imagePath(item)));
  return hash.digest('hex');
}
