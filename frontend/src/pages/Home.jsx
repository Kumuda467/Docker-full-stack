import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-5xl font-bold mb-4">Developer Collaboration Platform</h1>
        <p className="text-xl mb-8">Build better projects together with real-time collaboration</p>
        <Link
          to="/auth"
          className="inline-block px-8 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-gray-100"
        >
          Get Started
        </Link>
      </div>
    </div>
  )
}
