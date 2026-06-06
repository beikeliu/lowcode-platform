export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    maximumFractionDigits: 2,
  }).format(value)
}

export function toText(value: string | number | undefined, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

export function toNumber(value: string | number | undefined, fallback = 0): number {
  return typeof value === 'number' ? value : fallback
}
