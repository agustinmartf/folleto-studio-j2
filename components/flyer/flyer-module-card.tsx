import Image from 'next/image'
import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { discountPercent, formatARS, formatContent, pricePerUnit, priceWithoutTaxes } from '@/lib/flyer/pricing'
import type { FlyerModule } from '@/lib/flyer/types'
import { FlyerPrice } from './flyer-price'

export function FlyerModuleCard({ module }: { module: FlyerModule }) {
  const discount = discountPercent(module.promoPrice, module.regularPrice)
  const perUnit = pricePerUnit(module.promoPrice, module.netContent)
  const isWide = module.size === '2x1'
  const isTall = module.size === '1x2'

  return (
    <div
      className={cn(
        'flex size-full overflow-hidden rounded-flyer border border-flyer-ink/10 bg-flyer-paper text-flyer-ink',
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
            alt={module.title}
            fill
            draggable={false}
            sizes={isWide ? '260px' : '240px'}
            className="object-contain p-2"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1 text-flyer-muted">
            <ImageIcon className="size-6" aria-hidden="true" />
            <span className="text-[10px]">Sin imagen</span>
          </div>
        )}
        {discount > 0 && (
          <span
            className={cn(
              'absolute top-2 left-2 rounded-flyer bg-flyer-primary px-1.5 py-0.5 font-display font-bold leading-none text-flyer-primary-foreground',
              isTall ? 'text-xl' : 'text-base',
            )}
          >
            {`-${discount}%`}
          </span>
        )}
      </div>

      <div className={cn('flex flex-col gap-1.5 p-2.5', isWide && 'flex-1 justify-center')}>
        <div className="flex flex-col">
          <h3
            className={cn(
              'line-clamp-2 font-display font-bold uppercase leading-none text-balance',
              isWide || isTall ? 'text-2xl' : 'text-lg',
            )}
          >
            {module.title}
          </h3>
          <p className="truncate text-[10px] leading-snug text-flyer-muted">{module.description}</p>
        </div>

        <FlyerPrice
          promoPrice={module.promoPrice}
          legend={module.legend}
          size={isWide || isTall ? 'lg' : 'md'}
        />

        <div className="flex flex-col text-[8px] leading-tight text-flyer-muted">
          {module.regularPrice > module.promoPrice && (
            <span>
              {'Precio regular '}
              <span className="line-through">{formatARS(module.regularPrice)}</span>
            </span>
          )}
          <span>
            {`Precio s/imp. nac. ${formatARS(priceWithoutTaxes(module.regularPrice))}`}
            {Number.isFinite(perUnit) && ` · ${formatARS(perUnit)} x ${module.unit === 'kg' ? 'kg' : 'lt'}`}
          </span>
          <span>{`${formatContent(module.netContent, module.unit)} · Stock mín. ${module.stock} u.`}</span>
        </div>
      </div>
    </div>
  )
}
