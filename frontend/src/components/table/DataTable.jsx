import { useTranslation } from 'react-i18next'
import { cn } from '../../utils/cn.js'

export default function DataTable({ columns, rows, sort, onSort, getValue, selectedKey, onSelect, onOpen }) {
  const { t } = useTranslation()
  function clickHeader(key) {
    if (sort.key !== key) onSort({ key, dir: 'asc' })
    else if (sort.dir === 'asc') onSort({ key, dir: 'desc' })
    else onSort({ key: null, dir: null })
  }

  return (
    <div className="max-h-[65vh] overflow-auto rounded-lg border border-line">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                onClick={() => clickHeader(c.key)}
                aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                className="sticky top-0 cursor-pointer border-b border-line bg-surface-2 px-2.5 py-2 text-left font-semibold whitespace-nowrap select-none hover:text-accent"
              >
                {c.title}
                <span className="text-accent">{sort.key === c.key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="p-6 text-center text-muted">
                {t('common.noData')}
              </td>
            </tr>
          )}
          {rows.map((row, i) => {
            const key = row.id ?? i
            return (
              <tr
                key={key}
                aria-selected={selectedKey === key}
                className={cn('cursor-default', selectedKey === key ? 'bg-accent-soft' : 'hover:bg-surface-2')}
                onClick={() => onSelect && onSelect(key)}
                onDoubleClick={() => onOpen && onOpen(key)}
              >
                {columns.map((c) => (
                  <td key={c.key} className="border-b border-line px-2.5 py-1.5 whitespace-nowrap">
                    {getValue(row, c.key)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
