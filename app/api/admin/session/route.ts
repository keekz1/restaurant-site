import { adminConfigured, checkPassword, clearCookie, isAdmin, sessionCookie } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

// Is this browser logged in?
export async function GET(request: Request) {
    return Response.json({ loggedIn: isAdmin(request), configured: adminConfigured() });
}

// Log in
export async function POST(request: Request) {
    const body = (await request.json().catch(() => ({}))) as { password?: string };
    if (!adminConfigured()) {
        return Response.json({ error: "Admin is not set up yet: add ADMIN_PASSWORD in Amplify." }, { status: 503 });
    }
    if (!checkPassword(String(body.password ?? ""))) {
        await new Promise((r) => setTimeout(r, 800)); // slows down password guessing
        return Response.json({ error: "Wrong password." }, { status: 401 });
    }
    return Response.json({ ok: true }, { headers: { "Set-Cookie": sessionCookie() } });
}

// Log out
export async function DELETE() {
    return Response.json({ ok: true }, { headers: { "Set-Cookie": clearCookie() } });
}
