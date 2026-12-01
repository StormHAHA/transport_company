import { cn } from '../../utils/cn.js'

export default function Toolbar({ className, children }) {
  return <div className={cn('mb-3 flex flex-wrap items-center gap-2', className)}>{children}</div>
}
