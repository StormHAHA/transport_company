import { cn } from '../../utils/cn.js'

const VARIANTS = {
  default: 'border-line bg-surface hover:bg-surface-2',
  primary: 'border-accent bg-accent text-on-accent hover:brightness-110',
  danger: 'border-danger bg-danger text-white hover:brightness-110',
  ghost: 'border-transparent bg-transparent hover:bg-surface-2',
}

const SIZES = {
  md: 'px-3 py-1.5',
  sm: 'px-2 py-1 text-sm',
}

export default function Button({ variant = 'default', size = 'md', type = 'button', className, ...props }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border whitespace-nowrap transition-[background-color,filter,opacity,scale] duration-150 ease-out motion-safe:not-disabled:active:scale-[0.97] disabled:cursor-default disabled:opacity-50 disabled:hover:brightness-100',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  )
}
