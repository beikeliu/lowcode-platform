import { lazy, Suspense, useMemo, useState } from 'react'
import {
  Blocks,
  Braces,
  Copy,
  Database,
  Eye,
  GitBranch,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Select } from 'antd'
import 'antd/dist/reset.css'
import './App.less'
import { BuilderCanvas } from './components/BuilderCanvas'
import { ComponentPalette } from './components/ComponentPalette'
import { LayersPanel } from './components/LayersPanel'
import { PreviewPage } from './components/PreviewPage'
import { PropertiesPanel } from './components/PropertiesPanel'
import { ModelPreviewModal } from './components/ModelPreviewModal'
import { componentRegistry, createElement, initialElements } from './data/componentRegistry'
import { dataModels, defaultModelId, getDataModel } from './data/dataModels'
import type { ComponentType, ElementValue, LowcodeElement, PreviewSchema } from './types'
import { savePreviewSchema } from './utils/storage'

const SchemaEditorModal = lazy(() =>
  import('./components/SchemaEditorModal').then((module) => ({
    default: module.SchemaEditorModal,
  })),
)

function App() {
  const previewPath = `${import.meta.env.BASE_URL}preview`.replace(/\/+/g, '/')

  if (window.location.pathname === previewPath) {
    return <PreviewPage />
  }

  return <BuilderApp />
}

function BuilderApp() {
  const [elements, setElements] = useState<LowcodeElement[]>(initialElements)
  const [selectedId, setSelectedId] = useState<string>(initialElements[0]?.id ?? '')
  const [modelId, setModelId] = useState<string>(defaultModelId)
  const [schemaOpen, setSchemaOpen] = useState(false)
  const [schemaDraft, setSchemaDraft] = useState('')
  const [modelPreviewOpen, setModelPreviewOpen] = useState(false)

  const model = getDataModel(modelId)
  const selected = findElement(elements, selectedId)

  const schema: PreviewSchema = useMemo(
    () => ({
      app: '客户管理查询页',
      version: '1.0.0',
      modelId,
      elements,
    }),
    [elements, modelId],
  )

  function insertComponent(type: ComponentType, insertIndex: number) {
    if (!componentRegistry.some((item) => item.type === type)) return
    if (type === 'textInput' || type === 'selectInput') return

    const next = createElement(type)
    setElements((items) => {
      const copy = [...items]
      copy.splice(insertIndex, 0, next)
      return copy
    })
    setSelectedId(next.id)
  }

  function insertIntoSlot(parentId: string, type: ComponentType, insertIndex: number) {
    if (type !== 'textInput' && type !== 'selectInput') return

    const next = createElement(type, controlDefaultsForModel(type, model))
    setElements((items) =>
      updateElementTree(items, parentId, (item) => {
        const children = [...(item.children ?? [])]
        children.splice(insertIndex, 0, next)
        return { ...item, children }
      }),
    )
    setSelectedId(next.id)
  }

  function updateSelected(key: string, value: ElementValue) {
    setElements((items) =>
      updateElementTree(items, selectedId, (item) => ({
        ...item,
        props: { ...item.props, [key]: value },
      })),
    )
  }

  function removeSelected() {
    setElements((items) => {
      const next = removeElementTree(items, selectedId)
      setSelectedId(next[0]?.id ?? '')
      return next
    })
  }

  function duplicateSelected() {
    if (!selected) return

    const copy = cloneElement(selected)
    setElements((items) => {
      const index = items.findIndex((item) => item.id === selected.id)
      if (index < 0) return items
      const next = [...items]
      next.splice(index + 1, 0, copy)
      return next
    })
    setSelectedId(copy.id)
  }

  function sortComponent(activeId: string, overId: string) {
    setElements((items) => {
      const activeIndex = items.findIndex((item) => item.id === activeId)
      const overIndex = items.findIndex((item) => item.id === overId)
      if (activeIndex < 0 || overIndex < 0) return items
      const next = [...items]
      const [target] = next.splice(activeIndex, 1)
      next.splice(overIndex, 0, target)
      return next
    })
  }

  function sortInSlot(parentId: string, activeId: string, overId: string) {
    setElements((items) =>
      updateElementTree(items, parentId, (item) => {
        const children = item.children ?? []
        const activeIndex = children.findIndex((child) => child.id === activeId)
        const overIndex = children.findIndex((child) => child.id === overId)
        if (activeIndex < 0 || overIndex < 0) return item

        const nextChildren = [...children]
        const [target] = nextChildren.splice(activeIndex, 1)
        nextChildren.splice(overIndex, 0, target)
        return { ...item, children: nextChildren }
      }),
    )
  }

  function resetCanvas() {
    setElements(initialElements)
    setSelectedId(initialElements[0]?.id ?? '')
  }

  function changeModel(nextModelId: string) {
    const nextModel = getDataModel(nextModelId)
    setModelId(nextModelId)
    setElements((items) => remapElementsToModel(items, nextModel))
  }

  function openPreview() {
    savePreviewSchema(schema)
    window.open(`${import.meta.env.BASE_URL}preview`, '_blank', 'noopener,noreferrer')
  }

  function openSchemaEditor() {
    setSchemaDraft(JSON.stringify(schema, null, 2))
    setSchemaOpen(true)
  }

  function applySchema(nextSchema: PreviewSchema) {
    setModelId(nextSchema.modelId)
    setElements(nextSchema.elements)
    setSelectedId(nextSchema.elements[0]?.id ?? '')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Blocks size={20} />
          </span>
          <div>
            <h1>FlowCraft 低代码平台</h1>
            <p>模型驱动搜索、指标与表格搭建器</p>
          </div>
        </div>
        <nav className="top-actions" aria-label="编辑器操作">
          <label className="model-switcher">
            <span>数据模型</span>
            <Select
              value={modelId}
              options={dataModels.map((item) => ({ label: item.name, value: item.id }))}
              style={{ width: 188 }}
              onChange={changeModel}
            />
          </label>
          <button className="ghost-button" type="button" onClick={() => setModelPreviewOpen(true)}>
            <Database size={16} />
            模型预览
          </button>
          <button
            className="ghost-button"
            type="button"
            onClick={openSchemaEditor}
          >
            <Braces size={16} />
            Schema
          </button>
          <a
            className="ghost-button"
            href="https://github.com/beikeliu/lowcode-platform"
            rel="noreferrer"
            target="_blank"
          >
            <GitBranch size={16} />
            GitHub
          </a>
          <button className="primary-button" type="button" onClick={openPreview}>
            <Eye size={16} />
            预览
          </button>
        </nav>
      </header>

      <section className="workspace">
        <aside className="sidebar sidebar-left" aria-label="组件与图层">
          <ComponentPalette />
          <LayersPanel elements={elements} selectedId={selectedId} onSelect={setSelectedId} />
        </aside>

        <section className="stage-wrap" aria-label="编辑画布">
          <div className="stage-toolbar">
            <div className="toolbar-title">
              <strong>{model.name}</strong>
              <span>{model.description}</span>
            </div>
            <div className="stage-actions">
              <IconButton icon={Copy} label="复制" onClick={duplicateSelected} />
              <IconButton icon={Trash2} label="删除" onClick={removeSelected} />
              <IconButton icon={RotateCcw} label="重置" onClick={resetCanvas} />
            </div>
          </div>

          <div className="pc-frame">
            <BuilderCanvas
              elements={elements}
              model={model}
              selectedId={selectedId}
              onDropIntoSlot={insertIntoSlot}
              onDropComponent={insertComponent}
              onSortComponent={sortComponent}
              onSortInSlot={sortInSlot}
              onSelect={setSelectedId}
            />
          </div>
        </section>

        <aside className="sidebar sidebar-right" aria-label="属性配置">
          <PropertiesPanel model={model} selected={selected} onChange={updateSelected} />
        </aside>
      </section>
      {schemaOpen && (
        <Suspense fallback={null}>
          <SchemaEditorModal
            open={schemaOpen}
            draft={schemaDraft}
            onDraftChange={setSchemaDraft}
            onApply={applySchema}
            onClose={() => setSchemaOpen(false)}
          />
        </Suspense>
      )}
      <ModelPreviewModal
        model={model}
        open={modelPreviewOpen}
        onClose={() => setModelPreviewOpen(false)}
      />
    </main>
  )
}

