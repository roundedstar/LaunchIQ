# LaunchIQ

**Can AI help fashion retailers forecast demand of a brand new product with no sales history?**

Forecasting demand for new products is one of the most persistent challenges in fashion retail. With frequent collection launches and short product lifecycles, merchandise planners often rely on historical comparable products to estimate future demand.

However, products that share the same commercial attributes can differ significantly in design, texture, silhouette and aesthetic — characteristics that traditional structured data may not fully capture.

LaunchIQ explores how multimodal AI can bridge this gap. By combining visual embeddings, semantic understanding and commercial attributes, it identifies comparable historical products and translates their sales patterns into an initial demand forecast.

Designed as a human-in-the-loop decision-support tool, LaunchIQ enables merchandise planners to evaluate comparable products, refine forecasts and make more informed buying and allocation decisions.

The ambition is not simply to find products that look alike, but to understand which products sell alike.

## Product overview

Start with a sample launch in knitwear, denim or polos, or upload a product image and enter its description, category and retail price. Compare the five highest-ranked historical products, choose which ones to include, and see the unit and retail revenue estimates update.

![LaunchIQ planner with the heritage knitwear example, hybrid rankings and eight-week forecast](docs/screenshots/launch-planner.jpg)

<details>
<summary>View commercial matching for the wide-leg denim example</summary>

![Wide-leg denim example with commercial matching selected and comparable scores visible](docs/screenshots/commercial-matching.jpg)

</details>

## Key features

- **Four ranking methods.** Visual and semantic ranking use CLIP embeddings. Commercial ranking applies category and price rules. Hybrid ranking combines the signals with adjustable weights.
- **Comparable review.** Inspect each product's attributes, image, similarity scores and historical sales curve. Hover or focus a thumbnail to enlarge it.
- **Interactive forecast.** Include or exclude comparables to revise weekly units, eight-week totals and projected retail revenue.
- **Local execution.** Matching and forecasting run without an account, API key or remote inference service after setup.

The [demo guide](DEMO_GUIDE.md) includes a walkthrough and measured example results.

## Technical architecture

| Component | Stack and role |
| --- | --- |
| Planner | React, Vite, Lucide React and SVG charts |
| Local API | Node.js middleware serves model status and processes product match requests |
| Embedding model | Transformers.js 4.3.2 and ONNX Runtime run the quantized CLIP model on CPU |
| Historical catalogue | A versioned JavaScript catalogue, 25 local JPEGs including examples, and a JSON cache of 44 historical vectors |
| Ranking and forecast | Browser-side ranking, comparable selection and weighted calculation |

The browser submits product information and an image to the loopback API. The API embeds the image and description, scores them against the historical catalogue, and returns the candidate scores and sales curves. The browser re-ranks and recalculates the forecast when the planner changes a method, weight or selection.

## Install and run locally

Use Node.js **22.17 or newer in the Node 22 release line**, npm and curl. From the repository root:

```sh
npm run setup
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173/). Wait for **Local model ready**. The heritage knitwear example will run automatically. To test your own product, upload a PNG, JPEG or WebP up to 8 MiB, update the product details, and select **Find comparable products**.

```sh
npm run build
npm start
npm test
```

The production preview listens at [http://127.0.0.1:4173](http://127.0.0.1:4173/). Run tests in a separate terminal, or stop the preview first.

### Model download and cache

`npm run setup` installs both sets of locked dependencies and automatically fetches the pinned q8 files for [Xenova/clip-vit-base-patch32](https://huggingface.co/Xenova/clip-vit-base-patch32). The initial download is about **156 MB** and needs internet access. The downloader verifies expected file sizes and saves the files under the Git-ignored `clip-feasibility/cache/` directory. Repeated runs reuse files of the expected size.

The app loads the model from disk. If the cache is missing or incomplete, run `npm run model:fetch` and restart. The historical embeddings ship with the repository. To regenerate them after changing catalogue images or descriptions, run `npm run catalogue` and restart.

## AI methodology and forecast

1. **Visual similarity** compares 512-dimensional CLIP image embeddings by cosine similarity.
2. **Semantic similarity** compares 512-dimensional CLIP text embeddings of the product category, name and description by cosine similarity.
3. **Commercial similarity** applies two rules. An exact category match contributes 65% of the score, and the ratio of the lower to the higher retail price contributes the remaining 35%.
4. **Hybrid similarity** combines visual, semantic and commercial scores with default weights of 50%, 30% and 20%. Edited weights are normalised. Similarity scores express resemblance.
5. **Forecasting** aligns selected products' sales curves by week since launch and computes a weighted average with the active similarity scores. Negative weights are clipped to zero. The estimate uses equal weights if all selected scores are nonpositive. Revenue is the unrounded eight-week unit total multiplied by the entered retail price.

## Synthetic data and asset provenance

The 22 historical product records, prices, sales curves and forecasts are fictional. All catalogue and example images are AI-generated studio packshots. The bundled images and screenshots are documented in the [asset credits](public/fashion-photo-credits.txt). The downloaded checkpoint is listed as MIT-licensed in its [model card](https://huggingface.co/Xenova/clip-vit-base-patch32).

## Known limitations

- The catalogue is small and synthetic. The forecast illustrates the comparison method, and its accuracy has not been validated against real sales.
- Visual scores can be sensitive to image framing and background. Commercial scoring currently uses category and price.
- Uploads and decisions stay in the active browser session. The planner has no persistent plan storage.
- This repository currently has no project-wide reuse license. Dependency and model licenses apply separately.

## Future roadmap

- Historical backtesting and forecast evaluation
- Learned commercial similarity and a larger catalogue
- Demand uncertainty and stockout adjustments
- Purchase quantity optimisation, allocation and replenishment
- Merchandise planning system integration
