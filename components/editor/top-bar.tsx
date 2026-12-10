'use client'

import { useEffect, useState } from 'react'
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
import { useEditor } from '@/lib/flyer/store'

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

  const stepZoom = (direction: 1 | -1) => {
    const index = ZOOM_STEPS.findIndex((z) => z >= zoom - 0.001)
    const next = ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, Math.max(0, (index === -1 ? 0 : index) + direction))]
    setZoom(next)
  }

  return (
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
            <Download data-icon="inline-start" />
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
              <DropdownMenuItem disabled>
                <FileImage />
                PNG por página
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <p className="px-2 py-1.5 text-xs text-muted-foreground">
              El PDF usa el diálogo de impresión del navegador.
            </p>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
