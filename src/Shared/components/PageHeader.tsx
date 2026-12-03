interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
}

export default function PageHeader({
  eyebrow,
  title,
  description,
}: PageHeaderProps) {
  return (
    <div className="pb-6">
      {eyebrow && (
        <p className="mb-3 text-[14px] font-normal text-[#af47d2]">
          {eyebrow}
        </p>
      )}
      <h1 className="text-[clamp(32px,4.4vw,48px)] font-light leading-[1.04] tracking-[-0.035em] text-[#130b16]">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-lg text-[16px] leading-[1.7] text-[#685a6d]">
          {description}
        </p>
      )}
    </div>
  )
}
