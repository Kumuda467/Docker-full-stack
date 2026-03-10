import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import Navigation from './components/Navigation'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import ProjectDetail from './pages/ProjectDetail'
import Auth from './pages/Auth'
import { useAuthStore } from './store/authStore'
import { initSocket } from './utils/socket'

export default function App() {
  const { token } = useAuthStore()

  useEffect(() => {
    if (token) {
      initSocket(token)
    }
  }, [token])

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {token && <Navigation />}
        <div className={token ? 'pt-16' : ''}>
          <Routes>
            <Route path="/" element={token ? <Dashboard /> : <Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}
