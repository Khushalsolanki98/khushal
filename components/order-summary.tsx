"use client"

import { useCart } from "@/lib/cart-context"
import { formatPrice } from "@/lib/format"

export const SHIPPING_FLAT = 8
export const TAX_RATE = 0.0825

export function useOrderTotals() {
  const { subtotal, itemCount } = useCart()
  const shipping = itemCount > 0 ? (subtotal > 150 ? 0 : SHIPPING_FLAT) : 0
  const tax = +(subtotal * TAX_RATE).toFixed(2)
  const total = +(subtotal + shipping + tax).toFixed(2)
  return { subtotal, shipping, tax, total, itemCount }
}

export function OrderSummary({ ctaSlot }: { ctaSlot?: React.ReactNode }) {
  const { subtotal, shipping, tax, total, itemCount } = useOrderTotals()

  return (
    <aside className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">Order summary</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">
            Subtotal{itemCount > 0 ? ` (${itemCount} item${itemCount > 1 ? "s" : ""})` : ""}
          </dt>
          <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="font-medium tabular-nums">
            {shipping === 0 && itemCount > 0 ? "Free" : formatPrice(shipping)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Tax</dt>
          <dd className="font-medium tabular-nums">{formatPrice(tax)}</dd>
        </div>
      </dl>
      <div className="mt-4 flex justify-between border-t border-border pt-4">
        <span className="text-base font-semibold">Total</span>
        <span className="text-base font-semibold tabular-nums">{formatPrice(total)}</span>
      </div>
      {ctaSlot ? <div className="mt-6">{ctaSlot}</div> : null}
      {subtotal > 0 && subtotal < 150 ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Add {formatPrice(150 - subtotal)} more for free shipping.
        </p>
      ) : null}
    </aside>
  )
}
