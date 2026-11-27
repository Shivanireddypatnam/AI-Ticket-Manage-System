
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {
  const accessToken = localStorage.getItem('accessToken')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (!accessToken || !user) {
    return <Navigate to="/" replace />
  }

  if (user.role !== allowedRole) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
