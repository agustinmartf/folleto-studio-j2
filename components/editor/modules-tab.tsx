'use client'

import { Plus } from 'lucide-react'
import { SIZE_DIMENSIONS, SIZE_LABELS } from '@/lib/flyer/grid'
import { useEditor } from '@/lib/flyer/store'
import type { ModuleSize } from '@/lib/flyer/types'

const TEMPLATES: { size: ModuleSize; hint: string }[] = [
  { size: '1x1', hint: '1 columna × 1 fila. Ideal para productos de góndola.' },
  { size: '2x1', hint: '2 columnas × 1 fila. Para combos o destacados.' },
  { size: '1x2', hint: '1 columna × 2 filas. Para la oferta estrella.' },
]

export function SizeDiagram({ size, className }: { size: ModuleSize; className?: string }) {
  const { w, h } = SIZE_DIMENSIONS[size]
  return (
    <div aria-hidden="true" className={`grid grid-cols-2 grid-rows-2 gap-0.5 ${className ?? ''}`}>
      <span className="rounded-[2px] bg-primary" style={{ gridColumn: `1 / span ${w}`, gridRow: `1 / span ${h}` }} />
    </div>
  )
}

export function ModulesTab() {
  const { addTemplate, setDrag } = useEditor()

  return (
    <div className="flex flex-col gap-3 p-panel">
      <p className="text-xs text-muted-foreground">
        La grilla tiene 3 columnas × 4 filas. Arrastrá un módulo vacío al lienzo y luego soltá un producto encima.
      </p>
      <ul className="flex flex-col gap-2">
        {TEMPLATES.map(({ size, hint }) => (
          <li key={size}>
            <button
              type="button"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'copy'
                event.dataTransfer.setData('text/plain', size)
                setDrag({ kind: 'template', size })
              }}
              onDragEnd={() => setDrag(null)}
              onClick={() => addTemplate(size)}
              className="group flex w-full cursor-grab items-center gap-3 rounded-lg border bg-card p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring outline-none active:cursor-grabbing"
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted">
                <SizeDiagram size={size} className="size-8 [&>span]:bg-primary/80" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm font-medium">{`${SIZE_LABELS[size]} · ${size.replace('x', '×')}`}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">{hint}</span>
              </div>
              <Plus className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
