import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import AgentDashboard from './pages/AgentDashboard'
import CustomerDashboard from './pages/CustomerDashboard'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/agent" element={<AgentDashboard />} />
      <Route path="/customer" element={<CustomerDashboard />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App