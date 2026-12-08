import { DeleteCommand, ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { denyUnlessAdmin } from "@/lib/admin-auth";
import { CATERING_TABLE, db } from "@/lib/db";

export const dynamic = "force-dynamic";

// List catering requests, newest first.
export async function GET(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;
    try {
        const items: Record<string, unknown>[] = [];
        let start: Record<string, unknown> | undefined;
        do {
            const res = await db.send(new ScanCommand({ TableName: CATERING_TABLE, ExclusiveStartKey: start }));
            items.push(...((res.Items ?? []) as Record<string, unknown>[]));
            start = res.LastEvaluatedKey as Record<string, unknown> | undefined;
        } while (start);
        items.sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
        return Response.json({ requests: items });
    } catch (err) {
        console.error("Admin: could not read catering requests", err);
        return Response.json({ error: `Could not load catering requests. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
}

// Mark a request as new / contacted / booked / declined.
export async function PATCH(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;
    const body = (await request.json().catch(() => ({}))) as { id?: string; status?: string };
    const status = ["new", "contacted", "booked", "declined"].includes(String(body.status)) ? body.status : null;
    if (!body.id || !status) return Response.json({ error: "Invalid request" }, { status: 400 });
    try {
        await db.send(
            new UpdateCommand({
                TableName: CATERING_TABLE,
                Key: { id: body.id },
                UpdateExpression: "SET #s = :s",
                ExpressionAttributeNames: { "#s": "status" },
                ExpressionAttributeValues: { ":s": status },
            })
        );
        return Response.json({ ok: true });
    } catch (err) {
        console.error("Admin: could not update catering request", err);
        return Response.json({ error: `Could not update. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
    try {
        await db.send(new DeleteCommand({ TableName: CATERING_TABLE, Key: { id } }));
        return Response.json({ ok: true });
    } catch (err) {
        console.error("Admin: could not delete catering request", err);
        return Response.json({ error: `Could not delete. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
}
