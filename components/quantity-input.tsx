"use client"

import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

type Props = {
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  size?: "sm" | "md"
}

export function QuantityInput({ value, onChange, min = 1, max = 99, size = "md" }: Props) {
  const btn = size === "sm" ? "h-8 w-8" : "h-10 w-10"
  const label = size === "sm" ? "w-8 text-sm" : "w-10 text-base"
  return (
    <div className="inline-flex items-center rounded-md border border-input">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>
      <span className={`${label} text-center font-medium tabular-nums`} aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}
