import { useTranslation } from 'react-i18next'

export default function HomePage() {
  const { t } = useTranslation()
  return (
    <div className="welcome">
      <h1>{t('app.name')}</h1>
      <p className="muted">{t('home.hint')}</p>
    </div>
  )
}
