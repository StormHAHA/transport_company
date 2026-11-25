import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import * as documentsApi from '../api/documents.js'
import DataTable from '../components/table/DataTable.jsx'
import { sortRows } from '../utils/columns.js'
import { downloadCSV, toCSV, today } from '../utils/csv.js'

export default function DocumentPage() {
  const { code } = useParams()
  const { t, i18n } = useTranslation()
  const [doc, setDoc] = useState(null)
  const [sql, setSql] = useState('')
  const [result, setResult] = useState(null)
  const [sort, setSort] = useState({ key: null, dir: null })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
    <section className="window view">
      <div className="window-title">{doc ? doc.title : t('doc.defaultTitle')}</div>
      <div className="window-body">
        {doc?.description && <p className="muted">{doc.description}</p>}
        <textarea
          className="sql"
          rows={10}
          value={sql}
          spellCheck={false}
          onChange={(e) => setSql(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run()
          }}
        />
        <div className="toolbar">
          <button className="primary" onClick={run} disabled={busy || !sql.trim()} title={t('doc.runHint')}>
            {busy ? t('doc.running') : t('doc.run')}
          </button>
          <button onClick={() => doc && setSql(doc.sql_text)}>{t('doc.reset')}</button>
          <button onClick={exportCSV} disabled={!result || result.rows.length === 0}>
            {t('common.exportCsv')}
          </button>
        </div>
        {error && <div className="error">{error}</div>}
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
            <div className="status">{t('doc.rows', { count: result.rows.length })}</div>
          </>
        )}
      </div>
    </section>
  )
}
