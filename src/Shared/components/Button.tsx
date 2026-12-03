import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  type?: 'button' | 'submit' | 'reset'
  className?: string
}

const SIZE_STYLES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-5 py-2.5 text-[15px]',
  lg: 'px-7 py-3.5 text-[15px]',
}

const VARIANT_STYLES = {
  primary:
    'bg-[#912fb1] text-white shadow-[0_14px_30px_-14px_rgba(115,37,141,.8)] hover:bg-[#73258d] focus:ring-[#af47d2]',
  secondary:
    'border border-[#912fb1] bg-transparent text-[#912fb1] hover:bg-[#912fb1] hover:text-white focus:ring-[#af47d2]',
  outline:
    'border border-[#eee3f2] bg-white text-[#130b16] hover:border-[#912fb1] focus:ring-[#af47d2]',
  ghost: 'bg-transparent text-[#130b16] hover:bg-[#fbf5fc] focus:ring-[#af47d2]',
}

const AppButton: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'lg',
  disabled = false,
  loading = false,
  fullWidth = false,
  type = 'button',
  className = '',
}) => {
  const isDisabled = disabled || loading
  const buttonClassName = [
    'inline-flex items-center justify-center gap-2',
    'rounded-full font-normal transition-[background,border,color,transform] duration-300',
    'enabled:hover:-translate-y-0.5',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-60',
    SIZE_STYLES[size],
    VARIANT_STYLES[variant],
    fullWidth ? 'w-full' : '',
    className,
  ].join(' ')

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={buttonClassName}
    >
      {loading && <Loader2 className="h-5 w-5 animate-spin" />}
      {children}
    </button>
  )
}

export default AppButton
