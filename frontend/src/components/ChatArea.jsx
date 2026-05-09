import { useState, useEffect, useRef } from 'react'

function ChatArea({ character }) {
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (character) {
      fetchMessages()
    } else {
      setMessages([])
    }
  }, [character])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/characters/${character.id}/messages`)
      const data = await response.json()
      setMessages(data)
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!inputMessage.trim() || loading) return

    const userMessage = inputMessage.trim()
    setInputMessage('')
    setLoading(true)

    // Optimistically add user message
    const tempUserMsg = {
      role: 'user',
      content: userMessage,
      created_at: new Date().toISOString()
    }
    setMessages(prev => [...prev, tempUserMsg])

    try {
      const response = await fetch(`/api/characters/${character.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMessage })
      })

      if (response.ok) {
        const data = await response.json()
        // Replace temp message with actual messages from server
        await fetchMessages()
      } else {
        // Remove temp message on error
        setMessages(prev => prev.slice(0, -1))
        alert('Failed to send message')
      }
    } catch (error) {
      console.error('Error:', error)
      setMessages(prev => prev.slice(0, -1))
      alert('Failed to send message')
    } finally {
      setLoading(false)
    }
  }

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  if (!character) {
    return (
      <div className="chat-area">
        <div className="empty-state">
          <div className="empty-state-icon">💬</div>
          <h3>Выберите персонажа</h3>
          <p>Выберите персонажа из списка слева или создайте нового, чтобы начать общение</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-area">
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#666', padding: '40px' }}>
            <p>Начните разговор с {character.name}!</p>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>
              {character.description}
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`message ${message.role === 'user' ? 'user' : ''}`}
            >
              <div className="message-avatar">
                {message.role === 'user' ? (
                  '👤'
                ) : character.avatar_url ? (
                  <img
                    src={character.avatar_url}
                    alt={character.name}
                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  getInitials(character.name)
                )}
              </div>
              <div className="message-content">
                {message.content}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-area" onSubmit={sendMessage}>
        <input
          type="text"
          className="chat-input"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={`Напишите сообщение ${character.name}...`}
          disabled={loading}
        />
        <button
          type="submit"
          className="send-btn"
          disabled={loading || !inputMessage.trim()}
        >
          {loading ? <span className="loading"></span> : 'Отправить'}
        </button>
      </form>
    </div>
  )
}

export default ChatArea
