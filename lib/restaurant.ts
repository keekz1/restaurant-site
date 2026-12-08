import { GetCommand } from "@aws-sdk/lib-dynamodb";
import info from "@/data/restaurant.json";
import { db, MENU_TABLE } from "./db";
import { RESTAURANT_ID, type RestaurantInfo } from "./menu-types";

/** Restaurant details: data/restaurant.json with any changes saved from the admin page. */
export async function getRestaurant(): Promise<RestaurantInfo> {
  const base = info as RestaurantInfo;
  try {
    const res = await db.send(new GetCommand({ TableName: MENU_TABLE, Key: { id: RESTAURANT_ID } }));
    const saved = (res.Item ?? {}) as Partial<RestaurantInfo>;
    return {
      name: saved.name || base.name,
      logo: saved.logo || base.logo,
      tagline: saved.tagline ?? base.tagline,
      phone: saved.phone ?? base.phone,
      email: saved.email ?? base.email,
      address: saved.address ?? base.address,
      hours: Array.isArray(saved.hours) && saved.hours.length ? saved.hours : base.hours,
    };
  } catch {
    return base;
  }
}
