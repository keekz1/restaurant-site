// Allergen guide for the Baity food menu (drinks are not included).
// Based on traditional recipes for each dish. Check every line against
// your own recipes and supplier labels, and update it when anything changes.

export type AllergenCode =
  | "gluten"
  | "crustaceans"
  | "eggs"
  | "fish"
  | "peanuts"
  | "soya"
  | "milk"
  | "nuts"
  | "celery"
  | "mustard"
  | "sesame"
  | "sulphites"
  | "lupin"
  | "molluscs";

// The 14 allergens UK law requires us to declare, in the usual order.
export const ALLERGENS: { code: AllergenCode; label: string; short: string }[] = [
  { code: "gluten", label: "Cereals containing gluten", short: "Gluten" },
  { code: "crustaceans", label: "Crustaceans", short: "Crustaceans" },
  { code: "eggs", label: "Eggs", short: "Egg" },
  { code: "fish", label: "Fish", short: "Fish" },
  { code: "peanuts", label: "Peanuts", short: "Peanuts" },
  { code: "soya", label: "Soya", short: "Soya" },
  { code: "milk", label: "Milk", short: "Milk" },
  { code: "nuts", label: "Tree nuts", short: "Nuts" },
  { code: "celery", label: "Celery", short: "Celery" },
  { code: "mustard", label: "Mustard", short: "Mustard" },
  { code: "sesame", label: "Sesame", short: "Sesame" },
  { code: "sulphites", label: "Sulphur dioxide / sulphites", short: "Sulphites" },
  { code: "lupin", label: "Lupin", short: "Lupin" },
  { code: "molluscs", label: "Molluscs", short: "Molluscs" },
];

export type AllergenDish = {
  name: string;
  detail?: string;
  /** Allergens that are part of the recipe. */
  contains: AllergenCode[];
  /** Allergens that are often in this dish, or may be present from shared equipment. */
  may?: AllergenCode[];
  note?: string;
};

export type AllergenSection = {
  category: string;
  note?: string;
  dishes: AllergenDish[];
};

const PINE = "Topped or filled with pine nuts (not one of the 14 legal allergens, but tell us if you avoid them).";
const FRYER = "Fried in shared oil with gluten, sesame and milk items.";
const GARLIC = "Comes with garlic sauce, which may contain egg.";

