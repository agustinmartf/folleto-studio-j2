'use client'

import { useId, useMemo, useState } from 'react'
import Image from 'next/image'
import { Check, GripVertical, Search, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PRODUCTS } from '@/lib/flyer/catalog'
import { formatARS } from '@/lib/flyer/pricing'
import { productDescription, productTitle } from '@/lib/flyer/product-text'
import { useEditor } from '@/lib/flyer/store'

const ALL = 'all'

function FilterCombobox({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  const selected = options.find((option) => option.value === value) ?? options[0]
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Label htmlFor={id} className="text-xs text-muted-foreground">{label}</Label>
      <Combobox
        items={options}
        value={selected}
        autoHighlight
        onValueChange={(next) => {
          if (next) onChange(next.value)
        }}
      >
        <ComboboxInput
          id={id}
          className="w-full min-w-0"
          onFocus={(event) => event.currentTarget.select()}
        />
        <ComboboxContent className="min-w-44">
          <ComboboxEmpty>Sin resultados</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

export function ProductsTab() {
  const { doc, setDrag } = useEditor()
  const [query, setQuery] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [category, setCategory] = useState(ALL)
  const [brand, setBrand] = useState(ALL)
  const categoryId = useId()
  const brandId = useId()
  const filtersId = useId()

  const categories = useMemo(() => {
    const available = brand === ALL ? PRODUCTS : PRODUCTS.filter((product) => product.brand === brand)
    return Array.from(new Set(available.map((product) => product.category))).sort((a, b) => a.localeCompare(b, 'es'))
  }, [brand])
  const brands = useMemo(() => {
    const available = category === ALL ? PRODUCTS : PRODUCTS.filter((product) => product.category === category)
    return Array.from(new Set(available.map((product) => product.brand))).sort((a, b) => a.localeCompare(b, 'es'))
  }, [category])
  const categoryOptions = useMemo(
    () => [{ value: ALL, label: 'Todas' }, ...categories.map((value) => ({ value, label: value }))],
    [categories],
  )
  const brandOptions = useMemo(
    () => [{ value: ALL, label: 'Todas' }, ...brands.map((value) => ({ value, label: value }))],
    [brands],
  )
  const activeFilters = (category !== ALL ? 1 : 0) + (brand !== ALL ? 1 : 0)

  function changeCategory(next: string) {
    setCategory(next)
    if (next !== ALL && brand !== ALL && !PRODUCTS.some((product) => product.category === next && product.brand === brand)) {
      setBrand(ALL)
    }
  }

  function changeBrand(next: string) {
    setBrand(next)
    if (next !== ALL && category !== ALL && !PRODUCTS.some((product) => product.category === category && product.brand === next)) {
      setCategory(ALL)
    }
  }

  const usage = useMemo(() => {
    const counts = new Map<string, number>()
    for (const m of doc.modules) if (m.productId) counts.set(m.productId, (counts.get(m.productId) ?? 0) + 1)
    return counts
  }, [doc.modules])

  const normalized = query.trim().toLowerCase()
  const products = PRODUCTS.map((product) => ({
    product,
    title: productTitle(product),
    description: productDescription(product, { ...doc.textFormat, abbreviate: true }),
  })).filter(({ product, title, description }) => {
    const matchesQuery = `${title} ${product.category} ${product.brand} ${description} ${product.ean13 ?? ''}`
      .toLowerCase()
      .includes(normalized)
    const matchesCategory = category === ALL || product.category === category
    const matchesBrand = brand === ALL || product.brand === brand
    return matchesQuery && matchesCategory && matchesBrand
  })

  function clearFilters() {
    setCategory(ALL)
    setBrand(ALL)
  }

  return (
    <div className="flex flex-col gap-3 p-panel">
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar producto, categoría o EAN"
            aria-label="Buscar productos"
            className="pl-8"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="relative shrink-0"
          aria-label={activeFilters > 0
            ? `Filtrar productos (${activeFilters} ${activeFilters === 1 ? 'filtro activo' : 'filtros activos'})`
            : 'Filtrar productos'}
          aria-expanded={filtersOpen}
          aria-controls={filtersId}
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal />
          {activeFilters > 0 && (
            <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
              {activeFilters}
            </span>
          )}
        </Button>
      </div>
      {filtersOpen && (
        <div id={filtersId} className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <FilterCombobox
              id={categoryId}
              label="Categoría"
              value={category}
              options={categoryOptions}
              onChange={changeCategory}
            />
            <FilterCombobox
              id={brandId}
              label="Marca"
              value={brand}
              options={brandOptions}
              onChange={changeBrand}
            />
          </div>
          {activeFilters > 0 && (
            <Button type="button" variant="ghost" size="sm" className="self-start" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          )}
        </div>
      )}
      <p className="text-xs text-muted-foreground">Arrastrá un producto a una celda vacía o sobre un módulo para reemplazarlo.</p>

      <ul className="flex flex-col gap-1">
        {products.map(({ product, title, description }) => {
          const count = usage.get(product.id) ?? 0
          return (
            <li
              key={product.id}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'copy'
                event.dataTransfer.setData('text/plain', product.id)
                setDrag({ kind: 'product', productId: product.id })
              }}
              onDragEnd={() => setDrag(null)}
              className="group flex cursor-grab items-center gap-2 rounded-lg border border-transparent p-1.5 hover:border-border hover:bg-muted active:cursor-grabbing"
            >
              <GripVertical className="size-3.5 shrink-0 text-muted-foreground/50" aria-hidden="true" />
              <div className="relative size-11 shrink-0 overflow-hidden rounded-md border bg-card">
                <Image src={product.imageUrl} alt="" fill sizes="44px" draggable={false} className="object-contain p-0.5" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-xs text-muted-foreground">
                  {product.category}
                  {product.promoPrice !== undefined && ` · ${formatARS(product.promoPrice)}`}
                </span>
                <span className="flex min-w-0 items-center gap-1">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{title}</span>
                  {count > 0 && (
                    <span
                      className="inline-flex shrink-0"
                      role="img"
                      aria-label={`En folleto (${count})`}
                      title={`En folleto (${count})`}
                    >
                      <Check className="size-3.5 text-primary" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="truncate text-xs text-muted-foreground" title={description}>{description}</span>
              </div>
            </li>
          )
        })}
        {products.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Sin resultados</li>}
      </ul>
    </div>
  )
}
