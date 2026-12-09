export const categories = ['Knitwear', 'Denim', 'Polos', 'Shirts', 'Jackets'];

const assortment = [
  ['KN-101', 'Alpine Flecked Crew', 'Womenswear', 'Knitwear', 'Crewneck', 'Oat', 'Autumn 2025', 84, 'Oatmeal flecked knit with a wide round neckline, long sleeves and a relaxed body.', [44,58,66,62,51,42,35,29]],
  ['KN-102', 'Snowline Cotton Pullover', 'Womenswear', 'Knitwear', 'Crewneck', 'White', 'Winter 2025', 98, 'White long-sleeved cotton knit with a shallow round neck and broad ribbed hem.', [56,69,83,77,66,55,47,39]],
  ['KN-103', 'Studio Cotton V-Neck', 'Womenswear', 'Knitwear', 'V-neck', 'Slate Grey', 'Autumn 2025', 79, 'Slate grey cotton-blend knit with a V neckline, long sleeves and ribbed cuffs.', [39,51,62,58,55,47,43,38]],
  ['KN-104', 'Harbor Forest Crew', 'Womenswear', 'Knitwear', 'Crewneck', 'Forest Green', 'Spring 2025', 72, 'Deep forest green long-sleeved knit with a high crew neckline and a clean straight hem.', [47,63,71,65,48,42,31,24]],
  ['KN-105', 'Ember Roll-Neck', 'Womenswear', 'Knitwear', 'Roll-neck', 'Caramel', 'Winter 2025', 92, 'Caramel long-sleeved knit with a rolled collar and a ribbed waist hem.', [32,47,60,54,43,37,30,23]],
  ['KN-106', 'Sunday Taupe Crew', 'Womenswear', 'Knitwear', 'Crewneck', 'Taupe', 'Autumn 2025', 76, 'Taupe crewneck with vertical knit texture, full-length sleeves and a boxy silhouette.', [51,55,62,57,47,40,37,36]],
  ['DN-201', 'Foundry Straight Jean', 'Womenswear', 'Denim', 'Straight leg', 'Dark Indigo', 'Autumn 2025', 90, 'Dark indigo straight-leg cotton jeans with a five-pocket front, contrast stitching and light fading.', [62,79,86,82,74,65,58,51]],
  ['DN-202', 'Archive Wide-Leg Jean', 'Womenswear', 'Denim', 'Wide leg', 'Pale Wash', 'Spring 2025', 95, 'Pale washed cotton jeans with a wide, nearly straight leg and full-length hem.', [51,72,83,88,76,70,61,54]],
  ['DN-203', 'Nightfall Slim Jean', 'Womenswear', 'Denim', 'Slim leg', 'Black', 'Winter 2025', 85, 'Black five-pocket jeans with a slim silhouette that tapers at the ankle.', [43,49,56,60,54,46,40,34]],
  ['DN-204', 'Fieldwork Flare Jean', 'Womenswear', 'Denim', 'Flare leg', 'Mid Indigo', 'Summer 2025', 82, 'Mid-indigo jeans with faded thighs and a pronounced flare opening below the knee.', [36,44,48,45,40,35,31,24]],
  ['PO-301', 'Court Cotton Polo', 'Menswear', 'Polos', 'Short sleeve', 'Olive', 'Summer 2025', 65, 'Muted olive short-sleeved cotton polo with a fold-over collar and button placket.', [61,74,80,68,59,51,44,35]],
  ['PO-302', 'Riviera Charcoal Polo', 'Menswear', 'Polos', 'Short sleeve', 'Charcoal', 'Spring 2025', 79, 'Charcoal short-sleeved cotton polo with a structured knit collar and a short button placket.', [38,47,57,53,48,37,30,28]],
  ['PO-303', 'Baseline Black Polo', 'Menswear', 'Polos', 'Short sleeve', 'Black', 'Summer 2025', 72, 'Black short-sleeved cotton polo with a tonal collar and short front placket.', [56,67,74,71,64,57,48,40]],
  ['SH-401', 'Stillwater Cotton Shirt', 'Menswear', 'Shirts', 'Long sleeve', 'Pale Blue', 'Spring 2025', 70, 'Light blue long-sleeved cotton button-front shirt with a pointed collar.', [46,60,66,57,54,46,40,36]],
  ['SH-402', 'Salt Air Popover Shirt', 'Womenswear', 'Shirts', 'Long sleeve', 'White', 'Summer 2025', 75, 'White cotton-blend shirt with a split neckline, full-length sleeves and a relaxed cut.', [58,73,84,80,67,56,45,37]],
  ['SH-403', 'Northline Stripe Shirt', 'Menswear', 'Shirts', 'Short sleeve', 'Blue / White Stripe', 'Autumn 2025', 74, 'Short-sleeved white cotton shirt with vertical blue stripes, an open collar and a button front.', [41,54,63,64,53,45,37,31]],
  ['JK-501', 'Workshop Hooded Coat', 'Womenswear', 'Jackets', 'Hooded coat', 'Navy', 'Autumn 2025', 129, 'Navy hooded coat with a long silhouette, front buttons and a broad storm flap.', [31,44,53,57,50,41,35,29]],
  ['JK-502', 'Westbound Biker Jacket', 'Womenswear', 'Jackets', 'Biker jacket', 'Black', 'Autumn 2025', 119, 'Cropped black high-shine biker jacket with snap lapels and angled zip pockets.', [34,47,55,50,47,42,36,30]],
  ['JK-503', 'Transit High-Collar Jacket', 'Womenswear', 'Jackets', 'Zip jacket', 'Stone', 'Winter 2025', 145, 'Stone zip-front jacket with a high collar, long sleeves and diagonal hand pockets.', [28,43,57,63,58,46,39,32]],
];

