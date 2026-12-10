import type { FlyerDocument, FlyerModule, ModuleSize, Product } from './types'

export const PRODUCTS: Product[] = [
  { id: 'p-aceite', name: 'Aceite de girasol', description: 'Botella 1,5 L', category: 'Almacén', image: '/products/aceite.png', regularPrice: 3299, promoPrice: 2599, legend: 'llevando 2, c/u', stock: 240, netContent: 1.5, unit: 'lt' },
  { id: 'p-leche', name: 'Leche entera', description: 'Sachet larga vida 1 L', category: 'Lácteos', image: '/products/leche.png', regularPrice: 1450, promoPrice: 1190, legend: '', stock: 600, netContent: 1, unit: 'lt' },
  { id: 'p-yerba', name: 'Yerba mate suave', description: 'Paquete 1 kg', category: 'Almacén', image: '/products/yerba.png', regularPrice: 4890, promoPrice: 3990, legend: 'precio exclusivo socios', stock: 180, netContent: 1, unit: 'kg' },
  { id: 'p-arroz', name: 'Arroz largo fino', description: 'Paquete 1 kg', category: 'Almacén', image: '/products/arroz.png', regularPrice: 1890, promoPrice: 1490, legend: '', stock: 320, netContent: 1, unit: 'kg' },
  { id: 'p-fideos', name: 'Fideos spaghetti', description: 'Paquete 500 g', category: 'Almacén', image: '/products/fideos.png', regularPrice: 1190, promoPrice: 849, legend: 'llevando 3, c/u', stock: 410, netContent: 0.5, unit: 'kg' },
  { id: 'p-cafe', name: 'Café molido torrado', description: 'Paquete 500 g', category: 'Desayuno', image: '/products/cafe.png', regularPrice: 8990, promoPrice: 7190, legend: '', stock: 95, netContent: 0.5, unit: 'kg' },
  { id: 'p-gaseosa', name: 'Gaseosa cola', description: 'Botella 2,25 L', category: 'Bebidas', image: '/products/gaseosa.png', regularPrice: 3590, promoPrice: 2790, legend: 'llevando 2, c/u', stock: 520, netContent: 2.25, unit: 'lt' },
  { id: 'p-queso', name: 'Queso cremoso', description: 'Por kg, en fiambrería', category: 'Fiambrería', image: '/products/queso.png', regularPrice: 11990, promoPrice: 9490, legend: 'precio por kg', stock: 60, netContent: 1, unit: 'kg' },
  { id: 'p-detergente', name: 'Detergente limón', description: 'Botella 750 ml', category: 'Limpieza', image: '/products/detergente.png', regularPrice: 2190, promoPrice: 1690, legend: '', stock: 210, netContent: 0.75, unit: 'lt' },
  { id: 'p-galletitas', name: 'Galletitas dulces vainilla', description: 'Paquete 300 g', category: 'Desayuno', image: '/products/galletitas.png', regularPrice: 1590, promoPrice: 1190, legend: 'llevando 2, c/u', stock: 380, netContent: 0.3, unit: 'kg' },
  { id: 'p-tomate', name: 'Tomate triturado', description: 'Caja 520 g', category: 'Almacén', image: '/products/tomate.png', regularPrice: 990, promoPrice: 749, legend: '', stock: 450, netContent: 0.52, unit: 'kg' },
  { id: 'p-manzanas', name: 'Manzana roja', description: 'Por kg, selección', category: 'Verdulería', image: '/products/manzanas.png', regularPrice: 2490, promoPrice: 1890, legend: 'precio por kg', stock: 140, netContent: 1, unit: 'kg' },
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
    title: product.name,
    description: product.description,
    image: product.image,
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
    title: 'Nuevo módulo',
    description: 'Arrastrá un producto aquí',
    image: null,
    promoPrice: 0,
    regularPrice: 0,
    legend: '',
    stock: 0,
    netContent: 1,
    unit: 'kg',
  }
}

const byId = (id: string) => PRODUCTS.find((p) => p.id === id)!

function seed(id: string, productId: string, pageId: string, col: number, row: number, size: ModuleSize): FlyerModule {
  return { ...moduleFromProduct(byId(productId), { pageId, col, row, size }), id }
}

export const INITIAL_DOCUMENT: FlyerDocument = {
  name: 'Ofertas de la semana · Diciembre',
  storeName: 'Mercado Central',
  validFrom: '2026-12-10',
  validTo: '2026-12-16',
  theme: 'clasico',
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
