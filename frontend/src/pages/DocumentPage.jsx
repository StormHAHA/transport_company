import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import * as documentsApi from '../api/documents.js'
import DataTable from '../components/table/DataTable.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { inputClass } from '../components/ui/Field.jsx'
import Panel from '../components/ui/Panel.jsx'
import Toolbar from '../components/ui/Toolbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { sortRows } from '../utils/columns.js'
import { downloadCSV, toCSV, today } from '../utils/csv.js'
import { findMenuItem } from '../utils/menu.js'

export default function DocumentPage() {
  const { code } = useParams()
  const { t, i18n } = useTranslation()
  const [doc, setDoc] = useState(null)
  const [sql, setSql] = useState('')
  const [result, setResult] = useState(null)
  const [sort, setSort] = useState({ key: null, dir: null })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { menu } = useAuth()
  const menuTitle = findMenuItem(menu, code)?.title

  const lang = i18n.resolvedLanguage

  useEffect(() => {
    setDoc(null)
    setResult(null)
    setError('')
    documentsApi
      .getDocument(code)
      .then((d) => {
        setDoc(d)
        setSql(d.sql_text)
      })
      .catch((err) => setError(err.message))
  }, [code])

  useEffect(() => {
    documentsApi
      .getDocument(code)
      .then((d) => setDoc((cur) => (cur ? { ...cur, title: d.title, description: d.description } : cur)))
      .catch(() => {})
  }, [lang])

  async function run() {
    setBusy(true)
    setError('')
    try {
      const res = await documentsApi.runSql(sql)
      setResult(res)
      setSort({ key: null, dir: null })
      if (res.rows.length === 0) setError(t('doc.noRows'))
    } catch (err) {
      setResult(null)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const objects = useMemo(
    () => (result ? result.rows.map((r) => Object.fromEntries(r.map((v, i) => [i, v]))) : []),
    [result],
  )
  const sorted = useMemo(() => (sort.key !== null ? sortRows(objects, sort.key, sort.dir) : objects), [objects, sort])

  function exportCSV() {
    const data = sorted.map((o) => result.columns.map((_, i) => o[i]))
    downloadCSV(`${code}_${today()}.csv`, toCSV(result.columns, data))
  }

  return (
    <Panel title={menuTitle ?? doc?.title ?? t('doc.defaultTitle')}>
      {doc?.description && <p className="mb-3 text-muted">{doc.description}</p>}
      <textarea
        className={inputClass + ' mb-3 resize-y font-mono text-sm'}
        rows={10}
        value={sql}
        spellCheck={false}
        aria-label="SQL"
        placeholder="SELECT * FROM заявки"
        onChange={(e) => setSql(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run()
        }}
      />
      <Toolbar>
        <Button variant="primary" onClick={run} disabled={busy || !sql.trim()} title={t('doc.runHint')}>
          {busy ? t('doc.running') : t('doc.run')}
        </Button>
        <Button onClick={() => doc && setSql(doc.sql_text)}>{t('doc.reset')}</Button>
        <Button onClick={exportCSV} disabled={!result || result.rows.length === 0}>
          {t('common.exportCsv')}
        </Button>
      </Toolbar>
      <Alert>{error}</Alert>
      {result && result.rows.length > 0 && (
        <>
          <DataTable
            columns={result.columns.map((title, i) => ({ key: i, title }))}
            rows={sorted}
            sort={sort}
            onSort={setSort}
            getValue={(row, key) => {
              const v = row[key]
              if (v === null || v === undefined) return ''
              if (typeof v === 'boolean') return t(v ? 'common.yes' : 'common.no')
              return String(v).replace(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/, '$1 $2')
            }}
          />
          <div className="mt-2 text-sm text-muted">{t('doc.rows', { count: result.rows.length })}</div>
        </>
      )}
    </Panel>
  )
}
