import { getRestaurant } from "@/lib/restaurant";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
    const info = await getRestaurant();
    return (
        <main className="min-h-screen bg-cream text-ink">
            <PageHeader eyebrow="Come and eat with us" title="Visit Us" />

            <div className="mx-auto grid max-w-4xl gap-6 px-4 pb-16 pt-8 sm:px-6 md:grid-cols-2 md:gap-8 md:pb-24 md:pt-12">
                <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="text-lg font-semibold uppercase tracking-[0.15em] text-cedar">Opening hours</h2>
                    <div className="mt-4 divide-y divide-ink/10">
                        {info.hours.map((h) => (
                            <div key={h.day} className="flex justify-between gap-4 py-2.5">
                                <span>{h.day}</span>
                                <span className="text-right text-ink/70">{h.time}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="text-lg font-semibold uppercase tracking-[0.15em] text-cedar">Find us</h2>
                    <p className="mt-4">{info.address}</p>
                    <div className="mt-4 space-y-2">
                        <p>
                            <a href={`tel:${info.phone}`} className="font-medium text-cedar hover:text-cedar-dark">
                                {info.phone}
                            </a>
                        </p>
                        {info.email && (
                            <p className="break-words">
                                <a href={`mailto:${info.email}`} className="font-medium text-cedar hover:text-cedar-dark">
                                    {info.email}
                                </a>
                            </p>
                        )}
                    </div>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.address)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full bg-spice px-6 py-2.5 text-center font-semibold text-white transition hover:bg-spice-dark"
                        >
                            Open in Google Maps
                        </a>
                        <a
                            href={`tel:${info.phone}`}
                            className="rounded-full border border-ink/20 px-6 py-2.5 text-center transition hover:border-cedar hover:text-cedar sm:hidden"
                        >
                            Call us
                        </a>
                    </div>
                </section>
            </div>
        </main>
    );
}
