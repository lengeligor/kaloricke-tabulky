import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Navbar } from './Navbar'

export function Layout() {
  const { logout, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  if (!isAuthenticated) return <Outlet />

  return (
    <div className="min-h-screen bg-[#f2f2f7] dark:bg-black text-[#1d1d1f] dark:text-white pb-6">
      <Navbar user={user} onLogout={logout} onNavigate={navigate} />
      <main className="max-w-[430px] mx-auto px-4 space-y-4">
        <Outlet />
      </main>
    </div>
  )
}