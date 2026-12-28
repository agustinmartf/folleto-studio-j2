import type { FlyerDocument } from './types'

const fullDate = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
const dayAndMonth = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' })

export function toCalendarDate(value: string) {
  return new Date(`${value}T00:00:00`)
}

export function toDateString(date: Date) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getValidityLabel({ validityRange, validity }: Pick<FlyerDocument, 'validityRange' | 'validity'>) {
  if (!validityRange) return validity ?? ''
  const start = toCalendarDate(validityRange.start)
  const end = toCalendarDate(validityRange.end)
  if (validityRange.start === validityRange.end) return `Válido el ${fullDate.format(start)}`

  const sameYear = start.getFullYear() === end.getFullYear()
  const startLabel = sameYear && start.getMonth() === end.getMonth()
    ? start.getDate()
    : (sameYear ? dayAndMonth : fullDate).format(start)

  return `Válido del ${startLabel} al ${fullDate.format(end)}`
}
