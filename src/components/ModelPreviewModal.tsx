import { Descriptions, Modal, Table, Tabs, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { DataField, DataModel, DataRecord, FilterField, MetricDefinition } from '../types'
import { formatCurrency } from '../utils/format'

type ModelPreviewModalProps = {
  model: DataModel
  open: boolean
  onClose: () => void
}

export function ModelPreviewModal({ model, open, onClose }: ModelPreviewModalProps) {
  const fieldColumns: ColumnsType<DataField> = [
    { title: '字段', dataIndex: 'key', key: 'key' },
    { title: '名称', dataIndex: 'label', key: 'label' },
    {
      title: '类型',
      dataIndex: 'kind',
      key: 'kind',
      render: (value: DataField['kind']) => (
        <Tag color={value === 'measure' ? 'blue' : 'default'}>
          {value === 'measure' ? '指标' : '维度'}
        </Tag>
      ),
    },
    { title: '数据类型', dataIndex: 'dataType', key: 'dataType' },
  ]

  const filterColumns: ColumnsType<FilterField> = [
    { title: '筛选项', dataIndex: 'key', key: 'key' },
    { title: '名称', dataIndex: 'label', key: 'label' },
    { title: '控件', dataIndex: 'control', key: 'control' },
    {
      title: '选项',
      dataIndex: 'options',
      key: 'options',
      render: (value?: string[]) => value?.join(' / ') || '-',
    },
  ]

  const metricColumns: ColumnsType<MetricDefinition> = [
    { title: '指标', dataIndex: 'key', key: 'key' },
    { title: '名称', dataIndex: 'label', key: 'label' },
    { title: '聚合', dataIndex: 'aggregation', key: 'aggregation' },
    { title: '字段', dataIndex: 'field', key: 'field', render: (value?: string) => value ?? '-' },
    { title: '格式', dataIndex: 'format', key: 'format', render: (value?: string) => value ?? '-' },
  ]

  const recordColumns: ColumnsType<DataRecord> = model.fields.map((field) => ({
    dataIndex: field.key,
    key: field.key,
    title: field.label,
    render: (value: string | number) =>
      typeof value === 'number' && field.kind === 'measure' ? formatCurrency(value) : value,
  }))

  return (
    <Modal
      centered
      open={open}
      title="数据模型预览"
      width={980}
      footer={null}
      onCancel={onClose}
    >
      <Descriptions
        bordered
        size="small"
        className="model-descriptions"
        column={2}
        items={[
          { key: 'name', label: '模型名称', children: model.name },
          { key: 'primaryKey', label: '主键', children: model.primaryKey },
          { key: 'description', label: '说明', children: model.description, span: 2 },
        ]}
      />
      <Tabs
        items={[
          {
            key: 'fields',
            label: '字段',
            children: (
              <Table
                columns={fieldColumns}
                dataSource={model.fields}
                pagination={false}
                rowKey="key"
                size="small"
              />
            ),
          },
          {
            key: 'filters',
            label: '筛选项',
            children: (
              <Table
                columns={filterColumns}
                dataSource={model.filters}
                pagination={false}
                rowKey="key"
                size="small"
              />
            ),
          },
          {
            key: 'metrics',
            label: '指标',
            children: (
              <Table
                columns={metricColumns}
                dataSource={model.metrics}
                pagination={false}
                rowKey="key"
                size="small"
              />
            ),
          },
          {
            key: 'records',
            label: '样例数据',
            children: (
              <Table
                columns={recordColumns}
                dataSource={model.records}
                pagination={{ pageSize: 5, size: 'small' }}
                rowKey={(row) => String(row[model.primaryKey])}
                scroll={{ x: 'max-content' }}
                size="small"
              />
            ),
          },
        ]}
      />
    </Modal>
  )
}
