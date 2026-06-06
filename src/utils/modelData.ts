import type { DataModel, DataRecord, MetricDefinition, SearchValues } from '../types'
import { formatCurrency, formatNumber } from './format'

export function filterRecords(model: DataModel, values: SearchValues): DataRecord[] {
  return model.records.filter((record) =>
    Object.entries(values).every(([field, rawValue]) => {
      const value = rawValue.trim()
      if (!value) return true

      const recordValue = String(record[field] ?? '')
      const filter = model.filters.find((item) => item.key === field)

      return filter?.control === 'select'
        ? recordValue === value
        : recordValue.toLowerCase().includes(value.toLowerCase())
    }),
  )
}

export function aggregateMetric(metric: MetricDefinition, rows: DataRecord[]): string {
  if (metric.aggregation === 'count') {
    return formatMetric(metric, rows.length)
  }

  const values = rows
    .map((row) => row[metric.field ?? ''])
    .filter((value): value is number => typeof value === 'number')
  const sum = values.reduce((total, value) => total + value, 0)

  if (metric.aggregation === 'average') {
    return formatMetric(metric, values.length ? sum / values.length : 0)
  }

  return formatMetric(metric, sum)
}

export function formatMetric(metric: MetricDefinition, value: number): string {
  if (metric.format === 'currency') return formatCurrency(value)
  if (metric.format === 'percent') return `${formatNumber(value)}%`
  return formatNumber(value)
}

export function splitKeys(value: string | number | undefined): string[] {
  if (typeof value !== 'string') return []
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}
