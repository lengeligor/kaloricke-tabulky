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
    if (!window.confirm('Naozaj chcete TRVALO vymazať všetky dáta vrátane fotky? Toto nie je možné vrátiť späť.')) return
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
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black p-4">
      <div className="max-w-[430px] mx-auto space-y-4">
        <header className="mb-1">
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-white tracking-tight">Dáta a súkromie (FR-34)</h1>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mt-0.5">Export, zálohovanie a trvalé vymazanie všetkých údajov.</p>
        </header>

        {/* Export */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Export všetkých dát</h3>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mb-4">
            Stiahnete si celú históriu jedál, váhy, profilu a cieľov vo formáte JSON. Môžete si ju uložiť ako zálohu.
          </p>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="w-full bg-[#007aff] text-white font-medium rounded-[20px] py-4 px-6 text-sm shadow-[0_10px_20px_rgba(0,122,255,0.2)] hover:bg-[#0066cc] disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
          >
            {exporting ? 'Exportujem…' : 'Stiahnuť JSON zálohu'}
          </button>
        </div>

        {/* Delete */}
        <div className="bg-white dark:bg-[#1c1c1e] rounded-[28px] p-6 shadow-sm border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
          <h3 className="text-[13px] font-medium text-[#86868b] dark:text-[#8e8e93] mb-4 tracking-tight uppercase">Trvalé vymazanie všetkých dát</h3>
          <p className="text-[#86868b] dark:text-[#8e8e93] text-[13px] mb-4">
            Vymažú sa všetky záznamy jedál, váha, profily, ciele, uložené jedlá a fotky. Akcia je nevratná.
          </p>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="w-full bg-[#ff453a] text-white font-medium rounded-[20px] py-4 px-6 text-sm shadow-[0_10px_20px_rgba(255,69,58,0.2)] hover:bg:#d93b2f disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
          >
            {deleting ? 'Mazanie…' : 'Vymazať všetky dáta'}
          </button>
        </div>

        {msg && (
          <div className={`p-4 rounded-[20px] text-sm font-medium ${
            msg.includes('Chyba') ? 'bg-[#ffe5e5] dark:bg-[#ff453a]/10 border border-[#ff453a]/20 dark:border-[#ff453a]/30 text-[#ff453a] dark:text-[#ff453a]' :
            'bg-[#e6f7ea] dark:bg-[#32d74b]/10 border border-[#32d74b]/20 dark:border-[#32d74b]/30 text-[#1e7e34] dark:text-[#32d74b]'
          }`}>
            {msg}
          </div>
        )}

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