"use client"

import { useEffect, useRef } from "react"
import { toGA4Item, trackViewItemList } from "@/lib/analytics"
import type { Product } from "@/lib/products"

type Props = {
  products: Product[]
  listName: string
  listId?: string
}

/**
 * Fires a single view_item_list event for the given products
 * when they appear (or change) on the page.
 */
export function ProductListTracker({ products, listName, listId }: Props) {
  const lastKey = useRef<string>("")

  useEffect(() => {
    const key = `${listId ?? listName}::${products.map((p) => p.id).join(",")}`
    if (!products.length || lastKey.current === key) return
    lastKey.current = key

    const items = products.map((p, i) => toGA4Item(p, { index: i }))
    trackViewItemList(items, listName, listId)
  }, [products, listName, listId])

  return null
}
