import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  type?: 'button' | 'submit' | 'reset'
  className?: string
}

const SIZE_STYLES = {
  sm: 'px-4 py-2 text-[14px]',
  md: 'px-5 py-2.5 text-[15px]',
  lg: 'px-6 py-3.5 text-[15px]',
}

const VARIANT_STYLES = {
  primary: 'bg-[#6e1fa3] text-white hover:bg-[#5b1a8a] focus:ring-[#6e1fa3]/40',
  secondary:
    'border border-[#120a16] bg-white text-[#120a16] hover:bg-[#f5f5f7] focus:ring-[#120a16]/20',
  outline:
    'border border-[#e9e9ec] bg-white text-[#120a16] hover:border-[#120a16] focus:ring-[#120a16]/20',
  ghost: 'bg-transparent text-[#120a16] hover:bg-[#f5f5f7] focus:ring-[#120a16]/20',
  dark: 'bg-[#120a16] text-white hover:bg-[#2b2530] focus:ring-[#120a16]/30',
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
    'rounded-full font-semibold transition-colors duration-200',
    'focus:outline-none focus:ring-4',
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