export const sharedKnitwearMetadata = {
  department: 'Womenswear', category: 'Knitwear', subcategory: 'Sleeveless',
  colour: 'Ivory', season: 'Autumn/Winter', price: 129,
};

function sleevelessKnit(id, name, description, sales) {
  return { ...sharedKnitwearMetadata, id, name, description, sales, image: `/products/${id}.jpg` };
}

export const heritageComparables = [
  sleevelessKnit('FD-101', 'Heritage Cable Vest', 'Classic ivory sleeveless vest with raised diamond cable and eyelet motifs, an easy layering shape and a ribbed hem.', [61,84,103,98,78,65,56,47]),
  sleevelessKnit('FD-102', 'Minimal Fine-Knit Top', 'Understated ivory fine-knit sleeveless top with a close crew neckline and a clean straight hem.', [33,43,51,49,43,39,32,30]),
  sleevelessKnit('FD-103', 'Longline Chunky Vest', 'Contemporary ivory vest with a chunky rib knit, roll neck, relaxed shoulders and a longline hem.', [41,50,62,77,81,76,67,58]),
];

export const catalogue = [
  ...assortment.map(([id, name, department, category, subcategory, colour, season, price, description, sales]) =>
    ({ id, name, department, category, subcategory, colour, season, price, description, sales, image: `/products/${id}.jpg` })),
  ...heritageComparables,
];

export const examples = [
  {
    ...sleevelessKnit('FD-EX1', 'Whitmore Heritage Knit Vest',
      'Ivory sleeveless heritage vest with braided cable and seed-stitch panels, a classic crew neckline and a broad ribbed hem.', []),
    label: 'Heritage knitwear',
  },
  {
    id: 'EX-002', label: 'Wide-leg denim', name: 'Rowan Wide-Leg Jean', category: 'Denim', price: 94,
    description: 'Dark indigo high-rise jeans with relaxed wide legs, subtle tonal fading and warm contrast topstitching.',
    image: '/products/EX-002.jpg',
  },
  {
    id: 'EX-003', label: 'Premium polo', name: 'Alder Cotton Polo', category: 'Polos', price: 89,
    description: 'Deep navy short-sleeved cotton piqué polo with a structured collar, two-button placket and neat ribbed cuffs.',
    image: '/products/EX-003.jpg',
  },
];

export function productText({ name, category, description }) {
  return `${category}: ${name}. ${description}`;
}
