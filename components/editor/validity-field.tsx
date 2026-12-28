'use client'

import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { es } from 'react-day-picker/locale'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useEditor } from '@/lib/flyer/store'
import { getValidityLabel, toCalendarDate, toDateString } from '@/lib/flyer/validity'

export function ValidityField() {
  const { doc, updateDocument } = useEditor()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange>()

  function handleOpenChange(next: boolean) {
    if (next) {
      const range = doc.validityRange
      setDraft(range ? { from: toCalendarDate(range.start), to: toCalendarDate(range.end) } : undefined)
    }
    setOpen(next)
  }

  function applyRange() {
    if (!draft?.from || !draft.to) return
    const start = toDateString(draft.from)
    const end = toDateString(draft.to)
    if (doc.validityRange?.start !== start || doc.validityRange.end !== end) {
      updateDocument({ validityRange: { start, end } })
    }
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label id="validity-label" htmlFor="validity" className="text-xs text-muted-foreground">Vigencia</Label>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          id="validity"
          aria-labelledby="validity-label validity-value"
          render={<Button variant="outline" className="h-auto min-h-8 justify-start whitespace-normal py-1.5 text-left" />}
        >
          <CalendarDays aria-hidden="true" />
          <span id="validity-value">{getValidityLabel(doc) || 'Elegí un rango de fechas'}</span>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-fit">
          <Calendar
            mode="range"
            locale={es}
            weekStartsOn={1}
            defaultMonth={draft?.from}
            selected={draft}
            onSelect={setDraft}
            resetOnSelect
            autoFocus
          />
          <div className="flex items-center justify-end gap-2 px-3 pb-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button disabled={!draft?.from || !draft.to} onClick={applyRange}>Aplicar</Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
