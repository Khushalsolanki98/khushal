"use client"

import Link from "next/link"
import { Star } from "lucide-react"
import { formatPrice } from "@/lib/format"
import { toGA4Item, trackSelectItem } from "@/lib/analytics"
import type { Product } from "@/lib/products"
import { Badge } from "@/components/ui/badge"

type Props = {
  product: Product
  listName: string
  listId?: string
  index?: number
}

export function ProductCard({ product, listName, listId, index }: Props) {
  const onClick = () => {
    trackSelectItem(toGA4Item(product, { index }), listName, listId)
  }

  return (
    <Link
      href={`/products/${product.slug}`}
      onClick={onClick}
      className="group flex flex-col gap-3"
      data-product-id={product.id}
      data-product-slug={product.slug}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-secondary">
        <img
          src={product.image || "/placeholder.svg"}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isNew ? (
            <Badge className="bg-brand text-brand-foreground hover:bg-brand">New</Badge>
          ) : null}
          {product.compareAtPrice ? (
            <Badge className="bg-sale text-sale-foreground hover:bg-sale">Sale</Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brand}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3 fill-foreground text-foreground" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        </div>
        <h3 className="text-sm font-medium text-foreground text-pretty">{product.name}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-foreground">{formatPrice(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
