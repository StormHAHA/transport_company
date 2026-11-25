import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as tablesApi from '../../api/tables.js'
import { useDebounce } from '../../hooks/useDebounce.js'
import { columnTitle, displayValue, sortRows, tableHotkey } from '../../utils/columns.js'
import { downloadCSV, toCSV, today } from '../../utils/csv.js'
import ConfirmModal from '../ui/ConfirmModal.jsx'
import DataTable from './DataTable.jsx'
import RecordForm from './RecordForm.jsx'

export default function TableView({ table, title }) {
  const { t } = useTranslation()
  const [meta, setMeta] = useState(null)
  const [perm, setPerm] = useState({})
  const [rows, setRows] = useState([])
  const [query, setQuery] = useState('')
  const search = useDebounce(query.trim(), 300)
  const [sort, setSort] = useState({ key: null, dir: null })
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(null)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    tablesApi
      .getMeta(table)
      .then((res) => {
        setMeta(res.meta)
        setPerm(res.perm)
      })
      .catch((err) => setError(err.message))
  }, [table])

  const load = useCallback(
    () =>
      tablesApi
        .listRows(table, search)
        .then((list) => {
          setRows(list)
          setError('')
        })
        .catch((err) => setError(err.message)),
    [table, search],
  )

  useEffect(() => {
    if (meta) load()
  }, [meta, load])

  const columns = useMemo(() => (meta ? meta.columns : []), [meta])
  const sorted = useMemo(() => (sort.key ? sortRows(rows, sort.key, sort.dir) : rows), [rows, sort])
  const selected = rows.find((r) => r.id === selectedId) || null

  const openCreate = useCallback(() => {
    if (!perm.create) return false
    setForm({ row: null })
    return true
  }, [perm])
  const openEdit = useCallback(() => {
    if (!perm.update || !selected) return false
    setForm({ row: selected })
    return true
  }, [perm, selected])
  const askDelete = useCallback(() => {
    if (!perm.delete || !selected) return false
    setConfirm(true)
    return true
  }, [perm, selected])

  useEffect(() => {
    const onKey = (e) => {
      if (form || confirm) return
      const action = tableHotkey(e.key, document.activeElement?.tagName)
      const run = { create: openCreate, edit: openEdit, delete: askDelete }[action]
      if (run && run()) e.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [form, confirm, openCreate, openEdit, askDelete])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2500)
    return () => clearTimeout(timer)
  }, [notice])

  async function doDelete() {
    setConfirm(false)
    try {
      await tablesApi.deleteRow(table, selected.id)
      setSelectedId(null)
      setNotice(t('table.deleted'))
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  function onSaved() {
    setNotice(form.row ? t('table.saved') : t('table.added'))
    setForm(null)
    load()
  }

  function exportCSV() {
    const header = columns.map((c) => columnTitle(c.name))
    const data = sorted.map((r) => columns.map((c) => displayValue(r, c)))
    downloadCSV(`${table}_${today()}.csv`, toCSV(header, data))
  }

  return (
    <section className="window view">
      <div className="window-title">{title}</div>
      <div className="window-body">
        <div className="toolbar">
          {perm.create && (
            <button onClick={openCreate} title={t('table.hotkeyInsert')}>
              {t('common.add')}
            </button>
          )}
          {perm.update && (
            <button onClick={openEdit} disabled={!selected} title={t('table.hotkeyEdit')}>
              {t('common.edit')}
            </button>
          )}
          {perm.delete && (
            <button onClick={askDelete} disabled={!selected} title={t('table.hotkeyDelete')}>
              {t('common.delete')}
            </button>
          )}
          <button onClick={load}>{t('common.refresh')}</button>
          <button onClick={exportCSV} disabled={rows.length === 0}>
            {t('common.exportCsv')}
          </button>
          <label className="search">
            {t('common.search')}
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.searchPlaceholder')} />
          </label>
        </div>
        {error && <div className="error">{error}</div>}
        {notice && <div className="notice">{notice}</div>}
        {meta && (
          <DataTable
            columns={columns.map((c) => ({ key: c.name, title: columnTitle(c.name) }))}
            rows={sorted}
            sort={sort}
            onSort={setSort}
            getValue={(row, key) => displayValue(row, columns.find((c) => c.name === key))}
            selectedKey={selectedId}
            onSelect={setSelectedId}
            onOpen={(id) => {
              setSelectedId(id)
              if (perm.update) setForm({ row: rows.find((r) => r.id === id) })
            }}
          />
        )}
        <div className="status">
          {t('table.count', { count: rows.length })}
          {rows.length >= 1000 ? t('table.limited') : ''}
        </div>
      </div>

      {form && <RecordForm table={table} title={title} meta={meta} row={form.row} onSaved={onSaved} onClose={() => setForm(null)} />}
      {confirm && selected && (
        <ConfirmModal message={t('table.deleteConfirm', { id: selected.id, table: title })} onConfirm={doDelete} onCancel={() => setConfirm(false)} />
      )}
    </section>
  )
}
