// Shared types and constants. Safe to import from client components (no AWS code here).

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

// The 14 allergens UK law requires restaurants to declare.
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

export type MenuItem = {
  /** DynamoDB id, or the printed-menu id for items never edited. */
  id: string;
  /** Id of the printed-menu (menu.json) item this replaces, if any. */
  baseId?: string;
  category: string;
  name: string;
  nameAr?: string;
  description: string;
  /** null when the price is not listed ("ask in store"). */
  price: number | null;
  /** Meal-deal price, for wraps and burgers. */
  meal?: number | null;
  imageKey?: string;
  available?: boolean;
  /** Lower numbers show first within a category. */
  sortOrder?: number;
  vegetarian?: boolean;
  spicy?: boolean;
  popular?: boolean;
  /** Allergens in the recipe. Undefined = allergen info not listed yet. */
  allergens?: AllergenCode[] | null;
  /** Allergens that may be present. */
  mayContain?: AllergenCode[] | null;
  allergenNote?: string;
  /** Printed-menu item removed by the admin. */
  deleted?: boolean;
};

export type MenuSection = {
  category: string;
  note?: string;
  allergenNote?: string;
  items: MenuItem[];
};

export type CategorySettings = {
  order: string[];
  notes: Record<string, string>;
  allergenNotes: Record<string, string>;
};

export type RestaurantInfo = {
  name: string;
  logo: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  hours: { day: string; time: string }[];
};

export const CATEGORIES_ID = "__categories__";
export const RESTAURANT_ID = "__restaurant__";
