'use client'

import * as React from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { type DateRange } from 'react-day-picker'
import { CalendarDays } from 'lucide-react'

import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface DateRangeFieldProps {
  id: string
  label: string
  from: string
  to: string
  onChange: (range: { from: string; to: string }) => void
}

function toDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return undefined
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function toISO(date: Date | undefined) {
  return date ? format(date, 'yyyy-MM-dd') : ''
}

function formatShort(date: Date) {
  return format(date, "d MMM yyyy", { locale: es })
}

export function DateRangeField({ id, label, from, to, onChange }: DateRangeFieldProps) {
  const [open, setOpen] = React.useState(false)
  const selected: DateRange | undefined = React.useMemo(() => {
    const start = toDate(from)
    const end = toDate(to)
    return start || end ? { from: start, to: end } : undefined
  }, [from, to])

  const handleSelect = (range: DateRange | undefined) => {
    onChange({ from: toISO(range?.from), to: toISO(range?.to) })
  }

  const summary = selected?.from
    ? selected.to
      ? `${formatShort(selected.from)} – ${formatShort(selected.to)}`
      : `Desde ${formatShort(selected.from)}`
    : null

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs font-normal text-muted-foreground">
        {label}
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={id}
          render={
            <Button
              variant="outline"
              className={cn(
                'h-9 w-full justify-start gap-2 px-3 font-normal tabular-nums',
                !summary && 'text-muted-foreground',
              )}
            />
          }
        >
          <CalendarDays aria-hidden="true" className="text-muted-foreground" />
          <span className="truncate">{summary ?? 'Elegir inicio y fin'}</span>
        </PopoverTrigger>
        <PopoverContent side="left" align="start" className="w-auto p-0">
          <Calendar
            mode="range"
            locale={es}
            defaultMonth={selected?.from}
            selected={selected}
            onSelect={handleSelect}
            numberOfMonths={2}
            className="rounded-lg"
          />
          <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2">
            <p className="text-xs text-muted-foreground">
              {selected?.from && !selected.to ? 'Elegí la fecha de fin' : 'Elegí inicio y fin de la vigencia'}
            </p>
            <div className="flex gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => handleSelect(undefined)}>
                Limpiar
              </Button>
              <Button size="sm" onClick={() => setOpen(false)}>
                Listo
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
