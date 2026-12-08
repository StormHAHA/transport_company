import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as tablesApi from '../../api/tables.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDebounce } from '../../hooks/useDebounce.js'
import { useOnFocus } from '../../hooks/useOnFocus.js'
import { columnTitle, displayValue, sortRows, tableHotkey } from '../../utils/columns.js'
import { downloadCSV, toCSV, today } from '../../utils/csv.js'
import { findMenuItem } from '../../utils/menu.js'
import Alert from '../ui/Alert.jsx'
import Button from '../ui/Button.jsx'
import ConfirmModal from '../ui/ConfirmModal.jsx'
import { inputClass } from '../ui/Field.jsx'
import ModalPresence from '../ui/ModalPresence.jsx'
import Panel from '../ui/Panel.jsx'
import Toolbar from '../ui/Toolbar.jsx'
import DataTable from './DataTable.jsx'
import RecordForm from './RecordForm.jsx'

// после изменения этих таблиц меню и права перечитываются сразу
const MENU_TABLES = ['app_menu', 'app_role_permissions', 'app_roles', 'app_documents']

export default function TableView({ table, title }) {
  const { t } = useTranslation()
  const { menu, refreshMenu } = useAuth()
  const [meta, setMeta] = useState(null)
  const [metaPerm, setMetaPerm] = useState({})
  const [rows, setRows] = useState([])
  const [query, setQuery] = useState('')
  const search = useDebounce(query.trim(), 300)
  const [sort, setSort] = useState({ key: null, dir: null })
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(null)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // права берутся из меню, поэтому кнопки меняются вместе с ним
  const perm = menu.length ? (findMenuItem(menu, table)?.perm ?? {}) : metaPerm

  useEffect(() => {
    tablesApi
      .getMeta(table)
      .then((res) => {
        setMeta(res.meta)
        setMetaPerm(res.perm)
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

  useOnFocus(load, Boolean(meta) && !form)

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

  function changed(message) {
    setNotice(message)
    load()
    if (MENU_TABLES.includes(table)) refreshMenu()
  }

  async function doDelete() {
    setConfirm(false)
    try {
      await tablesApi.deleteRow(table, selected.id)
      setSelectedId(null)
      changed(t('table.deleted'))
    } catch (err) {
      setError(err.message)
    }
  }

  function onSaved() {
    const message = form.row ? t('table.saved') : t('table.added')
    setForm(null)
    changed(message)
  }

  function exportCSV() {
    const header = columns.map((c) => columnTitle(c.name))
    const data = sorted.map((r) => columns.map((c) => displayValue(r, c)))
    downloadCSV(`${table}_${today()}.csv`, toCSV(header, data))
  }

  return (
    <Panel title={title}>
      <Toolbar>
        {perm.create && (
          <Button variant="primary" onClick={openCreate} title={t('table.hotkeyInsert')}>
            {t('common.add')}
          </Button>
        )}
        {perm.update && (
          <Button onClick={openEdit} disabled={!selected} title={t('table.hotkeyEdit')}>
            {t('common.edit')}
          </Button>
        )}
        {perm.delete && (
          <Button onClick={askDelete} disabled={!selected} title={t('table.hotkeyDelete')}>
            {t('common.delete')}
          </Button>
        )}
        <Button onClick={load}>{t('common.refresh')}</Button>
        <Button onClick={exportCSV} disabled={rows.length === 0}>
          {t('common.exportCsv')}
        </Button>
        <label className="ml-auto flex items-center gap-2">
          <span className="text-sm text-muted">{t('common.search')}</span>
          <input
            type="search"
            className={inputClass + ' w-64'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('common.searchPlaceholder')}
          />
        </label>
      </Toolbar>
      <Alert>{error}</Alert>
      {notice && <Alert kind="ok">{notice}</Alert>}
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
      <div className="mt-2 text-sm text-muted">
        {t('table.count', { count: rows.length })}
        {rows.length >= 1000 ? t('table.limited') : ''}
      </div>

      <ModalPresence>
        {form && <RecordForm table={table} title={title} meta={meta} row={form.row} onSaved={onSaved} onClose={() => setForm(null)} />}
      </ModalPresence>
      <ModalPresence>
        {confirm && selected && (
          <ConfirmModal message={t('table.deleteConfirm', { id: selected.id, table: title })} onConfirm={doDelete} onCancel={() => setConfirm(false)} />
        )}
      </ModalPresence>
    </Panel>
  )
}
