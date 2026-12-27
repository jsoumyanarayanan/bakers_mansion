/**
 * Section photos: free Unsplash photos (Unsplash License: free for commercial use, no attribution required).
 * Hand-picked for a pure-vegetarian menu and checked visually. Served straight from Unsplash's image CDN
 * at the size each screen needs, up to 3840 px wide (4K) for banners on large, high-density screens.
 *
 * Keyed by section id, so sections loaded from a Google Sheet or database pick up the same photo.
 * To change a photo, replace the id with another Unsplash photo id (the part after "photo-" in its image URL).
 */
export type SectionImage = { id: string; alt: string };

export const sectionImages: Record<string, SectionImage> = {
  chaat: { id: "1788602563638-840d0d1d3ad2", alt: "Papdi chaat topped with yogurt, chutneys and pomegranate" },
  sandwich: { id: "1528735602780-2552fd46c7af", alt: "Grilled corn sandwiches with dipping sauces" },
  chocolate: { id: "1693858326799-3299d7317f69", alt: "Toasted bread with chocolate spread" },
  "club-sandwich": { id: "1540713434306-58505cf1b6fc", alt: "Stacked veg club sandwich with cucumber" },
  "out-of-the-book": { id: "1709689156424-16fe0e05b47b", alt: "Grilled sandwich with a cheesy filling and dip" },
  "pizza-sandwich": { id: "1790973690659-8c9ffe7dae4f", alt: "Grilled panini sandwich with fresh salad" },
  toasty: { id: "1621852004158-f3bc188ace2d", alt: "Toasted veg panini with greens" },
  fries: { id: "1630384060421-cb20d0e0649d", alt: "Golden french fries in a basket" },
  "quick-bites": { id: "1633959639799-6d3f66e05710", alt: "Herbed potato wedges on a white plate" },
  burger: { id: "1703575571928-41241f289cce", alt: "Crispy patty burger with fries" },
  pizza: { id: "1617470702892-e01504297e84", alt: "Vegetable pizza with cheese and peppers" },
  "milk-shake": { id: "1541658016709-82535e94bc69", alt: "Loaded chocolate milkshake" },
  lassi: { id: "1619898804188-e7bad4bd2127", alt: "Mango lassi in a glass with fresh mangoes" },
  mocktails: { id: "1654074519155-d95032576cdb", alt: "Mint mojito mocktail with crushed ice" },
  "fresh-juice": { id: "1613478223719-2ab802602423", alt: "Fresh orange juice with sliced oranges" },
  cakes: { id: "1692623615620-b48b8dba0fc8", alt: "White fresh cream cake topped with cherries" },
  "ice-cream": { id: "1629385744299-74b9cf013f52", alt: "Scoops of colourful ice cream" },
  desserts: { id: "1624353365286-3f8d62daad51", alt: "Chocolate brownie with scoops of ice cream" },
  beverages: { id: "1761483281417-778013dc0177", alt: "Hot tea poured into small clay cups" },
};

const WIDTHS = [400, 640, 960, 1280, 1920, 2560, 3840];

/** Unsplash CDN URL for a given width and aspect ratio (w/h). */
export function unsplashUrl(id: string, width: number, ratio: number, quality = 72) {
  const h = Math.round(width / ratio);
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=entropy&w=${width}&h=${h}&q=${quality}`;
}

export function unsplashSrcSet(id: string, ratio: number, maxWidth = 3840) {
  return WIDTHS.filter((w) => w <= maxWidth)
    .map((w) => `${unsplashUrl(id, w, ratio)} ${w}w`)
    .join(", ");
}
