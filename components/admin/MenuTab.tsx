"use client";

import { useEffect, useMemo, useState } from "react";
import { ALLERGENS, type MenuItem, type MenuSection } from "@/lib/menu-types";
import ItemEditor from "./ItemEditor";
import { api, btnGhost, btnPrimary, input, itemPayload, money, photoUrl } from "./api";

const short = (code: string) => ALLERGENS.find((a) => a.code === code)?.short ?? code;

export default function MenuTab({ onError }: { onError: (err: unknown) => void }) {
    const [sections, setSections] = useState<MenuSection[] | null>(null);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [editing, setEditing] = useState<{ item: MenuItem; isNew: boolean } | null>(null);
    const [busyId, setBusyId] = useState("");

    async function load() {
        try {
            const data = await api<{ sections: MenuSection[] }>("/api/admin/menu");
            setSections(data.sections);
        } catch (err) {
            onError(err);
        }
    }

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const categories = useMemo(() => (sections ?? []).map((s) => s.category), [sections]);

    const shown = useMemo(() => {
        const q = search.trim().toLowerCase();
        return (sections ?? [])
            .filter((s) => !category || s.category === category)
            .map((s) => ({
                ...s,
                items: s.items.filter(
                    (i) => !q || i.name.toLowerCase().includes(q) || (i.description ?? "").toLowerCase().includes(q)
                ),
            }))
            .filter((s) => s.items.length > 0 || (!q && s.category === category));
    }, [sections, search, category]);

    async function toggleShown(item: MenuItem) {
        setBusyId(item.id);
        try {
            await api("/api/admin/menu", "PUT", itemPayload(item, { available: item.available === false }));
            await load();
        } catch (err) {
            onError(err);
        } finally {
            setBusyId("");
        }
    }

    function addItem() {
        const cat = category || categories[0] || "";
        setEditing({
            isNew: true,
            item: { id: "", category: cat, name: "", description: "", price: null, available: true, allergens: [], mayContain: [] },
        });
    }

    const total = (sections ?? []).reduce((n, s) => n + s.items.length, 0);

    return (
        <div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <input
                    className={`${input} md:max-w-xs`}
                    placeholder="Search items…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select className={`${input} md:max-w-xs`} value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">All categories ({total} items)</option>
                    {(sections ?? []).map((s) => (
                        <option key={s.category} value={s.category}>
                            {s.category} ({s.items.length})
                        </option>
                    ))}
                </select>
                <div className="md:ml-auto">
                    <button className={btnPrimary} onClick={addItem}>
                        + Add item
                    </button>
                </div>
            </div>

            {!sections && <p className="mt-10 text-center text-ink/60">Loading menu…</p>}

            {shown.map((section) => (
                <section key={section.category} className="mt-10">
                    <h2 className="text-2xl font-bold text-cedar">{section.category}</h2>
                    <ul className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white">
                        {section.items.length === 0 && <li className="p-4 text-sm text-ink/60">No items yet.</li>}
                        {section.items.map((item) => (
                            <li
                                key={item.id}
                                className={`flex flex-col gap-3 p-3 sm:flex-row sm:items-center ${item.available === false ? "bg-ink/5" : ""}`}
                            >
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                    {item.imageKey ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={photoUrl(item.imageKey)} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                                    ) : (
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-cream text-lg font-bold text-cedar/50">
                                            {item.name.charAt(0)}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="font-semibold leading-tight">
                                            {item.name}
                                            {item.available === false && (
                                                <span className="ml-2 rounded-full bg-ink/15 px-2 py-0.5 text-xs font-medium text-ink/70">
                                                    Hidden
                                                </span>
                                            )}
                                        </p>
                                        <p className="mt-0.5 text-sm text-ink/60">
                                            {money(item.price)}
                                            {item.meal != null && ` · Meal ${money(item.meal)}`}
                                        </p>
                                        <div className="mt-1 flex flex-wrap gap-1">
                                            {!Array.isArray(item.allergens) && (
                                                <span className="text-xs text-ink/50">Allergens not listed</span>
                                            )}
                                            {item.allergens?.map((c) => (
                                                <span key={c} className="rounded-full bg-spice px-2 py-0.5 text-[11px] font-semibold text-white">
                                                    {short(c)}
                                                </span>
                                            ))}
                                            {item.mayContain?.map((c) => (
                                                <span
                                                    key={c}
                                                    className="rounded-full border border-dashed border-gold px-2 py-0.5 text-[11px] font-semibold text-cedar-dark"
                                                >
                                                    {short(c)}?
                                                </span>
                                            ))}
                                            {Array.isArray(item.allergens) &&
                                                item.allergens.length === 0 &&
                                                !item.mayContain?.length && (
                                                    <span className="text-xs text-emerald-700">No allergens</span>
                                                )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <button
                                        className={btnGhost}
                                        disabled={busyId === item.id}
                                        onClick={() => toggleShown(item)}
                                    >
                                        {busyId === item.id ? "…" : item.available === false ? "Show" : "Hide"}
                                    </button>
                                    <button className={btnPrimary} onClick={() => setEditing({ item, isNew: false })}>
                                        Edit
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}

            {editing && (
                <ItemEditor
                    item={editing.item}
                    isNew={editing.isNew}
                    categories={categories}
                    onClose={() => setEditing(null)}
                    onError={onError}
                    onSaved={async () => {
                        setEditing(null);
                        await load();
                    }}
                />
            )}
        </div>
    );
}
