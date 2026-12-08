import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import baseMenu from "@/data/menu.json";

export type MenuItem = {
  id: string;
  category: string;
  name: string;
  nameAr?: string;
  description: string;
  /** null when the price is not listed ("ask in store"). */
  price: number | null;
  /** Meal-deal price, for wraps and burgers. */
  meal?: number;
  imageKey?: string;
  available?: boolean;
  sortOrder?: number;
  vegetarian?: boolean;
  spicy?: boolean;
  popular?: boolean;
};

export type MenuSection = { category: string; note?: string; items: MenuItem[] };

type JsonSection = {
  category: string;
  note?: string;
  items: Omit<MenuItem, "id" | "category">[];
};

const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "eu-north-1" }));

// Matches names that are spelt slightly differently, e.g. "Cold Mezze" / "Cold Mezza", "Hummus" / "Hommos".
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/mezze/g, "mezza")
    .replace(/hummus|houmous|hommus/g, "hommos")
    .replace(/[^a-z0-9]/g, "");

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** The full menu from data/menu.json, in printed-menu order. */
function fromJson(): MenuSection[] {
  return (baseMenu as JsonSection[]).map((s) => ({
    category: s.category,
    note: s.note,
    items: s.items.map((i) => ({ ...i, id: `${slug(s.category)}-${slug(i.name)}`, category: s.category })),
  }));
}

/**
 * The menu is data/menu.json, with the DynamoDB "menu-items" table on top:
 * - an item with the same category and name replaces that item's details
 *   (photo, price, description; set available=false to hide it),
 * - any other item is added to its category, or to a new category at the end.
 */
export async function getMenu(): Promise<MenuSection[]> {
  const sections = fromJson();

  let dbItems: MenuItem[] = [];
  try {
    const res = await db.send(new ScanCommand({ TableName: "menu-items" }));
    dbItems = (res.Items ?? []) as MenuItem[];
  } catch (err) {
    console.error("Could not read menu-items from DynamoDB, showing menu.json only", err);
  }

  const sortedDb = [...dbItems].sort(
    (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || String(a.name).localeCompare(String(b.name))
  );

  for (const item of sortedDb) {
    if (!item?.name || !item?.category) continue;
    let section = sections.find((s) => norm(s.category) === norm(item.category));
    if (!section) {
      section = { category: item.category, items: [] };
      sections.push(section);
    }
    const index = section.items.findIndex((i) => norm(i.name) === norm(item.name));
    if (index >= 0) {
      const base = section.items[index];
      // Keep the printed menu's name, category and position; take everything else that DynamoDB sets.
      const overrides = Object.fromEntries(Object.entries(item).filter(([, v]) => v !== undefined && v !== ""));
      section.items[index] = { ...base, ...overrides, name: base.name, category: base.category, id: base.id };
    } else {
      section.items.push({ ...item, description: item.description ?? "", price: item.price ?? null, category: section.category });
    }
  }

  return sections
    .map((s) => ({ ...s, items: s.items.filter((i) => i.available !== false) }))
    .filter((s) => s.items.length > 0);
}
