import type { FlyerDocument } from './types'

export const VALIDITY_TOKEN = '@Vigencia'

const DEFAULT_LEGAL_TEXT =
  'o hasta agotar stock. Las cantidades mínimas por sucursal se informan en cada producto. Imágenes ilustrativas. Precios sin impuestos nacionales según Ley 27.743 (Régimen de Transparencia Fiscal al Consumidor).'

export function getLegalTemplate(doc: FlyerDocument) {
  if (doc.legalTemplate !== undefined) return doc.legalTemplate
  const text = doc.legalText ?? DEFAULT_LEGAL_TEXT
  return text.trim() ? `${VALIDITY_TOKEN} ${text}` : ''
}

export function renderLegalText(template: string, validity: string) {
  return template.replace(/@Vigencia(?![\p{L}\p{N}_])/gu, () => validity).trim()
}
