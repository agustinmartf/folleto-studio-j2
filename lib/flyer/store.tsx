'use client'

import { createContext, useCallback, useContext, useMemo, useReducer, useState, type ReactNode } from 'react'
import { PRODUCTS } from './catalog'
import { createId, emptyModule, INITIAL_DOCUMENT, moduleFromProduct } from './data'
import { canPlace, findFreeSlot } from './grid'
import type { DragPayload, FlyerDocument, FlyerModule, ModuleSize } from './types'

type DocumentPatch = Partial<Pick<FlyerDocument, 'name' | 'storeName' | 'validityRange' | 'textFormat' | 'theme' | 'pageStyle' | 'priceFormat' | 'legalTemplate'>>

type DocAction =
  | { type: 'addModule'; module: FlyerModule }
  | { type: 'updateModule'; id: string; patch: Partial<FlyerModule>; coalesceKey?: string }
  | { type: 'deleteModule'; id: string }
  | { type: 'addPage'; afterId?: string; id: string }
  | { type: 'duplicatePage'; id: string; newId: string }
  | { type: 'deletePage'; id: string }
  | { type: 'updateDocument'; patch: DocumentPatch; coalesceKey?: string }

type HistoryAction =
  | DocAction
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'revertDocument'; patch: DocumentPatch; coalesceKey?: string }

interface HistoryState {
  past: FlyerDocument[]
  present: FlyerDocument
  future: FlyerDocument[]
  lastKey: string | null
}

const HISTORY_LIMIT = 100

function applyDoc(doc: FlyerDocument, action: DocAction): FlyerDocument {
  switch (action.type) {
    case 'addModule':
      return { ...doc, modules: [...doc.modules, action.module] }
    case 'updateModule':
      return {
        ...doc,
        modules: doc.modules.map((m) => (m.id === action.id ? { ...m, ...action.patch } : m)),
      }
    case 'deleteModule':
      return { ...doc, modules: doc.modules.filter((m) => m.id !== action.id) }
    case 'addPage': {
      const index = action.afterId ? doc.pages.findIndex((p) => p.id === action.afterId) : -1
      const pages = [...doc.pages]
      pages.splice(index === -1 ? pages.length : index + 1, 0, { id: action.id })
      return { ...doc, pages }
    }
    case 'duplicatePage': {
      const index = doc.pages.findIndex((p) => p.id === action.id)
      const pages = [...doc.pages]
      pages.splice(index + 1, 0, { id: action.newId })
      const copies = doc.modules
        .filter((m) => m.pageId === action.id)
        .map((m) => ({ ...m, id: createId('m'), pageId: action.newId }))
      return { ...doc, pages, modules: [...doc.modules, ...copies] }
    }
    case 'deletePage':
      if (doc.pages.length <= 1) return doc
      return {
        ...doc,
        pages: doc.pages.filter((p) => p.id !== action.id),
        modules: doc.modules.filter((m) => m.pageId !== action.id),
      }
    case 'updateDocument':
      return { ...doc, ...action.patch }
  }
}

function sameDocumentPatch(doc: FlyerDocument, patch: DocumentPatch) {
  return (Object.keys(patch) as (keyof DocumentPatch)[]).every((key) => {
    const current = doc[key]
    const next = patch[key]
    if (current && next && typeof current === 'object' && typeof next === 'object') {
      return JSON.stringify(current) === JSON.stringify(next)
    }
    return current === next
  })
}

