'use client'

import { useState, type DragEvent } from 'react'
import { cn } from '@/lib/utils'
import { getModuleText } from '@/lib/flyer/data'
import { canPlace, occupiedCells, GRID_COLS, GRID_ROWS, SIZE_DIMENSIONS } from '@/lib/flyer/grid'
import { useEditor } from '@/lib/flyer/store'
import type { FlyerDocument, FlyerModule, ModuleSize } from '@/lib/flyer/types'
import { PAGE_STYLES, resolvePageStyle, resolveTextFormat } from './page-styles'

export const A4_WIDTH = 794
export const A4_HEIGHT = 1123

const CELLS = Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => ({
  col: i % GRID_COLS,
  row: Math.floor(i / GRID_COLS),
}))

function gridArea(col: number, row: number, size: ModuleSize) {
  const { w, h } = SIZE_DIMENSIONS[size]
  return { gridColumn: `${col + 1} / span ${w}`, gridRow: `${row + 1} / span ${h}` }
}

export function FlyerPage({
  pageId,
  pageNumber,
  totalPages,
  exportDocument,
}: {
  pageId: string
  pageNumber: number
  totalPages: number
  exportDocument?: FlyerDocument
}) {
  const editor = useEditor()
  const { drag, zoom, selectedModuleId, activePageId } = editor
  const exportMode = exportDocument !== undefined
  const doc = exportDocument ?? editor.doc
  const pageStyle = resolvePageStyle(doc.pageStyle)
  const { Header, Footer, ModuleCard, usesPalette } = PAGE_STYLES[pageStyle]
  const textFormat = resolveTextFormat(doc.textFormat, pageStyle)
  const priceFormat = doc.priceFormat ?? PAGE_STYLES[pageStyle].priceFormat
  const [hover, setHover] = useState<{ col: number; row: number } | null>(null)
  const modules = doc.modules.filter((m) => m.pageId === pageId)

  const occupied = pageStyle === 'imprecionante' && !drag && !exportMode ? occupiedCells(modules, pageId) : null
  const draggedModule = drag?.kind === 'module' ? doc.modules.find((m) => m.id === drag.moduleId) : undefined
  const dragSize: ModuleSize | null =
    drag?.kind === 'template' ? drag.size : drag?.kind === 'product' ? '1x1' : (draggedModule?.size ?? null)
  const hoverValid =
    hover && dragSize ? canPlace(doc.modules, pageId, hover.col, hover.row, dragSize, draggedModule?.id) : false
  const modulesPassThrough = drag?.kind === 'module' || drag?.kind === 'template'

  const handleCellDragOver = (event: DragEvent, col: number, row: number) => {
    if (!dragSize) return
    event.preventDefault()
    event.dataTransfer.dropEffect = drag?.kind === 'module' ? 'move' : 'copy'
    if (hover?.col !== col || hover?.row !== row) setHover({ col, row })
  }

  const handleCellDrop = (event: DragEvent, col: number, row: number) => {
    event.preventDefault()
    setHover(null)
    const target = { pageId, col, row }
    if (drag?.kind === 'product') editor.addProduct(drag.productId, target)
    if (drag?.kind === 'template') editor.addTemplate(drag.size, target)
    if (drag?.kind === 'module') editor.moveModule(drag.moduleId, target)
    editor.setDrag(null)
  }

  const handleModuleDrop = (event: DragEvent, module: FlyerModule) => {
    if (drag?.kind !== 'product') return
    event.preventDefault()
    event.stopPropagation()
    editor.assignProduct(module.id, drag.productId)
    editor.setDrag(null)
  }

  return (
    <article
      data-flyer-style={pageStyle}
      data-flyer-theme={usesPalette ? doc.theme : undefined}
      aria-label={`Página ${pageNumber}`}
      onClick={exportMode ? undefined : () => editor.setActivePageId(pageId)}
      onDragLeave={
        exportMode
          ? undefined
          : (event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHover(null)
            }
      }
      className={cn(
        'flyer-page flex shrink-0 flex-col bg-flyer-paper',
        !exportMode && 'shadow-sm ring-1 ring-foreground/5 transition-shadow',
        !exportMode && activePageId === pageId && 'shadow-lg ring-2 ring-primary/40 print:ring-0',
      )}
      style={{ width: A4_WIDTH, height: A4_HEIGHT, zoom: exportMode ? 1 : zoom }}
    >
      <Header doc={doc} pageNumber={pageNumber} totalPages={totalPages} />

      <div
        className="flyer-grid grid min-h-0 flex-1 gap-flyer-gap p-flyer-pad"
        style={{
          gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
        }}
      >
        {!exportMode &&
          CELLS.map(({ col, row }) => (
            <div
              key={`${col}-${row}`}
              style={gridArea(col, row, '1x1')}
              onDragOver={(e) => handleCellDragOver(e, col, row)}
              onDrop={(e) => handleCellDrop(e, col, row)}
              onClick={() => editor.selectModule(null)}
              className={cn(
                'rounded-flyer border border-dashed border-foreground/10 print:border-transparent',
                occupied?.has(`${col}:${row}`) && 'border-transparent',
              dragSize && 'border-primary/30 bg-primary/5',
              )}
            />
          ))}

        {!exportMode && hover && dragSize && (
          <div
            aria-hidden="true"
            style={gridArea(hover.col, hover.row, dragSize)}
            className={cn(
              'pointer-events-none z-20 rounded-flyer border-2',
              hoverValid ? 'border-primary bg-primary/15' : 'border-destructive bg-destructive/10',
            )}
          />
        )}

        {modules.map((module) => {
          const selected = module.id === selectedModuleId
          const { title, description } = getModuleText(module, textFormat)
          if (exportMode) {
            return (
              <div key={module.id} style={gridArea(module.col, module.row, module.size)} className="relative z-10 rounded-flyer">
                <ModuleCard module={module} title={title} description={description} priceFormat={priceFormat} eagerImage />
              </div>
            )
          }
          return (
            <div
              key={module.id}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              aria-label={`Módulo ${title}`}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', module.id)
                editor.selectModule(module.id)
                requestAnimationFrame(() => editor.setDrag({ kind: 'module', moduleId: module.id }))
              }}
              onDragEnd={() => {
                editor.setDrag(null)
                setHover(null)
              }}
              onDragOver={(event) => {
                if (drag?.kind === 'product') {
                  event.preventDefault()
                  event.dataTransfer.dropEffect = 'copy'
                }
              }}
              onDrop={(event) => handleModuleDrop(event, module)}
              onClick={(event) => {
                event.stopPropagation()
                editor.selectModule(module.id)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  editor.selectModule(module.id)
                }
              }}
              style={gridArea(module.col, module.row, module.size)}
              className={cn(
                'relative z-10 cursor-grab rounded-flyer outline-none transition-[box-shadow,opacity] active:cursor-grabbing',
                'focus-visible:ring-2 focus-visible:ring-ring',
                selected && 'ring-2 ring-primary ring-offset-2 ring-offset-flyer-paper print:ring-0',
                modulesPassThrough && 'pointer-events-none',
                drag?.kind === 'module' && drag.moduleId === module.id && 'opacity-40',
              )}
            >
              <ModuleCard module={module} title={title} description={description} priceFormat={priceFormat} />
            </div>
          )
        })}
      </div>

      <Footer doc={doc} />
    </article>
  )
}
