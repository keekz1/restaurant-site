"use client";

import { useEffect, useState } from "react";
import type { RestaurantInfo } from "@/lib/menu-types";
import { api, btnGhost, btnPrimary, input, label } from "./api";

export default function RestaurantTab({ onError }: { onError: (err: unknown) => void }) {
    const [info, setInfo] = useState<RestaurantInfo | null>(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        api<{ restaurant: RestaurantInfo }>("/api/admin/restaurant")
            .then((d) => setInfo(d.restaurant))
            .catch(onError);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!info) return <p className="mt-10 text-center text-ink/60">Loading…</p>;

    const set = (changes: Partial<RestaurantInfo>) => setInfo({ ...info, ...changes });
    const setHour = (i: number, changes: Partial<{ day: string; time: string }>) =>
        set({ hours: info.hours.map((h, j) => (j === i ? { ...h, ...changes } : h)) });

    async function save() {
        setSaving(true);
        setMessage("");
        try {
            const res = await api<{ restaurant: RestaurantInfo }>("/api/admin/restaurant", "PUT", info);
            setInfo(res.restaurant);
            setMessage("Saved. The website now shows these details.");
        } catch (err) {
            onError(err);
            setMessage(err instanceof Error ? err.message : "Could not save.");
        } finally {
            setSaving(false);
        }
    }

    const field = (key: "name" | "tagline" | "phone" | "email" | "address", text: string) => (
        <div>
            <span className={label}>{text}</span>
            <input className={input} value={info[key]} onChange={(e) => set({ [key]: e.target.value })} />
        </div>
    );

    return (
        <div className="max-w-2xl">
            <div className="grid gap-4 md:grid-cols-2">
                {field("name", "Restaurant name")}
                {field("tagline", "Tagline (home page)")}
                {field("phone", "Phone")}
                {field("email", "Email")}
                <div className="md:col-span-2">{field("address", "Address")}</div>
            </div>

            <h3 className="mt-8 font-semibold text-cedar">Opening hours</h3>
            <div className="mt-3 space-y-2">
                {info.hours.map((h, i) => (
                    <div key={i} className="flex gap-2">
                        <input className={input} value={h.day} placeholder="Days" onChange={(e) => setHour(i, { day: e.target.value })} />
                        <input className={input} value={h.time} placeholder="Hours" onChange={(e) => setHour(i, { time: e.target.value })} />
                        <button
                            className="px-2 text-xl text-ink/40 hover:text-spice"
                            onClick={() => set({ hours: info.hours.filter((_, j) => j !== i) })}
                            aria-label="Remove"
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>
            <button className={`${btnGhost} mt-3`} onClick={() => set({ hours: [...info.hours, { day: "", time: "" }] })}>
                + Add hours
            </button>

            <div className="mt-8 flex items-center gap-4">
                <button className={btnPrimary} onClick={save} disabled={saving}>
                    {saving ? "Saving…" : "Save details"}
                </button>
                {message && <span className="text-sm text-ink/70">{message}</span>}
            </div>
        </div>
    );
}
