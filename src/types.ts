import type { LucideIcon } from 'lucide-react'

export type BuilderMode = 'edit' | 'schema'

export type ComponentType = 'searchForm' | 'dataTable' | 'stats' | 'textInput' | 'selectInput'

export type ElementValue = string | number

export type ElementProps = Record<string, ElementValue>

export type LowcodeElement = {
  id: string
  type: ComponentType
  props: ElementProps
  children?: LowcodeElement[]
}

export type ComponentConfig = {
  type: ComponentType
  name: string
  description: string
  icon: LucideIcon
  defaults: ElementProps
  scope: 'layout' | 'formControl'
}

export type DataFieldKind = 'dimension' | 'measure'
export type FilterControl = 'text' | 'select'
export type Aggregation = 'count' | 'sum' | 'average'

export type DataField = {
  key: string
  label: string
  kind: DataFieldKind
  dataType: 'string' | 'number' | 'date'
}

export type FilterField = {
  key: string
  label: string
  control: FilterControl
  placeholder?: string
  options?: string[]
}

export type MetricDefinition = {
  key: string
  label: string
  aggregation: Aggregation
  field?: string
  format?: 'number' | 'currency' | 'percent'
}

export type DataModel = {
  id: string
  name: string
  description: string
  primaryKey: string
  fields: DataField[]
  filters: FilterField[]
  metrics: MetricDefinition[]
  records: DataRecord[]
}

export type DataRecord = Record<string, string | number>

export type SearchValues = Record<string, string>

export type PreviewSchema = {
  app: string
  version: string
  modelId: string
  elements: LowcodeElement[]
}
