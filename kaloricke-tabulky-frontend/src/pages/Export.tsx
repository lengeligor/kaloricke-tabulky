import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'

export default function Export() {
  const [exporting, setExporting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [msg, setMsg] = useState('')
  const navigate = useNavigate()

  const handleExport = async () => {
    setExporting(true)
    setMsg('')
    try {
      const json = await api.exportData() // FR-34
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `kaloricke-tabulky-export-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setMsg('Dáta exportované (FR-34)')
    } catch (err: any) {
      setMsg('Chyba pri exporte: ' + err.message)
    } finally {
      setExporting(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Naozaj chcete TRVALO vymazať všetky dáta vrátane fotiek? Toto nie je možné vrátiť späť.')) return
    if (!window.confirm('Potvrdzujete trvalé vymazanie všetkých údajov?')) return
    setDeleting(true)
    setMsg('')
    try {
      await api.deleteAllData() // FR-34
      setMsg('Všetky dáta boli vymazané')
      setTimeout(() => window.location.reload(), 1500)
    } catch (err: any) {
      setMsg('Chyba pri mazaní: ' + err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-xl mx-auto space-y-5">
        <header className="mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dáta a súkromie (FR-34)</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Export, zálohovanie a trvalé vymazanie všetkých údajov.</p>
        </header>

        {/* Export */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Export všetkých dát</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Stiahnete si celú históriu jedál, váhy, profilu a cieľov vo formáte JSON. Môžete si ju uložiť ako zálohu.
          </p>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="w-full bg-purple-600 text-white font-medium rounded-xl py-4 px-6 hover:bg-purple-700 disabled:opacity-60 transition-colors shadow-lg hover:shadow-xl"
          >
            {exporting ? 'Exportujem…' : 'Stiahnuť JSON zálohu'}
          </button>
        </div>

        {/* Delete */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Trvalé vymazanie všetkých dát</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Vymažú sa všetky záznamy jedál, váha, profily, ciele, uložené jedlá a fotky. Akcia je nevratná.
          </p>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="w-full bg-red-600 text-white font-medium rounded-xl py-4 px-6 hover:bg-red-700 disabled:opacity-60 transition-colors shadow-lg hover:shadow-xl"
          >
            {deleting ? 'Mazanie…' : 'Vymazať všetky dáta'}
          </button>
        </div>

        {msg && (
          <div className={`p-4 rounded-xl text-sm font-medium ${
            msg.includes('Chyba') ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400' :
            'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
          }`}>
            {msg}
          </div>
        )}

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