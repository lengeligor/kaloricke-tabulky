import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import type { DailyGoal, UserProfile } from '../types'

export default function Settings() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [goal, setGoal] = useState<DailyGoal>({ kcal: 2000, protein_g: 150, carbs_g: 225, fat_g: 67 })
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.getProfile().then(setProfile)
    // goal default loaded below
    setLoading(false)
  }, [])

  const handleGoalSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.setGoal({
        kcal: goal.kcal,
        protein_g: goal.protein_g,
        carbs_g: goal.carbs_g,
        fat_g: goal.fat_g,
      })
      setMsg('Ciele uložené (FR-18)')
      setTimeout(() => setMsg(''), 3000)
    } catch (err: any) {
      setMsg('Chyba pri ukladaní cieľov')
    }
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    try {
      await api.updateProfile({
        sex: profile.sex,
        birth_date: profile.birth_date,
        height_cm: profile.height_cm,
        weight_kg: profile.weight_kg,
        activity_factor: profile.activity_factor,
      })
      setMsg('Profil uložené (FR-35)')
      setTimeout(() => setMsg(''), 3000)
    } catch (err: any) {
      setMsg('Chyba pri ukladaní profilu')
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center"><p>Načítavam…</p></div>
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-xl mx-auto space-y-5">
        <header className="mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Nastavenia (FR-35)</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Ciele, jednotky, časová zóna, disclaimer.</p>
        </header>

        {msg && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg text-sm">
            {msg}
          </div>
        )}

        {/* Daily goals */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Denné ciele (FR-18)</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Predvolené sa vypočítavaju z profilu a cieľa chudnutia (FR-37 až FR-40). Môžete ich ručne prepísať.
          </p>
          <form onSubmit={handleGoalSave} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Kalórie (kcal)</label>
                <input
                  type="number"
                  value={goal.kcal}
                  onChange={(e) => setGoal({ ...goal, kcal: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Bielkoviny (g)</label>
                <input
                  type="number"
                  value={goal.protein_g}
                  onChange={(e) => setGoal({ ...goal, protein_g: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Sacharidy (g)</label>
                <input
                  type="number"
                  value={goal.carbs_g}
                  onChange={(e) => setGoal({ ...goal, carbs_g: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Tuky (g)</label>
                <input
                  type="number"
                  value={goal.fat_g}
                  onChange={(e) => setGoal({ ...goal, fat_g: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-purple-600 text-white font-medium rounded-lg py-2 hover:bg-purple-700 transition-colors">
              Uložiť ciele
            </button>
          </form>
        </div>

        {/* Profile */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Profil (FR-37)</h3>
          <form onSubmit={handleProfileSave} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Pohlavie</label>
                <select
                  value={profile?.sex || 'male'}
                  onChange={(e) => setProfile({ ...profile!, sex: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <option value="male">Muž</option>
                  <option value="female">Žena</option>
                  <option value="other">Iné</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Činnosť (FR-37)</label>
                <select
                  value={String(profile?.activity_factor || 1.2)}
                  onChange={(e) => setProfile({ ...profile!, activity_factor: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <option value="1.2">Sedavé zamestnanie (1,2)</option>
                  <option value="1.375">Ľahko aktívny (1,375)</option>
                  <option value="1.55">Stredne aktívny (1,55)</option>
                  <option value="1.725">Veľmi aktívny (1,725)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Výška (cm)</label>
                <input
                  type="number"
                  value={profile?.height_cm ?? ''}
                  onChange={(e) => setProfile({ ...profile!, height_cm: parseInt(e.target.value) || null })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Dátum narodenia</label>
                <input
                  type="date"
                  value={profile?.birth_date || ''}
                  onChange={(e) => setProfile({ ...profile!, birth_date: e.target.value || null })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-purple-600 text-white font-medium rounded-lg py-2 hover:bg-purple-700 transition-colors">
              Uložiť profil
            </button>
          </form>
        </div>

        {/* Disclaimer (FR-40) */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-5">
          <h4 className="text-sm font-bold text-amber-800 dark:text-amber-200 mb-2">⚠️ Dôležité upozornenie (FR-40)</h4>
          <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1 list-disc pl-4">
            <li>Táto aplikácia nie je lekárska pomôcka ani lekárska rada.</li>
            <li>Údaje z analýzy fotky sú odhady (typická chyba ±20–30 %).</li>
            <li>Bezpečnostné limity: denný cieľ nesmie klesnuť pod BMR. Pri BMI &lt; 18,5 chudnutie sa neponúka.</li>
            <li>Predvolené tempo: 0,5 kg/týždeň, maximum ~1 % hmotnosti/týždeň.</li>
          </ul>
        </div>

        <div className="mt-6">
          <button
            onClick={() => navigate('/home')}
            className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium rounded-xl py-3 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Späť na domov
          </button>
        </div>
      </div>
    </div>
  )
}