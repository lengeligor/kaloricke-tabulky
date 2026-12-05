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
      // Navigate to result with analysis state via sessionStorage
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-xl mx-auto space-y-6">
        <header className="mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Odfotovať jedlo</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Vyberte fotku z galérie alebo pořídite kamerou (FR-5). Voliteľná poznámka (FR-9).
          </p>
        </header>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Photo upload area */}
        <div
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors ${
            photo
              ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
              : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 hover:border-gray-400 dark:hover:border-gray-500'
          }`}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          {preview ? (
            <>
              <img src={preview} alt="Nahraná fotka" className="max-w-full max-h-64 rounded-xl mx-auto object-cover border border-gray-200 dark:border-gray-700" />
              <div className="mt-3">
                <button
                  onClick={() => {
                    setPhoto(null)
                    setPreview(null)
                    URL.revokeObjectURL(preview as string)
                  }}
                  className="text-sm text-red-600 dark:text-red-400 hover:underline"
                >
                  Odstrániť fotku
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-4xl mb-3">📷</div>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">Vybrať fotku jedla</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Max 10 MB · JPEG / PNG / WebP / HEIK (FR-4, FR-6)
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
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Poznámka (voliteľné) — FR-9
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Napr. «s olejom», «bez cukru», «polovicu som nezjedol»"
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!photo || analyzing}
          className={`w-full font-medium rounded-xl py-4 px-6 transition-colors ${
            !photo
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
              : 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl'
          }`}
        >
          {analyzing ? 'Analyzujem… (FR-10)' : 'Analyzovať fotku'}
        </button>

        <button
          onClick={() => window.history.back()}
          className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium rounded-xl py-3 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Späť na domov
        </button>
      </div>
    </div>
  )
}