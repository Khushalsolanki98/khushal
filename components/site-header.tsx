"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, Search, ShoppingBag, X } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { categories } from "@/lib/products"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { trackSearch } from "@/lib/analytics"
import { useRouter } from "next/navigation"

export function SiteHeader() {
  const { itemCount, isHydrated } = useCart()
  const [query, setQuery] = useState("")
  const router = useRouter()

  function onSearch(e: React.FormEvent) {
    e.preventDefault()
    const term = query.trim()
    if (!term) return
    trackSearch(term)
    router.push(`/products?q=${encodeURIComponent(term)}`)
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-6">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle className="text-left">NovaCart</SheetTitle>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-1">
              <Link
                href="/products"
                className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                All products
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/products?category=${c.slug}`}
                  className="rounded-md px-3 py-2 text-sm hover:bg-accent"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background">
            <span className="font-mono text-xs">N</span>
          </div>
          <span className="text-base">NovaCart</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/products"
            className="rounded-md px-3 py-2 text-sm font-medium text-foreground/70 hover:text-foreground"
          >
            Shop all
          </Link>
          {categories.slice(0, 4).map((c) => (
            <Link
              key={c.slug}
              href={`/products?category=${c.slug}`}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground/70 hover:text-foreground"
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <form onSubmit={onSearch} className="ml-auto hidden flex-1 max-w-sm md:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Search" asChild>
            <Link href="/products">
              <Search className="h-5 w-5" />
            </Link>
          </Button>

          <Button variant="ghost" size="icon" asChild aria-label={`Cart, ${itemCount} items`}>
            <Link href="/cart" className="relative">
              <ShoppingBag className="h-5 w-5" />
              {isHydrated && itemCount > 0 ? (
                <span
                  className={cn(
                    "absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold leading-none text-brand-foreground",
                  )}
                >
                  {itemCount}
                </span>
              ) : null}
            </Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
