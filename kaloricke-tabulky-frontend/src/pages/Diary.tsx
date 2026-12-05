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
      <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4 flex items-center justify-center">
        <p className="text-[13px] text-[#86868b] dark:text-[#8e8e93]">Načítavam denník…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
      <div className="max-w-[430px] mx-auto space-y-4">
        <header className="mb-1">
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-white tracking-tight">Denník</h1>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mt-0.5">História a úprava záznamov (FR-19)</p>
        </header>

        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] outline-none text-sm"
          />
          <button
            onClick={() => navigate('/analyze')}
            className="bg-[#007aff] text-white px-4 py-3 rounded-[16px] text-sm font-medium hover:bg-[#0066cc] transition-colors shadow-[0_8px_16px_rgba(0,122,255,0.2)]"
          >
            + Nové
          </button>
        </div>

        {/* Saved meals quick add (FR-22, FR-26) */}
        {savedMeals.length > 0 && (
          <div className="bg-white dark:bg-[#1c1c1e] rounded-[20px] p-4 border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 shadow-sm">
            <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-3 tracking-tight uppercase">Uložené jedlá — 1 ťuknutie (FR-22, FR-26)</h3>
            <div className="space-y-2">
              {savedMeals.map((saved) => (
                <div key={saved.id} className="flex items-center justify-between p-3 rounded-[16px] bg-[#f2f2f7] dark:bg-[#2c2c2e] border border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50">
                  <div>
                    <h4 className="font-medium text-[#1d1d1f] dark:text-white">{saved.name}</h4>
                    <p className="text-[11px] text-[#86868b] dark:text-[#4b4b4d]">
                      Použití: {saved.use_count} · {saved.items_json.length} položiek
                    </p>
                  </div>
                  <button
                    onClick={() => handleAddSaved(saved)}
                    className="text-[10px] bg-[#007aff] text-white px-2 py-1 rounded-[8px] hover:bg-[#0066cc] transition-colors font-medium"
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
            <div className="text-center py-10 text-[#86868b] dark:text-[#8e8e93]">
              <span className="text-3xl mb-3 block opacity-50">📭</span>
              <p className="text-[13px]">V tomto dni žiadne záznamy.</p>
            </div>
          ) : (
            <>
              {meals.map((meal) => (
                <div key={meal.id} className="bg-white dark:bg-[#1c1c1e] rounded-[20px] p-4 border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        meal.meal_type === 'breakfast' ? 'bg-[#007aff]/10 text-[#007aff]' :
                        meal.meal_type === 'lunch' ? 'bg-[#32d74b]/10 text-[#32d74b]' :
                        meal.meal_type === 'dinner' ? 'bg-[#ff9f0a]/10 text-[#ff9f0a]' :
                        'bg-[#bf5af2]/10 text-[#bf5af2]'
                      }`}>
                        {MEAL_TYPE_LABELS[meal.meal_type]}
                      </span>
                      <span className="text-[11px] text-[#86868b] dark:text-[#4b4b4d]">
                        {new Date(meal.eaten_at).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(meal.id)}
                        className="text-[#86868b] dark:text-[#4b4b4d] hover:text-[#ff453a] p-1"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[12px]">
                    <div>
                      <div className="text-[#86868b] dark:text-[#4b4b4d] text-[10px] uppercase tracking-wider mb-0.5">Kalórie</div>
                      <div className="font-semibold text-[#1d1d1f] dark:text-white">{meal.total_kcal} kcal</div>
                    </div>
                    <div>
                      <div className="text-[#86868b] dark:text-[#4b4b4d] text-[10px] uppercase tracking-wider mb-0.5">Bielkoviny</div>
                      <div className="font-semibold text-[#1d1d1f] dark:text-white">{meal.total_protein_g}g</div>
                    </div>
                    <div>
                      <div className="text-[#86868b] dark:text-[#4b4b4d] text-[10px] uppercase tracking-wider mb-0.5">Sacharidy</div>
                      <div className="font-semibold text-[#1d1d1f] dark:text-white">{meal.total_carbs_g}g</div>
                    </div>
                    <div>
                      <div className="text-[#86868b] dark:text-[#4b4b4d] text-[10px] uppercase tracking-wider mb-0.5">Tuky</div>
                      <div className="font-semibold text-[#1d1d1f] dark:text-white">{meal.total_fat_g}g</div>
                    </div>
                  </div>
                  {meal.items.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[10px] text-[#86868b] dark:text-[#4b4b4d] mb-1 font-medium uppercase tracking-wider">Položky:</p>
                      <div className="flex flex-wrap gap-1">
                        {meal.items.map((item) => (
                          <span key={item.id} className="text-[11px] bg-[#f2f2f7] dark:bg-[#2c2c2e] px-2 py-1 rounded-[8px] text-[#1d1d1f] dark:text-white">
                            {item.name} {Math.round(item.estimated_grams)}g
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {meal.note && (
                    <div className="mt-2 pt-2 border-t border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50">
                      <p className="text-sm text-[#86868b] dark:text-[#8e8e93] italic">" {meal.note} "</p>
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
            className="w-full bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white font-medium rounded-[20px] py-3 text-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] transition-colors"
          >
            Späť na domov
          </button>
        </div>
      </div>
    </div>
  )
}