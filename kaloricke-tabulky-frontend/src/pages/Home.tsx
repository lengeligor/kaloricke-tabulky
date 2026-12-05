import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import type { DailySummary } from '../types'

const MEAL_TYPE_LABELS: Record<string, string> = {
  breakfast: 'Raňajky',
  lunch: 'Obed',
  dinner: 'Vecera',
  snack: 'Snack',
}

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [summary, setSummary] = useState<DailySummary | null>(null)
  const [loading, setLoading] = useState(true)

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    api.getDailySummary(today).then(setSummary).finally(() => setLoading(false))
  }, [today])

  const handleAnalyze = () => navigate('/analyze')

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 animate-pulse">
          <div className="w-8 h-8 rounded-full bg-[#007aff]/20"></div>
          <p className="text-[13px] text-[#86868b] dark:text-[#8e8e93]">Načítavam denný prehľad…</p>
        </div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[24px] p-6 text-center shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 max-w-md mx-auto">
          <h1 className="text-xl font-semibold text-[#1d1d1f] dark:text-white mb-2">Chyba</h1>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-sm mb-4">Nepodarilo sa načítať dáta.</p>
          <button onClick={() => window.location.reload()} className="bg-[#007aff] text-white font-medium rounded-[14px] py-3 px-6 text-sm hover:bg-[#0066cc] transition-colors">Skúsiť znova</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
      <div className="max-w-[430px] mx-auto space-y-4">
        {/* Header */}
        <header className="flex items-end justify-between mb-1">
          <div>
            <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-white tracking-tight">Domov</h1>
            <p className="text-[#86868b] dark:text-[#8e8e93] text-sm mt-0.5">
              {new Date().toLocaleDateString('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          <span className="text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] bg-[#f2f2f7] dark:bg-[#2c2c2e] px-3 py-1 rounded-full border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
            {user?.name}
          </span>
        </header>

        {/* Daily Goal Card */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Denný cieľ</h3>
          <div className="flex items-end justify-between gap-3 mb-5">
            <div className="text-4xl font-bold text-[#007aff]">
              {summary.remaining_kcal} kcal zostáva
            </div>
            <div className="text-right">
              <div className="text-[12px] text-[#86868b] dark:text-[#8e8e93]">z {summary.goal_kcal} kcal</div>
              <div className={`font-medium ${summary.remaining_kcal <= 0 ? 'text-[#ff453a]' : 'text-[#32d74b]'}`}>
                {summary.remaining_protein_g}g bielkovín
              </div>
            </div>
          </div>
          <div className="h-2 w-full bg-[#f2f2f7] dark:bg-[#2c2c2e] rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-[#007aff] to-[#32d74b] rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, (summary.consumed_kcal / summary.goal_kcal) * 100))}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[11px] text-[#86868b] dark:text-[#8e8e93]">
            <span>{summary.consumed_kcal} / {summary.goal_kcal} kcal</span>
            <span>{summary.remaining_kcal} zostáva</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="p-3 rounded-[16px] bg-[#f2f2f7] dark:bg-[#2c2c2e] border border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50">
              <div className="text-[10px] text-[#86868b] dark:text-[#8e8e93] uppercase tracking-wider mb-0.5">Bielkoviny</div>
              <div className="font-semibold text-[#1d1d1f] dark:text-white">{summary.consumed_protein_g}g / {summary.goal_protein_g}g</div>
            </div>
            <div className="p-3 rounded-[16px] bg-[#f2f2f7] dark:bg-[#2c2c2e] border border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50">
              <div className="text-[10px] text-[#86868b] dark:text-[#8e8e93] uppercase tracking-wider mb-0.5">Sacharidy / Tuky</div>
              <div className="font-semibold text-[#1d1d1f] dark:text-white">
                {summary.consumed_carbs_g}g / {summary.consumed_fat_g}g
              </div>
            </div>
          </div>
        </div>

        {/* Quick Add */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Rýchle pridanie</h3>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mb-5">Odfotíte jedlo a AI ho analyzuje (FR-5, FR-6)</p>
          <button
            onClick={handleAnalyze}
            className="w-full bg-[#007aff] text-white font-medium rounded-[20px] py-4 px-6 text-sm shadow-[0_10px_20px_rgba(0,122,255,0.2)] hover:bg-[#0066cc] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <span className="text-2xl">📸</span>
            <span>Odfotovať jedlo</span>
          </button>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={() => navigate('/diary')}
              className="bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white font-medium rounded-[16px] py-3 text-sm hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] transition-colors border border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50"
            >
              Denník
            </button>
            <button
              onClick={() => navigate('/weight')}
              className="bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white font-medium rounded-[16px] py-3 text-sm hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] transition-colors border border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50"
            >
              Váha
            </button>
          </div>
        </div>

        {/* Today's Meals */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Dnes už najedené</h3>
          {summary.meals.length === 0 ? (
            <div className="text-center py-10 text-[#86868b] dark:text-[#8e8e93]">
              <span className="text-3xl mb-3 block opacity-50">🍽️</span>
              <p className="text-[13px]">Žiadne záznamy. Odfotite prvé jedlo.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {summary.meals.map((meal) => (
                <div key={meal.id} className="p-4 rounded-[20px] bg-[#f2f2f7] dark:bg-[#2c2c2e] border border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
  meal.meal_type === 'breakfast' ? 'bg-[#007aff]/10 text-[#007aff]' :
  meal.meal_type === 'lunch' ? 'bg-[#32d74b]/10 text-[#32d74b]' :
  meal.meal_type === 'dinner' ? 'bg-[#ff9f0a]/10 text-[#ff9f0a]' :
  'bg-[#bf5af2]/10 text-[#bf5af2]'
}`}>
                        {MEAL_TYPE_LABELS[meal.meal_type]}
                      </span>
                      {meal.note && (
                        <span className="text-[11px] text-[#86868b] dark:text-[#8e8e93] italic">" {meal.note} "</span>
                      )}
                    </div>
                    <h4 className="font-semibold text-[#1d1d1f] dark:text-white truncate leading-tight">{meal.items.map(i => i.name).join(', ')}</h4>
                    <div className="flex items-center gap-3 text-[12px] text-[#86868b] dark:text-[#8e8e93] mt-1.5">
                      <span>🔥 {meal.total_kcal} kcal</span>
                      <span className="px-1">•</span>
                      <span>🥩 {meal.total_protein_g}g</span>
                      <span className="px-1">•</span>
                      <span>🍞 {meal.total_carbs_g}g</span>
                      <span className="px-1">•</span>
                      <span>🥑 {meal.total_fat_g}g</span>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/diary/${meal.id}`)}
                    className="text-[#86868b] dark:text-[#8e8e93] hover:text-[#007aff] ml-2 p-1"
                    aria-label="Upraviť jedlo"
                  >
                    ✏️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <div className="bg-[#fff9e6] dark:bg-[#ff453a]/10 border border-[#ff9f0a]/30 dark:border-[#ff453a]/30 rounded-[20px] p-4 mt-2">
          <p className="text-[11px] text-[#8a5a00] dark:text-[#ff9f0a] font-medium leading-relaxed">
            ⚠️ Neposkytujeme lekárske rady. Údaje sú odhady (±20–30 %). Ciele nastavte v Nastaveniach.
          </p>
        </div>
      </div>
    </div>
  )
}