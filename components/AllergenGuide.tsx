"use client";

import { useState } from "react";
import { ALLERGENS, type AllergenCode, type MenuItem, type MenuSection } from "@/lib/menu-types";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const shortName = (code: AllergenCode) => ALLERGENS.find((a) => a.code === code)?.short ?? code;

function status(dish: MenuItem, avoid: AllergenCode[]) {
    if (avoid.length === 0) return "none";
    if ((dish.allergens ?? []).some((c) => avoid.includes(c))) return "contains";
    if ((dish.mayContain ?? []).some((c) => avoid.includes(c))) return "ask";
    return "ok";
}

export default function AllergenGuide({ sections }: { sections: MenuSection[] }) {
    const [avoid, setAvoid] = useState<AllergenCode[]>([]);

    const toggle = (code: AllergenCode) =>
        setAvoid((list) => (list.includes(code) ? list.filter((c) => c !== code) : [...list, code]));

    return (
        <>
            {/* Allergen filter */}
            <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 md:pt-10">
                <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5 md:p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-lg font-semibold text-cedar">I need to avoid…</h2>
                        {avoid.length > 0 && (
                            <button onClick={() => setAvoid([])} className="text-sm text-ink/60 underline hover:text-cedar">
                                Clear
                            </button>
                        )}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                        {ALLERGENS.map((a) => {
                            const on = avoid.includes(a.code);
                            return (
                                <button
                                    key={a.code}
                                    onClick={() => toggle(a.code)}
                                    aria-pressed={on}
                                    title={a.label}
                                    className={`rounded-full border px-3 py-1.5 text-sm transition ${on
                                            ? "border-spice bg-spice text-white"
                                            : "border-ink/20 text-ink/80 hover:border-cedar hover:text-cedar"
                                        }`}
                                >
                                    {a.short}
                                </button>
                            );
                        })}
                    </div>

                    {/* Key */}
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-4 text-xs text-ink/70">
                        <span className="inline-flex items-center gap-2">
                            <span className="rounded-full bg-spice px-2 py-0.5 font-semibold text-white">Milk</span>
                            Contains
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <span className="rounded-full border border-dashed border-gold px-2 py-0.5 font-semibold text-cedar-dark">
                                Milk?
                            </span>
                            May contain: ask staff
                        </span>
                        {avoid.length > 0 && (
                            <span className="inline-flex items-center gap-2">
                                <span className="h-3 w-3 rounded-full bg-emerald-600" /> Free from your choices
                            </span>
                        )}
                    </div>
                </div>
            </section>

            {/* Sticky category bar */}
            <nav className="sticky top-[73px] z-40 mt-8 border-y border-ink/10 bg-cream/95 backdrop-blur">
                <div className="no-scrollbar mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-3 sm:gap-3 sm:px-6">
                    {sections.map((s) => (
                        <a
                            key={s.category}
                            href={`#${slug(s.category)}`}
                            className="shrink-0 rounded-full border border-ink/20 px-4 py-1.5 text-sm text-ink/80 transition hover:border-cedar hover:bg-cedar hover:text-white"
                        >
                            {s.category}
                        </a>
                    ))}
                </div>
            </nav>

            {/* Sections */}
            <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 md:pb-24">
                {sections.map((section) => (
                    <section key={section.category} id={slug(section.category)} className="scroll-mt-32 pt-10 md:scroll-mt-36 md:pt-14">
                        <h2 className="text-2xl font-bold text-cedar sm:text-3xl">{section.category}</h2>
                        <div className="mt-3 h-1 w-16 rounded bg-gold" />
                        {section.allergenNote && <p className="mt-4 text-sm text-ink/70">{section.allergenNote}</p>}

                        <ul className="mt-6 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
                            {section.items.map((dish) => {
                                const s = status(dish, avoid);
                                return (
                                    <li
                                        key={dish.id}
                                        className={`flex flex-col gap-3 p-4 transition md:flex-row md:items-start md:justify-between md:gap-6 ${s === "contains" ? "opacity-40" : ""
                                            }`}
                                    >
                                        <div className="min-w-0 md:w-2/5">
                                            <div className="flex items-center gap-2">
                                                {s === "ok" && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600" />}
                                                <h3 className="font-semibold leading-tight">{dish.name}</h3>
                                            </div>
                                            {dish.description && <p className="mt-1 text-sm text-ink/60">{dish.description}</p>}
                                            {s === "contains" && (
                                                <p className="mt-1 text-xs font-semibold text-spice-dark">Not suitable</p>
                                            )}
                                            {s === "ask" && (
                                                <p className="mt-1 text-xs font-semibold text-cedar-dark">Ask staff before ordering</p>
                                            )}
                                        </div>

                                        <div className="md:w-3/5">
                                            <div className="flex flex-wrap gap-1.5 md:justify-end">
                                                {(dish.allergens ?? []).length === 0 && (dish.mayContain ?? []).length === 0 && (
                                                    <span className="rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                                        None of the 14
                                                    </span>
                                                )}
                                                {(dish.allergens ?? []).map((c) => (
                                                    <span
                                                        key={c}
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${avoid.includes(c) ? "bg-spice-dark ring-2 ring-spice/40" : "bg-spice"
                                                            }`}
                                                    >
                                                        {shortName(c)}
                                                    </span>
                                                ))}
                                                {(dish.mayContain ?? []).map((c) => (
                                                    <span
                                                        key={c}
                                                        className="rounded-full border border-dashed border-gold px-2.5 py-0.5 text-xs font-semibold text-cedar-dark"
                                                    >
                                                        {shortName(c)}?
                                                    </span>
                                                ))}
                                            </div>
                                            {dish.allergenNote && <p className="mt-2 text-xs text-ink/55 md:text-right">{dish.allergenNote}</p>}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
            </div>
        </>
    );
}
