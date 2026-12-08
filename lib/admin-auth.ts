import { createHash, createHmac, timingSafeEqual } from "crypto";

// Admin login: one shared password, set as the ADMIN_PASSWORD environment variable.
// Optionally set ADMIN_SECRET (any long random text) to sign the login cookie;
// changing either one logs everybody out.

const COOKIE = "baity_admin";
const SESSION_SECONDS = 12 * 60 * 60;

const password = () => process.env.ADMIN_PASSWORD ?? "";
const secret = () => process.env.ADMIN_SECRET || `baity-admin:${password()}`;

export const adminConfigured = () => password().length >= 8;

const sha = (s: string) => createHash("sha256").update(s).digest();
const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

export function checkPassword(attempt: string) {
  if (!adminConfigured()) return false;
  return timingSafeEqual(sha(attempt), sha(password()));
}

export function sessionCookie() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const token = `${expires}.${sign(String(expires))}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`;
}

export function clearCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export function isAdmin(request: Request) {
  if (!adminConfigured()) return false;
  const cookie = request.headers.get("cookie") ?? "";
  const token = cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  if (!token) return false;
  const [expires, mac] = token.split(".");
  if (!expires || !mac || Number(expires) < Date.now() / 1000) return false;
  const expected = sign(expires);
  return mac.length === expected.length && timingSafeEqual(Buffer.from(mac), Buffer.from(expected));
}

/** Returns a 401 response when the request is not from a logged-in admin. */
export function denyUnlessAdmin(request: Request): Response | null {
  if (isAdmin(request)) return null;
  return Response.json({ error: "Please log in again." }, { status: 401 });
}
