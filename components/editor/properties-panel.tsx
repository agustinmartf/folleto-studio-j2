'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'
import { Copy, ImageIcon, MousePointerClick, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { SIZE_LABELS } from '@/lib/flyer/grid'
import { discountPercent, formatARS, pricePerUnit, priceWithoutTaxes } from '@/lib/flyer/pricing'
import { useEditor } from '@/lib/flyer/store'
import type { FlyerModule, FlyerTheme, MeasureUnit, ModuleSize } from '@/lib/flyer/types'
import { formatValidity } from '@/lib/flyer/validity'
import { DateRangeField } from './date-range-field'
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

function ModuleProperties({ module }: { module: FlyerModule }) {
  const { updateModule, resizeModule, deleteModule, duplicateModule, doc } = useEditor()
  const [notice, setNotice] = useState<string | null>(null)
  const set = (patch: Partial<FlyerModule>, field: string) => updateModule(module.id, patch, field)

  const unitLabel = module.unit === 'kg' ? 'kg' : 'lt'
  const withoutTaxes = priceWithoutTaxes(module.regularPrice)
  const perUnitPromo = pricePerUnit(module.promoPrice, module.netContent)
  const perUnitRegular = pricePerUnit(module.regularPrice, module.netContent)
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
          <span className="truncate text-sm font-semibold">{module.title}</span>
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

      <Section title="Contenido">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="module-title" className="text-xs text-muted-foreground">
            Título
          </Label>
          <Input id="module-title" value={module.title} onChange={(e) => set({ title: e.target.value }, 'title')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="module-description" className="text-xs text-muted-foreground">
            Descripción
          </Label>
          <Textarea
            id="module-description"
            rows={2}
            value={module.description}
            onChange={(e) => set({ description: e.target.value }, 'description')}
            className="min-h-0 resize-none"
          />
        </div>
      </Section>
      <Separator />

      <Section title="Precio">
        <div className="grid grid-cols-2 gap-3">
          <NumberField key={`${module.id}-promo`} label="Precio promo" prefix="$" value={module.promoPrice} onChange={(v) => set({ promoPrice: v }, 'promo')} />
          <NumberField key={`${module.id}-regular`} label="Precio regular" prefix="$" value={module.regularPrice} onChange={(v) => set({ regularPrice: v }, 'regular')} />
        </div>
        {promoAboveRegular && <p className="text-xs text-destructive">El precio promo es mayor que el regular.</p>}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="module-legend" className="text-xs text-muted-foreground">
            Leyenda
          </Label>
          <Input
            id="module-legend"
            value={module.legend}
            placeholder="Ej.: llevando 2, c/u"
            onChange={(e) => set({ legend: e.target.value }, 'legend')}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <NumberField key={`${module.id}-stock`} label="Stock mínimo" suffix="u." integer value={module.stock} onChange={(v) => set({ stock: v }, 'stock')} />
          <NumberField
            key={`${module.id}-content`}
            label="Contenido neto"
            suffix={unitLabel}
            min={0.001}
            value={module.netContent}
            onChange={(v) => set({ netContent: v }, 'content')}
          />
        </div>
        <Segmented<MeasureUnit>
          label="Unidad de medida"
          value={module.unit}
          onChange={(unit) => set({ unit }, 'unit')}
          options={[
            { value: 'kg', label: 'Kilogramo (kg)' },
            { value: 'lt', label: 'Litro (lt)' },
          ]}
        />
      </Section>
      <Separator />

      <Section title="Cálculo en vivo">
        <dl className="flex flex-col gap-2.5 rounded-lg border bg-muted/50 p-3" aria-live="polite">
          <CalcRow label="Sin impuestos nacionales" hint="Regular ÷ 1,21" value={formatARS(withoutTaxes)} strong />
          <CalcRow label={`Precio promo por ${unitLabel}`} value={formatARS(perUnitPromo)} strong />
          <CalcRow label={`Precio regular por ${unitLabel}`} value={formatARS(perUnitRegular)} />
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

function DocumentProperties() {
  const { doc, updateDocument, setTheme } = useEditor()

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
        <DateRangeField
          id="validity"
          label="Vigencia"
          from={doc.validFrom}
          to={doc.validTo}
          onChange={({ from, to }) => updateDocument({ validFrom: from, validTo: to }, 'validity')}
        />
        <p className="text-xs leading-relaxed text-muted-foreground">{formatValidity(doc.validFrom, doc.validTo)}</p>
      </Section>
      <Separator />
      <Section title="Tema del folleto">
        <div role="radiogroup" aria-label="Tema del folleto" className="grid grid-cols-3 gap-2">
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
        <p className="text-xs leading-relaxed text-muted-foreground">
          Cada tema redefine las variables CSS del folleto (colores, radios y espaciados) en <code className="font-mono">globals.css</code>.
        </p>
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
