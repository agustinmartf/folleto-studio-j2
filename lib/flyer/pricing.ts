import type { FlyerPriceFormat, MeasureUnit } from './types'

export const DEFAULT_VAT_PCT = 21

const currency = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const compactCurrency = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  useGrouping: false,
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
  trailingZeroDisplay: 'stripIfInteger',
})

const plain = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 })

export function formatARS(value: number, format: FlyerPriceFormat = 'standard') {
  const formatter = format === 'compact' ? compactCurrency : currency
  return Number.isFinite(value) ? formatter.format(value) : '—'
}

export function formatNumber(value: number) {
  return plain.format(value)
}

export function splitPrice(value: number, format: FlyerPriceFormat = 'standard') {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0
  if (format === 'compact') {
    const parts = compactCurrency.formatToParts(safe)
    return {
      integer: parts.find((part) => part.type === 'integer')?.value ?? '0',
      cents: parts.filter((part) => part.type === 'decimal' || part.type === 'fraction').map((part) => part.value).join(''),
    }
  }

  const [integer, cents] = safe.toFixed(2).split('.')
  return {
    integer: new Intl.NumberFormat('es-AR').format(Number(integer)),
    cents,
  }
}

export function priceWithoutTaxes(regularPrice: number | undefined, vatPct = DEFAULT_VAT_PCT) {
  return regularPrice === undefined ? NaN : regularPrice / (1 + vatPct / 100)
}

export function regularPricePerUnit(regularPrice: number | undefined, netContent: number, unit: MeasureUnit) {
  const contentsInBaseUnit = unit === 'gr' || unit === 'ml' ? netContent / 1000 : netContent
  const baseUnit = unit === 'gr' ? 'kg' : unit === 'ml' ? 'lt' : unit
  return {
    value: regularPrice !== undefined && contentsInBaseUnit > 0 ? regularPrice / contentsInBaseUnit : NaN,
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
