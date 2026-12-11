export const PRICE_LEGENDS = {
  unit: { label: 'Unidad', prefix: '', suffix: '' },
  takeTwo: { label: 'Llevando 2, c/u', prefix: 'LLEVANDO 2', suffix: 'C/U' },
  takeThree: { label: 'Llevando 3, c/u', prefix: 'LLEVANDO 3', suffix: 'C/U' },
} as const

export type PriceLegend = keyof typeof PRICE_LEGENDS
