interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  action?: React.ReactNode
}

export default function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-4 pb-5">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#8e8496]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[26px] font-bold leading-[1.1] tracking-[-0.03em] text-[#120a16] sm:text-[30px]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-lg text-[15px] leading-[1.55] text-[#8e8496]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
