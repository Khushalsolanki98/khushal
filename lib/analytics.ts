"use client"

import type { Product } from "@/lib/products"

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
    gtag?: (...args: unknown[]) => void
  }
}

export const CURRENCY = "USD"

export type GA4Item = {
  item_id: string
  item_name: string
  affiliation?: string
  item_brand?: string
  item_category?: string
  price: number
  quantity?: number
  index?: number
  discount?: number
}

export function toGA4Item(
  product: Pick<Product, "id" | "name" | "brand" | "category" | "price" | "compareAtPrice">,
  options: { quantity?: number; index?: number } = {},
): GA4Item {
  return {
    item_id: product.id,
    item_name: product.name,
    affiliation: "NovaCart Online Store",
    item_brand: product.brand,
    item_category: product.category,
    price: product.price,
    quantity: options.quantity ?? 1,
    index: options.index,
    discount: product.compareAtPrice ? Math.max(0, product.compareAtPrice - product.price) : undefined,
  }
}

/**
 * Push a GA4-style event to the dataLayer.
 * Clears the previous `ecommerce` object first when one is provided,
 * per Google's recommended pattern.
 */
export function pushEvent(event: string, payload: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return
  window.dataLayer = window.dataLayer || []

  if ("ecommerce" in payload) {
    window.dataLayer.push({ ecommerce: null })
  }

  const data = { event, ...payload }
  window.dataLayer.push(data)

  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log("[v0] dataLayer →", data)
  }
}

export function trackPageView(url: string, title?: string): void {
  if (typeof window === "undefined") return
  const resolvedTitle = title ?? (typeof document !== "undefined" ? document.title : "")
  pushEvent("page_view", {
    page_location: window.location.origin + url,
    page_path: url,
    page_title: resolvedTitle,
  })
}

export function trackViewItemList(items: GA4Item[], listName: string, listId?: string): void {
  pushEvent("view_item_list", {
    ecommerce: {
      item_list_id: listId ?? listName.toLowerCase().replace(/\s+/g, "_"),
      item_list_name: listName,
      items,
    },
  })
}

export function trackSelectItem(item: GA4Item, listName: string, listId?: string): void {
  pushEvent("select_item", {
    ecommerce: {
      item_list_id: listId ?? listName.toLowerCase().replace(/\s+/g, "_"),
      item_list_name: listName,
      items: [item],
    },
  })
}

export function trackViewItem(item: GA4Item): void {
  pushEvent("view_item", {
    ecommerce: {
      currency: CURRENCY,
      value: (item.price ?? 0) * (item.quantity ?? 1),
      items: [item],
    },
  })
}

export function trackAddToCart(item: GA4Item): void {
  pushEvent("add_to_cart", {
    ecommerce: {
      currency: CURRENCY,
      value: (item.price ?? 0) * (item.quantity ?? 1),
      items: [item],
    },
  })
}

export function trackRemoveFromCart(item: GA4Item): void {
  pushEvent("remove_from_cart", {
    ecommerce: {
      currency: CURRENCY,
      value: (item.price ?? 0) * (item.quantity ?? 1),
      items: [item],
    },
  })
}

export function trackViewCart(items: GA4Item[], value: number): void {
  pushEvent("view_cart", {
    ecommerce: {
      currency: CURRENCY,
      value,
      items,
    },
  })
}

export function trackBeginCheckout(items: GA4Item[], value: number): void {
  pushEvent("begin_checkout", {
    ecommerce: {
      currency: CURRENCY,
      value,
      items,
    },
  })
}

export function trackAddPaymentInfo(
  items: GA4Item[],
  value: number,
  paymentType: string,
): void {
  pushEvent("add_payment_info", {
    ecommerce: {
      currency: CURRENCY,
      value,
      payment_type: paymentType,
      items,
    },
  })
}

export function trackPurchase(args: {
  transactionId: string
  value: number
  tax: number
  shipping: number
  items: GA4Item[]
  coupon?: string
}): void {
  pushEvent("purchase", {
    ecommerce: {
      transaction_id: args.transactionId,
      currency: CURRENCY,
      value: args.value,
      tax: args.tax,
      shipping: args.shipping,
      coupon: args.coupon,
      items: args.items,
    },
  })
}

export function trackSearch(searchTerm: string): void {
  pushEvent("search", { search_term: searchTerm })
}
