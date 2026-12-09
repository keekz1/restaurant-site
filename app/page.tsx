import Link from "next/link";
import { getRestaurant } from "@/lib/restaurant";
import { getMenu } from "@/lib/menu";
import Brand from "@/components/Brand";

export const dynamic = "force-dynamic";

const CURRENCY = "£";

const highlights = [
  { title: "Fresh ingredients", text: "Prepared with care, the way it should be." },
  { title: "Made to share", text: "Generous mezze and grills for the whole table." },
  { title: "Catering for events", text: "Birthdays, weddings and corporate lunches." },
];

export default async function Home() {
  const [menu, info] = await Promise.all([getMenu(), getRestaurant()]);
  const all = menu.flatMap((s) => s.items);
  // Popular dishes first, preferring ones with a photo.
  const rank = (i: (typeof all)[number]) => (i.popular ? 0 : 2) + (i.imageKey ? 0 : 1);
  const featured = [...all].sort((a, b) => rank(a) - rank(b)).slice(0, 3);

  return (
    <main className="bg-cream text-ink">
      {/* Hero */}
      <section className="flex min-h-[100svh] flex-col items-center justify-center bg-gradient-to-b from-cedar to-cedar-dark px-6 pb-16 pt-28 text-center text-cream">
        <p className="fade-up max-w-xs text-balance text-xs uppercase tracking-[0.25em] text-gold sm:max-w-none sm:text-sm sm:tracking-[0.3em]">{info.tagline}</p>

        <h1
          className="fade-up mt-6 text-5xl font-bold sm:text-6xl md:text-8xl"
          style={{ animationDelay: "0.2s" }}
        >
          <Brand iconClass="h-12 w-12 sm:h-16 sm:w-16 md:h-24 md:w-24" name={info.name} logo={info.logo} />
        </h1>

        <div
          className="fade-up mt-10 flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4"
          style={{ animationDelay: "0.6s" }}
        >
          <Link href="/menu" className="rounded-full bg-gold px-8 py-3 text-center font-semibold text-ink transition hover:bg-cream">
            View Menu
          </Link>
          <Link href="/order" className="rounded-full bg-spice px-8 py-3 text-center font-semibold text-white transition hover:bg-spice-dark">
            Order Online
          </Link>
          <Link href="/catering" className="rounded-full border border-cream/40 px-8 py-3 text-center text-cream transition hover:bg-cream/10">
            Catering
          </Link>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3 md:gap-8 md:py-20">
        {highlights.map((h) => (
          <div key={h.title} className="text-center">
            <div className="mx-auto h-1 w-10 rounded bg-gold" />
            <h3 className="mt-5 text-xl font-semibold text-cedar">{h.title}</h3>
            <p className="mt-2 text-ink/70">{h.text}</p>
          </div>
        ))}
      </section>

      {/* Favourites */}
      {featured.length > 0 && (
        <section className="bg-white px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-3xl font-bold text-cedar sm:text-4xl md:text-5xl">Our Favourites</h2>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 md:mt-14 md:grid-cols-3 md:gap-8">
              {featured.map((item) => (
                <div key={item.id} className="overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-sm">
                  {item.imageKey && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/menu-image?key=${encodeURIComponent(item.imageKey)}`}
                      alt={item.name}
                      className="h-48 w-full object-cover"
                    />
                  )}
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-semibold">{item.name}</h3>
                      {item.price != null && (
                        <span className="font-semibold text-spice">
                          {CURRENCY}
                          {item.price.toFixed(2)}
                        </span>
                      )}
                    </div>
                    {item.description && <p className="mt-2 text-sm text-ink/70">{item.description}</p>}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link href="/menu" className="font-semibold text-cedar hover:text-cedar-dark">
                See the full menu →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Catering call to action */}
      <section className="bg-cedar px-6 py-16 text-center text-cream md:py-24">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl md:text-5xl">Planning an event?</h2>
          <p className="mt-4 text-cream/80">
            Tell us what you need and we&apos;ll send you a quote.
          </p>
          <Link href="/catering" className="mt-8 inline-block rounded-full bg-gold px-8 py-3 font-semibold text-ink transition hover:bg-cream">
            Request catering
          </Link>
        </div>
      </section>
    </main>
  );
}