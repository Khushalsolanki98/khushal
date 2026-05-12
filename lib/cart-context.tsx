"use client"

import * as React from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { toGA4Item, trackAddToCart, trackRemoveFromCart } from "@/lib/analytics"
import type { Product } from "@/lib/products"

export type CartLine = {
  productId: string
  slug: string
  name: string
  brand: string
  category: string
  price: number
  compareAtPrice?: number
  image: string
  quantity: number
}

type CartContextValue = {
  lines: CartLine[]
  itemCount: number
  subtotal: number
  add: (product: Product, qty?: number) => void
  remove: (productId: string) => void
  update: (productId: string, qty: number) => void
  clear: () => void
  isHydrated: boolean
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = "novacart_cart_v1"

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[]
        if (Array.isArray(parsed)) setLines(parsed)
      }
    } catch (err) {
      console.log("[v0] Cart hydrate error:", err)
    } finally {
      setIsHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!isHydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch (err) {
      console.log("[v0] Cart persist error:", err)
    }
  }, [lines, isHydrated])

  const add = useCallback((product: Product, qty: number = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === product.id)
      if (existing) {
        return prev.map((l) =>
          l.productId === product.id ? { ...l, quantity: l.quantity + qty } : l,
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          image: product.image,
          quantity: qty,
        },
      ]
    })
    trackAddToCart(toGA4Item(product, { quantity: qty }))
  }, [])

  const remove = useCallback((productId: string) => {
    setLines((prev) => {
      const line = prev.find((l) => l.productId === productId)
      if (line) {
        trackRemoveFromCart(
          toGA4Item(
            {
              id: line.productId,
              name: line.name,
              brand: line.brand,
              category: line.category,
              price: line.price,
              compareAtPrice: line.compareAtPrice,
            },
            { quantity: line.quantity },
          ),
        )
      }
      return prev.filter((l) => l.productId !== productId)
    })
  }, [])

  const update = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      remove(productId)
      return
    }
    setLines((prev) => prev.map((l) => (l.productId === productId ? { ...l, quantity: qty } : l)))
  }, [remove])

  const clear = useCallback(() => {
    setLines([])
  }, [])

  const value = useMemo<CartContextValue>(() => {
    const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0)
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0)
    return { lines, itemCount, subtotal, add, remove, update, clear, isHydrated }
  }, [lines, add, remove, update, clear, isHydrated])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>")
  return ctx
}
