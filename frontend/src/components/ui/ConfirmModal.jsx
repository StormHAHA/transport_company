import { useTranslation } from 'react-i18next'
import Button from './Button.jsx'
import { Buttons } from './Field.jsx'
import Modal from './Modal.jsx'

export default function ConfirmModal({ message, onConfirm, onCancel }) {
  const { t } = useTranslation()
  return (
    <Modal title={t('confirm.title')} onClose={onCancel}>
      <p>{message}</p>
      <Buttons>
        <Button variant="danger" onClick={onConfirm} data-autofocus>
          {t('common.delete')}
        </Button>
        <Button onClick={onCancel}>{t('common.cancel')}</Button>
      </Buttons>
    </Modal>
  )
}
