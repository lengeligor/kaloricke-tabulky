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
    return <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4 flex items-center justify-center"><p className="text-[#86868b] dark:text-[#8e8e93]">Načítavam…</p></div>
  }

  return (
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
      <div className="max-w-[430px] mx-auto space-y-4">
        <header className="mb-1">
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-white tracking-tight">Nastavenia (FR-35)</h1>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mt-0.5">Ciele, jednotky, časová zóna, disclaimer.</p>
        </header>

        {msg && (
          <div className="bg-[#e6f7ea] dark:bg-[#32d74b]/10 border border-[#32d74b]/20 dark:border-[#32d74b]/30 text-[#1e7e34] dark:text-[#32d74b] px-4 py-3 rounded-[16px] text-sm font-medium">
            {msg}
          </div>
        )}

        {/* Daily goals */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Denné ciele (FR-18)</h3>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mb-4">
            Predvolené sa vypočítavaju z profilu a cieľa chudnutia (FR-37 až FR-40). Môžete ich ručne prepísať.
          </p>
          <form onSubmit={handleGoalSave} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Kalórie (kcal)</label>
                <input
                  type="number"
                  value={goal.kcal}
                  onChange={(e) => setGoal({ ...goal, kcal: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Bielkoviny (g)</label>
                <input
                  type="number"
                  value={goal.protein_g}
                  onChange={(e) => setGoal({ ...goal, protein_g: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Sacharidy (g)</label>
                <input
                  type="number"
                  value={goal.carbs_g}
                  onChange={(e) => setGoal({ ...goal, carbs_g: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Tuky (g)</label>
                <input
                  type="number"
                  value={goal.fat_g}
                  onChange={(e) => setGoal({ ...goal, fat_g: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-[#007aff] text-white font-medium rounded-[20px] py-3 text-sm shadow-[0_10px_20px_rgba(0,122,255,0.2)] hover:bg-[#0066cc] active:scale-[0.98] transition-all">
              Uložiť ciele
            </button>
          </form>
        </div>

        {/* Profile */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Profil (FR-37)</h3>
          <form onSubmit={handleProfileSave} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Pohlavie</label>
                <select
                  value={profile?.sex || 'male'}
                  onChange={(e) => setProfile({ ...profile!, sex: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] outline-none text-sm"
                >
                  <option value="male">Muž</option>
                  <option value="female">Žena</option>
                  <option value="other">Iné</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Činnosť (FR-37)</label>
                <select
                  value={String(profile?.activity_factor || 1.2)}
                  onChange={(e) => setProfile({ ...profile!, activity_factor: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] outline-none text-sm"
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
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Výška (cm)</label>
                <input
                  type="number"
                  value={profile?.height_cm ?? ''}
                  onChange={(e) => setProfile({ ...profile!, height_cm: parseInt(e.target.value) || null })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-1.5 tracking-tight uppercase">Dátum narodenia</label>
                <input
                  type="date"
                  value={profile?.birth_date || ''}
                  onChange={(e) => setProfile({ ...profile!, birth_date: e.target.value || null })}
                  className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-[#007aff] text-white font-medium rounded-[20px] py-3 text-sm shadow-[0_10px_20px_rgba(0,122,255,0.2)] hover:bg-[#0066cc] active:scale-[0.98] transition-all">
              Uložiť profil
            </button>
          </form>
        </div>

        {/* Disclaimer */}
        <div className="bg-[#fff9e6] dark:bg-[#ff453a]/10 border border-[#ff9f0a]/30 dark:border-[#ff453a]/30 rounded-[24px] p-5">
          <h4 className="text-[12px] font-bold text-[#8a5a00] dark:text-[#ff9f0a] mb-2">⚠️ Dôležité upozornenie (FR-40)</h4>
          <ul className="text-[11px] text-[#8a5a00] dark:text-[#ff9f0a] space-y-1 list-disc pl-4 leading-relaxed">
            <li>Táto aplikácia nie je lekárska pomôcka ani lekárska rada.</li>
            <li>Údaje z analýzy fotky sú odhady (typická chyba ±20–30 %).</li>
            <li>Bezpečnostné limity: denný cieľ nesmie klesnuť pod BMR. Pri BMI &lt; 18,5 chudnutie sa neponúka.</li>
            <li>Predvolené tempo: 0,5 kg/týždeň, maximum ~1 % hmotnosti/týždeň.</li>
          </ul>
        </div>

        <div className="mt-6">
          <button
            onClick={() => navigate('/home')}
            className="w-full bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white font-medium rounded-[20px] py-3 text-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] transition-colors"
          >
            Späť na domov
          </button>
        </div>
      </div>
    </div>
  )
}