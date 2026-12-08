import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import RoadScene from '../components/RoadScene.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { Buttons, Field, inputClass } from '../components/ui/Field.jsx'
import Panel from '../components/ui/Panel.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
  const { user, login } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [loginName, setLoginName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function submit(e) {
    e.preventDefault()
    if (!loginName.trim() || !password) {
      setError(t('login.empty'))
      return
    }
    setBusy(true)
    setError('')
    try {
      await login(loginName.trim(), password)
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="scene-sky relative grid min-h-screen place-items-center overflow-hidden p-4 pb-40">
      <RoadScene className="absolute inset-0" />
      <form onSubmit={submit} className="relative w-full max-w-sm">
        <Panel title={t('login.title')}>
          <p className="mb-4 text-muted">{t('app.name')}</p>
          <Field label={t('login.login')} htmlFor="login">
            <input id="login" className={inputClass} value={loginName} onChange={(e) => setLoginName(e.target.value)} autoFocus autoComplete="username" />
          </Field>
          <Field label={t('login.password')} htmlFor="password">
            <input
              id="password"
              type="password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </Field>
          <Alert>{error}</Alert>
          <Buttons>
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? t('login.busy') : t('login.submit')}
            </Button>
          </Buttons>
        </Panel>
      </form>
    </div>
  )
}
