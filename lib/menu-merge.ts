import type { CategorySettings, MenuItem, MenuSection } from "./menu-types";

type JsonSection = {
  category: string;
  note?: string;
  allergenNote?: string;
  items: Omit<MenuItem, "id" | "category">[];
};

// Matches names that are spelt slightly differently, e.g. "Cold Mezze" / "Cold Mezza", "Hummus" / "Hommos".
export const norm = (s: string) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/mezze/g, "mezza")
    .replace(/hummus|houmous|hommus/g, "hommos")
    .replace(/[^a-z0-9]/g, "");

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The printed menu (data/menu.json) as sections, each item with a stable id. */
export function baseSections(json: JsonSection[]): MenuSection[] {
  return json.map((s) => ({
    category: s.category,
    note: s.note,
    allergenNote: s.allergenNote,
    items: s.items.map((i, index) => {
      const id = `${slug(s.category)}-${slug(i.name)}`;
      return { sortOrder: index * 10, ...i, id, baseId: id, category: s.category };
    }),
  }));
}

const defined = (o: object) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== ""));

/**
 * Combines the printed menu with the DynamoDB records.
 * A DynamoDB item replaces the printed item with the same baseId (or, for items added
 * by hand in the AWS console, the same category and name). Other DynamoDB items are added.
 */
export function mergeMenu(
  json: JsonSection[],
  dbItems: MenuItem[],
  settings: Partial<CategorySettings> | undefined,
  options: { includeHidden?: boolean } = {}
): MenuSection[] {
  const base = baseSections(json);
  const baseItems = base.flatMap((s) => s.items);

  // Work out which printed item each DynamoDB item replaces.
  const replaces = new Map<string, MenuItem>(); // baseId -> db item
  const extras: MenuItem[] = [];
  for (const item of dbItems) {
    if (!item || !item.id || String(item.id).startsWith("__")) continue;
    let target = item.baseId ? baseItems.find((b) => b.id === item.baseId) : undefined;
    if (!target && !item.baseId) {
      target = baseItems.find(
        (b) => !replaces.has(b.id) && norm(b.category) === norm(item.category) && norm(b.name) === norm(item.name)
      );
    }
    if (target && !replaces.has(target.id)) replaces.set(target.id, item);
    else if (!target) extras.push(item);
  }

  const sections: MenuSection[] = base.map((s) => ({ ...s, items: [] }));
  const sectionFor = (category: string) => {
    let section = sections.find((s) => norm(s.category) === norm(category));
    if (!section) {
      section = { category: category || "Other", items: [] };
      sections.push(section);
    }
    return section;
  };

  for (const b of baseItems) {
    const override = replaces.get(b.id);
    if (!override) {
      sectionFor(b.category).items.push(b);
      continue;
    }
    if (override.deleted) continue;
    let merged: MenuItem;
    if (override.baseId) {
      // Saved from the admin page: the admin's version wins completely.
      merged = { ...b, ...defined(override), id: override.id, baseId: b.id } as MenuItem;
      // Explicit nulls/empties from the admin (e.g. clearing a photo or meal price) must win.
      for (const key of ["imageKey", "meal", "nameAr", "allergenNote", "description", "price", "allergens", "mayContain"] as const) {
        if (key in override) (merged as Record<string, unknown>)[key] = override[key] ?? (key === "price" ? null : undefined);
      }
    } else {
      // Added by hand in the AWS console (before the printed menu existed): only take its photo,
      // Arabic name, description and a real price. The printed menu's name, price and visibility stay.
      const price = Number(override.price);
      merged = {
        ...b,
        id: override.id,
        baseId: b.id,
        imageKey: override.imageKey || b.imageKey,
        nameAr: override.nameAr || b.nameAr,
        description: override.description || b.description,
        price: b.price ?? (Number.isFinite(price) && price > 0 ? price : null),
      };
    }
    const section = sectionFor(merged.category);
    section.items.push({ ...merged, category: section.category });
  }

  for (const item of extras) {
    if (item.deleted) continue;
    const section = sectionFor(item.category);
    section.items.push({
      ...item,
      description: item.description ?? "",
      price: typeof item.price === "number" ? item.price : null,
      category: section.category,
    });
  }

  // Category order and notes from the admin.
  const order = settings?.order ?? [];
  const rank = (c: string) => {
    const i = order.findIndex((o) => norm(o) === norm(c));
    return i === -1 ? order.length + sections.findIndex((s) => s.category === c) : i;
  };
  sections.sort((a, b) => rank(a.category) - rank(b.category));
  for (const s of sections) {
    if (settings?.notes && s.category in settings.notes) s.note = settings.notes[s.category] || undefined;
    if (settings?.allergenNotes && s.category in settings.allergenNotes)
      s.allergenNote = settings.allergenNotes[s.category] || undefined;
    s.items.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
    if (!options.includeHidden) s.items = s.items.filter((i) => i.available !== false);
  }

  return sections.filter((s) => s.items.length > 0);
}
