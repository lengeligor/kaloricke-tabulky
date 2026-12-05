import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ALLOWED_EMAIL = 'lengel.igor@gmail.com'
const ALLOWED_PASSWORD = 'openc0de'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (email.toLowerCase() !== ALLOWED_EMAIL) {
        throw new Error('Tento e-mail nie je povolený pre túto aplikáciu.')
      }
      if (password !== ALLOWED_PASSWORD) {
        throw new Error('Nesprávne heslo.')
      }
      await login(email, password)
      navigate('/home', { replace: true })
    } catch (err: any) {
      setError(err.message || 'Prihlásenie zlyhalo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black flex items-center justify-center p-6">
      <div className="bg-white dark:bg-[#1c1c1e] rounded-[32px] p-8 max-w-md w-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-[#d1d1d6]/50 dark:border-[#2c2c2e]/50">
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-[20px] bg-gradient-to-br from-[#007aff] to-[#32d74b] flex items-center justify-center mx-auto mb-4 shadow-[0_8px_16px_rgba(0,122,255,0.3)]">
            <span className="text-3xl">🍎</span>
          </div>
          <h2 className="text-2xl font-semibold text-[#1d1d1f] dark:text-white tracking-tight">
            Kalorické tabuľky
          </h2>
          <p className="text-[#86868b] dark:text-[#8e8e93] mt-1 text-sm">
            Osobná aplikácia na sledovanie kalórií
          </p>
        </div>

        {error && (
          <div className="bg-[#ffe5e5] dark:bg-[#ff453a]/10 border border-[#ff453a]/20 dark:border-[#ff453a]/30 text-[#ff453a] dark:text-[#ff453a] px-4 py-3 rounded-[16px] mb-6 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-[#1d1d1f] dark:text-white mb-2 tracking-tight">
              E-mail
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="lengel.igor@gmail.com"
              className="w-full px-5 py-4 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#1d1d1f] dark:text-white mb-2 tracking-tight">
              Heslo
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-4 rounded-[16px] border border-[#d1d1d6] dark:border-[#2c2c2e] bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white focus:ring-2 focus:ring-[#007aff] focus:border-transparent outline-none transition-all text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#007aff] text-white font-medium rounded-[16px] py-4 px-4 hover:bg-[#0066cc] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_8px_16px_rgba(0,122,255,0.2)] text-sm"
          >
            {loading ? 'Prihlasujem…' : 'Prihlásiť sa'}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-[#d1d1d6]/30 dark:border-[#2c2c2e]/50">
          <p className="text-[11px] text-[#86868b] dark:text-[#8e8e93] mb-1">
            Osobná aplikácia – jeden účet, bez verejnej registrácie.
          </p>
          <p className="text-[10px] text-[#86868b] dark:text-[#4b4b4d]">
            E-mail: {ALLOWED_EMAIL} · Heslo: {ALLOWED_PASSWORD}
          </p>
        </div>
      </div>
    </div>
  )
}