export const ALLERGEN_MENU: AllergenSection[] = [
  {
    category: "Salads",
    dishes: [
      { name: "Fattoush Salad", detail: "Mixed salad, crispy bread, sumac dressing", contains: ["gluten"] },
      { name: "Tabbouleh Salad", detail: "Parsley, tomato, bulgur wheat, lemon", contains: ["gluten"] },
      { name: "Lebanese Salad", detail: "Tomato, cucumber, onion, lemon and olive oil", contains: [] },
      { name: "Falafel & Fattoush Salad", contains: ["gluten", "sesame"], note: FRYER },
      { name: "Grilled Halloumi & Fattoush Salad", contains: ["gluten", "milk"] },
      { name: "Shawarma & Fattoush Salad", contains: ["gluten", "milk"], may: ["mustard"] },
      { name: "Taouk & Fattoush Salad", contains: ["gluten", "milk"], may: ["mustard"] },
      { name: "Pickles Salad (S / L)", detail: "Pickled turnips, cucumber and chillies", contains: [], may: ["sulphites"] },
    ],
  },
  {
    category: "Cold Mezza",
    dishes: [
      { name: "Hommos", detail: "Chickpeas, tahini, lemon, garlic", contains: ["sesame"] },
      { name: "Hommos Beiruty", detail: "Hommos with parsley, chilli and garlic", contains: ["sesame"] },
      { name: "Hommos Shawarma", detail: "Hommos topped with chicken shawarma", contains: ["sesame", "milk"], may: ["mustard"] },
      { name: "Hommos Awarma", detail: "Hommos topped with spiced lamb", contains: ["sesame"], may: ["milk"], note: PINE },
      { name: "Moussakaa", detail: "Aubergine, chickpeas and tomato", contains: [] },
      { name: "Moutabal", detail: "Smoky aubergine, tahini, lemon", contains: ["sesame"], may: ["milk"] },
      { name: "Labne", detail: "Strained yoghurt with olive oil", contains: ["milk"] },
      { name: "Warak Inab", detail: "Vine leaves stuffed with rice and vegetables", contains: [] },
    ],
  },
  {
    category: "Hot Mezza",
    dishes: [
      { name: "Sojouk", detail: "Spicy beef sausage", contains: [], may: ["sulphites", "mustard"] },
      { name: "Jawaneh", detail: "Chicken wings with garlic and lemon", contains: [], may: ["milk"] },
      { name: "Kibbeh (5 pcs)", detail: "Bulgur and lamb shells with spiced filling", contains: ["gluten"], may: ["milk"], note: `${PINE} ${FRYER}` },
      { name: "Arayess Kofta", detail: "Flatbread stuffed with spiced minced lamb", contains: ["gluten"], may: ["sesame", "soya"] },
      { name: "Batata Harra", detail: "Spicy potatoes, garlic, coriander", contains: [], may: ["gluten"], note: FRYER },
      { name: "Kallaj Halloumi", detail: "Halloumi toasted in thin bread", contains: ["gluten", "milk"], may: ["sesame"] },
      { name: "Grilled Halloumi Falafel", contains: ["milk", "sesame"], may: ["gluten"], note: FRYER },
      { name: "Fatayer Spinach (5 pcs)", detail: "Pastry with spinach, onion and sumac", contains: ["gluten"], may: ["milk"] },
      { name: "Cheese Sambousek (5 pcs)", contains: ["gluten", "milk"], may: ["eggs"] },
      { name: "Lamb Sambousek (5 pcs)", contains: ["gluten"], may: ["eggs", "milk"], note: PINE },
      { name: "Chicken Sambousek (5 pcs)", contains: ["gluten"], may: ["eggs", "milk"] },
      { name: "Mixed Sambousek (8 pcs)", contains: ["gluten", "milk"], may: ["eggs"], note: PINE },
    ],
  },
  {
    category: "Mezza Platters",
    dishes: [
      {
        name: "Beirut Mezza (Veg)",
        detail: "Hummus, moutabal, tabbouleh, warak enab, falafel, cheese sambousek, spinach, batata harra",
        contains: ["gluten", "sesame", "milk"],
        may: ["eggs"],
      },
      {
        name: "Beirut Platter",
        detail: "Hummus, mutabal, tabbouleh, shawarma, kibbeh lahme, sambousek lahme",
        contains: ["gluten", "sesame", "milk"],
        may: ["eggs", "mustard"],
        note: PINE,
      },
    ],
  },
  {
    category: "Wraps",
    note: `In Lebanese flatbread. ${GARLIC} Meal deal chips are fried in shared oil.`,
    dishes: [
      { name: "Chicken Shawarma", contains: ["gluten", "milk"], may: ["eggs", "mustard"] },
      { name: "Shish Taouk", contains: ["gluten", "milk"], may: ["eggs", "mustard"] },
      { name: "Lahem Kofta", detail: "Minced lamb with onion", contains: ["gluten"], may: ["eggs"] },
      { name: "Lahem Meshwi", detail: "Lamb cubes", contains: ["gluten"], may: ["eggs", "milk"] },
      { name: "Chicken Liver", contains: ["gluten"], may: ["eggs"] },
      { name: "Soujouk", detail: "Spicy sausage", contains: ["gluten"], may: ["eggs", "sulphites", "mustard"] },
      { name: "Falafel", detail: "Usually with tahini sauce", contains: ["gluten", "sesame"], may: ["eggs"] },
      { name: "Halloumi Cheese", contains: ["gluten", "milk"], may: ["eggs"] },
      { name: "Falafel & Halloumi", contains: ["gluten", "sesame", "milk"], may: ["eggs"] },
      { name: "Batata Harra", detail: "Spicy potatoes", contains: ["gluten"], may: ["eggs"] },
    ],
  },
  {
    category: "Baity Super Wraps",
    note: `XL wrap with salad, hummus or moutabal dip, chips and sauces. ${GARLIC}`,
    dishes: [
      { name: "Chicken Shawarma", contains: ["gluten", "milk", "sesame"], may: ["eggs", "mustard"] },
      { name: "Shish Taouk", contains: ["gluten", "milk", "sesame"], may: ["eggs", "mustard"] },
      { name: "Lahem Kofta", contains: ["gluten", "sesame"], may: ["eggs", "milk"] },
      { name: "Falafel", contains: ["gluten", "sesame"], may: ["eggs", "milk"] },
      { name: "Halloumi Cheese", contains: ["gluten", "milk", "sesame"], may: ["eggs"] },
    ],
  },
  {
    category: "Burgers",
    note: "Burger buns and sauces vary by supplier: buns often contain sesame, egg, milk and soya, and burger sauce often contains egg and mustard.",
    dishes: [
      { name: "Halloumi Cheese Burger", contains: ["gluten", "milk"], may: ["sesame", "eggs", "soya", "mustard"] },
      { name: "Beef Burger", contains: ["gluten"], may: ["sesame", "eggs", "milk", "soya", "mustard"] },
      { name: "Chicken Burger", contains: ["gluten"], may: ["sesame", "eggs", "milk", "soya", "mustard"] },
      { name: "Hash Brown Burger", contains: ["gluten"], may: ["sesame", "eggs", "milk", "soya", "mustard"] },
      { name: "Burger", contains: ["gluten"], may: ["sesame", "eggs", "milk", "soya", "mustard"] },
    ],
  },
  {
    category: "Mains",
    note: "Served with rice (contains gluten and milk) or chips, garnished salad and garlic sauce (may contain egg).",
    dishes: [
      { name: "Mixed Grill", detail: "Minced lamb, lamb cubes and chicken breast skewers", contains: ["milk"], may: ["mustard"] },
      { name: "Lahem Meshwe", detail: "2 marinated lamb cube skewers", contains: [], may: ["milk"] },
      { name: "Kofta Meshwe", detail: "2 minced lamb and onion skewers", contains: [], may: ["gluten"] },
      { name: "Chicken Shawarma", detail: "Thin slices of marinated chicken", contains: ["milk"], may: ["mustard"] },
      { name: "Shish Taouk", detail: "2 chicken breast skewers", contains: ["milk"], may: ["mustard"] },
      { name: "Jawaneh Meshwe", detail: "2 marinated chicken wing skewers", contains: [], may: ["milk"] },
      { name: "Farouj Meshwe (Whole / Half)", detail: "Grilled boneless chicken", contains: [], may: ["milk"] },
      { name: "Grilled Seabass", contains: ["fish"] },
    ],
  },
  {
    category: "Family Mixed Grill",
    dishes: [
      {
        name: "Family Mixed Grill Set A",
        detail: "9 skewers with rice, chips, sauces, flatbread and salad",
        contains: ["gluten", "milk"],
        may: ["eggs", "mustard", "sesame"],
      },
      {
        name: "Family Mixed Grill Set B",
        detail: "8 skewers, shawarma, fattoush, hommos, moutabal, rice, chips, sauces, flatbread",
        contains: ["gluten", "milk", "sesame"],
        may: ["eggs", "mustard"],
      },
    ],
  },
  {
    category: "Manaeesh",
    note: "Baked on our flatbread dough (wheat). Jibne is cheese.",
    dishes: [
      { name: "Zaatar", contains: ["gluten", "sesame"] },
      { name: "Sabanekh", detail: "Spinach", contains: ["gluten"] },
      { name: "Banadoura & Bassal", detail: "Tomato and onion", contains: ["gluten"] },
      { name: "Jibne & Zaatar", contains: ["gluten", "milk", "sesame"] },
      { name: "Muhamara", detail: "Red pepper and walnut paste", contains: ["gluten", "nuts"], may: ["sesame"] },
      { name: "Lahem Bel Ajeen", detail: "Spiced minced meat", contains: ["gluten"], note: PINE },
      { name: "Jibne", contains: ["gluten", "milk"] },
      { name: "Kishik", detail: "Fermented yoghurt and bulgur", contains: ["gluten", "milk"] },
      { name: "Zaatar Extra", contains: ["gluten", "sesame"] },
      { name: "Lahem Kofta", contains: ["gluten"] },
      { name: "Sabanekh & Jibne", contains: ["gluten", "milk"] },
      { name: "Muhamara & Jibne", contains: ["gluten", "nuts", "milk"], may: ["sesame"] },
      { name: "Lahem Baajen & Jibne", contains: ["gluten", "milk"] },
      { name: "Pepperoni & Jibne", contains: ["gluten", "milk"] },
      { name: "Halloumi Cheese & Black Olives", contains: ["gluten", "milk"] },
      { name: "Sojouk & Jibne", contains: ["gluten", "milk"], may: ["sulphites", "mustard"] },
      { name: "Margherita", contains: ["gluten", "milk"] },
      { name: "Lahem Kofta & Jibne", contains: ["gluten", "milk"] },
      { name: "Chicken Shawarma & Cheese", contains: ["gluten", "milk"], may: ["mustard"] },
      { name: "Shish Taaouk", contains: ["gluten", "milk"], may: ["mustard"] },
    ],
  },
  {
    category: "Sides & Sauces",
    dishes: [
      { name: "French Fries", contains: [], may: ["gluten"], note: FRYER },
      { name: "Lebanese Flat Bread", contains: ["gluten"], may: ["sesame", "soya"] },
      { name: "Vermicelli Rice", detail: "Rice with toasted wheat vermicelli and butter", contains: ["gluten", "milk"] },
      { name: "Garlic Sauce (S / L)", contains: [], may: ["eggs"], note: "Traditional toum is garlic, oil and lemon, but many kitchens add egg white." },
      { name: "Chilli Sauce (S / L)", contains: [] },
    ],
  },
];
