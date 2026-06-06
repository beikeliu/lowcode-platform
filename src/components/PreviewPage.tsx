import { useMemo, useState } from 'react'
import { initialElements } from '../data/componentRegistry'
import { defaultModelId, getDataModel } from '../data/dataModels'
import type { SearchValues } from '../types'
import { filterRecords } from '../utils/modelData'
import { readPreviewSchema } from '../utils/storage'
import { ElementRenderer } from './ElementRenderer'

export function PreviewPage() {
  const schema = useMemo(() => readPreviewSchema(), [])
  const model = getDataModel(schema?.modelId ?? defaultModelId)
  const elements = schema?.elements.length ? schema.elements : initialElements
  const [searchValues, setSearchValues] = useState<SearchValues>({})
  const rows = useMemo(() => filterRecords(model, searchValues), [model, searchValues])

  return (
    <main className="preview-page">
      <header className="preview-header">
        <div>
          <h1>{schema?.app ?? 'FlowCraft 预览'}</h1>
          <p>{model.name}：搜索表单联动指标和表格</p>
        </div>
      </header>
      <section className="preview-content">
        {elements.map((element) => (
          <ElementRenderer
            allRows={model.records}
            element={element}
            interactive
            key={element.id}
            model={model}
            rows={rows}
            searchValues={searchValues}
            onSearchChange={setSearchValues}
          />
        ))}
      </section>
    </main>
  )
}
