"use client"

import { useEffect, useRef } from "react"
import { toGA4Item, trackViewItem } from "@/lib/analytics"
import type { Product } from "@/lib/products"

export function ProductViewTracker({ product }: { product: Product }) {
  const fired = useRef<string>("")

  useEffect(() => {
    if (fired.current === product.id) return
    fired.current = product.id
    trackViewItem(toGA4Item(product))
  }, [product])

  return null
}
