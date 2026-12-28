import { getLegalTemplate, renderLegalText } from '@/lib/flyer/page-styles'
import { getValidityLabel } from '@/lib/flyer/validity'
import type { FlyerDocument, FlyerPageStyle } from '@/lib/flyer/types'
import { FlyerModuleCard } from './flyer-module-card'

function BasicHeader({ doc, pageNumber, totalPages }: {
  doc: FlyerDocument
  pageNumber: number
  totalPages: number
}) {
  return (
    <header className="flex items-end justify-between bg-flyer-primary px-flyer-pad pt-5 pb-4 text-flyer-primary-foreground">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-widest opacity-80">Ofertas de la semana</span>
        <span className="font-flyer-display text-5xl font-extrabold uppercase leading-none">{doc.storeName}</span>
      </div>
      <div className="flex flex-col items-end gap-1 text-right">
        <span className="rounded-flyer bg-flyer-accent px-2 py-1 font-flyer-display text-lg font-bold uppercase leading-none text-flyer-accent-foreground">
          {getValidityLabel(doc)}
        </span>
        <span className="text-[10px] opacity-80">{`Página ${pageNumber} de ${totalPages}`}</span>
      </div>
    </header>
  )
}

function BasicFooter({ doc }: { doc: FlyerDocument }) {
  const legalText = renderLegalText(getLegalTemplate(doc), getValidityLabel(doc))
  if (!legalText.trim()) return null

  return (
    <footer className="whitespace-pre-line px-flyer-pad pb-4 text-[8px] leading-snug text-flyer-muted">
      {legalText}
    </footer>
  )
}

export const PAGE_STYLES = {
  basic: {
    label: 'Básico',
    usesPalette: true,
    Header: BasicHeader,
    Footer: BasicFooter,
    ModuleCard: FlyerModuleCard,
  },
}

export function resolvePageStyle(style: FlyerPageStyle | undefined): FlyerPageStyle {
  return style && Object.hasOwn(PAGE_STYLES, style) ? style : 'basic'
}
