'use client'

import { Copy, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { GRID_COLS, GRID_ROWS, SIZE_DIMENSIONS } from '@/lib/flyer/grid'
import { useEditor } from '@/lib/flyer/store'

export function PagesTab() {
  const { doc, activePageId, setActivePageId, addPage, duplicatePage, deletePage } = useEditor()

  const goToPage = (pageId: string) => {
    setActivePageId(pageId)
    document.getElementById(`flyer-${pageId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="flex flex-col gap-3 p-panel">
      <ul className="flex flex-col gap-2">
        {doc.pages.map((page, index) => {
          const modules = doc.modules.filter((m) => m.pageId === page.id)
          const active = page.id === activePageId
          return (
            <li key={page.id}>
              <div
                className={cn(
                  'group flex items-start gap-3 rounded-lg border bg-card p-2 transition-colors',
                  active ? 'border-primary bg-accent/50' : 'hover:bg-muted',
                )}
              >
                <button
                  type="button"
                  onClick={() => goToPage(page.id)}
                  aria-current={active ? 'page' : undefined}
                  className="flex flex-1 items-start gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div
                    aria-hidden="true"
                    className="grid w-16 shrink-0 gap-0.5 rounded-sm border bg-card p-1"
                    style={{
                      aspectRatio: '210 / 297',
                      gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
                      gridTemplateRows: `0.6fr repeat(${GRID_ROWS}, 1fr)`,
                    }}
                  >
                    <span className="col-span-3 rounded-[1px] bg-primary/70" />
                    {modules.map((m) => {
                      const { w, h } = SIZE_DIMENSIONS[m.size]
                      return (
                        <span
                          key={m.id}
                          className="rounded-[1px] bg-muted-foreground/30"
                          style={{ gridColumn: `${m.col + 1} / span ${w}`, gridRow: `${m.row + 2} / span ${h}` }}
                        />
                      )
                    })}
                  </div>
                  <div className="flex flex-col gap-0.5 pt-1">
                    <span className="text-sm font-medium">{`Página ${index + 1}`}</span>
                    <span className="text-xs text-muted-foreground">{`${modules.length} módulos`}</span>
                  </div>
                </button>
                <div className="flex flex-col gap-1 opacity-60 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                  <Button variant="ghost" size="icon-xs" onClick={() => duplicatePage(page.id)} aria-label={`Duplicar página ${index + 1}`}>
                    <Copy />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => deletePage(page.id)}
                    disabled={doc.pages.length <= 1}
                    aria-label={`Eliminar página ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <Button variant="outline" onClick={addPage}>
        <Plus data-icon="inline-start" />
        Agregar página
      </Button>
    </div>
  )
}
