import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Navigation() {
  const { user, logout } = useAuthStore()

  return (
    <nav className="fixed top-0 w-full bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          ColabHub
        </Link>
        <div className="flex items-center gap-4">
          {user && (
            <>
              <span className="text-gray-700">{user.name}</span>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
