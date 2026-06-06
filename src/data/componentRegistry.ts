import { ChartNoAxesColumn, FormInput, ListFilter, Table2, TextCursorInput } from 'lucide-react'
import type { ComponentConfig, ComponentType, ElementProps, LowcodeElement } from '../types'

export const componentRegistry: ComponentConfig[] = [
  {
    type: 'searchForm',
    name: '表单容器',
    description: '承载输入框、下拉框等筛选控件',
    icon: FormInput,
    scope: 'layout',
    defaults: {
      title: '查询条件',
      submitText: '查询',
      resetText: '重置',
    },
  },
  {
    type: 'dataTable',
    name: '数据表格',
    description: '选择维度和指标作为表格列',
    icon: Table2,
    scope: 'layout',
    defaults: {
      title: '数据明细',
      emptyText: '暂无匹配数据',
      pageSize: 8,
      columns: 'id,customer,owner,status,budget',
    },
  },
  {
    type: 'stats',
    name: '指标卡片',
    description: '选择模型指标进行聚合展示',
    icon: ChartNoAxesColumn,
    scope: 'layout',
    defaults: {
      title: '核心指标',
      metrics: 'customerCount,wonBudget,avgBudget',
    },
  },
  {
    type: 'textInput',
    name: '输入框',
    description: '文本筛选控件，只能拖入表单容器',
    icon: TextCursorInput,
    scope: 'formControl',
    defaults: {
      field: 'customer',
      label: '客户名称',
      placeholder: '输入关键词',
    },
  },
  {
    type: 'selectInput',
    name: '下拉框',
    description: '枚举筛选控件，只能拖入表单容器',
    icon: ListFilter,
    scope: 'formControl',
    defaults: {
      field: 'status',
      label: '客户状态',
      placeholder: '全部',
    },
  },
]

export const initialElements: LowcodeElement[] = [
  createElement('searchForm', componentRegistry[0].defaults, [
    createElement('textInput', componentRegistry[3].defaults),
    createElement('selectInput', componentRegistry[4].defaults),
  ]),
  createElement('stats', componentRegistry[2].defaults),
  createElement('dataTable', componentRegistry[1].defaults),
]

export function createElement(
  type: ComponentType,
  defaults?: ElementProps,
  children?: LowcodeElement[],
): LowcodeElement {
  const config = getComponentConfig(type)

  return {
    id: `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    props: { ...(defaults ?? config.defaults) },
    ...(children ? { children } : {}),
  }
}

export function getComponentConfig(type: ComponentType): ComponentConfig {
  return componentRegistry.find((item) => item.type === type) ?? componentRegistry[0]
}
