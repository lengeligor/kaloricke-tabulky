import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import Analyze from './pages/Analyze'
import Result from './pages/Result'
import Diary from './pages/Diary'
import Weight from './pages/Weight'
import Settings from './pages/Settings'
import Export from './pages/Export'

function RequireAuth() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Outlet />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#f2f2f7] dark:bg-[#000000] text-[#1d1d1f] dark:text-white">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth />}>
              <Route element={<Layout />}>
                <Route index element={<Navigate to="/home" replace />} />
                <Route path="home" element={<Home />} />
                <Route path="analyze" element={<Analyze />} />
                <Route path="result" element={<Result />} />
                <Route path="diary" element={<Diary />} />
                <Route path="diary/:id" element={<Diary />} />
                <Route path="weight" element={<Weight />} />
                <Route path="settings" element={<Settings />} />
                <Route path="export" element={<Export />} />
                <Route path="*" element={<Navigate to="/home" replace />} />
              </Route>
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}