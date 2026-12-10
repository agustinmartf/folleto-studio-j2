export type ModuleSize = '1x1' | '1x2' | '2x1'
export type MeasureUnit = 'kg' | 'lt'
export type FlyerTheme = 'clasico' | 'fresco' | 'noche'

export interface Product {
  id: string
  name: string
  description: string
  category: string
  image: string
  regularPrice: number
  promoPrice: number
  legend: string
  stock: number
  netContent: number
  unit: MeasureUnit
}

export interface FlyerModule {
  id: string
  pageId: string
  productId: string | null
  col: number
  row: number
  size: ModuleSize
  title: string
  description: string
  image: string | null
  promoPrice: number
  regularPrice: number
  legend: string
  stock: number
  netContent: number
  unit: MeasureUnit
}

export interface FlyerPage {
  id: string
}

export interface FlyerDocument {
  name: string
  storeName: string
  /** ISO date (YYYY-MM-DD) */
  validFrom: string
  /** ISO date (YYYY-MM-DD) */
  validTo: string
  theme: FlyerTheme
  pages: FlyerPage[]
  modules: FlyerModule[]
}

export type DragPayload =
  | { kind: 'product'; productId: string }
  | { kind: 'module'; moduleId: string }
  | { kind: 'template'; size: ModuleSize }
