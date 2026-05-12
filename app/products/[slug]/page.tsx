import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight, Star, Truck, RotateCcw, ShieldCheck } from "lucide-react"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { ProductCard } from "@/components/product-card"
import { ProductListTracker } from "@/components/product-list-tracker"
import { ProductViewTracker } from "@/components/product-view-tracker"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatPrice } from "@/lib/format"
import {
  getCategoryBySlug,
  getProductBySlug,
  getRelatedProducts,
  products,
} from "@/lib/products"

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) return { title: "Product not found" }
  return {
    title: product.name,
    description: product.description,
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) notFound()

  const category = getCategoryBySlug(product.category)
  const related = getRelatedProducts(product.slug, 4)
  const discountPct = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
      <ProductViewTracker product={product} />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-foreground">
          Shop
        </Link>
        {category ? (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link href={`/products?category=${category.slug}`} className="hover:text-foreground">
              {category.name}
            </Link>
          </>
        ) : null}
        <ChevronRight className="h-3 w-3" />
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2 md:gap-12 lg:gap-16">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
            <img
              src={product.image || "/placeholder.svg"}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-col gap-1.5">
              {product.isNew ? (
                <Badge className="bg-brand text-brand-foreground hover:bg-brand">New</Badge>
              ) : null}
              {product.compareAtPrice ? (
                <Badge className="bg-sale text-sale-foreground hover:bg-sale">
                  Save {discountPct}%
                </Badge>
              ) : null}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-square overflow-hidden rounded-md bg-secondary">
                <img
                  src={product.image || "/placeholder.svg"}
                  alt=""
                  className="h-full w-full object-cover opacity-90"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brand}</p>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{product.name}</h1>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={
                      i < Math.round(product.rating)
                        ? "h-4 w-4 fill-foreground text-foreground"
                        : "h-4 w-4 text-muted-foreground"
                    }
                  />
                ))}
                <span className="ml-1 font-medium">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-muted-foreground">
                {product.reviewCount.toLocaleString()} reviews
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold tabular-nums">{formatPrice(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-base text-muted-foreground line-through tabular-nums">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
            <span className={product.inStock ? "text-xs text-brand" : "text-xs text-sale"}>
              {product.inStock ? "In stock" : "Sold out"}
            </span>
          </div>

          <p className="text-base leading-relaxed text-muted-foreground text-pretty">
            {product.description}
          </p>

          <AddToCartButton product={product} showQuantity />

          <Separator />

          <ul className="grid grid-cols-1 gap-3 text-sm">
            <li className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">Free shipping over $150</p>
                <p className="text-muted-foreground">
                  Ships in 1–2 business days from Portland, OR.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">30 day returns</p>
                <p className="text-muted-foreground">No questions asked. We'll cover the label.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">2 year warranty</p>
                <p className="text-muted-foreground">Covers manufacturer defects.</p>
              </div>
            </li>
          </ul>

          <Separator />

          <div>
            <h2 className="text-sm font-semibold">Features</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="mt-2 inline-block h-1 w-1 rounded-full bg-foreground" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-20">
          <h2 className="text-2xl font-semibold tracking-tight">You may also like</h2>
          <ProductListTracker products={related} listName="PDP — Related" listId="pdp_related" />
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                listName="PDP — Related"
                listId="pdp_related"
                index={i}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
