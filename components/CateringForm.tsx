"use client";

import { useState } from "react";

const EVENTS = ["Birthday", "Wedding / engagement", "Corporate / office", "Family gathering", "Religious celebration", "Other"];

export default function CateringForm() {
    const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [errorMsg, setErrorMsg] = useState("");
    const [eventType, setEventType] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setStatus("sending");
        setErrorMsg("");

        const form = e.currentTarget;
        const data = { ...Object.fromEntries(new FormData(form)), eventType };

        try {
            const res = await fetch("/api/catering", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                setErrorMsg(body.error || "Please try again, or give us a call.");
                setStatus("error");
                return;
            }
            setStatus("sent");
            setEventType("");
            form.reset();
        } catch {
            setErrorMsg("Please check your connection and try again.");
            setStatus("error");
        }
    }

    const field =
        "w-full rounded-xl border border-ink/15 bg-cream/60 px-4 py-3 text-ink placeholder:text-ink/40 transition focus:border-cedar focus:bg-white focus:outline-none focus:ring-2 focus:ring-cedar/20";
    const label = "mb-1.5 block text-sm font-medium text-ink/80";

    if (status === "sent") {
        return (
            <div className="rounded-3xl bg-white p-8 text-center shadow-xl shadow-cedar/10 sm:p-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600/15 text-3xl text-emerald-700">
                    ✓
                </div>
                <h3 className="mt-6 text-2xl font-bold text-cedar">Thank you!</h3>
                <p className="mt-3 text-ink/70">
                    We&apos;ve received your request and will be in touch soon with a quote.
                </p>
                <button
                    onClick={() => setStatus("idle")}
                    className="mt-8 rounded-full border border-ink/20 px-6 py-2.5 text-sm font-medium transition hover:border-cedar hover:text-cedar"
                >
                    Send another request
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl bg-white p-5 shadow-xl shadow-cedar/10 sm:p-8">
            <div>
                <h3 className="text-2xl font-bold text-cedar">Request a quote</h3>
                <p className="mt-1 text-sm text-ink/60">It only takes a minute. We&apos;ll reply with prices and ideas.</p>
            </div>

            {/* Event type chips */}
            <div>
                <span className={label}>What&apos;s the occasion?</span>
                <div className="flex flex-wrap gap-2">
                    {EVENTS.map((ev) => (
                        <button
                            key={ev}
                            type="button"
                            onClick={() => setEventType(ev)}
                            aria-pressed={eventType === ev}
                            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${eventType === ev
                                    ? "border-cedar bg-cedar text-white"
                                    : "border-ink/15 bg-cream/60 text-ink/80 hover:border-cedar hover:text-cedar"
                                }`}
                        >
                            {ev}
                        </button>
                    ))}
                </div>
            </div>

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
                <span className={label}>
                    Budget <span className="text-ink/50">(optional)</span>
                </span>
                <input name="budget" placeholder="e.g. £500" className={field} />
            </label>

            <label className="block">
                <span className={label}>Tell us more</span>
                <textarea
                    name="details"
                    rows={4}
                    placeholder="Favourite dishes, dietary needs or allergies, venue, timings…"
                    className={field}
                />
            </label>

            {status === "error" && (
                <p className="rounded-xl bg-spice/10 p-3 text-center text-sm text-spice-dark">
                    Something went wrong. {errorMsg}
                </p>
            )}

            <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-full bg-spice px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-spice/25 transition hover:bg-spice-dark disabled:opacity-60"
            >
                {status === "sending" ? "Sending…" : "Send my request"}
            </button>
        </form>
    );
}
