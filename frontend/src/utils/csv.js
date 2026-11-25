function cell(v) {
  if (v === null || v === undefined) return ''
  const s = String(v)
  return /[;"\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s
}

export function toCSV(columns, rows) {
  return [columns, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')
}

export function downloadCSV(filename, text) {
  // BOM нужен, чтобы Excel распознал UTF-8
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function today() {
  return new Date().toISOString().slice(0, 10)
}
