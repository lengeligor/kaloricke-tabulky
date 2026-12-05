import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../services/api'
import type { Meal } from '../types'

const MEAL_TYPE_LABELS: Record<string, string> = {
  breakfast: 'Raňajky',
  lunch: 'Obed',
  dinner: 'Vecera',
  snack: 'Snack',
}

export default function Diary() {
  const [meals, setMeals] = useState<Meal[]>([])
  const [savedMeals, setSavedMeals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    api.getMeals(date).then(setMeals)
    api.getSavedMeals().then(setSavedMeals).finally(() => setLoading(false))

    const addSaved = searchParams.get('addSaved')
    if (addSaved) {
      setTimeout(() => {
        window.alert(`Pridané uložené jedlo: ${addSaved} (FR-22, FR-26)`)
        const url = new URL(window.location.href)
        url.searchParams.delete('addSaved')
        window.history.replaceState({}, '', url)
      }, 500)
    }
  }, [date, searchParams])

  const handleDelete = async (id: string) => {
    if (!window.confirm('Naozaj chcete vymazať toto jedlo?')) return
    await api.deleteMeal(id)
    setMeals(meals.filter(m => m.id !== id))
  }

  const handleAddSaved = (saved: any) => {
    navigate(`/analyze?saved=${saved.id}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center">
        <p className="text-gray-600 dark:text-gray-400">Načítavam denník…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-xl mx-auto space-y-5">
        <header className="mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Denník</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">História a úprava záznamov (FR-19)</p>
        </header>

        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
          />
          <button
            onClick={() => navigate('/analyze')}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors"
          >
            + Nové
          </button>
        </div>

        {/* Saved meals quick add (FR-22, FR-26) */}
        {savedMeals.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Uložené jedlá — 1 ťuknutie (FR-22, FR-26)</h3>
            <div className="space-y-2">
              {savedMeals.map((saved) => (
                <div key={saved.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{saved.name}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Použití: {saved.use_count} · {saved.items_json.length} položiek
                    </p>
                  </div>
                  <button
                    onClick={() => handleAddSaved(saved)}
                    className="text-xs bg-purple-600 text-white px-2 py-1 rounded hover:bg-purple-700 transition-colors"
                  >
                    Pridať
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Meals list */}
        <div className="space-y-3">
          {meals.length === 0 ? (
            <div className="text-center py-10 text-gray-500 dark:text-gray-400">
              <span className="text-3xl mb-3 block">📭</span>
              <p>V tomto dni žiadne záznamy.</p>
            </div>
          ) : (
            <>
              {meals.map((meal) => (
                <div key={meal.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        meal.meal_type === 'breakfast' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' :
                        meal.meal_type === 'lunch' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                        meal.meal_type === 'dinner' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' :
                        'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                      }`}>
                        {MEAL_TYPE_LABELS[meal.meal_type]}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(meal.eaten_at).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDelete(meal.id)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                    <div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs">Kalórie</div>
                      <div className="font-bold text-gray-900 dark:text-white">{meal.total_kcal} kcal</div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs">Bielkoviny</div>
                      <div className="font-bold text-gray-900 dark:text-white">{meal.total_protein_g}g</div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs">Sacharidy</div>
                      <div className="font-bold text-gray-900 dark:text-white">{meal.total_carbs_g}g</div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs">Tuky</div>
                      <div className="font-bold text-gray-900 dark:text-white">{meal.total_fat_g}g</div>
                    </div>
                  </div>
                  {meal.items.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">Položky:</p>
                      <div className="flex flex-wrap gap-1">
                        {meal.items.map((item) => (
                          <span key={item.id} className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-700 dark:text-gray-300">
                            {item.name} {Math.round(item.estimated_grams)}g
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {meal.note && (
                    <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-600">
                      <p className="text-sm text-gray-600 dark:text-gray-300 italic">" {meal.note} "</p>
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>

        <div className="mt-6">
          <button
            onClick={() => window.history.back()}
            className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium rounded-xl py-3 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Späť na domov
          </button>
        </div>
      </div>
    </div>
  )
}