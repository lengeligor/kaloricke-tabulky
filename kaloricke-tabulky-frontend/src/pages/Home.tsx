import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import type { DailySummary } from '../types'
import { KcalProgress } from '../components/KcalProgress'

const MEAL_TYPE_LABELS: Record<string, string> = {
  breakfast: 'Raňajky',
  lunch: 'Obed',
  dinner: 'Vecera',
  snack: 'Snack',
}

const mealTypeColor: Record<string, string> = {
  breakfast: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  lunch: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  dinner: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
  snack: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <div className="w-12 h-12 rounded-full bg-purple-200 dark:bg-purple-800"></div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Načítavam denní prehľad…</p>
        </div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center shadow-xl">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Chyba</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">Nepodarilo sa načítať dáta.</p>
            <button onClick={() => window.location.reload()} className="bg-purple-600 text-white px-4 py-2 rounded-lg">Skúsiť znova</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-xl mx-auto space-y-5">
        {/* Header */}
        <header className="flex items-end justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Domov</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {new Date().toLocaleDateString('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          <span className="text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full">
            Prihlásený ako: {user?.name}
          </span>
        </header>

        {/* Daily Goal Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Denný cieľ</h3>
          <div className="flex items-baseline justify-between gap-4">
            <div className="text-4xl font-bold text-purple-600 dark:text-purple-400">
              {summary.remaining_kcal} kcal zostáva
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 dark:text-gray-400">z {summary.goal_kcal} kcal</div>
              <div className={`font-medium ${summary.remaining_kcal <= 0 ? 'text-red-600' : 'text-green-600 dark:text-green-400'}`}>
                {summary.remaining_protein_g}g bielkovín zostáva
              </div>
            </div>
          </div>
          <KcalProgress consumed={summary.consumed_kcal} goal={summary.goal_kcal} />
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bielkoviny</div>
              <div className="font-bold text-gray-900 dark:text-white">{summary.consumed_protein_g}g / {summary.goal_protein_g}g</div>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sacharidy / Tuky</div>
              <div className="font-bold text-gray-900 dark:text-white">
                {summary.consumed_carbs_g}g / {summary.consumed_fat_g}g
              </div>
            </div>
          </div>
        </div>

        {/* Quick Add */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Rýchle pridanie</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">Odfotíte jedlo a AI ho analyzuje (FR-5, FR-6)</p>
          <button
            onClick={handleAnalyze}
            className="w-full bg-purple-600 text-white font-medium rounded-xl py-4 px-6 hover:bg-purple-700 transition-colors shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <span className="text-2xl">📸</span>
            <span>Odfotovať jedlo</span>
          </button>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/diary')}
              className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium rounded-xl py-3 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
            >
              Denník
            </button>
            <button
              onClick={() => navigate('/weight')}
              className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium rounded-xl py-3 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
            >
              Váha
            </button>
          </div>
        </div>

        {/* Today's Meals */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Dnes už najedené</h3>
          {summary.meals.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <span className="text-2xl mb-2 block">🍽️</span>
              Žiadne záznamy. Odfotite prvé jedlo.
            </div>
          ) : (
            <div className="space-y-3">
              {summary.meals.map((meal) => (
                <div key={meal.id} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${mealTypeColor[meal.meal_type]}`}>
                        {MEAL_TYPE_LABELS[meal.meal_type]}
                      </span>
                      {meal.note && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 italic">" {meal.note} "</span>
                      )}
                    </div>
                    <h4 className="font-semibold text-gray-900 dark:text-white truncate">{meal.items.map(i => i.name).join(', ')}</h4>
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300 mt-1">
                      <span>🔥 {meal.total_kcal} kcal</span>
                      <span>🥩 {meal.total_protein_g}g B</span>
                      <span>🍞 {meal.total_carbs_g}g S</span>
                      <span>🥑 {meal.total_fat_g}g T</span>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/diary/${meal.id}`)}
                    className="text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 ml-2"
                    aria-label="Upraviť jedlo"
                  >
                    ✏️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Safety disclaimer (FR-40) */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mt-4">
          <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
            ⚠️ Neposkytujeme lekárske rady. Údaje sú odhady (±20–30 %). Konkrétne ciele nastavte v Nastaveniach.
          </p>
        </div>
      </div>
    </div>
  )
}