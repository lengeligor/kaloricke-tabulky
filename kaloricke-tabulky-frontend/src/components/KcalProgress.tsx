interface KcalProgressProps {
  consumed: number
  goal: number
}

export function KcalProgress({ consumed, goal }: KcalProgressProps) {
  const pct = goal <= 0 ? 0 : Math.min(100, (consumed / goal) * 100)
  const remaining = Math.max(0, goal - consumed)

  return (
    <div className="space-y-2">
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full transition-all duration-700 ease-out ${
            pct > 100 ? 'bg-red-500' : 'bg-purple-600'
          }`}
          style={{ width: `${pct}%` }}
        ></div>
      </div>
      <div className="flex justify-between text-xs mt-1">
        <span className="text-gray-600 dark:text-gray-400">{remaining} kcal zostáva</span>
        <span className={`font-medium ${remaining <= 0 ? 'text-red-600' : 'text-gray-700 dark:text-gray-300'}`}>
          {consumed} / {goal} kcal
        </span>
      </div>
    </div>
  )
}