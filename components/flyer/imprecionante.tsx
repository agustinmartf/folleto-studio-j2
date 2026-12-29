import Image from 'next/image'
import { ImageIcon } from 'lucide-react'
import { getLegalTemplate, renderLegalText } from '@/lib/flyer/page-styles'
import { PRICE_LEGENDS } from '@/lib/flyer/price-legends'
import { splitPrice } from '@/lib/flyer/pricing'
import type { FlyerDocument } from '@/lib/flyer/types'
import { getValidityLabel } from '@/lib/flyer/validity'
import { ModuleLegal, type ModuleCardProps } from './flyer-module-card'

export function ImprecionanteHeader({ doc }: { doc: FlyerDocument }) {
  const period = getValidityLabel(doc).replace(/^Válido /i, '')
  return (
    <header className="imp-header">
      <Image src="/imprecionante/imprecionante.svg" alt="Imprecionante" width={253} height={131} loading="eager" />
      {period && <div className="imp-period">{period}</div>}
      <Image src="/imprecionante/vea.svg" alt="Vea" width={121} height={121} loading="eager" />
    </header>
  )
}

export function ImprecionanteFooter({ doc }: { doc: FlyerDocument }) {
  const text = renderLegalText(getLegalTemplate(doc), getValidityLabel(doc))
  return <footer className="imp-footer">{text}</footer>
}

export function ImprecionanteModule({ module, title, description, priceFormat, eagerImage }: ModuleCardProps) {
  const { prefix, suffix } = PRICE_LEGENDS[module.legend] ?? PRICE_LEGENDS.unit
  const { promoPrice } = module
  const price = promoPrice === undefined ? null : splitPrice(promoPrice, priceFormat)
  const amount = price && (price.cents ? `${price.integer},${price.cents.replace(/^,/, '')}` : price.integer)
  const legal = <ModuleLegal module={module} priceFormat={priceFormat} className="imp-legal" />

  return (
    <div className="imp-module" data-size={module.size} data-featured={module.featured || undefined}>
      <div className="imp-image">
        {module.image ? (
          <Image
            src={module.image}
            alt={title}
            fill
            sizes="240px"
            draggable={false}
            loading={eagerImage ? 'eager' : undefined}
            className="object-contain"
          />
        ) : (
          <><ImageIcon aria-hidden="true" />Sin imagen</>
        )}
      </div>
      <div className="imp-info">
        <h3>{title}</h3>
        <p>{description}</p>
        {amount !== null && (
          <div className="imp-price">
            {prefix && <div className="imp-legend">{prefix}</div>}
            <div className="imp-amount" style={{ '--characters': amount.length } as React.CSSProperties}>
              <span>$</span>{amount}{suffix && <small>{suffix}</small>}
            </div>
          </div>
        )}
        {module.size !== '1x1' && legal}
      </div>
      {module.size === '1x1' && legal}
    </div>
  )
}
