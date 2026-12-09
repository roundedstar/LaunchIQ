# LaunchIQ planner walkthrough

**Recommended starting example — Heritage knitwear.** It loads the Whitmore Heritage Knit Vest, a separate garment with no historical sales. All product images are locally bundled, AI-generated studio packshots. All commercial records, historical sales and forecasts are fictional. [Photo credits](public/fashion-photo-credits.txt)

## Walkthrough

1. Open [LaunchIQ](http://127.0.0.1:5173/) and wait for **Local model ready**. **Heritage knitwear** runs automatically on first load. Selecting its button runs it again.
2. Select **Comparables** in the sidebar and click **Commercial**. The Heritage Cable Vest, Minimal Fine-Knit Top and Longline Chunky Vest all score **1.000**. Their rows share Womenswear, Knitwear / Sleeveless, Ivory, Autumn/Winter and $129. Commercial ranking uses category and price.
3. Click **Visual**, **Semantic** and **Hybrid**. Visual ranks the chunky vest first. Semantic ranks the heritage vest first. At the default blend, the chunky vest leads and the heritage vest is second. Open **Weights**, set **Visual weight** to **0**, and observe the heritage vest move to first. Select **Reset** and close **Weights**.
4. With **Hybrid** selected, clear **Include Longline Chunky Vest in forecast**. Select **Sales forecast** in the sidebar and compare the eight-week curve, projected units and projected retail revenue. Recheck the box to restore the original forecast.
5. Select **Launch planner**, then try **Wide-leg denim** or **Premium polo**. Each button loads a different garment photo and runs local matching against the same historical catalogue. The included set resets to the five matches for that launch.

## Measured checkpoints

The scores below are from the current offline CLIP model and bundled photos. Visual and semantic scores are cosine similarities. They express proximity in the model's embeddings.

| Ivory knitwear comparable | Commercial | Visual | Semantic | Hybrid |
| --- | ---: | ---: | ---: | ---: |
| Heritage Cable Vest | 1.000 | 0.941 | **0.928** | 0.949 |
| Minimal Fine-Knit Top | 1.000 | 0.927 | 0.914 | 0.938 |
| Longline Chunky Vest | 1.000 | **0.964** | 0.922 | **0.958** |

Forecast values below are shown as they appear in the browser with default hybrid weights. Clear the inclusion box for the first row to reproduce the second forecast.

| Example | First hybrid match | All five included | First match excluded |
| --- | --- | ---: | ---: |
| Heritage knitwear · $129 | Longline Chunky Vest | 461 units · $59,509 | 448 units · $57,808 |
| Wide-leg denim · $94 | Foundry Straight Jean | 432 units · $40,609 | 398 units · $37,400 |
| Premium polo · $89 | Riviera Charcoal Polo | 415 units · $36,941 | 437 units · $38,889 |

## Two-minute talk track

- **0:00–0:30 · Establish the launch.** “Here is the Whitmore vest. We have its image, description, category and planned retail price. We need an eight-week estimate before it has a sales history.”
- **0:30–1:05 · Compare the rankings.** “These three historical garments share the same recorded attributes and tie on commercial similarity. Visual ranking favours the chunky vest. Semantic ranking favours the heritage vest. The different signals give us a concrete reason to look at the products and choose the right comparable histories.”
- **1:05–1:40 · Show the forecast effect.** “The full hybrid set estimates 461 units and about $59,500. When I exclude the leading chunky vest, the forecast falls to 448 units. The curve moves because we changed the historical inputs.”
- **1:40–2:00 · Switch categories.** “I can load wide-leg denim or a premium polo and use the same workflow. The images are AI-generated, and the commercial data and forecast are illustrative.”

## Fallbacks and limitations

- If the page is down, run `npm run dev` from the repository and reopen the local URL. If the backend reports a stale catalogue, run `npm run catalogue` and restart.
- If the model is unavailable, show the [local photos](public/products/) and the measured tables above. The [setup instructions](README.md) cover an absent model cache.
- Similarity scores can respond to framing and surface texture as well as garment design. The forecast uses synthetic curves, so it illustrates how comparable selection changes the calculation.
