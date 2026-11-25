import { useTranslation } from 'react-i18next'
import Modal from './Modal.jsx'

export default function ConfirmModal({ message, onConfirm, onCancel }) {
  const { t } = useTranslation()
  return (
    <Modal title={t('confirm.title')} onClose={onCancel}>
      <p>{message}</p>
      <div className="buttons">
        <button className="danger" onClick={onConfirm} autoFocus>
          {t('common.delete')}
        </button>
        <button onClick={onCancel}>{t('common.cancel')}</button>
      </div>
    </Modal>
  )
}
