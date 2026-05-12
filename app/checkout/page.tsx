"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/cart-context"
import { useOrderTotals, OrderSummary } from "@/components/order-summary"
import {
  trackAddPaymentInfo,
  trackPurchase,
  type GA4Item,
} from "@/lib/analytics"
import { formatPrice } from "@/lib/format"

function makeItems(lines: ReturnType<typeof useCart>["lines"]): GA4Item[] {
  return lines.map((l, i) => ({
    item_id: l.productId,
    item_name: l.name,
    item_brand: l.brand,
    item_category: l.category,
    price: l.price,
    quantity: l.quantity,
    index: i,
  }))
}

export default function CheckoutPage() {
  const router = useRouter()
  const { lines, clear, isHydrated } = useCart()
  const { subtotal, shipping, tax, total } = useOrderTotals()
  const [submitting, setSubmitting] = useState(false)
  const [payment, setPayment] = useState<"card" | "paypal" | "apple_pay">("card")

  useEffect(() => {
    if (isHydrated && lines.length === 0 && !submitting) {
      router.replace("/cart")
    }
  }, [isHydrated, lines.length, router, submitting])

  function onPaymentChange(value: "card" | "paypal" | "apple_pay") {
    setPayment(value)
    trackAddPaymentInfo(makeItems(lines), total, value)
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (lines.length === 0) return
    setSubmitting(true)

    const transactionId = `T-${Date.now().toString(36).toUpperCase()}`
    const items = makeItems(lines)

    trackPurchase({
      transactionId,
      value: total,
      tax,
      shipping,
      items,
    })

    // Stash order details for the success page (session-scoped, demo only).
    try {
      sessionStorage.setItem(
        "novacart_last_order",
        JSON.stringify({
          transactionId,
          subtotal,
          shipping,
          tax,
          total,
          itemCount: items.reduce((n, i) => n + (i.quantity ?? 1), 0),
        }),
      )
    } catch {}

    clear()
    router.push(`/order-success?id=${transactionId}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Checkout</p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Almost there</h1>
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]"
        aria-busy={submitting}
      >
        <div className="flex flex-col gap-10">
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Contact</h2>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required placeholder="you@example.com" />
            </div>
          </section>

          <Separator />

          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Shipping address</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="firstName">First name</Label>
                <Input id="firstName" name="firstName" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input id="lastName" name="lastName" required />
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" name="address" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label htmlFor="state">State</Label>
                  <Input id="state" name="state" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="zip">ZIP</Label>
                  <Input id="zip" name="zip" required />
                </div>
              </div>
            </div>
          </section>

          <Separator />

          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Payment</h2>
            <RadioGroup
              value={payment}
              onValueChange={(v) => onPaymentChange(v as "card" | "paypal" | "apple_pay")}
              className="grid gap-2"
            >
              {[
                { value: "card", label: "Credit / debit card" },
                { value: "paypal", label: "PayPal" },
                { value: "apple_pay", label: "Apple Pay" },
              ].map((opt) => (
                <Label
                  key={opt.value}
                  htmlFor={`pay_${opt.value}`}
                  className="flex cursor-pointer items-center gap-3 rounded-md border border-input bg-background p-4 has-[input:checked]:border-foreground"
                >
                  <RadioGroupItem id={`pay_${opt.value}`} value={opt.value} />
                  <span className="text-sm font-medium">{opt.label}</span>
                </Label>
              ))}
            </RadioGroup>
            {payment === "card" ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2 md:col-span-2">
                  <Label htmlFor="card">Card number</Label>
                  <Input id="card" inputMode="numeric" placeholder="4242 4242 4242 4242" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="exp">Expiry</Label>
                  <Input id="exp" placeholder="MM / YY" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cvc">CVC</Label>
                  <Input id="cvc" inputMode="numeric" placeholder="123" required />
                </div>
              </div>
            ) : null}
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="h-3 w-3" />
              Demo storefront — no real payment is processed.
            </p>
          </section>
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <OrderSummary
            ctaSlot={
              <Button
                type="submit"
                size="lg"
                className="w-full bg-foreground text-background hover:bg-foreground/90"
                disabled={lines.length === 0 || submitting}
              >
                {submitting ? "Processing..." : `Pay ${formatPrice(total)}`}
              </Button>
            }
          />
          <p className="text-center text-xs text-muted-foreground">
            <Link href="/cart" className="underline-offset-4 hover:underline">
              Return to bag
            </Link>
          </p>
        </div>
      </form>
    </div>
  )
}
