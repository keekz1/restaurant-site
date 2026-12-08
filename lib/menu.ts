import { ScanCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import baseMenu from "@/data/menu.json";
import { db, MENU_TABLE } from "./db";
import { mergeMenu } from "./menu-merge";
import { CATEGORIES_ID, type CategorySettings, type MenuItem, type MenuSection } from "./menu-types";

export type { MenuItem, MenuSection } from "./menu-types";

async function scanAll(): Promise<Record<string, unknown>[]> {
  const items: Record<string, unknown>[] = [];
  let start: Record<string, unknown> | undefined;
  do {
    const res = await db.send(new ScanCommand({ TableName: MENU_TABLE, ExclusiveStartKey: start }));
    items.push(...((res.Items ?? []) as Record<string, unknown>[]));
    start = res.LastEvaluatedKey as Record<string, unknown> | undefined;
  } while (start);
  return items;
}

export async function getCategorySettings(): Promise<Partial<CategorySettings> | undefined> {
  try {
    const res = await db.send(new GetCommand({ TableName: MENU_TABLE, Key: { id: CATEGORIES_ID } }));
    return res.Item as Partial<CategorySettings> | undefined;
  } catch {
    return undefined;
  }
}

/**
 * The menu shown on the site: data/menu.json (the printed menu) with every change
 * made in the admin page, or by hand in the DynamoDB "menu-items" table, applied on top.
 */
export async function getMenu(options: { includeHidden?: boolean } = {}): Promise<MenuSection[]> {
  let records: Record<string, unknown>[] = [];
  try {
    records = await scanAll();
  } catch (err) {
    console.error("Could not read menu-items from DynamoDB, showing menu.json only", err);
  }
  const settings = records.find((r) => r.id === CATEGORIES_ID) as Partial<CategorySettings> | undefined;
  const items = records.filter((r) => !String(r.id ?? "").startsWith("__")) as unknown as MenuItem[];
  return mergeMenu(baseMenu as Parameters<typeof mergeMenu>[0], items, settings, options);
}
