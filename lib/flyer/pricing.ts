import type { MeasureUnit } from './types'

export const DEFAULT_VAT_PCT = 21

const currency = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const plain = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 })

export function formatARS(value: number) {
  return Number.isFinite(value) ? currency.format(value) : '—'
}

export function formatNumber(value: number) {
  return plain.format(value)
}

export function splitPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0
  const [integer, cents] = safe.toFixed(2).split('.')
  return {
    integer: new Intl.NumberFormat('es-AR').format(Number(integer)),
    cents,
  }
}

export function priceWithoutTaxes(regularPrice: number, vatPct = DEFAULT_VAT_PCT) {
  return regularPrice / (1 + vatPct / 100)
}

export function regularPricePerUnit(regularPrice: number, netContent: number, unit: MeasureUnit) {
  const contentsInBaseUnit = unit === 'gr' || unit === 'ml' ? netContent / 1000 : netContent
  const baseUnit = unit === 'gr' ? 'kg' : unit === 'ml' ? 'lt' : unit
  return {
    value: contentsInBaseUnit > 0 ? regularPrice / contentsInBaseUnit : NaN,
    unit: baseUnit,
  }
}

export function discountPercent(promo: number, regular: number) {
  if (!(regular > 0) || !(promo >= 0) || promo >= regular) return 0
  return Math.round((1 - promo / regular) * 100)
}

export function parseDecimal(input: string) {
  const trimmed = input.trim()
  const normalized = trimmed.includes(',') ? trimmed.replace(/\./g, '').replace(',', '.') : trimmed
  if (normalized === '') return NaN
  return Number(normalized)
}
