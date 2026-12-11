import { formatNumber } from './pricing'
import type { FlyerTextFormat, MeasureUnit, Packaging, Product } from './types'

const PACKAGING: Record<Packaging, { full: string; short: string }> = {
  botella: { full: 'botella', short: 'bot.' },
  doypack: { full: 'doypack', short: 'doy.' },
  paquete: { full: 'paquete', short: 'paq.' },
  brik: { full: 'brik', short: 'brk.' },
  pote: { full: 'pote', short: 'pot.' },
  lata: { full: 'lata', short: 'lat.' },
  caja: { full: 'caja', short: 'cja.' },
  pouch: { full: 'pouch', short: 'pch.' },
  sachet: { full: 'sachet', short: 'sch.' },
}

export const MEASURE_UNITS: Record<MeasureUnit, string> = {
  gr: 'Gramo',
  kg: 'Kilogramo',
  ml: 'Mililitro',
  lt: 'Litro',
  un: 'Unidad',
}

const UNIT_NAMES: Record<MeasureUnit, string> = {
  gr: 'gramos',
  kg: 'kilogramos',
  ml: 'mililitros',
  lt: 'litros',
  un: 'unidades',
}

export function productTitle(product: Pick<Product, 'name' | 'brand'>) {
  return [product.name, product.brand].filter(Boolean).join(' ')
}

export function productDescription(
  product: Pick<Product, 'variety' | 'packaging' | 'netContent' | 'unit'>,
  format: FlyerTextFormat,
) {
  const packaging = product.packaging && PACKAGING[product.packaging][format.abbreviate ? 'short' : 'full']
  const quantity = formatNumber(product.netContent)
  const unit = format.abbreviate
    ? `${product.unit}.`
    : quantity === '1' ? MEASURE_UNITS[product.unit].toLocaleLowerCase('es-AR') : UNIT_NAMES[product.unit]
  const content = [packaging, `${quantity} ${unit}`].filter(Boolean).join(' ')
  return [product.variety, content].filter(Boolean).join(format.separator === 'dash' ? ' — ' : ', ')
}

export function formatFlyerText(value: string, format: FlyerTextFormat) {
  return format.uppercase ? value.toLocaleUpperCase('es-AR') : value
}
