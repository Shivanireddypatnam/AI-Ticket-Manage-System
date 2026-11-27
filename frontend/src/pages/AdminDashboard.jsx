
import LogoutButton from '../components/LogoutButton'

function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-blue-600">
          Admin Dashboard
        </h1>

        <LogoutButton />
      </div>

      <p className="mt-3 text-gray-600">
        Welcome, Admin!
      </p>
    </div>
  )
}

export default AdminDashboard
