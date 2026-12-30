'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { Copy, ImageIcon, MousePointerClick, Trash2 } from 'lucide-react'
import { PAGE_STYLES, resolvePageStyle, resolveTextFormat } from '@/components/flyer/page-styles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { getModuleContent, getModuleText } from '@/lib/flyer/data'
import { SIZE_LABELS } from '@/lib/flyer/grid'
import { getLegalTemplate, VALIDITY_TOKEN } from '@/lib/flyer/page-styles'
import { PRICE_LEGENDS, type PriceLegend } from '@/lib/flyer/price-legends'
import { DEFAULT_VAT_PCT, discountPercent, formatARS, priceWithoutTaxes, regularPricePerUnit } from '@/lib/flyer/pricing'
import { DEFAULT_TITLE_TEMPLATE, defaultDescriptionTemplate, MEASURE_UNITS, MODULE_TEXT_VARIABLES, PACKAGING } from '@/lib/flyer/product-text'
import { useEditor } from '@/lib/flyer/store'
import type { FlyerDocument, FlyerModule, FlyerPageStyle, FlyerPriceFormat, FlyerTextFormat, FlyerTheme, MeasureUnit, ModuleSize, Packaging } from '@/lib/flyer/types'
import { ValidityField } from './validity-field'
import { SizeDiagram } from './modules-tab'
import { NumberField } from './number-field'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 p-panel">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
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

function PropertyField({ label, ...props }: { label: string } & React.ComponentProps<typeof Input>) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">{label}</Label>
      <Input id={id} {...props} />
    </div>
  )
}

function PropertySelect<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: { value: T; label: string; disabled?: boolean }[]
  onChange: (value: T) => void
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">{label}</Label>
      <Select
        items={options}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next)
        }}
      >
        <SelectTrigger id={id} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

const LEGEND_OPTIONS = (Object.keys(PRICE_LEGENDS) as PriceLegend[]).map((value) => ({
  value, label: PRICE_LEGENDS[value].label,
}))

const UNIT_OPTIONS = (Object.keys(MEASURE_UNITS) as MeasureUnit[]).map((value) => ({
  value, label: `${MEASURE_UNITS[value]} (${value})`,
}))

const PACKAGING_OPTIONS = [
  { value: 'none' as const, label: 'Sin envase' },
  ...(Object.keys(PACKAGING) as Packaging[]).map((value) => {
    const name = PACKAGING[value].full
    return { value, label: `${name[0].toUpperCase() + name.slice(1)} (${PACKAGING[value].short})` }
  }),
]

