"use client";

import { useEffect, useState } from "react";
import type { MenuSection } from "@/lib/menu-types";
import { api, btnGhost, btnPrimary, input, label } from "./api";

type Row = { category: string; count: number; note: string; allergenNote: string; newName: string };

export default function CategoriesTab({ onError }: { onError: (err: unknown) => void }) {
    const [rows, setRows] = useState<Row[] | null>(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    async function load() {
        try {
            const data = await api<{ sections: MenuSection[] }>("/api/admin/menu");
            setRows(
                data.sections.map((s) => ({
                    category: s.category,
                    count: s.items.length,
                    note: s.note ?? "",
                    allergenNote: s.allergenNote ?? "",
                    newName: s.category,
                }))
            );
        } catch (err) {
            onError(err);
        }
    }

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const update = (i: number, changes: Partial<Row>) =>
        setRows((r) => r && r.map((row, j) => (j === i ? { ...row, ...changes } : row)));

    const move = (i: number, by: number) =>
        setRows((r) => {
            if (!r || i + by < 0 || i + by >= r.length) return r;
            const next = [...r];
            [next[i], next[i + by]] = [next[i + by], next[i]];
            return next;
        });

    const settings = (list: Row[]) => ({
        order: list.map((r) => r.category),
        notes: Object.fromEntries(list.map((r) => [r.category, r.note])),
        allergenNotes: Object.fromEntries(list.map((r) => [r.category, r.allergenNote])),
    });

    async function save() {
        if (!rows) return;
        setSaving(true);
        setMessage("");
        try {
            // Renames first (each moves that category's items), then order and notes.
            let list = rows;
            for (const row of rows) {
                const to = row.newName.trim();
                if (to && to !== row.category) {
                    await api("/api/admin/categories", "PUT", { ...settings(list), rename: { from: row.category, to } });
                    list = list.map((r) => (r === row ? { ...r, category: to } : r));
                }
            }
            await api("/api/admin/categories", "PUT", settings(list));
            setMessage("Saved.");
            await load();
        } catch (err) {
            onError(err);
            setMessage(err instanceof Error ? err.message : "Could not save.");
        } finally {
            setSaving(false);
        }
    }

    if (!rows) return <p className="mt-10 text-center text-ink/60">Loading categories…</p>;

    return (
        <div>
            <p className="text-sm text-ink/70">
                Change the order categories appear in, rename them, and edit the notes shown under each heading. To add a new
                category, add an item and type a new category name.
            </p>

            <ul className="mt-6 space-y-3">
                {rows.map((row, i) => (
                    <li key={row.category} className="rounded-2xl border border-ink/10 bg-white p-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex flex-col">
                                <button className="px-2 text-ink/50 hover:text-cedar disabled:opacity-30" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                                    ▲
                                </button>
                                <button
                                    className="px-2 text-ink/50 hover:text-cedar disabled:opacity-30"
                                    onClick={() => move(i, 1)}
                                    disabled={i === rows.length - 1}
                                    aria-label="Move down"
                                >
                                    ▼
                                </button>
                            </div>
                            <input
                                className={`${input} max-w-xs font-semibold`}
                                value={row.newName}
                                onChange={(e) => update(i, { newName: e.target.value })}
                                aria-label="Category name"
                            />
                            <span className="text-sm text-ink/50">{row.count} items</span>
                        </div>
                        <div className="mt-3 grid gap-3 md:grid-cols-2">
                            <div>
                                <span className={label}>Note on the menu</span>
                                <input className={input} value={row.note} onChange={(e) => update(i, { note: e.target.value })} />
                            </div>
                            <div>
                                <span className={label}>Note on the allergen guide</span>
                                <input
                                    className={input}
                                    value={row.allergenNote}
                                    onChange={(e) => update(i, { allergenNote: e.target.value })}
                                />
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            <div className="mt-6 flex items-center gap-4">
                <button className={btnPrimary} onClick={save} disabled={saving}>
                    {saving ? "Saving…" : "Save categories"}
                </button>
                <button className={btnGhost} onClick={load} disabled={saving}>
                    Undo changes
                </button>
                {message && <span className="text-sm text-ink/70">{message}</span>}
            </div>
        </div>
    );
}
