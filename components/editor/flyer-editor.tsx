'use client'

import { useEffect } from 'react'
import { EditorProvider, useEditor } from '@/lib/flyer/store'
import { EditorCanvas } from './editor-canvas'
import { LeftPanel } from './left-panel'
import { PropertiesPanel } from './properties-panel'
import { TopBar } from './top-bar'

function KeyboardShortcuts() {
  const { undo, redo, selectedModuleId, deleteModule, selectModule } = useEditor()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.defaultPrevented || target?.closest('[role="dialog"][aria-modal="true"]')) return
      const typing = target?.closest('input, textarea, [contenteditable="true"]')
      const mod = event.metaKey || event.ctrlKey

      if (mod && event.key.toLowerCase() === 'z' && !typing) {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      } else if (mod && event.key.toLowerCase() === 'y' && !typing) {
        event.preventDefault()
        redo()
      } else if ((event.key === 'Delete' || event.key === 'Backspace') && selectedModuleId && !typing) {
        event.preventDefault()
        deleteModule(selectedModuleId)
      } else if (event.key === 'Escape' && !typing) {
        selectModule(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undo, redo, selectedModuleId, deleteModule, selectModule])

  return null
}

export function FlyerEditor() {
  return (
    <EditorProvider>
      <KeyboardShortcuts />
      <div className="flex h-dvh flex-col overflow-hidden print:h-auto print:overflow-visible">
        <TopBar />
        <div className="flex min-h-0 flex-1 print:block">
          <LeftPanel />
          <EditorCanvas />
          <PropertiesPanel />
        </div>
      </div>
    </EditorProvider>
  )
}
