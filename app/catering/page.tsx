"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";

export default function CateringPage() {
    const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [errorMsg, setErrorMsg] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setStatus("sending");
        setErrorMsg("");

        const form = e.currentTarget;
        const data = Object.fromEntries(new FormData(form));

        try {
            const res = await fetch("/api/catering", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                setErrorMsg(body.error || "Please try again, or call us.");
                setStatus("error");
                return;
            }
            setStatus("sent");
            form.reset();
        } catch {
            setErrorMsg("Please check your connection and try again.");
            setStatus("error");
        }
    }

    const field =
        "w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-ink placeholder:text-ink/40 focus:border-cedar focus:outline-none focus:ring-2 focus:ring-cedar/20";
    const label = "mb-1.5 block text-sm font-medium text-ink/80";

    return (
        <main className="min-h-screen bg-cream text-ink">
            <PageHeader eyebrow="Events & Parties" title="Catering">
                Planning an event? Tell us the details and we&apos;ll get back to you with a quote.
            </PageHeader>

            <div className="mx-auto max-w-2xl px-4 pb-16 pt-8 sm:px-6 md:pb-24 md:pt-12">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-2xl border border-ink/10 bg-white/60 p-5 shadow-sm sm:p-8"
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block">
                            <span className={label}>Your name</span>
                            <input name="name" required autoComplete="name" className={field} />
                        </label>
                        <label className="block">
                            <span className={label}>Phone number</span>
                            <input name="phone" type="tel" required autoComplete="tel" className={field} />
                        </label>
                    </div>

                    <label className="block">
                        <span className={label}>Email address</span>
                        <input name="email" type="email" required autoComplete="email" className={field} />
                    </label>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block">
                            <span className={label}>Event date</span>
                            <input name="date" type="date" required className={`${field} min-h-[50px]`} />
                        </label>
                        <label className="block">
                            <span className={label}>Number of guests</span>
                            <input name="guests" type="number" inputMode="numeric" min="1" required className={field} />
                        </label>
                    </div>

                    <label className="block">
                        <span className={label}>Type of event</span>
                        <select name="eventType" required defaultValue="" className={`${field} min-h-[50px]`}>
                            <option value="" disabled>
                                Choose one
                            </option>
                            <option>Birthday</option>
                            <option>Wedding</option>
                            <option>Corporate</option>
                            <option>Family gathering</option>
                            <option>Other</option>
                        </select>
                    </label>

                    <label className="block">
                        <span className={label}>
                            Budget <span className="text-ink/50">(optional)</span>
                        </span>
                        <input name="budget" className={field} />
                    </label>

                    <label className="block">
                        <span className={label}>Anything else?</span>
                        <textarea
                            name="details"
                            rows={4}
                            placeholder="Dietary needs, favourite dishes, location…"
                            className={field}
                        />
                    </label>

                    <button
                        type="submit"
                        disabled={status === "sending"}
                        className="w-full rounded-full bg-spice px-8 py-3.5 font-semibold text-white transition hover:bg-spice-dark disabled:opacity-60"
                    >
                        {status === "sending" ? "Sending…" : "Request a quote"}
                    </button>

                    {status === "sent" && (
                        <p className="rounded-xl bg-emerald-600/10 p-3 text-center text-emerald-800">
                            Thank you! We&apos;ll be in touch soon.
                        </p>
                    )}
                    {status === "error" && (
                        <p className="rounded-xl bg-spice/10 p-3 text-center text-spice-dark">
                            Something went wrong. {errorMsg}
                        </p>
                    )}
                </form>
            </div>
        </main>
    );
}
