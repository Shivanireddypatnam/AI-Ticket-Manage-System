
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'

function GoogleCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [message, setMessage] = useState('Completing Google login...')
  const hasExchanged = useRef(false)

  useEffect(() => {
    const code = searchParams.get('code')

    if (!code) {
      setMessage('Google login failed. Authorization code is missing.')
      return
    }

    if (hasExchanged.current) return
    hasExchanged.current = true

    const completeGoogleLogin = async () => {
      try {
        const response = await api.post(
          'accounts/google/exchange/',
          { code }
        )

        const { access, refresh, user } = response.data

        if (!access || !refresh || !user) {
          throw new Error('Invalid login response from server.')
        }

        localStorage.setItem('accessToken', access)
        localStorage.setItem('refreshToken', refresh)
        localStorage.setItem('user', JSON.stringify(user))

        if (user.role === 'ADMIN') {
          navigate('/admin', { replace: true })
        } else if (user.role === 'AGENT') {
          navigate('/agent', { replace: true })
        } else if (user.role === 'CUSTOMER') {
          navigate('/customer', { replace: true })
        } else {
          setMessage('Unknown user role.')
        }

      } catch (error) {
        console.error('Google login error:', error)

        setMessage(
          error.response?.data?.error ||
          error.message ||
          'Google login failed. Please try again.'
        )
      }
    }

    completeGoogleLogin()
  }, [searchParams, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg text-center">
        <h2 className="text-xl font-semibold text-blue-600">
          Google Authentication
        </h2>

        <p className="mt-3 text-gray-600">
          {message}
        </p>
      </div>
    </div>
  )
}

export default GoogleCallback
