import { BoxSelect } from 'lucide-react'
import { Checkbox, Input, InputNumber, Select } from 'antd'
import type { DataModel, ElementValue, LowcodeElement } from '../types'
import { splitKeys } from '../utils/modelData'
import { Panel } from './Panel'

type PropertiesPanelProps = {
  model: DataModel
  selected?: LowcodeElement
  onChange: (key: string, value: ElementValue) => void
}

export function PropertiesPanel({ model, selected, onChange }: PropertiesPanelProps) {
  return (
    <Panel title="属性" icon={BoxSelect} className="panel-properties">
      {selected ? (
        <div className="property-list">
          <div className="selected-meta">
            <strong>{componentLabel(selected.type)}</strong>
            <span>{model.name}</span>
          </div>
          {selected.type === 'dataTable' && (
            <KeyCheckboxGroup
              label="展示列"
              options={model.fields.map((field) => ({ key: field.key, label: field.label }))}
              value={String(selected.props.columns ?? '')}
              onChange={(value) => onChange('columns', value)}
            />
          )}
          {selected.type === 'stats' && (
            <KeyCheckboxGroup
              label="展示指标"
              options={model.metrics.map((metric) => ({ key: metric.key, label: metric.label }))}
              value={String(selected.props.metrics ?? '')}
              onChange={(value) => onChange('metrics', value)}
            />
          )}
          {(selected.type === 'textInput' || selected.type === 'selectInput') && (
            <FilterFieldSelect
              model={model}
              selected={selected}
              onChange={(fieldKey) => {
                const filter = model.filters.find((item) => item.key === fieldKey)
                onChange('field', fieldKey)
                if (filter) {
                  onChange('label', filter.label)
                  onChange('placeholder', filter.placeholder ?? '全部')
                }
              }}
            />
          )}
          {Object.entries(selected.props)
            .filter(([key]) => key !== 'columns' && key !== 'metrics' && key !== 'field')
            .map(([key, value]) => (
              <PropertyField key={key} name={key} value={value} onChange={onChange} />
            ))}
        </div>
      ) : (
        <div className="empty-state">请选择画布组件</div>
      )}
    </Panel>
  )
}

function FilterFieldSelect({
  model,
  selected,
  onChange,
}: {
  model: DataModel
  selected: LowcodeElement
  onChange: (field: string) => void
}) {
  const compatibleFilters = model.filters.filter((filter) =>
    selected.type === 'textInput' ? filter.control === 'text' : filter.control === 'select',
  )

  return (
    <label className="field">
      <span>绑定筛选项</span>
      <Select
        value={String(selected.props.field ?? '')}
        options={compatibleFilters.map((filter) => ({ label: filter.label, value: filter.key }))}
        onChange={onChange}
      />
    </label>
  )
}

function KeyCheckboxGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Array<{ key: string; label: string }>
  value: string
  onChange: (value: string) => void
}) {
  const selected = splitKeys(value)

  return (
    <div className="field">
      <span>{label}</span>
      <Checkbox.Group
        className="checkbox-grid"
        value={selected}
        options={options.map((option) => ({ label: option.label, value: option.key }))}
        onChange={(values) => onChange(values.map(String).join(','))}
      />
    </div>
  )
}

type PropertyFieldProps = {
  name: string
  value: ElementValue
  onChange: (key: string, value: ElementValue) => void
}

function PropertyField({ name, value, onChange }: PropertyFieldProps) {
  if (typeof value === 'number') {
    return (
      <label className="field">
        <span>{propertyName(name)}</span>
        <InputNumber
          min={1}
          value={value}
          onChange={(nextValue) => onChange(name, Number(nextValue ?? 1))}
        />
      </label>
    )
  }

  const isLong = value.length > 30 || name === 'emptyText'

  return (
    <label className="field">
      <span>{propertyName(name)}</span>
      {isLong ? (
        <Input.TextArea
          autoSize={{ minRows: 3, maxRows: 6 }}
          value={value}
          onChange={(event) => onChange(name, event.target.value)}
        />
      ) : (
        <Input value={value} onChange={(event) => onChange(name, event.target.value)} />
      )}
    </label>
  )
}

function propertyName(key: string): string {
  const map: Record<string, string> = {
    title: '标题',
    submitText: '查询按钮',
    resetText: '重置按钮',
    emptyText: '空状态文案',
    pageSize: '每页条数',
    label: '标签',
    placeholder: '提示文案',
  }

  return map[key] ?? key
}

function componentLabel(type: LowcodeElement['type']): string {
  const map: Record<LowcodeElement['type'], string> = {
    searchForm: '表单容器',
    dataTable: '数据表格',
    stats: '指标卡片',
    textInput: '输入框',
    selectInput: '下拉框',
  }

  return map[type]
}
