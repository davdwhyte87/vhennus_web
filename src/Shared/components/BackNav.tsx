import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

interface BackNavProp {
  title?: string
  className?: string
  right?: ReactNode
}

const BackNav: React.FC<BackNavProp> = ({ title, className = '', right }) => {
  const navigate = useNavigate()

  return (
    <nav
      className={[
        'sticky top-0 z-40 mb-4 flex h-16 items-center gap-3 bg-white/95 backdrop-blur-md',
        className,
      ].join(' ')}
    >
      <button
        onClick={() => navigate(-1)}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e9e9ec] bg-white transition-colors hover:border-[#120a16]"
        aria-label="Go back"
      >
        <ArrowLeft className="h-5 w-5 text-[#120a16]" />
      </button>

      {title && (
        <h1 className="min-w-0 flex-1 truncate text-[20px] font-bold tracking-[-0.02em] text-[#120a16] sm:text-[24px]">
          {title}
        </h1>
      )}
      {right && <div className="ml-auto flex items-center gap-2">{right}</div>}
    </nav>
  )
}

export default BackNav
