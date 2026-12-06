const PALETTE = ['#6e1fa3', '#e2582f', '#3b57d9', '#0e7490', '#2f9e7a', '#e0a100', '#c2410c', '#7c3aed']

function colorFor(seed: string) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return PALETTE[h % PALETTE.length]
}

interface AvatarProps {
  src?: string | null
  name?: string | null
  size?: number
  className?: string
  ring?: boolean
}

/** Round avatar: photo when available, otherwise a coloured initial. */
export default function Avatar({ src, name, size = 44, className = '', ring = false }: AvatarProps) {
  const label = (name || '?').replace(/^@/, '')
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) }
  const ringCls = ring ? 'ring-4 ring-white' : ''
  if (src) {
    return (
      <img
        src={src}
        alt={label}
        style={style}
        className={`shrink-0 rounded-full object-cover ${ringCls} ${className}`}
        loading="lazy"
      />
    )
  }
  return (
    <span
      style={{ ...style, background: colorFor(label) }}
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${ringCls} ${className}`}
      aria-label={label}
    >
      {label.charAt(0).toUpperCase()}
    </span>
  )
}
