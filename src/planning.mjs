export const defaultWeights = { visual: 50, semantic: 30, commercial: 20 };
export const methods = ['hybrid', 'visual', 'semantic', 'commercial'];

export function commercialSimilarity(a, b) {
  return 0.65 * Number(a.category === b.category) + 0.35 * Math.min(a.price, b.price) / Math.max(a.price, b.price);
}

export function rankMatches(products, method, weights) {
  const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  const active = total > 0 ? weights : defaultWeights;
  const denominator = total > 0 ? total : 100;
  return products.map(item => {
    const hybrid = Object.entries(active).reduce((sum, [key, weight]) => sum + weight * item.scores[key], 0) / denominator;
    const scores = { ...item.scores, hybrid };
    return { ...item, scores, score: scores[method] };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, 5);
}

export function forecastFor(selected, price) {
  if (!selected.length) return null;
  const weights = selected.map(item => Math.max(0, item.score));
  const sum = weights.reduce((total, weight) => total + weight, 0);
  const weeks = Array.from({ length: 8 }, (_, week) =>
    selected.reduce((total, product, index) => total +
      product.sales[week] * (sum ? weights[index] / sum : 1 / selected.length), 0));
  const units = weeks.reduce((total, week) => total + week, 0);
  return { weeks, units, revenue: units * price };
}
