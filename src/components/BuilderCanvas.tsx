import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { GripVertical } from 'lucide-react'
import { ElementRenderer } from './ElementRenderer'
import type { ComponentType, DataModel, LowcodeElement, SearchValues } from '../types'
import { autoScrollWhileDragging } from '../utils/autoScroll'
import { filterRecords } from '../utils/modelData'

type BuilderCanvasProps = {
  elements: LowcodeElement[]
  model: DataModel
  selectedId: string
  onSelect: (id: string) => void
  onDropComponent: (type: ComponentType, insertIndex: number) => void
  onDropIntoSlot: (parentId: string, type: ComponentType, insertIndex: number) => void
  onSortComponent: (activeId: string, overId: string) => void
  onSortInSlot: (parentId: string, activeId: string, overId: string) => void
}

type DragState = {
  activeId: string
  activeIndex: number
  overId: string | null
  overIndex: number
}

const emptySearch: SearchValues = {}

export function BuilderCanvas({
  elements,
  model,
  selectedId,
  onSelect,
  onDropComponent,
  onDropIntoSlot,
  onSortComponent,
  onSortInSlot,
}: BuilderCanvasProps) {
  const canvasRef = useRef<HTMLElement | null>(null)
  const latestPointerYRef = useRef<number | null>(null)
  const rows = useMemo(() => filterRecords(model, emptySearch), [model])
  const [dragState, setDragState] = useState<DragState | null>(null)

  useEffect(() => {
    if (!dragState) return

    const handlePointerMove = (event: globalThis.PointerEvent | MouseEvent) => {
      latestPointerYRef.current = event.clientY
      autoScrollWhileDragging(event.clientY)
      const over = getOverNode(canvasRef.current, event.clientY, dragState.activeId)
      setDragState((current) =>
        current
          ? {
              ...current,
              overId: over?.id ?? null,
              overIndex: over?.index ?? -1,
            }
          : current,
      )
    }

    let finished = false
    const handlePointerUp = (event: globalThis.PointerEvent | MouseEvent) => {
      if (finished) return
      finished = true
      const finalOver = getOverNode(canvasRef.current, event.clientY, dragState.activeId)
      const overId = finalOver?.id ?? dragState.overId
      if (overId && dragState.activeId !== overId) {
        onSortComponent(dragState.activeId, overId)
      }
      setDragState(null)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('mousemove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp, { once: true })
    window.addEventListener('mouseup', handlePointerUp, { once: true })
    const scrollTimer = window.setInterval(() => {
      if (latestPointerYRef.current !== null) {
        autoScrollWhileDragging(latestPointerYRef.current)
      }
    }, 48)
    document.body.classList.add('is-sorting-canvas')

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('mousemove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('mouseup', handlePointerUp)
      window.clearInterval(scrollTimer)
      latestPointerYRef.current = null
      document.body.classList.remove('is-sorting-canvas')
    }
  }, [dragState, onSortComponent])

  return (
    <section
      className="canvas-shell"
      ref={canvasRef}
      onDragOver={(event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'copy'
      }}
      onDrop={(event) => {
        event.preventDefault()
        const type = event.dataTransfer.getData('component/type') as ComponentType
        if (type === 'textInput' || type === 'selectInput') return
        if (!type) return
        onDropComponent(type, getInsertIndex(event.currentTarget, event.clientY))
      }}
    >
      {elements.length === 0 && (
        <div className="canvas-empty">从左侧拖拽布局组件到画布，筛选控件请拖入表单容器插槽</div>
      )}
      {elements.map((element, index) => (
        <CanvasNode
          dragState={dragState}
          element={element}
          indicator={getIndicator(element.id, dragState)}
          key={element.id}
          model={model}
          rows={rows}
          selectedId={selectedId}
          onDropIntoSlot={onDropIntoSlot}
          onSelect={onSelect}
          onSortInSlot={onSortInSlot}
          onStartSort={(event) => {
            event.preventDefault()
            event.stopPropagation()
            latestPointerYRef.current = event.clientY
            onSelect(element.id)
            setDragState({
              activeId: element.id,
              activeIndex: index,
              overId: null,
              overIndex: -1,
            })
          }}
        />
      ))}
    </section>
  )
}

type CanvasNodeProps = {
  dragState: DragState | null
  element: LowcodeElement
  indicator: 'before' | 'after' | null
  model: DataModel
  rows: ReturnType<typeof filterRecords>
  selectedId: string
  onSelect: (id: string) => void
  onStartSort: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onDropIntoSlot: (parentId: string, type: ComponentType, insertIndex: number) => void
  onSortInSlot: (parentId: string, activeId: string, overId: string) => void
}

function CanvasNode({
  dragState,
  element,
  indicator,
  model,
  rows,
  selectedId,
  onSelect,
  onStartSort,
  onDropIntoSlot,
  onSortInSlot,
}: CanvasNodeProps) {
  const isDragging = dragState?.activeId === element.id

  return (
    <div
      className={[
        'canvas-node',
        selectedId === element.id ? 'is-selected' : '',
        isDragging ? 'is-dragging' : '',
        indicator ? `drop-${indicator}` : '',
      ].filter(Boolean).join(' ')}
      data-canvas-node="true"
      data-node-id={element.id}
      onClick={() => onSelect(element.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onSelect(element.id)
      }}
      role="button"
      tabIndex={0}
    >
      <button
        className="canvas-drag-handle"
        title="拖动调整位置"
        type="button"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={onStartSort}
      >
        <GripVertical size={16} />
      </button>
      <ElementRenderer
        allRows={model.records}
        element={element}
        model={model}
        rows={rows}
        searchValues={emptySearch}
        selectedId={selectedId}
        onDropIntoSlot={onDropIntoSlot}
        onSelect={onSelect}
        onSortInSlot={onSortInSlot}
      />
      {dragState && indicator && (
        <span className={`drop-indicator drop-indicator-${indicator}`}>释放到这里</span>
      )}
    </div>
  )
}

function getIndicator(id: string, dragState: DragState | null): 'before' | 'after' | null {
  if (!dragState?.overId || id !== dragState.overId || dragState.activeIndex === dragState.overIndex) {
    return null
  }

  return dragState.activeIndex < dragState.overIndex ? 'after' : 'before'
}

function getOverNode(
  container: HTMLElement | null,
  clientY: number,
  activeId: string,
): { id: string; index: number } | null {
  if (!container) return null
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-canvas-node="true"]'))
  const visibleNodes = nodes.filter((node) => node.dataset.nodeId !== activeId)
  const index = visibleNodes.findIndex((node) => {
    const rect = node.getBoundingClientRect()
    return clientY < rect.top + rect.height / 2
  })
  const target = index === -1 ? visibleNodes.at(-1) : visibleNodes[index]
  if (!target?.dataset.nodeId) return null

  return {
    id: target.dataset.nodeId,
    index: nodes.findIndex((node) => node.dataset.nodeId === target.dataset.nodeId),
  }
}

function getInsertIndex(container: HTMLElement, clientY: number): number {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-canvas-node="true"]'))
  const index = nodes.findIndex((node) => {
    const rect = node.getBoundingClientRect()
    return clientY < rect.top + rect.height / 2
  })

  return index === -1 ? nodes.length : index
}
