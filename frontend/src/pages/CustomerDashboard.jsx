
import { useEffect, useState } from 'react'
import LogoutButton from '../components/LogoutButton'
import api from '../services/api'
import FAQChatbot from '../components/FAQChatbot'

function CustomerDashboard() {
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  const [tickets, setTickets] = useState([])
  const [ticketsLoading, setTicketsLoading] = useState(true)
  const [ticketError, setTicketError] = useState('')

  const authHeaders = {
    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
  }

  // Fetch customer's tickets
  const fetchTickets = async () => {
    setTicketsLoading(true)
    setTicketError('')

    try {
      const response = await api.get('customer/tickets/', {
        headers: authHeaders,
      })

      const data = response.data

      setTickets(
        Array.isArray(data) ? data : data.results || []
      )

    } catch (err) {
      console.error('Ticket loading error:', err)

      setTicketError(
        err.response?.data?.detail ||
        'Unable to load your tickets.'
      )
    } finally {
      setTicketsLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [])

  // Submit a new complaint
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(null)
    setLoading(true)

    try {
      const response = await api.post(
        'complaints/',
        {
          subject,
          description,
        },
        {
          headers: authHeaders,
        }
      )

      setSuccess(response.data)
      setSubject('')
      setDescription('')

    } catch (err) {
      console.error('Complaint submission error:', err)

      setError(
        err.response?.data?.detail ||
        'Unable to submit complaint. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-purple-600">
          Customer Dashboard
        </h1>

        <LogoutButton />
      </div>

      <p className="mt-3 text-gray-600">
        Welcome, Customer!
      </p>

      {/* Raise Complaint */}
      <div className="max-w-2xl mx-auto mt-10 bg-white p-8 rounded-xl shadow-lg">

        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Raise a Complaint
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block mb-2 font-medium">
              Complaint Subject
            </label>

            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter complaint subject"
              required
              className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Complaint Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your problem in detail"
              rows="5"
              required
              className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          {error && (
            <p className="text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>

        </form>

        {success && (
          <div className="mt-6 bg-green-50 border border-green-200 p-5 rounded-lg">
            <h3 className="text-green-700 font-bold">
              Complaint Submitted Successfully!
            </h3>

            <p className="mt-2">
              Complaint ID: {success.id}
            </p>

            <p>Category: {success.category}</p>
            <p>Status: {success.status}</p>
          </div>
        )}

      </div>

      {/* Customer Ticket Tracking */}
      <div className="max-w-4xl mx-auto mt-12">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            My Tickets
          </h2>

          <button
            type="button"
            onClick={(event) => {
              event.preventDefault()
              fetchTickets()
            }}
            disabled={ticketsLoading}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            {ticketsLoading ? 'Refreshing...' : 'Refresh Tickets'}
          </button>
        </div>

        {ticketError && (
          <p className="bg-red-100 text-red-700 p-4 rounded-lg mb-5">
            {ticketError}
          </p>
        )}

        {ticketsLoading ? (
          <p className="text-gray-600">
            Loading your tickets...
          </p>
        ) : tickets.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            <p className="text-gray-600">
              No tickets available yet. Your ticket will appear here after an agent accepts your complaint.
            </p>
          </div>
        ) : (
          <div className="grid gap-6">

            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white p-6 rounded-xl shadow"
              >

                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-purple-700">
                    {ticket.ticket_number}
                  </h3>

                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                    {ticket.status}
                  </span>
                </div>

                <p className="text-gray-600">
                  <strong>Ticket ID:</strong> {ticket.id}
                </p>

                <p className="text-gray-600">
                  <strong>Complaint ID:</strong> {ticket.complaint}
                </p>

                <p className="text-gray-600 mt-2">
                  <strong>Created:</strong>{' '}
                  {new Date(ticket.created_at).toLocaleString()}
                </p>

                <div className="mt-6 border-t pt-5">
                  <h4 className="font-bold text-gray-800 mb-3">
                    Agent Responses
                  </h4>

                  {ticket.responses?.length > 0 ? (
                    <div className="space-y-4">
                      {ticket.responses.map((reply) => (
                        <div
                          key={reply.id}
                          className="bg-gray-50 border rounded-lg p-4"
                        >
                          <p className="text-gray-700">
                            {reply.message}
                          </p>

                          <p className="text-sm text-gray-500 mt-3">
                            Agent ID: {reply.agent}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(reply.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">
                      No agent responses yet.
                    </p>
                  )}

                </div>

              </div>
            ))}

          </div>
        )}

            </div>

      {/* AI FAQ Chatbot */}
      <FAQChatbot />

    </div>
  )
}

export default CustomerDashboard
