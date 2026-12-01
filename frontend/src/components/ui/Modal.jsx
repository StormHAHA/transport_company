import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useTranslation } from 'react-i18next'

export default function Modal({ title, onClose, children }) {
  const { t } = useTranslation()
  return (
    <Dialog open onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/45" />
      <div className="fixed inset-0 grid place-items-center p-4">
        <DialogPanel className="flex max-h-[calc(100vh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
          <div className="flex items-center justify-between border-b border-line bg-surface-2 px-4 py-2">
            <DialogTitle className="font-semibold">{title}</DialogTitle>
            <button
              onClick={onClose}
              aria-label={t('common.close')}
              className="cursor-pointer rounded px-1.5 text-xl leading-none text-muted hover:bg-surface hover:text-ink"
            >
              ×
            </button>
          </div>
          <div className="overflow-auto p-4">{children}</div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
