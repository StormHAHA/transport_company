import { cn } from '../../utils/cn.js'

export const inputClass =
  'w-full min-w-0 rounded-md border border-line bg-surface px-2.5 py-1.5 aria-invalid:border-danger aria-invalid:bg-danger-soft'

export const checkboxClass = 'size-4 cursor-pointer accent-accent'

export function Field({ label, htmlFor, required, className, children }) {
  return (
    <div className={cn('mb-3 flex flex-col gap-1', className)}>
      <label htmlFor={htmlFor} className="text-sm text-muted">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
    </div>
  )
}

export function Buttons({ children }) {
  return <div className="mt-4 flex justify-end gap-2">{children}</div>
}
