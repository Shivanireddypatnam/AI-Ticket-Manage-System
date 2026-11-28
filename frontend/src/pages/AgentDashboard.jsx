
import { useEffect, useState } from 'react'
import LogoutButton from '../components/LogoutButton'
import api from '../services/api'

function AgentDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  const [message, setMessage] = useState('')
  const [responseLoading, setResponseLoading] = useState(false)
  const [responseSuccess, setResponseSuccess] = useState('')
  const [replyLoading, setReplyLoading] = useState(false)

  const authHeaders = {
    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
  }

  const fetchComplaints = async () => {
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

  useEffect(() => {
    fetchComplaints()
  }, [])

  const handleAccept = async (complaintId) => {
    setAcceptingId(complaintId)
    setError('')
    setSuccess(null)
    setResponseSuccess('')
    setMessage('')

    try {
      const response = await api.post(
        `agent/complaints/${complaintId}/accept/`,
        {},
        { headers: authHeaders }
      )

      setSuccess(response.data)

      setComplaints((previous) =>
        previous.filter((complaint) => complaint.id !== complaintId)
      )
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Unable to accept complaint.'
      )
    } finally {
      setAcceptingId(null)
    }
  }

  const handleSuggestedReply = async () => {
    if (!success) return

    setReplyLoading(true)
    setError('')

    try {
      const response = await api.get(
        `agent/tickets/${success.ticket_id}/suggest-reply/`,
        { headers: authHeaders }
      )

      setMessage(response.data.suggested_reply)
    } catch (err) {
      console.error(err)
      setError('Unable to generate AI suggested reply.')
    } finally {
      setReplyLoading(false)
    }
  }

  const handleSendResponse = async (e) => {
    e.preventDefault()

    if (!message.trim() || !success) return

    setResponseLoading(true)
    setError('')
    setResponseSuccess('')

    try {
      await api.post(
        `agent/tickets/${success.ticket_id}/respond/`,
        { message },
        { headers: authHeaders }
      )

      setResponseSuccess('Response submitted successfully!')
      setMessage('')
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.detail ||
        'Unable to submit response.'
      )
    } finally {
      setResponseLoading(false)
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

      <p className="mt-3 text-gray-600">
        Welcome, Agent!
      </p>

      <div className="mt-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Pending Customer Complaints
        </h2>

        {error && (
          <p className="mb-5 bg-red-100 text-red-700 p-4 rounded-lg">
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            No pending complaints available.
          </div>
        ) : (
          <div className="grid gap-6">
            {complaints.map((complaint) => (
              <div
                key={complaint.id}
                className="bg-white p-6 rounded-xl shadow"
              >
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
                  onClick={() => handleAccept(complaint.id)}
                  disabled={acceptingId !== null}
                  className="mt-5 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {acceptingId === complaint.id
                    ? 'Accepting...'
                    : 'Accept Complaint'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {success && (
        <div className="mt-10 bg-white p-8 rounded-xl shadow-lg">

          <h2 className="text-2xl font-bold text-green-700 mb-4">
            Complaint Accepted Successfully!
          </h2>

          <p>Complaint ID: {success.complaint_id}</p>
          <p>Ticket ID: {success.ticket_id}</p>
          <p>Ticket Number: <strong>{success.ticket_number}</strong></p>
          <p>Ticket Status: {success.status}</p>

          <hr className="my-6" />

          <h3 className="text-xl font-bold mb-4">
            Respond to Customer
          </h3>

          <button
            type="button"
            onClick={handleSuggestedReply}
            disabled={replyLoading}
            className="mb-4 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {replyLoading
              ? 'Generating...'
              : 'Generate AI Suggested Reply'}
          </button>

          <form onSubmit={handleSendResponse}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your response to the customer..."
              rows="5"
              required
              className="w-full border rounded-lg p-4 outline-none focus:ring-2 focus:ring-green-500"
            />

            <button
              type="submit"
              disabled={responseLoading || !message.trim()}
              className="mt-4 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {responseLoading ? 'Sending...' : 'Send Response'}
            </button>
          </form>

          {responseSuccess && (
            <p className="mt-4 text-green-700 font-medium">
              {responseSuccess}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default AgentDashboard
