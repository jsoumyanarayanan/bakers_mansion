/**
 * Baker's Mansion: business facts and the printed menu.
 * Source: the owner's printed 11-page menu (March 2024, updated March 2026) and facts confirmed by JSN.
 * Prices are in rupees, exactly as printed. Fully vegetarian.
 * Do not add items, prices or numbers that are not in the printed menu.
 */

export type Size = { label: string; price: number };
export type MenuItem = { id: string; name: string; price?: number; sizes?: Size[]; note?: string };
export type Section = { id: string; name: string; printedName?: string; blurb?: string; items: MenuItem[] };

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const PHONE_MAIN = { display: "+91 98843 46060", tel: "tel:+919884346060", wa: "919884346060" };
export const PHONE_ALT = { display: "+91 87784 03470", tel: "tel:+918778403470" };
export const EMAIL = "niranjan.ramanathan@bakersmansion.com";
export const GOOGLE_LISTING = "https://maps.app.goo.gl/dFXyh3jiFesCXayg9?g_st=ac";

export const waLink = (text?: string) => `https://wa.me/${PHONE_MAIN.wa}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const ORDER_TEXT = "Hi Baker's Mansion, I would like to place an order.";

export type Branch = {
  id: string;
  name: string;
  area: string;
  address: string;
  directions: string;
  reviews?: string;
  postalCode: string;
  geo?: { lat: number; lng: number };
};

export const branches: Branch[] = [
  {
    id: "tambaram",
    name: "Mappedu, Tambaram",
    area: "Tambaram",
    address: "5A/610, Vengambakkam Main Road, Mappedu, Tambaram, Chennai - 126",
    // No Google listing link was provided for this branch yet: Maps search of the printed address.
    directions: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Baker's Mansion, 5A/610, Vengambakkam Main Road, Mappedu, Tambaram, Chennai 600126")}`,
    postalCode: "600126",
  },
  {
    id: "new-perungalathur",
    name: "Aalapakkam, New Perungalathur",
    area: "New Perungalathur",
    address: "A6, Aandal Complex, NGO Nagar, Aalapakkam, New Perungalathur, Chennai - 600063",
    directions: GOOGLE_LISTING,
    reviews: GOOGLE_LISTING,
    postalCode: "600063",
    geo: { lat: 12.8900747, lng: 80.115593 },
  },
];

export const settings = {
  name: "Baker's Mansion",
  tagline: "Bakes & Fries",
  coverLine: "We Love to Bake",
  promise: "Enjoy the Sweetness of heaven",
  story: "We are locally crafted food & cakes, serving since 2010.",
  since: 2010,
  hours: { open: "11:00", close: "21:00" },
  lastOrderMins: 0,
  delivery: {
    radiusKm: 8,
    slabs: [
      { uptoKm: 3, fee: 20 },
      { uptoKm: 5, fee: 40 },
      { uptoKm: 8, fee: 60 },
    ],
    beyond: 80,
    freeAbove: 499,
    minOrder: 149,
  },
  // Confirmed that custom cakes need advance notice; the amount is not decided yet.
  cakeNotice: "[to be confirmed]",
};

export const cakeExtras = [
  { id: "pullover", name: "Pull Over Cake", price: "₹300 extra per kg" },
  { id: "shape", name: "Shape cake / on top", price: "₹100 extra (minimum 3 kg)" },
  { id: "eggless", name: "Eggless cake", price: "₹100 extra per kg" },
  { id: "fruit", name: "Fruit decoration", price: "₹200 extra per kg" },
  { id: "choco", name: "Chocolate decoration", price: "₹150 extra per kg" },
  { id: "photo", name: "Photo cake", price: "₹250 extra per A4 sheet" },
];

const items = (list: [string, number, string?][]): MenuItem[] => list.map(([name, price, note]) => ({ id: slug(name), name, price, note }));
const cakes = (list: [string, number, number][]): MenuItem[] =>
  list.map(([name, half, one]) => ({ id: slug(name), name, sizes: [{ label: "½ kg", price: half }, { label: "1 kg", price: one }] }));

