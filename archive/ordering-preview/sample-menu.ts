/**
 * SAMPLE MENU for the design preview.
 * Names, prices and photos are placeholders until the owner's menu sheet arrives.
 * Prices are in paise and GST-inclusive.
 */
import type { AddonGroup, Category, Item, Offer } from "@/lib/types";

const rs = (n: number) => n * 100;

export const settings = {
  storeName: "Baker's Mansion",
  tagline: "Bakes & Fries",
  promise: "Enjoy the sweetness of heaven",
  phone: "+91 87784 03470",
  whatsapp: "918778403470",
  address: "5A/160, Ground Floor, JB Complex, Thiruvancherri Village, Selaiyur, Chennai",
  shop: { lat: 12.9206, lng: 80.1385 },
  upiId: "bakersmansion@upi",
  payeeName: "Baker's Mansion",
  hours: { open: "11:00", close: "21:00" },
  lastOrderMins: 20,
  radiusKm: 8,
  feeSlabs: [
    { uptoKm: 3, fee: rs(20) },
    { uptoKm: 5, fee: rs(40) },
    { uptoKm: 8, fee: rs(60) },
  ],
  beyondRadiusFee: rs(80),
  freeDeliveryAbove: rs(499),
  minOrder: rs(149),
  packagingPerOrder: 0,
  cashEnabled: true,
  payTimeoutMin: 15,
  slotMinutes: 30,
  scheduleDays: 7,
  fssai: "FSSAI licence no. to be added",
  gstin: "GSTIN to be added",
};

export const categories: Category[] = [
  { id: "bakes", name: "Fresh Bakes", slug: "bakes", tagline: "Puffs, buns and breads from the morning oven", art: { emoji: "🥐", from: "#f7b500", to: "#b85c00" } },
  { id: "cakes", name: "Celebration Cakes", slug: "cakes", tagline: "Order 24 hours ahead, written your way", art: { emoji: "🎂", from: "#f39ab0", to: "#8a2b4a" } },
  { id: "desserts", name: "Desserts", slug: "desserts", tagline: "Brownies, jars and pastries", art: { emoji: "🍰", from: "#ffd9a8", to: "#7a4a31" } },
  { id: "fries", name: "Fries & Snacks", slug: "fries", tagline: "Golden, crisp, loaded", art: { emoji: "🍟", from: "#ffd75e", to: "#c2410c" } },
  { id: "chaat", name: "Chaat Corner", slug: "chaat", tagline: "Evenings, 4 pm to 9 pm", art: { emoji: "🥙", from: "#9bd36b", to: "#2f6b1f" }, availableFrom: "16:00", availableTo: "21:00" },
  { id: "burgers", name: "Burgers, Rolls & Sandwiches", slug: "burgers", tagline: "Toasted, stacked, wrapped", art: { emoji: "🍔", from: "#ffb15e", to: "#7a2e0e" } },
  { id: "meals", name: "Chinese & Biryani", slug: "meals", tagline: "Wok-tossed and dum-cooked", art: { emoji: "🍛", from: "#ff9f5a", to: "#8b1e0f" } },
  { id: "drinks", name: "Shakes & Beverages", slug: "drinks", tagline: "Thick shakes and hot cups", art: { emoji: "🥤", from: "#b8a2ff", to: "#3b2a7a" } },
];

export const addonGroups: AddonGroup[] = [
  {
    id: "cake-options",
    name: "Make it yours",
    minSelect: 0,
    maxSelect: 3,
    addons: [
      { id: "eggless", name: "Eggless", price: rs(50) },
      { id: "candles", name: "Candles & knife", price: rs(20) },
      { id: "msg", name: "Message on cake", price: 0, isText: true, placeholder: "Happy Birthday Anu!" },
    ],
  },
  {
    id: "fries-extras",
    name: "Extras",
    minSelect: 0,
    maxSelect: 3,
    addons: [
      { id: "cheese", name: "Extra cheese", price: rs(30) },
      { id: "peri", name: "Peri-peri dust", price: rs(15) },
      { id: "mayo", name: "Garlic mayo dip", price: rs(20) },
    ],
  },
  {
    id: "burger-extras",
    name: "Add-ons",
    minSelect: 0,
    maxSelect: 2,
    addons: [
      { id: "b-cheese", name: "Cheese slice", price: rs(20) },
      { id: "b-fries", name: "Make it a meal (fries + drink)", price: rs(79) },
    ],
  },
  {
    id: "spice",
    name: "Spice level",
    minSelect: 1,
    maxSelect: 1,
    addons: [
      { id: "mild", name: "Mild", price: 0 },
      { id: "medium", name: "Medium", price: 0 },
      { id: "hot", name: "Hot", price: 0 },
    ],
  },
];

