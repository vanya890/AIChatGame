import { useState } from 'react'

function CreateCharacterModal({ onClose, onCreated }) {
  const [activeTab, setActiveTab] = useState('manual')
  const [loading, setLoading] = useState(false)
  
  // Manual creation form
  const [manualForm, setManualForm] = useState({
    name: '',
    description: '',
    personality: '',
    avatar_url: ''
  })
  
  // AI creation form
  const [aiConcept, setAiConcept] = useState('')

  const handleManualSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const response = await fetch('/api/characters/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manualForm)
      })
      
      if (response.ok) {
        onCreated()
      } else {
        alert('Failed to create character')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to create character')
    } finally {
      setLoading(false)
    }
  }

  const handleAISubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const response = await fetch('/api/characters/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept: aiConcept })
      })
      
      if (response.ok) {
        onCreated()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to create character')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to create character')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Создать персонажа</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'manual' ? 'active' : ''}`}
            onClick={() => setActiveTab('manual')}
          >
            Вручную
          </button>
          <button
            className={`tab ${activeTab === 'ai' ? 'active' : ''}`}
            onClick={() => setActiveTab('ai')}
          >
            С помощью ИИ
          </button>
        </div>

        {activeTab === 'manual' ? (
          <form onSubmit={handleManualSubmit}>
            <div className="form-group">
              <label>Имя *</label>
              <input
                type="text"
                value={manualForm.name}
                onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                placeholder="Введите имя персонажа"
                required
              />
            </div>

            <div className="form-group">
              <label>Описание</label>
              <textarea
                value={manualForm.description}
                onChange={(e) => setManualForm({ ...manualForm, description: e.target.value })}
                placeholder="Опишите внешность и предысторию персонажа"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Характер</label>
              <textarea
                value={manualForm.personality}
                onChange={(e) => setManualForm({ ...manualForm, personality: e.target.value })}
                placeholder="Опишите черты характера, манеру общения"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>URL аватара (необязательно)</label>
              <input
                type="url"
                value={manualForm.avatar_url}
                onChange={(e) => setManualForm({ ...manualForm, avatar_url: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? <span className="loading"></span> : 'Создать персонажа'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleAISubmit}>
            <div className="form-group">
              <label>Концепция персонажа *</label>
              <textarea
                value={aiConcept}
                onChange={(e) => setAiConcept(e.target.value)}
                placeholder="Опишите идею персонажа. Например: 'Древний волшебник из северных земель, мудрый но ворчливый, любит рассказывать истории о прошлых временах'"
                rows={5}
                required
              />
            </div>

            <p style={{ marginBottom: '20px', color: '#666', fontSize: '14px' }}>
              ИИ создаст уникального персонажа на основе вашего описания, включая имя, характеристику и личность.
            </p>

            <button type="submit" className="submit-btn" disabled={loading || !aiConcept.trim()}>
              {loading ? <span className="loading"></span> : 'Создать с помощью ИИ'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default CreateCharacterModal
