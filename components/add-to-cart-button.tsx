"use client"

import { useState } from "react"
import { Check, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import type { Product } from "@/lib/products"
import { QuantityInput } from "@/components/quantity-input"

type Props = {
  product: Product
  showQuantity?: boolean
}

export function AddToCartButton({ product, showQuantity = false }: Props) {
  const { add } = useCart()
  const [qty, setQty] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  function onAdd() {
    add(product, qty)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1500)
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {showQuantity ? <QuantityInput value={qty} onChange={setQty} /> : null}
      <Button
        size="lg"
        onClick={onAdd}
        disabled={!product.inStock}
        className="flex-1 bg-foreground text-background hover:bg-foreground/90"
      >
        {justAdded ? (
          <>
            <Check className="h-4 w-4" />
            Added to bag
          </>
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" />
            {product.inStock ? "Add to bag" : "Out of stock"}
          </>
        )}
      </Button>
    </div>
  )
}