function ModuleProperties({ module }: { module: FlyerModule }) {
  const { updateModule, resizeModule, deleteModule, duplicateModule, doc } = useEditor()
  const [notice, setNotice] = useState<string | null>(null)
  const set = (patch: Partial<FlyerModule>, field: string) => updateModule(module.id, patch, field)

  const content = getModuleContent(module)
  const { title } = getModuleText(module, resolveTextFormat(doc.textFormat, doc.pageStyle))
  const vatPct = module.vatPct ?? DEFAULT_VAT_PCT
  const withoutTaxes = priceWithoutTaxes(module.regularPrice, vatPct)
  const perUnit = regularPricePerUnit(module.regularPrice, module.netContent, module.unit)
  const { promoPrice, regularPrice, stock } = module
  const savings = promoPrice !== undefined && regularPrice !== undefined && regularPrice > promoPrice
    ? `${discountPercent(promoPrice, regularPrice)}% · ${formatARS(regularPrice - promoPrice)}`
    : '—'
  const pageIndex = doc.pages.findIndex((p) => p.id === module.pageId)
  const promoAboveRegular = promoPrice !== undefined && regularPrice !== undefined && promoPrice > regularPrice

  return (
    <>
      <div className="flex items-center gap-3 p-panel">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
          {module.image ? (
            <Image src={module.image} alt="" fill sizes="48px" className="object-contain p-1" />
          ) : (
            <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          {content.ean13 && (
            <span className="truncate text-xs tabular-nums text-muted-foreground">EAN {content.ean13}</span>
          )}
          <span className="truncate text-sm font-semibold">{title}</span>
          <span className="text-xs text-muted-foreground">
            {`Página ${pageIndex + 1} · Col ${module.col + 1}, Fila ${module.row + 1}`}
          </span>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Duplicar módulo"
            onClick={() => setNotice(duplicateModule(module.id) ? null : 'No hay espacio libre para duplicarlo.')}
          >
            <Copy />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Eliminar módulo" onClick={() => deleteModule(module.id)}>
            <Trash2 />
          </Button>
        </div>
      </div>
      <Separator />

      <Section title="Tamaño">
        <Segmented<ModuleSize>
          label="Tamaño del módulo"
          value={module.size}
          onChange={(size) =>
            setNotice(resizeModule(module.id, size) ? null : `No hay lugar en la página para un módulo ${size.replace('x', '×')}.`)
          }
          options={(['1x1', '2x1', '1x2'] as ModuleSize[]).map((size) => ({
            value: size,
            title: SIZE_LABELS[size],
            label: (
              <>
                <SizeDiagram size={size} className="size-3.5 [&>span]:bg-current" />
                {size.replace('x', '×')}
              </>
            ),
          }))}
        />
        {notice && (
          <p role="status" className="text-xs text-destructive">
            {notice}
          </p>
        )}
      </Section>
      <Separator />

      <Section title="Apariencia">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="module-featured">Destacado</Label>
          <Switch
            id="module-featured"
            checked={module.featured ?? false}
            onCheckedChange={(featured) => updateModule(module.id, { featured })}
          />
        </div>
      </Section>
      <Separator />
      <Section title="Contenido">
        <PropertyField label="Marca" value={content.brand} onChange={(e) => set({ brand: e.target.value, title: undefined }, 'brand')} />
        <PropertyField label="Nombre de producto" value={content.name} onChange={(e) => set({ name: e.target.value, title: undefined }, 'name')} />
        <PropertyField label="Variedad de producto" value={content.variety} onChange={(e) => set({ variety: e.target.value, description: undefined }, 'variety')} />
        <PropertySelect
          label="Envase"
          value={content.packaging ?? 'none'}
          options={PACKAGING_OPTIONS}
          onChange={(value) => updateModule(module.id, { packaging: value === 'none' ? null : value, description: undefined })}
        />
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Contenido neto"
            min={1}
            integer
            value={module.netContent}
            onChange={(v) => set({ netContent: v, description: undefined }, 'content')}
          />
          <PropertySelect
            label="Unidad de medida"
            value={module.unit}
            options={UNIT_OPTIONS}
            onChange={(unit) => updateModule(module.id, { unit, description: undefined })}
          />
        </div>
      </Section>
      <Separator />

      <Section title="Precio">
        <PropertySelect
          label="Tipo de precio"
          value={module.legend}
          options={LEGEND_OPTIONS}
          onChange={(legend) => updateModule(module.id, { legend })}
        />
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Precio oferta"
            prefix="$"
            value={promoPrice}
            onChange={(v) => set({ promoPrice: v }, 'promo')}
            onClear={() => set({ promoPrice: undefined }, 'promo')}
          />
          <NumberField
            label="Precio regular"
            prefix="$"
            value={regularPrice}
            onChange={(v) => set({ regularPrice: v }, 'regular')}
            onClear={() => set({ regularPrice: undefined }, 'regular')}
          />
        </div>
        {promoAboveRegular && <p className="text-xs text-destructive">El precio oferta es mayor que el regular.</p>}
      </Section>
      <Separator />

      <Section title="Legales">
        <div className="grid grid-cols-2 gap-3">
          <PropertyField label="Precio sin impuestos" value={formatARS(withoutTaxes)} readOnly className="bg-muted text-muted-foreground tabular-nums" />
          <NumberField label="IVA" suffix="%" value={vatPct} onChange={(v) => set({ vatPct: v }, 'vat')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <PropertyField label={`Precio por ${perUnit.unit}`} value={formatARS(perUnit.value)} readOnly className="bg-muted text-muted-foreground tabular-nums" />
          <NumberField
            label="Unidades disponibles"
            suffix="u."
            integer
            value={stock}
            onChange={(v) => set({ stock: v }, 'stock')}
            onClear={() => set({ stock: undefined }, 'stock')}
          />
        </div>
        <dl className="flex items-baseline justify-between gap-3" aria-live="polite">
          <dt className="text-xs text-muted-foreground">Ahorro</dt>
          <dd className="text-sm tabular-nums">{savings}</dd>
        </dl>
      </Section>
    </>
  )
}

const THEMES: { value: FlyerTheme; label: string; swatch: [string, string] }[] = [
  { value: 'clasico', label: 'Clásico', swatch: ['oklch(0.55 0.21 27)', 'oklch(0.88 0.17 95)'] },
  { value: 'fresco', label: 'Fresco', swatch: ['oklch(0.5 0.13 155)', 'oklch(0.72 0.17 50)'] },
  { value: 'noche', label: 'Noche', swatch: ['oklch(0.27 0.04 260)', 'oklch(0.62 0.2 25)'] },
]

function TemplateField({ label, template, variables, rows, onChange }: {
  label: string
  template: string
  variables: readonly string[]
  rows: number
  onChange: (template: string, typing?: boolean) => void
}) {
  const id = useId()
  const field = useRef<HTMLTextAreaElement>(null)

  function insertVariable(variable: string) {
    const input = field.current
    if (!input) return
    const { selectionStart, selectionEnd } = input
    const before = template.slice(0, selectionStart)
    const after = template.slice(selectionEnd)
    const prefix = /[\p{L}\p{N}_]$/u.test(before) ? ' ' : ''
    const suffix = /^[\p{L}\p{N}_@]/u.test(after) ? ' ' : ''
    const insert = prefix + variable + suffix
    onChange(before + insert + after)
    requestAnimationFrame(() => {
      input.focus()
      input.setSelectionRange(selectionStart + insert.length, selectionStart + insert.length)
    })
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">{label}</Label>
      <Textarea
        ref={field}
        id={id}
        rows={rows}
        value={template}
        onChange={(e) => onChange(e.target.value, true)}
      />
      <div className="flex flex-wrap gap-1">
        {variables.map((variable) => (
          <Button
            key={variable}
            type="button"
            size="xs"
            variant="secondary"
            aria-label={`Insertar ${variable} en ${label.toLocaleLowerCase('es-AR')}`}
            className="rounded-full"
            onClick={() => insertVariable(variable)}
          >
            {variable}
          </Button>
        ))}
      </div>
    </div>
  )
}

type FlyerFormatDraft = Partial<Pick<FlyerDocument, 'textFormat' | 'priceFormat' | 'pageStyle' | 'theme'>>

function FlyerFormatSheet() {
  const { doc, updateDocument, revertDocument } = useEditor()
  const [open, setOpen] = useState(false)
  const baseline = useRef<FlyerFormatDraft | null>(null)
  const sessionKey = useRef('')
  const edited = useRef(false)
  const pageStyle = resolvePageStyle(doc.pageStyle)
  const textFormat = resolveTextFormat(doc.textFormat, pageStyle)
  const themeValue = doc.theme

  function setFormat(patch: FlyerFormatDraft) {
    edited.current = true
    updateDocument(patch, sessionKey.current)
  }

  function setTextFormat(patch: Partial<FlyerTextFormat>) {
    setFormat({ textFormat: { ...doc.textFormat, ...patch } })
  }

  function handleOpenChange(next: boolean) {
    if (next) {
      baseline.current = {
        textFormat: doc.textFormat,
        priceFormat: doc.priceFormat,
        pageStyle: doc.pageStyle,
        theme: doc.theme,
      }
      sessionKey.current = `format-sheet-${Date.now()}-${Math.random().toString(36).slice(2)}`
      edited.current = false
    }
    setOpen(next)
  }

  function cancel() {
    if (edited.current && baseline.current) revertDocument(baseline.current, sessionKey.current)
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange} modal={false}>
      <SheetTrigger render={<Button type="button" variant="outline" className="self-start" />}>
        Formato del folleto...
      </SheetTrigger>
      <SheetContent
        side="right"
        showOverlay={false}
        className="flex flex-col gap-0 p-0 print:hidden data-[side=right]:w-80 data-[side=right]:sm:max-w-xs"
      >
        <SheetHeader className="shrink-0 border-b p-panel pr-12">
          <SheetTitle>Formato del folleto</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Section title="Diseño del folleto">
            <PropertySelect<FlyerPageStyle>
              label="Estilo de página"
              value={pageStyle}
              options={[
                { value: 'basic', label: PAGE_STYLES.basic.label },
                { value: 'imprecionante', label: PAGE_STYLES.imprecionante.label },
              ]}
              onChange={(value) => {
                if (value !== pageStyle) setFormat({ pageStyle: value })
              }}
            />
            {PAGE_STYLES[pageStyle].usesPalette && (
              <div role="radiogroup" aria-label="Paleta de colores" className="grid grid-cols-3 gap-2">
                {THEMES.map((theme) => (
                  <button
                    key={theme.value}
                    type="button"
                    role="radio"
                    aria-checked={themeValue === theme.value}
                    onClick={() => setFormat({ theme: theme.value })}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-lg border p-2 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                      themeValue === theme.value ? 'border-primary bg-accent/50 text-foreground' : 'text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <span className="flex h-6 w-full overflow-hidden rounded-md" aria-hidden="true">
                      <span className="flex-[2]" style={{ background: theme.swatch[0] }} />
                      <span className="flex-1" style={{ background: theme.swatch[1] }} />
                    </span>
                    {theme.label}
                  </button>
                ))}
              </div>
            )}
          </Section>
          <Separator />
          <Section title="Estilo de texto y precios">
            <PropertySelect<FlyerPriceFormat>
              label="Importes del folleto"
              value={doc.priceFormat ?? PAGE_STYLES[pageStyle].priceFormat}
              options={[
                { value: 'standard', label: 'Habitual' },
                { value: 'compact', label: 'Sin separador de miles ni centavos en cero' },
              ]}
              onChange={(priceFormat) => setFormat({ priceFormat })}
            />
            <PropertySelect
              label="Mayúsculas"
              value={textFormat.uppercase ? 'uppercase' : 'original'}
              options={[
                { value: 'original', label: 'Tal como está escrito' },
                { value: 'uppercase', label: 'Todo en mayúsculas' },
              ]}
              onChange={(value) => setTextFormat({ uppercase: value === 'uppercase' })}
            />
            <PropertySelect
              label="Envases y unidades"
              value={textFormat.abbreviate === undefined ? 'symbol' : textFormat.abbreviate ? 'short' : 'full'}
              options={[
                { value: 'symbol', label: 'Envase completo y unidad con símbolo' },
                { value: 'short', label: 'Abreviados' },
                { value: 'full', label: 'Nombres completos' },
              ]}
              onChange={(value) => setTextFormat({ abbreviate: value === 'symbol' ? undefined : value === 'short' })}
            />
            <TemplateField
              label="Formato del título"
              template={textFormat.titleTemplate ?? DEFAULT_TITLE_TEMPLATE}
              variables={MODULE_TEXT_VARIABLES}
              rows={2}
              onChange={(titleTemplate) => setTextFormat({ titleTemplate })}
            />
            <TemplateField
              label="Formato de la descripción"
              template={textFormat.descriptionTemplate ?? defaultDescriptionTemplate(textFormat)}
              variables={MODULE_TEXT_VARIABLES}
              rows={2}
              onChange={(descriptionTemplate) => setTextFormat({ descriptionTemplate })}
            />
          </Section>
        </div>
        <SheetFooter className="flex-row justify-end gap-2 border-t bg-muted/50 p-panel">
          <Button type="button" variant="outline" onClick={cancel}>Cancelar</Button>
          <Button type="button" onClick={() => setOpen(false)}>Listo</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function DocumentProperties() {
  const { doc, updateDocument } = useEditor()

  return (
    <>
      <div className="flex flex-col items-center gap-2 p-panel py-8 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-muted">
          <MousePointerClick className="size-5 text-muted-foreground" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium">Ningún módulo seleccionado</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Hacé clic en un módulo del lienzo para editar sus propiedades.
        </p>
      </div>
      <Separator />
      <Section title="Folleto">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="store-name" className="text-xs text-muted-foreground">
            Nombre de la cadena
          </Label>
          <Input id="store-name" value={doc.storeName} onChange={(e) => updateDocument({ storeName: e.target.value }, 'store')} />
        </div>
        <ValidityField />
        <TemplateField
          label="Texto legal"
          template={getLegalTemplate(doc)}
          variables={[VALIDITY_TOKEN]}
          rows={4}
          onChange={(legalTemplate, typing) => updateDocument({ legalTemplate }, typing ? 'legalTemplate' : undefined)}
        />
        <FlyerFormatSheet />
      </Section>
    </>
  )
}

export function PropertiesPanel() {
  const { selectedModule } = useEditor()

  return (
    <aside aria-label="Propiedades" className="flex w-80 shrink-0 flex-col border-l bg-card print:hidden">
      <div className="flex h-12 shrink-0 items-center border-b px-4">
        <h2 className="text-sm font-semibold">{selectedModule ? 'Propiedades del módulo' : 'Propiedades del folleto'}</h2>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {selectedModule ? <ModuleProperties key={selectedModule.id} module={selectedModule} /> : <DocumentProperties />}
      </div>
    </aside>
  )
}
