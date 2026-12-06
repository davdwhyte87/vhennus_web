/**
 * Vhennus logo: the Aquarius mark (from public/vhennusicon2.svg) + wordmark.
 * Purple on light backgrounds, white on dark / violet backgrounds.
 */
const WAVE =
  'c 1.411,-2.822 3.206,-5.451 5.32,-7.793 0.731,-0.81 1.557,-1.62 2.615,-1.889 2.144,-0.546 4.2,1.394 4.935,3.481 0.735,2.087 0.643,4.381 1.246,6.509 0.604,2.129 2.327,4.264 4.536,4.127 1.462,-0.091 2.672,-1.149 3.637,-2.25 3.278,-3.738 5.219,-8.626 9.047,-11.798 1.904,-1.578 4.575,-2.668 6.837,-1.67 2.87,1.267 3.486,4.947 4.325,7.97 1.171,4.224 3.96,8.443 8.229,9.439 3.527,0.823 7.293,-0.813 9.811,-3.417 2.518,-2.604 3.977,-6.045 5.084,-9.494'

interface MarkProps {
  className?: string
  color?: string
}

export function AquariusMark({ className = 'h-6 w-auto', color = 'currentColor' }: MarkProps) {
  return (
    <svg
      viewBox="426 368 73 46"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={`m 428.64,383.686 ${WAVE}`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`m 428.64,404.225 ${WAVE}`} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </svg>
  )
}

interface LogoProps {
  tone?: 'purple' | 'white'
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

const SIZES = {
  sm: { mark: 'h-[18px]', text: 'text-[18px]' },
  md: { mark: 'h-[22px]', text: 'text-[21px]' },
  lg: { mark: 'h-[26px]', text: 'text-[24px]' },
}

export default function Logo({ tone = 'purple', size = 'md', showText = true, className = '' }: LogoProps) {
  const color = tone === 'white' ? '#ffffff' : '#6e1fa3'
  const s = SIZES[size]
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <AquariusMark className={`${s.mark} w-auto`} color={color} />
      {showText && (
        <span className={`${s.text} font-bold tracking-[-0.03em]`} style={{ color }}>
          Vhennus
        </span>
      )}
    </span>
  )
}
