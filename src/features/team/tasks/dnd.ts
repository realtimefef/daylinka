import { useState, type DragEvent } from 'react'

const MIME = 'application/x-kairo-task'

export function taskDragProps(id: string, onDragging?: (id: string | null) => void) {
  return {
    draggable: true,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.setData(MIME, id)
      e.dataTransfer.setData('text/plain', id)
      e.dataTransfer.effectAllowed = 'move'
      onDragging?.(id)
    },
    onDragEnd: () => onDragging?.(null),
  }
}

/** Native drag-and-drop target for task cards. */
export function useTaskDrop(onDrop: (taskId: string) => void) {
  const [over, setOver] = useState(false)
  const props = {
    onDragOver: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes(MIME)) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      if (!over) setOver(true)
    },
    onDragLeave: (e: DragEvent) => {
      const next = e.relatedTarget as Node | null
      if (!next || !(e.currentTarget as Node).contains(next)) setOver(false)
    },
    onDrop: (e: DragEvent) => {
      const id = e.dataTransfer.getData(MIME)
      setOver(false)
      if (!id) return
      e.preventDefault()
      onDrop(id)
    },
  }
  return [over, props] as const
}