type IconButtonProps = {
  icon: LucideIcon
  label: string
  onClick: () => void
}

function IconButton({ icon: Icon, label, onClick }: IconButtonProps) {
  return (
    <button className="icon-button" type="button" onClick={onClick} title={label}>
      <Icon size={17} />
    </button>
  )
}

export default App

function findElement(elements: LowcodeElement[], id: string): LowcodeElement | undefined {
  for (const item of elements) {
    if (item.id === id) return item
    const child = findElement(item.children ?? [], id)
    if (child) return child
  }

  return undefined
}

function updateElementTree(
  elements: LowcodeElement[],
  id: string,
  updater: (item: LowcodeElement) => LowcodeElement,
): LowcodeElement[] {
  return elements.map((item) => {
    if (item.id === id) return updater(item)
    if (!item.children?.length) return item
    return { ...item, children: updateElementTree(item.children, id, updater) }
  })
}

function removeElementTree(elements: LowcodeElement[], id: string): LowcodeElement[] {
  return elements
    .filter((item) => item.id !== id)
    .map((item) => ({
      ...item,
      children: item.children ? removeElementTree(item.children, id) : undefined,
    }))
}

function cloneElement(element: LowcodeElement): LowcodeElement {
  return createElement(
    element.type,
    element.props,
    element.children?.map((child) => cloneElement(child)),
  )
}

function controlDefaultsForModel(type: ComponentType, model: ReturnType<typeof getDataModel>) {
  const filter =
    model.filters.find((item) => item.control === (type === 'textInput' ? 'text' : 'select')) ??
    model.filters[0]

  return {
    field: filter?.key ?? '',
    label: filter?.label ?? '筛选项',
    placeholder: filter?.placeholder ?? '全部',
  }
}

function remapElementsToModel(
  elements: LowcodeElement[],
  model: ReturnType<typeof getDataModel>,
): LowcodeElement[] {
  const defaultColumns = model.fields.slice(0, 5).map((field) => field.key).join(',')
  const defaultMetrics = model.metrics.slice(0, 3).map((metric) => metric.key).join(',')

  return elements.map((item) => {
    if (item.type === 'dataTable') {
      return { ...item, props: { ...item.props, columns: defaultColumns } }
    }
    if (item.type === 'stats') {
      return { ...item, props: { ...item.props, metrics: defaultMetrics } }
    }
    if (item.type === 'searchForm') {
      return {
        ...item,
        children: (item.children ?? []).map((child) => ({
          ...child,
          props: { ...child.props, ...controlDefaultsForModel(child.type, model) },
        })),
      }
    }
    return item
  })
}