function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  if (action.type === 'undo') {
    if (state.past.length === 0) return state
    const previous = state.past[state.past.length - 1]
    return {
      past: state.past.slice(0, -1),
      present: previous,
      future: [state.present, ...state.future],
      lastKey: null,
    }
  }
  if (action.type === 'redo') {
    if (state.future.length === 0) return state
    const [next, ...rest] = state.future
    return { past: [...state.past, state.present], present: next, future: rest, lastKey: null }
  }
  if (action.type === 'revertDocument') {
    if (action.coalesceKey && action.coalesceKey === state.lastKey && state.past.length > 0) {
      return {
        past: state.past.slice(0, -1),
        present: state.past[state.past.length - 1],
        future: [],
        lastKey: null,
      }
    }
    if (sameDocumentPatch(state.present, action.patch)) return state
    const next = applyDoc(state.present, { type: 'updateDocument', patch: action.patch })
    if (next === state.present) return state
    return {
      past: [...state.past, state.present].slice(-HISTORY_LIMIT),
      present: next,
      future: [],
      lastKey: null,
    }
  }

  const next = applyDoc(state.present, action)
  if (next === state.present) return state

  const key = 'coalesceKey' in action && action.coalesceKey ? action.coalesceKey : null
  if (key && key === state.lastKey) {
    return { ...state, present: next, future: [] }
  }
  return {
    past: [...state.past, state.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
    lastKey: key,
  }
}

interface EditorContextValue {
  doc: FlyerDocument
  canUndo: boolean
  canRedo: boolean
  undo: () => void
  redo: () => void
  selectedModuleId: string | null
  selectedModule: FlyerModule | null
  selectModule: (id: string | null) => void
  activePageId: string
  setActivePageId: (id: string) => void
  zoom: number
  setZoom: (zoom: number) => void
  drag: DragPayload | null
  setDrag: (drag: DragPayload | null) => void
  addProduct: (productId: string, target?: { pageId: string; col: number; row: number }) => boolean
  addTemplate: (size: ModuleSize, target?: { pageId: string; col: number; row: number }) => boolean
  assignProduct: (moduleId: string, productId: string) => void
  moveModule: (moduleId: string, target: { pageId: string; col: number; row: number }) => boolean
  resizeModule: (moduleId: string, size: ModuleSize) => boolean
  updateModule: (id: string, patch: Partial<FlyerModule>, field?: string) => void
  deleteModule: (id: string) => void
  duplicateModule: (id: string) => boolean
  addPage: () => void
  duplicatePage: (id: string) => void
  deletePage: (id: string) => void
  updateDocument: (patch: DocumentPatch, field?: string) => void
  revertDocument: (patch: DocumentPatch, field?: string) => void
}

const EditorContext = createContext<EditorContextValue | null>(null)

