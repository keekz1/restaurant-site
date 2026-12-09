import Link from "next/link";
import PageHeader from "@/components/PageHeader";

export default function OrderPage() {
    return (
        <main className="min-h-screen bg-cream text-ink">
            <PageHeader eyebrow="Takeaway & Delivery" title="Order Online">
                Online ordering is coming soon. In the meantime, call us or request catering.
            </PageHeader>

            <div className="mx-auto flex max-w-xs flex-col gap-3 px-6 py-12 sm:max-w-none sm:flex-row sm:justify-center sm:gap-4 md:py-16">
                <Link
                    href="/menu"
                    className="rounded-full bg-spice px-8 py-3 text-center font-semibold text-white transition hover:bg-spice-dark"
                >
                    View Menu
                </Link>
                <Link
                    href="/contact"
                    className="rounded-full border border-ink/20 px-8 py-3 text-center text-ink transition hover:border-cedar hover:text-cedar"
                >
                    Contact us
                </Link>
            </div>
        </main>
    );
}
