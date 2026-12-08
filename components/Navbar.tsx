import Link from "next/link";
import { getRestaurant } from "@/lib/restaurant";
import Brand from "./Brand";
const links = [
    { href: "/menu", label: "Menu" },
    { href: "/catering", label: "Catering" },
    { href: "/allergens", label: "Allergens" },
    { href: "/contact", label: "Contact" },
];

export default async function Navbar() {
    const info = await getRestaurant();
    return (
        <header className="fixed top-0 z-50 w-full border-b border-ink/10 bg-cream/90 backdrop-blur">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <Link href="/" className="text-xl font-bold text-cedar">
                    <Brand iconClass="h-10 w-10" name={info.name} logo={info.logo} />
                </Link>
                <div className="flex items-center gap-5 text-sm md:gap-8">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} className={`text-ink/80 transition hover:text-cedar ${l.href === "/allergens" ? "hidden sm:inline" : ""}`}>
                            {l.label}
                        </Link>
                    ))}
                    <Link
                        href="/order"
                        className="rounded-full bg-spice px-5 py-2 font-semibold text-white transition hover:bg-spice-dark"
                    >
                        Order
                    </Link>
                </div>
            </nav>
        </header>
    );
}