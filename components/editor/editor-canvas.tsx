'use client'

import { FlyerPage } from '@/components/flyer/flyer-page'
import { useEditor } from '@/lib/flyer/store'

export function EditorCanvas() {
  const { doc, selectModule } = useEditor()

  return (
    <main
      aria-label="Lienzo del folleto"
      onClick={(event) => {
        if (event.target === event.currentTarget) selectModule(null)
      }}
      className="min-w-0 flex-1 overflow-auto bg-canvas print:overflow-visible print:bg-transparent"
    >
      <div
        data-flyer-theme={doc.theme}
        onClick={(event) => {
          if (event.target === event.currentTarget) selectModule(null)
        }}
        className="mx-auto flex w-max flex-col items-center gap-8 p-10 print:gap-0 print:p-0"
      >
        {doc.pages.map((page, index) => (
          <section key={page.id} id={`flyer-${page.id}`} className="flex flex-col gap-2 scroll-mt-6">
            <p className="text-xs font-medium text-muted-foreground print:hidden">
              {`Página ${index + 1} · A4 vertical · 210 × 297 mm`}
            </p>
            <FlyerPage pageId={page.id} pageNumber={index + 1} totalPages={doc.pages.length} />
          </section>
        ))}
      </div>
    </main>
  )
}
