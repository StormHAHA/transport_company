import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { changePassword } from '../api/auth.js'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { Buttons, Field, inputClass } from '../components/ui/Field.jsx'
import Panel from '../components/ui/Panel.jsx'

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

  const fields = [
    ['old', oldPw, setOldPw, 'current-password'],
    ['new', newPw, setNewPw, 'new-password'],
    ['repeat', repeat, setRepeat, 'new-password'],
  ]

  return (
    <Panel title={t('password.title')} narrow>
      <form onSubmit={submit}>
        {fields.map(([name, value, setValue, autoComplete]) => (
          <Field key={name} label={t('password.' + name)} htmlFor={'pw-' + name}>
            <input
              id={'pw-' + name}
              type="password"
              className={inputClass}
              placeholder={t('password.' + name + 'Hint')}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete={autoComplete}
            />
          </Field>
        ))}
        <Alert>{error}</Alert>
        {done && <Alert kind="ok">{t('password.done')}</Alert>}
        <Buttons>
          <Button type="submit" variant="primary">
            {t('password.submit')}
          </Button>
        </Buttons>
      </form>
    </Panel>
  )
}
