'use client'

import { documentSlug, triggerDownload } from './export-png'

/** A4 portrait in PostScript points (210 × 297 mm). */
export const PDF_PAGE_WIDTH = 595.28
export const PDF_PAGE_HEIGHT = 841.89

export async function downloadPdfPages(images: Blob[], documentName: string, isCancelled: () => boolean) {
  if (images.length === 0) throw new Error('No hay páginas para exportar')

  const { PDFDocument } = await import('pdf-lib')
  const pdf = await PDFDocument.create()
  pdf.setTitle(documentName)
  pdf.setCreator('Maquetador de folletos')

  for (const image of images) {
    if (isCancelled()) return
    const png = await pdf.embedPng(await image.arrayBuffer())
    const page = pdf.addPage([PDF_PAGE_WIDTH, PDF_PAGE_HEIGHT])
    page.drawImage(png, {
      x: 0,
      y: 0,
      width: PDF_PAGE_WIDTH,
      height: PDF_PAGE_HEIGHT,
    })
  }
  if (isCancelled()) return

  const bytes = await pdf.save()
  if (isCancelled()) return
  triggerDownload(new Blob([Uint8Array.from(bytes)], { type: 'application/pdf' }), `${documentSlug(documentName)}.pdf`)
}
