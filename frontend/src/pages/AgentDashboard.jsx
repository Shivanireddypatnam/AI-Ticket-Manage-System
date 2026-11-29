
import { useEffect, useState } from 'react'
import LogoutButton from '../components/LogoutButton'
import api from '../services/api'

function AgentDashboard() {
  const [complaints, setComplaints] = useState([])
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [ticketsLoading, setTicketsLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [replyMessages, setReplyMessages] = useState({})
  const [replyLoading, setReplyLoading] = useState(null)
  const [responseLoading, setResponseLoading] = useState(null)
  const [responseSuccess, setResponseSuccess] = useState({})

  const authHeaders = {
    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
  }

  const fetchComplaints = async () => {
    setLoading(true)
    try {
      const response = await api.get('agent/complaints/', {
        headers: authHeaders,
      })
      setComplaints(response.data)
    } catch (err) {
      console.error(err)
      setError('Unable to load pending complaints.')
    } finally {
      setLoading(false)
    }
  }

  const fetchAssignedTickets = async () => {
    setTicketsLoading(true)
    try {
      const response = await api.get('agent/tickets/assigned/', {
        headers: authHeaders,
      })
      const data = response.data
      setTickets(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      console.error(err)
      setError('Unable to load assigned tickets.')
    } finally {
      setTicketsLoading(false)
    }
  }

  useEffect(() => {
    fetchComplaints()
    fetchAssignedTickets()
  }, [])

  const handleAccept = async (complaintId) => {
    setAcceptingId(complaintId)
    setError('')
    setSuccess(null)

    try {
      const response = await api.post(
        `agent/complaints/${complaintId}/accept/`,
        {},
        { headers: authHeaders }
      )

      setSuccess(response.data)
      setComplaints((previous) =>
        previous.filter((item) => item.id !== complaintId)
      )
      await fetchAssignedTickets()
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.error ||
        'Unable to accept complaint.'
      )
    } finally {
      setAcceptingId(null)
    }
  }

  const handleSuggestedReply = async (ticketId) => {
    setReplyLoading(ticketId)
    setError('')

    try {
      const response = await api.get(
        `agent/tickets/${ticketId}/suggest-reply/`,
        { headers: authHeaders }
      )

      setReplyMessages((previous) => ({
        ...previous,
        [ticketId]: response.data.suggested_reply,
      }))
    } catch (err) {
      console.error(err)
      setError('Unable to generate AI suggested reply.')
    } finally {
      setReplyLoading(null)
    }
  }

  const handleSendResponse = async (e, ticketId) => {
    e.preventDefault()

    const message = replyMessages[ticketId]?.trim()
    if (!message) return

    setResponseLoading(ticketId)
    setError('')

    try {
      await api.post(
        `agent/tickets/${ticketId}/respond/`,
        { message },
        { headers: authHeaders }
      )

      setReplyMessages((previous) => ({
        ...previous,
        [ticketId]: '',
      }))

      setResponseSuccess((previous) => ({
        ...previous,
        [ticketId]: 'Response submitted successfully!',
      }))

      await fetchAssignedTickets()
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.detail ||
        'Unable to submit response.'
      )
    } finally {
      setResponseLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-green-600">
          Agent Dashboard
        </h1>
        <LogoutButton />
      </div>

      <p className="mt-3 text-gray-600">Welcome, Agent!</p>

      {error && (
        <div className="mt-6 bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 bg-green-50 border border-green-200 p-5 rounded-lg">
          <h3 className="text-lg font-bold text-green-700">
            Complaint Accepted Successfully!
          </h3>
          <p>Complaint ID: {success.complaint_id}</p>
          <p>Ticket ID: {success.ticket_id}</p>
          <p>Ticket Number: <strong>{success.ticket_number}</strong></p>
          <p>Ticket Status: {success.status}</p>
        </div>
      )}

      {/* Pending Complaints */}
      <div className="mt-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Pending Customer Complaints
          </h2>
          <button
            type="button"
            onClick={fetchComplaints}
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            Refresh Complaints
          </button>
        </div>

        {loading ? (
          <p>Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            No pending complaints available.
          </div>
        ) : (
          <div className="grid gap-6">
            {complaints.map((complaint) => (
              <div key={complaint.id} className="bg-white p-6 rounded-xl shadow">
                <h3 className="text-xl font-bold mb-3">
                  {complaint.subject}
                </h3>
                <p className="text-gray-600 mb-4">
                  {complaint.description}
                </p>
                <p><strong>Complaint ID:</strong> {complaint.id}</p>
                <p><strong>AI Category:</strong> {complaint.category}</p>
                <p><strong>Status:</strong> {complaint.status}</p>

                {complaint.summary && (
                  <p className="mt-2">
                    <strong>AI Summary:</strong> {complaint.summary}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => handleAccept(complaint.id)}
                  disabled={acceptingId !== null}
                  className="mt-5 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {acceptingId === complaint.id ? 'Accepting...' : 'Accept Complaint'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Assigned Tickets */}
      <div className="mt-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            My Assigned Tickets
          </h2>
          <button
            type="button"
            onClick={fetchAssignedTickets}
            disabled={ticketsLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            Refresh Tickets
          </button>
        </div>

        {ticketsLoading ? (
          <p>Loading assigned tickets...</p>
        ) : tickets.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            No assigned tickets available.
          </div>
        ) : (
          <div className="grid gap-6">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="bg-white p-6 rounded-xl shadow">

                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-blue-700">
                    {ticket.ticket_number}
                  </h3>
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                    {ticket.status}
                  </span>
                </div>

                <p><strong>Ticket ID:</strong> {ticket.id}</p>
                <p><strong>Customer:</strong> {ticket.customer_name}</p>
                <p><strong>Complaint ID:</strong> {ticket.complaint}</p>

                {ticket.complaint_details && (
                  <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-bold mb-2">Customer Complaint</h4>
                    <p>
                      <strong>Subject:</strong>{' '}
                      {ticket.complaint_details.subject}
                    </p>
                    <p className="mt-2">
                      <strong>Description:</strong>{' '}
                      {ticket.complaint_details.description}
                    </p>
                    <p className="mt-2">
                      <strong>AI Category:</strong>{' '}
                      {ticket.complaint_details.category}
                    </p>
                    {ticket.complaint_details.summary && (
                      <p className="mt-2">
                        <strong>AI Summary:</strong>{' '}
                        {ticket.complaint_details.summary}
                      </p>
                    )}
                  </div>
                )}

                <p className="mt-4">
                  <strong>Created:</strong>{' '}
                  {new Date(ticket.created_at).toLocaleString()}
                </p>

                <div className="mt-6 border-t pt-5">
                  <h4 className="font-bold text-gray-800 mb-3">
                    Previous Responses
                  </h4>

                  {ticket.responses?.length > 0 ? (
                    <div className="space-y-3">
                      {ticket.responses.map((response) => (
                        <div key={response.id} className="bg-gray-50 border rounded-lg p-4">
                          <p>{response.message}</p>
                          <p className="text-sm text-gray-500 mt-2">
                            Agent ID: {response.agent}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(response.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">
                      No responses submitted yet.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleSuggestedReply(ticket.id)}
                  disabled={replyLoading === ticket.id}
                  className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {replyLoading === ticket.id
                    ? 'Generating...'
                    : 'Generate AI Suggested Reply'}
                </button>

                <form
                  onSubmit={(e) => handleSendResponse(e, ticket.id)}
                  className="mt-4 space-y-3"
                >
                  <textarea
                    value={replyMessages[ticket.id] || ''}
                    onChange={(e) =>
                      setReplyMessages((previous) => ({
                        ...previous,
                        [ticket.id]: e.target.value,
                      }))
                    }
                    placeholder="Write your response to the customer..."
                    rows="4"
                    required
                    className="w-full border rounded-lg p-4 outline-none focus:ring-2 focus:ring-green-500"
                  />

                  <button
                    type="submit"
                    disabled={
                      responseLoading === ticket.id ||
                      !replyMessages[ticket.id]?.trim()
                    }
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {responseLoading === ticket.id
                      ? 'Sending...'
                      : 'Send Response'}
                  </button>
                </form>

                {responseSuccess[ticket.id] && (
                  <p className="mt-3 text-green-700 font-medium">
                    {responseSuccess[ticket.id]}
                  </p>
                )}

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

export default AgentDashboard
