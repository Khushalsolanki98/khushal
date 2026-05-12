"use client"

import Link from "next/link"
import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { formatPrice } from "@/lib/format"

type OrderSnapshot = {
  transactionId: string
  subtotal: number
  shipping: number
  tax: number
  total: number
  itemCount: number
}

function OrderSuccessContent() {
  const params = useSearchParams()
  const id = params?.get("id") ?? ""
  const [order, setOrder] = useState<OrderSnapshot | null>(null)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("novacart_last_order")
      if (raw) setOrder(JSON.parse(raw) as OrderSnapshot)
    } catch {}
  }, [])

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 md:px-6 md:py-24">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/10">
          <CheckCircle2 className="h-7 w-7 text-brand" />
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight md:text-4xl">
          Thanks for your order
        </h1>
        <p className="mt-3 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">
          We&apos;ve sent a confirmation to your email. Your order will ship within 1–2 business days.
        </p>
        {id ? (
          <p className="mt-4 font-mono text-xs text-muted-foreground">Order #{id}</p>
        ) : null}
      </div>

      {order ? (
        <div className="mt-10 rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-semibold">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                Items{order.itemCount ? ` (${order.itemCount})` : ""}
              </dt>
              <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="tabular-nums">
                {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="tabular-nums">{formatPrice(order.tax)}</dd>
            </div>
          </dl>
          <Separator className="my-4" />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatPrice(order.total)}</span>
          </div>
        </div>
      ) : null}

      <div className="mt-10 flex flex-col items-center gap-3">
        <Button asChild size="lg" className="bg-foreground text-background hover:bg-foreground/90">
          <Link href="/products">Continue shopping</Link>
        </Button>
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          Back to home
        </Link>
      </div>
    </div>
  )
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-24 text-center text-sm text-muted-foreground md:px-6">
          Loading order…
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  )
}
