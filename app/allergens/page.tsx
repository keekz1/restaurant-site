import type { Metadata } from "next";
import AllergenGuide from "@/components/AllergenGuide";
import { getMenu } from "@/lib/menu";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Allergens | Baity Lebanese Restaurant",
    description: "Allergen guide for every dish on the Baity food menu, covering the 14 major allergens.",
};

export default async function AllergensPage() {
    // Only items whose allergens have been listed (drinks are added once the admin lists them).
    const sections = (await getMenu())
        .map((s) => ({ ...s, items: s.items.filter((i) => Array.isArray(i.allergens)) }))
        .filter((s) => s.items.length > 0);

    return (
        <main className="min-h-screen bg-cream text-ink">
            {/* Header */}
            <section className="bg-gradient-to-b from-cedar to-cedar-dark px-6 pb-10 pt-28 text-center text-cream md:pb-14 md:pt-36">
                <p className="text-sm uppercase tracking-[0.3em] text-gold">Food &amp; Allergens</p>
                <h1 className="mt-4 text-4xl font-bold sm:text-5xl md:text-6xl">Allergen Guide</h1>
                <p className="mx-auto mt-4 max-w-xl text-cream/80">
                    The 14 major allergens in the dishes on our menu. Pick what you need to avoid and we&apos;ll
                    show you what&apos;s safe to choose.
                </p>
            </section>

            {/* Important notice */}
            <section className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 md:pt-10">
                <div className="rounded-2xl border-l-4 border-spice bg-spice/10 p-5 text-sm text-ink/85">
                    <p className="font-semibold text-spice-dark">Please tell us about any allergy before you order.</p>
                    <p className="mt-2">
                        This guide is based on our recipes, but ingredients and suppliers can change. Our kitchen handles
                        all 14 allergens and our fryer oil is shared, so we cannot guarantee any dish is completely free
                        from an allergen. Our team will always check for you.
                    </p>
                </div>
            </section>

            <AllergenGuide sections={sections} />
        </main>
    );
}
