import { Link } from 'react-router-dom'

interface NavbarProps {
  user: { name?: string } | null | undefined
  onLogout: () => void
  onNavigate: (to: string) => void
}

export function Navbar({ user, onLogout, onNavigate }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to="/home"
          onClick={() => {}}
          className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold text-lg"
        >
          <span className="text-xl">🍎</span>
          <span>Kalorické tabuľky</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('/home')}
            className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 px-3 py-2 rounded-lg transition-colors"
            aria-label="Domov"
          >
            Domov
          </button>
          <button
            onClick={() => onNavigate('/weight')}
            className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 px-3 py-2 rounded-lg transition-colors"
            aria-label="Váha"
          >
            Váha
          </button>
          <button
            onClick={() => onNavigate('/settings')}
            className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 px-3 py-2 rounded-lg transition-colors"
            aria-label="Nastavenia"
          >
            Nastavenia
          </button>
          <button
            onClick={() => onNavigate('/export')}
            className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 px-3 py-2 rounded-lg transition-colors"
            aria-label="Export"
          >
            Export
          </button>
          <span className="hidden sm:inline-block text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            {user?.name}
          </span>
          <button
            onClick={onLogout}
            className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Odhlásiť
          </button>
        </div>
      </div>
    </nav>
  )
}