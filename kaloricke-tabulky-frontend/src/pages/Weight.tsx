import { useState, useEffect } from 'react'
import { api } from '../services/api'
import type { WeightEntry } from '../types'

export default function Weight() {
  const [entries, setEntries] = useState<WeightEntry[]>([])
  const [newWeight, setNewWeight] = useState('')
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0])
  const [error, setError] = useState('')

  useEffect(() => {
    api.getWeightEntries().then(setEntries)
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const kg = parseFloat(newWeight)
    if (isNaN(kg) || kg <= 0 || kg > 300) {
      setError('Zadajte platnú váhu v kg')
      return
    }
    try {
      const entry = await api.addWeightEntry({ user_id: '1', measured_on: newDate, kg })
      setEntries([entry, ...entries])
      setNewWeight('')
    } catch (err: any) {
      setError(err.message || 'Zápis váhy zlyhal')
    }
  }

  // 7-day moving average (FR-28, FR-29)
  const sorted = [...entries].sort((a, b) => a.measured_on.localeCompare(b.measured_on))
  const averages = sorted.map((_, i, arr) => {
    const start = Math.max(0, i - 6)
    const window = arr.slice(start, i + 1)
    const avg = window.reduce((sum, e) => sum + e.kg, 0) / window.length
    return { date: arr[i].measured_on, avg: Math.round(avg * 10) / 10 }
  })

  const latest = sorted[sorted.length - 1]
  const trend = averages.length >= 2
    ? ((averages[averages.length - 1].avg - averages[0].avg) / ((averages.length - 1) / 7))
    : 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-xl mx-auto space-y-5">
        <header className="mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Váha a trend (FR-28)</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Pravidelný zápis váhy pomáha sledovať pokrok. 7-dňový kĺzavý priemer.
          </p>
        </header>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Latest weight + trend */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Aktuálna váha</h3>
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-5xl font-bold text-purple-600 dark:text-purple-400">
              {latest ? latest.kg : '--'} kg
            </span>
            {latest && trend !== 0 && (
              <span className={`text-lg font-medium ${trend < 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {trend < 0 ? '↓' : '↑'} {Math.abs(trend).toFixed(1)} kg/týždeň
              </span>
            )}
          </div>
          {trend !== 0 && Math.abs(trend) > 1 && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <p className="text-sm text-amber-700 dark:text-amber-300">
                ⚠️ Rýchle tempo zmeny váhy ({trend > 0 ? 'nárast' : 'úbytok'}). Konzultujte s odborníkom (FR-29).
              </p>
            </div>
          )}
        </div>

        {/* Add weight form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Zápis váhy</h3>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <input
                type="number"
                step="0.1"
                min="20"
                max="300"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="kg"
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-purple-600 text-white font-medium rounded-xl py-3 hover:bg-purple-700 transition-colors"
            >
              Uložiť váhu
            </button>
          </form>
        </div>

        {/* Trend chart (simple SVG) */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Trend váhy (7-dňový priemer)</h3>
          {averages.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">Žiadne záznamy váhy.</p>
          ) : (
            <div className="h-64 w-full flex items-end gap-1 px-2 pb-4">
              {averages.map((point, i) => {
                const maxAvg = Math.max(...averages.map(p => p.avg))
                const minAvg = Math.min(...averages.map(p => p.avg))
                const h = maxAvg === minAvg ? 100 : ((point.avg - minAvg) / (maxAvg - minAvg)) * 100
                const isLast = i === averages.length - 1
                return (
                  <div
                    key={point.date}
                    className="flex-1 flex flex-col items-center gap-1"
                  >
                    <div
                      className={`w-full bg-purple-600 rounded-t-sm transition-all duration-500 ${isLast ? 'shadow-[0_0_10px_rgba(168,85,247,0.5)]' : ''}`}
                      style={{ height: `${Math.max(h, 15)}%` }}
                    ></div>
                    <span className={`text-[10px] ${isLast ? 'font-bold text-purple-600 dark:text-purple-400' : 'text-gray-400 dark:text-gray-500'}`}>
                      {point.avg} kg
                    </span>
                    <span className="text-[10px] text-gray-400 dark:text-gray-500">
                      {new Date(point.date).toLocaleDateString('sk-SK', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}