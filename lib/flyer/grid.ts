import type { FlyerModule, ModuleSize } from './types'

export const GRID_COLS = 3
export const GRID_ROWS = 4

export const SIZE_DIMENSIONS: Record<ModuleSize, { w: number; h: number }> = {
  '1x1': { w: 1, h: 1 },
  '2x1': { w: 2, h: 1 },
  '1x2': { w: 1, h: 2 },
}

export const SIZE_LABELS: Record<ModuleSize, string> = {
  '1x1': 'Simple',
  '2x1': 'Horizontal',
  '1x2': 'Vertical',
}

function cellsFor(col: number, row: number, size: ModuleSize) {
  const { w, h } = SIZE_DIMENSIONS[size]
  const cells: string[] = []
  for (let c = col; c < col + w; c++) {
    for (let r = row; r < row + h; r++) cells.push(`${c}:${r}`)
  }
  return cells
}

export function occupiedCells(modules: FlyerModule[], pageId: string, excludeId?: string) {
  const set = new Set<string>()
  for (const m of modules) {
    if (m.pageId !== pageId || m.id === excludeId) continue
    for (const cell of cellsFor(m.col, m.row, m.size)) set.add(cell)
  }
  return set
}

export function canPlace(
  modules: FlyerModule[],
  pageId: string,
  col: number,
  row: number,
  size: ModuleSize,
  excludeId?: string,
) {
  const { w, h } = SIZE_DIMENSIONS[size]
  if (col < 0 || row < 0 || col + w > GRID_COLS || row + h > GRID_ROWS) return false
  const occupied = occupiedCells(modules, pageId, excludeId)
  return cellsFor(col, row, size).every((cell) => !occupied.has(cell))
}

export function findFreeSlot(
  modules: FlyerModule[],
  pageId: string,
  size: ModuleSize,
  excludeId?: string,
) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      if (canPlace(modules, pageId, col, row, size, excludeId)) return { col, row }
    }
  }
  return null
}
