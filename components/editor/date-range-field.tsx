'use client'

import { Label } from '@/components/ui/label'

interface DateRangeFieldProps {
  id: string
  label: string
  from: string
  to: string
  onChange: (range: { from: string; to: string }) => void
}

const inputClass =
  'h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm tabular-nums text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 [color-scheme:light] dark:[color-scheme:dark]'

export function DateRangeField({ id, label, from, to, onChange }: DateRangeFieldProps) {
  const handleFrom = (value: string) => {
    onChange({ from: value, to: to && value && value > to ? value : to })
  }

  const handleTo = (value: string) => {
    onChange({ from: from && value && value < from ? value : from, to: value })
  }

  return (
    <fieldset className="flex flex-col">
      <legend className="mb-1.5 text-xs text-muted-foreground">{label}</legend>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <Label htmlFor={`${id}-from`} className="w-10 shrink-0 text-xs font-normal text-muted-foreground">
            Inicio
          </Label>
          <input
            id={`${id}-from`}
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => handleFrom(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor={`${id}-to`} className="w-10 shrink-0 text-xs font-normal text-muted-foreground">
            Fin
          </Label>
          <input
            id={`${id}-to`}
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => handleTo(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
    </fieldset>
  )
}
