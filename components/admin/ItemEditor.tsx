"use client";

import { useState } from "react";
import { ALLERGENS, type AllergenCode, type MenuItem } from "@/lib/menu-types";
import { api, btnDanger, btnGhost, btnPrimary, input, itemPayload, label, photoUrl, uploadPhoto } from "./api";

type Props = {
    item: MenuItem;
    categories: string[];
    isNew: boolean;
    onClose: () => void;
    onSaved: () => void;
    onError: (err: unknown) => void;
};

type Level = "none" | "may" | "contains";

export default function ItemEditor({ item, categories, isNew, onClose, onSaved, onError }: Props) {
    const [draft, setDraft] = useState<MenuItem>(item);
    const [listed, setListed] = useState(Array.isArray(item.allergens));
    const [busy, setBusy] = useState<"" | "save" | "photo" | "delete">("");
    const [message, setMessage] = useState("");

    const set = (changes: Partial<MenuItem>) => setDraft((d) => ({ ...d, ...changes }));
    const numberOrNull = (v: string) => (v.trim() === "" ? null : Number(v));

    const level = (code: AllergenCode): Level =>
        draft.allergens?.includes(code) ? "contains" : draft.mayContain?.includes(code) ? "may" : "none";

    const setLevel = (code: AllergenCode, value: Level) => {
        const contains = (draft.allergens ?? []).filter((c) => c !== code);
        const may = (draft.mayContain ?? []).filter((c) => c !== code);
        if (value === "contains") contains.push(code);
        if (value === "may") may.push(code);
        set({ allergens: contains, mayContain: may });
    };

    async function onPhoto(file?: File) {
        if (!file) return;
        setBusy("photo");
        setMessage("");
        try {
            set({ imageKey: await uploadPhoto(file) });
        } catch (err) {
            onError(err);
            setMessage(err instanceof Error ? err.message : "Upload failed.");
        } finally {
            setBusy("");
        }
    }

    async function save() {
        if (!draft.name.trim() || !draft.category.trim()) {
            setMessage("Name and category are required.");
            return;
        }
        setBusy("save");
        setMessage("");
        try {
            await api("/api/admin/menu", "PUT", {
                ...itemPayload(draft, listed ? { allergens: draft.allergens ?? [], mayContain: draft.mayContain ?? [] } : {}),
                allergensListed: listed,
            });
            onSaved();
        } catch (err) {
            onError(err);
            setMessage(err instanceof Error ? err.message : "Could not save.");
            setBusy("");
        }
    }

    async function remove() {
        if (!confirm(`Delete "${draft.name}" from the menu? This can't be undone.`)) return;
        setBusy("delete");
        try {
            const params = new URLSearchParams({ id: draft.id });
            if (draft.baseId) params.set("baseId", draft.baseId);
            await api(`/api/admin/menu?${params}`, "DELETE");
            onSaved();
        } catch (err) {
            onError(err);
            setMessage(err instanceof Error ? err.message : "Could not delete.");
            setBusy("");
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/50 p-2 sm:p-4 md:p-10">
            <div className="w-full max-w-3xl rounded-2xl bg-cream p-4 shadow-xl sm:p-6">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-cedar">{isNew ? "Add menu item" : `Edit ${item.name}`}</h2>
                    <button onClick={onClose} className="text-2xl leading-none text-ink/50 hover:text-ink" aria-label="Close">
                        ×
                    </button>
                </div>

                {/* Details */}
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div>
                        <span className={label}>Name *</span>
                        <input className={input} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
                    </div>
                    <div>
                        <span className={label}>Category *</span>
                        <input
                            className={input}
                            list="admin-categories"
                            value={draft.category}
                            onChange={(e) => set({ category: e.target.value })}
                            placeholder="Pick one or type a new category"
                        />
                        <datalist id="admin-categories">
                            {categories.map((c) => (
                                <option key={c} value={c} />
                            ))}
                        </datalist>
                    </div>
                    <div>
                        <span className={label}>Arabic name</span>
                        <input className={input} dir="rtl" value={draft.nameAr ?? ""} onChange={(e) => set({ nameAr: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <span className={label}>Price £</span>
                            <input
                                className={input}
                                type="number"
                                step="0.01"
                                min="0"
                                value={draft.price ?? ""}
                                onChange={(e) => set({ price: numberOrNull(e.target.value) })}
                            />
                        </div>
                        <div>
                            <span className={label}>Meal £</span>
                            <input
                                className={input}
                                type="number"
                                step="0.01"
                                min="0"
                                value={draft.meal ?? ""}
                                onChange={(e) => set({ meal: numberOrNull(e.target.value) })}
                            />
                        </div>
                        <div>
                            <span className={label}>Position</span>
                            <input
                                className={input}
                                type="number"
                                value={draft.sortOrder ?? ""}
                                onChange={(e) => set({ sortOrder: e.target.value === "" ? undefined : Number(e.target.value) })}
                                title="Lower numbers show first in the category"
                            />
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <span className={label}>Description</span>
                        <textarea
                            className={input}
                            rows={2}
                            value={draft.description ?? ""}
                            onChange={(e) => set({ description: e.target.value })}
                        />
                    </div>
                </div>

                {/* Photo + flags */}
                <div className="mt-5 flex flex-col gap-5 md:flex-row">
                    <div className="flex items-center gap-4">
                        {draft.imageKey ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={photoUrl(draft.imageKey)} alt="" className="h-24 w-24 rounded-xl object-cover" />
                        ) : (
                            <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-ink/30 text-xs text-ink/50">
                                No photo
                            </div>
                        )}
                        <div className="flex flex-col gap-2">
                            <label className={`${btnGhost} cursor-pointer text-center`}>
                                {busy === "photo" ? "Uploading…" : draft.imageKey ? "Change photo" : "Add photo"}
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    disabled={!!busy}
                                    onChange={(e) => onPhoto(e.target.files?.[0])}
                                />
                            </label>
                            {draft.imageKey && (
                                <button className="text-xs text-ink/60 underline" onClick={() => set({ imageKey: "" })}>
                                    Remove photo
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-wrap content-center gap-x-5 gap-y-2 text-sm">
                        {(
                            [
                                ["available", "Show on menu"],
                                ["vegetarian", "Vegetarian"],
                                ["spicy", "Spicy"],
                                ["popular", "Popular (shown on home page)"],
                            ] as const
                        ).map(([key, text]) => (
                            <label key={key} className="inline-flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    className="h-4 w-4 accent-cedar"
                                    checked={key === "available" ? draft.available !== false : !!draft[key]}
                                    onChange={(e) => set({ [key]: e.target.checked })}
                                />
                                {text}
                            </label>
                        ))}
                    </div>
                </div>

                {/* Allergens */}
                <div className="mt-6 rounded-xl border border-ink/10 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-cedar">Allergens</h3>
                        <label className="inline-flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                className="h-4 w-4 accent-cedar"
                                checked={listed}
                                onChange={(e) => setListed(e.target.checked)}
                            />
                            Show this item on the allergen guide
                        </label>
                    </div>

                    {listed ? (
                        <>
                            <p className="mt-1 text-xs text-ink/60">
                                For each allergen choose No, May contain, or Contains. If none apply, the guide shows “None of
                                the 14”.
                            </p>
                            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                {ALLERGENS.map((a) => {
                                    const current = level(a.code);
                                    return (
                                        <div key={a.code} className="flex items-center justify-between gap-2 text-sm">
                                            <span title={a.label}>{a.short}</span>
                                            <div className="flex overflow-hidden rounded-full border border-ink/20 text-xs">
                                                {(
                                                    [
                                                        ["none", "No"],
                                                        ["may", "May"],
                                                        ["contains", "Contains"],
                                                    ] as const
                                                ).map(([value, text]) => (
                                                    <button
                                                        key={value}
                                                        type="button"
                                                        onClick={() => setLevel(a.code, value)}
                                                        className={`px-2.5 py-1 transition ${current === value
                                                                ? value === "contains"
                                                                    ? "bg-spice text-white"
                                                                    : value === "may"
                                                                        ? "bg-gold text-ink"
                                                                        : "bg-ink/10 text-ink"
                                                                : "text-ink/60 hover:bg-ink/5"
                                                            }`}
                                                    >
                                                        {text}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-4">
                                <span className={label}>Allergen note (optional)</span>
                                <input
                                    className={input}
                                    value={draft.allergenNote ?? ""}
                                    onChange={(e) => set({ allergenNote: e.target.value })}
                                    placeholder="e.g. Fried in shared oil. Topped with pine nuts."
                                />
                            </div>
                        </>
                    ) : (
                        <p className="mt-2 text-sm text-ink/60">
                            This item won&apos;t appear on the allergen guide until you list its allergens.
                        </p>
                    )}
                </div>

                {message && <p className="mt-4 text-sm text-spice-dark">{message}</p>}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    {!isNew ? (
                        <button className={btnDanger} onClick={remove} disabled={!!busy}>
                            {busy === "delete" ? "Deleting…" : "Delete item"}
                        </button>
                    ) : (
                        <span />
                    )}
                    <div className="flex gap-3">
                        <button className={btnGhost} onClick={onClose} disabled={busy === "save"}>
                            Cancel
                        </button>
                        <button className={btnPrimary} onClick={save} disabled={!!busy}>
                            {busy === "save" ? "Saving…" : "Save"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
