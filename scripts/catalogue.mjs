import { rename, writeFile } from 'node:fs/promises';
import { catalogue, productText } from '../data/products.mjs';
import { loadText, loadVision } from '../clip-feasibility/engine.mjs';
import { cachePath, catalogueKey, imagePath } from '../server/catalogue.mjs';

const key = await catalogueKey();
const vision = await loadVision();
try {
  const text = await loadText();
  try {
    const products = {};
    for (const item of catalogue) {
      products[item.id] = {
        image: await vision.infer(await vision.preprocess(imagePath(item))),
        text: await text.infer(text.tokenize(productText(item))),
      };
    }
    if (key !== await catalogueKey()) throw new Error('Catalogue changed during inference. Run npm run catalogue again.');
    const temporary = new URL(`./embeddings.${process.pid}.tmp`, cachePath);
    await writeFile(temporary, JSON.stringify({ key, products }));
    await rename(temporary, cachePath);
    console.log(`Cached ${catalogue.length * 2} genuine CLIP embeddings for ${catalogue.length} historical products.`);
  } finally {
    await text.dispose();
  }
} finally {
  await vision.dispose();
}
