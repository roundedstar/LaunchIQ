import { readFile } from 'node:fs/promises';
import { categories, catalogue, productText } from '../data/products.mjs';
import { checkpoint, cosine, loadText, loadVision } from '../clip-feasibility/engine.mjs';
import { commercialSimilarity } from '../src/planning.mjs';
import { cachePath, catalogueKey } from './catalogue.mjs';

const imageLimit = 8 * 1024 * 1024;
const bodyLimit = imageLimit + 64 * 1024;
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function parseProduct(req) {
  const type = req.headers['content-type'];
  if (!type?.startsWith('multipart/form-data;')) throw new InputError('Submit the product and image as form data.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > bodyLimit) {
      req.resume();
      throw new InputError('The upload exceeds 8 MiB.', 413);
    }
    chunks.push(chunk);
  }
  let form;
  try {
    form = await new Response(Buffer.concat(chunks), { headers: { 'Content-Type': type } }).formData();
  } catch {
    throw new InputError('The product upload could not be read.');
  }
  const name = String(form.get('name') ?? '').trim();
  const description = String(form.get('description') ?? '').trim();
  const category = String(form.get('category') ?? '');
  const price = Number(form.get('price'));
  const image = form.get('image');
  if (!name || name.length > 100 || !description || description.length > 1000) {
    throw new InputError('Enter a product name and description within the field limits.');
  }
  if (!categories.includes(category) || !Number.isFinite(price) || price < 0.01 || price > 100000) {
    throw new InputError('Select a category and enter a retail price between $0.01 and $100,000.');
  }
  if (!(image instanceof File) || !image.size || !imageTypes.includes(image.type)) {
    throw new InputError('Upload a PNG, JPEG or WebP product image.');
  }
  if (image.size > imageLimit) throw new InputError('The upload exceeds 8 MiB.', 413);
  return { name, description, category, price, image };
}

export function createApi() {
  let state = 'loading';
  let engine;
  let error;
  let running = false;

  async function initialise() {
    const cache = JSON.parse(await readFile(cachePath, 'utf8'));
    if (cache.key !== await catalogueKey() || catalogue.some(({ id }) =>
      [cache.products[id]?.image, cache.products[id]?.text].some(vector =>
        vector?.length !== 512 || !vector.every(Number.isFinite) || !vector.some(Boolean)))) {
      throw new Error('Catalogue embeddings are missing or stale. Run npm run catalogue.');
    }
    const vision = await loadVision();
    try {
      const text = await loadText();
      engine = { vision, text, embeddings: cache.products };
      state = 'ready';
    } catch (cause) {
      await vision.dispose();
      throw cause;
    }
  }
  const initialising = initialise().catch(cause => {
    state = 'error';
    error = cause.code === 'ENOENT'
      ? 'Model or catalogue files are missing. See the README setup commands.'
      : cause.message;
    console.error('LaunchIQ initialisation failed:', cause);
  });

  async function middleware(req, res, next) {
    const path = req.url.split('?')[0];
    if (!path.startsWith('/api/')) return next();
    if (path === '/api/status' && req.method === 'GET') {
      return send(res, 200, { state, error, checkpoint, device: 'CPU', catalogueSize: catalogue.length });
    }
    if (path !== '/api/match' || req.method !== 'POST') return send(res, 404, { error: 'Endpoint not found.' });
    if (!engine) return send(res, 503, { error: error || 'The local model is still loading.' });
    if (running) return send(res, 503, { error: 'An inference request is already running. Try again shortly.' });
    running = true;
    try {
      const item = await parseProduct(req);
      const start = performance.now();
      let pixels;
      try {
        pixels = await engine.vision.preprocess(item.image);
      } catch {
        throw new InputError('This image could not be decoded. Try another PNG, JPEG or WebP.');
      }
      const imageVector = await engine.vision.infer(pixels);
      const textVector = await engine.text.infer(engine.text.tokenize(productText(item)));
      const matches = catalogue.map(product => {
        const vectors = engine.embeddings[product.id];
        return { ...product, scores: {
          visual: cosine(imageVector, vectors.image),
          semantic: cosine(textVector, vectors.text),
          commercial: commercialSimilarity(item, product),
        } };
      });
      send(res, 200, { matches, inferenceMs: performance.now() - start, dimensions: imageVector.length });
    } catch (cause) {
      if (!(cause instanceof InputError)) console.error('LaunchIQ matching failed:', cause);
      send(res, cause.status || 500, { error: cause.status ? cause.message : 'Local inference failed. Check the server logs.' });
    } finally {
      running = false;
    }
  }

  async function dispose() {
    await initialising;
    if (engine) await Promise.all([engine.vision.dispose(), engine.text.dispose()]);
  }

  return { middleware, dispose };
}
