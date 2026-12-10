'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ModulesTab } from './modules-tab'
import { PagesTab } from './pages-tab'
import { ProductsTab } from './products-tab'

export function LeftPanel() {
  return (
    <aside aria-label="Recursos" className="flex w-72 shrink-0 flex-col border-r bg-card print:hidden">
      <Tabs defaultValue="productos" className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="border-b p-3">
          <TabsList className="w-full">
            <TabsTrigger value="paginas">Páginas</TabsTrigger>
            <TabsTrigger value="productos">Productos</TabsTrigger>
            <TabsTrigger value="modulos">Módulos</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="paginas" className="min-h-0 flex-1 overflow-y-auto">
          <PagesTab />
        </TabsContent>
        <TabsContent value="productos" className="min-h-0 flex-1 overflow-y-auto">
          <ProductsTab />
        </TabsContent>
        <TabsContent value="modulos" className="min-h-0 flex-1 overflow-y-auto">
          <ModulesTab />
        </TabsContent>
      </Tabs>
    </aside>
  )
}
