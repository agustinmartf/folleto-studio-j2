import Image from 'next/image'
import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatARS, priceWithoutTaxes, regularPricePerUnit } from '@/lib/flyer/pricing'
import type { FlyerModule } from '@/lib/flyer/types'
import { FlyerPrice } from './flyer-price'

export function FlyerModuleCard({ module, title, description, eagerImage = false }: { module: FlyerModule; title: string; description: string; eagerImage?: boolean }) {
  const perUnit = regularPricePerUnit(module.regularPrice, module.netContent, module.unit)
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
              'line-clamp-2 font-display font-bold leading-none text-balance',
              isWide || isTall ? 'text-2xl' : 'text-lg',
            )}
          >
            {title}
          </h3>
          <p className="line-clamp-2 text-[10px] leading-snug text-flyer-muted">{description}</p>
        </div>

        <FlyerPrice
          promoPrice={module.promoPrice}
          legend={module.legend}
          size={isWide || isTall ? 'lg' : 'md'}
        />

        <p className="text-[8px] leading-tight text-flyer-muted">
          <span className="inline-block">{`PRECIO REG. ${formatARS(module.regularPrice)}`}</span>
          {' / '}
          <span className="inline-block">{`SIN IMPUESTOS ${formatARS(priceWithoutTaxes(module.regularPrice, module.vatPct))}`}</span>
          {Number.isFinite(perUnit.value) && (
            <>
              {' / '}
              <span className="inline-block">{`POR ${perUnit.unit.toUpperCase()}. ${formatARS(perUnit.value)}`}</span>
            </>
          )}
          {' / '}
          <span className="inline-block">{`STOCK ${module.stock} UN.`}</span>
        </p>
      </div>
    </div>
  )
}
