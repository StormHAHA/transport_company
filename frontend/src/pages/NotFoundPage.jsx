import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="welcome">
      <h1>{t('notFound.title')}</h1>
      <p className="muted">
        <Link to="/">{t('notFound.home')}</Link>
      </p>
    </div>
  )
}
