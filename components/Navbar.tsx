import Link from "next/link";
import { getRestaurant } from "@/lib/restaurant";
import Brand from "./Brand";
import MobileMenu from "./MobileMenu";

const links = [
    { href: "/menu", label: "Menu" },
    { href: "/catering", label: "Catering" },
    { href: "/allergens", label: "Allergens" },
    { href: "/contact", label: "Contact" },
];

// Height is 73px on every screen size (pages use top-[73px] for sticky bars).
export default async function Navbar() {
    const info = await getRestaurant();
    return (
        <header className="fixed top-0 z-50 w-full border-b border-ink/10 bg-cream/90 backdrop-blur">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                <Link href="/" className="min-w-0 truncate text-xl font-bold text-cedar">
                    <Brand iconClass="h-10 w-10" name={info.name} logo={info.logo} />
                </Link>

                {/* Tablets and desktops */}
                <div className="hidden items-center gap-6 text-sm md:flex lg:gap-8">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} className="text-ink/80 transition hover:text-cedar">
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

                {/* Phones */}
                <MobileMenu links={links} />
            </nav>
        </header>
    );
}
