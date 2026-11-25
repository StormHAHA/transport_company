import { useTranslation } from 'react-i18next'

export default function DataTable({ columns, rows, sort, onSort, getValue, selectedKey, onSelect, onOpen }) {
  const { t } = useTranslation()
  function clickHeader(key) {
    if (sort.key !== key) onSort({ key, dir: 'asc' })
    else if (sort.dir === 'asc') onSort({ key, dir: 'desc' })
    else onSort({ key: null, dir: null })
  }

  return (
    <div className="table-wrap">
      <table className="grid">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                onClick={() => clickHeader(c.key)}
                aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                {c.title}
                <span className="sort-mark">{sort.key === c.key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="empty">
                {t('common.noData')}
              </td>
            </tr>
          )}
          {rows.map((row, i) => {
            const key = row.id ?? i
            return (
              <tr
                key={key}
                className={selectedKey === key ? 'selected' : undefined}
                onClick={() => onSelect && onSelect(key)}
                onDoubleClick={() => onOpen && onOpen(key)}
              >
                {columns.map((c) => (
                  <td key={c.key}>{getValue(row, c.key)}</td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
