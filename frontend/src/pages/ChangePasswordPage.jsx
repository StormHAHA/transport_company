import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { changePassword } from '../api/auth.js'

export default function ChangePasswordPage() {
  const { t } = useTranslation()
  const [oldPw, setOldPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setDone(false)
    if (!oldPw || !newPw || !repeat) return setError(t('password.fillAll'))
    if (newPw.length < 6) return setError(t('password.short'))
    if (newPw !== repeat) return setError(t('password.mismatch'))
    setError('')
    try {
      await changePassword(oldPw, newPw)
      setDone(true)
      setOldPw('')
      setNewPw('')
      setRepeat('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="window view narrow">
      <div className="window-title">{t('password.title')}</div>
      <form className="window-body" onSubmit={submit}>
        <label>
          {t('password.old')}
          <input type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} autoComplete="current-password" />
        </label>
        <label>
          {t('password.new')}
          <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" />
        </label>
        <label>
          {t('password.repeat')}
          <input type="password" value={repeat} onChange={(e) => setRepeat(e.target.value)} autoComplete="new-password" />
        </label>
        {error && <div className="error">{error}</div>}
        {done && <div className="notice">{t('password.done')}</div>}
        <div className="buttons">
          <button type="submit" className="primary">
            {t('password.submit')}
          </button>
        </div>
      </form>
    </section>
  )
}
