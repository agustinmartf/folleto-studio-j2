import { formatNumber } from './pricing'
import type { FlyerTextFormat, MeasureUnit, Packaging, Product } from './types'

export const PACKAGING: Record<Packaging, { full: string; short: string }> = {
  botella: { full: 'botella', short: 'bot.' },
  barra: { full: 'barra', short: 'bar.' },
  bolsa: { full: 'bolsa', short: 'bol.' },
  doypack: { full: 'doy pack', short: 'doy.' },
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

type ProductDescription = Pick<Product, 'variety' | 'packaging' | 'netContent' | 'unit'>

function descriptionParts(product: ProductDescription, format: FlyerTextFormat) {
  const packaging = product.packaging ? PACKAGING[product.packaging][format.abbreviate ? 'short' : 'full'] : ''
  const quantity = formatNumber(product.netContent)
  const unit = format.abbreviate === false
    ? quantity === '1' ? MEASURE_UNITS[product.unit].toLocaleLowerCase('es-AR') : UNIT_NAMES[product.unit]
    : format.abbreviate ? `${product.unit}.` : product.unit

  return { packaging, quantity, unit }
}

function descriptionSeparator(format: FlyerTextFormat) {
  return format.separator === 'dash' ? ' — ' : ', '
}

export function productDescription(product: ProductDescription, format: FlyerTextFormat) {
  const { packaging, quantity, unit } = descriptionParts(product, format)
  const content = [packaging, `${quantity} ${unit}`].filter(Boolean).join(' ')
  return [product.variety.trim(), content].filter(Boolean).join(descriptionSeparator(format))
}

export const MODULE_TEXT_VARIABLES = [
  '@Marca', '@Nombre', '@Variedad', '@Envase', '@ContenidoNeto', '@Unidad',
] as const

export const DEFAULT_TITLE_TEMPLATE = '@Nombre @Marca'

export function defaultDescriptionTemplate(format: FlyerTextFormat) {
  return `@Variedad${descriptionSeparator(format)}@Envase @ContenidoNeto @Unidad`
}

export function renderModuleText(
  template: string,
  product: ProductDescription & Pick<Product, 'name' | 'brand'>,
  format: FlyerTextFormat,
) {
  const { packaging, quantity, unit } = descriptionParts(product, format)
  const variables: Record<(typeof MODULE_TEXT_VARIABLES)[number], string> = {
    '@Marca': product.brand.trim(),
    '@Nombre': product.name.trim(),
    '@Variedad': product.variety.trim(),
    '@Envase': packaging,
    '@ContenidoNeto': quantity,
    '@Unidad': unit,
  }

  const text = template.replace(/@[\p{L}\p{N}_]+/gu, (token) =>
    Object.prototype.hasOwnProperty.call(variables, token) ? variables[token as keyof typeof variables] : token,
  )
  return text.replace(/[ \t]+/g, ' ').trim()
}

export function formatFlyerText(value: string, format: FlyerTextFormat) {
  return format.uppercase ? value.toLocaleUpperCase('es-AR') : value
}
