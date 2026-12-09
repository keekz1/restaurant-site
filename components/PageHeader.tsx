import type { ReactNode } from "react";

type Props = { eyebrow: string; title: string; children?: ReactNode };

// Coloured page header used on inner pages (sits under the fixed navbar).
export default function PageHeader({ eyebrow, title, children }: Props) {
    return (
        <section className="bg-gradient-to-b from-cedar to-cedar-dark px-6 pb-10 pt-28 text-center text-cream md:pb-14 md:pt-36">
            <p className="text-xs uppercase tracking-[0.25em] text-gold sm:text-sm sm:tracking-[0.3em]">{eyebrow}</p>
            <h1 className="mt-4 text-4xl font-bold sm:text-5xl md:text-6xl">{title}</h1>
            {children && <div className="mx-auto mt-4 max-w-xl text-cream/80">{children}</div>}
        </section>
    );
}
