
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Step 1: Authenticate user
      const response = await api.post('token/', {
        email,
        password,
      })

      console.log('Login successful:', response.data)

      // Step 2: Get logged-in user details
      const userResponse = await api.get('accounts/me/', {
        headers: {
          Authorization: `Bearer ${response.data.access}`,
        },
      })

      console.log('Logged-in user details:', userResponse.data)

      // Step 3: Store authentication details
      localStorage.setItem('accessToken', response.data.access)
      localStorage.setItem('refreshToken', response.data.refresh)
      localStorage.setItem('user', JSON.stringify(userResponse.data))

      // Step 4: Redirect based on user role
      const role = userResponse.data.role

      if (role === 'ADMIN') {
        navigate('/admin')
      } else if (role === 'AGENT') {
        navigate('/agent')
      } else if (role === 'CUSTOMER') {
        navigate('/customer')
      } else {
        setError('Unknown user role.')
      }

    } catch (err) {
      console.error('Login error:', err)
      setError('Login failed. Please check your credentials or try again.')
    } finally {
      setLoading(false)
    }
  }

  // Google Login function
  const handleGoogleLogin = () => {
    window.location.href = `${api.defaults.baseURL}accounts/google/login/`
  }


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">

        <h1 className="text-3xl font-bold text-center text-blue-600">
          Welcome Back
        </h1>

        <p className="text-center text-gray-500 mt-2">
          Login to your account
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">

          <div>
            <label className="block mb-2 font-medium">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

                <div className="mt-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px flex-1 bg-gray-300"></div>
            <span className="text-sm text-gray-500">OR</span>
            <div className="h-px flex-1 bg-gray-300"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full border border-gray-300 bg-white text-gray-700 py-3 rounded-lg hover:bg-gray-50"
          >
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login
