"use client";

import { useEffect, useState } from "react";
import { api, btnDanger, btnGhost, input } from "./api";

type Request = {
    id: string;
    createdAt?: string;
    name?: string;
    phone?: string;
    email?: string;
    date?: string;
    guests?: string;
    eventType?: string;
    budget?: string;
    details?: string;
    status?: string;
};

const STATUSES = ["new", "contacted", "booked", "declined"];
const badge: Record<string, string> = {
    new: "bg-spice text-white",
    contacted: "bg-gold text-ink",
    booked: "bg-emerald-600 text-white",
    declined: "bg-ink/20 text-ink",
};

export default function CateringTab({ onError }: { onError: (err: unknown) => void }) {
    const [requests, setRequests] = useState<Request[] | null>(null);
    const [filter, setFilter] = useState("");

    async function load() {
        try {
            const data = await api<{ requests: Request[] }>("/api/admin/catering");
            setRequests(data.requests);
        } catch (err) {
            onError(err);
            setRequests([]);
        }
    }

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function setStatus(r: Request, status: string) {
        try {
            await api("/api/admin/catering", "PATCH", { id: r.id, status });
            setRequests((list) => list && list.map((x) => (x.id === r.id ? { ...x, status } : x)));
        } catch (err) {
            onError(err);
        }
    }

    async function remove(r: Request) {
        if (!confirm(`Delete the request from ${r.name}?`)) return;
        try {
            await api(`/api/admin/catering?id=${encodeURIComponent(r.id)}`, "DELETE");
            setRequests((list) => list && list.filter((x) => x.id !== r.id));
        } catch (err) {
            onError(err);
        }
    }

    if (!requests) return <p className="mt-10 text-center text-ink/60">Loading requests…</p>;
    const shown = requests.filter((r) => !filter || (r.status ?? "new") === filter);

    return (
        <div>
            <div className="flex flex-wrap items-center gap-3">
                <select className={`${input} max-w-xs`} value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="">All requests ({requests.length})</option>
                    {STATUSES.map((s) => (
                        <option key={s} value={s}>
                            {s[0].toUpperCase() + s.slice(1)} ({requests.filter((r) => (r.status ?? "new") === s).length})
                        </option>
                    ))}
                </select>
                <button className={btnGhost} onClick={load}>
                    Refresh
                </button>
            </div>

            {shown.length === 0 && <p className="mt-10 text-center text-ink/60">No catering requests here.</p>}

            <div className="mt-6 grid gap-4 md:grid-cols-2">
                {shown.map((r) => {
                    const status = r.status ?? "new";
                    return (
                        <article key={r.id} className="rounded-2xl border border-ink/10 bg-white p-5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="text-lg font-semibold">{r.name}</h3>
                                    <p className="text-xs text-ink/50">
                                        Sent {r.createdAt ? new Date(r.createdAt).toLocaleString("en-GB") : "—"}
                                    </p>
                                </div>
                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badge[status]}`}>
                                    {status}
                                </span>
                            </div>
                            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                <dt className="text-ink/50">Event date</dt>
                                <dd>{r.date ? new Date(r.date).toLocaleDateString("en-GB") : "—"}</dd>
                                <dt className="text-ink/50">Guests</dt>
                                <dd>{r.guests || "—"}</dd>
                                <dt className="text-ink/50">Event</dt>
                                <dd>{r.eventType || "—"}</dd>
                                <dt className="text-ink/50">Budget</dt>
                                <dd>{r.budget || "—"}</dd>
                                <dt className="text-ink/50">Phone</dt>
                                <dd>{r.phone ? <a className="text-cedar underline" href={`tel:${r.phone}`}>{r.phone}</a> : "—"}</dd>
                                <dt className="text-ink/50">Email</dt>
                                <dd className="truncate">
                                    {r.email ? <a className="text-cedar underline" href={`mailto:${r.email}`}>{r.email}</a> : "—"}
                                </dd>
                            </dl>
                            {r.details && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-cream p-3 text-sm">{r.details}</p>}
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <select className={`${input} w-auto`} value={status} onChange={(e) => setStatus(r, e.target.value)}>
                                    {STATUSES.map((s) => (
                                        <option key={s} value={s}>
                                            {s[0].toUpperCase() + s.slice(1)}
                                        </option>
                                    ))}
                                </select>
                                <button className={`${btnDanger} ml-auto`} onClick={() => remove(r)}>
                                    Delete
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
