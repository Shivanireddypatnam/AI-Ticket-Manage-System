
import { useState } from 'react'
import api from '../services/api'

function FAQChatbot() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSend = async (e) => {
    e.preventDefault()

    const userQuestion = question.trim()

    if (!userQuestion || loading) return

    setMessages((previous) => [
      ...previous,
      { role: 'customer', text: userQuestion },
    ])

    setQuestion('')
    setError('')
    setLoading(true)

    try {
      const response = await api.post(
        'chatbot/',
        { question: userQuestion },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
        }
      )

      setMessages((previous) => [
        ...previous,
        {
          role: 'bot',
          text: response.data.answer,
        },
      ])

    } catch (err) {
      console.error('Chatbot error:', err)

      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Unable to get an answer. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto mt-12 bg-white rounded-xl shadow-lg p-6">

      <h2 className="text-2xl font-bold text-purple-700 mb-2">
        AI FAQ Chatbot
      </h2>

      <p className="text-gray-500 mb-5">
        Ask questions and get assistance from our AI support chatbot.
      </p>

      <div className="h-80 overflow-y-auto bg-gray-50 border rounded-lg p-4 mb-5 space-y-4">

        {messages.length === 0 && (
          <p className="text-center text-gray-400 mt-24">
            Welcome! How can I help you today?
          </p>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === 'customer'
                ? 'justify-end'
                : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[85%] rounded-lg p-3 ${
                message.role === 'customer'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white border text-gray-700'
              }`}
            >
              <p className="text-xs font-semibold mb-1">
                {message.role === 'customer' ? 'You' : 'AI Assistant'}
              </p>

              <p className="whitespace-pre-wrap">
                {message.text}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-gray-500 text-sm">
            AI Assistant is typing...
          </p>
        )}

      </div>

      {error && (
        <p className="text-red-600 mb-3">{error}</p>
      )}

      <form onSubmit={handleSend} className="flex gap-3">

        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask your question..."
          className="flex-1 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50"
        >
          {loading ? 'Sending...' : 'Send'}
        </button>

      </form>

    </div>
  )
}

export default FAQChatbot
