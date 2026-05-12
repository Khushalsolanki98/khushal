"use client"

import { useRouter, useSearchParams, usePathname } from "next/navigation"

type Option = { value: string; label: string }

export function SortSelect({
  options,
  defaultValue,
}: {
  options: Option[]
  defaultValue: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams?.toString())
    if (e.target.value === "featured") params.delete("sort")
    else params.set("sort", e.target.value)
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname)
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm text-muted-foreground">
        Sort
      </label>
      <select
        id="sort"
        defaultValue={defaultValue}
        onChange={onChange}
        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