type Seed = Omit<Item, "slug" | "art"> & { art?: Item["art"]; emoji?: string };

const seeds: Seed[] = [
  // Fresh Bakes
  { id: "veg-puff", categoryId: "bakes", name: "Veg Puff", description: "Flaky butter pastry filled with spiced potato and peas.", diet: "VEG", price: rs(25), prepMinutes: 5, tags: ["bestseller"], emoji: "🥐", rating: 4.5, ratingCount: 312, soldThisWeek: 410, pairIds: ["ginger-tea", "cold-coffee"] },
  { id: "egg-puff", categoryId: "bakes", name: "Egg Puff", description: "Half boiled egg in masala, wrapped in golden puff pastry.", diet: "EGG", price: rs(30), prepMinutes: 5, tags: ["bestseller"], emoji: "🥚", rating: 4.6, ratingCount: 288, soldThisWeek: 365, pairIds: ["ginger-tea"] },
  { id: "chicken-puff", categoryId: "bakes", name: "Chicken Puff", description: "Pepper chicken kheema in a crisp, buttery shell.", diet: "NONVEG", price: rs(40), prepMinutes: 5, tags: ["bestseller"], emoji: "🍗", rating: 4.7, ratingCount: 401, soldThisWeek: 520, stockLeft: 3, pairIds: ["cold-coffee"] },
  { id: "paneer-puff", categoryId: "bakes", name: "Paneer Tikka Puff", description: "Smoky paneer tikka filling with onion and capsicum.", diet: "VEG", price: rs(40), prepMinutes: 5, tags: ["new"], emoji: "🧀", rating: 4.4, ratingCount: 64, soldThisWeek: 140 },
  { id: "bun-butter-jam", categoryId: "bakes", name: "Bun Butter Jam", description: "Soft milk bun, salted butter and mixed fruit jam.", diet: "VEG", price: rs(35), prepMinutes: 4, emoji: "🍞", rating: 4.3, ratingCount: 90, soldThisWeek: 120, pairIds: ["ginger-tea"] },
  { id: "honey-cake", categoryId: "bakes", name: "Honey Cake Slice", description: "Classic Chennai bakery honey cake with coconut and jam.", diet: "EGG", price: rs(30), prepMinutes: 2, tags: ["bestseller"], emoji: "🍯", rating: 4.6, ratingCount: 210, soldThisWeek: 300 },
  { id: "dilkush", categoryId: "bakes", name: "Dilkush", description: "Sweet bread stuffed with tutti frutti and coconut.", diet: "VEG", price: rs(45), prepMinutes: 2, emoji: "🥧", rating: 4.2, ratingCount: 70, soldThisWeek: 85 },
  { id: "butter-cookies", categoryId: "bakes", name: "Butter Cookies (250 g)", description: "Melt-in-the-mouth cookies, baked fresh every morning.", diet: "VEG", price: rs(120), prepMinutes: 2, shelfLife: "Best within 7 days", emoji: "🍪", rating: 4.5, ratingCount: 120, soldThisWeek: 95, tags: ["eggless"] },
  { id: "sandwich-bread", categoryId: "bakes", name: "Milk Bread Loaf", description: "Soft sliced milk bread, 400 g.", diet: "VEG", price: rs(50), prepMinutes: 2, emoji: "🍞", inStock: false, backAt: "17:00", rating: 4.4, ratingCount: 55 },

  // Cakes (prepaid, 24 h notice)
  {
    id: "black-forest", categoryId: "cakes", name: "Black Forest Cake", description: "Chocolate sponge, whipped cream, cherries and dark chocolate shavings.", diet: "EGG", price: rs(550), prepMinutes: 30, preorderHours: 24, prepayRequired: true, tags: ["bestseller"], emoji: "🎂",
    variants: [{ id: "bf-05", name: "0.5 kg", price: rs(550) }, { id: "bf-1", name: "1 kg", price: rs(1000) }, { id: "bf-2", name: "2 kg", price: rs(1900) }],
    addonGroupIds: ["cake-options"], serves: "0.5 kg serves 4 to 6", rating: 4.7, ratingCount: 180, soldThisWeek: 42,
  },
  {
    id: "red-velvet", categoryId: "cakes", name: "Red Velvet Cake", description: "Velvety cocoa layers with cream cheese frosting.", diet: "EGG", price: rs(650), prepMinutes: 30, preorderHours: 24, prepayRequired: true, tags: ["chef"], emoji: "❤️",
    variants: [{ id: "rv-05", name: "0.5 kg", price: rs(650) }, { id: "rv-1", name: "1 kg", price: rs(1200) }],
    addonGroupIds: ["cake-options"], rating: 4.8, ratingCount: 96, soldThisWeek: 30,
  },
  {
    id: "butterscotch", categoryId: "cakes", name: "Butterscotch Crunch Cake", description: "Butterscotch sponge, praline crunch and caramel drizzle.", diet: "EGG", price: rs(500), prepMinutes: 30, preorderHours: 24, prepayRequired: true, emoji: "🍮",
    variants: [{ id: "bs-05", name: "0.5 kg", price: rs(500) }, { id: "bs-1", name: "1 kg", price: rs(950) }],
    addonGroupIds: ["cake-options"], rating: 4.6, ratingCount: 140, soldThisWeek: 36,
  },
  {
    id: "choco-truffle", categoryId: "cakes", name: "Chocolate Truffle Cake", description: "Rich dark chocolate ganache layered cake.", diet: "EGG", price: rs(600), prepMinutes: 30, preorderHours: 24, prepayRequired: true, tags: ["bestseller"], emoji: "🍫",
    variants: [{ id: "ct-05", name: "0.5 kg", price: rs(600) }, { id: "ct-1", name: "1 kg", price: rs(1100) }],
    addonGroupIds: ["cake-options"], rating: 4.8, ratingCount: 220, soldThisWeek: 51,
  },

  // Desserts
  { id: "brownie", categoryId: "desserts", name: "Walnut Brownie", description: "Fudgy brownie studded with toasted walnuts.", diet: "EGG", price: rs(80), prepMinutes: 3, tags: ["bestseller"], emoji: "🟫", allergens: ["nuts", "gluten", "dairy"], rating: 4.7, ratingCount: 260, soldThisWeek: 190, pairIds: ["cold-coffee"] },
  { id: "sizzling-brownie", categoryId: "desserts", name: "Sizzling Brownie", description: "Hot brownie on a sizzler with vanilla ice cream and chocolate sauce.", diet: "EGG", price: rs(180), prepMinutes: 10, tags: ["chef"], emoji: "🔥", rating: 4.8, ratingCount: 88, soldThisWeek: 60 },
  { id: "jar-cake", categoryId: "desserts", name: "Choco Jar Cake", description: "Layers of chocolate sponge, ganache and cream in a jar.", diet: "EGG", price: rs(150), prepMinutes: 3, tags: ["new"], emoji: "🫙", rating: 4.5, ratingCount: 45, soldThisWeek: 70 },
  { id: "pineapple-pastry", categoryId: "desserts", name: "Pineapple Pastry", description: "Light sponge, fresh cream and pineapple.", diet: "EGG", price: rs(60), prepMinutes: 2, emoji: "🍍", rating: 4.4, ratingCount: 150, soldThisWeek: 110 },
  { id: "tres-leches", categoryId: "desserts", name: "Rasmalai Tres Leches", description: "Milk-soaked sponge with saffron, cardamom and pistachio.", diet: "EGG", price: rs(140), prepMinutes: 3, tags: ["chef", "new"], emoji: "🥛", rating: 4.9, ratingCount: 40, soldThisWeek: 55 },
  { id: "eggless-choco-cupcake", categoryId: "desserts", name: "Eggless Choco Cupcake", description: "Moist chocolate cupcake with ganache swirl.", diet: "VEG", price: rs(55), prepMinutes: 2, tags: ["eggless"], emoji: "🧁", rating: 4.3, ratingCount: 60, soldThisWeek: 75 },

  // Fries & Snacks
  { id: "salted-fries", categoryId: "fries", name: "Classic Salted Fries", description: "Crisp golden fries with sea salt.", diet: "VEG", price: rs(90), prepMinutes: 8, tags: ["bestseller"], emoji: "🍟", addonGroupIds: ["fries-extras"], variants: [{ id: "sf-r", name: "Regular", price: rs(90) }, { id: "sf-l", name: "Large", price: rs(130) }], rating: 4.5, ratingCount: 330, soldThisWeek: 280, pairIds: ["mojito", "veg-burger"] },
  { id: "peri-fries", categoryId: "fries", name: "Peri-Peri Fries", description: "Fries tossed in fiery peri-peri spice.", diet: "VEG", price: rs(110), prepMinutes: 8, tags: ["spicy", "bestseller"], emoji: "🌶️", addonGroupIds: ["fries-extras"], rating: 4.6, ratingCount: 260, soldThisWeek: 240, pairIds: ["mojito"] },
  { id: "loaded-cheese-fries", categoryId: "fries", name: "Loaded Cheese Fries", description: "Fries under molten cheese sauce, jalapeño and herbs.", diet: "VEG", price: rs(150), prepMinutes: 10, tags: ["chef"], emoji: "🧀", addonGroupIds: ["fries-extras"], rating: 4.7, ratingCount: 190, soldThisWeek: 170 },
  { id: "chicken-popcorn", categoryId: "fries", name: "Chicken Popcorn", description: "Bite-size crunchy fried chicken with dip.", diet: "NONVEG", price: rs(160), prepMinutes: 10, tags: ["bestseller"], emoji: "🍗", rating: 4.6, ratingCount: 210, soldThisWeek: 200 },
  { id: "veg-nuggets", categoryId: "fries", name: "Veg Nuggets (6 pcs)", description: "Crumbed veggie nuggets with tomato dip.", diet: "VEG", price: rs(110), prepMinutes: 8, emoji: "🥕", rating: 4.2, ratingCount: 80, soldThisWeek: 60 },
  { id: "samosa", categoryId: "fries", name: "Punjabi Samosa (2 pcs)", description: "Crisp pastry, spiced potato, mint chutney.", diet: "VEG", price: rs(40), prepMinutes: 5, emoji: "🥟", rating: 4.4, ratingCount: 140, soldThisWeek: 150, pairIds: ["ginger-tea"] },

  // Chaat Corner (evenings)
  { id: "pani-puri", categoryId: "chaat", name: "Pani Puri", description: "Six crisp puris, spiced potato and tangy mint water.", diet: "VEG", price: rs(50), prepMinutes: 6, tags: ["bestseller"], emoji: "🫧", rating: 4.6, ratingCount: 240, soldThisWeek: 260 },
  { id: "bhel-puri", categoryId: "chaat", name: "Bhel Puri", description: "Puffed rice, sev, onion, tomato and chutneys.", diet: "VEG", price: rs(60), prepMinutes: 5, emoji: "🥗", rating: 4.4, ratingCount: 130, soldThisWeek: 140 },
  { id: "samosa-chaat", categoryId: "chaat", name: "Samosa Chaat", description: "Crushed samosa, chole, curd, sweet and green chutney.", diet: "VEG", price: rs(80), prepMinutes: 7, tags: ["bestseller"], emoji: "🥣", rating: 4.7, ratingCount: 160, soldThisWeek: 170 },
  { id: "dahi-puri", categoryId: "chaat", name: "Dahi Puri", description: "Puris filled with potato, chilled curd and chutneys.", diet: "VEG", price: rs(70), prepMinutes: 6, emoji: "🍶", rating: 4.5, ratingCount: 110, soldThisWeek: 100 },
  { id: "masala-puri", categoryId: "chaat", name: "Masala Puri", description: "Chennai-style hot pea masala over crushed puris.", diet: "VEG", price: rs(60), prepMinutes: 6, tags: ["spicy"], emoji: "🌶️", rating: 4.5, ratingCount: 95, soldThisWeek: 90 },
  { id: "pav-bhaji", categoryId: "chaat", name: "Pav Bhaji", description: "Buttery bhaji with two toasted pavs, onion and lemon.", diet: "VEG", price: rs(110), prepMinutes: 10, tags: ["chef"], emoji: "🍲", rating: 4.6, ratingCount: 120, soldThisWeek: 115 },

  // Burgers, rolls, sandwiches
  { id: "veg-burger", categoryId: "burgers", name: "Crispy Veg Burger", description: "Crumbed veg patty, lettuce, tomato and house mayo.", diet: "VEG", price: rs(99), prepMinutes: 10, emoji: "🍔", addonGroupIds: ["burger-extras"], rating: 4.3, ratingCount: 150, soldThisWeek: 130, pairIds: ["salted-fries", "mojito"] },
  { id: "chicken-burger", categoryId: "burgers", name: "Fried Chicken Burger", description: "Crunchy chicken fillet, slaw and spicy mayo.", diet: "NONVEG", price: rs(149), prepMinutes: 12, tags: ["bestseller"], emoji: "🍔", addonGroupIds: ["burger-extras"], rating: 4.6, ratingCount: 230, soldThisWeek: 190, pairIds: ["peri-fries", "mojito"] },
  { id: "paneer-roll", categoryId: "burgers", name: "Paneer Tikka Roll", description: "Charred paneer tikka, onions and mint mayo in a paratha.", diet: "VEG", price: rs(120), prepMinutes: 10, emoji: "🌯", rating: 4.5, ratingCount: 110, soldThisWeek: 100 },
  { id: "chicken-shawarma", categoryId: "burgers", name: "Chicken Shawarma", description: "Grilled chicken, garlic toum and pickles in rumali.", diet: "NONVEG", price: rs(130), prepMinutes: 10, tags: ["bestseller"], emoji: "🌯", rating: 4.7, ratingCount: 310, soldThisWeek: 260, inStock: false },
  { id: "club-sandwich", categoryId: "burgers", name: "Veg Club Sandwich", description: "Triple-decker with veggies, cheese and coleslaw.", diet: "VEG", price: rs(130), prepMinutes: 10, emoji: "🥪", rating: 4.3, ratingCount: 70, soldThisWeek: 60 },

  // Chinese & Biryani
  { id: "veg-noodles", categoryId: "meals", name: "Veg Hakka Noodles", description: "Wok-tossed noodles with crunchy vegetables.", diet: "VEG", price: rs(140), prepMinutes: 12, emoji: "🍜", addonGroupIds: ["spice"], rating: 4.3, ratingCount: 140, soldThisWeek: 110 },
  { id: "chicken-fried-rice", categoryId: "meals", name: "Chicken Fried Rice", description: "Egg, chicken and spring onion fried rice.", diet: "NONVEG", price: rs(170), prepMinutes: 12, tags: ["bestseller"], emoji: "🍚", addonGroupIds: ["spice"], rating: 4.5, ratingCount: 260, soldThisWeek: 210 },
  { id: "gobi-manchurian", categoryId: "meals", name: "Gobi Manchurian", description: "Crispy cauliflower in tangy Indo-Chinese sauce.", diet: "VEG", price: rs(130), prepMinutes: 12, tags: ["spicy"], emoji: "🥦", addonGroupIds: ["spice"], rating: 4.4, ratingCount: 170, soldThisWeek: 140 },
  { id: "chicken-biryani", categoryId: "meals", name: "Chicken Dum Biryani", description: "Seeraga samba biryani with tender chicken, raita and brinjal curry.", diet: "NONVEG", price: rs(220), prepMinutes: 15, tags: ["bestseller", "chef"], emoji: "🍛", rating: 4.7, ratingCount: 380, soldThisWeek: 300, pairIds: ["mojito"] },
  { id: "chilli-chicken", categoryId: "meals", name: "Chilli Chicken", description: "Dry-tossed chicken with peppers and green chilli.", diet: "NONVEG", price: rs(190), prepMinutes: 14, tags: ["spicy"], emoji: "🌶️", addonGroupIds: ["spice"], rating: 4.5, ratingCount: 200, soldThisWeek: 150 },

  // Shakes & beverages
  { id: "cold-coffee", categoryId: "drinks", name: "Cold Coffee", description: "Thick, frothy cold coffee with a cocoa dust.", diet: "VEG", price: rs(90), prepMinutes: 5, tags: ["bestseller"], emoji: "🧋", rating: 4.6, ratingCount: 250, soldThisWeek: 220 },
  { id: "oreo-shake", categoryId: "drinks", name: "Oreo Thick Shake", description: "Blended cookies, ice cream and milk.", diet: "VEG", price: rs(130), prepMinutes: 6, emoji: "🥤", rating: 4.7, ratingCount: 180, soldThisWeek: 160 },
  { id: "mojito", categoryId: "drinks", name: "Virgin Mojito", description: "Mint, lime and soda over crushed ice.", diet: "VEG", price: rs(80), prepMinutes: 4, emoji: "🍹", rating: 4.4, ratingCount: 130, soldThisWeek: 140 },
  { id: "ginger-tea", categoryId: "drinks", name: "Ginger Tea", description: "Strong chai with fresh ginger.", diet: "VEG", price: rs(20), prepMinutes: 3, emoji: "☕", rating: 4.5, ratingCount: 300, soldThisWeek: 400 },
];

