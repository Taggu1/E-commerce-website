/* data.js - the 12 products used by seed.js. The API serves these; the frontend
   has no hard-coded product content of its own.
   `hue` + `shape` only drive the placeholder artwork drawn in js/common.js. */
module.exports = [
  { name: 'Handwoven Kilim Rug, 160×230', category: 'Textiles', price: 2850, oldPrice: null, rating: 4.8, reviews: 126, stock: 6, hue: 12, shape: 'stripes', colors: ['Rust', 'Indigo', 'Sand'], featured: true,
    blurb: 'A flat-weave wool rug made by artisans in Fayoum. Reversible, durable and soft underfoot.',
    details: ['100% wool, natural dyes', '160 × 230 cm', 'Spot clean or dry clean', 'Handmade: small variations are normal'] },

  { name: 'Linen Throw Blanket', category: 'Textiles', price: 640, oldPrice: null, rating: 4.6, reviews: 84, stock: 20, hue: 150, shape: 'stripes', colors: ['Sage', 'Oat', 'Charcoal'], featured: false,
    blurb: 'Stonewashed linen that gets softer with every wash. Light enough for summer evenings.',
    details: ['100% European linen', '130 × 180 cm', 'Machine washable at 30°C'] },

  { name: 'Cotton Cushion Cover Set (2)', category: 'Textiles', price: 380, oldPrice: 450, rating: 4.4, reviews: 61, stock: 35, hue: 200, shape: 'stripes', colors: ['Blue', 'Ochre'], featured: true,
    blurb: 'Two woven cushion covers with a hidden zip. Inserts not included.',
    details: ['Cotton canvas', '45 × 45 cm', 'Hidden zip closure'] },

  { name: 'Stoneware Bowl Set (4)', category: 'Kitchen', price: 520, oldPrice: null, rating: 4.7, reviews: 97, stock: 14, hue: 30, shape: 'bowl', colors: ['Cream', 'Speckled grey'], featured: true,
    blurb: 'Hand-glazed bowls that sit comfortably in one hand. Oven, microwave and dishwasher safe.',
    details: ['Stoneware, food-safe glaze', 'Ø 15 cm each', 'Set of 4'] },

  { name: 'Olive Wood Serving Board', category: 'Kitchen', price: 410, oldPrice: null, rating: 4.5, reviews: 73, stock: 9, hue: 40, shape: 'board', colors: ['Natural'], featured: false,
    blurb: 'Each board is cut from a single piece of olive wood, so no two grain patterns match.',
    details: ['Olive wood', '38 × 20 cm', 'Hand wash, oil monthly'] },

  { name: 'Copper Turkish Coffee Pot', category: 'Kitchen', price: 295, oldPrice: null, rating: 4.9, reviews: 210, stock: 0, hue: 18, shape: 'bowl', colors: ['Copper'], featured: false,
    blurb: 'The traditional ibrik, hammered by hand and tin-lined. Serves two small cups.',
    details: ['Copper with tin lining', '300 ml', 'Hand wash only'] },

  { name: 'Brass Table Lamp', category: 'Lighting', price: 1180, oldPrice: null, rating: 4.6, reviews: 52, stock: 7, hue: 45, shape: 'lamp', colors: ['Brushed brass', 'Black'], featured: true,
    blurb: 'A solid brass base with a linen shade. Gives a warm, low glow for reading corners.',
    details: ['Brass base, linen shade', 'H 46 cm', 'E27 bulb (not included)'] },

  { name: 'Woven Pendant Shade', category: 'Lighting', price: 760, oldPrice: 890, rating: 4.3, reviews: 38, stock: 11, hue: 35, shape: 'lamp', colors: ['Natural', 'Black'], featured: false,
    blurb: 'Palm-fibre pendant that throws a pattern of light across the ceiling.',
    details: ['Palm fibre', 'Ø 40 cm', 'Cable length 120 cm'] },

  { name: 'Beeswax Candle Trio', category: 'Lighting', price: 210, oldPrice: null, rating: 4.7, reviews: 144, stock: 50, hue: 48, shape: 'candle', colors: ['Natural'], featured: true,
    blurb: 'Three hand-dipped candles that burn slowly and cleanly, with a faint honey scent.',
    details: ['100% beeswax', 'Burns ~25 hours each', 'Cotton wick'] },

  { name: 'Ceramic Vase, Tall', category: 'Decor', price: 480, oldPrice: null, rating: 4.5, reviews: 66, stock: 16, hue: 190, shape: 'vase', colors: ['Teal', 'White'], featured: false,
    blurb: 'A tall bottle-neck vase for dried stems or a single branch.',
    details: ['Glazed ceramic', 'H 38 cm', 'Waterproof inside'] },

  { name: 'Mashrabiya Wall Panel', category: 'Decor', price: 1450, oldPrice: null, rating: 4.8, reviews: 29, stock: 4, hue: 25, shape: 'grid', colors: ['Walnut', 'Whitewash'], featured: true,
    blurb: 'A turned-wood lattice panel inspired by traditional Cairo screens. Ready to hang.',
    details: ['Solid beech', '60 × 60 cm', 'Wall hooks included'] },

  { name: 'Jute Storage Basket', category: 'Decor', price: 330, oldPrice: null, rating: 4.2, reviews: 47, stock: 25, hue: 42, shape: 'basket', colors: ['Natural', 'Grey'], featured: false,
    blurb: 'A sturdy lined basket for blankets, toys or laundry. Folds flat for storage.',
    details: ['Jute with cotton lining', 'Ø 38 × H 35 cm', 'Wipe clean'] },
];
