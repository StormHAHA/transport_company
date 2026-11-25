import { useTranslation } from 'react-i18next'
import Modal from './ui/Modal.jsx'

export default function AboutModal({ onClose }) {
  const { t } = useTranslation()
  return (
    <Modal title={t('about.title')} onClose={onClose}>
      <div className="about">
        <h2>{t('app.name')}</h2>
        <p>{t('about.version', { version: '2.1' })}</p>
        <p>{t('about.description')}</p>
        <dl>
          <dt>{t('about.author')}</dt>
          <dd>{t('about.authorValue')}</dd>
          <dt>{t('about.discipline')}</dt>
          <dd>{t('about.disciplineValue')}</dd>
          <dt>{t('about.stack')}</dt>
          <dd>PostgreSQL 18, Python (FastAPI, psycopg), React, Chart.js, i18next</dd>
          <dt>{t('about.year')}</dt>
          <dd>2026</dd>
        </dl>
      </div>
      <div className="buttons">
        <button className="primary" onClick={onClose} autoFocus>
          OK
        </button>
      </div>
    </Modal>
  )
}
