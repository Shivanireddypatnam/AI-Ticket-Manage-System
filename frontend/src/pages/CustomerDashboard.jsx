
import { useState } from 'react'
import LogoutButton from '../components/LogoutButton'
import api from '../services/api'

function CustomerDashboard() {
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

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
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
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

      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-purple-600">
          Customer Dashboard
        </h1>

        <LogoutButton />
      </div>

      <p className="mt-3 text-gray-600">
        Welcome, Customer!
      </p>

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

            <p>
              Category: {success.category}
            </p>

            <p>
              Status: {success.status}
            </p>
          </div>
        )}

      </div>
    </div>
  )
}

export default CustomerDashboard
