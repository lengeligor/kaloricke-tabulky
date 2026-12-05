import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Navbar } from './Navbar'

export function Layout() {
  const { logout, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  if (!isAuthenticated) return <Outlet />

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white pt-16 pb-4">
      <Navbar user={user} onLogout={logout} onNavigate={navigate} />
      <main className="max-w-xl mx-auto p-4 space-y-4">
        <Outlet />
      </main>
    </div>
  )
}