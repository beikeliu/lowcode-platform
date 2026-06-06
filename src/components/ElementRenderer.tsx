import { useEffect, useRef, useState } from 'react'
import type {
  ComponentType,
  DataField,
  DataModel,
  DataRecord,
  LowcodeElement,
  MetricDefinition,
  SearchValues,
} from '../types'
import { Button, Input, Select, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { GripVertical } from 'lucide-react'
import { autoScrollWhileDragging } from '../utils/autoScroll'
import { formatCurrency, toText } from '../utils/format'
import { aggregateMetric, splitKeys } from '../utils/modelData'

type ElementRendererProps = {
  element: LowcodeElement
  model: DataModel
  rows: DataRecord[]
  allRows: DataRecord[]
  searchValues: SearchValues
  interactive?: boolean
  selectedId?: string
  onSelect?: (id: string) => void
  onSearchChange?: (values: SearchValues) => void
  onDropIntoSlot?: (parentId: string, type: ComponentType, insertIndex: number) => void
  onSortInSlot?: (parentId: string, activeId: string, overId: string) => void
}

export function ElementRenderer({
  element,
  model,
  rows,
  allRows,
  searchValues,
  interactive = false,
  selectedId,
  onSelect,
  onSearchChange,
  onDropIntoSlot,
  onSortInSlot,
}: ElementRendererProps) {
  if (element.type === 'searchForm') {
    return (
      <SearchFormBlock
        element={element}
        interactive={interactive}
        model={model}
        searchValues={searchValues}
        selectedId={selectedId}
        onDropIntoSlot={onDropIntoSlot}
        onSearchChange={onSearchChange}
        onSelect={onSelect}
        onSortInSlot={onSortInSlot}
      />
    )
  }

  if (element.type === 'stats') {
    return <StatsBlock allRows={allRows} element={element} model={model} rows={rows} />
  }

  if (element.type === 'dataTable') {
    return <DataTableBlock element={element} model={model} rows={rows} />
  }

  return null
}

type SearchFormBlockProps = {
  element: LowcodeElement
  model: DataModel
  searchValues: SearchValues
  interactive: boolean
  selectedId?: string
  onSelect?: (id: string) => void
  onSearchChange?: (values: SearchValues) => void
  onDropIntoSlot?: (parentId: string, type: ComponentType, insertIndex: number) => void
  onSortInSlot?: (parentId: string, activeId: string, overId: string) => void
}

type SlotDragState = {
  activeId: string
  activeIndex: number
  overId: string | null
  overIndex: number
}

function SearchFormBlock({
  element,
  model,
  searchValues,
  interactive,
  selectedId,
  onSelect,
  onSearchChange,
  onDropIntoSlot,
  onSortInSlot,
}: SearchFormBlockProps) {
  const slotRef = useRef<HTMLDivElement | null>(null)
  const latestPointerYRef = useRef<number | null>(null)
  const children = element.children ?? []
  const canEditSlot = Boolean(onDropIntoSlot || onSortInSlot)
  const [dragState, setDragState] = useState<SlotDragState | null>(null)
  const update = (field: string, value: string) => {
    onSearchChange?.({ ...searchValues, [field]: value })
  }

  useEffect(() => {
    if (!dragState) return

    const handlePointerMove = (event: globalThis.PointerEvent | MouseEvent) => {
      latestPointerYRef.current = event.clientY
      autoScrollWhileDragging(event.clientY)
      const over = getOverSlotNode(slotRef.current, event.clientX, event.clientY, dragState.activeId)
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
      const finalOver = getOverSlotNode(slotRef.current, event.clientX, event.clientY, dragState.activeId)
      const overId = finalOver?.id ?? dragState.overId
      if (overId && dragState.activeId !== overId) {
        onSortInSlot?.(element.id, dragState.activeId, overId)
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
    document.body.classList.add('is-sorting-slot')

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('mousemove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('mouseup', handlePointerUp)
      window.clearInterval(scrollTimer)
      latestPointerYRef.current = null
      document.body.classList.remove('is-sorting-slot')
    }
  }, [dragState, element.id, onSortInSlot])

  return (
    <section className="block search-block">
      <div className="block-header">
        <h2>{toText(element.props.title)}</h2>
      </div>
      <div
        className={`form-slot ${canEditSlot ? 'is-editable' : ''}`}
        ref={slotRef}
        onDragOver={(event) => {
          if (!onDropIntoSlot) return
          event.preventDefault()
          event.dataTransfer.dropEffect = 'copy'
        }}
        onDrop={(event) => {
          if (!onDropIntoSlot) return
          event.preventDefault()
          const type = event.dataTransfer.getData('component/type') as ComponentType
          if (type === 'textInput' || type === 'selectInput') {
            onDropIntoSlot?.(element.id, type, getSlotInsertIndex(event.currentTarget, event.clientX, event.clientY))
          }
        }}
      >
        {children.map((child, index) => (
          <div
            className={[
              'slot-node',
              canEditSlot ? 'is-editable' : '',
              selectedId === child.id ? 'is-selected' : '',
              dragState?.activeId === child.id ? 'is-dragging' : '',
              getSlotIndicator(child.id, dragState) ? `drop-${getSlotIndicator(child.id, dragState)}` : '',
            ].filter(Boolean).join(' ')}
            data-slot-node="true"
            data-slot-id={child.id}
            key={child.id}
            onClick={canEditSlot
              ? (event) => {
                  event.stopPropagation()
                  onSelect?.(child.id)
                }
              : undefined}
            onKeyDown={(event) => {
              if (canEditSlot && (event.key === 'Enter' || event.key === ' ')) onSelect?.(child.id)
            }}
            role={canEditSlot ? 'button' : undefined}
            tabIndex={canEditSlot ? 0 : undefined}
          >
            {canEditSlot && (
              <button
                className="slot-drag-handle"
                title="拖动调整筛选项位置"
                type="button"
                onClick={(event) => event.stopPropagation()}
                onPointerDown={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  latestPointerYRef.current = event.clientY
                  onSelect?.(child.id)
                  setDragState({
                    activeId: child.id,
                    activeIndex: index,
                    overId: null,
                    overIndex: -1,
                  })
                }}
              >
                <GripVertical size={14} />
              </button>
            )}
            <div className="slot-control-body">
              <FilterControlBlock
                element={child}
                interactive={interactive}
                model={model}
                searchValues={searchValues}
                onChange={update}
              />
            </div>
            {dragState && getSlotIndicator(child.id, dragState) && (
              <span className={`slot-drop-indicator slot-drop-indicator-${getSlotIndicator(child.id, dragState)}`}>
                释放到这里
              </span>
            )}
          </div>
        ))}
        {!children.length && <div className="slot-empty">拖入输入框或下拉框</div>}
        <div className="search-actions">
          <Button disabled={!interactive} type="primary">
            {toText(element.props.submitText)}
          </Button>
          <Button
            disabled={!interactive}
            onClick={() => onSearchChange?.({})}
          >
            {toText(element.props.resetText)}
          </Button>
        </div>
      </div>
    </section>
  )
}

function FilterControlBlock({
  element,
  model,
  searchValues,
  interactive,
  onChange,
}: {
  element: LowcodeElement
  model: DataModel
  searchValues: SearchValues
  interactive: boolean
  onChange: (field: string, value: string) => void
}) {
  const fieldKey = toText(element.props.field)
  const filter = model.filters.find((item) => item.key === fieldKey)
  const label = toText(element.props.label, filter?.label ?? fieldKey)
  const placeholder = toText(element.props.placeholder, filter?.placeholder ?? '请输入')

  if (element.type === 'selectInput') {
    return (
      <label>
        {label}
        <Select
          allowClear
          disabled={!interactive}
          placeholder={placeholder}
          value={searchValues[fieldKey] || undefined}
          options={(filter?.options ?? []).map((option) => ({ label: option, value: option }))}
          onChange={(value) => onChange(fieldKey, value ?? '')}
        />
      </label>
    )
  }

  return (
    <label>
      {label}
      <Input
        allowClear={interactive}
        disabled={!interactive}
        placeholder={placeholder}
        value={searchValues[fieldKey] ?? ''}
        onChange={(event) => onChange(fieldKey, event.target.value)}
      />
    </label>
  )
}

function StatsBlock({
  element,
  model,
  rows,
}: {
  element: LowcodeElement
  model: DataModel
  rows: DataRecord[]
  allRows: DataRecord[]
}) {
  const metricKeys = splitKeys(element.props.metrics)
  const metrics = metricKeys
    .map((key) => model.metrics.find((metric) => metric.key === key))
    .filter((metric): metric is MetricDefinition => Boolean(metric))

  return (
    <section className="block stats-block">
      <div className="block-header">
        <h2>{toText(element.props.title)}</h2>
      </div>
      <div className="stats-grid">
        {metrics.map((metric) => (
          <Metric key={metric.key} label={metric.label} value={aggregateMetric(metric, rows)} />
        ))}
      </div>
    </section>
  )
}

function DataTableBlock({
  element,
  model,
  rows,
}: {
  element: LowcodeElement
  model: DataModel
  rows: DataRecord[]
}) {
  const columns = splitKeys(element.props.columns)
    .map((key) => model.fields.find((field) => field.key === key))
    .filter((field): field is DataField => Boolean(field))
  const tableColumns: ColumnsType<DataRecord> = columns.map((column) => ({
    dataIndex: column.key,
    key: column.key,
    title: column.label,
    render: (value: string | number) => renderCell(value, column.key),
  }))

  return (
    <section className="block table-block">
      <div className="block-header">
        <h2>{toText(element.props.title)}</h2>
      </div>
      <Table
        bordered
        columns={tableColumns}
        dataSource={rows}
        locale={{ emptyText: toText(element.props.emptyText) }}
        pagination={rows.length > 10 ? { pageSize: 10, showSizeChanger: false } : false}
        rowKey={(row) => String(row[model.primaryKey] ?? JSON.stringify(row))}
        size="middle"
      />
    </section>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function renderCell(value: string | number, key: string) {
  if (typeof value === 'number') return formatCurrency(value)
  if (key === 'status') return <Tag color={statusColor(String(value))}>{value}</Tag>
  return value
}

function statusColor(status: string): string {
  if (status.includes('完成') || status.includes('成交')) return 'success'
  if (status.includes('待')) return 'warning'
  return 'processing'
}

function getSlotIndicator(id: string, dragState: SlotDragState | null): 'before' | 'after' | null {
  if (!dragState?.overId || id !== dragState.overId || dragState.activeIndex === dragState.overIndex) {
    return null
  }

  return dragState.activeIndex < dragState.overIndex ? 'after' : 'before'
}

function getOverSlotNode(
  container: HTMLElement | null,
  clientX: number,
  clientY: number,
  activeId: string,
): { id: string; index: number } | null {
  if (!container) return null
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-slot-node="true"]'))
  const visibleNodes = nodes.filter((node) => node.dataset.slotId !== activeId)
  const index = getNodeIndexByPoint(visibleNodes, clientX, clientY)
  const target = index === -1 ? visibleNodes.at(-1) : visibleNodes[index]
  if (!target?.dataset.slotId) return null

  return {
    id: target.dataset.slotId,
    index: nodes.findIndex((node) => node.dataset.slotId === target.dataset.slotId),
  }
}

function getSlotInsertIndex(container: HTMLElement, clientX: number, clientY: number): number {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-slot-node="true"]'))
  const index = getNodeIndexByPoint(nodes, clientX, clientY)

  return index === -1 ? nodes.length : index
}

function getNodeIndexByPoint(nodes: HTMLElement[], clientX: number, clientY: number): number {
  return nodes.findIndex((node) => {
    const rect = node.getBoundingClientRect()
    const isAboveRow = clientY < rect.top + rect.height / 2
    const isSameRowBeforeNode =
      clientY >= rect.top - 8 &&
      clientY <= rect.bottom + 8 &&
      clientX < rect.left + rect.width / 2
    return isAboveRow || isSameRowBeforeNode
  })
}
