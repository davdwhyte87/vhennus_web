import { Eye, EyeOff } from 'lucide-react'
import { useState, type ChangeEvent, type FocusEvent, type ReactNode } from 'react'

interface AppInputProps {
  label?: string
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
  autoComplete?: string
  name?: string
  id?: string
  disabled?: boolean
  error?: string
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void
  className?: string
  required?: boolean
  rightElement?: ReactNode
}

export default function AppInput({
  label,
  value,
  onChange,
  placeholder = '',
  type = 'text',
  autoComplete,
  name,
  id,
  disabled = false,
  error,
  onBlur,
  onKeyDown,
  className = '',
  required = false,
  rightElement,
}: AppInputProps) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword && visible ? 'text' : type
  const inputId = id || name || undefined
  const hasRightSlot = isPassword || !!rightElement

  return (
    <div className={`block text-left ${className}`}>
      {label && (
        <label htmlFor={inputId} className="mb-2 block text-left text-sm font-normal text-[#130b16]">
          {label}
        </label>
      )}
      <span className="relative block">
        <input
          id={inputId}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          className={`h-14 w-full rounded-2xl border bg-white px-5 text-base text-[#130b16] outline-none transition-[border,box-shadow] placeholder:text-[#85758a] focus:border-[#af47d2] focus:ring-4 focus:ring-[#af47d2]/15 disabled:cursor-not-allowed disabled:opacity-60 ${hasRightSlot ? 'pr-12' : ''} ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-[#eee3f2]'}`}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            disabled={disabled}
            className="absolute inset-y-0 right-1 grid w-12 place-items-center text-[#685a6d] hover:text-[#af47d2] disabled:opacity-50"
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        ) : (
          rightElement && <span className="absolute inset-y-0 right-0 flex items-center">{rightElement}</span>
        )}
      </span>
      {error && <p className="mt-2 text-left text-sm text-red-600">{error}</p>}
    </div>
  )
}
