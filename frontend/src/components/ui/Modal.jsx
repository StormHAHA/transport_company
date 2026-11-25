import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

export default function Modal({ title, onClose, children, wide }) {
  const { t } = useTranslation()
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'window modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="window-title">
          <span>{title}</span>
          <button className="close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>
        <div className="window-body">{children}</div>
      </div>
    </div>
  )
}