/** Printed sections, in book order. */
export const sections: Section[] = [
  {
    id: "chaat",
    name: "Chaat",
    printedName: "Chat",
    items: items([
      ["Pani Puri", 30, "7 pieces"],
      ["Sukha Puri", 40],
      ["Vada Pav", 40],
      ["Channa Masala", 50],
      ["Dahi Samosa", 50],
      ["Dahi Chat", 55],
      ["Sev Puri", 55],
      ["Samosa Chat", 55],
      ["Veg Roll Channa", 55],
      ["Masala Puri", 55],
      ["Aloo Chat", 55],
      ["Bread Channa", 55],
      ["Papdi Chat", 55],
      ["Bhel Puri", 55],
      ["Cutlet Channa", 55],
      ["Dahi Bhel", 60],
      ["Dahi Papdi Chat", 60],
      ["Dahi Puri", 60],
      ["Mix Chat", 60],
      ["Paneer Bhel", 65],
      ["Paneer Chat", 65],
      ["Paneer Sev Puri", 65],
      ["Paneer Papdi Chat", 65],
      ["Pav Bhaji", 65],
    ]),
  },
  {
    id: "cakes",
    name: "Fresh Cream Cake",
    blurb: "½ kg and 1 kg. Extras below.",
    items: cakes([
      ["Vanilla", 300, 550],
      ["Black forest", 300, 550],
      ["White Forest", 350, 600],
      ["Butterscotch", 350, 650],
      ["Fruita Forest", 350, 750],
      ["Mango", 350, 600],
      ["Pineapple", 350, 600],
      ["Strawberry", 350, 600],
      ["Black Currant", 350, 700],
      ["Litchi Strawberry", 400, 750],
      ["Choco Vanilla", 350, 700],
      ["Berry Blast", 400, 800],
      ["Choco strawberry", 375, 750],
      ["Choco mango", 375, 750],
      ["Berry Mango", 400, 800],
      ["Honey almond", 450, 850],
      ["Cashew khoa cake", 450, 800],
      ["Pista cake", 450, 850],
      ["Choco Mocha", 400, 800],
      ["Blueberry", 400, 800],
      ["Choco scotch", 450, 850],
      ["German Black forest", 400, 800],
      ["Irish Coffee", 400, 750],
      ["Choco Caramel", 450, 800],
      ["Choco Truffle", 400, 800],
      ["Choco Almond", 450, 850],
      ["Caramel Scotch", 450, 850],
      ["Wine Cake", 450, 900],
      ["Choco Fudge", 475, 850],
      ["Cheese Cake", 550, 1000],
      ["Red Velvet", 550, 1000],
      ["Bakers mansion special", 600, 1200],
      ["Rainbow", 650, 1200],
      ["Piñata cake", 650, 1200],
      ["Rasamalai cake", 800, 1600],
      ["Gulab Jamun Cake", 600, 1200],
      ["Choco mousse cake", 550, 1000],
      ["Dream Cake", 650, 1200],
      ["Tres Leches", 650, 1200],
      ["Rosemilk Cake", 500, 900],
      ["Triple Berry Cake", 450, 850],
      ["Royal Butterscotch", 600, 1100],
    ]),
  },
];

/** Book order of all printed sections. Sections whose page has not been loaded yet are filled in from the printed PDF. */
export const sectionOrder = [
  "chaat",
  "sandwich",
  "chocolate",
  "club-sandwich",
  "out-of-the-book",
  "pizza-sandwich",
  "toasty",
  "fries",
  "quick-bites",
  "burger",
  "pizza",
  "milk-shake",
  "lassi",
  "mocktails",
  "fresh-juice",
  "cakes",
  "ice-cream",
  "desserts",
  "beverages",
];

export const menu = sectionOrder.map((id) => sections.find((s) => s.id === id)).filter((s): s is Section => !!s && s.items.length > 0);

export const allItems = menu.flatMap((s) => s.items.map((i) => ({ ...i, sectionId: s.id, sectionName: s.name })));

export const fromPrice = (i: MenuItem) => i.price ?? Math.min(...(i.sizes ?? []).map((s) => s.price));
