import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as usersApi from '../api/users.js'
import DataTable from '../components/table/DataTable.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import Modal from '../components/ui/Modal.jsx'
import { sortRows } from '../utils/columns.js'

const COLUMNS = [
  ['id', 'users.colId'],
  ['login', 'users.colLogin'],
  ['full_name', 'users.colFullName'],
  ['role', 'users.colRole'],
  ['is_active', 'users.colActive'],
]

export default function UsersPage() {
  const { t } = useTranslation()
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [perm, setPerm] = useState({})
  const [sort, setSort] = useState({ key: null, dir: null })
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(null)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(
    () =>
      usersApi
        .listUsers()
        .then((res) => {
          setUsers(res.users)
          setRoles(res.roles)
          setPerm(res.perm)
          setError('')
        })
        .catch((err) => setError(err.message)),
    [],
  )

  useEffect(() => {
    load()
  }, [load])

  const selected = users.find((u) => u.id === selectedId) || null
  const rows = sort.key ? sortRows(users, sort.key, sort.dir) : users

  async function doDelete() {
    setConfirm(false)
    try {
      await usersApi.deleteUser(selected.id)
      setSelectedId(null)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="window view">
      <div className="window-title">{t('users.title')}</div>
      <div className="window-body">
        <div className="toolbar">
          {perm.create && <button onClick={() => setForm({ user: null })}>{t('common.add')}</button>}
          {perm.update && (
            <button onClick={() => setForm({ user: selected })} disabled={!selected}>
              {t('common.edit')}
            </button>
          )}
          {perm.delete && (
            <button onClick={() => setConfirm(true)} disabled={!selected}>
              {t('common.delete')}
            </button>
          )}
          <button onClick={load}>{t('common.refresh')}</button>
        </div>
        {error && <div className="error">{error}</div>}
        <DataTable
          columns={COLUMNS.map(([key, title]) => ({ key, title: t(title) }))}
          rows={rows}
          sort={sort}
          onSort={setSort}
          getValue={(row, key) =>
            key === 'is_active' ? t(row.is_active ? 'common.yes' : 'common.no') : key === 'role' ? t('roles.' + row.role, { defaultValue: row.role }) : (row[key] ?? '')
          }
          selectedKey={selectedId}
          onSelect={setSelectedId}
          onOpen={(id) => perm.update && setForm({ user: users.find((u) => u.id === id) })}
        />
        <div className="status">{t('users.count', { count: users.length })}</div>
      </div>

      {form && (
        <UserForm
          user={form.user}
          roles={roles}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            load()
          }}
        />
      )}
      {confirm && selected && (
        <ConfirmModal message={t('users.deleteConfirm', { login: selected.login })} onConfirm={doDelete} onCancel={() => setConfirm(false)} />
      )}
    </section>
  )
}

function UserForm({ user, roles, onClose, onSaved }) {
  const { t } = useTranslation()
  const [values, setValues] = useState({
    login: user?.login ?? '',
    full_name: user?.full_name ?? '',
    role_id: user?.role_id ?? roles[roles.length - 1]?.id ?? '',
    is_active: user?.is_active ?? true,
    password: '',
  })
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState('')
  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))

  async function submit(e) {
    e.preventDefault()
    if (!values.login.trim()) return fail('login', t('form.fillField', { field: t('users.colLogin') }))
    if (!user && !values.password) return fail('password', t('form.fillField', { field: t('users.password') }))
    if (values.password && values.password.length < 6) return fail('password', t('users.passwordShort'))
    try {
      const body = { ...values, role_id: Number(values.role_id) }
      if (user) await usersApi.updateUser(user.id, body)
      else await usersApi.createUser(body)
      onSaved()
    } catch (err) {
      fail(err.field || '', err.message)
    }
  }

  function fail(field, message) {
    setErrorField(field)
    setError(message)
  }

  const invalid = (name) => (errorField === name ? 'invalid' : undefined)
  return (
    <Modal title={t(user ? 'users.editUser' : 'users.newUser')} onClose={onClose}>
      <form onSubmit={submit} className="record-form">
        <div className="form-row">
          <label htmlFor="u-login">
            {t('users.colLogin')}<span className="req"> *</span>
          </label>
          <input id="u-login" className={invalid('login')} value={values.login} maxLength={50} onChange={(e) => set('login', e.target.value)} />
        </div>
        <div className="form-row">
          <label htmlFor="u-name">{t('users.colFullName')}</label>
          <input id="u-name" className={invalid('full_name')} value={values.full_name} maxLength={100} onChange={(e) => set('full_name', e.target.value)} />
        </div>
        <div className="form-row">
          <label htmlFor="u-role">
            {t('users.colRole')}<span className="req"> *</span>
          </label>
          <select id="u-role" className={invalid('role_id')} value={values.role_id} onChange={(e) => set('role_id', e.target.value)}>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {t('roles.' + r.name, { defaultValue: r.name })}
              </option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <label htmlFor="u-active">{t('users.colActive')}</label>
          <input id="u-active" type="checkbox" className={invalid('is_active')} checked={values.is_active} onChange={(e) => set('is_active', e.target.checked)} />
        </div>
        <div className="form-row">
          <label htmlFor="u-pass">
            {t(user ? 'users.newPassword' : 'users.password')}
            {!user && <span className="req"> *</span>}
          </label>
          <input
            id="u-pass"
            type="password"
            className={invalid('password')}
            value={values.password}
            autoComplete="new-password"
            placeholder={t(user ? 'users.passwordHintEdit' : 'users.passwordHintNew')}
            onChange={(e) => set('password', e.target.value)}
          />
        </div>
        {error && <div className="error">{error}</div>}
        <div className="buttons">
          <button type="submit" className="primary">
            {t('common.save')}
          </button>
          <button type="button" onClick={onClose}>
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
