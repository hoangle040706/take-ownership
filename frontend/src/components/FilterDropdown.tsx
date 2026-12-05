import { useEffect, useRef, useState } from 'react'

export interface DropdownOption {
  value: string
  label: string
}

interface FilterDropdownProps {
  label: string
  value: string
  options: DropdownOption[]
  onChange: (value: string) => void
  variant?: 'pill' | 'field'
  align?: 'left' | 'right'
}

export default function FilterDropdown({
  label,
  value,
  options,
  onChange,
  variant = 'pill',
  align = 'left',
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const current = options.find((o) => o.value === value) ?? options[0]
  const isField = variant === 'field'

  return (
    <div className={`dropdown ${isField ? 'dropdown-block' : ''}`} ref={rootRef}>
      <button
        type="button"
        className={`dropdown-trigger ${isField ? 'dropdown-trigger-field' : ''} ${open ? 'is-open' : ''}`}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="dropdown-label">{current?.label ?? label}</span>
        <svg
          className={`dropdown-chevron ${open ? 'is-open' : ''}`}
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul
          className={`dropdown-menu ${align === 'right' ? 'dropdown-menu-right' : ''}`}
          role="listbox"
          aria-label={label}
        >
          {options.map((opt) => {
            const selected = opt.value === value
            return (
              <li key={opt.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  className={`dropdown-item ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    onChange(opt.value)
                    setOpen(false)
                  }}
                >
                  <span>{opt.label}</span>
                  {selected && <span className="dropdown-dot" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
