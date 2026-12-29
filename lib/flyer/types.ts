import type { PriceLegend } from './price-legends'

export type ModuleSize = '1x1' | '1x2' | '2x1'
export type MeasureUnit = 'gr' | 'kg' | 'ml' | 'lt' | 'un'
export type Packaging = 'botella' | 'barra' | 'bolsa' | 'doypack' | 'paquete' | 'brik' | 'pote' | 'lata' | 'caja' | 'pouch' | 'sachet'
export type FlyerTheme = 'clasico' | 'fresco' | 'noche'

export type FlyerPageStyle = 'basic' | 'imprecionante'
export type FlyerPriceFormat = 'standard' | 'compact'

export interface FlyerTextFormat {
  uppercase?: boolean
  abbreviate?: boolean
  separator: 'comma' | 'dash'
  titleTemplate?: string
  descriptionTemplate?: string
}

export interface Product {
  id: string
  ean13?: string
  brand: string
  name: string
  variety: string
  packaging: Packaging | null
  category: string
  imageUrl: string
  familyId?: string
  vatPct?: number
  regularPrice?: number
  promoPrice?: number
  legend?: PriceLegend
  stock?: number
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
  featured?: boolean
  brand?: string
  name?: string
  variety?: string
  packaging?: Packaging | null
  title?: string
  description?: string
  image: string | null
  promoPrice?: number
  regularPrice?: number
  legend: PriceLegend
  stock?: number
  netContent: number
  unit: MeasureUnit
  vatPct?: number
}

export interface FlyerPage {
  id: string
}

export interface FlyerValidityRange {
  start: string
  end: string
}

export interface FlyerDocument {
  name: string
  storeName: string
  validity?: string
  validityRange?: FlyerValidityRange
  theme: FlyerTheme
  pageStyle?: FlyerPageStyle
  priceFormat?: FlyerPriceFormat
  legalText?: string
  legalTemplate?: string
  textFormat: FlyerTextFormat
  pages: FlyerPage[]
  modules: FlyerModule[]
}

export type DragPayload =
  | { kind: 'product'; productId: string }
  | { kind: 'module'; moduleId: string }
  | { kind: 'template'; size: ModuleSize }
