import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import type { AiAnalysis, MealItem, Meal } from '../types'
import { PortionChips } from '../components/PortionChips'

export default function Result() {
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null)
  const [items, setItems] = useState<MealItem[]>([])
  const [multipliers, setMultipliers] = useState<Record<string, number>>({})
  const [note, setNote] = useState('')
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('dinner')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const stored = sessionStorage.getItem('kt_analysis')
    if (stored) {
      const parsed: AiAnalysis = JSON.parse(stored)
      setAnalysis(parsed)
      setItems(parsed.items.map(i => ({ ...i })))
      // Auto-select meal type by time of day
      const h = new Date().getHours()
      if (h < 11) setMealType('breakfast')
      else if (h < 15) setMealType('lunch')
      else if (h < 20) setMealType('dinner')
      else setMealType('snack')
    }
  }, [])

  const totals = items.reduce(
    (acc, item) => {
      const m = multipliers[item.id] || 1
      return {
        kcal: acc.kcal + item.kcal * m,
        protein_g: acc.protein_g + item.protein_g * m,
        carbs_g: acc.carbs_g + item.carbs_g * m,
        fat_g: acc.fat_g + item.fat_g * m,
        fiber_g: acc.fiber_g + item.fiber_g * m,
      }
    },
    { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0, fiber_g: 0 }
  )

  const handleAdjust = (id: string, multiplier: number) => {
    setMultipliers({ ...multipliers, [id]: multiplier })
  }

  const handleDelete = (id: string) => {
    setItems(items.filter(i => i.id !== id))
    const { [id]: _, ...rest } = multipliers
    setMultipliers(rest)
  }

  const handleAddItem = () => {
    const name = window.prompt('Názov položky (napr. omáčka, nápoj):')
    if (!name) return
    const newItem: MealItem = {
      id: 'user-' + Date.now(),
      name,
      estimated_grams: 100,
      kcal: 100,
      protein_g: 2,
      carbs_g: 15,
      fat_g: 3,
      fiber_g: 1,
      confidence: 1,
      source: 'USER',
    }
    setItems([...items, newItem])
  }

  const handleSave = async () => {
    if (!analysis) return
    setSaving(true)
    try {
      const now = new Date()
      const meal: Omit<Meal, 'id' | 'created_at'> = {
        user_id: '1',
        eaten_at: now.toISOString(),
        meal_type: mealType,
        note: note || null,
        photo_id: null,
        items,
        total_kcal: Math.round(totals.kcal),
        total_protein_g: Math.round(totals.protein_g * 10) / 10,
        total_carbs_g: Math.round(totals.carbs_g * 10) / 10,
        total_fat_g: Math.round(totals.fat_g * 10) / 10,
        total_fiber_g: Math.round(totals.fiber_g * 10) / 10,
        status: 'CONFIRMED',
        ai_estimate_json: analysis,
      }
      await api.createMeal(meal)
      sessionStorage.removeItem('kt_analysis')
      sessionStorage.removeItem('kt_photo_name')
      navigate('/diary')
    } catch (err: any) {
      setError(err.message || 'Uloženie zlyhalo')
    } finally {
      setSaving(false)
    }
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-purple-200 dark:bg-purple-800 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🔍</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Žiadna analýza</h2>
          <p className="text-gray-600 dark:text-gray-400">Najprv odfotite jedlo.</p>
          <button onClick={() => navigate('/analyze')} className="mt-4 bg-purple-600 text-white px-4 py-2 rounded-lg">Odfotovať jedlo</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-xl mx-auto space-y-5">
        <header className="mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Výsledok analýzy</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Skontrolujte a upravte (FR-12, FR-13). Korekcia max 1–2 ťuknutia (NFR-11).
          </p>
        </header>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Range info (FR-8) */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4 mb-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-blue-600 dark:text-blue-400 font-bold">📊</span>
            <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
              Rozsah kalórií: {analysis.range_min_kcal} – {analysis.range_max_kcal} kcal (FR-8)
            </span>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {analysis.assumptions.map((a, i) => <span key={i} className="block">{a}</span>)}
          </div>
        </div>

        {/* Items list */}
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    item.confidence >= 0.8 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                    item.confidence >= 0.6 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' :
                    'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                  }`}>
                    {Math.round(item.confidence * 100)}% istoty
                  </span>
                  {item.source === 'AI' && <span className="text-xs text-gray-500 dark:text-gray-400">AI</span>}
                </div>
                <button onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-500">
                  🗑️
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">{item.name}</h4>
                  <div className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">
                    {item.estimated_grams}g · {item.kcal}kcal · B{item.protein_g}g · S{item.carbs_g}g · T{item.fat_g}g
                  </div>
                </div>
                <PortionChips value={multipliers[item.id] || 1} onChange={(m) => handleAdjust(item.id, m)} />
              </div>
            </div>
          ))}
        </div>

        {/* Add item (FR-14) */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <h5 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-3">Pridať položku (FR-14)</h5>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Názov položky…"
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none text-sm"
            />
            <button
              onClick={handleAddItem}
              className="bg-purple-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors"
            >
              Pridať
            </button>
          </div>
        </div>

        {/* Totals */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
          <h5 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-3">Celkom po úprave</h5>
          <div className="space-y-1">
            <div className="flex justify-between text-lg">
              <span className="text-gray-600 dark:text-gray-400">Kalórie</span>
              <span className="font-bold text-purple-600 dark:text-purple-400">{Math.round(totals.kcal)} kcal</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
              <span>Bielkoviny</span>
              <span>{totals.protein_g.toFixed(1)}g</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
              <span>Sacharidy</span>
              <span>{totals.carbs_g.toFixed(1)}g</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
              <span>Tuky</span>
              <span>{totals.fat_g.toFixed(1)}g</span>
            </div>
          </div>
        </div>

        {/* Save controls */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value as any)}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            >
              <option value="breakfast">Raňajky</option>
              <option value="lunch">Obed</option>
              <option value="dinner">Vecera</option>
              <option value="snack">Snack</option>
            </select>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Poznámka (FR-9)…"
              rows={1}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none text-sm"
            />
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-green-600 text-white font-medium rounded-xl py-4 px-6 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-lg hover:shadow-xl"
          >
            {saving ? 'Ukladám…' : 'Uložiť do denníka'} (FR-15)
          </button>
          <button
            onClick={() => navigate('/analyze')}
            className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium rounded-xl py-3 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Späť k fotkám
          </button>
        </div>
      </div>
    </div>
  )
}