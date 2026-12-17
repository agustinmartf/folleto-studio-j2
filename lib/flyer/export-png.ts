'use client'

import { toBlob } from 'html-to-image'

/** A4 at 794 × 1123 CSS px exported at 3× (~288 DPI) for a crisp, high-resolution PNG. */
export const PNG_EXPORT_PIXEL_RATIO = 3

function waitForImages(root: HTMLElement) {
  const images = Array.from(root.querySelectorAll('img'))
  return Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve) => {
          if (image.complete && image.naturalWidth > 0) {
            resolve()
            return
          }
          const done = () => {
            image.removeEventListener('load', done)
            image.removeEventListener('error', done)
            resolve()
          }
          image.addEventListener('load', done)
          image.addEventListener('error', done)
          if (image.complete) done()
        }),
    ),
  )
}

function waitForPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

function triggerDownload(blob: Blob, filename: string) {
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

export function pngFilename(documentName: string, pageNumber: number) {
  const slug = documentName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return `${slug || 'folleto'}-pagina-${pageNumber}.png`
}

export async function exportPageToPng(element: HTMLElement, filename: string, isCancelled: () => boolean = () => false) {
  await document.fonts.ready
  if (isCancelled()) return
  await waitForImages(element)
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
  triggerDownload(blob, filename)
}
