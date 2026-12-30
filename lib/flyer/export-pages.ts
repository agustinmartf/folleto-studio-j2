export interface PageRangeResult {
  pages: number[]
  error: string | null
}

/** Parses a single page ("2") or an inclusive range ("1-3") into 1-based page numbers. */
export function resolvePageRange(input: string, totalPages: number): PageRangeResult {
  const normalized = input.trim().replace(/[–—]/g, '-')
  if (!normalized) {
    return { pages: [], error: 'Escribí una página o un rango, por ejemplo 1-3.' }
  }

  const match = normalized.match(/^(\d+)(?:\s*-\s*(\d+))?$/)
  if (!match) {
    return { pages: [], error: 'Usá el formato 1-3 o una página sola, por ejemplo 2.' }
  }

  const start = Number(match[1])
  const end = match[2] === undefined ? start : Number(match[2])
  if (start > end) {
    return { pages: [], error: 'La página inicial no puede ser mayor que la final.' }
  }
  if (start < 1 || end > totalPages) {
    return { pages: [], error: `Las páginas van de 1 a ${totalPages}.` }
  }

  return {
    pages: Array.from({ length: end - start + 1 }, (_, index) => start + index),
    error: null,
  }
}

export function isAllPages(pageNumbers: number[], totalPages: number) {
  return (
    totalPages > 0 &&
    pageNumbers.length === totalPages &&
    pageNumbers[0] === 1 &&
    pageNumbers[pageNumbers.length - 1] === totalPages
  )
}

export function pageRangeSuffix(pageNumbers: number[]) {
  if (pageNumbers.length === 1) return `-pagina-${pageNumbers[0]}`
  return `-paginas-${pageNumbers[0]}-${pageNumbers[pageNumbers.length - 1]}`
}
