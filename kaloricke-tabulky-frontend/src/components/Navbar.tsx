import { Link } from 'react-router-dom'

interface NavbarProps {
  user: { name?: string } | null | undefined
  onLogout: () => void
  onNavigate: (to: string) => void
}

export function Navbar({ user, onLogout, onNavigate }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-white/70 dark:bg-black/70 border-b border-[#d1d1d6] dark:border-[#2c2c2e]">
      <div className="max-w-[430px] mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to="/home"
          className="flex items-center gap-2 text-[#007aff] font-medium text-lg"
        >
          <span className="text-xl">🍎</span>
          <span>Kalorické tabuľky</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('/home')}
            className="text-[#86868b] dark:text-[#8e8e93] hover:text-[#007aff] px-3 py-2 rounded-xl transition-colors text-sm font-medium"
            aria-label="Domov"
          >
            Domov
          </button>
          <button
            onClick={() => onNavigate('/weight')}
            className="text-[#86868b] dark:text-[#8e8e93] hover:text-[#007aff] px-3 py-2 rounded-xl transition-colors text-sm font-medium"
            aria-label="Váha"
          >
            Váha
          </button>
          <button
            onClick={() => onNavigate('/settings')}
            className="text-[#86868b] dark:text-[#8e8e93] hover:text-[#007aff] px-3 py-2 rounded-xl transition-colors text-sm font-medium"
            aria-label="Nastavenia"
          >
            Nastavenia
          </button>
          <button
            onClick={() => onNavigate('/export')}
            className="text-[#86868b] dark:text-[#8e8e93] hover:text-[#007aff] px-3 py-2 rounded-xl transition-colors text-sm font-medium"
            aria-label="Export"
          >
            Export
          </button>
          <span className="hidden sm:inline-block text-[11px] text-[#86868b] dark:text-[#8e8e93] uppercase tracking-wider font-semibold">
            {user?.name}
          </span>
          <button
            onClick={onLogout}
            className="text-[#ff453a] hover:bg-red-50 dark:hover:bg-[#ff453a]/10 px-3 py-2 rounded-xl transition-colors text-sm font-medium"
          >
            Odhlásiť
          </button>
        </div>
      </div>
    </nav>
  )
}