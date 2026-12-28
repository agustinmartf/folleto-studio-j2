'use client'

import { useId, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { parseDecimal } from '@/lib/flyer/pricing'

const display = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3, useGrouping: false })

export function NumberField({
  label,
  value,
  onChange,
  onClear,
  prefix,
  suffix,
  min = 0,
  integer = false,
  className,
}: {
  label: string
  value: number | undefined
  onChange: (value: number) => void
  onClear?: () => void
  prefix?: string
  suffix?: string
  min?: number
  integer?: boolean
  className?: string
}) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const parsed = parseDecimal(draft ?? '')
  const invalid = draft !== null && !(onClear && draft.trim() === '')
    && (!Number.isFinite(parsed) || parsed < min || (integer && !Number.isInteger(parsed)))

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>
        )}
        <Input
          id={id}
          inputMode={integer ? 'numeric' : 'decimal'}
          value={draft ?? (value === undefined ? '' : display.format(value))}
          aria-invalid={invalid || undefined}
          onFocus={(e) => e.target.select()}
          onBlur={() => setDraft(null)}
          onChange={(e) => {
            setDraft(e.target.value)
            if (onClear && e.target.value.trim() === '') {
              onClear()
              return
            }
            const next = parseDecimal(e.target.value)
            if (Number.isFinite(next) && next >= min && (!integer || Number.isInteger(next))) onChange(next)
          }}
          className={cn('tabular-nums', prefix && 'pl-6', suffix && 'pr-9')}
        />
        {suffix && (
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-muted-foreground">{suffix}</span>
        )}
      </div>
    </div>
  )
}
