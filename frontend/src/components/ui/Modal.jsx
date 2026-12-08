import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useModalOpen } from './ModalPresence.jsx'

export default function Modal({ title, onClose, children }) {
  const { t } = useTranslation()
  const open = useModalOpen()
  // первый кадр окно закрыто, иначе анимация появления не запустится
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <Dialog open={mounted && open} onClose={onClose} className="relative z-50">
      <DialogBackdrop transition className="fixed inset-0 bg-black/45 transition-opacity duration-200 ease-out data-closed:opacity-0" />
      <div className="fixed inset-0 grid place-items-center p-4">
        <DialogPanel
          transition
          inert={!open}
          className="flex max-h-[calc(100vh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl transition-[opacity,translate,scale] duration-250 ease-out data-closed:opacity-0 data-leave:duration-150 motion-safe:data-closed:translate-y-4 motion-safe:data-closed:scale-95"
        >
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
