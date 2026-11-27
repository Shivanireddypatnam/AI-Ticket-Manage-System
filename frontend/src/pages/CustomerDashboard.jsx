
import LogoutButton from '../components/LogoutButton'

function CustomerDashboard() {
  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-purple-600">
          Customer Dashboard
        </h1>

        <LogoutButton />
      </div>

      <p className="mt-3 text-gray-600">
        Welcome, Customer!
      </p>
    </div>
  )
}

export default CustomerDashboard
