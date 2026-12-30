'use client'

import { zipSync } from 'fflate'
import { toBlob } from 'html-to-image'
import { isAllPages } from './export-pages'

/** A4 at 794 × 1123 CSS px exported at 3× (~288 DPI) for a crisp, high-resolution PNG. */
export const PNG_EXPORT_PIXEL_RATIO = 3

function waitForPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function documentSlug(documentName: string) {
  const slug = documentName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug || 'folleto'
}

export async function renderPageToPng(element: HTMLElement, isCancelled: () => boolean) {
  await document.fonts.ready
  if (isCancelled()) return
  await Promise.all(Array.from(element.querySelectorAll('img'), (image) => image.decode()))
  if (isCancelled()) return
  await waitForPaint()
  if (isCancelled()) return

  const blob = await toBlob(element, {
    width: element.offsetWidth,
    height: element.offsetHeight,
    pixelRatio: PNG_EXPORT_PIXEL_RATIO,
    cacheBust: true,
    backgroundColor: getComputedStyle(element).backgroundColor,
  })
  if (isCancelled()) return

  if (!blob) throw new Error('No se pudo generar la imagen PNG')
  return blob
}

export async function downloadPngPages(
  images: Blob[],
  documentName: string,
  pageNumbers: number[],
  totalPages: number,
  isCancelled: () => boolean,
) {
  if (images.length === 0 || images.length !== pageNumbers.length) {
    throw new Error('No hay páginas para exportar')
  }
  const slug = documentSlug(documentName)
  if (images.length === 1) {
    if (!isCancelled()) triggerDownload(images[0], `${slug}-pagina-${pageNumbers[0]}.png`)
    return
  }

  const entries: Record<string, Uint8Array> = {}
  for (const [index, image] of images.entries()) {
    if (isCancelled()) return
    entries[`${slug}-pagina-${pageNumbers[index]}.png`] = new Uint8Array(await image.arrayBuffer())
  }
  if (isCancelled()) return
  const zip = zipSync(entries, { level: 0 })
  const suffix = isAllPages(pageNumbers, totalPages)
    ? ''
    : `-${pageNumbers[0]}-${pageNumbers[pageNumbers.length - 1]}`
  triggerDownload(new Blob([Uint8Array.from(zip)], { type: 'application/zip' }), `${slug}-paginas${suffix}.zip`)
}
