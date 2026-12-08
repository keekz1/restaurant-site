import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { denyUnlessAdmin } from "@/lib/admin-auth";
import { db, MENU_TABLE } from "@/lib/db";
import { getRestaurant } from "@/lib/restaurant";
import { RESTAURANT_ID, type RestaurantInfo } from "@/lib/menu-types";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

export async function GET(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;
    return Response.json({ restaurant: await getRestaurant() });
}

export async function PUT(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;

    const body = (await request.json().catch(() => null)) as Partial<RestaurantInfo> | null;
    if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });

    const info: RestaurantInfo = {
        name: text(body.name, 80) || "Baity",
        logo: text(body.logo, 300) || "/lebaneseicon.png",
        tagline: text(body.tagline, 160),
        phone: text(body.phone, 40),
        email: text(body.email, 150),
        address: text(body.address, 300),
        hours: (Array.isArray(body.hours) ? body.hours : [])
            .map((h) => ({ day: text(h?.day, 60), time: text(h?.time, 60) }))
            .filter((h) => h.day),
    };

    try {
        await db.send(new PutCommand({ TableName: MENU_TABLE, Item: { id: RESTAURANT_ID, ...info } }));
    } catch (err) {
        console.error("Admin: could not save restaurant info", err);
        return Response.json({ error: `Could not save. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
    return Response.json({ ok: true, restaurant: info });
}
