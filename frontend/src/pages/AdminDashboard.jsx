
import { useEffect, useState } from 'react'
import LogoutButton from '../components/LogoutButton'
import api from '../services/api'

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [complaints, setComplaints] = useState([])
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAdminData = async () => {
    setLoading(true)
    setError('')

    try {
      const headers = {
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
      }

      const [analyticsResponse, complaintsResponse, ticketsResponse] =
        await Promise.all([
          api.get('admin/analytics/', { headers }),
          api.get('admin/complaints/', { headers }),
          api.get('admin/tickets/', { headers }),
        ])

      setAnalytics(analyticsResponse.data)

      const complaintData = complaintsResponse.data
      const ticketData = ticketsResponse.data

      setComplaints(
        Array.isArray(complaintData)
          ? complaintData
          : complaintData.results || []
      )

      setTickets(
        Array.isArray(ticketData)
          ? ticketData
          : ticketData.results || []
      )

    } catch (err) {
      console.error('Admin dashboard error:', err)

      setError(
        err.response?.data?.detail ||
        'Unable to load admin dashboard information.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  const StatCard = ({ title, value }) => (
    <div className="bg-white p-6 rounded-xl shadow">
      <p className="text-gray-500 font-medium">{title}</p>
      <h2 className="text-3xl font-bold text-blue-600 mt-3">
        {value ?? 0}
      </h2>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-blue-600">
          Admin Dashboard
        </h1>

        <LogoutButton />
      </div>

      <p className="mt-3 text-gray-600">
        Welcome, Admin!
      </p>

      <div className="flex justify-end mt-6">
        <button
          type="button"
          onClick={fetchAdminData}
          disabled={loading}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh Dashboard'}
        </button>
      </div>

      {error && (
        <div className="mt-6 bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-10 text-center text-gray-600">
          Loading admin dashboard...
        </p>
      ) : (
        <>

          {/* Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">

            <StatCard
              title="Total Complaints"
              value={analytics?.total_complaints}
            />

            <StatCard
              title="Total Tickets"
              value={analytics?.total_tickets}
            />

            <StatCard
              title="Pending Complaints"
              value={analytics?.pending_complaints}
            />

            <StatCard
              title="Accepted Complaints"
              value={analytics?.accepted_complaints}
            />

          </div>

          {/* Category Statistics */}
          <div className="bg-white p-6 rounded-xl shadow mt-10">

            <h2 className="text-xl font-bold text-gray-800 mb-5">
              Category-wise Complaints
            </h2>

            {analytics?.category_wise_complaints?.length > 0 ? (
              <div className="space-y-5">

                {analytics.category_wise_complaints.map((item) => {
                  const total = analytics.total_complaints || 1
                  const percentage = (item.total / total) * 100

                  return (
                    <div key={item.category}>
                      <div className="flex justify-between mb-2">
                        <span className="font-medium text-gray-700">
                          {item.category}
                        </span>

                        <span className="text-gray-600">
                          {item.total}
                        </span>
                      </div>

                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-blue-600 h-3 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}

              </div>
            ) : (
              <p className="text-gray-500">
                No complaint statistics available.
              </p>
            )}

          </div>

          {/* Ticket Status Statistics */}
          <div className="bg-white p-6 rounded-xl shadow mt-8">

            <h2 className="text-xl font-bold text-gray-800 mb-5">
              Ticket Status Statistics
            </h2>

            {analytics?.ticket_status_statistics?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                {analytics.ticket_status_statistics.map((item) => (
                  <div
                    key={item.status}
                    className="bg-gray-50 p-5 rounded-lg border"
                  >
                    <p className="text-gray-500">
                      {item.status}
                    </p>

                    <h3 className="text-2xl font-bold text-blue-600 mt-2">
                      {item.total}
                    </h3>
                  </div>
                ))}

              </div>
            ) : (
              <p className="text-gray-500">
                No ticket statistics available.
              </p>
            )}

          </div>

          {/* All Complaints */}
          <div className="bg-white p-6 rounded-xl shadow mt-10">

            <h2 className="text-xl font-bold text-gray-800 mb-5">
              All Customer Complaints
            </h2>

            {complaints.length === 0 ? (
              <p className="text-gray-500">
                No complaints available.
              </p>
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">ID</th>
                      <th className="p-3">Subject</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Created</th>
                    </tr>
                  </thead>

                  <tbody>
                    {complaints.map((complaint) => (
                      <tr
                        key={complaint.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="p-3">{complaint.id}</td>
                        <td className="p-3">{complaint.subject}</td>
                        <td className="p-3">{complaint.category}</td>
                        <td className="p-3">{complaint.status}</td>
                        <td className="p-3">
                          {new Date(
                            complaint.created_at
                          ).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>
            )}

          </div>

          {/* All Tickets */}
          <div className="bg-white p-6 rounded-xl shadow mt-8">

            <h2 className="text-xl font-bold text-gray-800 mb-5">
              All Generated Tickets
            </h2>

            {tickets.length === 0 ? (
              <p className="text-gray-500">
                No tickets available.
              </p>
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">Ticket ID</th>
                      <th className="p-3">Ticket Number</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Agent</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Responses</th>
                    </tr>
                  </thead>

                  <tbody>
                    {tickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="p-3">{ticket.id}</td>

                        <td className="p-3 font-medium text-blue-700">
                          {ticket.ticket_number}
                        </td>

                        <td className="p-3">
                          {ticket.customer_name}
                        </td>

                        <td className="p-3">
                          {ticket.agent_name}
                        </td>

                        <td className="p-3">{ticket.status}</td>

                        <td className="p-3">
                          {ticket.responses?.length || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>
            )}

          </div>

        </>
      )}

    </div>
  )
}

export default AdminDashboard
