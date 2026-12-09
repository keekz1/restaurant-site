"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Props = { links: { href: string; label: string }[] };

// Menu button and drop-down for phones. Hidden on tablets and desktops.
export default function MobileMenu({ links }: Props) {
    const [open, setOpen] = useState(false);

    // Close with the Escape key, and stop the page scrolling behind the open menu.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [open]);

    return (
        <div className="md:hidden">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
            >
                <span className="relative block h-4 w-5">
                    <span
                        className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 ${open ? "top-[7px] rotate-45" : "top-0"
                            }`}
                    />
                    <span
                        className={`absolute left-0 top-[7px] h-0.5 w-5 rounded bg-current transition-opacity duration-300 ${open ? "opacity-0" : ""
                            }`}
                    />
                    <span
                        className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 ${open ? "top-[7px] -rotate-45" : "top-[14px]"
                            }`}
                    />
                </span>
            </button>

            {open && (
                <>
                    <button
                        aria-label="Close menu"
                        className="fixed inset-0 top-[73px] z-40 h-[calc(100dvh-73px)] w-full bg-ink/40"
                        onClick={() => setOpen(false)}
                    />
                    <nav className="fixed inset-x-0 top-[73px] z-50 border-b border-ink/10 bg-cream px-6 pb-6 pt-2 shadow-lg">
                        <ul className="divide-y divide-ink/10">
                            {links.map((l) => (
                                <li key={l.href}>
                                    <Link
                                        href={l.href}
                                        onClick={() => setOpen(false)}
                                        className="block py-4 text-lg font-medium text-ink transition hover:text-cedar"
                                    >
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Link
                            href="/order"
                            onClick={() => setOpen(false)}
                            className="mt-4 block rounded-full bg-spice py-3 text-center font-semibold text-white transition hover:bg-spice-dark"
                        >
                            Order online
                        </Link>
                    </nav>
                </>
            )}
        </div>
    );
}
