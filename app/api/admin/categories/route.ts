import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { denyUnlessAdmin } from "@/lib/admin-auth";
import { db, MENU_TABLE } from "@/lib/db";
import { getCategorySettings, getMenu } from "@/lib/menu";
import { CATEGORIES_ID, type CategorySettings } from "@/lib/menu-types";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const textMap = (v: unknown) =>
    Object.fromEntries(
        Object.entries(typeof v === "object" && v ? v : {}).map(([k, val]) => [text(k, 80), text(val, 600)])
    );

// Save category order and notes. Optionally rename one category (moves its items).
export async function PUT(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;

    const body = (await request.json().catch(() => null)) as
        | (Partial<CategorySettings> & { rename?: { from: string; to: string } })
        | null;
    if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });

    try {
        const current = (await getCategorySettings()) ?? {};
        const settings: CategorySettings = {
            order: Array.isArray(body.order) ? body.order.map((c) => text(c, 80)).filter(Boolean) : current.order ?? [],
            notes: body.notes ? textMap(body.notes) : current.notes ?? {},
            allergenNotes: body.allergenNotes ? textMap(body.allergenNotes) : current.allergenNotes ?? {},
        };

        const from = text(body.rename?.from, 80);
        const to = text(body.rename?.to, 80);
        if (from && to && from !== to) {
            const sections = await getMenu({ includeHidden: true });
            const section = sections.find((s) => s.category === from);
            for (const item of section?.items ?? []) {
                await db.send(new PutCommand({ TableName: MENU_TABLE, Item: { ...item, category: to } }));
            }
            settings.order = settings.order.map((c) => (c === from ? to : c));
            for (const map of [settings.notes, settings.allergenNotes]) {
                if (from in map) {
                    map[to] = map[from];
                    delete map[from];
                }
            }
        }

        await db.send(new PutCommand({ TableName: MENU_TABLE, Item: { id: CATEGORIES_ID, ...settings } }));
        return Response.json({ ok: true });
    } catch (err) {
        console.error("Admin: could not save categories", err);
        return Response.json({ error: `Could not save categories. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
}
