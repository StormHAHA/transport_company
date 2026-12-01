import { cn } from '../../utils/cn.js'

export default function Panel({ title, actions, narrow, className, bodyClassName, children }) {
  return (
    <section className={cn('overflow-hidden rounded-xl border border-line bg-surface shadow-sm', narrow && 'max-w-xl', className)}>
      <header className="flex min-h-11 items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 py-2">
        <h1 className="text-base font-semibold">{title}</h1>
        {actions}
      </header>
      <div className={cn('p-4', bodyClassName)}>{children}</div>
    </section>
  )
}
