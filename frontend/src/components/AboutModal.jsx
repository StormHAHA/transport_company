import { useTranslation } from 'react-i18next'
import Button from './ui/Button.jsx'
import { Buttons } from './ui/Field.jsx'
import Modal from './ui/Modal.jsx'

export default function AboutModal({ onClose }) {
  const { t } = useTranslation()
  const rows = [
    [t('about.author'), t('about.authorValue')],
    [t('about.discipline'), t('about.disciplineValue')],
    [t('about.stack'), 'PostgreSQL 18, Python (FastAPI, psycopg), React, Tailwind CSS, Chart.js, i18next'],
    [t('about.year'), '2026'],
  ]
  return (
    <Modal title={t('about.title')} onClose={onClose}>
      <h2 className="mb-1 text-xl font-semibold">{t('app.name')}</h2>
      <p className="mb-2">{t('about.version', { version: '2.2' })}</p>
      <p className="mb-3">{t('about.description')}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Buttons>
        <Button variant="primary" onClick={onClose} data-autofocus>
          OK
        </Button>
      </Buttons>
    </Modal>
  )
}
