'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { Copy, ImageIcon, MousePointerClick, Trash2 } from 'lucide-react'
import { PAGE_STYLES, resolvePageStyle } from '@/components/flyer/page-styles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { getModuleText } from '@/lib/flyer/data'
import { SIZE_LABELS } from '@/lib/flyer/grid'
import { getLegalTemplate, renderLegalText, VALIDITY_TOKEN } from '@/lib/flyer/page-styles'
import { PRICE_LEGENDS, type PriceLegend } from '@/lib/flyer/price-legends'
import { DEFAULT_VAT_PCT, discountPercent, formatARS, formatNumber, priceWithoutTaxes, regularPricePerUnit } from '@/lib/flyer/pricing'
import { MEASURE_UNITS } from '@/lib/flyer/product-text'
import { useEditor } from '@/lib/flyer/store'
import type { FlyerModule, FlyerPageStyle, FlyerPriceFormat, FlyerTextFormat, FlyerTheme, MeasureUnit, ModuleSize } from '@/lib/flyer/types'
import { getValidityLabel } from '@/lib/flyer/validity'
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

function CalcRow({ label, value, hint, strong }: { label: string; value: string; hint?: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="flex flex-col text-xs text-muted-foreground">
        {label}
        {hint && <span className="text-[11px] text-muted-foreground/80">{hint}</span>}
      </dt>
      <dd className={cn('text-sm tabular-nums', strong ? 'font-semibold text-foreground' : 'text-foreground')}>{value}</dd>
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

function ModuleProperties({ module }: { module: FlyerModule }) {
  const { updateModule, resizeModule, deleteModule, duplicateModule, doc } = useEditor()
  const [notice, setNotice] = useState<string | null>(null)
  const set = (patch: Partial<FlyerModule>, field: string) => updateModule(module.id, patch, field)

  const { title, description } = getModuleText(module, doc.textFormat)
  const vatPct = module.vatPct ?? DEFAULT_VAT_PCT
  const withoutTaxes = priceWithoutTaxes(module.regularPrice, vatPct)
  const perUnit = regularPricePerUnit(module.regularPrice, module.netContent, module.unit)
  const discount = discountPercent(module.promoPrice, module.regularPrice)
  const pageIndex = doc.pages.findIndex((p) => p.id === module.pageId)
  const promoAboveRegular = module.promoPrice > module.regularPrice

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
      <Section title="Contenido">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="module-title" className="text-xs text-muted-foreground">
            Título
          </Label>
          <Input id="module-title" value={module.title ?? title} onChange={(e) => set({ title: e.target.value }, 'title')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="module-description" className="text-xs text-muted-foreground">
            Descripción
          </Label>
          <Textarea
            id="module-description"
            rows={2}
            value={module.description ?? description}
            onChange={(e) => set({ description: e.target.value }, 'description')}
            className="min-h-0 resize-none"
          />
        </div>
        {(module.title !== undefined || module.description !== undefined) && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => updateModule(module.id, { title: undefined, description: undefined })}
          >
            Restaurar título y descripción
          </Button>
        )}
      </Section>
      <Separator />

      <Section title="Precio">
        <div className="grid grid-cols-2 gap-3">
          <NumberField key={`${module.id}-promo`} label="Precio oferta" prefix="$" value={module.promoPrice} onChange={(v) => set({ promoPrice: v }, 'promo')} />
          <NumberField key={`${module.id}-regular`} label="Precio regular" prefix="$" value={module.regularPrice} onChange={(v) => set({ regularPrice: v }, 'regular')} />
        </div>
        {promoAboveRegular && <p className="text-xs text-destructive">El precio oferta es mayor que el regular.</p>}
        <PropertySelect
          label="Leyenda"
          value={module.legend}
          options={LEGEND_OPTIONS}
          onChange={(legend) => updateModule(module.id, { legend })}
        />
        <div className="grid grid-cols-2 gap-3">
          <NumberField key={`${module.id}-stock`} label="Unidades disponibles" suffix="u." integer value={module.stock} onChange={(v) => set({ stock: v }, 'stock')} />
          <NumberField
            key={`${module.id}-content`}
            label="Contenido neto"
            suffix={module.unit}
            min={0.001}
            value={module.netContent}
            onChange={(v) => set({ netContent: v }, 'content')}
          />
        </div>
        <PropertySelect
          label="Unidad de medida"
          value={module.unit}
          onChange={(unit) => updateModule(module.id, { unit })}
          options={UNIT_OPTIONS}
        />
      </Section>
      <Separator />

      <Section title="Cálculo en vivo">
        <dl className="flex flex-col gap-2.5 rounded-lg border bg-muted/50 p-3" aria-live="polite">
          <CalcRow label="Sin impuestos nacionales" hint={`Regular ÷ ${formatNumber(1 + vatPct / 100)}`} value={formatARS(withoutTaxes)} strong />
          <CalcRow label={`Precio regular por ${perUnit.unit}`} value={formatARS(perUnit.value)} />
          <Separator />
          <CalcRow label="Ahorro" value={discount > 0 ? `${discount}% · ${formatARS(module.regularPrice - module.promoPrice)}` : '—'} />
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

function LegalTextField() {
  const { doc, updateDocument } = useEditor()
  const field = useRef<HTMLTextAreaElement>(null)
  const template = getLegalTemplate(doc)
  const resolvedText = renderLegalText(template, getValidityLabel(doc))

  function insertValidity() {
    const input = field.current
    if (!input) return
    const { selectionStart, selectionEnd } = input
    const before = template.slice(0, selectionStart)
    const after = template.slice(selectionEnd)
    const prefix = before && /[\p{L}\p{N}_]$/u.test(before) ? ' ' : ''
    const suffix = /^[\p{L}\p{N}_]/u.test(after) ? ' ' : ''
    const insert = prefix + VALIDITY_TOKEN + suffix
    updateDocument({ legalTemplate: before + insert + after })
    requestAnimationFrame(() => {
      input.focus()
      input.setSelectionRange(selectionStart + insert.length, selectionStart + insert.length)
    })
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="legal-text" className="text-xs text-muted-foreground">Texto legal</Label>
        <Button
          type="button"
          size="xs"
          variant="secondary"
          aria-label="Insertar vigencia"
          className="rounded-full"
          onClick={insertValidity}
        >
          {VALIDITY_TOKEN}
        </Button>
      </div>
      <Textarea
        ref={field}
        id="legal-text"
        rows={4}
        aria-describedby="legal-text-hint"
        value={template}
        onChange={(e) => updateDocument({ legalTemplate: e.target.value }, 'legalTemplate')}
      />
      <p id="legal-text-hint" className="text-xs text-muted-foreground">
        Mové {VALIDITY_TOKEN} dentro del texto para cambiar dónde aparece la fecha.
      </p>
      {resolvedText && (
        <div className="rounded-md bg-muted p-2 text-xs">
          <p className="mb-1 font-medium">Vista previa del pie</p>
          <p className="whitespace-pre-line text-muted-foreground">{resolvedText}</p>
        </div>
      )}
    </div>
  )
}

function DocumentProperties() {
  const { doc, updateDocument, setTheme } = useEditor()
  const { textFormat } = doc
  const pageStyle = resolvePageStyle(doc.pageStyle)
  const setTextFormat = (patch: Partial<FlyerTextFormat>) =>
    updateDocument({ textFormat: { ...textFormat, ...patch } })

  return (
    <>
      <div className="flex flex-col items-center gap-2 p-panel py-8 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-muted">
          <MousePointerClick className="size-5 text-muted-foreground" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium">Ningún módulo seleccionado</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Hacé clic en un módulo del lienzo para editar sus precios.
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
        <LegalTextField />
      </Section>
      <Separator />
      <Section title="Formato de texto y precios">
        <PropertySelect<FlyerPriceFormat>
          label="Importes del folleto"
          value={doc.priceFormat ?? 'standard'}
          options={[
            { value: 'standard', label: 'Habitual' },
            { value: 'compact', label: 'Sin separador de miles ni centavos en cero' },
          ]}
          onChange={(priceFormat) => updateDocument({ priceFormat })}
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
          value={textFormat.abbreviate ? 'short' : 'full'}
          options={[
            { value: 'short', label: 'Abreviados' },
            { value: 'full', label: 'Nombres completos' },
          ]}
          onChange={(value) => setTextFormat({ abbreviate: value === 'short' })}
        />
        <PropertySelect<FlyerTextFormat['separator']>
          label="Separador del varietal"
          value={textFormat.separator}
          options={[
            { value: 'comma', label: 'Coma (,)' },
            { value: 'dash', label: 'Raya (—)' },
          ]}
          onChange={(separator) => setTextFormat({ separator })}
        />
      </Section>
      <Separator />
      <Section title="Diseño del folleto">
        <PropertySelect<FlyerPageStyle | 'imprecionante'>
          label="Estilo de página"
          value={pageStyle}
          options={[
            { value: 'basic', label: PAGE_STYLES.basic.label },
            { value: 'imprecionante', label: 'Imprecionante · Próximamente', disabled: true },
          ]}
          onChange={(value) => {
            if (value !== 'imprecionante' && value !== pageStyle) updateDocument({ pageStyle: value })
          }}
        />
        {PAGE_STYLES[pageStyle].usesPalette && (
          <div role="radiogroup" aria-label="Paleta de colores" className="grid grid-cols-3 gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.value}
                type="button"
                role="radio"
                aria-checked={doc.theme === theme.value}
                onClick={() => setTheme(theme.value)}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-lg border p-2 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                  doc.theme === theme.value ? 'border-primary bg-accent/50 text-foreground' : 'text-muted-foreground hover:bg-muted',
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