export function EditorProvider({ children }: { children: ReactNode }) {
  const [history, dispatch] = useReducer(historyReducer, {
    past: [],
    present: INITIAL_DOCUMENT,
    future: [],
    lastKey: null,
  })
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>('m-1')
  const [activePageId, setActivePageId] = useState(INITIAL_DOCUMENT.pages[0].id)
  const [zoom, setZoom] = useState(0.75)
  const [drag, setDrag] = useState<DragPayload | null>(null)

  const doc = history.present
  const selectedModule = doc.modules.find((m) => m.id === selectedModuleId) ?? null
  const resolvedActivePage = doc.pages.some((p) => p.id === activePageId) ? activePageId : doc.pages[0].id

  const selectModule = useCallback(
    (id: string | null) => {
      setSelectedModuleId(id)
      const target = id ? doc.modules.find((m) => m.id === id) : null
      if (target) setActivePageId(target.pageId)
    },
    [doc.modules],
  )

  const placeOrFail = useCallback(
    (size: ModuleSize, target?: { pageId: string; col: number; row: number }) => {
      if (target) {
        return canPlace(doc.modules, target.pageId, target.col, target.row, size) ? target : null
      }
      const slot = findFreeSlot(doc.modules, resolvedActivePage, size)
      if (slot) return { pageId: resolvedActivePage, ...slot }
      for (const page of doc.pages) {
        const fallback = findFreeSlot(doc.modules, page.id, size)
        if (fallback) return { pageId: page.id, ...fallback }
      }
      return null
    },
    [doc.modules, doc.pages, resolvedActivePage],
  )

  const value = useMemo<EditorContextValue>(() => {
    const addModule = (module: FlyerModule) => {
      dispatch({ type: 'addModule', module })
      setSelectedModuleId(module.id)
      setActivePageId(module.pageId)
    }

    return {
      doc,
      canUndo: history.past.length > 0,
      canRedo: history.future.length > 0,
      undo: () => dispatch({ type: 'undo' }),
      redo: () => dispatch({ type: 'redo' }),
      selectedModuleId: selectedModule?.id ?? null,
      selectedModule,
      selectModule,
      activePageId: resolvedActivePage,
      setActivePageId,
      zoom,
      setZoom,
      drag,
      setDrag,
      addProduct: (productId, target) => {
        const product = PRODUCTS.find((p) => p.id === productId)
        const placement = product ? placeOrFail('1x1', target) : null
        if (!product || !placement) return false
        addModule(moduleFromProduct(product, { ...placement, size: '1x1' }))
        return true
      },
      addTemplate: (size, target) => {
        const placement = placeOrFail(size, target)
        if (!placement) return false
        addModule(emptyModule({ ...placement, size }))
        return true
      },
      assignProduct: (moduleId, productId) => {
        const product = PRODUCTS.find((p) => p.id === productId)
        const module = doc.modules.find((m) => m.id === moduleId)
        if (!product || !module) return
        const { id, pageId, col, row, size } = module
        const fresh = moduleFromProduct(product, { pageId, col, row, size })
        dispatch({ type: 'updateModule', id, patch: { ...fresh, id, title: undefined, description: undefined } })
        setSelectedModuleId(id)
      },
      moveModule: (moduleId, target) => {
        const module = doc.modules.find((m) => m.id === moduleId)
        if (!module) return false
        if (!canPlace(doc.modules, target.pageId, target.col, target.row, module.size, moduleId)) return false
        dispatch({ type: 'updateModule', id: moduleId, patch: target })
        setSelectedModuleId(moduleId)
        setActivePageId(target.pageId)
        return true
      },
      resizeModule: (moduleId, size) => {
        const module = doc.modules.find((m) => m.id === moduleId)
        if (!module || module.size === size) return false
        if (canPlace(doc.modules, module.pageId, module.col, module.row, size, moduleId)) {
          dispatch({ type: 'updateModule', id: moduleId, patch: { size } })
          return true
        }
        const slot = findFreeSlot(doc.modules, module.pageId, size, moduleId)
        if (!slot) return false
        dispatch({ type: 'updateModule', id: moduleId, patch: { size, ...slot } })
        return true
      },
      updateModule: (id, patch, field) =>
        dispatch({ type: 'updateModule', id, patch, coalesceKey: field ? `${id}:${field}` : undefined }),
      deleteModule: (id) => {
        dispatch({ type: 'deleteModule', id })
        setSelectedModuleId((current) => (current === id ? null : current))
      },
      duplicateModule: (id) => {
        const module = doc.modules.find((m) => m.id === id)
        if (!module) return false
        const placement = placeOrFail(module.size)
        if (!placement) return false
        addModule({ ...module, ...placement, id: createId('m') })
        return true
      },
      addPage: () => {
        const id = createId('page')
        dispatch({ type: 'addPage', afterId: resolvedActivePage, id })
        setActivePageId(id)
        setSelectedModuleId(null)
      },
      duplicatePage: (pageId) => {
        const newId = createId('page')
        dispatch({ type: 'duplicatePage', id: pageId, newId })
        setActivePageId(newId)
      },
      deletePage: (pageId) => {
        dispatch({ type: 'deletePage', id: pageId })
        if (selectedModule?.pageId === pageId) setSelectedModuleId(null)
      },
      updateDocument: (patch, field) =>
        dispatch({ type: 'updateDocument', patch, coalesceKey: field ? `doc:${field}` : undefined }),
      revertDocument: (patch, field) =>
        dispatch({ type: 'revertDocument', patch, coalesceKey: field ? `doc:${field}` : undefined }),
    }
  }, [doc, history.past.length, history.future.length, selectedModule, selectModule, resolvedActivePage, zoom, drag, placeOrFail])

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
}

export function useEditor() {
  const ctx = useContext(EditorContext)
  if (!ctx) throw new Error('useEditor must be used within EditorProvider')
  return ctx
}
