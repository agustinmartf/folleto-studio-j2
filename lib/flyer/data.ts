import { DEFAULT_TITLE_TEMPLATE, defaultDescriptionTemplate, formatFlyerText, productDescription, renderModuleText } from './product-text'
import type { FlyerDocument, FlyerModule, FlyerTextFormat, ModuleSize, Product } from './types'

export const PRODUCTS: Product[] = [
  {
    id: 'p-aceite', name: 'Aceite', brand: 'Cocinero', variety: 'Girasol', packaging: 'botella',
    category: 'Almacén', imageUrl: '/products/aceite.png', netContent: 1.5, unit: 'lt',
    regularPrice: 3299, promoPrice: 2599, legend: 'takeTwo', stock: 240,
  },
  {
    id: 'p-leche', name: 'Leche larga vida', brand: 'La Serenísima', variety: 'Entera', packaging: 'sachet',
    category: 'Lácteos', imageUrl: '/products/leche.png', netContent: 1, unit: 'lt',
    regularPrice: 1450, promoPrice: 1190, legend: 'unit', stock: 600,
  },
  {
    id: 'p-yerba', name: 'Yerba mate', brand: 'Playadito', variety: 'Suave', packaging: 'paquete',
    category: 'Almacén', imageUrl: '/products/yerba.png', netContent: 1, unit: 'kg',
    regularPrice: 4890, promoPrice: 3990, legend: 'unit', stock: 180,
  },
  {
    id: 'p-arroz', name: 'Arroz', brand: 'Gallo', variety: 'Largo fino', packaging: 'paquete',
    category: 'Almacén', imageUrl: '/products/arroz.png', netContent: 1, unit: 'kg',
    regularPrice: 1890, promoPrice: 1490, legend: 'unit', stock: 320,
  },
  {
    id: 'p-fideos', name: 'Fideos', brand: 'Lucchetti', variety: 'Spaghetti', packaging: 'paquete',
    category: 'Almacén', imageUrl: '/products/fideos.png', netContent: 500, unit: 'gr',
    regularPrice: 1190, promoPrice: 849, legend: 'takeThree', stock: 410,
  },
  {
    id: 'p-cafe', name: 'Café molido', brand: 'La Virginia', variety: 'Torrado', packaging: 'paquete',
    category: 'Desayuno', imageUrl: '/products/cafe.png', netContent: 500, unit: 'gr',
    regularPrice: 8990, promoPrice: 7190, legend: 'unit', stock: 95,
  },
  {
    id: 'p-gaseosa', name: 'Gaseosa', brand: 'Mercado Central', variety: 'Cola', packaging: 'botella',
    category: 'Bebidas', imageUrl: '/products/gaseosa.png', netContent: 2.25, unit: 'lt',
    regularPrice: 3590, promoPrice: 2790, legend: 'takeTwo', stock: 520,
  },
  {
    id: 'p-queso', name: 'Queso', brand: 'La Paulina', variety: 'Cremoso', packaging: null,
    category: 'Fiambrería', imageUrl: '/products/queso.png', netContent: 1, unit: 'kg',
    regularPrice: 11990, promoPrice: 9490, legend: 'unit', stock: 60,
  },
  {
    id: 'p-detergente', name: 'Detergente', brand: 'Magistral', variety: 'Limón', packaging: 'botella',
    category: 'Limpieza', imageUrl: '/products/detergente.png', netContent: 750, unit: 'ml',
    regularPrice: 2190, promoPrice: 1690, legend: 'unit', stock: 210,
  },
  {
    id: 'p-galletitas', name: 'Galletitas dulces', brand: 'Mercado Central', variety: 'Vainilla', packaging: 'paquete',
    category: 'Desayuno', imageUrl: '/products/galletitas.png', netContent: 300, unit: 'gr',
    regularPrice: 1590, promoPrice: 1190, legend: 'takeTwo', stock: 380,
  },
  {
    id: 'p-tomate', name: 'Tomate', brand: 'Arcor', variety: 'Triturado', packaging: 'caja',
    category: 'Almacén', imageUrl: '/products/tomate.png', netContent: 520, unit: 'gr',
    regularPrice: 990, promoPrice: 749, legend: 'unit', stock: 450,
  },
  {
    id: 'p-manzanas', name: 'Manzana', brand: '', variety: 'Roja', packaging: null,
    category: 'Verdulería', imageUrl: '/products/manzanas.png', netContent: 1, unit: 'kg',
    regularPrice: 2490, promoPrice: 1890, legend: 'unit', stock: 140,
  },
]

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
    legend: product.legend,
    stock: product.stock,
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
    promoPrice: 0,
    regularPrice: 0,
    legend: 'unit',
    stock: 0,
    netContent: 1,
    unit: 'kg',
  }
}

export function getModuleContent(module: FlyerModule) {
  const product = PRODUCTS.find((item) => item.id === module.productId)
  return {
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

function seed(id: string, productId: string, pageId: string, col: number, row: number, size: ModuleSize): FlyerModule {
  return { ...moduleFromProduct(byId(productId), { pageId, col, row, size }), id }
}

export const INITIAL_DOCUMENT: FlyerDocument = {
  name: 'Ofertas de la semana · Diciembre',
  storeName: 'Mercado Central',
  validity: 'Válido del 10 al 16 de diciembre',
  theme: 'clasico',
  pageStyle: 'basic',
  textFormat: { uppercase: false, separator: 'comma' },
  pages: [{ id: 'page-1' }, { id: 'page-2' }],
  modules: [
    seed('m-1', 'p-aceite', 'page-1', 0, 0, '2x1'),
    seed('m-2', 'p-leche', 'page-1', 2, 0, '1x1'),
    seed('m-3', 'p-yerba', 'page-1', 0, 1, '1x2'),
    seed('m-4', 'p-arroz', 'page-1', 1, 1, '1x1'),
    seed('m-5', 'p-fideos', 'page-1', 2, 1, '1x1'),
    seed('m-6', 'p-cafe', 'page-1', 1, 2, '2x1'),
    seed('m-7', 'p-gaseosa', 'page-1', 0, 3, '1x1'),
    seed('m-8', 'p-queso', 'page-1', 1, 3, '2x1'),
    seed('m-9', 'p-detergente', 'page-2', 0, 0, '1x1'),
    seed('m-10', 'p-galletitas', 'page-2', 1, 0, '2x1'),
    seed('m-11', 'p-manzanas', 'page-2', 0, 1, '1x2'),
  ],
}
