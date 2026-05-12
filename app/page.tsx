import Link from "next/link"
import { ArrowRight, Leaf, ShieldCheck, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/product-card"
import { ProductListTracker } from "@/components/product-list-tracker"
import { categories, getFeaturedProducts, getNewProducts } from "@/lib/products"

export default function HomePage() {
  const featured = getFeaturedProducts(8)
  const newArrivals = getNewProducts(4)

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:gap-12 md:px-6 md:py-24">
          <div className="flex flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
              Fall collection 2026
            </span>
            <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
              Designed for the way you actually live.
            </h1>
            <p className="max-w-prose text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              NovaCart curates premium audio, wearables, and home goods from independent makers.
              Honest pricing. Built to last. Shipped fast.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-foreground text-background hover:bg-foreground/90">
                <Link href="/products">
                  Shop all
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/products?category=audio">Browse audio</Link>
              </Button>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-4 border-t border-border pt-6">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  <dt className="text-xs font-medium">Free shipping</dt>
                </div>
                <dd className="text-xs text-muted-foreground">Over $150</dd>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  <dt className="text-xs font-medium">2 year warranty</dt>
                </div>
                <dd className="text-xs text-muted-foreground">On everything</dd>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4" />
                  <dt className="text-xs font-medium">Sustainable</dt>
                </div>
                <dd className="text-xs text-muted-foreground">Recycled materials</dd>
              </div>
            </dl>
          </div>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary md:aspect-[4/5]">
            <img
              src="/placeholder.svg?height=1000&width=800&query=stylized%20lifestyle%20product%20photography%20of%20premium%20headphones%20smartwatch%20and%20leather%20accessories%20on%20warm%20neutral%20background%20editorial%20natural%20light"
              alt="NovaCart lifestyle products"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Shop by category</h2>
            <p className="mt-2 text-sm text-muted-foreground">Six edits, six obsessions.</p>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/products?category=${c.slug}`}
              className="group relative flex aspect-square flex-col justify-end overflow-hidden rounded-lg border border-border bg-secondary p-4 transition-colors hover:border-foreground/30"
            >
              <img
                src={`/placeholder.svg?height=400&width=400&query=${encodeURIComponent(`minimalist ${c.name.toLowerCase()} category collage product photography neutral background`)}`}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-foreground/10 to-transparent" />
              <span className="relative text-sm font-semibold text-background">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Featured</h2>
            <p className="mt-2 text-sm text-muted-foreground">Our team&apos;s current picks.</p>
          </div>
          <Button asChild variant="ghost" className="hidden md:inline-flex">
            <Link href="/products">
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <ProductListTracker products={featured} listName="Home — Featured" listId="home_featured" />
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard
              key={p.id}
              product={p}
              listName="Home — Featured"
              listId="home_featured"
              index={i}
            />
          ))}
        </div>
      </section>

      {/* New */}
      {newArrivals.length > 0 ? (
        <section className="border-t border-border bg-secondary/50">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">New arrivals</h2>
                <p className="mt-2 text-sm text-muted-foreground">Just landed this week.</p>
              </div>
            </div>
            <ProductListTracker products={newArrivals} listName="Home — New" listId="home_new" />
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
              {newArrivals.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  listName="Home — New"
                  listId="home_new"
                  index={i}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Promise */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="grid gap-8 rounded-2xl border border-border bg-card p-8 md:grid-cols-3 md:p-12">
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold">Honest pricing</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              No fake discounts, no inflated MSRPs. The price you see is the price we&apos;d want to pay.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold">Vetted makers</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Every product is tested by our team for at least 30 days before it ships.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold">Lifetime support</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Real humans in our Portland office, weekdays 9–5 PT. No chatbots, ever.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
