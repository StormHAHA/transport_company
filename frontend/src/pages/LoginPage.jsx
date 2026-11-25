import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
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
    <div className="login-page">
      <form className="window login" onSubmit={submit}>
        <div className="window-title">{t('login.title')}</div>
        <div className="window-body">
          <p className="muted">{t('app.name')}</p>
          <label>
            {t('login.login')}
            <input value={loginName} onChange={(e) => setLoginName(e.target.value)} autoFocus autoComplete="username" />
          </label>
          <label>
            {t('login.password')}
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </label>
          {error && <div className="error">{error}</div>}
          <div className="buttons">
            <button type="submit" className="primary" disabled={busy}>
              {busy ? t('login.busy') : t('login.submit')}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
