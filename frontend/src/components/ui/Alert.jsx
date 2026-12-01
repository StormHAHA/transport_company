import { cn } from '../../utils/cn.js'

export default function Alert({ kind = 'error', children }) {
  if (!children) return null
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={cn('my-2 rounded-md px-3 py-2 text-sm', kind === 'error' ? 'bg-danger-soft text-danger' : 'bg-ok-soft text-ok')}
    >
      {children}
    </div>
  )
}
