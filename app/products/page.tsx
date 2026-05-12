import Link from "next/link"
import { categories, products, getCategoryBySlug } from "@/lib/products"
import { ProductCard } from "@/components/product-card"
import { ProductListTracker } from "@/components/product-list-tracker"
import { SortSelect } from "@/components/sort-select"
import { cn } from "@/lib/utils"

type SearchParams = {
  category?: string
  q?: string
  sort?: string
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const cat = sp.category ? getCategoryBySlug(sp.category) : undefined
  return {
    title: cat ? `${cat.name}` : sp.q ? `Search: ${sp.q}` : "Shop all",
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const activeCategory = sp.category ? getCategoryBySlug(sp.category) : undefined
  const query = (sp.q ?? "").toLowerCase().trim()
  const sort = sp.sort ?? "featured"

  let filtered = products.slice()
  if (activeCategory) {
    filtered = filtered.filter((p) => p.category === activeCategory.slug)
  }
  if (query) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query),
    )
  }
  switch (sort) {
    case "price-asc":
      filtered.sort((a, b) => a.price - b.price)
      break
    case "price-desc":
      filtered.sort((a, b) => b.price - a.price)
      break
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating)
      break
    default:
      filtered.sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured))
  }

  const listName = activeCategory
    ? `Category — ${activeCategory.name}`
    : query
      ? `Search — ${query}`
      : "All products"
  const listId = activeCategory
    ? `category_${activeCategory.slug}`
    : query
      ? `search_${query.replace(/\s+/g, "_")}`
      : "all_products"

  const sortOptions = [
    { value: "featured", label: "Featured" },
    { value: "price-asc", label: "Price: low to high" },
    { value: "price-desc", label: "Price: high to low" },
    { value: "rating", label: "Top rated" },
  ]

  function buildHref(next: Partial<SearchParams>) {
    const params = new URLSearchParams()
    const merged: SearchParams = { category: sp.category, q: sp.q, sort: sp.sort, ...next }
    if (merged.category) params.set("category", merged.category)
    if (merged.q) params.set("q", merged.q)
    if (merged.sort && merged.sort !== "featured") params.set("sort", merged.sort)
    const qs = params.toString()
    return qs ? `/products?${qs}` : "/products"
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
      <header className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Shop</p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {activeCategory ? activeCategory.name : query ? `Results for "${sp.q}"` : "All products"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "product" : "products"}
          {activeCategory ? ` · ${activeCategory.description}` : ""}
        </p>
      </header>

      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className="md:sticky md:top-20 md:self-start">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Categories
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2 md:flex-col md:gap-1">
            <li>
              <Link
                href={buildHref({ category: undefined })}
                className={cn(
                  "block rounded-md px-3 py-1.5 text-sm transition-colors md:py-2",
                  !activeCategory
                    ? "bg-foreground text-background"
                    : "border border-border hover:bg-accent md:border-transparent",
                )}
              >
                All products
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={buildHref({ category: c.slug })}
                  className={cn(
                    "block rounded-md px-3 py-1.5 text-sm transition-colors md:py-2",
                    activeCategory?.slug === c.slug
                      ? "bg-foreground text-background"
                      : "border border-border hover:bg-accent md:border-transparent",
                  )}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="hidden text-sm text-muted-foreground md:block">
              Showing {filtered.length} of {products.length}
            </p>
            <SortSelect options={sortOptions} defaultValue={sort} />
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-12 text-center">
              <p className="text-base font-medium">No products found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different category or search term.
              </p>
            </div>
          ) : (
            <>
              <ProductListTracker products={filtered} listName={listName} listId={listId} />
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    listName={listName}
                    listId={listId}
                    index={i}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