const catArt = Object.fromEntries(categories.map((c) => [c.id, c.art]));

export const items: Item[] = seeds.map((s) => {
  const { emoji, art, ...rest } = s;
  const base = catArt[s.categoryId];
  return {
    ...rest,
    slug: s.id,
    inStock: s.inStock ?? true,
    art: art ?? { emoji: emoji ?? base.emoji, from: base.from, to: base.to },
  };
});

export const offers: Offer[] = [
  { id: "welcome", title: "₹50 off your first order", description: "New here? Take ₹50 off orders above ₹299.", code: "WELCOME50", type: "FLAT", value: rs(50), minOrder: rs(299), firstOrderOnly: true, tone: "gold" },
  { id: "chaat-hour", title: "Chaat happy hour, 15% off", description: "Weekdays 4 pm to 6 pm on everything in Chaat Corner.", type: "PERCENT", value: 15, minOrder: 0, categoryIds: ["chaat"], startTime: "16:00", endTime: "18:00", tone: "toast" },
  { id: "brownie-b2g1", title: "Buy 2 brownies, get 1 free", description: "Mix and match any brownies from Desserts.", type: "BUY_X_GET_Y", value: 0, buyQty: 2, getQty: 1, minOrder: 0, itemIds: ["brownie", "sizzling-brownie"], tone: "choc" },
  { id: "bday", title: "10% off birthday cakes", description: "Use BDAY10 on any celebration cake, up to ₹150 off.", code: "BDAY10", type: "PERCENT", value: 10, maxDiscount: rs(150), minOrder: 0, categoryIds: ["cakes"], tone: "gold" },
  { id: "free-del", title: "Free delivery above ₹499", description: "Within 8 km of the shop, every day.", type: "FREE_DELIVERY", value: 0, minOrder: rs(499), tone: "choc" },
];

export const banners = [
  { id: "b1", title: "Fresh out of the oven", subtitle: "Puffs every hour from 11 am", href: "/menu/#bakes", itemId: "chicken-puff" },
  { id: "b2", title: "Chaat Corner opens at 4", subtitle: "15% off till 6 pm on weekdays", href: "/chaat/", itemId: "pani-puri" },
  { id: "b3", title: "Cakes for every celebration", subtitle: "Order 24 hours ahead, eggless on request", href: "/desserts/#cakes", itemId: "black-forest" },
];

export const itemById = (id: string) => items.find((i) => i.id === id);
export const categoryById = (id: string) => categories.find((c) => c.id === id);
export const addonGroupById = (id: string) => addonGroups.find((g) => g.id === id);
