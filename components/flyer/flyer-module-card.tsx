import { Fragment } from 'react'
import Image from 'next/image'
import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatARS, priceWithoutTaxes, regularPricePerUnit } from '@/lib/flyer/pricing'
import type { FlyerModule, FlyerPriceFormat } from '@/lib/flyer/types'
import { FlyerPrice } from './flyer-price'

export interface ModuleCardProps {
  module: FlyerModule
  title: string
  description: string
  priceFormat?: FlyerPriceFormat
  eagerImage?: boolean
}

export function FlyerModuleCard({ module, title, description, priceFormat, eagerImage = false }: ModuleCardProps) {
  const { promoPrice } = module
  const isWide = module.size === '2x1'
  const isTall = module.size === '1x2'

  return (
    <div
      data-featured={module.featured || undefined}
      className={cn(
        'flex size-full overflow-hidden rounded-flyer border border-flyer-ink/10 bg-flyer-paper data-[featured=true]:border-flyer-primary text-flyer-ink',
        isWide ? 'flex-row' : 'flex-col',
      )}
    >
      <div
        className={cn(
          'relative bg-flyer-surface',
          isWide ? 'w-1/2 shrink-0' : 'min-h-0 flex-1',
        )}
      >
        {module.image ? (
          <Image
            src={module.image}
            alt={title}
            fill
            draggable={false}
            loading={eagerImage ? 'eager' : undefined}
            sizes={isWide ? '260px' : '240px'}
            className="object-contain p-2"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1 text-flyer-muted">
            <ImageIcon className="size-6" aria-hidden="true" />
            <span className="text-[10px]">Sin imagen</span>
          </div>
        )}
      </div>

      <div className={cn('flex flex-col gap-1.5 p-2.5', isWide && 'flex-1 justify-center')}>
        <div className="flex flex-col">
          <h3
            className={cn(
              'line-clamp-2 font-flyer-display font-bold leading-none text-balance',
              isWide || isTall ? 'text-2xl' : 'text-lg',
            )}
          >
            {title}
          </h3>
          <p className="line-clamp-2 text-[10px] leading-snug text-flyer-muted">{description}</p>
        </div>

        {promoPrice !== undefined && (
          <FlyerPrice
            promoPrice={promoPrice}
            legend={module.legend}
            priceFormat={priceFormat}
            size={isWide || isTall ? 'lg' : 'md'}
          />
        )}

        <ModuleLegal module={module} priceFormat={priceFormat} className="text-[8px] leading-tight text-flyer-muted" />
      </div>
    </div>
  )
}

export function ModuleLegal({ module, priceFormat, className }: Pick<ModuleCardProps, 'module' | 'priceFormat'> & { className: string }) {
  const { regularPrice, stock } = module
  const perUnit = regularPricePerUnit(regularPrice, module.netContent, module.unit)
  const legal = [
    regularPrice !== undefined && `PRECIO REG. ${formatARS(regularPrice, priceFormat)}`,
    regularPrice !== undefined && `SIN IMPUESTOS ${formatARS(priceWithoutTaxes(regularPrice, module.vatPct), priceFormat)}`,
    Number.isFinite(perUnit.value) && `POR ${perUnit.unit.toUpperCase()}. ${formatARS(perUnit.value, priceFormat)}`,
    stock !== undefined && `STOCK ${stock} UN.`,
  ].filter((line) => line !== false)

  if (legal.length === 0) return null

  return (
    <p className={className}>
      {legal.map((line, index) => (
        <Fragment key={line}>
          {index > 0 && ' / '}
          <span className="inline-block">{line}</span>
        </Fragment>
      ))}
    </p>
  )
}
