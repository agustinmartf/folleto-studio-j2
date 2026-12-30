'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/components/ui/toast'
import { FlyerPage } from '@/components/flyer/flyer-page'
import { downloadPdfPages } from '@/lib/flyer/export-pdf'
import { resolvePageRange } from '@/lib/flyer/export-pages'
import { downloadPngPages, renderPageToPng } from '@/lib/flyer/export-png'
import { useEditor } from '@/lib/flyer/store'
import type { FlyerDocument } from '@/lib/flyer/types'
import { cn } from '@/lib/utils'

const ZOOM_STEPS = [0.5, 0.65, 0.75, 0.9, 1, 1.25]

type ExportKind = 'png' | 'pdf'
type ExportScope = 'all' | 'current' | 'range'

interface ExportRequest {
  kind: ExportKind
  document: FlyerDocument
  pageNumbers: number[]
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: ReactNode; title?: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          title={option.title}
          onClick={() => onChange(option.value)}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
            value === option.value ? 'bg-card text-foreground shadow-sm' : 'hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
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
  const { doc, updateDocument, undo, redo, canUndo, canRedo, zoom, setZoom, activePageId } = useEditor()
  const [exportRequest, setExportRequest] = useState<ExportRequest | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportKind, setExportKind] = useState<ExportKind>('pdf')
  const [exportScope, setExportScope] = useState<ExportScope>('all')
  const [rangeInput, setRangeInput] = useState('')
  const exportContainerRef = useRef<HTMLDivElement>(null)
  const exporting = exportRequest !== null

  const activePageNumber = Math.max(1, doc.pages.findIndex((page) => page.id === activePageId) + 1)
  const rangeResult = resolvePageRange(rangeInput, doc.pages.length)
  const selectedPageNumbers =
    exportScope === 'all'
      ? doc.pages.map((_, index) => index + 1)
      : exportScope === 'current'
        ? [activePageNumber]
        : rangeResult.pages
  const showRangeError = exportScope === 'range' && rangeInput.trim().length > 0 && rangeResult.error !== null
  const canExport = !exporting && selectedPageNumbers.length > 0

  const stepZoom = (direction: 1 | -1) => {
    const index = ZOOM_STEPS.findIndex((z) => z >= zoom - 0.001)
    const next = ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, Math.max(0, (index === -1 ? 0 : index) + direction))]
    setZoom(next)
  }

  const handleExport = () => {
    if (!canExport) return
    setExportOpen(false)
    setExportRequest({ kind: exportKind, document: structuredClone(doc), pageNumbers: selectedPageNumbers })
  }

  useEffect(() => {
    if (!exportRequest) return
    const { kind, document: exportDocument, pageNumbers } = exportRequest
    let cancelled = false
    const label = kind === 'pdf' ? 'PDF' : 'PNG'

    const task = (async () => {
      try {
        const container = exportContainerRef.current
        if (!container) throw new Error('No se encontró la página para exportar')
        const pages = Array.from(container.querySelectorAll<HTMLElement>('.flyer-page'))
        if (pages.length !== pageNumbers.length || !pages.length) {
          throw new Error('No se encontraron las páginas para exportar')
        }
        const images: Blob[] = []
        for (const page of pages) {
          const image = await renderPageToPng(page, () => cancelled)
          if (!image || cancelled) throw new Error('Exportación cancelada')
          images.push(image)
        }
        if (kind === 'pdf') {
          await downloadPdfPages(images, exportDocument.name, pageNumbers, exportDocument.pages.length, () => cancelled)
        } else {
          await downloadPngPages(images, exportDocument.name, pageNumbers, exportDocument.pages.length, () => cancelled)
        }
        return pageNumbers.length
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
  
          <Popover open={exportOpen} onOpenChange={setExportOpen}>
            <PopoverTrigger render={<Button disabled={exporting} />}>
              {exporting ? (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              ) : (
                <Download data-icon="inline-start" />
              )}
              Exportar
              <ChevronDown data-icon="inline-end" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted-foreground">Formato</span>
                  <Segmented
                    label="Formato"
                    value={exportKind}
                    onChange={setExportKind}
                    options={[
                      {
                        value: 'pdf',
                        label: (
                          <>
                            <FileText className="size-3.5" aria-hidden="true" />
                            PDF
                          </>
                        ),
                      },
                      {
                        value: 'png',
                        label: (
                          <>
                            <FileImage className="size-3.5" aria-hidden="true" />
                            PNG
                          </>
                        ),
                      },
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted-foreground">Páginas</span>
                  <Segmented
                    label="Páginas"
                    value={exportScope}
                    onChange={setExportScope}
                    options={[
                      { value: 'all', label: 'Todas', title: 'Todas las páginas' },
                      { value: 'current', label: 'Actual', title: 'Página actual' },
                      { value: 'range', label: 'Rango', title: 'Rango de páginas' },
                    ]}
                  />
                  {exportScope === 'current' && (
                    <p className="text-xs text-muted-foreground">
                      {`Se exporta la página ${activePageNumber} de ${doc.pages.length}.`}
                    </p>
                  )}
                  {exportScope === 'range' && (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="export-range" className="text-xs text-muted-foreground">
                        Rango de páginas
                      </Label>
                      <Input
                        id="export-range"
                        value={rangeInput}
                        onChange={(event) => setRangeInput(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' && canExport) handleExport()
                        }}
                        placeholder="Ej.: 1-3"
                        inputMode="numeric"
                        autoComplete="off"
                        aria-invalid={showRangeError}
                        aria-describedby="export-range-help"
                      />
                      {showRangeError ? (
                        <p id="export-range-help" role="alert" className="text-xs text-destructive">
                          {rangeResult.error}
                        </p>
                      ) : rangeResult.pages.length > 0 ? (
                        <p id="export-range-help" className="text-xs text-muted-foreground">
                          {rangeResult.pages.length === 1
                            ? `Se exporta la página ${rangeResult.pages[0]}.`
                            : `Se exportan las páginas ${rangeResult.pages[0]} a ${rangeResult.pages[rangeResult.pages.length - 1]}.`}
                        </p>
                      ) : (
                        <p id="export-range-help" className="text-xs text-muted-foreground">
                          Escribí una página o un rango, por ejemplo 1-3.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <Button onClick={handleExport} disabled={!canExport} className="w-full">
                  {exporting ? (
                    <Loader2 className="animate-spin" data-icon="inline-start" />
                  ) : (
                    <Download data-icon="inline-start" />
                  )}
                  {exporting ? 'Exportando…' : exportKind === 'pdf' ? 'Exportar PDF' : 'Exportar PNG'}
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </header>

      {exportRequest && (
        <div
          ref={exportContainerRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-[-100000px] top-0 print:hidden"
        >
          {exportRequest.pageNumbers.map((pageNumber) => {
            const page = exportRequest.document.pages[pageNumber - 1]
            if (!page) return null
            return (
              <FlyerPage
                key={page.id}
                pageId={page.id}
                pageNumber={pageNumber}
                totalPages={exportRequest.document.pages.length}
                exportDocument={exportRequest.document}
              />
            )
          })}
        </div>
      )}
    </>
  )
}
