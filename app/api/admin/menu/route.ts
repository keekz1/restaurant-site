import { randomUUID } from "crypto";
import { DeleteCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { denyUnlessAdmin } from "@/lib/admin-auth";
import { db, MENU_TABLE } from "@/lib/db";
import { getMenu } from "@/lib/menu";
import { ALLERGENS, type AllergenCode, type MenuItem } from "@/lib/menu-types";

export const dynamic = "force-dynamic";

const CODES = new Set(ALLERGENS.map((a) => a.code));
const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const money = (v: unknown) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Math.round(Number(v) * 100) / 100;
    return Number.isFinite(n) && n >= 0 ? n : null;
};
const codes = (v: unknown) =>
    Array.isArray(v) ? [...new Set(v.filter((c): c is AllergenCode => CODES.has(c as AllergenCode)))] : [];

// Everything the admin page needs: all items, including hidden ones.
export async function GET(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;
    return Response.json({ sections: await getMenu({ includeHidden: true }) });
}

// Add or update one item.
export async function PUT(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;

    const body = (await request.json().catch(() => null)) as Partial<MenuItem> & { allergensListed?: boolean } | null;
    if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });

    const name = text(body.name, 120);
    const category = text(body.category, 80);
    if (!name || !category) return Response.json({ error: "Name and category are required." }, { status: 400 });

    const imageKey = text(body.imageKey, 300);
    const item: MenuItem = {
        id: text(body.id, 120) || randomUUID(),
        baseId: text(body.baseId, 120) || undefined,
        category,
        name,
        nameAr: text(body.nameAr, 120),
        description: text(body.description, 600),
        price: money(body.price),
        meal: money(body.meal),
        imageKey: imageKey.startsWith("menu/") ? imageKey : "",
        available: body.available !== false,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 999,
        vegetarian: !!body.vegetarian,
        spicy: !!body.spicy,
        popular: !!body.popular,
        allergens: body.allergensListed === false ? null : codes(body.allergens),
        mayContain: body.allergensListed === false ? null : codes(body.mayContain),
        allergenNote: text(body.allergenNote, 400),
    };
    // An allergen can't be both "contains" and "may contain".
    if (item.mayContain) item.mayContain = item.mayContain.filter((c) => !item.allergens?.includes(c));

    try {
        await db.send(new PutCommand({ TableName: MENU_TABLE, Item: item }));
    } catch (err) {
        console.error("Admin: could not save menu item", err);
        return Response.json({ error: `Could not save. Check the site has permission to write to DynamoDB. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
    return Response.json({ ok: true, item });
}

// Delete one item. Printed-menu items are marked deleted so they don't come back.
export async function DELETE(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;

    const params = new URL(request.url).searchParams;
    const id = text(params.get("id"), 120);
    const baseId = text(params.get("baseId"), 120);
    if (!id) return Response.json({ error: "Missing id" }, { status: 400 });

    try {
        if (baseId) {
            await db.send(
                new PutCommand({ TableName: MENU_TABLE, Item: { id, baseId, deleted: true, name: "", category: "" } })
            );
        } else {
            await db.send(new DeleteCommand({ TableName: MENU_TABLE, Key: { id } }));
        }
    } catch (err) {
        console.error("Admin: could not delete menu item", err);
        return Response.json({ error: `Could not delete. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
    return Response.json({ ok: true });
}
