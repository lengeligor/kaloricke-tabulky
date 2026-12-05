import { useCallback } from 'react'

interface PortionChipsProps {
  value: number
  onChange: (multiplier: number) => void
  disabled?: boolean
}

const MULTIPLIERS = [0.5, 0.75, 1, 1.5, 2]

export function PortionChips({ value, onChange, disabled }: PortionChipsProps) {
  const handleSelect = useCallback((m: number) => {
    if (disabled) return
    onChange(m)
  }, [onChange, disabled])

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-2">
        Porcia:
      </span>
      {MULTIPLIERS.map((m) => (
        <button
          key={m}
          onClick={() => handleSelect(m)}
          disabled={disabled}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
            Math.abs(value - m) < 0.01
              ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
              : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
          }`}
          aria-pressed={Math.abs(value - m) < 0.01}
        >
          {m === 0.5 ? '½×' : m === 0.75 ? '¾×' : m === 1 ? '1×' : m === 1.5 ? '1,5×' : '2×'}
        </button>
      ))}
    </div>
  )
}