import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'

export default function Analyze() {
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Prosím vyberte platný obrázok (JPEG, PNG, WebP)')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Fotka je príliš veľká (max 10 MB)')
      return
    }
    setError('')
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleAnalyze = async () => {
    if (!photo) return
    setError('')
    setAnalyzing(true)
    try {
      const analysis = await api.analyzePhoto(photo, note || undefined, false)
      sessionStorage.setItem('kt_analysis', JSON.stringify(analysis))
      sessionStorage.setItem('kt_photo_name', photo.name)
      navigate('/result')
    } catch (err: any) {
      setError(err.message || 'Analýza zlyhala. Skúste znova.')
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
      <div className="max-w-[430px] mx-auto space-y-5">
        <header className="mb-1">
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-white tracking-tight">Odfotovať jedlo</h1>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mt-0.5">
            Vyberte fotku z galérie alebo pořídite kamerou (FR-5). Voliteľná poznámka (FR-9).
          </p>
        </header>

        {error && (
          <div className="bg-[#ffe5e5] dark:bg-[#ff453a]/10 border border-[#ff453a]/20 dark:border-[#ff453a]/30 text-[#ff453a] dark:text-[#ff453a] px-4 py-3 rounded-[16px] text-sm font-medium">
            {error}
          </div>
        )}

        {/* Photo upload area */}
        <div
          className={`border-2 border-dashed rounded-[24px] p-8 text-center cursor-pointer transition-all ${
            photo
              ? 'border-[#007aff] bg-[#e8f4ff] dark:bg-[#007aff]/10'
              : 'border-[#d1d1d6] dark:border-[#2c2c2e] bg-white dark:bg-[#1c1c1e] hover:border-[#86868b] dark:hover:border-[#4b4b4d]'
          }`}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          {preview ? (
            <>
              <img src={preview} alt="Nahraná fotka" className="max-w-full max-h-64 rounded-[20px] mx-auto object-cover border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50" />
              <div className="mt-4">
                <button
                  onClick={() => {
                    setPhoto(null)
                    setPreview(null)
                    if (preview) URL.revokeObjectURL(preview)
                  }}
                  className="text-sm text-[#ff453a] dark:text-[#ff453a] hover:underline font-medium"
                >
                  Odstrániť fotku
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-4xl mb-3 opacity-60">📷</div>
              <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mb-1">Vybrať fotku jedla</p>
              <p className="text-[11px] text-[#86868b] dark:text-[#4b4b4d]">
                Max 10 MB · JPEG / PNG / WebP / HEIC (FR-4, FR-6)
              </p>
              <input
                id="file-input"
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
              />
            </>
          )}
        </div>

        {/* Optional note (FR-9) */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[20px] p-4 border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <label className="block text-[12px] font-medium text-[#1d1d1f] dark:text-white mb-2 tracking-tight">
            Poznámka (voliteľné) — FR-9
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Napr. «s olejom», «bez cukru», «polovicu som nezjedol»"
            rows={3}
            className="w-full px-4 py-3 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!photo || analyzing}
          className={`w-full font-medium rounded-[20px] py-4 px-6 text-sm shadow-[0_10px_20px_rgba(0,122,255,0.2)] transition-all active:scale-[0.98] ${
            !photo
              ? 'bg-[#d1d1d6] dark:bg-[#2c2c2e] text-[#86868b] dark:text-[#4b4b4d] cursor-not-allowed'
              : 'bg-[#007aff] text-white hover:bg-[#0066cc]'
          }`}
        >
          {analyzing ? 'Analyzujem… (FR-10)' : 'Analyzovať fotku'}
        </button>

        <button
          onClick={() => window.history.back()}
          className="w-full bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white font-medium rounded-[20px] py-3 text-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] transition-colors"
        >
          Späť na domov
        </button>
      </div>
    </div>
  )
}