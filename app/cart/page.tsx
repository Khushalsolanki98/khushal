"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { QuantityInput } from "@/components/quantity-input"
import { OrderSummary } from "@/components/order-summary"
import { useCart } from "@/lib/cart-context"
import { formatPrice } from "@/lib/format"
import { trackBeginCheckout, trackViewCart, type GA4Item } from "@/lib/analytics"

export default function CartPage() {
  const { lines, subtotal, itemCount, update, remove, isHydrated } = useCart()
  const fired = useRef(false)

  useEffect(() => {
    if (!isHydrated || lines.length === 0 || fired.current) return
    fired.current = true
    const items: GA4Item[] = lines.map((l, i) => ({
      item_id: l.productId,
      item_name: l.name,
      item_brand: l.brand,
      item_category: l.category,
      price: l.price,
      quantity: l.quantity,
      index: i,
    }))
    trackViewCart(items, subtotal)
  }, [isHydrated, lines, subtotal])

  function onCheckout() {
    const items: GA4Item[] = lines.map((l, i) => ({
      item_id: l.productId,
      item_name: l.name,
      item_brand: l.brand,
      item_category: l.category,
      price: l.price,
      quantity: l.quantity,
      index: i,
    }))
    trackBeginCheckout(items, subtotal)
  }

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="mt-8 h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Your bag</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {itemCount === 0
          ? "Nothing in your bag yet."
          : `${itemCount} item${itemCount > 1 ? "s" : ""} ready to go.`}
      </p>

      {lines.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-4 rounded-lg border border-dashed border-border p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
            <ShoppingBag className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-base font-medium">Your bag is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Discover something thoughtfully made.
            </p>
          </div>
          <Button asChild className="bg-foreground text-background hover:bg-foreground/90">
            <Link href="/products">
              Browse products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          <ul className="flex flex-col">
            {lines.map((line, idx) => (
              <li key={line.productId}>
                {idx > 0 ? <Separator /> : null}
                <div className="flex gap-4 py-6">
                  <Link
                    href={`/products/${line.slug}`}
                    className="block h-24 w-24 shrink-0 overflow-hidden rounded-md bg-secondary"
                  >
                    <img
                      src={line.image || "/placeholder.svg"}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          {line.brand}
                        </p>
                        <Link
                          href={`/products/${line.slug}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {line.name}
                        </Link>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums">
                          {formatPrice(line.price * line.quantity)}
                        </p>
                        {line.quantity > 1 ? (
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {formatPrice(line.price)} each
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <QuantityInput
                        value={line.quantity}
                        onChange={(next) => update(line.productId, next)}
                        size="sm"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(line.productId)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <OrderSummary
            ctaSlot={
              <Button
                asChild
                size="lg"
                className="w-full bg-foreground text-background hover:bg-foreground/90"
                onClick={onCheckout}
              >
                <Link href="/checkout">
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            }
          />
        </div>
      )}
    </div>
  )
}
