import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import type { AiAnalysis, MealItem, Meal } from '../types'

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
      <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-[24px] bg-[#007aff]/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🔍</span>
          </div>
          <h2 className="text-xl font-semibold text-[#1d1d1f] dark:text-white">Žiadna analýza</h2>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-sm mt-1">Najprv odfotite jedlo.</p>
          <button onClick={() => navigate('/analyze')} className="mt-4 bg-[#007aff] text-white px-4 py-2.5 rounded-[14px] text-sm font-medium hover:bg-[#0066cc] transition-colors">Odfotovať jedlo</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
      <div className="max-w-[430px] mx-auto space-y-4">
        <header className="mb-1">
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-white tracking-tight">Výsledok analýzy</h1>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mt-0.5">
            Skontrolujte a upravte (FR-12, FR-13). Korekcia max 1–2 ťuknutia (NFR-11).
          </p>
        </header>

        {error && (
          <div className="bg-[#ffe5e5] dark:bg-[#ff453a]/10 border border-[#ff453a]/20 dark:border-[#ff453a]/30 text-[#ff453a] dark:text-[#ff453a] px-4 py-3 rounded-[16px] text-sm font-medium">
            {error}
          </div>
        )}

        {/* Range info (FR-8) */}
        <div className="bg-[#e8f4ff] dark:bg-[#007aff]/10 border border-[#007aff]/20 dark:border-[#007aff]/30 rounded-[20px] p-4 mb-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[#007aff] font-bold">📊</span>
            <span className="text-sm font-medium text-[#1d1d1f] dark:text-white">
              Rozsah kalórií: {analysis.range_min_kcal} – {analysis.range_max_kcal} kcal (FR-8)
            </span>
          </div>
          <div className="text-[11px] text-[#86868b] dark:text-[#4b4b4d]">
            {analysis.assumptions.map((a, i) => <span key={i} className="block">{a}</span>)}
          </div>
        </div>

        {/* Items list */}
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="bg-white dark:bg-[#1c1c1e] rounded-[20px] p-4 border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.confidence >= 0.8 ? 'bg-[#32d74b]/10 text-[#32d74b]' :
                    item.confidence >= 0.6 ? 'bg-[#ff9f0a]/10 text-[#ff9f0a]' :
                    'bg-[#ff453a]/10 text-[#ff453a]'
                  }`}>
                    {Math.round(item.confidence * 100)}% istoty
                  </span>
                  {item.source === 'AI' && <span className="text-[11px] text-[#86868b] dark:text-[#4b4b4d]">AI</span>}
                </div>
                <button onClick={() => handleDelete(item.id)} className="text-[#86868b] dark:text-[#4b4b4d] hover:text-[#ff453a] p-1">
                  🗑️
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-[#1d1d1f] dark:text-white">{item.name}</h4>
                  <div className="text-sm text-[#86868b] dark:text-[#8e8e93] mt-0.5">
                    {item.estimated_grams}g · {item.kcal}kcal · B{item.protein_g}g · S{item.carbs_g}g · T{item.fat_g}g
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {[0.5, 0.75, 1, 1.5, 2].map((m) => (
                    <button
                      key={m}
                      onClick={() => handleAdjust(item.id, m)}
                      className={`px-2.5 py-1 rounded-[10px] text-[11px] font-medium border transition-colors ${
                        Math.abs((multipliers[item.id] || 1) - m) < 0.01
                          ? 'bg-[#007aff] border-[#007aff] text-white shadow-sm'
                          : 'bg-white dark:bg-[#2c2c2e] border-[#d1d1d6] dark:border-[#2c2c2e] text-[#1d1d1f] dark:text-white hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c]'
                      }`}
                    >
                      {m === 0.5 ? '½×' : m === 0.75 ? '¾×' : m === 1 ? '1×' : m === 1.5 ? '1,5×' : '2×'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add item (FR-14) */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[20px] p-4 border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 shadow-sm">
          <h5 className="text-[12px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-3 tracking-tight uppercase">Pridať položku (FR-14)</h5>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Názov položky…"
              className="flex-1 px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
            />
            <button
              onClick={handleAddItem}
              className="bg-[#007aff] text-white px-3 py-3 rounded-[16px] text-sm font-medium hover:bg-[#0066cc] transition-colors"
            >
              Pridať
            </button>
          </div>
        </div>

        {/* Totals */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[24px] p-5 border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 shadow-sm">
          <h5 className="text-[12px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-3 tracking-tight uppercase">Celkom po úprave</h5>
          <div className="space-y-1.5">
            <div className="flex justify-between text-lg">
              <span className="text-[#86868b] dark:text-[#8e8e93]">Kalórie</span>
              <span className="font-bold text-[#007aff]">{Math.round(totals.kcal)} kcal</span>
            </div>
            <div className="flex justify-between text-sm text-[#86868b] dark:text-[#8e8e93]">
              <span>Bielkoviny</span>
              <span>{totals.protein_g.toFixed(1)}g</span>
            </div>
            <div className="flex justify-between text-sm text-[#86868b] dark:text-[#8e8e93]">
              <span>Sacharidy</span>
              <span>{totals.carbs_g.toFixed(1)}g</span>
            </div>
            <div className="flex justify-between text-sm text-[#86868b] dark:text-[#8e8e93]">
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
              className="px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] outline-none text-sm"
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
              className="px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] outline-none text-sm"
            />
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-[#32d74b] text-white font-medium rounded-[20px] py-4 px-6 text-sm shadow-[0_10px_20px_rgba(50,215,75,0.2)] hover:bg-[#2bbf45] disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
          >
            {saving ? 'Ukladám…' : 'Uložiť do denníka'} (FR-15)
          </button>
          <button
            onClick={() => navigate('/analyze')}
            className="w-full bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white font-medium rounded-[20px] py-3 text-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] transition-colors"
          >
            Späť k fotkám
          </button>
        </div>
      </div>
    </div>
  )
}