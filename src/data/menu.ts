/**
 * Baker's Mansion: business facts and the printed menu.
 * Source: the owner's printed 11-page menu (March 2024, updated March 2026) and facts confirmed by JSN.
 * Prices are in rupees, exactly as printed. Fully vegetarian.
 * Do not add items, prices or numbers that are not in the printed menu.
 */

export type Size = { label: string; price: number };
export type MenuItem = { id: string; name: string; price?: number; sizes?: Size[]; note?: string; group?: string };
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

type Row = [name: string, price: number, note?: string];
const items = (list: Row[], group?: string): MenuItem[] => list.map(([name, price, note]) => ({ id: slug(name), name, price, note, group }));
const cakes = (list: [string, number, number][]): MenuItem[] =>
  list.map(([name, half, one]) => ({ id: slug(name), name, sizes: [{ label: "½ kg", price: half }, { label: "1 kg", price: one }] }));
/** Some names repeat inside one printed section; keep both, with unique ids. */
const uniq = (list: MenuItem[]): MenuItem[] => {
  const seen: Record<string, number> = {};
  return list.map((i) => {
    seen[i.id] = (seen[i.id] ?? 0) + 1;
    return seen[i.id] > 1 ? { ...i, id: `${i.id}-${seen[i.id]}` } : i;
  });
};

