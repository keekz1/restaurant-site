"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import MenuTab from "./MenuTab";
import CategoriesTab from "./CategoriesTab";
import RestaurantTab from "./RestaurantTab";
import CateringTab from "./CateringTab";
import { LoggedOutError, api, btnGhost, btnPrimary, input } from "./api";

const TABS = [
    { id: "menu", label: "Menu & allergens" },
    { id: "categories", label: "Categories" },
    { id: "restaurant", label: "Restaurant details" },
    { id: "catering", label: "Catering requests" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function AdminApp() {
    const [session, setSession] = useState<{ loggedIn: boolean; configured: boolean } | null>(null);
    const [tab, setTab] = useState<Tab>("menu");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loggingIn, setLoggingIn] = useState(false);

    useEffect(() => {
        api<{ loggedIn: boolean; configured: boolean }>("/api/admin/session")
            .then(setSession)
            .catch(() => setSession({ loggedIn: false, configured: true }));
    }, []);

    const onError = useCallback((err: unknown) => {
        if (err instanceof LoggedOutError) {
            setSession((s) => (s ? { ...s, loggedIn: false } : s));
            setError("Your session ended. Please log in again.");
        }
    }, []);

    async function login(e: React.FormEvent) {
        e.preventDefault();
        setLoggingIn(true);
        setError("");
        try {
            await api("/api/admin/session", "POST", { password });
            setPassword("");
            setSession({ loggedIn: true, configured: true });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not log in.");
        } finally {
            setLoggingIn(false);
        }
    }

    async function logout() {
        await api("/api/admin/session", "DELETE").catch(() => undefined);
        setSession((s) => (s ? { ...s, loggedIn: false } : s));
    }

    if (!session) return <p className="pt-40 text-center text-ink/60">Loading…</p>;

    if (!session.loggedIn) {
        return (
            <div className="mx-auto max-w-sm px-6 pt-40">
                <h1 className="text-center text-4xl font-bold text-cedar">Admin</h1>
                {!session.configured ? (
                    <p className="mt-6 rounded-xl bg-white p-4 text-sm text-ink/80">
                        Admin isn&apos;t set up yet. Add an <code>ADMIN_PASSWORD</code> environment variable (at least 8
                        characters) in AWS Amplify and redeploy.
                    </p>
                ) : (
                    <form onSubmit={login} className="mt-8 space-y-4">
                        <input
                            type="password"
                            className={input}
                            placeholder="Admin password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoFocus
                            autoComplete="current-password"
                        />
                        <button className={`${btnPrimary} w-full`} disabled={loggingIn || !password}>
                            {loggingIn ? "Checking…" : "Log in"}
                        </button>
                        {error && <p className="text-center text-sm text-spice-dark">{error}</p>}
                    </form>
                )}
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-4xl font-bold text-cedar">Admin</h1>
                <div className="flex gap-2">
                    <Link href="/menu" target="_blank" className={btnGhost}>
                        View menu ↗
                    </Link>
                    <button className={btnGhost} onClick={logout}>
                        Log out
                    </button>
                </div>
            </div>

            <nav className="mt-6 flex gap-2 overflow-x-auto border-b border-ink/10 pb-3">
                {TABS.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${tab === t.id ? "bg-cedar text-white" : "text-ink/70 hover:bg-ink/5"
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </nav>

            <div className="mt-6">
                {tab === "menu" && <MenuTab onError={onError} />}
                {tab === "categories" && <CategoriesTab onError={onError} />}
                {tab === "restaurant" && <RestaurantTab onError={onError} />}
                {tab === "catering" && <CateringTab onError={onError} />}
            </div>
        </div>
    );
}
