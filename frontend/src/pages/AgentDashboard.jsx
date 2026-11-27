
import LogoutButton from '../components/LogoutButton'

function AgentDashboard() {
  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-green-600">
          Agent Dashboard
        </h1>

        <LogoutButton />
      </div>

      <p className="mt-3 text-gray-600">
        Welcome, Agent!
      </p>
    </div>
  )
}

export default AgentDashboard