/**
 * The printed menu (11 pages, "New menu 1.pdf"), section by section, in book order.
 * Two-column printed lists are read left column first, then right column.
 */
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
    id: "sandwich",
    name: "Sandwich",
    items: uniq([
      ...items(
        [
          ["Cheese Sandwich", 50],
          ["Veg Sandwich", 60],
          ["Chilli Cheese Toast", 60],
          ["Veg Mayonnaise", 60],
          ["Veg Cheese Sandwich", 65],
          ["Butter Masala Sandwich", 65],
          ["Mint Mayonnaise Veg", 65],
          ["Chilli Cheese Toast", 65],
          ["Veg Grilled BBQ", 75],
          ["Schezwan veg", 75],
          ["Family Spl Veg", 75],
          ["Crispy Veg", 95],
        ],
        "Veg",
      ),
      ...items(
        [
          ["Mushroom Sandwich", 75],
          ["Hot & Spicy Mushroom", 75],
          ["Spicy Mayo Mushroom", 75],
          ["Schezwan Mushroom", 75],
        ],
        "Mushroom",
      ),
      ...items(
        [
          ["Corn Cheese Sandwich", 70],
          ["Yummy / Mayo Corn", 75],
          ["Spicy Mayo Corn", 75],
          ["Butter Masala Corn", 75],
          ["Schezwan Corn", 75],
          ["Hot & Spicy Corn", 75],
        ],
        "Corn",
      ),
      ...items(
        [
          ["Fresh Paneer/Mayo Paneer", 75],
          ["Spicy Mayo/Chilly Paneer", 75],
          ["Paneer Butter Masala", 75],
          ["Schezwan paneer", 75],
          ["Hot & Sweet Paneer", 75],
        ],
        "Paneer",
      ),
    ]),
  },
  {
    id: "chocolate",
    name: "Chocolate",
    blurb: "Sweet sandwiches",
    items: items([
      ["Bread Jam Toast", 50],
      ["Blackforest/Whiteforest", 65],
      ["Choco Strawberry", 75],
      ["Choco Mango", 75],
      ["Mixed Chocolate", 75],
      ["Dry Fruit Chocolate", 95],
    ]),
  },
  {
    id: "club-sandwich",
    name: "Club Sandwich",
    items: items([
      ["3 layered club", 110],
      ["Mexican Club", 120],
      ["Chocolate Club", 130],
    ]),
  },
  {
    id: "out-of-the-book",
    name: "Out of the Book",
    items: items([
      ["Icecream Sandwich", 80],
      ["Murukku Sandwich", 80],
      ["Samosa Sandwich", 80],
      ["Aloo Bhujia", 80],
    ]),
  },
  {
    id: "pizza-sandwich",
    name: "Pizza Sandwich",
    items: items([
      ["Veg", 85],
      ["Paneer", 90],
      ["Sweet corn", 90],
      ["Mushroom", 90],
      ["Grilled Mexican Toast", 95],
      ["Tandoori Cheese", 95],
    ]),
  },
  {
    id: "toasty",
    name: "Toasty",
    items: items([
      ["Veg", 90],
      ["Corn", 95],
      ["Paneer", 95],
      ["Mushroom", 95],
      ["Bakers Mansion Spl", 110],
    ]),
  },
  {
    id: "fries",
    name: "Fries",
    items: items([
      ["Plain Fries Salted", 65],
      ["Salt & Pepper Fries", 70],
      ["Masala Fries", 75],
      ["Cheese Fries", 85],
      ["Hot & Spicy Fries", 85],
      ["Bakers Mansion Spl", 90],
    ]),
  },
  {
    id: "quick-bites",
    name: "Quick Bites",
    items: items([
      ["Smilies", 70],
      ["Veg nuggets", 75],
      ["Veg Fingers", 75],
      ["Veg Popcorn", 75],
      ["Potato Wedges", 75],
      ["Corn Nuggets", 75],
    ]),
  },
  {
    id: "burger",
    name: "Burger",
    items: items([
      ["Crispy Veg Burger", 90],
      ["Veg Supreme Burger", 100],
      ["Hot Flamming Burger", 110],
      ["Veg Chilli Cheese", 110],
      ["Zinger Paneer Burger", 130],
      ["Bakers Mansion Spl", 130],
      ["Cheesy Juicy Burger", 140],
      ["King Veg Burger", 150],
    ]),
  },
  {
    id: "pizza",
    name: "Pizza",
    items: items([
      ["Margherita", 130],
      ["Desi Mushroom", 140],
      ["Desi Paneer", 140],
      ["Farmhouse", 140],
      ["Veg Overloaded", 140],
      ["Veg Paradise", 140],
      ["Cheese n Corn", 140],
      ["Peppy Paneer", 150],
    ]),
  },
  {
    id: "milk-shake",
    name: "Milk Shake",
    items: items([
      ["Fig", 50],
      ["Pomegranate", 60],
      ["Apple", 75],
      ["Black Currant", 80],
      ["Mango", 80],
      ["Strawberry", 80],
      ["Vanilla", 80],
      ["Butterscotch", 80],
      ["Banana", 80],
      ["Choco Banana", 85],
      ["Cold Coffee", 85],
      ["Chocolate", 85],
      ["Oreo Shake", 90],
      ["Kitkat Shake", 100],
    ]),
  },
  {
    id: "lassi",
    name: "Lassi",
    items: items([
      ["Sweet Lassi", 45],
      ["Strawberry Lassi", 50],
      ["Mango Lassi", 50],
    ]),
  },
  {
    id: "mocktails",
    name: "Mocktails",
    items: items([
      ["Orange", 60],
      ["Mango", 60],
      ["Litchi", 60],
      ["Strawberry", 60],
      ["Pineapple", 60],
      ["Grape", 50],
      ["Mojito", 65],
      ["Blue Curacao", 70],
      ["kiwi", 70],
      ["Green Apple", 70],
      ["Pina Colada", 70],
    ]),
  },
  {
    id: "fresh-juice",
    name: "Fresh Juice",
    items: items([
      ["Lemon", 30],
      ["Lemon Soda", 35],
      ["Lemon Mint", 40],
      ["Lemon Grape", 40],
      ["Ginger Lemon", 40],
      ["Watermelon", 45],
      ["Pineapple", 45],
      ["Mosambi", 45],
      ["Orange", 50],
      ["Carrot", 55],
      ["Fig", 55],
      ["Pomegranate", 65],
      ["Apple", 75],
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
  {
    id: "ice-cream",
    name: "Ice-Cream on Scoop",
    items: items([
      ["Vanilla", 109],
      ["Mango", 109],
      ["Strawberry", 109],
      ["Butter scotch", 109],
      ["Black currant", 119],
      ["Chocolate", 129],
    ]),
  },
  {
    id: "desserts",
    name: "Desserts",
    items: items([
      ["Fried Icecream", 60],
      ["Croissant Chocolate Dip", 90],
      ["Brownie with Icecream", 110],
      ["Sizzling Brownie", 160],
    ]),
  },
  {
    id: "beverages",
    name: "Beverages",
    blurb: "Hot drinks",
    items: items([
      ["Tea", 12],
      ["Coffee", 17],
      ["Filter coffee", 25],
      ["Spl tea", 20],
      ["Lemon tea", 17],
      ["Black tea", 17],
      ["Milk", 17],
      ["Badam milk", 17],
      ["Sukku coffee", 17],
      ["Green tea", 25],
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
