import type { Metadata } from "next";
import Link from "next/link";
import CateringForm from "@/components/CateringForm";
import { getRestaurant } from "@/lib/restaurant";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Catering | Baity Lebanese Restaurant",
    description: "Lebanese catering for birthdays, weddings, office lunches and family gatherings. Request a quote from Baity.",
};

const occasions = [
    { icon: "🎂", title: "Birthdays & parties", text: "Mezze, grills and sweets for every age." },
    { icon: "💍", title: "Weddings & engagements", text: "Generous platters for big celebrations." },
    { icon: "💼", title: "Office lunches", text: "Wraps, salads and platters your team will love." },
    { icon: "🏡", title: "Family gatherings", text: "Home-style food, without the cooking." },
];

const favourites = [
    { name: "Mezza Platters", text: "Hommos, moutabal, tabbouleh, falafel, sambousek and more." },
    { name: "Family Mixed Grills", text: "Lamb, kofta and shish taouk skewers with rice and sides." },
    { name: "Manaeesh", text: "Fresh-baked zaatar, cheese and meat flatbreads." },
    { name: "Salads & Wraps", text: "Fattoush, tabbouleh, shawarma and falafel wraps." },
];

const steps = [
    { title: "Tell us about your event", text: "Fill in the form: date, number of guests and what you'd like." },
    { title: "We'll get back to you", text: "We'll call or email with a menu and a quote." },
    { title: "Enjoy the food", text: "Everything freshly prepared in our kitchen for your day." },
];

export default async function CateringPage() {
    const info = await getRestaurant();
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.address)}`;

    return (
        <main className="bg-cream text-ink">
            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-cedar via-cedar to-cedar-dark px-6 pb-16 pt-28 text-center text-cream md:pb-24 md:pt-40">
                {/* soft decorative circles */}
                <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-spice/30 blur-3xl" />

                <div className="relative mx-auto max-w-3xl">
                    <p className="text-xs uppercase tracking-[0.25em] text-gold sm:text-sm sm:tracking-[0.3em]">
                        Events &amp; Parties
                    </p>
                    <h1 className="mt-4 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
                        Lebanese catering for every occasion
                    </h1>
                    <p className="mx-auto mt-5 max-w-xl text-balance text-cream/85 md:text-lg">
                        From intimate family dinners to big celebrations, we&apos;ll bring the taste of home to your table.
                    </p>
                    <div className="mx-auto mt-8 flex max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
                        <a
                            href="#quote"
                            className="rounded-full bg-gold px-8 py-3 text-center font-semibold text-ink transition hover:bg-cream"
                        >
                            Get a quote
                        </a>
                        <a
                            href={`tel:${info.phone}`}
                            className="rounded-full border border-cream/40 px-8 py-3 text-center text-cream transition hover:bg-cream/10"
                        >
                            Call {info.phone}
                        </a>
                    </div>
                </div>
            </section>

            {/* Occasions */}
            <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
                <h2 className="text-center text-3xl font-bold text-cedar sm:text-4xl">We cater for</h2>
                <div className="mx-auto mt-3 h-1 w-16 rounded bg-gold" />
                <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {occasions.map((o) => (
                        <div
                            key={o.title}
                            className="rounded-2xl border border-ink/10 bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-6"
                        >
                            <div className="text-3xl sm:text-4xl" aria-hidden>
                                {o.icon}
                            </div>
                            <h3 className="mt-3 font-semibold text-ink sm:text-lg">{o.title}</h3>
                            <p className="mt-1 text-xs text-ink/60 sm:text-sm">{o.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Favourites + how it works, beside the form on desktop */}
            <section id="quote" className="scroll-mt-20 bg-white/50 px-4 py-14 sm:px-6 md:py-20">
                <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
                    <div>
                        <h2 className="text-3xl font-bold text-cedar sm:text-4xl">Catering favourites</h2>
                        <div className="mt-3 h-1 w-16 rounded bg-gold" />
                        <ul className="mt-8 space-y-4">
                            {favourites.map((f) => (
                                <li key={f.name} className="flex gap-4">
                                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-spice" />
                                    <div>
                                        <p className="font-semibold">{f.name}</p>
                                        <p className="text-sm text-ink/65">{f.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <Link href="/menu" className="mt-6 inline-block font-semibold text-cedar hover:text-cedar-dark">
                            Browse the full menu →
                        </Link>

                        <h2 className="mt-14 text-2xl font-bold text-cedar sm:text-3xl">How it works</h2>
                        <ol className="mt-6 space-y-5">
                            {steps.map((s, i) => (
                                <li key={s.title} className="flex gap-4">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cedar font-bold text-cream">
                                        {i + 1}
                                    </span>
                                    <div>
                                        <p className="font-semibold">{s.title}</p>
                                        <p className="text-sm text-ink/65">{s.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>

                        <p className="mt-8 rounded-2xl bg-gold/15 p-4 text-sm text-ink/80">
                            <span className="font-semibold">Allergies or dietary needs?</span> Let us know in the form and
                            see our{" "}
                            <Link href="/allergens" className="font-medium text-cedar underline">
                                allergen guide
                            </Link>
                            .
                        </p>
                    </div>

                    <div className="lg:sticky lg:top-28 lg:self-start">
                        <CateringForm />
                    </div>
                </div>
            </section>

            {/* Address */}
            <section className="px-4 py-14 sm:px-6 md:py-20">
                <div className="mx-auto max-w-3xl rounded-3xl bg-gradient-to-br from-cedar to-cedar-dark p-6 text-center text-cream shadow-xl sm:p-10">
                    <p className="text-xs uppercase tracking-[0.25em] text-gold">Find us</p>
                    <address className="mt-4 text-xl not-italic leading-relaxed sm:text-2xl">
                        {info.address.split(",").map((line, i) => (
                            <span key={i} className={`block ${i === 0 ? "font-bold" : ""}`}>
                                {line.trim()}
                            </span>
                        ))}
                    </address>
                    <a href={`tel:${info.phone}`} className="mt-4 inline-block text-lg font-semibold text-gold hover:text-cream">
                        {info.phone}
                    </a>
                    <div className="mx-auto mt-8 flex max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
                        <a
                            href={mapUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full bg-cream px-6 py-3 text-center font-semibold text-cedar-dark transition hover:bg-gold hover:text-ink"
                        >
                            Get directions
                        </a>
                        <a
                            href={`tel:${info.phone}`}
                            className="rounded-full border border-cream/40 px-6 py-3 text-center transition hover:bg-cream/10"
                        >
                            Call us
                        </a>
                    </div>
                </div>
            </section>
        </main>
    );
}
