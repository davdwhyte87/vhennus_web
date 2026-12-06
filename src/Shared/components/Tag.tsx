import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

interface TagProps {
  children: ReactNode
  selected?: boolean
  onClick?: () => void
  disabled?: boolean
}

/** Pill tag for skills, interests and categories. Selected = filled ink. */
export default function Tag({ children, selected = false, onClick, disabled }: TagProps) {
  const cls = [
    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors',
    selected ? 'bg-[#120a16] text-white' : 'border border-[#e9e9ec] bg-white text-[#120a16]',
    onClick && !selected ? 'hover:border-[#120a16]' : '',
    disabled ? 'cursor-not-allowed opacity-50' : '',
  ].join(' ')
  const content = (
    <>
      {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      {children}
    </>
  )
  return onClick ? (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={selected} className={cls}>
      {content}
    </button>
  ) : (
    <span className={cls}>{content}</span>
  )
}
