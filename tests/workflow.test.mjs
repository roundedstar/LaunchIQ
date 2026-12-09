import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { setTimeout } from 'node:timers/promises';
import test from 'node:test';
import { catalogue, examples, heritageComparables, sharedKnitwearMetadata } from '../data/products.mjs';
import { createApi } from '../server/api.mjs';
import { cachePath, catalogueKey } from '../server/catalogue.mjs';
import { defaultWeights, forecastFor, methods, rankMatches } from '../src/planning.mjs';

test('local photo assets, attribution and historical embedding cache match the catalogue', async () => {
  const photos = await readdir(new URL('../public/products/', import.meta.url));
  const credits = await readFile(new URL('../public/fashion-photo-credits.txt', import.meta.url), 'utf8');
  const cache = JSON.parse(await readFile(cachePath, 'utf8'));
  const items = [...catalogue, ...examples];
  assert.deepEqual(photos.sort(), items.map(item => item.image.split('/').at(-1)).sort());
  assert.match(credits, /AI-generated/);
  assert.equal(cache.key, await catalogueKey());
  assert.deepEqual(Object.keys(cache.products).sort(), catalogue.map(item => item.id).sort());

  const digests = new Set();
  for (const item of items) {
    const filename = item.image.split('/').at(-1);
    const image = await readFile(new URL(`../public${item.image}`, import.meta.url));
    assert.equal(image.subarray(0, 3).toString('hex'), 'ffd8ff');
    assert.ok(credits.includes(filename), `Missing attribution for ${filename}`);
    digests.add(createHash('sha256').update(image).digest('hex'));
  }
  assert.equal(digests.size, items.length);
});

test('the local API matches all three examples and supports a revised upload and forecast', async () => {
  const api = createApi();
  try {
    let status;
    for (let attempt = 0; attempt < 100; attempt++) {
      status = (await send(api, '/api/status')).body;
      if (status.state !== 'loading') break;
      await setTimeout(50);
    }
    assert.equal(status.state, 'ready', status.error);
    assert.equal(status.catalogueSize, catalogue.length);

    const topMatches = new Set();
    for (const product of examples) {
      const path = new URL(`../public${product.image}`, import.meta.url);
      const blob = new Blob([await readFile(path)], { type: 'image/jpeg' });
      const response = await send(api, '/api/match', product, blob, path.pathname.split('/').at(-1));
      assert.equal(response.status, 200, response.body.error);
      assert.equal(response.body.dimensions, 512);
      assert.ok(response.body.inferenceMs > 0);
      assert.equal(response.body.matches.length, catalogue.length);
      assert.ok(response.body.matches.every(item => !examples.some(example => example.id === item.id)));

      const rankings = methods.map(method => rankMatches(response.body.matches, method, defaultWeights));
      const [hybrid] = rankings;
      assert.equal(hybrid.length, 5);
      assert.ok(hybrid.filter(item => item.category === product.category).length >= 2);
      assert.ok(rankings[3].filter(item => item.category === product.category && item.scores.commercial > .85).length >= 3);
      assert.ok(new Set(rankings.map(items => items.map(item => item.id).join(','))).size > 1);
      assert.deepEqual(rankMatches(response.body.matches, 'hybrid', { visual: 0, semantic: 100, commercial: 0 })
        .map(item => item.id), rankings[2].map(item => item.id));
      topMatches.add(hybrid[0].id);

      const forecast = forecastFor(hybrid, product.price);
      const reduced = forecastFor(hybrid.slice(1), product.price);
      assert.equal(forecast.weeks.length, 8);
      assert.ok(forecast.weeks.every(value => Number.isFinite(value) && value > 0));
      assert.equal(forecast.revenue, forecast.units * product.price);
      assert.notEqual(forecast.units, reduced.units);
      assert.deepEqual(forecastFor([hybrid[0]], product.price).weeks, hybrid[0].sales);
      assert.equal(forecastFor([], product.price), null);
      console.log(product.name, hybrid[0].name, forecast.units.toFixed(2), reduced.units.toFixed(2));

      if (product === examples[0]) {
        const peers = response.body.matches.filter(item => heritageComparables.some(style => style.id === item.id));
        assert.equal(peers.length, 3);
        for (const item of peers) {
          for (const [key, value] of Object.entries(sharedKnitwearMetadata)) assert.equal(item[key], value);
          assert.equal(item.scores.commercial, 1);
        }
        assert.equal(new Set(peers.map(item => item.scores.visual)).size, 3);
        console.log('Ivory knitwear', JSON.stringify(hybrid.filter(item => peers.some(peer => peer.id === item.id))
          .map(item => ({ name: item.name, ...item.scores }))));
        const edited = { ...product, name: 'Revised Knit Upload', description: 'Sleeveless top, ivory fine knit.', price: 110 };
        const upload = await send(api, '/api/match', edited, blob, 'custom-upload.jpg');
        assert.equal(upload.status, 200, upload.body.error);
        const updated = upload.body.matches.find(item => item.id === peers[0].id);
        assert.equal(updated.scores.visual, peers[0].scores.visual);
        assert.notEqual(updated.scores.semantic, peers[0].scores.semantic);
        assert.notEqual(updated.scores.commercial, peers[0].scores.commercial);
      }
    }
    assert.equal(topMatches.size, examples.length);

    const invalid = await send(api, '/api/match', examples[0], new Blob(['invalid'], { type: 'image/png' }), 'invalid.png');
    assert.equal(invalid.status, 400);
    assert.match(invalid.body.error, /could not be decoded/);
  } finally {
    await api.dispose();
  }
});

async function send(api, url, product, blob, filename) {
  let req;
  if (product) {
    const form = new FormData();
    for (const key of ['name', 'description', 'category', 'price']) form.set(key, product[key]);
    form.set('image', blob, filename);
    const encoded = new Response(form);
    req = Readable.from([Buffer.from(await encoded.arrayBuffer())]);
    req.headers = { 'content-type': encoded.headers.get('content-type') };
    req.method = 'POST';
  } else {
    req = Readable.from([]);
    req.method = 'GET';
  }
  req.url = url;
  let status;
  let body;
  await api.middleware(req, {
    writeHead(code) { status = code; },
    end(json) { body = JSON.parse(json); },
  }, () => assert.fail('Expected LaunchIQ API route'));
  return { status, body };
}
