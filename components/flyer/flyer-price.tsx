import { cn } from '@/lib/utils'
import { splitPrice } from '@/lib/flyer/pricing'

export function FlyerPrice({
  promoPrice,
  legend,
  size,
}: {
  promoPrice: number
  legend: string
  size: 'md' | 'lg'
}) {
  const { integer, cents } = splitPrice(promoPrice)

  return (
    <div className="flex flex-col items-start">
      {legend && (
        <span className="rounded-t-flyer bg-flyer-primary px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-flyer-primary-foreground">
          {legend}
        </span>
      )}
      <div
        className={cn(
          'flex items-start rounded-flyer bg-flyer-accent px-2 py-0.5 font-display font-extrabold leading-none text-flyer-accent-foreground',
          legend && 'rounded-tl-none',
        )}
      >
        <span className={cn('mt-1', size === 'lg' ? 'text-xl' : 'text-base')}>$</span>
        <span className={size === 'lg' ? 'text-6xl' : 'text-4xl'}>{integer}</span>
        <span className={cn('mt-1', size === 'lg' ? 'text-xl' : 'text-base')}>{cents}</span>
      </div>
    </div>
  )
}
