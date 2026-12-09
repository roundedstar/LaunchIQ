# Local CLIP feasibility test

This standalone benchmark uses Transformers.js 4.3.2 with native ONNX Runtime on CPU and the q8 vision and text encoders from Xenova/clip-vit-base-patch32. Each encoder outputs a 512-dimensional projection. The three included 280 × 260 PNGs are synthetic illustrations.

From this directory, run `npm run benchmark` with the installed dependencies and existing cache. On a fresh checkout, run `npm ci` and `npm run fetch-model` first. The public downloads require network access. The benchmark uses local files only and requires no API key or paid service. Use `npm run samples` to regenerate the included PNGs.

The benchmark writes the full vectors, timings, and cosine scores to `results.json`. Model load timings include creation of the processor or tokenizer and ONNX session from cache. Image inference timings exclude image decoding and preprocessing, and text inference timings exclude tokenization. The benchmark exits with a nonzero status if the sweater pair fails to outrank either sweater–jeans pair.

The workspace cache is excluded from Git and remains available under `cache/Xenova/clip-vit-base-patch32/`. The pinned checkpoint revision is `6b7c523703ae26e39be4b03774966f8571c7f523`. The initial public download took 8.35 seconds and fetched 155,851,446 bytes across both encoders and their supporting files. The vision-only files total 89,122,045 bytes.

The sample set checks that the local embedding path works and gives the expected ordering for these illustrations. Catalog performance needs a separate evaluation with representative product photos.
