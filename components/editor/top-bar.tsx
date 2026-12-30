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
import { toast } from '@/components/ui/toast'
import { FlyerPage } from '@/components/flyer/flyer-page'
import { downloadPdfPages } from '@/lib/flyer/export-pdf'
import { downloadPngPages, renderPageToPng } from '@/lib/flyer/export-png'
import { useEditor } from '@/lib/flyer/store'
import type { FlyerDocument } from '@/lib/flyer/types'

const ZOOM_STEPS = [0.5, 0.65, 0.75, 0.9, 1, 1.25]

type ExportKind = 'png' | 'pdf'

interface ExportRequest {
  kind: ExportKind
  document: FlyerDocument
}

function exportToastMessages(kind: ExportKind) {
  if (kind === 'pdf') {
    return {
      loading: 'Generando PDF…',
      success: (pages: number) =>
        pages === 1 ? 'PDF listo: se descargó 1 página.' : `PDF listo: se descargaron ${pages} páginas.`,
      error: 'No se pudo exportar el PDF. Intentá de nuevo.',
    }
  }

  return {
    loading: 'Generando PNG…',
    success: (pages: number) =>
      pages === 1
        ? 'PNG listo: se descargó 1 página.'
        : `PNG listo: se descargaron ${pages} páginas en un ZIP.`,
    error: 'No se pudo exportar el PNG. Intentá de nuevo.',
  }
}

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
  const [exportRequest, setExportRequest] = useState<ExportRequest | null>(null)
  const exportContainerRef = useRef<HTMLDivElement>(null)
  const exporting = exportRequest !== null
  const exportingKind = exportRequest?.kind

  const stepZoom = (direction: 1 | -1) => {
    const index = ZOOM_STEPS.findIndex((z) => z >= zoom - 0.001)
    const next = ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, Math.max(0, (index === -1 ? 0 : index) + direction))]
    setZoom(next)
  }

  const handleExport = (kind: ExportKind) => {
    setExportRequest({ kind, document: structuredClone(doc) })
  }

  useEffect(() => {
    if (!exportRequest) return
    const { kind, document: exportDocument } = exportRequest
    let cancelled = false
    const label = kind === 'pdf' ? 'PDF' : 'PNG'

    const task = (async () => {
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
          if (!image || cancelled) throw new Error('Exportación cancelada')
          images.push(image)
        }
        if (kind === 'pdf') {
          await downloadPdfPages(images, exportDocument.name, () => cancelled)
        } else {
          await downloadPngPages(images, exportDocument.name, () => cancelled)
        }
        return exportDocument.pages.length
      } catch (error) {
        console.error(`No se pudo exportar el ${label}`, error)
        throw error
      } finally {
        if (!cancelled) setExportRequest(null)
      }
    })()

    void toast.promise(task, exportToastMessages(kind)).catch(() => {})
    return () => {
      cancelled = true
    }
  }, [exportRequest])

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
              {exporting ? (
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
                <DropdownMenuItem onClick={() => handleExport('pdf')} disabled={exporting}>
                  {exportingKind === 'pdf' ? <Loader2 className="animate-spin" /> : <FileText />}
                  {exportingKind === 'pdf' ? 'Exportando PDF…' : 'PDF con todas las páginas (A4)'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('png')} disabled={exporting}>
                  {exportingKind === 'png' ? <Loader2 className="animate-spin" /> : <FileImage />}
                  {exportingKind === 'png' ? 'Exportando PNG…' : 'PNG por página'}
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <p className="px-2 py-1.5 text-xs text-muted-foreground">
                El PDF descarga todas las páginas en un archivo A4. Si hay varias páginas, los PNG se descargan juntos
                en un ZIP.
              </p>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {exportRequest && (
        <div
          ref={exportContainerRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-[-100000px] top-0 print:hidden"
        >
          {exportRequest.document.pages.map((page, index) => (
            <FlyerPage
              key={page.id}
              pageId={page.id}
              pageNumber={index + 1}
              totalPages={exportRequest.document.pages.length}
              exportDocument={exportRequest.document}
            />
          ))}
        </div>
      )}
    </>
  )
}
