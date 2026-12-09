import Link from "next/link";
import { getRestaurant } from "@/lib/restaurant";

export default async function Footer() {
    const info = await getRestaurant();
    return (
        <footer className="bg-cedar-dark px-6 py-10 text-center md:py-12 text-sm text-cream/80">
            <p className="text-xl font-semibold text-cream">{info.name}</p>
            <p className="mt-3">{info.address}</p>
            <p className="mt-1 flex flex-col gap-1 sm:block">
                <a href={`tel:${info.phone}`} className="hover:text-gold">{info.phone}</a>
                {info.email && (
                    <>
                        <span className="hidden sm:inline"> · </span>
                        <a href={`mailto:${info.email}`} className="break-words hover:text-gold">{info.email}</a>
                    </>
                )}
            </p>
            <p className="mt-4">
                <Link href="/allergens" className="underline hover:text-gold">
                    Allergen information
                </Link>
            </p>
            <p className="mt-8 text-xs text-cream/50">
                © {new Date().getFullYear()} {info.name}. All rights reserved.
            </p>
        </footer>
    );
}