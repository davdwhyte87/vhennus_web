import type { ReactNode } from 'react'

interface Props {
  icon: ReactNode
  title: string
  text: string
  cta: string
  onClick: () => void
  extra?: ReactNode
}

export default function RailCard({ icon, title, text, cta, onClick, extra }: Props) {
  return (
    <div className="rounded-[24px] border border-[#e9e9ec] bg-white p-5">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f5f5f7] text-[#120a16]">{icon}</span>
        <p className="flex-1 text-[16px] font-bold">{title}</p>
        {extra}
      </div>
      <p className="mt-3 text-[14px] leading-[1.5] text-[#5e5668]">{text}</p>
      <button
        type="button"
        onClick={onClick}
        className="mt-3.5 w-full rounded-full border border-[#120a16] py-3 text-[15px] font-semibold transition-colors hover:bg-[#f5f5f7]"
      >
        {cta}
      </button>
    </div>
  )
}
