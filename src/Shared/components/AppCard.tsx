import type { ReactNode } from 'react'

interface AppCardProps {
  children: ReactNode
  className?: string
}

export default function AppCard({ children, className = '' }: AppCardProps) {
  return (
    <div className={['rounded-[24px] border border-[#e9e9ec] bg-white p-5 sm:p-6', className].join(' ')}>
      {children}
    </div>
  )
}
