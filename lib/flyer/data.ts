import { PRODUCTS } from './catalog'
import { DEFAULT_TITLE_TEMPLATE, defaultDescriptionTemplate, formatFlyerText, productDescription, renderModuleText } from './product-text'
import type { FlyerDocument, FlyerModule, FlyerTextFormat, ModuleSize, Product } from './types'

export const DEFAULT_STOCK = 1000

let counter = 0
export function createId(prefix: string) {
  counter += 1
  return `${prefix}-${Date.now().toString(36)}-${counter}`
}

export function moduleFromProduct(
  product: Product,
  placement: { pageId: string; col: number; row: number; size: ModuleSize },
): FlyerModule {
  return {
    id: createId('m'),
    ...placement,
    productId: product.id,
    brand: product.brand,
    name: product.name,
    variety: product.variety,
    packaging: product.packaging,
    image: product.imageUrl,
    vatPct: product.vatPct,
    promoPrice: product.promoPrice,
    regularPrice: product.regularPrice,
    legend: product.legend ?? 'unit',
    stock: product.stock ?? DEFAULT_STOCK,
    netContent: product.netContent,
    unit: product.unit,
  }
}

export function emptyModule(placement: {
  pageId: string
  col: number
  row: number
  size: ModuleSize
}): FlyerModule {
  return {
    id: createId('m'),
    ...placement,
    productId: null,
    image: null,
    legend: 'unit',
    stock: DEFAULT_STOCK,
    netContent: 1,
    unit: 'kg',
  }
}

export function getModuleContent(module: FlyerModule) {
  const product = PRODUCTS.find((item) => item.id === module.productId)
  return {
    ean13: product?.ean13,
    name: module.name ?? product?.name ?? '',
    brand: module.brand ?? product?.brand ?? '',
    variety: module.variety ?? product?.variety ?? '',
    packaging: module.packaging === undefined ? product?.packaging ?? null : module.packaging,
    netContent: module.netContent,
    unit: module.unit,
  }
}

export function getModuleText(module: FlyerModule, format: FlyerTextFormat) {
  const content = getModuleContent(module)
  const hasContent = Boolean(module.productId || content.name || content.brand || content.variety || content.packaging)
  const template = format.descriptionTemplate ?? defaultDescriptionTemplate(format)
  const title = (format.titleTemplate === undefined ? module.title : undefined)
    ?? (hasContent ? renderModuleText(format.titleTemplate ?? DEFAULT_TITLE_TEMPLATE, content, format) : 'Nuevo módulo')
  const description = (format.descriptionTemplate === undefined ? module.description : undefined)
    ?? (!hasContent ? 'Arrastrá un producto aquí'
      : template === defaultDescriptionTemplate(format) ? productDescription(content, format)
      : renderModuleText(template, content, format))

  return {
    title: formatFlyerText(title, format),
    description: formatFlyerText(description, format),
  }
}

const byId = (id: string) => PRODUCTS.find((p) => p.id === id)!

function seed(
  id: string,
  productId: string,
  pageId: string,
  col: number,
  row: number,
  size: ModuleSize,
  prices: { promoPrice: number; regularPrice: number },
): FlyerModule {
  return { ...moduleFromProduct(byId(productId), { pageId, col, row, size }), id, ...prices }
}

export const INITIAL_DOCUMENT: FlyerDocument = {
  name: 'Ofertas de la semana · Diciembre',
  storeName: 'Mercado Central',
  validity: 'Válido del 10 al 16 de diciembre',
  theme: 'clasico',
  pageStyle: 'imprecionante',
  priceFormat: 'compact',
  textFormat: { separator: 'comma', uppercase: true, abbreviate: true },
  pages: [{ id: 'page-1' }, { id: 'page-2' }],
  modules: [
    seed('m-1', '7790199000051', 'page-1', 0, 0, '2x1', { promoPrice: 1090, regularPrice: 1390 }),
    seed('m-2', '7790742335500', 'page-1', 2, 0, '1x1', { promoPrice: 1290, regularPrice: 1590 }),
    seed('m-3', '7793704000928', 'page-1', 0, 1, '1x2', { promoPrice: 3990, regularPrice: 4890 }),
    seed('m-4', '7790070433114', 'page-1', 1, 1, '1x1', { promoPrice: 1190, regularPrice: 1490 }),
    seed('m-5', '7790070336385', 'page-1', 2, 1, '1x1', { promoPrice: 990, regularPrice: 1390 }),
    seed('m-6', '7790150006351', 'page-1', 1, 2, '2x1', { promoPrice: 7290, regularPrice: 8690 }),
    seed('m-7', '7790895000997', 'page-1', 0, 3, '1x1', { promoPrice: 2290, regularPrice: 2890 }),
    seed('m-8', '7791564012501', 'page-1', 1, 3, '2x1', { promoPrice: 1590, regularPrice: 1990 }),
    seed('m-9', '7793344904013', 'page-2', 0, 0, '1x1', { promoPrice: 1990, regularPrice: 2490 }),
    seed('m-10', '7622201735296', 'page-2', 1, 0, '2x1', { promoPrice: 1390, regularPrice: 1790 }),
    seed('m-11', '7790895003288', 'page-2', 0, 1, '1x2', { promoPrice: 1690, regularPrice: 2190 }),
  ],
}
