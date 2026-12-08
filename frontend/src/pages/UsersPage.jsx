import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as usersApi from '../api/users.js'
import DataTable from '../components/table/DataTable.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import { Buttons, checkboxClass, inputClass } from '../components/ui/Field.jsx'
import Modal from '../components/ui/Modal.jsx'
import ModalPresence from '../components/ui/ModalPresence.jsx'
import Panel from '../components/ui/Panel.jsx'
import Toolbar from '../components/ui/Toolbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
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
  const { user: me, updateUser } = useAuth()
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

  function onSaved(saved) {
    setForm(null)
    load()
    // свое имя в шапке меняется сразу
    if (saved.login === me.login) updateUser({ full_name: saved.full_name || saved.login })
  }

  return (
    <Panel title={t('users.title')}>
      <Toolbar>
        {perm.create && (
          <Button variant="primary" onClick={() => setForm({ user: null })}>
            {t('common.add')}
          </Button>
        )}
        {perm.update && (
          <Button onClick={() => setForm({ user: selected })} disabled={!selected}>
            {t('common.edit')}
          </Button>
        )}
        {perm.delete && (
          <Button onClick={() => setConfirm(true)} disabled={!selected}>
            {t('common.delete')}
          </Button>
        )}
        <Button onClick={load}>{t('common.refresh')}</Button>
      </Toolbar>
      <Alert>{error}</Alert>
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
      <div className="mt-2 text-sm text-muted">{t('users.count', { count: users.length })}</div>

      <ModalPresence>
        {form && <UserForm user={form.user} roles={roles} onClose={() => setForm(null)} onSaved={onSaved} />}
      </ModalPresence>
      <ModalPresence>
        {confirm && selected && (
          <ConfirmModal message={t('users.deleteConfirm', { login: selected.login })} onConfirm={doDelete} onCancel={() => setConfirm(false)} />
        )}
      </ModalPresence>
    </Panel>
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
      onSaved(body)
    } catch (err) {
      fail(err.field || '', err.message)
    }
  }

  function fail(field, message) {
    setErrorField(field)
    setError(message)
  }

  return (
    <Modal title={t(user ? 'users.editUser' : 'users.newUser')} onClose={onClose}>
      <form onSubmit={submit}>
        <Row id="u-login" label={t('users.colLogin')} required>
          <input id="u-login" className={inputClass} aria-invalid={errorField === 'login'} placeholder={t('users.loginHint')} value={values.login} maxLength={50} onChange={(e) => set('login', e.target.value)} />
        </Row>
        <Row id="u-name" label={t('users.colFullName')}>
          <input id="u-name" className={inputClass} aria-invalid={errorField === 'full_name'} placeholder={t('users.fullNameHint')} value={values.full_name} maxLength={100} onChange={(e) => set('full_name', e.target.value)} />
        </Row>
        <Row id="u-role" label={t('users.colRole')} required>
          <select id="u-role" className={inputClass} aria-invalid={errorField === 'role_id'} value={values.role_id} onChange={(e) => set('role_id', e.target.value)}>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {t('roles.' + r.name, { defaultValue: r.name })}
              </option>
            ))}
          </select>
        </Row>
        <Row id="u-active" label={t('users.colActive')}>
          <input id="u-active" type="checkbox" className={checkboxClass} checked={values.is_active} onChange={(e) => set('is_active', e.target.checked)} />
        </Row>
        <Row id="u-pass" label={t(user ? 'users.newPassword' : 'users.password')} required={!user}>
          <input
            id="u-pass"
            type="password"
            className={inputClass}
            aria-invalid={errorField === 'password'}
            value={values.password}
            autoComplete="new-password"
            placeholder={t(user ? 'users.passwordHintEdit' : 'users.passwordHintNew')}
            onChange={(e) => set('password', e.target.value)}
          />
        </Row>
        <Alert>{error}</Alert>
        <Buttons>
          <Button type="submit" variant="primary">
            {t('common.save')}
          </Button>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
        </Buttons>
      </form>
    </Modal>
  )
}

function Row({ id, label, required, children }) {
  return (
    <div className="mb-2 grid items-center gap-1 sm:grid-cols-[40%_1fr] sm:gap-3">
      <label htmlFor={id} className="text-sm">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
    </div>
  )
}
