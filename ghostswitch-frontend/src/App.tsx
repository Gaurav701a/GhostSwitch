import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { Sidebar } from './components/Sidebar'
import { ToastContainer } from './components/Toast'
import Login       from './pages/Login'
import Register    from './pages/Register'
import Dashboard   from './pages/Dashboard'
import DeviceDetail from './pages/DeviceDetail'
import Pair        from './pages/Pair'
import Logs        from './pages/Logs'
import Settings    from './pages/Settings'

// ── Protected Layout ─────────────────────────────────────────────────────
function AppLayout() {
  return (
    <div className="flex min-h-screen cyber-bg">
      <Sidebar />
      {/* pt-16 on mobile for the fixed top bar, lg:pt-0 + lg:ml-64 for desktop sidebar */}
      <main className="flex-1 pt-16 px-4 pb-6 lg:pt-0 lg:ml-64 lg:p-8 min-h-screen w-full">
        <Outlet />
      </main>
    </div>
  )
}

// ── Auth Guard ────────────────────────────────────────────────────────────
function RequireAuth() {
  const isAuth = useAuthStore((s) => s.isAuth)
  return isAuth ? <AppLayout /> : <Navigate to="/login" replace />
}

function RequireGuest() {
  const isAuth = useAuthStore((s) => s.isAuth)
  return isAuth ? <Navigate to="/dashboard" replace /> : <Outlet />
}

// ── App ───────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        {/* Guest routes */}
        <Route element={<RequireGuest />}>
          <Route path="/login"    element={<Login />}    />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected routes */}
        <Route element={<RequireAuth />}>
          <Route path="/dashboard"     element={<Dashboard />}    />
          <Route path="/devices/:id"   element={<DeviceDetail />} />
          <Route path="/pair"          element={<Pair />}         />
          <Route path="/logs"          element={<Logs />}         />
          <Route path="/settings"      element={<Settings />}     />
        </Route>

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
