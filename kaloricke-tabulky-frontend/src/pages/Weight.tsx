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
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
      <div className="max-w-[430px] mx-auto space-y-4">
        <header className="mb-1">
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-white tracking-tight">Váha a trend (FR-28)</h1>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mt-0.5">
            Pravidelný zápis váhy pomáha sledovať pokrok. 7-dňový kĺzavý priemer.
          </p>
        </header>

        {error && (
          <div className="bg-[#ffe5e5] dark:bg-[#ff453a]/10 border border-[#ff453a]/20 dark:border-[#ff453a]/30 text-[#ff453a] dark:text-[#ff453a] px-4 py-3 rounded-[16px] text-sm font-medium">
            {error}
          </div>
        )}

        {/* Latest weight + trend */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Aktuálna váha</h3>
          <div className="flex items-baseline gap-2 mb-5">
            <span className="text-5xl font-bold text-[#007aff]">
              {latest ? latest.kg : '--'} kg
            </span>
            {latest && trend !== 0 && (
              <span className={`text-lg font-medium ${trend < 0 ? 'text-[#32d74b]' : 'text-[#ff453a]'}`}>
                {trend < 0 ? '↓' : '↑'} {Math.abs(trend).toFixed(1)} kg/týždeň
              </span>
            )}
          </div>
          {trend !== 0 && Math.abs(trend) > 1 && (
            <div className="bg-[#fff9e6] dark:bg-[#ff453a]/10 border border-[#ff9f0a]/30 dark:border-[#ff453a]/30 rounded-[16px] p-3">
              <p className="text-[11px] text-[#8a5a00] dark:text-[#ff9f0a] font-medium">
                ⚠️ Rýchle tempo zmeny váhy ({trend > 0 ? 'nárast' : 'úbytok'}). Konzultujte s odborníkom (FR-29).
              </p>
            </div>
          )}
        </div>

        {/* Add weight form */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Zápis váhy</h3>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] outline-none text-sm"
              />
              <input
                type="number"
                step="0.1"
                min="20"
                max="300"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="kg"
                className="px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] outline-none text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#007aff] text-white font-medium rounded-[20px] py-3 text-sm shadow-[0_10px_20px_rgba(0,122,255,0.2)] hover:bg-[#0066cc] active:scale-[0.98] transition-all"
            >
              Uložiť váhu
            </button>
          </form>
        </div>

        {/* Trend chart */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Trend váhy (7-dňový priemer)</h3>
          {averages.length === 0 ? (
            <p className="text-[#86868b] dark:text-[#8e8e93] text-center py-8">Žiadne záznamy váhy.</p>
          ) : (
            <div className="h-64 w-full flex items-end gap-1 px-2 pb-4">
              {averages.map((point, i) => {
                const maxAvg = Math.max(...averages.map(p => p.avg))
                const minAvg = Math.min(...averages.map(p => p.avg))
                const h = maxAvg === minAvg ? 100 : ((point.avg - minAvg) / (maxAvg - minAvg)) * 100
                const isLast = i === averages.length - 1
                return (
                  <div key={point.date} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full bg-[#007aff] rounded-t-sm transition-all duration-500 ${isLast ? 'shadow-[0_0_10px_rgba(0,122,255,0.4)]' : ''}`}
                      style={{ height: `${Math.max(h, 12)}%` }}
                    ></div>
                    <span className={`text-[10px] ${isLast ? 'font-bold text-[#007aff]' : 'text-[#86868b] dark:text-[#4b4b4d]'}`}>
                      {point.avg} kg
                    </span>
                    <span className="text-[10px] text-[#86868b] dark:text-[#4b4b4d]">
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