import type { ReactNode } from 'react'

interface AppCardProps {
  children: ReactNode
  className?: string
}

export default function AppCard({ children, className = '' }: AppCardProps) {
  return (
    <div
      className={[
        'rounded-[24px] border border-[#eee3f2] bg-white',
        'p-5 shadow-[0_24px_48px_-32px_rgba(115,37,141,.25)] sm:p-7',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  )
}
