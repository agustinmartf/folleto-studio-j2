import { cn } from '@/lib/utils'
import { splitPrice } from '@/lib/flyer/pricing'
import { PRICE_LEGENDS, type PriceLegend } from '@/lib/flyer/price-legends'

export function FlyerPrice({
  promoPrice,
  legend,
  size,
}: {
  promoPrice: number
  legend: PriceLegend
  size: 'md' | 'lg'
}) {
  const { integer, cents } = splitPrice(promoPrice)
  const { prefix, suffix } = PRICE_LEGENDS[legend] ?? PRICE_LEGENDS.unit

  return (
    <div className="flex flex-col items-start">
      {prefix && (
        <span className="font-display text-xs font-bold italic leading-none">
          {prefix}
        </span>
      )}
      <div className="flex items-start rounded-flyer bg-flyer-accent px-2 py-0.5 font-display font-extrabold leading-none text-flyer-accent-foreground">
        <span className={cn('mt-1', size === 'lg' ? 'text-xl' : 'text-base')}>$</span>
        <span className={size === 'lg' ? 'text-6xl' : 'text-4xl'}>{integer}</span>
        <span className={cn('mt-1', size === 'lg' ? 'text-xl' : 'text-base')}>{cents}</span>
        {suffix && <span className="self-center pl-1 text-xs">{suffix}</span>}
      </div>
    </div>
  )
}
