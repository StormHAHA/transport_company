import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as tablesApi from '../../api/tables.js'
import { columnTitle, defaultValue, ENUMS, inputKind, placeholder } from '../../utils/columns.js'
import Alert from '../ui/Alert.jsx'
import Button from '../ui/Button.jsx'
import { Buttons, checkboxClass, inputClass } from '../ui/Field.jsx'
import Modal from '../ui/Modal.jsx'

const isRequired = (col) => !col.nullable && col.default === null && col.name !== 'id'

function initialValues(table, columns, row) {
  const values = {}
  for (const col of columns) {
    if (col.name === 'id') continue
    if (row) {
      const v = row[col.name]
      values[col.name] = typeof v === 'boolean' ? v : v === null || v === undefined ? '' : String(v)
    } else {
      values[col.name] = defaultValue(table, col)
    }
  }
  return values
}

export default function RecordForm({ table, title, meta, row, onSaved, onClose }) {
  const { t } = useTranslation()
  const columns = meta.columns.filter((c) => c.name !== 'id')
  const [values, setValues] = useState(() => initialValues(table, meta.columns, row))
  const [options, setOptions] = useState({})
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    for (const col of columns) {
      if (!col.ref) continue
      tablesApi
        .getLookup(table, col.name)
        .then((list) => setOptions((o) => ({ ...o, [col.name]: list })))
        .catch((err) => setError(err.message))
    }
  }, [table])

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))

  async function submit(e) {
    e.preventDefault()
    for (const col of columns) {
      if (isRequired(col) && values[col.name] === '') {
        setError(t('form.fillField', { field: columnTitle(col.name) }))
        setErrorField(col.name)
        return
      }
    }
    setBusy(true)
    setError('')
    setErrorField('')
    try {
      if (row) await tablesApi.updateRow(table, row.id, values)
      else await tablesApi.createRow(table, values)
      onSaved()
    } catch (err) {
      setError(err.message)
      setErrorField(err.field || '')
    } finally {
      setBusy(false)
    }
  }

  function field(col) {
    const kind = inputKind(table, col)
    const value = values[col.name]
    const common = {
      id: 'f-' + col.name,
      'aria-invalid': errorField === col.name,
      className: inputClass,
    }
    const hint = placeholder(table, col.name)
    const emptyOption = <option value="">{t(isRequired(col) ? 'form.choose' : 'form.notSet')}</option>
    switch (kind) {
      case 'fk':
        return (
          <select {...common} value={value} onChange={(e) => set(col.name, e.target.value)}>
            {emptyOption}
            {(options[col.name] || []).map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        )
      case 'enum':
        return (
          <select {...common} value={value} onChange={(e) => set(col.name, e.target.value)}>
            {col.nullable && emptyOption}
            {ENUMS[table + '.' + col.name].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        )
      case 'bool':
        return <input {...common} className={checkboxClass} type="checkbox" checked={value === true} onChange={(e) => set(col.name, e.target.checked)} />
      case 'number':
        return (
          <input
            {...common}
            type="number"
            step={col.type === 'numeric' ? 'any' : '1'}
            placeholder={hint}
            value={value}
            onChange={(e) => set(col.name, e.target.value)}
          />
        )
      case 'date':
        return <input {...common} type="date" value={value} onChange={(e) => set(col.name, e.target.value)} />
      case 'datetime':
        return <input {...common} type="datetime-local" value={value} onChange={(e) => set(col.name, e.target.value)} />
      default:
        return <input {...common} placeholder={hint} value={value} maxLength={col.max_length || undefined} onChange={(e) => set(col.name, e.target.value)} />
    }
  }

  return (
    <Modal title={t(row ? 'form.editTitle' : 'form.addTitle', { title })} onClose={onClose}>
      <form onSubmit={submit}>
        {columns.map((col) => (
          <div key={col.name} className="mb-2 grid items-center gap-1 sm:grid-cols-[40%_1fr] sm:gap-3">
            <label htmlFor={'f-' + col.name} className="text-sm">
              {columnTitle(col.name)}
              {isRequired(col) && <span className="text-danger"> *</span>}
            </label>
            {field(col)}
          </div>
        ))}
        <Alert>{error}</Alert>
        <Buttons>
          <Button type="submit" variant="primary" disabled={busy}>
            {t('common.save')}
          </Button>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
        </Buttons>
      </form>
    </Modal>
  )
}
