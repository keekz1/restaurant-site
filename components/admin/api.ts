"use client";

import type { MenuItem } from "@/lib/menu-types";

export class LoggedOutError extends Error {}

/** fetch() for the admin API: JSON in, JSON out, throws a readable error. */
export async function api<T = Record<string, unknown>>(url: string, method = "GET", body?: unknown): Promise<T> {
    const res = await fetch(url, {
        method,
        headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) throw new LoggedOutError(data.error || "Please log in again.");
    if (!res.ok) throw new Error(data.error || `Something went wrong (${res.status}).`);
    return data as T;
}

/** The body the menu API expects when saving an item. */
export const itemPayload = (item: MenuItem, changes: Partial<MenuItem> = {}) => {
    const next = { ...item, ...changes };
    return { ...next, allergensListed: Array.isArray(next.allergens) };
};

/** Shrinks a photo in the browser so uploads are fast (max 1600px, JPEG). */
export async function shrinkPhoto(file: File): Promise<Blob> {
    const url = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const i = new Image();
            i.onload = () => resolve(i);
            i.onerror = () => reject(new Error("That file isn't a photo we can read."));
            i.src = url;
        });
        const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        return await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process photo."))), "image/jpeg", 0.85)
        );
    } finally {
        URL.revokeObjectURL(url);
    }
}

export async function uploadPhoto(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", await shrinkPhoto(file), "photo.jpg");
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) throw new LoggedOutError("Please log in again.");
    if (!res.ok) throw new Error(data.error || "Upload failed.");
    return data.key as string;
}

export const photoUrl = (key?: string) => (key ? `/api/menu-image?key=${encodeURIComponent(key)}` : "");

export const money = (n?: number | null) => (n == null ? "—" : `£${n.toFixed(2)}`);

// Shared input styles
export const input =
    "w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink focus:border-cedar focus:outline-none";
export const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-ink/60";
export const btn =
    "rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-cedar text-white hover:bg-cedar-dark`;
export const btnGhost = `${btn} border border-ink/20 text-ink/80 hover:border-cedar hover:text-cedar`;
export const btnDanger = `${btn} border border-spice/40 text-spice-dark hover:bg-spice hover:text-white`;
