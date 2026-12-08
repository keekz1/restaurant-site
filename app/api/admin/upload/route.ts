import { randomUUID } from "crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { denyUnlessAdmin } from "@/lib/admin-auth";
import { PHOTO_BUCKET, s3 } from "@/lib/db";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 4 * 1024 * 1024; // the admin page shrinks photos before uploading

// Upload a menu photo to S3. Returns its key, e.g. "menu/1234.jpg".
export async function POST(request: Request) {
    const denied = denyUnlessAdmin(request);
    if (denied) return denied;

    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof Blob)) return Response.json({ error: "No photo received." }, { status: 400 });

    const ext = TYPES[file.type];
    if (!ext) return Response.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 400 });
    if (file.size > MAX_BYTES) return Response.json({ error: "That photo is too big (max 4 MB)." }, { status: 400 });

    const key = `menu/${randomUUID()}.${ext}`;
    try {
        await s3.send(
            new PutObjectCommand({
                Bucket: PHOTO_BUCKET,
                Key: key,
                Body: Buffer.from(await file.arrayBuffer()),
                ContentType: file.type,
            })
        );
    } catch (err) {
        console.error("Admin: photo upload failed", err);
        return Response.json({ error: `Upload failed. Check the site has permission to write to S3. (${(err as Error).name}: ${(err as Error).message})` }, { status: 500 });
    }
    return Response.json({ ok: true, key });
}
