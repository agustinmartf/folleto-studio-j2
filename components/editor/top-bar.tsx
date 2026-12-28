'use client'

import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  Download,
  FileImage,
  FileText,
  LayoutTemplate,
  Loader2,
  Minus,
  Plus,
  Redo2,
  Undo2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { FlyerPage } from '@/components/flyer/flyer-page'
import { downloadPngPages, renderPageToPng } from '@/lib/flyer/export-png'
import { useEditor } from '@/lib/flyer/store'
import type { FlyerDocument } from '@/lib/flyer/types'

const ZOOM_STEPS = [0.5, 0.65, 0.75, 0.9, 1, 1.25]

function SaveStatus() {
  const { doc } = useEditor()
  const [saving, setSaving] = useState(false)
  const [first, setFirst] = useState(true)

  useEffect(() => {
    if (first) {
      setFirst(false)
      return
    }
    setSaving(true)
    const timer = setTimeout(() => setSaving(false), 600)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc])

  return (
    <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex" aria-live="polite">
      {saving ? (
        <>
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          Guardando…
        </>
      ) : (
        <>
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
          Cambios guardados en este dispositivo
        </>
      )}
    </span>
  )
}

export function TopBar() {
  const { doc, updateDocument, undo, redo, canUndo, canRedo, zoom, setZoom } = useEditor()
  const [exportDocument, setExportDocument] = useState<FlyerDocument | null>(null)
  const exportingPng = exportDocument !== null
  const [pngError, setPngError] = useState(false)
  const exportContainerRef = useRef<HTMLDivElement>(null)

  const stepZoom = (direction: 1 | -1) => {
    const index = ZOOM_STEPS.findIndex((z) => z >= zoom - 0.001)
    const next = ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, Math.max(0, (index === -1 ? 0 : index) + direction))]
    setZoom(next)
  }

  const handleExportPng = () => {
    setPngError(false)
    setExportDocument(structuredClone(doc))
  }

  useEffect(() => {
    if (!exportDocument) return
    let cancelled = false

    const run = async () => {
      try {
        const container = exportContainerRef.current
        if (!container) throw new Error('No se encontró la página para exportar')
        const pages = Array.from(container.querySelectorAll<HTMLElement>('.flyer-page'))
        if (pages.length !== exportDocument.pages.length || !pages.length) {
          throw new Error('No se encontraron las páginas para exportar')
        }
        const images: Blob[] = []
        for (const page of pages) {
          const image = await renderPageToPng(page, () => cancelled)
          if (!image || cancelled) return
          images.push(image)
        }
        await downloadPngPages(images, exportDocument.name, () => cancelled)
      } catch (error) {
        console.error('No se pudo exportar el PNG', error)
        if (!cancelled) setPngError(true)
      } finally {
        if (!cancelled) setExportDocument(null)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [exportDocument])

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card px-4 print:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <LayoutTemplate className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col">
            <label htmlFor="flyer-name" className="sr-only">
              Nombre del folleto
            </label>
            <input
              id="flyer-name"
              value={doc.name}
              onChange={(e) => updateDocument({ name: e.target.value }, 'name')}
              className="w-72 max-w-full truncate rounded-md bg-transparent px-1 text-sm font-semibold outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span className="px-1 text-xs text-muted-foreground">{`${doc.pages.length} páginas · ${doc.modules.length} módulos`}</span>
          </div>
          <Badge variant="secondary" className="shrink-0">
            Borrador
          </Badge>
          <SaveStatus />
        </div>
  
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo} aria-label="Deshacer" title="Deshacer (Ctrl+Z)">
            <Undo2 />
          </Button>
          <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo} aria-label="Rehacer" title="Rehacer (Ctrl+Shift+Z)">
            <Redo2 />
          </Button>
  
          <Separator orientation="vertical" className="mx-2 h-6" />
  
          <div className="flex items-center rounded-lg border bg-background">
            <Button variant="ghost" size="icon-sm" onClick={() => stepZoom(-1)} disabled={zoom <= ZOOM_STEPS[0]} aria-label="Alejar">
              <Minus />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="sm" className="w-16 tabular-nums" aria-label="Nivel de zoom" />}
              >
                {`${Math.round(zoom * 100)}%`}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center">
                {ZOOM_STEPS.map((step) => (
                  <DropdownMenuItem key={step} onClick={() => setZoom(step)}>
                    {`${Math.round(step * 100)}%`}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => stepZoom(1)}
              disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
              aria-label="Acercar"
            >
              <Plus />
            </Button>
          </div>
  
          <Separator orientation="vertical" className="mx-2 h-6" />
  
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button />}>
              {exportingPng ? (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              ) : (
                <Download data-icon="inline-start" />
              )}
              Exportar
              <ChevronDown data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Formato de salida</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => window.print()}>
                  <FileText />
                  PDF para imprenta (A4)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPng} disabled={exportingPng}>
                  {exportingPng ? <Loader2 className="animate-spin" /> : <FileImage />}
                  {exportingPng ? 'Exportando PNG…' : 'PNG por página'}
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <p className="px-2 py-1.5 text-xs text-muted-foreground">
                El PDF usa el diálogo de impresión. Si hay varias páginas, los PNG se descargan juntos en un ZIP.
              </p>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {pngError && (
        <div role="alert" className="border-b bg-card px-4 py-2 text-sm text-destructive print:hidden">
          No se pudieron exportar las páginas. Intentá de nuevo desde Exportar.
        </div>
      )}

      {exportDocument && (
        <div
          ref={exportContainerRef}
          aria-hidden="true"
          data-flyer-theme={exportDocument.theme}
          className="pointer-events-none fixed left-[-100000px] top-0 print:hidden"
        >
          {exportDocument.pages.map((page, index) => (
            <FlyerPage
              key={page.id}
              pageId={page.id}
              pageNumber={index + 1}
              totalPages={exportDocument.pages.length}
              exportDocument={exportDocument}
            />
          ))}
        </div>
      )}
    </>
  )
}
